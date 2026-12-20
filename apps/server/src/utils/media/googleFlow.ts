import { AsyncLocalStorage } from "node:async_hooks";
import { createHash, randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { access, constants, lstat, mkdir, readFile, realpath, rm, stat, writeAtomic } from "@toonflow/file";
import { connectMcpServer } from "@toonflow/mcp/client";
import type { z } from "zod";
import type { ProviderBalance, ProviderPrice, ProviderPriceRequest, ProviderTaskData, ProviderTools } from "@toonflow/providers";
import type { MediaGenerationRequest } from "@toonflow/tools-scaffold/runtime";
import conf from "@/utils/conf";
import { getRuntimePlatform } from "@/lib/platform";
import { t } from "@/lib/i18n";
import { createMediaTools } from "@/utils/media/provider";
import { getStatus as getFfmpegStatus } from "@/utils/ffmpeg";
import { detectMimeType } from "@/utils/media/priceReference";
import { isWithin } from "@/utils/workspace/files";
import { isEnabled as isMultiTenantEnabled } from "@/utils/multiTenant/mode";
import { currentContextProductionAuth, reserveImageBudget, reserveProductionBudget, type ProductionReservation } from "@/agent/runtime/productionAuth";
import {
  extractFlowProjectIdFromReply,
  isFlowProjectUnavailableError,
  markFlowProjectCreationStarted,
  markFlowProjectCreationSucceeded,
  markFlowProjectCreationUncertain,
  resolveWorkspaceFlowProjectForSlot,
} from "@/utils/media/googleFlowProjects";

export const googleFlowProviderId = "googleFlow";
const googleFlowVersion = "1.0.0";
const maxMediaSize = 100 * 1024 * 1024;

export function resolveGoogleFlowPrompt(request: MediaGenerationRequest) {
  const order = request.referenceOrder ?? [
    ...(request.images ?? []).map((_, index) => ({ type: "image" as const, index })),
    ...(request.firstFrame ? [{ type: "firstFrame" as const }] : []),
    ...(request.lastFrame ? [{ type: "lastFrame" as const }] : []),
  ];
  return request.prompt.replace(/\{\{ref (\d+)\}\}/g, (marker, number: string) => {
    const reference = order[Number(number) - 1];
    if (reference?.type === "image" && request.images?.[reference.index]) {
      if (["singleImage", "endFrameOptional", "startEndRequired"].includes(String(request.mode))) {
        if (reference.index === 0) return "the initial frame";
        if (reference.index === 1 && request.mode !== "singleImage") return "the final frame";
        fail(`引用标记 ${marker} 超出当前首尾帧模式的输入范围`);
      }
      return `reference image ${reference.index + 1}`;
    }
    if (reference?.type === "firstFrame" && request.firstFrame) return "the initial frame";
    if (reference?.type === "lastFrame" && request.lastFrame) return "the final frame";
    if (reference?.type === "text" && new RegExp(`(?:^|\\n)参考 ${Number(number)}：\\n[^\\S\\n]*\\S`).test(request.prompt)) {
      return `the text reference ${number} (参考 ${number}, provided below)`;
    }
    fail(`引用标记 ${marker} 没有可用的 Google Flow 参考素材`);
  });
}
const allowedImageMimeTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
const allowedVideoMimeTypes = new Set(["video/mp4", "video/quicktime", "video/webm"]);
const allowedEditVideoMimeTypes: Record<string, string> = {
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/x-m4v": "m4v",
  "video/x-msvideo": "avi",
  "video/avi": "avi",
  "video/3gpp": "3gp",
};
const editRefCap = 5;
const allowedAudioMimeTypes = new Set(["audio/mpeg", "audio/mp3", "audio/wav", "audio/x-wav", "audio/ogg", "audio/webm"]);
const allowedImageRatios = ["1:1", "9:16", "16:9", "4:3", "3:4"];
const allowedVideoRatios = ["9:16", "16:9"];
const veoLiteDurations = [4, 6, 8];
const omniFlashDurations = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
const flowDefaultResolution = "Flow default";
const maxCreditsRule = {
  type: "inputNumber",
  field: "maxCredits",
  title: "最大积分上限 (max_credits)",
  value: null,
  props: { min: 0, step: 1, precision: 0, placeholder: "必填，例如 20" },
};
const musicSecondsRule = {
  type: "inputNumber",
  field: "seconds",
  title: "音乐时长秒数 (seconds, 0.5-600)",
  value: 30,
  props: { min: 0.5, step: 1, precision: 1, placeholder: "必填，例如 30" },
};
const musicMaxCreditsRule = {
  type: "inputNumber",
  field: "musicMaxCredits",
  title: "Flow Music 积分上限 (每首 5)",
  value: null,
  props: { min: 0, step: 1, precision: 0, placeholder: "必填，例如 5" },
};
// Owner consent for public Flow Music URLs lives in the provider config
// (googleFlowRules.musicAllowPublicClips), never in per-request data an agent
// could set through node config tools.
const defaultGflowPaths = [
  join(homedir(), ".local", "bin", "gflow"),
  "/usr/local/bin/gflow",
  "/usr/bin/gflow",
];

const imageRefCaps: Record<string, number> = {
  nano2: 10,
  "nano2-lite": 3,
  nano3: 14,
};
const videoRefCaps: Record<string, number> = {
  omni_1_2_flash: 7,
  veo_3_1_lite: 3,
  veo_3_1_lite_lower_priority: 3,
};
const omniEndFrameMaxDuration = 10;
const veoR2vDuration = 8;

type GoogleFlowModel = {
  id: string;
  label: string;
  type: "image" | "video" | "audio";
  mode: (ImageMode | VideoMode)[];
  imageSizes?: string[];
  imageRatios?: string[];
  durationResolutionMap?: { duration: number[]; resolution: string[]; ratio?: string[] }[];
  rules?: (ProviderFormRule & Record<string, z.JSONType>)[];
};

const googleFlowModels: GoogleFlowModel[] = [
  {
    id: "nano2",
    label: "Nano Banana 2.1",
    type: "image" as const,
    mode: ["text", "singleImage", "multiReference"],
    imageSizes: ["1K"],
    imageRatios: allowedImageRatios,
  },
  {
    id: "nano2-lite",
    label: "Nano Banana 2 Lite",
    type: "image" as const,
    mode: ["text", "singleImage", "multiReference"],
    imageSizes: ["1K"],
    imageRatios: allowedImageRatios,
  },
  {
    id: "nano3",
    label: "Nano Banana 3",
    type: "image" as const,
    mode: ["text", "singleImage", "multiReference"],
    imageSizes: ["1K"],
    imageRatios: allowedImageRatios,
  },
  {
    id: "veo_3_1_lite",
    label: "Veo 3.1 Lite",
    type: "video" as const,
    mode: ["text", "singleImage", "endFrameOptional", "startEndRequired", ["imageReference:3"]],
    durationResolutionMap: [{ duration: veoLiteDurations, resolution: [flowDefaultResolution], ratio: allowedVideoRatios }],
    rules: [maxCreditsRule],
  },
  {
    id: "veo_3_1_lite_lower_priority",
    label: "Veo 3.1 Lite (Low Priority)",
    type: "video" as const,
    mode: ["text", "singleImage", "endFrameOptional", "startEndRequired", ["imageReference:3"]],
    durationResolutionMap: [{ duration: veoLiteDurations, resolution: [flowDefaultResolution], ratio: allowedVideoRatios }],
    rules: [maxCreditsRule],
  },
  {
    id: "omni_1_2_flash",
    label: "Omni 1.2 Flash",
    type: "video" as const,
    mode: ["text", "singleImage", "endFrameOptional", "startEndRequired", ["imageReference:7"], ["videoReference:1", "imageReference:5"]],
    durationResolutionMap: [{ duration: omniFlashDurations, resolution: ["360p", "720p"], ratio: allowedVideoRatios }],
    rules: [maxCreditsRule],
  },
  {
    id: "flow-music",
    label: "Flow Music",
    type: "audio" as const,
    mode: ["text"],
    rules: [musicSecondsRule, musicMaxCreditsRule],
  },
];

const browserVisibilityOptions = [
  { label: "Automático (gflow por defecto)", value: "auto" },
  { label: "Headless (no soportado en formas UI no medidas)", value: "headless" },
  { label: "Visible (headed)", value: "headed" },
];

const googleFlowRules = [
  { type: "switch", field: "enabled", title: "启用本地 Google Flow", value: false },
  { type: "input", field: "profile", title: "gflow 账号配置（可选）", value: "" },
  { type: "input", field: "command", title: "gflow 可执行文件路径（可选）", value: "" },
  {
    type: "select",
    field: "browserVisibility",
    title: "Visibilidad del navegador (auto / headless / headed)",
    value: "auto",
    options: browserVisibilityOptions,
  },
  {
    type: "input",
    field: "browserWindowPosition",
    title: "Posición de ventana headed (vacío = fuera de pantalla gflow, X,Y o chrome)",
    value: "",
    props: { placeholder: "Ej.: 0,0 · 1920,0 · chrome (vacío = -30000,-30000)" },
  },
  { type: "input", field: "musicProfile", title: "Flow Music 配置文件（可选，独立）", value: "" },
  { type: "input", field: "musicCommand", title: "Flow Music 可执行文件路径（可选，独立）", value: "" },
  { type: "input", field: "musicHome", title: "Flow Music 主目录 GFLOW_CLI_HOME（可选，独立）", value: "" },
  { type: "switch", field: "musicAllowPublicClips", title: "允许 Flow Music 公开 URL 访问（仅所有者设置）", value: false },
];

export type GoogleFlowBrowserVisibility = "auto" | "headless" | "headed";

type GoogleFlowConfig = {
  enabled?: boolean;
  profile?: string;
  command?: string;
  browserVisibility?: GoogleFlowBrowserVisibility;
  browserWindowPosition?: string;
  musicProfile?: string;
  musicCommand?: string;
  musicHome?: string;
  musicAllowPublicClips?: boolean;
};

const browserWindowPositionPattern = /^-?\d+,-?\d+$/;

export function normalizeBrowserVisibility(value: unknown): GoogleFlowBrowserVisibility {
  const normalized = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (!normalized || normalized === "auto") return "auto";
  if (normalized === "headless" || normalized === "headed") return normalized;
  fail(`Visibilidad de navegador Google Flow inválida: ${String(value)} (usa auto, headless o headed)`);
}

export function normalizeBrowserWindowPosition(value: unknown): string {
  const normalized = typeof value === "string" ? value.trim() : "";
  if (!normalized) return "";
  if (normalized.toLowerCase() === "chrome") return "chrome";
  if (browserWindowPositionPattern.test(normalized)) return normalized;
  fail(`Posición de ventana Google Flow inválida: ${normalized} (usa vacío, chrome o X,Y)`);
}

function fail(message: string, status = 400, code?: string): never {
  throw Object.assign(new Error(message), { status, ...(code ? { code } : {}) });
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

export function getGoogleFlowConfig(): GoogleFlowConfig {
  const configs = record(conf.get("settings", {}).mediaProviderConfigs);
  const raw = record(configs[googleFlowProviderId]);
  return {
    enabled: raw.enabled === true,
    profile: typeof raw.profile === "string" ? raw.profile.trim() : "",
    command: typeof raw.command === "string" ? raw.command.trim() : "",
    browserVisibility: normalizeBrowserVisibility(raw.browserVisibility),
    browserWindowPosition: normalizeBrowserWindowPosition(raw.browserWindowPosition),
    musicProfile: typeof raw.musicProfile === "string" ? raw.musicProfile.trim() : "",
    musicCommand: typeof raw.musicCommand === "string" ? raw.musicCommand.trim() : "",
    musicHome: typeof raw.musicHome === "string" ? raw.musicHome.trim() : "",
    musicAllowPublicClips: raw.musicAllowPublicClips === true,
  };
}

export function isGoogleFlowEnabled() {
  return !isMultiTenantEnabled() && getRuntimePlatform().local && getGoogleFlowConfig().enabled === true;
}

export function isGoogleFlowGenerationAuthorized() {
  return isGoogleFlowEnabled() && process.env.TOONFLOW_GFLOW_GENERATION_AUTHORIZED === "1";
}

/** Music generation has its own owner authorization, independent of the image/video gate. */
export function isGoogleFlowMusicAuthorized() {
  return isGoogleFlowEnabled() && process.env.TOONFLOW_GFLOW_MUSIC_AUTHORIZED === "1";
}

function assertLocalReadOnlyAccess() {
  if (isMultiTenantEnabled() || !getRuntimePlatform().local) {
    fail("Google Flow 仅支持本机桌面端访问", 403);
  }
}

export function googleFlowProviderMetadata() {
  return {
    fileName: "googleFlow.ts",
    id: googleFlowProviderId,
    label: "Google Flow (Local)",
    icon: undefined as string | undefined,
    version: googleFlowVersion,
    readme: [
      "# Google Flow (Local)",
      "",
      "Uses the locally installed `gflow-cli` (`gflow mcp run`) over a trusted server-side stdio MCP adapter.",
      "- Disabled by default; enable only on your personal local desktop workstation.",
      "- Image generation uses separate per-model daily quotas (`0 Flow credits under current image policy; daily image quota applies; remaining quota unknown`).",
      "- Video credit balance is read-only via `gflow_get_credits` (`--no-spend`).",
      "- Agent-facing MCP connections remain in `--no-spend` mode.",
      "- Browser visibility defaults to `auto` (`GFLOW_CLI_BROWSER_VISIBILITY` left unset so `gflow` uses its own routing). Forcing `headless` on unmeasured Flow UI shapes (`nano3` at `16:9`, multi-ref `i2i`, `i2i` without `project`, capped `i2v`/`r2v`) is **unsupported by `gflow`** and does not bypass authentication, verification, or provider protections.",
      "- Browser window position defaults to empty (leaves `GFLOW_CLI_BROWSER_WINDOW_POSITION` unset, so `gflow` applies its own `-30000,-30000` off-screen default). Off-screen placement is unmeasured on Linux/X11 and does not prevent Chrome taking keyboard focus on launch. Set `X,Y` (e.g. `0,0`) to position explicitly, or `chrome` for Chrome's own placement.",
      "- Flow Music (`flow-music`) uses its own authorization (`TOONFLOW_GFLOW_MUSIC_AUTHORIZED=1`), its own credit budget (5 credits/song), and requires explicit `allow_public_clips` approval because clips are reachable by public URL. Disabled by default.",
      "- Flow Music accounting is separate from media delivery: the balance is read and persisted BEFORE any spend (without it, generation is blocked), and a delivered composition with unknown charge stays `pending-reconciliation` (spent stays null, never 0). The owner may adopt such audio explicitly («Adoptar audio — cargo pendiente») and use it in production without regenerating; adoption does not reconcile the charge. Video credits (`gflow_get_credits`) and Flow Music credits are different balances and must never be conflated.",
    ].join("\n"),
    modelsUrl: undefined as string | undefined,
    rules: googleFlowRules as { type: string; field: string; title: string; value: boolean | string }[],
    models: googleFlowModels,
    supportsPrice: true,
    supportsBalance: true,
    terminal: false,
    revision: "",
    loadError: "",
  };
}

async function verifyGflowBinary(candidate: string) {
  const name = basename(candidate).toLowerCase();
  if (name !== "gflow" && name !== "gflow.exe") fail("gflow 可执行文件名无效");
  const resolved = await realpath(candidate).catch(() => null);
  if (!resolved) return null;
  const resolvedName = basename(resolved).toLowerCase();
  if (resolvedName !== "gflow" && resolvedName !== "gflow.exe") return null;
  const info = await stat(resolved).catch(() => null);
  if (!info || !info.isFile()) return null;
  await access(resolved, constants.X_OK);
  return resolved;
}

export async function resolveGflowCommand(config = getGoogleFlowConfig()) {
  if (config.command) {
    const resolved = await verifyGflowBinary(resolve(config.command));
    if (!resolved) fail("配置的 gflow 可执行文件不存在或不可执行");
    return resolved;
  }
  const pathHit = Bun.which("gflow");
  const candidates = [...(pathHit ? [pathHit] : []), ...defaultGflowPaths];
  for (const candidate of candidates) {
    const verified = await verifyGflowBinary(candidate).catch(() => null);
    if (verified) return verified;
  }
  fail("未找到可用的 gflow 可执行文件", 404);
}

async function stagingRoot() {
  const root = join(await realpath(dirname(conf.path)), "staging", googleFlowProviderId);
  await mkdir(root, { recursive: true, mode: 0o700 });
  const info = await lstat(root);
  if (info.isSymbolicLink() || !info.isDirectory()) fail("Google Flow 暂存目录不能是符号链接", 403);
  return realpath(root);
}

async function ensureStagingDir(stagingId: string) {
  if (!/^[a-f0-9-]{8,64}$/i.test(stagingId)) fail("Google Flow 暂存标识无效");
  const root = await stagingRoot();
  const dir = join(root, stagingId);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const info = await lstat(dir);
  if (info.isSymbolicLink() || !info.isDirectory()) fail("Google Flow 暂存目录不能是符号链接", 403);
  const actual = await realpath(dir);
  if (!isWithin(root, actual)) fail("Google Flow 暂存目录越界", 403);
  return actual;
}

async function readStagedImage(stagingDir: string, filePath: string): Promise<Extract<MediaAsset, { type: "binary" }> | null> {
  const resolved = resolve(stagingDir, filePath);
  if (!isWithin(stagingDir, resolved)) fail("Google Flow 输出路径越界", 403);
  const info = await lstat(resolved).catch((err: NodeJS.ErrnoException) => {
    if (err.code === "ENOENT") return null;
    throw err;
  });
  if (!info) return null;
  if (info.isSymbolicLink() || !info.isFile()) fail("Google Flow 输出文件不能是符号链接", 403);
  if (!info.size || info.size > maxMediaSize) fail("Google Flow 输出文件为空或超过 100 MB");
  const actual = await realpath(resolved);
  if (!isWithin(stagingDir, actual)) fail("Google Flow 输出路径越界", 403);
  const bytes = await readFile(actual);
  const mimeType = detectMimeType(bytes, "");
  if (!allowedImageMimeTypes.has(mimeType)) fail(`Google Flow 输出格式不受支持：${mimeType}`);
  const asset: Extract<MediaAsset, { type: "binary" }> = { type: "binary", mediaType: "image", data: bytes, mimeType };
  const metadata = await createMediaTools().inspectImage(asset).catch(() => null);
  if (!metadata || metadata.width <= 0 || metadata.height <= 0) fail("Google Flow 输出图片解码或尺寸校验失败", 502);
  return asset;
}

export async function cleanupGoogleFlowStaging(stagingId: string) {
  const dir = await ensureStagingDir(stagingId);
  await rm(dir, { recursive: true, force: true });
}

async function requireFfprobePath() {
  const status = await getFfmpegStatus().catch(() => null);
  const ffprobePath = status && !status.tools.ffprobe.error ? status.tools.ffprobe.path : null;
  if (!ffprobePath) {
    throw Object.assign(new Error("FFprobe 不可用，请先在「设置 → 插件市场 → FFmpeg」安装后再执行视频生成"), {
      name: "FfmpegRequiredError",
      code: "FFMPEG_REQUIRED",
      status: 424,
    });
  }
  return ffprobePath;
}

async function probeVideoPlayable(path: string, signal?: AbortSignal) {
  const ffprobePath = await requireFfprobePath();
  const boundedSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(15_000)]) : AbortSignal.timeout(15_000);
  const proc = Bun.spawn([ffprobePath, "-v", "error", "-show_entries", "format=duration", "-show_entries", "stream=codec_type,width,height", "-of", "json", path], {
    stdout: "pipe",
    stderr: "pipe",
    windowsHide: true,
  });
  const onAbort = () => { proc.kill("SIGKILL"); };
  boundedSignal.addEventListener("abort", onAbort, { once: true });
  try {
    const [stdout, exitCode] = await Promise.all([new Response(proc.stdout).text(), proc.exited]);
    if (boundedSignal.aborted) {
      signal?.throwIfAborted();
      fail("Google Flow 输出视频 FFprobe 校验超时", 504);
    }
    if (exitCode !== 0) fail("Google Flow 输出视频无法通过 FFprobe 解码校验", 502);
    const parsed = JSON.parse(stdout) as { format?: { duration?: string }; streams?: { codec_type?: string; width?: number; height?: number }[] };
    const videoStream = parsed.streams?.find(s => s.codec_type === "video");
    const duration = Number(parsed.format?.duration ?? 0);
    if (!videoStream || !(videoStream.width && videoStream.width > 0 && videoStream.height && videoStream.height > 0) || !(duration > 0)) {
      fail("Google Flow 输出视频缺少有效的视频流或时长元数据", 502);
    }
  } finally {
    boundedSignal.removeEventListener("abort", onAbort);
  }
}

async function readStagedVideo(stagingDir: string, filePath: string, signal?: AbortSignal): Promise<Extract<MediaAsset, { type: "binary" }> | null> {
  const resolved = resolve(stagingDir, filePath);
  if (!isWithin(stagingDir, resolved)) fail("Google Flow 输出路径越界", 403);
  const info = await lstat(resolved).catch((err: NodeJS.ErrnoException) => {
    if (err.code === "ENOENT") return null;
    throw err;
  });
  if (!info) return null;
  if (info.isSymbolicLink() || !info.isFile()) fail("Google Flow 输出文件不能是符号链接", 403);
  if (!info.size || info.size > maxMediaSize) fail("Google Flow 输出视频为空或超过 100 MB");
  const actual = await realpath(resolved);
  if (!isWithin(stagingDir, actual)) fail("Google Flow 输出路径越界", 403);
  const bytes = await readFile(actual);
  const mimeType = detectMimeType(bytes, "");
  if (!allowedVideoMimeTypes.has(mimeType)) fail(`Google Flow 输出视频格式不受支持：${mimeType}`);
  if (mimeType === "video/mp4" && (!bytes.includes(Buffer.from("ftyp")) || !bytes.includes(Buffer.from("moov")))) {
    fail("Google Flow 输出 MP4 容器结构不完整（缺少 ftyp/moov）", 502);
  }
  await probeVideoPlayable(actual, signal);
  return { type: "binary", mediaType: "video", data: bytes, mimeType };
}

const flowMusicCreditsPerSong = 5;
const flowMusicMinSeconds = 0.5;
const flowMusicMaxSeconds = 600;
const flowMusicOutFile = "sounds/music.mp3";

async function probeAudioPlayable(path: string, signal?: AbortSignal) {
  const ffprobePath = await requireFfprobePath();
  const boundedSignal = signal ? AbortSignal.any([signal, AbortSignal.timeout(15_000)]) : AbortSignal.timeout(15_000);
  const proc = Bun.spawn([ffprobePath, "-v", "error", "-show_entries", "format=duration", "-show_entries", "stream=codec_type", "-of", "json", path], {
    stdout: "pipe",
    stderr: "pipe",
    windowsHide: true,
  });
  const onAbort = () => { proc.kill("SIGKILL"); };
  boundedSignal.addEventListener("abort", onAbort, { once: true });
  try {
    const [stdout, exitCode] = await Promise.all([new Response(proc.stdout).text(), proc.exited]);
    if (boundedSignal.aborted) {
      signal?.throwIfAborted();
      fail("Google Flow Music 输出音频 FFprobe 校验超时", 504);
    }
    if (exitCode !== 0) fail("Google Flow Music 输出音频无法通过 FFprobe 解码校验", 502);
    const parsed = JSON.parse(stdout) as { format?: { duration?: string }; streams?: { codec_type?: string }[] };
    const audioStream = parsed.streams?.find(s => s.codec_type === "audio");
    const duration = Number(parsed.format?.duration ?? 0);
    if (!audioStream || !(duration > 0)) {
      fail("Google Flow Music 输出缺少有效的音频流或时长元数据", 502);
    }
    return duration;
  } finally {
    boundedSignal.removeEventListener("abort", onAbort);
  }
}

async function readStagedAudio(stagingDir: string, filePath: string, signal?: AbortSignal, expectedSeconds?: number): Promise<Extract<MediaAsset, { type: "binary" }> | null> {
  const resolved = resolve(stagingDir, filePath);
  if (!isWithin(stagingDir, resolved)) fail("Google Flow Music 输出路径越界", 403);
  const info = await lstat(resolved).catch((err: NodeJS.ErrnoException) => {
    if (err.code === "ENOENT") return null;
    throw err;
  });
  if (!info) return null;
  if (info.isSymbolicLink() || !info.isFile()) fail("Google Flow Music 输出文件不能是符号链接", 403);
  if (!info.size || info.size > maxMediaSize) fail("Google Flow Music 输出音频为空或超过 100 MB");
  const actual = await realpath(resolved);
  if (!isWithin(stagingDir, actual)) fail("Google Flow Music 输出路径越界", 403);
  const bytes = await readFile(actual);
  const mimeType = detectMimeType(bytes, "");
  if (!allowedAudioMimeTypes.has(mimeType)) fail(`Google Flow Music 输出格式不受支持：${mimeType}`);
  const duration = await probeAudioPlayable(actual, signal);
  if (expectedSeconds !== undefined) {
    const tolerance = Math.max(2, expectedSeconds * 0.1);
    if (Math.abs(duration - expectedSeconds) > tolerance) {
      fail(`Google Flow Music 输出时长 ${duration.toFixed(1)}s 与请求的 ${expectedSeconds}s 不符`, 502);
    }
  }
  return { type: "binary", mediaType: "audio", data: bytes, mimeType: mimeType === "audio/mp3" ? "audio/mpeg" : mimeType };
}

function tomlBasicString(value: string) {
  return `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/[\u0000-\u001f\u007f]/g, c => `\\u${c.codePointAt(0)!.toString(16).padStart(4, "0")}`)}"`;
}

function validateMusicRequest(request: AudioRequest) {
  const model = googleFlowModels.find(item => item.id === request.model && item.type === "audio");
  if (!model) fail(`Google Flow 不支持音频模型 ${request.model}`);
  if (request.images?.length || request.audios?.length) fail("Flow Music 仅支持文本提示词，不支持参考图片或音频");
  // prepareRequest maps the audio prompt to `text` (AudioRequest contract);
  // `prompt` only exists on directly-constructed requests.
  const prompt = (request.text ?? request.prompt ?? "").trim();
  if (!prompt) fail("Flow Music 提示词不能为空");
  const rawSeconds = (request as AudioRequest & { seconds?: unknown }).seconds ?? request.other?.seconds;
  const seconds = typeof rawSeconds === "number" ? rawSeconds : typeof rawSeconds === "string" ? Number(rawSeconds) : NaN;
  if (!Number.isFinite(seconds) || seconds < flowMusicMinSeconds || seconds > flowMusicMaxSeconds) {
    fail(`Flow Music 时长必须在 ${flowMusicMinSeconds}-${flowMusicMaxSeconds} 秒之间`);
  }
  const musicMaxCredits = parseMaxCredits(request.other?.musicMaxCredits);
  if (musicMaxCredits === null) {
    fail("请先在模型设置中填写「Flow Music 积分上限」（非负整数）以防止超额扣费");
  }
  const allowPublicClips = getGoogleFlowConfig().musicAllowPublicClips === true;
  if (!allowPublicClips) {
    fail("Flow Music 生成的片段可通过公开 URL 访问；须由所有者在供应商设置中显式允许公开 URL 后才能生成");
  }
  if (musicMaxCredits < flowMusicCreditsPerSong) {
    fail(`Flow Music 每首固定 ${flowMusicCreditsPerSong} 积分，当前上限不足`, 400);
  }
  return { model: model.id, prompt, seconds, musicMaxCredits, allowPublicClips };
}

async function readMusicManifest(stagingDir: string) {
  const manifestPath = join(stagingDir, "sounds", "manifest.json");
  const info = await lstat(manifestPath).catch(() => null);
  if (!info || info.isSymbolicLink() || !info.isFile() || !info.size || info.size > 1024 * 1024) return null;
  const actual = await realpath(manifestPath).catch(() => null);
  if (!actual || !isWithin(stagingDir, actual)) return null;
  try {
    return record(JSON.parse(await readFile(actual, "utf8")) as unknown);
  } catch {
    return null;
  }
}

type MusicProvenance = {
  source: "flow-music";
  costKnown: boolean;
  spent: number | null;
  costUnit: string | null;
  estimatedCost: number | null;
  deliveredSeconds: number | null;
  sha256: string | null;
  // ACT (GF-MUS-4b §E): la contabilización es un estado separado de la
  // disponibilidad del asset; un audio adoptado puede seguir pendiente.
  accountingStatus?: "reconciled" | "pending-reconciliation" | "over-cap";
};

export interface MusicBalanceReading { at: string; tokens: number | null; deltaTokens: number | null }

/** Cross-check MCP-reported spend against the manifest: any disagreement
 * (amount, lower-bound flag, or non-credit unit) is a discrepancy, never
 * silently resolved either way. Shared by the success and status=error
 * accounting paths so a charged composition can never be recovered as valid
 * while its reported consumption disagrees with the manifest. */
export function musicCostDiscrepancy(provenance: Pick<MusicProvenance, "costKnown" | "spent" | "costUnit">, replySpent: number | null, lowerBound: boolean) {
  return (provenance.costKnown && replySpent !== null && replySpent !== provenance.spent)
    || (lowerBound && provenance.costKnown)
    || (provenance.costKnown && provenance.costUnit !== "credits");
}

const musicTokensPerCredit = 12;

// ACT (GF-MUS-4b correcciones previas al merge): registro en proceso de las
// operaciones musicales enviadas. Un delta exacto solo puede atribuirse a
// ESTA generación si ninguna otra operación musical se envió durante la
// ventana de observación; en caso contrario el cargo permanece desconocido.
const activeMusicSubmissions = new Map<string, number>();
function musicInterferenceSince(excludeStagingId: string, sinceMs: number): boolean {
  return [...activeMusicSubmissions].some(([id, at]) => id !== excludeStagingId && at >= sinceMs);
}

/** Read the Flow Music balance (tokens) through the configured music
 * profile/home; null when unconfigured, locked out by the tool, or unreadable. */
async function readMusicBalanceTokens(signal?: AbortSignal): Promise<number | null> {
  const musicConfig = getGoogleFlowConfig();
  if (!musicConfig.musicCommand || !musicConfig.musicProfile || !musicConfig.musicHome) return null;
  try {
    const result = await withGflowMcp(
      { spend: false, signal, command: musicConfig.musicCommand, profile: musicConfig.musicProfile, home: musicConfig.musicHome },
      callTool => callTool("gflow_get_music_credits", {}),
    );
    if (result.authenticated !== true) return null;
    if (typeof result.tokens === "number" && Number.isFinite(result.tokens)) return result.tokens;
    if (typeof result.credits === "number" && Number.isFinite(result.credits)) return Math.round(result.credits * musicTokensPerCredit);
    return null;
  } catch {
    return null;
  }
}

/** GF-MUS-3 (policy B): when the manifest carries no measured cost, confirm the
 * charge by balance delta instead of assuming the estimate. The upstream
 * after-read can race the debit posting, so re-read a bounded number of times.
 * Confirmation requires the delta to equal exactly the expected price of this
 * one generation: a larger delta may include another concurrent charge and is
 * never attributed to this generation (it stays unknown for manual review). */
async function measureMusicDeltaCredits(beforeTokens: number, expectedCredits: number, signal?: AbortSignal, guard?: { profileVerified: boolean; interfered: () => boolean }): Promise<{ credits: number | null; readings: MusicBalanceReading[]; stopReason: string }> {
  // ACT (GF-MUS-4b §D): ventana de observación ampliada y acotada — el débito
  // puede postear con retraso — conservando CADA lectura. Un delta cero,
  // incluso sostenido durante toda la ventana, NO demuestra gratuidad: sigue
  // siendo desconocido. Un delta fuera de rango puede incluir consumos
  // concurrentes y jamás se atribuye automáticamente a esta generación.
  const expectedTokens = expectedCredits * musicTokensPerCredit;
  const readings: MusicBalanceReading[] = [];
  for (const delayMs of [0, 5000, 15000, 30000, 60000, 120000]) {
    if (delayMs > 0) await new Promise(resolve => setTimeout(resolve, delayMs));
    if (signal?.aborted) return { credits: null, readings, stopReason: "abortada" };
    const afterTokens = await readMusicBalanceTokens(signal);
    readings.push({ at: new Date().toISOString(), tokens: afterTokens, deltaTokens: afterTokens === null ? null : beforeTokens - afterTokens });
    if (afterTokens === null) continue;
    const deltaTokens = beforeTokens - afterTokens;
    if (deltaTokens === expectedTokens) {
      if (guard && (!guard.profileVerified || guard.interfered())) {
        return { credits: null, readings, stopReason: "identidad-o-interferencia-no-verificable" };
      }
      return { credits: expectedCredits, readings, stopReason: "delta-exacto" };
    }
    if (deltaTokens < 0 || deltaTokens > expectedTokens) return { credits: null, readings, stopReason: "delta-fuera-de-rango" };
  }
  return { credits: null, readings, stopReason: "sin-delta-exacto-en-ventana" };
}

/** Validate the real upstream manifest shape: `sounds` is an ID-indexed object
 * in manifest.json (the MCP report uses an array). No public_url is kept. */
function validateMusicManifest(manifest: Record<string, unknown> | null, fileBytes: Uint8Array, expectedSeconds: number): MusicProvenance {
  if (!manifest) fail("Flow Music 未返回 manifest.json", 502);
  const sounds = manifest.sounds;
  if (!sounds || typeof sounds !== "object" || Array.isArray(sounds)) fail("Flow Music manifest 结构不符合上游格式", 502);
  const entry = record((sounds as Record<string, unknown>).music);
  if (!Object.keys(entry).length) fail("Flow Music manifest 缺少 music 记录", 502);
  if (entry.id !== "music" || entry.file !== "music.mp3" || entry.status !== "made" || entry.source !== "flow-music") {
    fail("Flow Music manifest 记录身份或溯源不一致", 502);
  }
  const requested = typeof entry.requested_seconds === "number" ? entry.requested_seconds : NaN;
  const delivered = typeof entry.delivered_seconds === "number" ? entry.delivered_seconds : NaN;
  if (!Number.isFinite(requested) || Math.abs(requested - expectedSeconds) > 0.001 || !(delivered > 0)) {
    fail("Flow Music manifest 时长与请求不一致", 502);
  }
  const sha256 = typeof entry.sha256 === "string" ? entry.sha256 : null;
  if (sha256) {
    const actual = new Bun.CryptoHasher("sha256").update(fileBytes).digest("hex");
    if (actual !== sha256) fail("Flow Music 输出文件与其 manifest 哈希不一致", 502);
  }
  const cost = entry.cost && typeof entry.cost === "object" && !Array.isArray(entry.cost) ? record(entry.cost) : null;
  const costAmount = cost && typeof cost.amount === "number" ? cost.amount : null;
  return {
    source: "flow-music",
    costKnown: costAmount !== null,
    spent: costAmount,
    costUnit: cost && typeof cost.unit === "string" ? cost.unit : null,
    estimatedCost: typeof entry.estimated_cost === "number" ? entry.estimated_cost : null,
    deliveredSeconds: delivered,
    sha256,
  };
}

async function stageInputImage(stagingDir: string, image: MediaInput, fileStem: string): Promise<string> {
  const bytes = image.type === "base64"
    ? Buffer.from(image.data.replace(/^data:[^;]+;base64,/, ""), "base64")
    : image.type === "binary" ? Buffer.from(image.data) : null;
  if (!bytes || !bytes.byteLength || bytes.byteLength > maxMediaSize) fail("参考图片无效或超过 100 MB");
  const mimeType = detectMimeType(bytes, image.mimeType ?? "");
  if (!allowedImageMimeTypes.has(mimeType)) fail(`参考图片格式不受支持：${mimeType}`);
  const meta = await createMediaTools().inspectImage({ type: "binary", data: bytes, mimeType }).catch(() => null);
  if (!meta || meta.width <= 0 || meta.height <= 0) fail("参考图片解码或尺寸校验失败");
  const ext = mimeType === "image/png" ? "png" : mimeType === "image/webp" ? "webp" : "jpg";
  const target = join(stagingDir, `${fileStem}.${ext}`);
  await writeAtomic(target, bytes, { exclusive: true });
  return target;
}

async function stageInputVideo(stagingDir: string, video: MediaInput, fileStem: string, signal?: AbortSignal): Promise<string> {
  const bytes = video.type === "base64"
    ? Buffer.from(video.data.replace(/^data:[^;]+;base64,/, ""), "base64")
    : video.type === "binary" ? Buffer.from(video.data) : null;
  if (!bytes || !bytes.byteLength || bytes.byteLength > maxMediaSize) fail("源视频无效或超过 100 MB");
  const mimeType = (video.mimeType ?? "").split(";")[0]?.trim().toLowerCase() || detectMimeType(bytes, "video/mp4");
  const ext = allowedEditVideoMimeTypes[mimeType];
  if (!ext) fail(`Google Flow 视频编辑仅支持 mp4/mov/m4v/avi/3gp 容器，不支持：${mimeType}`);
  const fileName = `${fileStem}.${ext}`;
  const target = join(stagingDir, fileName);
  await writeAtomic(target, bytes, { exclusive: true });
  const verified = await readStagedVideo(stagingDir, fileName, signal);
  if (!verified) fail("源视频本地流校验失败，请确认文件为有效视频");
  return target;
}

export function buildGflowMcpEnv(
  config: GoogleFlowConfig,
  stagingDir?: string,
  profile?: string,
  home?: string,
  applyBrowserOptions = true,
) {
  const env: Record<string, string> = {};
  if (process.env.PATH) env.PATH = process.env.PATH;
  if (process.env.HOME) env.HOME = process.env.HOME;
  if (process.env.DISPLAY) env.DISPLAY = process.env.DISPLAY;
  if (process.env.WAYLAND_DISPLAY) env.WAYLAND_DISPLAY = process.env.WAYLAND_DISPLAY;
  if (process.env.XAUTHORITY) env.XAUTHORITY = process.env.XAUTHORITY;
  if (process.env.DBUS_SESSION_BUS_ADDRESS) env.DBUS_SESSION_BUS_ADDRESS = process.env.DBUS_SESSION_BUS_ADDRESS;
  const effectiveProfile = profile ?? config.profile;
  if (effectiveProfile) env.GFLOW_CLI_PROFILE = effectiveProfile;
  if (home) env.GFLOW_CLI_HOME = home;
  if (stagingDir) env.GFLOW_CLI_OUTPUT_DIR = stagingDir;
  if (applyBrowserOptions) {
    if (config.browserVisibility === "headless" || config.browserVisibility === "headed") {
      env.GFLOW_CLI_BROWSER_VISIBILITY = config.browserVisibility;
    }
    if (config.browserWindowPosition === "chrome") {
      env.GFLOW_CLI_BROWSER_WINDOW_POSITION = "";
    } else if (config.browserWindowPosition) {
      env.GFLOW_CLI_BROWSER_WINDOW_POSITION = config.browserWindowPosition;
    }
  }
  return env;
}

// Bounded, self-cleaning FIFO async mutex keyed by canonical (home, profile).
// Prevents overlapping subprocesses from contending on the same gflow ProfileLease
// while keeping independent profiles (and Flow Music) fully concurrent.
// Each held scope carries its own child FIFO queue in AsyncLocalStorage so:
//   - sequential nested calls (e.g. generateAudio -> measureMusicDeltaCredits) never deadlock
//   - concurrent nested sibling calls (Promise.all inside an active slot) still serialize FIFO
const maxQueuedPerProfile = 32;
type ProfileWaiter = {
  signal?: AbortSignal;
  canceled: boolean;
  onAbort?: () => void;
  start: () => void;
};
type ProfileQueueState = {
  active: boolean;
  waiters: ProfileWaiter[];
};
const profileQueues = new Map<string, ProfileQueueState>();
const heldProfileSlots = new AsyncLocalStorage<Map<string, ProfileQueueState>>();

function snapshotProductionAuthGuard() {
  const initial = currentContextProductionAuth();
  const hadActive = initial?.status === "active";
  const initialId = initial?.id;
  return () => {
    if (!hadActive) return;
    const current = currentContextProductionAuth();
    if (!current || current.status !== "active" || current.id !== initialId) {
      fail(
        "La autorización de producción de Creative Studio fue revocada o reemplazada mientras la operación estaba en cola; no se envió.",
        403,
        "PRODUCTION_AUTH_REVOKED",
      );
    }
  };
}

async function assertProfileSlotUnchanged(
  expected: { key: string; home: string; profile: string },
  options?: { profile?: string; home?: string },
) {
  const current = await resolveProfileQueueKey(getGoogleFlowConfig(), options);
  if (current.key !== expected.key) {
    fail(
      `La configuración de perfil/home de Google Flow cambió mientras la operación estaba en cola (${expected.profile || "(defecto)"} @ ${expected.home} → ${current.profile || "(defecto)"} @ ${current.home}); no se envió.`,
      409,
      "FLOW_PROFILE_CHANGED_WHILE_QUEUED",
    );
  }
}

export async function resolveProfileQueueKey(
  config: GoogleFlowConfig,
  options?: { profile?: string; home?: string },
): Promise<{ key: string; home: string; profile: string }> {
  const rawHome = options?.home?.trim() || process.env.GFLOW_CLI_HOME?.trim() || defaultGflowHomeDir();
  const canonicalHome = await realpath(rawHome).catch(() => resolve(rawHome));
  const rawProfile = options?.profile?.trim()
    || config.profile?.trim()
    || process.env.GFLOW_CLI_PROFILE?.trim()
    || (await readGflowDefaultProfile(canonicalHome))
    || "";
  const profile = rawProfile.trim().toLowerCase();
  return { key: `${canonicalHome}::${profile}`, home: canonicalHome, profile };
}

export function getGoogleFlowQueueStats() {
  return [...profileQueues.entries()].map(([key, state]) => ({
    key,
    active: state.active,
    queued: state.waiters.length,
  }));
}

export async function withGoogleFlowProfileSlot<T>(
  options: {
    key: string;
    signal?: AbortSignal;
    onQueued?: (position: number) => void | Promise<void>;
    onExecuting?: () => void | Promise<void>;
  },
  run: () => Promise<T>,
): Promise<T> {
  options.signal?.throwIfAborted();
  const held = heldProfileSlots.getStore();
  const scopedState = held?.get(options.key);
  const isTopLevel = !scopedState;
  let state = scopedState ?? profileQueues.get(options.key);
  if (!state) {
    state = { active: false, waiters: [] };
    if (isTopLevel) profileQueues.set(options.key, state);
  }
  const acquired = !state.active;
  if (!acquired) {
    if (state.waiters.length >= maxQueuedPerProfile) {
      fail(`La cola local de Google Flow para este perfil alcanzó el máximo (${maxQueuedPerProfile}); reintenta más tarde.`, 429, "PROFILE_QUEUE_FULL");
    }
    const position = state.waiters.length + 1;
    // Push waiter synchronously before awaiting onQueued so concurrent bursts
    // cannot overshoot maxQueuedPerProfile during the microtask gap.
    let resolveWait!: () => void;
    let rejectWait!: (reason: unknown) => void;
    const waitPromise = new Promise<void>((res, rej) => { resolveWait = res; rejectWait = rej; });
    const waiter: ProfileWaiter = {
      signal: options.signal,
      canceled: false,
      start: () => {
        if (waiter.onAbort) options.signal?.removeEventListener("abort", waiter.onAbort);
        resolveWait();
      },
    };
    if (options.signal) {
      if (options.signal.aborted) {
        throw options.signal.reason instanceof Error ? options.signal.reason : new Error("Operación cancelada en cola");
      }
      waiter.onAbort = () => {
        waiter.canceled = true;
        const idx = state!.waiters.indexOf(waiter);
        if (idx >= 0) state!.waiters.splice(idx, 1);
        if (isTopLevel && !state!.active && !state!.waiters.length) profileQueues.delete(options.key);
        rejectWait(options.signal?.reason instanceof Error ? options.signal.reason : new Error("Operación cancelada en cola"));
      };
      options.signal.addEventListener("abort", waiter.onAbort, { once: true });
    }
    state.waiters.push(waiter);
    try {
      await options.onQueued?.(position);
    } catch (error) {
      waiter.canceled = true;
      const idx = state.waiters.indexOf(waiter);
      if (idx >= 0) state.waiters.splice(idx, 1);
      if (waiter.onAbort) options.signal?.removeEventListener("abort", waiter.onAbort);
      if (isTopLevel && !state.active && !state.waiters.length) profileQueues.delete(options.key);
      throw error;
    }
    await waitPromise;
  } else {
    state.active = true;
  }

  const nextHeld = new Map(held);
  nextHeld.set(options.key, { active: false, waiters: [] });
  try {
    options.signal?.throwIfAborted();
    await options.onExecuting?.();
    return await heldProfileSlots.run(nextHeld, run);
  } finally {
    let next: ProfileWaiter | undefined;
    while (state.waiters.length) {
      const candidate = state.waiters.shift()!;
      if (!candidate.canceled) {
        next = candidate;
        break;
      }
    }
    if (next) {
      state.active = true;
      next.start();
    } else {
      state.active = false;
      if (isTopLevel) profileQueues.delete(options.key);
    }
  }
}

const gflowGenerationTimeoutMs = 300_000;

async function withGflowMcp<T>(
  options: { spend: boolean; stagingDir?: string; signal?: AbortSignal; timeoutMs?: number; command?: string; profile?: string; home?: string },
  run: (callTool: (name: string, args: Record<string, unknown>) => Promise<Record<string, unknown>>) => Promise<T>,
): Promise<T> {
  const config = getGoogleFlowConfig();
  const isMusicInvocation = Boolean(
    (options.home && options.home === config.musicHome)
    || (options.profile && options.profile === config.musicProfile)
    || (options.command && options.command === config.musicCommand),
  );
  const effectiveProfile = options.profile ?? (isMusicInvocation ? config.musicProfile : config.profile);
  const effectiveHome = options.home ?? (isMusicInvocation ? config.musicHome : undefined);
  const slot = await resolveProfileQueueKey(config, { profile: effectiveProfile, home: effectiveHome });
  return withGoogleFlowProfileSlot({ key: slot.key, signal: options.signal }, async () => {
    const command = await resolveGflowCommand(options.command ? { ...config, command: options.command } : config);
    const args = ["mcp", "run", ...(options.spend ? [] : ["--no-spend"])];
    const { client, close } = await connectMcpServer({
      name: "Toonflow Google Flow",
      enabled: true,
      transport: "stdio",
      command,
      args,
      env: buildGflowMcpEnv(config, options.stagingDir, options.profile, options.home, !isMusicInvocation),
    });
    const onAbort = () => { void close().catch(() => {}); };
    options.signal?.addEventListener("abort", onAbort, { once: true });
    const timeout = options.timeoutMs ?? (options.spend ? gflowGenerationTimeoutMs : undefined);
    try {
      return await run(async (name, toolArgs) => {
        options.signal?.throwIfAborted();
        const result = await client.callTool(
          { name, arguments: toolArgs },
          { signal: options.signal, ...(timeout ? { timeout } : {}) },
        );
        const structured = record(result.structuredContent);
        const text = Array.isArray(result.content)
          ? result.content.filter((item): item is { type: "text"; text: string } => item?.type === "text" && typeof item.text === "string").map(item => item.text).join("\n")
          : "";
        let parsedText: Record<string, unknown> = {};
        if (!Object.keys(structured).length && text) {
          try { parsedText = record(JSON.parse(text)); } catch { parsedText = {}; }
        }
        const payload = Object.keys(structured).length ? structured : parsedText;
        if (result.isError) {
          const message = typeof payload.error === "string" ? payload.error : text || `gflow tool ${name} failed`;
          throw Object.assign(new Error(message), { status: 502, gflowPayload: payload });
        }
        return Object.keys(payload).length ? payload : { text };
      });
    } finally {
      options.signal?.removeEventListener("abort", onAbort);
      await close().catch(() => {});
    }
  });
}

async function probeGflowVersion(commandPath: string | null): Promise<string | null> {
  if (!commandPath) return null;
  try {
    const proc = Bun.spawn([commandPath, "--version"], {
      stdout: "pipe",
      stderr: "pipe",
      windowsHide: true,
      env: {
        ...(process.env.PATH ? { PATH: process.env.PATH } : {}),
        ...(process.env.HOME ? { HOME: process.env.HOME } : {}),
      },
    });
    const timer = setTimeout(() => { proc.kill("SIGKILL"); }, 5_000);
    try {
      const [stdout, exitCode] = await Promise.all([new Response(proc.stdout).text(), proc.exited]);
      if (exitCode !== 0) return null;
      const line = stdout.trim().split(/\r?\n/)[0]?.trim();
      return line || null;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}

async function readGflowDefaultProfile(homeDir: string): Promise<string | null> {
  try {
    const raw = await readFile(join(homeDir, "config.toml"), "utf8");
    const match = /^\s*default_profile\s*=\s*"([^"]+)"\s*$/m.exec(raw);
    return match?.[1] ?? null;
  } catch {
    return null;
  }
}

function defaultGflowHomeDir(): string {
  if (process.platform === "win32") return join(process.env.LOCALAPPDATA ?? join(homedir(), "AppData", "Local"), "gflow-cli");
  if (process.platform === "darwin") return join(homedir(), "Library", "Application Support", "gflow-cli");
  return join(process.env.XDG_DATA_HOME ?? join(homedir(), ".local", "share"), "gflow-cli");
}

export async function getGoogleFlowRuntimeDiagnostics() {
  assertLocalReadOnlyAccess();
  const config = getGoogleFlowConfig();
  let commandResolved: string | null = null;
  let commandSource: "config" | "path" | "default" | "missing" = "missing";
  try {
    if (config.command) {
      commandResolved = await resolveGflowCommand(config);
      commandSource = "config";
    } else {
      const pathHit = Bun.which("gflow");
      commandResolved = await resolveGflowCommand(config);
      commandSource = pathHit ? "path" : "default";
    }
  } catch {
    commandResolved = null;
    commandSource = "missing";
  }
  const gflowVersion = await probeGflowVersion(commandResolved);
  const effectiveHome = process.env.GFLOW_CLI_HOME?.trim() || defaultGflowHomeDir();
  const homeSource = process.env.GFLOW_CLI_HOME?.trim() ? "env" : "gflow-default";
  const tomlProfile = await readGflowDefaultProfile(effectiveHome);
  const effectiveProfile = config.profile || process.env.GFLOW_CLI_PROFILE?.trim() || tomlProfile || "";
  const profileSource = config.profile ? "config"
    : process.env.GFLOW_CLI_PROFILE?.trim() ? "env"
      : tomlProfile ? "config.toml" : "unset";
  const browserVisibility = config.browserVisibility === "headless" || config.browserVisibility === "headed"
    ? config.browserVisibility
    : (process.env.GFLOW_CLI_BROWSER_VISIBILITY?.trim() || "auto");
  const browserVisibilitySource = config.browserVisibility === "headless" || config.browserVisibility === "headed"
    ? "config"
    : process.env.GFLOW_CLI_BROWSER_VISIBILITY?.trim() ? "env" : "gflow-default";
  const browserWindowPosition = config.browserWindowPosition === "chrome"
    ? "chrome"
    : config.browserWindowPosition
      ? config.browserWindowPosition
      : process.env.GFLOW_CLI_BROWSER_WINDOW_POSITION !== undefined
        ? (process.env.GFLOW_CLI_BROWSER_WINDOW_POSITION || "chrome")
        : "-30000,-30000";
  const browserWindowPositionSource = config.browserWindowPosition
    ? "config"
    : process.env.GFLOW_CLI_BROWSER_WINDOW_POSITION !== undefined ? "env" : "gflow-default";
  const transport = process.env.GFLOW_CLI_TRANSPORT?.trim() || "direct_http";
  const transportSource = process.env.GFLOW_CLI_TRANSPORT?.trim() ? "env" : "gflow-default";

  let musicCommandResolved: string | null = null;
  if (config.musicCommand) {
    try {
      musicCommandResolved = await resolveGflowCommand({ ...config, command: config.musicCommand });
    } catch {
      musicCommandResolved = null;
    }
  }
  const musicVersion = await probeGflowVersion(musicCommandResolved);
  const warnings: string[] = [];
  if (browserVisibility === "headless") {
    warnings.push("Headless forzado: gflow marca como no soportadas las formas de UI no medidas (p. ej. nano3 16:9, i2i multi-referencia o sin project, i2v/r2v con límite de créditos). Los fallos o rechazos WAF en esas formas reflejan un límite de gflow, no un fallo de ToonFlow; no evita autenticación ni verificaciones.");
  }
  if (process.platform === "linux" && browserWindowPosition === "-30000,-30000") {
    warnings.push("Posición fuera de pantalla (-30000,-30000) no medida ni confirmada en Linux/X11; algunos gestores de ventanas la reubican en pantalla y Chrome sigue tomando foco de teclado al abrirse. La investigación de experiencia en X11 sigue abierta.");
  }
  if (config.musicCommand && !musicCommandResolved) {
    warnings.push("Flow Music tiene configurado un ejecutable no válido o inaccesible.");
  }

  return {
    enabled: isGoogleFlowEnabled(),
    generationAuthorized: isGoogleFlowGenerationAuthorized(),
    commandConfigured: config.command || "",
    profileConfigured: config.profile || "",
    browserVisibilityConfigured: config.browserVisibility || "auto",
    browserWindowPositionConfigured: config.browserWindowPosition || "",
    commandResolved,
    commandSource,
    gflowVersion,
    effectiveHome,
    homeSource,
    effectiveProfile: effectiveProfile || null,
    profileSource,
    browserVisibility,
    browserVisibilitySource,
    browserWindowPosition,
    browserWindowPositionSource,
    transport,
    transportSource,
    displaySession: {
      platform: process.platform,
      xdgSessionType: process.env.XDG_SESSION_TYPE || null,
      hasDisplay: Boolean(process.env.DISPLAY),
      hasWaylandDisplay: Boolean(process.env.WAYLAND_DISPLAY),
    },
    flowMusic: {
      commandConfigured: config.musicCommand || "",
      commandResolved: musicCommandResolved,
      gflowVersion: musicVersion,
      home: config.musicHome || null,
      profile: config.musicProfile || null,
      allowPublicClips: config.musicAllowPublicClips === true,
      authorized: isGoogleFlowMusicAuthorized(),
    },
    warnings,
  };
}

export async function listGoogleFlowRemoteProjects(profile?: string, signal?: AbortSignal) {
  assertLocalReadOnlyAccess();
  return withGflowMcp({ spend: false, signal, ...(profile ? { profile } : {}) }, async callTool => (
    callTool("gflow_list_projects", { ...(profile ? { profile } : {}), limit: 100, offset: 0 })
  ));
}

export async function inspectGoogleFlowReadOnly(signal?: AbortSignal) {
  assertLocalReadOnlyAccess();
  return withGflowMcp({ spend: false, signal }, async callTool => {
    const models = await callTool("gflow_list_models", {});
    const credits = await callTool("gflow_get_credits", {});
    return { models, credits };
  });
}

function validateImageRequest(request: ImageRequest) {
  const model = googleFlowModels.find(item => item.id === request.model && item.type === "image");
  if (!model) fail(`Google Flow 不支持图片模型 ${request.model}`);
  if (request.mask) fail("Google Flow 不支持局部重绘遮罩（mask）");
  const referenceImages = request.images ?? [];
  const maxRefs = imageRefCaps[model.id] ?? 0;
  if (referenceImages.length > maxRefs) {
    fail(`${model.label} 最多支持 ${maxRefs} 张参考图片，当前传入 ${referenceImages.length} 张`);
  }
  const mode = (request as ImageRequest & { mode?: ImageMode }).mode;
  if (mode !== undefined && !["text", "singleImage", "multiReference"].includes(mode)) {
    fail(`Google Flow 不支持图片生成模式 ${String(mode)}`);
  }
  if (mode === "text" && referenceImages.length > 0) fail("文生图模式不能附带参考图片");
  if (mode === "singleImage" && referenceImages.length !== 1) fail("单图参考模式需要提供 1 张参考图片");
  if (mode === "multiReference" && referenceImages.length < 1) fail("多图参考模式至少需要提供 1 张参考图片");
  if (request.n !== undefined && request.n !== 1) fail("Google Flow 每次仅支持生成 1 张图片");
  if (request.size && request.size !== "1K") fail("Google Flow 仅支持原生 1K 分辨率，不支持放大规格");
  const ratio = request.ratio || "1:1";
  if (!allowedImageRatios.includes(ratio)) fail(`Google Flow 不支持画幅比例 ${ratio}`);
  return { model: request.model, aspect: ratio, referenceImages };
}

function parseMaxCredits(value: unknown) {
  if (typeof value === "number") return Number.isSafeInteger(value) && value >= 0 ? value : null;
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
  }
  return null;
}

export function validateVideoRequest(request: VideoRequest, requireCreditCap = true) {
  const model = googleFlowModels.find(item => item.id === request.model && item.type === "video");
  if (!model) fail(`Google Flow 不支持视频模型 ${request.model}`);
  if (request.audios?.length) {
    fail("Google Flow 视频暂不支持参考音频");
  }
  if (request.generateAudio !== undefined) {
    fail("Google Flow 视频模型不支持自定义音频生成开关（generateAudio）");
  }

  const images = request.images ?? [];
  const videos = request.videos ?? [];
  const maxRefs = videoRefCaps[model.id] ?? 0;
  let initialImage: MediaInput | undefined;
  let endImage: MediaInput | undefined;
  let sourceVideo: MediaInput | undefined;
  let referenceImages: MediaInput[] = [];
  let gflowMode: "t2v" | "i2v" | "r2v" | "edit" = "t2v";

  const isV2vModeArray = Array.isArray(request.mode) && request.mode.some(item => item.startsWith("videoReference:"));
  if (videos.length > 0 || isV2vModeArray) {
    if (model.id !== "omni_1_2_flash") {
      fail(`仅 Omni 1.2 Flash 支持视频编辑 (V2V)，${model.label} 不支持参考视频`);
    }
    if (Array.isArray(request.mode) && request.mode.some(item => !/^videoReference:1$|^imageReference:\d+$/.test(item))) {
      fail(`Google Flow 不支持视频编辑模式 ${JSON.stringify(request.mode)}`);
    }
    if (request.firstFrame || request.lastFrame) {
      fail("视频编辑模式 (V2V) 不能同时使用首帧或尾帧参数");
    }
    if (videos.length !== 1) {
      fail(videos.length === 0 ? "视频编辑模式 (V2V) 必须提供 1 个本地源视频" : `Google Flow 视频编辑每次仅支持 1 个源视频，当前传入 ${videos.length} 个`);
    }
    if (images.length > editRefCap) {
      fail(`Omni 1.2 Flash 视频编辑最多支持 ${editRefCap} 张参考图片，当前传入 ${images.length} 张`);
    }
    if (request.duration !== undefined) {
      fail("Omni 1.2 Flash 视频编辑沿用源视频时长，不支持单独指定输出时长");
    }
    gflowMode = "edit";
    sourceVideo = videos[0];
    referenceImages = images;
  } else if (Array.isArray(request.mode)) {
    const refToken = request.mode.find(item => /^imageReference:\d+$/.test(item));
    if (!refToken || request.mode.some(item => !/^imageReference:\d+$/.test(item))) {
      fail(`Google Flow 不支持视频参考模式 ${JSON.stringify(request.mode)}`);
    }
    if (request.firstFrame || request.lastFrame) {
      fail("多图参考生视频模式 (r2v) 不能同时使用首帧或尾帧参数");
    }
    if (!images.length) fail("多图参考生视频模式至少需要提供 1 张参考图片");
    if (images.length > maxRefs) {
      fail(`${model.label} 多图参考生视频最多支持 ${maxRefs} 张参考图片，当前传入 ${images.length} 张`);
    }
    gflowMode = "r2v";
    referenceImages = images;
  } else if (request.mode === "text") {
    if (request.firstFrame || request.lastFrame || images.length) {
      fail("文生视频模式不能附带参考图片或首尾帧");
    }
    gflowMode = "t2v";
  } else if (request.mode === "singleImage") {
    if ((request.firstFrame && images.length) || request.lastFrame || images.length > 1) {
      fail("单图生视频模式仅支持 1 张首帧图片，不能同时传入 firstFrame 与 images，也不支持尾帧或多图参考");
    }
    initialImage = request.firstFrame ?? images[0];
    if (!initialImage) fail("单图生视频模式需要提供一张首帧图片");
    gflowMode = "i2v";
  } else if (request.mode === "endFrameOptional" || request.mode === "startEndRequired") {
    if ((request.firstFrame || request.lastFrame) && images.length) {
      fail("首尾帧生视频模式不能同时传入 firstFrame/lastFrame 与 images，请仅保留一种输入方式");
    }
    if (images.length > 2) fail("首尾帧生视频模式最多支持首帧与尾帧共 2 张图片");
    initialImage = request.firstFrame ?? images[0];
    endImage = request.lastFrame ?? images[1];
    if (!initialImage) fail("首尾帧生视频模式必须提供首帧图片（不支持仅提供尾帧）");
    if (request.mode === "startEndRequired" && !endImage) fail("首尾帧必填模式需要同时提供首帧与尾帧图片");
    gflowMode = "i2v";
  } else if (request.mode !== undefined) {
    fail(`Google Flow 不支持视频生成模式 ${String(request.mode)}`);
  } else if (request.firstFrame || request.lastFrame) {
    if (images.length) {
      fail("不能同时传入 firstFrame/lastFrame 与 images，请明确指定生成模式或仅保留一种输入方式");
    }
    initialImage = request.firstFrame;
    endImage = request.lastFrame;
    if (!initialImage) fail("Google Flow 不支持仅提供尾帧，必须同时提供首帧图片");
    gflowMode = "i2v";
  } else if (images.length === 1) {
    initialImage = images[0];
    gflowMode = "i2v";
  } else if (images.length > 1) {
    if (images.length > maxRefs) {
      fail(`${model.label} 多图参考生视频最多支持 ${maxRefs} 张参考图片，当前传入 ${images.length} 张`);
    }
    gflowMode = "r2v";
    referenceImages = images;
  }

  const aspect = request.ratio || "9:16";
  if (!allowedVideoRatios.includes(aspect)) fail(`Google Flow 视频不支持画幅比例 ${aspect}`);
  const allowedDurations = model.id === "omni_1_2_flash" ? omniFlashDurations : veoLiteDurations;
  if (request.duration !== undefined && !allowedDurations.includes(request.duration)) {
    fail(`模型 ${model.label} 不支持 ${request.duration} 秒时长`);
  }
  if (model.id === "omni_1_2_flash" && endImage && request.duration !== undefined && request.duration > omniEndFrameMaxDuration) {
    fail(`Omni 1.2 Flash 使用尾帧插值时最长支持 ${omniEndFrameMaxDuration} 秒时长`);
  }
  if (model.id !== "omni_1_2_flash" && gflowMode === "r2v" && request.duration !== undefined && request.duration !== veoR2vDuration) {
    fail(`${model.label} 多图参考生视频 (r2v) 仅支持 ${veoR2vDuration} 秒时长`);
  }
  let resolution: string | undefined;
  if (model.id === "omni_1_2_flash") {
    if (request.resolution && !["360p", "720p"].includes(request.resolution)) {
      fail(`Omni 1.2 Flash 仅支持 360p 或 720p 分辨率，不支持 ${request.resolution}`);
    }
    resolution = request.resolution || undefined;
  } else if (request.resolution && request.resolution !== flowDefaultResolution) {
    fail(`${model.label} 由 Flow 自动控制分辨率，不支持手动指定 ${request.resolution}`);
  }
  const maxCredits = parseMaxCredits(request.other?.maxCredits);
  if (requireCreditCap && maxCredits === null) {
    fail("请先在模型设置中填写「最大积分上限 (max_credits)」（非负整数）以防止超额扣费");
  }
  return { model: model.id, aspect, duration: request.duration, resolution, gflowMode, initialImage, endImage, sourceVideo, referenceImages, maxCredits };
}

export type GoogleFlowMcpRunner = <T>(
  options: { spend: boolean; stagingDir?: string; signal?: AbortSignal; timeoutMs?: number; command?: string; profile?: string; home?: string },
  run: (callTool: (name: string, args: Record<string, unknown>) => Promise<Record<string, unknown>>) => Promise<T>,
) => Promise<T>;

export function createGoogleFlowRuntimeProvider(
  signal?: AbortSignal,
  saveTaskData?: (data: ProviderTaskData) => Promise<void>,
  onStaging?: (stagingId: string) => void,
  workspaceDirectory?: string,
  runtimeOptions?: { runMcp?: GoogleFlowMcpRunner },
) {
  const runMcp: GoogleFlowMcpRunner = runtimeOptions?.runMcp ?? withGflowMcp;
  const sourceRevision = createHash("sha256").update(JSON.stringify({ id: googleFlowProviderId, version: googleFlowVersion, models: googleFlowModels })).digest("hex");
  const config = getGoogleFlowConfig() as Record<string, unknown>;
  const tool: ProviderTools = {
    fetch: globalThis.fetch,
    errorMessage: value => value instanceof Error ? value.message : String(value),
    hash: Bun.hash,
    image: Bun.Image,
    media: {
      inspectImage: async () => fail("Google Flow 不支持内置图片处理"),
      resizeImage: async () => fail("Google Flow 不支持内置图片缩放"),
    },
    audio: {
      convert: async () => fail("Google Flow 不支持音频转码"),
    },
    ffmpeg: async () => fail("Google Flow 不使用 FFmpeg"),
    terminal: async () => fail("Google Flow 不允许调用通用终端", 403),
  };

  return {
    id: googleFlowProviderId,
    label: "Google Flow (Local)",
    icon: undefined,
    version: googleFlowVersion,
    apiUrl: undefined,
    modelsUrl: undefined,
    protocol: undefined,
    readme: googleFlowProviderMetadata().readme,
    rules: googleFlowRules,
    models: googleFlowModels,
    sourceRevision,
    config,
    signal,
    saveTaskData,
    queryFetch: globalThis.fetch,
    tool,
    getBalance: async (): Promise<ProviderBalance> => {
      assertLocalReadOnlyAccess();
      const balance = await withGflowMcp({ spend: false, signal }, async callTool => {
        const result = await callTool("gflow_get_credits", {});
        if (result.authenticated !== true || typeof result.credits !== "number") {
          fail("Google Flow 账号未登录或无法读取积分余额", 401);
        }
        return { balance: result.credits, unit: "Flow video credits" } as ProviderBalance;
      });
      // GF-MUS-3: Flow Music balance is a separate account read through the
      // independently configured music profile/home (read-only, spends
      // nothing). Best-effort: unconfigured, locked, unauthenticated or older
      // executables without the tool simply omit the field.
      const musicConfig = getGoogleFlowConfig();
      if (musicConfig.musicCommand && musicConfig.musicProfile && musicConfig.musicHome && isGoogleFlowMusicAuthorized()) {
        try {
          const music = await withGflowMcp(
            { spend: false, signal, command: musicConfig.musicCommand, profile: musicConfig.musicProfile, home: musicConfig.musicHome },
            callTool => callTool("gflow_get_music_credits", {}),
          );
          if (music.authenticated === true && typeof music.credits === "number") balance.musicBalance = music.credits;
        } catch { /* music balance is supplementary; the video balance stands */ }
      }
      return balance;
    },
    getPrice: async (request: ProviderPriceRequest): Promise<ProviderPrice | null> => {
      assertLocalReadOnlyAccess();
      if (request.type === "image") {
        validateImageRequest(request as ImageRequest);
        return {
          price: "0 Flow credits (daily image quota)",
          tips: "0 Flow credits under current image policy; daily image quota applies (remaining quota unknown).",
        };
      }
      if (request.type === "video") {
        validateVideoRequest(request as VideoRequest, false);
        return {
          price: "按 Flow 实时报价扣费",
          tips: "提交前由 gflow 按 maxCredits 硬上限校验；未知费用不视作 0，受账号 Veo 积分余额限制。",
        };
      }
      if (request.type === "audio") {
        const model = googleFlowModels.find(item => item.id === (request as AudioRequest).model && item.type === "audio");
        if (!model) fail(`Google Flow 不支持音频模型 ${(request as AudioRequest).model}`);
        return {
          price: `${flowMusicCreditsPerSong} Flow Music credits/song`,
          tips: "Flow Music 使用独立积分预算（与视频积分分离），固定每首 5 积分；未知费用不视作 0。片段可通过公开 URL 访问，须显式同意 allow_public_clips。",
        };
      }
      return null;
    },
    generateImage: async (request: ImageRequest): Promise<MediaAsset[]> => {
      if (!isGoogleFlowEnabled()) fail("Google Flow (Local) 尚未启用或当前环境不支持", 403);
      if (!isGoogleFlowGenerationAuthorized()) {
        fail("Google Flow 自动生成当前已锁定，需先完成上游访问许可确认与 GF-2 授权", 403);
      }
      const { model, aspect, referenceImages } = validateImageRequest(request);
      const slot = await resolveProfileQueueKey(getGoogleFlowConfig());
      const assertProductionAuth = snapshotProductionAuthGuard();
      const stagingId = randomUUID();
      const outFile = "output.png";
      return withGoogleFlowProfileSlot({
        key: slot.key,
        signal,
        onQueued: position => saveTaskData?.({ stage: "queued", mediaType: "image", stagingId, outFile, model, aspect, refCount: referenceImages.length, queuePosition: position, profile: slot.profile, home: slot.home }),
      }, async () => {
        signal?.throwIfAborted();
        if (!isGoogleFlowEnabled()) fail("Google Flow (Local) 尚未启用或当前环境不支持", 403);
        if (!isGoogleFlowGenerationAuthorized()) {
          fail("Google Flow 自动生成当前已锁定，需先完成上游访问许可确认与 GF-2 授权", 403);
        }
        assertProductionAuth();
        await assertProfileSlotUnchanged(slot);
        const projectResolution = await resolveWorkspaceFlowProjectForSlot(
          workspaceDirectory,
          slot,
          typeof request.other?.project === "string" ? request.other.project : undefined,
        );
        const reservation: ProductionReservation | null = await reserveImageBudget();
        const stagingDir = await ensureStagingDir(stagingId);
        onStaging?.(stagingId);
        if (projectResolution.kind === "create" && workspaceDirectory) {
          await markFlowProjectCreationStarted(workspaceDirectory, slot, projectResolution.projectName);
        }
        let effectiveProjectId = projectResolution.kind === "reuse" ? projectResolution.projectId : undefined;
        await saveTaskData?.({
          stage: "submitting",
          stagingId,
          outFile,
          model,
          aspect,
          refCount: referenceImages.length,
          ...(effectiveProjectId ? { flowProjectId: effectiveProjectId } : {}),
          profile: slot.profile,
          home: slot.home,
        });
        let generated = false;
        let submitted = false;
        let recoveredMediaId: string | undefined;
        try {
          const stagedRefs = await Promise.all(
            referenceImages.map((image, index) => stageInputImage(stagingDir, image, `ref_${String(index + 1).padStart(2, "0")}`)),
          );
          submitted = true;
          await withGflowMcp({ spend: true, stagingDir, signal }, async callTool => {
            const reply = await callTool("gflow_generate_image", {
              prompt: request.prompt,
              model,
              aspect,
              count: 1,
              out_file: outFile,
              wait: true,
              ...(projectResolution.kind === "reuse" ? { project: projectResolution.projectId } : {}),
              ...(projectResolution.kind === "create" ? { project_name: projectResolution.projectName } : {}),
              ...(stagedRefs.length ? { reference_images: stagedRefs } : {}),
            });
            const createdProjectId = extractFlowProjectIdFromReply(reply);
            if (createdProjectId) {
              effectiveProjectId = createdProjectId;
              if (projectResolution.kind === "create" && workspaceDirectory) {
                await markFlowProjectCreationSucceeded(workspaceDirectory, slot, createdProjectId, projectResolution.projectName);
              }
            }
            const mediaId = typeof reply.flow_media_id === "string" ? reply.flow_media_id
              : typeof reply.media_id === "string" ? reply.media_id : undefined;
            if (mediaId) recoveredMediaId = mediaId;
            const files = Array.isArray(reply.files) ? reply.files.filter((item): item is string => typeof item === "string") : [];
            const candidatePath = files[0] ? (relative(stagingDir, resolve(stagingDir, files[0])).startsWith("..") ? outFile : files[0]) : outFile;
            if (candidatePath !== outFile) {
              const asset = await readStagedImage(stagingDir, candidatePath);
              if (asset) {
                await writeAtomic(join(stagingDir, outFile), asset.data);
                generated = true;
                return;
              }
            }
            const direct = await readStagedImage(stagingDir, outFile);
            if (!direct) fail("Google Flow 未生成有效的本地图片文件", 502);
            generated = true;
          });
          if (projectResolution.kind === "create" && workspaceDirectory && !effectiveProjectId) {
            await markFlowProjectCreationUncertain(workspaceDirectory, slot, projectResolution.projectName, "gflow no devolvió project_id tras la creación");
          }
          const asset = await readStagedImage(stagingDir, outFile);
          if (!asset) fail("Google Flow 暂存图片校验失败", 502);
          await saveTaskData?.({
            stage: "staged",
            stagingId,
            outFile,
            model,
            aspect,
            ...(effectiveProjectId ? { flowProjectId: effectiveProjectId } : {}),
            ...(recoveredMediaId ? { mediaId: recoveredMediaId } : {}),
            profile: slot.profile,
            home: slot.home,
          });
          return [asset];
        } catch (error) {
          if (reservation && !submitted) await reservation.release().catch(() => undefined);
          if (projectResolution.kind === "create" && workspaceDirectory && submitted && !effectiveProjectId) {
            await markFlowProjectCreationUncertain(workspaceDirectory, slot, projectResolution.projectName, error).catch(() => undefined);
          }
          if (!generated) {
            const existing = await readStagedImage(stagingDir, outFile).catch(() => null);
            if (!existing) await rm(stagingDir, { recursive: true, force: true }).catch(() => {});
          }
          if (projectResolution.kind === "reuse" && isFlowProjectUnavailableError(error)) {
            fail(
              `El proyecto Flow vinculado (${projectResolution.projectId}) no existe o es inaccesible. `
              + "No se creó ningún proyecto sustituto automáticamente. Revincula un proyecto existente o cambia al modo «auto»/«independent».",
              409,
              "FLOW_PROJECT_UNAVAILABLE",
            );
          }
          throw error;
        }
      });
    },
    generateVideo: async (request: VideoRequest): Promise<MediaAsset[]> => {
      if (!isGoogleFlowEnabled()) fail("Google Flow (Local) 尚未启用或当前环境不支持", 403);
      if (!isGoogleFlowGenerationAuthorized()) {
        fail("Google Flow 自动生成当前已锁定，需先完成上游访问许可确认与 GF-2/GF-3 授权", 403);
      }
      const { model, aspect, duration, resolution, gflowMode, initialImage, endImage, sourceVideo, referenceImages, maxCredits } = validateVideoRequest(request, true);
      await requireFfprobePath();
      const slot = await resolveProfileQueueKey(getGoogleFlowConfig());
      const assertProductionAuth = snapshotProductionAuthGuard();
      const stagingId = randomUUID();
      const outFile = "output.mp4";
      return withGoogleFlowProfileSlot({
        key: slot.key,
        signal,
        onQueued: position => saveTaskData?.({ stage: "queued", mediaType: "video", stagingId, outFile, model, aspect, gflowMode, queuePosition: position, profile: slot.profile, home: slot.home }),
      }, async () => {
        signal?.throwIfAborted();
        if (!isGoogleFlowEnabled()) fail("Google Flow (Local) 尚未启用或当前环境不支持", 403);
        if (!isGoogleFlowGenerationAuthorized()) {
          fail("Google Flow 自动生成当前已锁定，需先完成上游访问许可确认与 GF-2/GF-3 授权", 403);
        }
        assertProductionAuth();
        await assertProfileSlotUnchanged(slot);
        const projectResolution = await resolveWorkspaceFlowProjectForSlot(
          workspaceDirectory,
          slot,
          typeof request.other?.project === "string" ? request.other.project : undefined,
        );
        // Creative Studio (paso 2): reserva del conteo de clips contra la
        // autorización de producción tras adquirir el turno del perfil y
        // revalidar autorización, antes de preparar o enviar nada.
        const reservation: ProductionReservation | null = await reserveProductionBudget({ videoClips: 1 });
        const stagingDir = await ensureStagingDir(stagingId);
        onStaging?.(stagingId);
        if (projectResolution.kind === "create" && workspaceDirectory) {
          await markFlowProjectCreationStarted(workspaceDirectory, slot, projectResolution.projectName);
        }
        let effectiveProjectId = projectResolution.kind === "reuse" ? projectResolution.projectId : undefined;
        await saveTaskData?.({
          stage: "submitting",
          mediaType: "video",
          stagingId,
          outFile,
          model,
          aspect,
          gflowMode,
          ...(effectiveProjectId ? { flowProjectId: effectiveProjectId } : {}),
          profile: slot.profile,
          home: slot.home,
        });
        let generated = false;
        let submitted = false;
        let recoveredMediaId: string | undefined;
        try {
          const sourceVideoPath = sourceVideo ? await stageInputVideo(stagingDir, sourceVideo, "source_video", signal) : undefined;
          const initialFramePath = initialImage ? await stageInputImage(stagingDir, initialImage, "initial_frame") : undefined;
          const endFramePath = endImage ? await stageInputImage(stagingDir, endImage, "end_frame") : undefined;
          const stagedRefs = await Promise.all(
            referenceImages.map((image, index) => stageInputImage(stagingDir, image, `ref_${String(index + 1).padStart(2, "0")}`)),
          );
          submitted = true;
          await runMcp({ spend: true, stagingDir, signal }, async callTool => {
            const reply = gflowMode === "edit"
              ? await callTool("gflow_edit_video", {
                source: sourceVideoPath,
                prompt: request.prompt,
                model: "omni-1.2",
                count: 1,
                max_credits: maxCredits,
                out_file: outFile,
                wait: true,
                ...(projectResolution.kind === "reuse" ? { project: projectResolution.projectId } : {}),
                ...(projectResolution.kind === "create" ? { project_name: projectResolution.projectName } : {}),
                ...(aspect ? { aspect } : {}),
                ...(resolution ? { resolution } : {}),
                ...(stagedRefs.length ? { reference_images: stagedRefs } : {}),
              })
              : await callTool("gflow_generate_video", {
                prompt: request.prompt,
                mode: gflowMode,
                model,
                aspect,
                count: 1,
                max_credits: maxCredits,
                out_file: outFile,
                wait: true,
                ...(projectResolution.kind === "reuse" ? { project: projectResolution.projectId } : {}),
                ...(projectResolution.kind === "create" ? { project_name: projectResolution.projectName } : {}),
                ...(duration !== undefined ? { duration } : {}),
                ...(resolution !== undefined ? { resolution } : {}),
                ...(initialFramePath ? { initial_frame: initialFramePath } : {}),
                ...(endFramePath ? { end_frame: endFramePath } : {}),
                ...(stagedRefs.length ? { reference_images: stagedRefs } : {}),
              });
            const createdProjectId = extractFlowProjectIdFromReply(reply);
            if (createdProjectId) {
              effectiveProjectId = createdProjectId;
              if (projectResolution.kind === "create" && workspaceDirectory) {
                await markFlowProjectCreationSucceeded(workspaceDirectory, slot, createdProjectId, projectResolution.projectName);
              }
            }
            const mediaId = typeof reply.flow_media_id === "string" ? reply.flow_media_id
              : typeof reply.media_id === "string" ? reply.media_id : undefined;
            if (mediaId) {
              recoveredMediaId = mediaId;
              await saveTaskData?.({
                stage: "generated",
                mediaType: "video",
                stagingId,
                outFile,
                model,
                aspect,
                mediaId,
                ...(effectiveProjectId ? { flowProjectId: effectiveProjectId } : {}),
                profile: slot.profile,
                home: slot.home,
              });
            }
            const files = Array.isArray(reply.files) ? reply.files.filter((item): item is string => typeof item === "string") : [];
            const candidatePath = files[0] ? (relative(stagingDir, resolve(stagingDir, files[0])).startsWith("..") ? outFile : files[0]) : outFile;
            if (candidatePath !== outFile) {
              const asset = await readStagedVideo(stagingDir, candidatePath, signal);
              if (asset) {
                await writeAtomic(join(stagingDir, outFile), asset.data);
                generated = true;
                return;
              }
            }
            const direct = await readStagedVideo(stagingDir, outFile, signal);
            if (!direct) fail("Google Flow 未生成有效的本地视频文件", 502);
            generated = true;
          });
          if (projectResolution.kind === "create" && workspaceDirectory && !effectiveProjectId) {
            await markFlowProjectCreationUncertain(workspaceDirectory, slot, projectResolution.projectName, "gflow no devolvió project_id tras la creación");
          }
          const asset = await readStagedVideo(stagingDir, outFile, signal);
          if (!asset) fail("Google Flow 暂存视频校验失败", 502);
          await saveTaskData?.({
            stage: "staged",
            mediaType: "video",
            stagingId,
            outFile,
            model,
            aspect,
            ...(effectiveProjectId ? { flowProjectId: effectiveProjectId } : {}),
            ...(recoveredMediaId ? { mediaId: recoveredMediaId } : {}),
            profile: slot.profile,
            home: slot.home,
          });
          return [asset];
        } catch (error) {
          if (reservation && !submitted) await reservation.release().catch(() => undefined);
          const payload = record((error as { gflowPayload?: unknown } | null)?.gflowPayload);
          const errProjectId = extractFlowProjectIdFromReply(payload);
          if (errProjectId && !effectiveProjectId) {
            effectiveProjectId = errProjectId;
            if (projectResolution.kind === "create" && workspaceDirectory) {
              await markFlowProjectCreationSucceeded(workspaceDirectory, slot, errProjectId, projectResolution.projectName).catch(() => undefined);
            }
          } else if (projectResolution.kind === "create" && workspaceDirectory && submitted && !effectiveProjectId) {
            await markFlowProjectCreationUncertain(workspaceDirectory, slot, projectResolution.projectName, error).catch(() => undefined);
          }
          const errMediaId = typeof payload.flow_media_id === "string" ? payload.flow_media_id
            : typeof payload.media_id === "string" ? payload.media_id : undefined;
          if (errMediaId && errMediaId !== recoveredMediaId) {
            recoveredMediaId = errMediaId;
            await saveTaskData?.({
              stage: "generated",
              mediaType: "video",
              stagingId,
              outFile,
              model,
              aspect,
              mediaId: errMediaId,
              ...(effectiveProjectId ? { flowProjectId: effectiveProjectId } : {}),
              profile: slot.profile,
              home: slot.home,
            }).catch(() => {});
          }
          if (!generated && !recoveredMediaId) {
            const existing = await readStagedVideo(stagingDir, outFile, signal).catch(() => null);
            if (!existing) await rm(stagingDir, { recursive: true, force: true }).catch(() => {});
          }
          if (projectResolution.kind === "reuse" && isFlowProjectUnavailableError(error)) {
            fail(
              `El proyecto Flow vinculado (${projectResolution.projectId}) no existe o es inaccesible. `
              + "No se creó ningún proyecto sustituto automáticamente. Revincula un proyecto existente o cambia al modo «auto»/«independent».",
              409,
              "FLOW_PROJECT_UNAVAILABLE",
            );
          }
          if (payload.next_action === "consent") {
            const hint = typeof payload.remediation_hint === "string" && payload.remediation_hint.trim()
              ? payload.remediation_hint.trim()
              : "El propietario debe aceptar manualmente los términos de subida en Google Flow (p. ej. `gflow auth accept-upload-terms`).";
            fail(
              `Google Flow requiere consentimiento explícito de derechos de subida antes de editar o referenciar archivos: ${hint}`,
              403,
              "FLOW_UPLOAD_CONSENT_REQUIRED",
            );
          }
          if (
            (typeof payload.pending_count === "number" && payload.pending_count > 0)
            || payload.partial === true
            || (Array.isArray(payload.missing_media_ids) && payload.missing_media_ids.length > 0)
          ) {
            await saveTaskData?.({
              stage: "uncertain",
              mediaType: "video",
              stagingId,
              outFile,
              model,
              aspect,
              gflowMode,
              ...(effectiveProjectId ? { flowProjectId: effectiveProjectId } : {}),
              ...(recoveredMediaId ? { mediaId: recoveredMediaId } : {}),
              ...(typeof payload.pending_count === "number" ? { pendingCount: payload.pending_count } : {}),
              ...(Array.isArray(payload.missing_media_ids) ? { missingMediaIds: payload.missing_media_ids.filter((item): item is string => typeof item === "string") } : {}),
              ...(Array.isArray(payload.fallback_files) ? { fallbackFiles: payload.fallback_files.filter((item): item is string => typeof item === "string") } : {}),
              profile: slot.profile,
              home: slot.home,
            }).catch(() => {});
          }
          throw error;
        }
      });
    },
    generateAudio: async (request: AudioRequest): Promise<MediaAsset[]> => {
      if (!isGoogleFlowEnabled()) fail("Google Flow (Local) 尚未启用或当前环境不支持", 403);
      if (!isGoogleFlowMusicAuthorized()) {
        fail("Flow Music 自动生成当前已锁定，需先完成独立的音乐授权 (TOONFLOW_GFLOW_MUSIC_AUTHORIZED=1)", 403);
      }
      const { model, prompt, seconds, musicMaxCredits, allowPublicClips } = validateMusicRequest(request);
      await requireFfprobePath();
      const config = getGoogleFlowConfig();
      const musicSlot = await resolveProfileQueueKey(config, { profile: config.musicProfile, home: config.musicHome });
      const assertProductionAuth = snapshotProductionAuthGuard();
      const stagingId = randomUUID();
      const outFile = flowMusicOutFile;
      return withGoogleFlowProfileSlot({
        key: musicSlot.key,
        signal,
        onQueued: position => saveTaskData?.({ stage: "queued", mediaType: "audio", stagingId, outFile, model, seconds, musicMaxCredits, queuePosition: position, profile: musicSlot.profile, home: musicSlot.home }),
      }, async () => {
        signal?.throwIfAborted();
        if (!isGoogleFlowEnabled()) fail("Google Flow (Local) 尚未启用或当前环境不支持", 403);
        if (!isGoogleFlowMusicAuthorized()) {
          fail("Flow Music 自动生成当前已锁定，需先完成独立的音乐授权 (TOONFLOW_GFLOW_MUSIC_AUTHORIZED=1)", 403);
        }
        assertProductionAuth();
        const latestConfig = getGoogleFlowConfig();
        await assertProfileSlotUnchanged(musicSlot, { profile: latestConfig.musicProfile, home: latestConfig.musicHome });
        const stagingDir = await ensureStagingDir(stagingId);
        onStaging?.(stagingId);
        // Persist the authorized budget and requested duration BEFORE any send,
        // so recovery validates against the originals, never the manifest itself.
        await saveTaskData?.({ stage: "submitting", mediaType: "audio", stagingId, outFile, model, seconds, musicMaxCredits, profile: musicSlot.profile, home: musicSlot.home });
      // ACT (GF-MUS-4b §B): la evidencia contable necesaria para recuperar una
      // operación facturable jamás se silencia: si no puede persistirse tras
      // el envío, el error se hace visible conservando stagingId para la
      // recuperación manual, en vez de perderse en silencio.
      const saveAccounting = async (data: Record<string, unknown>) => {
        if (!saveTaskData) return;
        try { await saveTaskData(data as ProviderTaskData); }
        catch (cause) {
          fail(`No se pudo persistir la evidencia contable (staging ${stagingId}); el resultado se conserva en staging y la tarea es recuperable, pero la evidencia no debe perderse: ${cause instanceof Error ? cause.message : String(cause)}`, 502);
        }
      };
        let generated = false;
        let submitted = false;
        let musicReservation: ProductionReservation | null = null;
        try {
        const planText = [
          `out = "sounds"`,
          ``,
          `[[sounds]]`,
          `id = "music"`,
          `prompt = ${tomlBasicString(prompt)}`,
          `seconds = ${seconds}`,
          `source = "flow-music"`,
          ``,
        ].join("\n");
        const planPath = join(stagingDir, "plan.toml");
        await writeAtomic(planPath, planText, { exclusive: true });
        const musicCall = async (callTool: (name: string, args: Record<string, unknown>) => Promise<Record<string, unknown>>, dryRun: boolean) =>
          callTool("gflow_generate_audio", {
            plan: planPath,
            force: false,
            dry_run: dryRun,
            max_credits: musicMaxCredits,
            ...(config.musicProfile ? { profile: config.musicProfile } : {}),
            allow_public_clips: allowPublicClips,
          });
        const mcpOptions = { spend: true, stagingDir, signal, ...(config.musicCommand ? { command: config.musicCommand } : {}), ...(config.musicProfile ? { profile: config.musicProfile } : {}), ...(config.musicHome ? { home: config.musicHome } : {}) };
        // Dry run first: no session, no spend; the estimate must fit the music-only cap.
        const dryReply = await withGflowMcp(mcpOptions, callTool => musicCall(callTool, true));
        const expectedCost = typeof dryReply.expected_cost === "number" ? dryReply.expected_cost : null;
        if (expectedCost === null || expectedCost !== flowMusicCreditsPerSong || expectedCost > musicMaxCredits) {
          fail("Flow Music 预估费用不符合固定单价或超出音乐积分上限，已拒绝生成", 502);
        }
        // ACT (GF-MUS-4b §C): preflight obligatorio SIN fallback. Cuando la
        // reconciliación depende del saldo previo, este debe leerse y
        // persistirse antes de enviar; si falla, se detiene antes de gastar.
        // No hay compatibilidad con ejecutables antiguos: sin evidencia
        // previa no nace ninguna operación irrecuperable.
        if (!saveTaskData) {
          fail(t`Flow Music：缺少可持久化记账证据的渠道，已在生成前停止。`, 409);
        }
        const balanceBeforeTokens = await readMusicBalanceTokens(signal);
        if (balanceBeforeTokens === null) {
          fail(t`Flow Music：发送前余额读取不可用，已在产生费用前停止；请稍后重试或检查音乐会话。`, 502);
        }
        const balanceBeforeAtMs = Date.now();
        const accountingEvidence = {
          operationId: stagingId,
          billingProfile: config.musicProfile ?? "",
          costUnit: "credits",
          tokensPerCredit: musicTokensPerCredit,
          authorizedCredits: musicMaxCredits,
          estimatedCost: expectedCost,
          balanceBeforeTokens,
          balanceBeforeAt: new Date(balanceBeforeAtMs).toISOString(),
        };
        // Creative Studio (paso 2): reserva de la generación y sus créditos
        // fijos medidos (dry-run) antes del envío; sin saldo previo leído no
        // se llega aquí (preflight GF-MUS-4b intacto).
        musicReservation = await reserveProductionBudget({ musicGenerations: 1, creditsMusic: expectedCost });
        await saveTaskData({ stage: "submitting", mediaType: "audio", stagingId, outFile, model, seconds, musicMaxCredits, accountingEvidence });
        activeMusicSubmissions.set(stagingId, balanceBeforeAtMs);
        const makeDeltaGuard = () => ({
          profileVerified: getGoogleFlowConfig().musicProfile === (config.musicProfile ?? ""),
          interfered: () => musicInterferenceSince(stagingId, balanceBeforeAtMs),
        });
        submitted = true;
        const reply = await withGflowMcp(mcpOptions, callTool => musicCall(callTool, false));
        if (reply.status === "error") {
          const errInfo = record(reply.error);
          const errMessage = typeof errInfo.detail === "string" ? errInfo.detail : typeof errInfo.title === "string" ? errInfo.title : "上游返回错误";
          // A halted reply may still carry a charged, saved composition:
          // preserve its evidence instead of discarding it as a plain failure.
          const chargedAsset = await readStagedAudio(stagingDir, outFile, signal, seconds).catch(() => null);
          if (chargedAsset) {
            const chargedManifest = await readMusicManifest(stagingDir);
            let chargedProvenance: MusicProvenance | null = null;
            try {
              chargedProvenance = validateMusicManifest(chargedManifest, chargedAsset.data, seconds);
            } catch {
              chargedProvenance = null;
            }
            if (chargedProvenance) {
              const replySpent = typeof reply.spent === "number" ? reply.spent : null;
              // GF-MUS-2 (C): the same MCP-vs-manifest equality check as the
              // success path — a discrepancy stays pending-reconciliation with
              // its evidence conserved, never recoverable as a valid result.
              const discrepancy = musicCostDiscrepancy(chargedProvenance, replySpent, reply.spent_is_lower_bound === true);
              let known = chargedProvenance.costKnown && replySpent !== null && !discrepancy;
              let measuredSpent: number | null = null;
              let deltaReadings: MusicBalanceReading[] = [];
              let deltaStopReason: string | undefined;
              if (!known && !discrepancy) {
                const measured = await measureMusicDeltaCredits(balanceBeforeTokens, chargedProvenance.estimatedCost ?? flowMusicCreditsPerSong, signal, makeDeltaGuard()).catch(() => null);
                measuredSpent = measured?.credits ?? null;
                deltaReadings = measured?.readings ?? [];
                deltaStopReason = measured?.stopReason;
                known = measuredSpent !== null;
              }
              const accounting: MusicProvenance = {
                ...chargedProvenance, costKnown: known, spent: known ? chargedProvenance.spent ?? measuredSpent : null,
                accountingStatus: known ? "reconciled" : "pending-reconciliation",
              };
              await saveAccounting({ stage: discrepancy ? "pending-reconciliation" : "charged-error", mediaType: "audio", stagingId, outFile, model, seconds, musicMaxCredits, musicProvenance: accounting, accountingEvidence: { ...accountingEvidence, afterReadings: deltaReadings, deltaStopReason } });
              fail(`Flow Music 报告错误但本地存在可能已扣费的构图，证据已保留待对账：${errMessage}`, 409);
            }
          }
          fail(`Flow Music 生成失败：${errMessage}`, 502);
        }
        const asset = await readStagedAudio(stagingDir, outFile, signal, seconds);
        if (!asset) fail("Google Flow Music 未生成有效的本地音频文件", 502);
        const manifest = await readMusicManifest(stagingDir);
        const provenance = validateMusicManifest(manifest, asset.data, seconds);
        // Accounting: unknown spend is never 0; a charge above the estimate/cap
        // is not an ordinary success. Evidence stays in staging + task checkpoint.
        const replySpent = typeof reply.spent === "number" ? reply.spent : null;
        const lowerBound = reply.spent_is_lower_bound === true;
        let effectiveSpent = provenance.spent ?? replySpent;
        // Cross-check MCP report vs manifest (amount, unit, lower-bound condition):
        // any disagreement is a discrepancy, never silently resolved either way.
        const discrepancy = musicCostDiscrepancy(provenance, replySpent, lowerBound);
        let costKnown = provenance.costKnown && !lowerBound && !discrepancy && effectiveSpent !== null;
        // GF-MUS-3 (policy B): manifest without measured cost — confirm by
        // balance delta measured around the send; the estimate alone never
        // confirms. A measured delta replaces the unknown, then the same
        // discrepancy/cap branches below judge it.
        let deltaReadings: MusicBalanceReading[] = [];
        let deltaStopReason: string | undefined;
        if (!costKnown && !discrepancy && !provenance.costKnown) {
          const measured = await measureMusicDeltaCredits(balanceBeforeTokens, provenance.estimatedCost ?? flowMusicCreditsPerSong, signal, makeDeltaGuard()).catch(() => null);
          deltaReadings = measured?.readings ?? [];
          deltaStopReason = measured?.stopReason;
          if (measured?.credits !== null && measured?.credits !== undefined) {
            costKnown = true;
            effectiveSpent = measured.credits;
          }
        }
        const accounting: MusicProvenance = {
          ...provenance, costKnown, spent: costKnown ? effectiveSpent : null,
          accountingStatus: costKnown ? "reconciled" : "pending-reconciliation",
        };
        const evidenceWithReadings = { ...accountingEvidence, afterReadings: deltaReadings, deltaStopReason };
        if (discrepancy) {
          await saveAccounting({ stage: "pending-reconciliation", mediaType: "audio", stagingId, outFile, model, seconds, musicMaxCredits, musicProvenance: accounting, accountingEvidence: evidenceWithReadings });
          fail("Flow Music 报告扣费与 manifest 不一致，结果已保留在本地暂存等待对账；未自动恢复为成功", 409);
        }
        if (!costKnown) {
          await saveAccounting({ stage: "unknown-cost", mediaType: "audio", stagingId, outFile, model, seconds, musicMaxCredits, musicProvenance: accounting, accountingEvidence: evidenceWithReadings });
          fail(t`音频已生成。费用待确认。文件已保留，无需重新生成即可恢复。` + ` stagingId=${stagingId}`, 409);
        }
        if (effectiveSpent! > musicMaxCredits) {
          await saveAccounting({ stage: "over-cap", mediaType: "audio", stagingId, outFile, model, seconds, musicMaxCredits, musicProvenance: { ...accounting, accountingStatus: "over-cap" }, accountingEvidence: evidenceWithReadings });
          fail(`Flow Music 实际扣费 ${effectiveSpent} 超出 ${musicMaxCredits} 积分上限，结果已保留在本地暂存等待对账`, 409);
        }
        generated = true;
        await saveAccounting({ stage: "staged", mediaType: "audio", stagingId, outFile, model, seconds, musicMaxCredits, musicProvenance: accounting, accountingEvidence: evidenceWithReadings });
        activeMusicSubmissions.delete(stagingId);
        return [asset];
      } catch (error) {
        if (musicReservation && !submitted) await musicReservation.release().catch(() => undefined);
        // Once the spend call was submitted, the charge/outcome may be unknown:
        // conserve staging (plan, manifest, .part evidence) for resume/reconciliation
        // instead of deleting it. Only pre-submit failures clean up.
        if (!generated && !submitted) {
          const existing = await readStagedAudio(stagingDir, outFile, signal).catch(() => null);
          if (!existing) await rm(stagingDir, { recursive: true, force: true }).catch(() => {});
        }
        activeMusicSubmissions.delete(stagingId);
        throw error;
      }
      });
    },
    resumeTask: async (data: ProviderTaskData): Promise<MediaAsset[]> => {
      assertLocalReadOnlyAccess();
      const stagingId = typeof data.stagingId === "string" ? data.stagingId : "";
      const mediaType = data.mediaType === "video" ? "video" : data.mediaType === "audio" ? "audio" : "image";
      const outFile = typeof data.outFile === "string" ? data.outFile : mediaType === "video" ? "output.mp4" : mediaType === "audio" ? flowMusicOutFile : "output.png";
      if (!stagingId) fail("Google Flow 任务缺少暂存记录，无法确认上游状态；已禁止自动重提", 400, "MEDIA_TASK_FAILED");
      const stagingDir = await ensureStagingDir(stagingId);
      const staged = mediaType === "video"
        ? await readStagedVideo(stagingDir, outFile, signal)
        : mediaType === "audio"
          ? await readStagedAudio(stagingDir, outFile, signal, typeof data.seconds === "number" ? data.seconds : undefined)
          : await readStagedImage(stagingDir, outFile);
      if (staged && mediaType === "audio") {
        // Recovery applies the same manifest/file checks as generation and
        // never submits a new generation. The expected duration and budget come
        // from the persisted checkpoint, never from the manifest itself.
        const persistedSeconds = typeof data.seconds === "number" ? data.seconds : undefined;
        if (persistedSeconds === undefined) fail("Flow Music 任务缺少已持久化的请求时长，无法安全恢复；已禁止自动重提", 409, "MEDIA_TASK_FAILED");
        const manifest = await readMusicManifest(stagingDir);
        const recovered = validateMusicManifest(manifest, staged.data, persistedSeconds!);
        const stage = typeof data.stage === "string" ? data.stage : "";
        const savedProvenance = record(data.musicProvenance);
        const cap = typeof data.musicMaxCredits === "number" ? data.musicMaxCredits : undefined;
        // GF-MUS-3 (policy B): a checkpoint whose spend was confirmed by balance
        // delta (savedProvenance costKnown with a numeric spent) also recovers
        // when the manifest itself carries no cost; when both sources state a
        // cost they must agree, and either stated cost must fit the cap.
        const savedSpent = typeof savedProvenance.spent === "number" ? savedProvenance.spent : null;
        const pending = stage === "unknown-cost" || stage === "over-cap" || stage === "pending-reconciliation"
          || (savedProvenance.costKnown !== true && recovered.costKnown !== true)
          || (savedProvenance.costKnown === true && recovered.costKnown === true && savedSpent !== recovered.spent)
          || (recovered.costKnown && recovered.costUnit !== "credits")
          || (cap !== undefined && recovered.costKnown && (recovered.spent === null || recovered.spent > cap))
          || (cap !== undefined && savedProvenance.costKnown === true && (savedSpent === null || savedSpent > cap));
        // ACT (GF-MUS-4b §E): separación multimedia/contable. Un audio válido
        // con cargo desconocido puede ADOPTARSE con autorización explícita del
        // propietario (ownerAdoptedPending), conservando spent=null y el estado
        // pending-reconciliation: adoptar NO es reconciliar. La discrepancia y
        // el sobrepresupuesto NO son adoptables por esta vía: siguen exigiendo
        // revisión específica. La adopción es idempotente: el pipeline de
        // tareas reutiliza el fichero ya escrito por taskId y nunca regenera.
        const estimatedWithinCap = recovered.estimatedCost === null || cap === undefined || recovered.estimatedCost <= cap;
        const canAdoptPending = data.ownerAdoptedPending === true
          && (stage === "unknown-cost" || stage === "adopted-pending-reconciliation")
          && savedProvenance.costKnown !== true && recovered.costKnown !== true && estimatedWithinCap;
        if (pending && !canAdoptPending) {
          fail("Flow Music 结果处于待对账状态（消费未知、超预算或报告不一致），已保留本地证据且不自动恢复为成功；请先核对用量后处置", 409, "MEDIA_TASK_FAILED");
        }
        if (canAdoptPending) {
          const accounting: MusicProvenance = { ...recovered, costKnown: false, spent: null, accountingStatus: "pending-reconciliation" };
          if (saveTaskData) {
            try {
              await saveTaskData({ ...data, stage: "adopted-pending-reconciliation", ownerAdoptedPending: true, musicProvenance: accounting } as ProviderTaskData);
            } catch (cause) {
              fail(`No se pudo persistir la adopción pendiente (staging ${stagingId}): ${cause instanceof Error ? cause.message : String(cause)}`, 502);
            }
          }
          return [staged];
        }
      }
      // ACT (GF-MUS-4b §A): solo la recuperación normal registra el staging
      // para limpieza tras adoptar; la adopción con cargo pendiente lo
      // preserva siempre como evidencia.
      if (staged) onStaging?.(stagingId);
      if (staged) return [staged];
      const mediaId = typeof data.mediaId === "string" ? data.mediaId : "";
      if (mediaType === "video" && mediaId) {
        await withGflowMcp({ spend: false, stagingDir, signal }, async callTool => {
          const reply = await callTool("gflow_download_media", { media_id: mediaId, out_dir: stagingDir });
          const files = Array.isArray(reply.files) ? reply.files.filter((item): item is string => typeof item === "string") : [];
          const downloadedPath = typeof reply.path === "string" ? reply.path
            : typeof reply.file === "string" ? reply.file : files[0];
          if (typeof downloadedPath === "string") {
            const downloaded = await readStagedVideo(stagingDir, downloadedPath, signal);
            if (downloaded) await writeAtomic(join(stagingDir, outFile), downloaded.data);
          }
        });
        const recovered = await readStagedVideo(stagingDir, outFile, signal);
        if (recovered) return [recovered];
      }
      fail("Google Flow 本地暂存结果缺失，无法确认上游是否已完成或消耗配额；为避免重复生成，已禁止自动重提", 409, "MEDIA_TASK_FAILED");
    },
  };
}

// ACT (GF-MUS-4b §D): reconciliación posterior sin regenerar. Solo cierra
// cuando existe saldo previo persistido y el delta actual coincide
// EXACTAMENTE con el coste esperado. Un delta cero nunca demuestra gratuidad;
// sin línea base persistida el cargo permanece desconocido (caso histórico).
export async function reconcileFlowMusicAccounting(
  providerData: Record<string, unknown>,
  signal?: AbortSignal,
  options?: { interveningOperations?: number | null },
): Promise<{ providerData: Record<string, unknown>; reconciled: boolean; currentTokens: number | null; deltaTokens: number | null; note: string }> {
  const evidence = record(providerData.accountingEvidence);
  const provenance = record(providerData.musicProvenance);
  const expectedCredits = typeof provenance.estimatedCost === "number" ? provenance.estimatedCost
    : typeof evidence.estimatedCost === "number" ? evidence.estimatedCost : flowMusicCreditsPerSong;
  const beforeTokens = typeof evidence.balanceBeforeTokens === "number" && Number.isFinite(evidence.balanceBeforeTokens) ? evidence.balanceBeforeTokens : null;
  const currentTokens = await readMusicBalanceTokens(signal);
  const previousReadings = Array.isArray(evidence.afterReadings) ? evidence.afterReadings.filter(item => item && typeof item === "object") : [];
  const deltaTokens = beforeTokens !== null && currentTokens !== null ? beforeTokens - currentTokens : null;
  const readings = [...previousReadings, { at: new Date().toISOString(), tokens: currentTokens, deltaTokens, via: "reconcile" }];
  const expectedTokens = expectedCredits * musicTokensPerCredit;
  // ACT (corrección previa al merge): un cargo YA reconciliado jamás se
  // degrada a desconocido por una consulta posterior. Se conserva la
  // procedencia confirmada (solo se añade la lectura a la evidencia).
  const alreadyReconciled = provenance.costKnown === true && typeof provenance.spent === "number" && provenance.accountingStatus === "reconciled";
  if (alreadyReconciled) {
    return {
      providerData: { ...providerData, accountingEvidence: { ...evidence, afterReadings: readings } },
      reconciled: true, currentTokens, deltaTokens, note: t`费用已对账：保留原确认结果`,
    };
  }
  if (currentTokens === null) {
    return { providerData: { ...providerData, accountingEvidence: { ...evidence, afterReadings: readings } }, reconciled: false, currentTokens, deltaTokens, note: t`无法读取当前余额` };
  }
  // ACT (corrección previa al merge): el delta solo reconcilia si se verifica
  // la identidad del perfil original (el persistido coincide con el actual
  // configurado) y se descartan operaciones intervinientes
  // (interveningOperations === 0 aportado por el llamador que escanea las
  // tareas; ausente o distinto de cero = no verificable = no reconciliar).
  const profileVerified = typeof evidence.billingProfile === "string" && evidence.billingProfile.length > 0
    && evidence.billingProfile === getGoogleFlowConfig().musicProfile;
  const interferenceCleared = options?.interveningOperations === 0;
  if (beforeTokens !== null && deltaTokens === expectedTokens && profileVerified && interferenceCleared) {
    const accounting: MusicProvenance = {
      source: "flow-music", costKnown: true, spent: expectedCredits, costUnit: "credits",
      estimatedCost: expectedCredits,
      deliveredSeconds: typeof provenance.deliveredSeconds === "number" ? provenance.deliveredSeconds : null,
      sha256: typeof provenance.sha256 === "string" ? provenance.sha256 : null,
      accountingStatus: "reconciled",
    };
    return {
      providerData: {
        ...providerData, stage: "reconciled", musicProvenance: accounting,
        accountingEvidence: { ...evidence, afterReadings: readings, reconciledAt: new Date().toISOString(), reconciledVia: "delta-exacto" },
      },
      reconciled: true, currentTokens, deltaTokens, note: t`与已持久化的发送前余额差值精确一致`,
    };
  }
  const note = beforeTokens === null
    ? t`无已持久化的发送前余额：费用不可归属，保持未知`
    : deltaTokens === expectedTokens && !profileVerified
      ? t`原始计费配置文件无法验证：不自动对账`
      : deltaTokens === expectedTokens && !interferenceCleared
        ? t`无法排除其他操作干扰：不自动对账`
        : deltaTokens === 0
          ? t`差值为零：不能证明免费，费用保持未知`
          : t`差值与预期费用不精确一致（可能混有其他消费）：保持待对账`;
  return {
    providerData: {
      ...providerData,
      musicProvenance: { ...provenance, costKnown: false, spent: null, accountingStatus: "pending-reconciliation" },
      accountingEvidence: { ...evidence, afterReadings: readings },
    },
    reconciled: false, currentTokens, deltaTokens, note,
  };
}
