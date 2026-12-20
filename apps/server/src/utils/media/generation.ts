import { t, translateMessage } from "@/lib/i18n";
import { mkdir, readFile, realpath, stat, unlink } from "@toonflow/file";
import { join, relative } from "node:path";
import { createHash } from "node:crypto";
import { aspectRatioPattern, getQuoteTotal, type Provider, type ProviderTaskData } from "@toonflow/providers";
import type { GeneratedMedia, MediaGenerationRequest, MediaModel, MediaReference } from "@toonflow/tools-scaffold/runtime";
import conf from "@/utils/conf";
import { getAccountProvider } from "@/utils/ai/provider";
import { getMediaProvider, listMediaProviders, loadMediaProviderSource } from "@/utils/media/provider";
import { lockWorkspaceFiles, resolveWorkspacePath, writeWorkspaceFile } from "@/utils/workspace/files";
import { beginGeneration, getProviderPrice } from "@/utils/media/billing";
import { detectMimeType, readPriceReference } from "@/utils/media/priceReference";
import { modelGateway } from "@/utils/multiTenant/gateway";
import { cleanupGoogleFlowStaging, createGoogleFlowRuntimeProvider, getGoogleFlowConfig, googleFlowProviderId, googleFlowProviderMetadata, isGoogleFlowEnabled, isGoogleFlowGenerationAuthorized, isGoogleFlowMusicAuthorized, resolveGflowCommand, resolveGoogleFlowPrompt } from "@/utils/media/googleFlow";
import { createElevenLabsRuntimeProvider, discoverProviderVoices, elevenLabsModels, elevenLabsProviderId, getElevenLabsConfig, isElevenLabsEnabled, probeElevenLabsAccount } from "@/utils/media/elevenLabs";
import { createElevenLabsMcpRuntimeProvider, elevenLabsMcpModels, elevenLabsMcpProviderId, listElevenLabsMcpMediaModels } from "@/utils/media/elevenLabsMcp";
import { reserveImageBudget, type ProductionReservation } from "@/agent/runtime/productionAuth";

const maxMediaSize = 100 * 1024 * 1024;
export type MediaGenerationCheckpoint = {
  providerData?: ProviderTaskData;
  assets?: Extract<MediaAsset, { type: "url" }>[];
  assetCount?: number;
  files?: (GeneratedMedia & { index: number; hash: string })[];
};

type MediaGenerationTask = {
  taskId: string;
  resume: boolean;
  checkpoint: MediaGenerationCheckpoint;
  modelRouteCipher?: string;
  save: (patch: Partial<MediaGenerationCheckpoint>) => Promise<void>;
};
const notSubmittedFailures = new WeakSet<object>();

export function isMediaNotSubmitted(cause: unknown) {
  return !!cause && typeof cause === "object" && notSubmittedFailures.has(cause);
}
const mediaExtensions: Record<string, string> = {
  "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/gif": "gif",
  "image/avif": "avif", "image/bmp": "bmp", "image/tiff": "tiff",
  "video/mp4": "mp4", "video/webm": "webm", "video/quicktime": "mov", "video/ogg": "ogv",
  "audio/mpeg": "mp3", "audio/wav": "wav", "audio/ogg": "ogg", "audio/webm": "webm",
  "audio/flac": "flac", "audio/aac": "aac", "audio/mp4": "m4a", "audio/opus": "opus", "audio/pcm": "pcm",
};

function invalid(message: string): never {
  throw Object.assign(new Error(message), { status: 400 });
}

function requireGenerationMode(task?: MediaGenerationTask) {
  if (modelGateway.enabled()) {
    if (!task?.modelRouteCipher) invalid("多租户媒体生成必须通过持久任务提交");
  } else if (task?.modelRouteCipher) {
    throw Object.assign(new Error("多租户模型路由尚未开启"), { status: 403 });
  }
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function imageOptions(value: unknown, pattern: RegExp) {
  return Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === "string" && item.length <= 64 && item === item.trim() && pattern.test(item)))] : undefined;
}

function providerReadiness(provider: Awaited<ReturnType<typeof listMediaProviders>>[number], configs: Record<string, unknown>): NonNullable<MediaModel["readiness"]> {
  if (provider.id === googleFlowProviderId) return isGoogleFlowGenerationAuthorized() ? "ready" : "locked";
  if (provider.id === elevenLabsProviderId) {
    if (!isElevenLabsEnabled()) return "locked";
    // ACT (ELV-1 §G): clave presente no prueba acceso verificado; la sonda de
    // suscripción (cacheada) eleva a ready solo tras éxito real.
    return getElevenLabsConfig().apiKey ? "authUnknown" : "unconfigured";
  }
  if (provider.id === "toonflow") return getAccountProvider() ? "ready" : "unconfigured";
  const rules = Array.isArray(provider.rules) ? provider.rules : [];
  if (rules.some(rule => rule && typeof rule === "object" && rule.field === "apiKey")) {
    const key = record(configs[provider.id]).apiKey;
    return typeof key === "string" && key.trim().length > 0 ? "ready" : "unconfigured";
  }
  return "unknown";
}

type MusicReadiness = NonNullable<MediaModel["readiness"]>;
let musicReadinessCache: { key: string; at: number; value: MusicReadiness } | undefined;

/** Flow Music readiness is more than the env gate: independent executable +
 * home + profile must be configured, the executable must resolve and report a
 * compatible version offline, and only then is auth state "unknown" (never
 * probed against the real service here). */
const flowMusicPilotCandidateSha = "208636494738f8e0fcfde9ca733c4cb099c3130c";

/** Pilot identity: when the resolved executable lives inside a git checkout,
 * that checkout must be exactly the frozen GF-MUS-3 candidate (clean tree).
 * Executables outside any checkout (simulated/fake) fall back to the version
 * check only — this is a preparation check, not general fingerprinting. */
async function matchesFrozenPilotCandidate(command: string): Promise<boolean> {
  const { existsSync } = await import("@toonflow/file");
  let dir = command;
  for (let depth = 0; depth < 8; depth++) {
    const parent = dir.slice(0, dir.lastIndexOf("/"));
    if (!parent || parent === dir) return true;
    dir = parent;
    if (existsSync(`${dir}/.git/HEAD`)) {
      const head = Bun.spawnSync(["git", "-C", dir, "rev-parse", "HEAD"], { timeout: 5_000, stdout: "pipe", stderr: "pipe" });
      const sha = new TextDecoder().decode(head.stdout).trim();
      if (head.exitCode !== 0 || sha !== flowMusicPilotCandidateSha) return false;
      const status = Bun.spawnSync(["git", "-C", dir, "status", "--porcelain"], { timeout: 5_000, stdout: "pipe", stderr: "pipe" });
      return status.exitCode === 0 && new TextDecoder().decode(status.stdout).trim() === "";
    }
  }
  return true;
}

async function googleFlowMusicReadiness(): Promise<MusicReadiness> {
  const config = getGoogleFlowConfig();
  if (!config.musicCommand || !config.musicHome || !config.musicProfile) return "unconfigured";
  if (!isGoogleFlowMusicAuthorized()) return "locked";
  const cacheKey = `${config.musicCommand}\0${config.musicHome}`;
  if (musicReadinessCache && musicReadinessCache.key === cacheKey && Date.now() - musicReadinessCache.at < 5 * 60_000) {
    return musicReadinessCache.value;
  }
  let value: MusicReadiness = "incompatible";
  try {
    const command = await resolveGflowCommand({ ...config, command: config.musicCommand });
    if (!await matchesFrozenPilotCandidate(command)) throw new Error("pilot identity mismatch");
    const proc = Bun.spawnSync([command, "--version"], {
      env: { PATH: process.env.PATH ?? "", HOME: process.env.HOME ?? "", GFLOW_CLI_HOME: config.musicHome },
      timeout: 10_000,
      stdout: "pipe",
      stderr: "pipe",
    });
    const output = new TextDecoder().decode(proc.stdout);
    const match = output.match(/(\d+)\.(\d+)\.(\d+)/);
    const compatible = proc.exitCode === 0 && match && (Number(match[1]) > 0 || Number(match[2]) >= 119);
    value = compatible ? "authUnknown" : "incompatible";
  } catch {
    value = "incompatible";
  }
  musicReadinessCache = { key: cacheKey, at: Date.now(), value };
  return value;
}

export async function listMediaModels(): Promise<MediaModel[]> {
  if (modelGateway.enabled()) return modelGateway.catalog(["image", "video", "audio"]);
  const installedProviders = await listMediaProviders();
  const configurations = record(conf.get("settings", {}).mediaProviderConfigs);
  installedProviders.sort((left, right) => Number(right.id === "toonflow") - Number(left.id === "toonflow"));
  const musicReadiness: MusicReadiness | undefined = installedProviders.some(provider => provider.id === googleFlowProviderId && isGoogleFlowEnabled())
    ? await googleFlowMusicReadiness()
    : undefined;
  // ACT (ELV-1 §C): voces reales de la cuenta (cacheadas, con timeout); sin
  // clave o sin red la lista queda vacía y readiness lo refleja, nunca se inventa.
  const elevenVoices = installedProviders.some(provider => provider.id === elevenLabsProviderId)
    ? await discoverProviderVoices().catch(() => [])
    : undefined;
  const elevenProbe = elevenVoices !== undefined && isElevenLabsEnabled() && getElevenLabsConfig().apiKey
    ? await probeElevenLabsAccount().catch(() => false)
    : undefined;
  // ACT: 模型能力以已安装源码为准，读取目录不请求在线预设；旧源码需更新后才能获得新增能力。
  // ACT (MCP-MEDIA-2): la ruta ElevenLabs MCP OAuth se añade como modelos
  // diferenciados SOLO si existe un conector MCP de ElevenLabs configurado;
  // su readiness jamás altera el estado del proveedor nativo elevenLabs.
  const mcpMediaModels = await listElevenLabsMcpMediaModels().catch(() => [] as MediaModel[]);
  const nativeMediaModels = installedProviders.filter(provider => (provider.id !== "toonflow" || !!getAccountProvider()) && (provider.id !== googleFlowProviderId || isGoogleFlowEnabled())).flatMap(provider => {
    const readiness = providerReadiness(provider, configurations);
    return provider.models.flatMap(model => {
      if (model.type !== "image" && model.type !== "video" && model.type !== "audio") return [];
      return [{
        providerId: provider.id, providerLabel: provider.label, modelId: model.id, label: model.label, type: model.type,
        supportsPrice: "supportsPrice" in provider && provider.supportsPrice === true,
        // Flow Music has an independent authorization gate, separate from image/video.
        readiness: provider.id === googleFlowProviderId && model.type === "audio" ? (musicReadiness ?? "unconfigured")
          : provider.id === elevenLabsProviderId ? (elevenProbe === undefined ? readiness : elevenProbe ? "ready" : "authUnknown")
          : readiness,
        rules: provider.id === elevenLabsProviderId && elevenVoices
          ? (model.rules ?? []).map(rule => rule.field === "voice" ? { ...rule, options: elevenVoices.map(v => ({ label: v.title, value: v.voice })) } : rule)
          : model.rules,
        mode: model.mode, durationResolutionMap: model.durationResolutionMap, audio: model.audio,
        ...(model.type === "audio" ? { voices: provider.id === elevenLabsProviderId ? (elevenVoices ?? []) : model.voices } : {}),
        ...(model.type === "image" ? {
          imageSizes: imageOptions(model.imageSizes, /^[^\u0000-\u001f\u007f]+$/),
          imageRatios: imageOptions(model.imageRatios, aspectRatioPattern),
        } : {}),
      } as MediaModel];
    });
  });
  return [...nativeMediaModels, ...mcpMediaModels];
}

export async function readReference(cwd: string, reference: MediaReference, mediaType: string, signal?: AbortSignal): Promise<Extract<MediaInput, { type: "base64" }>> {
  signal?.throwIfAborted();
  const { path } = await resolveWorkspacePath(cwd, reference.path);
  const info = await stat(path);
  if (!info.isFile() || info.size > maxMediaSize) invalid("参考媒体须为不超过 100 MB 的文件");
  const bytes = await readFile(path, { signal });
  if (!bytes.length || bytes.length > maxMediaSize) invalid("参考媒体为空或超过 100 MB");
  const mimeType = detectMimeType(bytes, reference.mimeType);
  if (!mimeType.startsWith(`${mediaType}/`)) invalid(t`参考媒体类型须为 ${mediaType}`);
  return { type: "base64", data: bytes.toString("base64"), mimeType, name: reference.path };
}

async function downloadAsset(url: string, signal?: AbortSignal) {
  if (!/^https?:\/\//i.test(url)) invalid("生成结果必须使用 HTTP 或 HTTPS 地址");
  const response = await fetch(url, { signal });
  if (!response.ok) {
    await response.body?.cancel();
    throw Object.assign(new Error(t`下载生成结果失败（HTTP ${response.status}）`), {
      code: [401, 403, 404, 410].includes(response.status) ? "MEDIA_ASSET_URL_EXPIRED" : "MEDIA_ASSET_DOWNLOAD_FAILED",
    });
  }
  if (Number(response.headers.get("content-length")) > maxMediaSize) {
    await response.body?.cancel();
    invalid("生成文件不能超过 100 MB");
  }
  const reader = response.body?.getReader();
  if (!reader) invalid("生成结果为空");
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    while (true) {
      signal?.throwIfAborted();
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxMediaSize) invalid("生成文件不能超过 100 MB");
      chunks.push(value);
    }
  } finally { await reader.cancel(); }
  return { bytes: Buffer.concat(chunks, size), mimeType: response.headers.get("content-type") ?? "" };
}

async function assetBytes(asset: MediaAsset, mediaType: "image" | "video" | "audio", signal?: AbortSignal) {
  if (!asset || asset.mediaType !== mediaType) invalid("供应商返回的媒体类型不正确");
  let bytes: Uint8Array;
  let mimeType = asset.mimeType ?? "";
  if (asset.type === "url") {
    const result = await downloadAsset(asset.url, signal);
    bytes = result.bytes;
    const responseMimeType = result.mimeType.split(";")[0].trim().toLowerCase();
    mimeType = responseMimeType && responseMimeType !== "application/octet-stream" ? result.mimeType : mimeType;
  } else if (asset.type === "base64") {
    const data = /^data:([^;,]+);base64,([\s\S]+)$/.exec(asset.data);
    const content = (data?.[2] ?? asset.data).replace(/\s/g, "");
    if (content.length > Math.ceil(maxMediaSize / 3) * 4 || !/^[a-zA-Z0-9+/]*={0,2}$/.test(content) || content.length % 4 === 1) invalid("生成结果的 base64 内容无效或超过 100 MB");
    bytes = Buffer.from(content, "base64");
    mimeType = data?.[1] ?? mimeType;
  } else if (asset.type === "binary" && ArrayBuffer.isView(asset.data) && asset.data.BYTES_PER_ELEMENT === 1) {
    bytes = asset.data;
  } else { return invalid("供应商返回了无效的媒体结果"); }
  if (!bytes.byteLength || bytes.byteLength > maxMediaSize) invalid("生成文件为空或超过 100 MB");
  mimeType = detectMimeType(bytes, mimeType);
  if (!mimeType.startsWith(`${mediaType}/`) || !mediaExtensions[mimeType]) invalid("生成结果不是支持的图片、视频或音频格式");
  return { bytes, mimeType };
}

function resumableAssets(assets: MediaAsset[], mediaType: "image" | "video" | "audio") {
  for (const asset of assets) {
    if (!asset || asset.mediaType !== mediaType || !["url", "base64", "binary"].includes(asset.type)) invalid("供应商返回的媒体类型不正确");
    if (asset.type === "url" && (typeof asset.url !== "string" || !/^https?:\/\//i.test(asset.url))) invalid("生成结果必须使用 HTTP 或 HTTPS 地址");
  }
  return assets.every(asset => asset.type === "url") ? assets.map(asset => {
    const value = asset as Extract<MediaAsset, { type: "url" }>;
    return { type: "url" as const, mediaType, url: value.url, ...(typeof value.mimeType === "string" ? { mimeType: value.mimeType } : {}) };
  }) : undefined;
}

async function prepareRequest<T>(directory: string | undefined, mediaType: "image" | "video" | "audio", request: MediaGenerationRequest,
  read: (cwd: string, reference: MediaReference, type: string, signal?: AbortSignal) => Promise<T>, signal?: AbortSignal) {
  const referenceOrder = mediaType !== "audio" ? request.referenceOrder : undefined;
  if (referenceOrder) {
    const media = { image: request.images, video: request.videos, audio: request.audios };
    for (const [index, reference] of referenceOrder.entries()) {
      const available = reference.type === "text" || ("index" in reference
        ? Number.isSafeInteger(reference.index) && reference.index >= 0 && !!media[reference.type]?.[reference.index]
        : !!request[reference.type]);
      if (!available) invalid(`参考 ${index + 1} 指向的素材不存在，请重新选择引用`);
    }
    for (const match of request.prompt.matchAll(/\{\{ref (\d+)\}\}/g)) {
      if (!referenceOrder[Number(match[1]) - 1]) invalid(`引用标记 ${match[0]} 没有对应素材，请重新选择引用`);
    }
  }
  // ACT: Flow 使用分类后的图片顺序与独立首尾帧，不识别画布占位符；其他供应商保留原有提示词和接口。
  const prompt = request.providerId === googleFlowProviderId ? resolveGoogleFlowPrompt(request) : request.prompt;
  const references = async (items: MediaReference[] | undefined, type: string) => {
    if (!items?.length) return items ? [] : undefined;
    if (!directory) invalid("参考媒体需要工作目录");
    // ACT: 单次请求顺序处理引用，避免数十个参考媒体同时启动探测进程。
    const result: T[] = [];
    for (const item of items) result.push(await read(directory, item, type, signal));
    return result;
  };
  const images = await references(request.images, "image");
  if (mediaType === "audio") return {
    type: "audio" as const, model: request.modelId, text: request.prompt, images, audios: await references(request.audios, "audio"), other: request.other,
    voice: request.voice, speed: request.speed, volume: request.volume, pitch: request.pitch, language: request.language, format: request.format, sampleRate: request.sampleRate,
    ...("seconds" in request && request.seconds !== undefined ? { seconds: request.seconds } : {}),
  };
  if (mediaType === "image") return { type: "image" as const, model: request.modelId, prompt, images, ratio: request.ratio, size: request.size, other: request.other };
  return {
    type: "video" as const, model: request.modelId, prompt, images, other: request.other,
    ...(referenceOrder && ["toonflow", "apiMart", "metaso", "compshare"].includes(request.providerId) ? { referenceOrder } : {}),
    videos: await references(request.videos, "video"), audios: await references(request.audios, "audio"),
    firstFrame: (await references(request.firstFrame ? [request.firstFrame] : undefined, "image"))?.[0],
    lastFrame: (await references(request.lastFrame ? [request.lastFrame] : undefined, "image"))?.[0],
    ratio: request.ratio, resolution: request.resolution, duration: request.duration, generateAudio: request.generateAudio, mode: request.mode,
  };
}

async function configuredProvider(request: MediaGenerationRequest, mediaType: "image" | "video" | "audio", signal?: AbortSignal, directory?: string,
  saveTaskData?: (data: ProviderTaskData) => Promise<void>, resume = false, modelRouteCipher?: string, onStaging?: (stagingId: string) => void) {
  if (modelGateway.enabled() || modelRouteCipher) {
    const { upstream } = await modelGateway.resolve(mediaType, request.providerId, request.modelId, modelRouteCipher, request);
    const provider = await loadMediaProviderSource(upstream.source, upstream.config, signal, undefined, directory, saveTaskData, upstream.cloud);
    return { provider, request: { ...request, providerId: provider.id, modelId: upstream.upstreamModelId } };
  }
  if (request.providerId === googleFlowProviderId) {
    if (modelGateway.enabled()) throw Object.assign(new Error("多租户模式不支持本机 Google Flow 供应商"), { status: 403 });
    if (!isGoogleFlowEnabled()) invalid("请先在「设置 → 媒体模型」中启用 Google Flow (Local)");
    const info = googleFlowProviderMetadata();
    if (!resume && !info.models.some(model => model.id === request.modelId && model.type === mediaType)) invalid("所选媒体模型不存在或类型不匹配，请重新选择");
    const provider = createGoogleFlowRuntimeProvider(signal, saveTaskData, onStaging, directory);
    return { provider, request };
  }
  if (request.providerId === elevenLabsProviderId) {
    if (modelGateway.enabled()) throw Object.assign(new Error("多租户模式不支持本机 ElevenLabs 供应商"), { status: 403 });
    if (!isElevenLabsEnabled()) invalid("请先在「设置 → 媒体模型」中启用 ElevenLabs");
    if (!resume && !elevenLabsModels.some(model => model.id === request.modelId && model.type === mediaType)) invalid("所选媒体模型不存在或类型不匹配，请重新选择");
    const provider = createElevenLabsRuntimeProvider(signal, saveTaskData, directory);
    return { provider, request };
  }
  if (request.providerId === elevenLabsMcpProviderId) {
    if (modelGateway.enabled()) throw Object.assign(new Error("多租户模式不支持 ElevenLabs MCP 供应商"), { status: 403 });
    if (!resume && !elevenLabsMcpModels.some(model => model.id === request.modelId && model.type === mediaType)) invalid("所选媒体模型不存在或类型不匹配，请重新选择");
    const provider = createElevenLabsMcpRuntimeProvider(signal, saveTaskData, directory);
    return { provider, request };
  }
  const info = await getMediaProvider(request.providerId);
  if (!resume && !info.models.some(model => model.id === request.modelId && model.type === mediaType)) invalid("所选媒体模型不存在或类型不匹配，请重新选择");
  const configurations = record(conf.get("settings", {}).mediaProviderConfigs);
  const provider = await loadMediaProviderSource(info.source, record(configurations[info.id]), signal, undefined, directory, saveTaskData);
  return { provider, request };
}

async function preparePriceRequest(directory: string | undefined, mediaType: "image" | "video" | "audio", request: MediaGenerationRequest, signal?: AbortSignal) {
  const deadline = AbortSignal.timeout(5000);
  const combined = signal ? AbortSignal.any([signal, deadline]) : deadline;
  try {
    const prepared = await prepareRequest(directory, mediaType, request, readPriceReference, combined);
    if (prepared.type === "video") delete prepared.referenceOrder;
    return prepared;
  }
  catch (error) {
    signal?.throwIfAborted();
    if (deadline.aborted) throw new Error("读取参考媒体信息超时，请稍后重试");
    throw error;
  }
}

export async function getMediaPrice(directory: string | undefined, mediaType: "image" | "video" | "audio", request: MediaGenerationRequest, signal?: AbortSignal, fresh = false, videoDurations?: number[]) {
  signal?.throwIfAborted();
  if (modelGateway.enabled()) {
    const quote = await modelGateway.quoteRequest(mediaType, request.providerId, request.modelId, request);
    return { ...quote, price: `${quote.amount} ${quote.currency}`, tips: translateMessage("平台售价，按实际用量结算"), totalAmount: getQuoteTotal(quote.amount) };
  }
  const { provider } = await configuredProvider(request, mediaType, signal, directory);
  if (!provider.getPrice) return null;
  const prepared = await preparePriceRequest(directory, mediaType, request, signal);
  signal?.throwIfAborted();
  // 参考视频提交前会被截取时，按截取后的时长估价，不超过文件实际时长。
  if (prepared.type === "video" && videoDurations) prepared.videos = prepared.videos?.map((video, index) => videoDurations[index] === undefined ? video
    : { ...video, duration: Math.min(video.duration ?? Infinity, videoDurations[index]) });
  return getProviderPrice(provider, prepared, fresh);
}

export async function generateMedia(
  cwd: string,
  mediaType: "image" | "video" | "audio",
  request: MediaGenerationRequest,
  signal?: AbortSignal,
  task?: MediaGenerationTask,
): Promise<GeneratedMedia[]> {
  requireGenerationMode(task);
  const checkpoint = task?.checkpoint;
  let submitted = task?.resume === true || !!checkpoint?.providerData || checkpoint?.assetCount !== undefined || !!checkpoint?.files?.length;
  try {
    return await executeMedia(cwd, mediaType, request, signal, task, () => { submitted = true; });
  } catch (cause) {
    // ACT: 仅宿主确认尚未调用供应商的异常证明未提交；供应商错误码不能伪造此证据。
    if (!task?.modelRouteCipher || submitted) throw cause;
    const failure = cause instanceof Error ? cause : new Error(String(cause));
    notSubmittedFailures.add(failure);
    throw failure;
  }
}

async function executeMedia(
  cwd: string,
  mediaType: "image" | "video" | "audio",
  request: MediaGenerationRequest,
  signal: AbortSignal | undefined,
  task: MediaGenerationTask | undefined,
  markSubmitted: () => void,
): Promise<GeneratedMedia[]> {
  signal?.throwIfAborted();
  if (!request.prompt.trim()) invalid("请输入生成提示词");
  const modelRouteCipher = task?.modelRouteCipher;
  const directory = await realpath(cwd);
  const outputDirectory = request.outputDirectory ?? "assets/generated";
  await resolveWorkspacePath(directory, outputDirectory, true);
  const checkpoint = task?.checkpoint;
  const saved = new Map<number, GeneratedMedia>();
  for (const file of checkpoint?.files ?? []) {
    const expected = join(outputDirectory, `${mediaType}${task!.taskId.replaceAll("-", "")}${file.index}.${mediaExtensions[file.mimeType]}`).replace(/\\/g, "/");
    if (file.path !== expected || file.mediaType !== mediaType) invalid("任务结果文件记录与原生成请求不匹配");
    const { path } = await resolveWorkspacePath(directory, file.path);
    try {
      const info = await stat(path);
      if (!info.isFile() || info.size > maxMediaSize) invalid("任务结果文件已被修改，不能覆盖");
      const bytes = await readFile(path, { signal });
      if (createHash("sha256").update(bytes).digest("hex") !== file.hash) invalid("任务结果文件已被修改，不能覆盖");
      saved.set(file.index, { path: file.path, mimeType: file.mimeType, mediaType });
    } catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
  }
  if (checkpoint?.assetCount && saved.size === checkpoint.assetCount && [...saved.keys()].every(index => index >= 0 && index < checkpoint.assetCount!)) {
    return Array.from({ length: checkpoint.assetCount }, (_, index) => saved.get(index)!);
  }
  let finish = () => {};
  let googleFlowStagingId: string | undefined;
  const resumeAssets = async () => {
    const { provider } = await configuredProvider(request, mediaType, signal, directory, data => task!.save({ providerData: data }), true, modelRouteCipher, id => { googleFlowStagingId = id; });
    if (!checkpoint?.providerData || !provider.resumeTask) invalid("该任务没有可恢复的供应商凭据，不能重新提交生成");
    requireGenerationMode(task);
    finish();
    if (!modelRouteCipher) finish = beginGeneration(provider);
    // 恢复只使用已保存的凭据，不重新读取参考文件、预处理或提交生成。
    return provider.resumeTask(checkpoint.providerData);
  };
  const written: string[] = [];
  const result: GeneratedMedia[] = [];
  // Creative Studio (paso 2): reserva de imágenes contra la autorización de
  // producción; se libera solo si el fallo prueba que nada se envió.
  let imageReservation: ProductionReservation | null = null;
  let submittedLocal = false;
  try {
    signal?.throwIfAborted();
    let assets: MediaAsset[] | undefined;
    if (task?.resume) {
      assets = checkpoint?.assets ?? await resumeAssets();
    } else {
      const { provider, request: upstreamRequest } = await configuredProvider(request, mediaType, signal, directory,
        task ? data => task.save({ providerData: data }) : undefined, false, modelRouteCipher, id => { googleFlowStagingId = id; });
      const generate = mediaType === "image" ? provider.generateImage : mediaType === "video" ? provider.generateVideo : provider.generateAudio;
      if (typeof generate !== "function") invalid(t`此供应商不支持${translateMessage({ image: "图片", video: "视频", audio: "音频" }[mediaType])}生成`);
      const rules = Array.isArray(provider.rules) ? provider.rules : [];
      if (provider.id !== "toonflow" && rules.some(rule => rule.field === "apiKey")
        && (typeof provider.config.apiKey !== "string" || !provider.config.apiKey.trim())) invalid("请先在媒体模型设置中配置供应商 API Key");
      const { type, ...parameters } = await prepareRequest(directory, mediaType, upstreamRequest, readReference, signal);
      signal?.throwIfAborted();
      requireGenerationMode(task);
      if (!modelRouteCipher) finish = beginGeneration(provider);
      // googleFlow reserves image budget inside its profile slot after authorization revalidation.
      if (mediaType === "image" && provider.id !== googleFlowProviderId) imageReservation = await reserveImageBudget();
      submittedLocal = true;
      markSubmitted();
      assets = type === "audio" ? await provider.generateAudio!(parameters as AudioRequest)
        : type === "image" ? await provider.generateImage!(parameters as ImageRequest) : await provider.generateVideo!(parameters as VideoRequest);
    }
    if (!Array.isArray(assets) || !assets.length) invalid("供应商未返回生成结果");
    if (checkpoint?.assetCount !== undefined && checkpoint.assetCount !== assets.length) invalid("恢复任务的结果数量发生变化");
    // ACT: 只持久化下载地址；二进制直接落盘，避免把大媒体复制进任务 JSON。未落盘部分由 resumeTask 重新取回。
    await task?.save({ assetCount: assets.length, assets: resumableAssets(assets, mediaType) });
    let refreshed = false;
    for (let index = 0; index < assets.length; index++) {
      signal?.throwIfAborted();
      const existing = saved.get(index);
      if (existing) { result.push(existing); continue; }
      let content: Awaited<ReturnType<typeof assetBytes>>;
      try { content = await assetBytes(assets[index]!, mediaType, signal); }
      catch (cause) {
        if (refreshed || !checkpoint?.providerData || (cause as { code?: string } | null)?.code !== "MEDIA_ASSET_URL_EXPIRED") throw cause;
        // 下载地址过期时只重新查询原任务一次，不重提生成，也不无限重试同一失效地址。
        assets = await resumeAssets();
        refreshed = true;
        if (!Array.isArray(assets) || assets.length !== checkpoint.assetCount) invalid("恢复任务的结果数量发生变化");
        await task!.save({ assets: resumableAssets(assets, mediaType) });
        content = await assetBytes(assets[index]!, mediaType, signal);
      }
      const { bytes, mimeType } = content;
      signal?.throwIfAborted();
      const output = await resolveWorkspacePath(directory, outputDirectory, true);
      const file = join(outputDirectory, `${mediaType}${task ? `${task.taskId.replaceAll("-", "")}${index}` : crypto.randomUUID()}.${mediaExtensions[mimeType]}`);
      const { path } = await resolveWorkspacePath(directory, file, true);
      // 只锁本次写入的文件：同一节点的批量任务会同时写入同一输出目录，文件名已按任务区分；目录仍不能在写入期间被删改。
      const release = lockWorkspaceFiles([path]);
      try {
        await mkdir(output.path, { recursive: true });
        const outputFile = { path: relative(directory, path).replace(/\\/g, "/"), mimeType, mediaType };
        if (task) {
          const fileRecord = { ...outputFile, index, hash: createHash("sha256").update(bytes).digest("hex") };
          await task.save({ files: [...(checkpoint?.files ?? []).filter(item => item.index !== index), fileRecord] });
        }
        signal?.throwIfAborted();
        await writeWorkspaceFile(path, bytes, true);
        written.push(path);
        result.push(outputFile);
      } finally { release(); }
    }
    signal?.throwIfAborted();
    if (googleFlowStagingId) await cleanupGoogleFlowStaging(googleFlowStagingId).catch(() => {});
    return result;
  } catch (err) {
    if (imageReservation && !submittedLocal) await imageReservation.release().catch(() => undefined);
    // ACT: 只回滚本次创建的文件，保留目录中已有的节点资源。
    if (!task && !modelRouteCipher) await Promise.all(written.map(path => unlink(path).catch((error: NodeJS.ErrnoException) => { if (error.code !== "ENOENT") throw error; })));
    throw err;
  } finally { finish(); }
}
