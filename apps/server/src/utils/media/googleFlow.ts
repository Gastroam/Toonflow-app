import { createHash, randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { basename, dirname, join, relative, resolve } from "node:path";
import { access, constants, lstat, mkdir, readFile, realpath, rm, stat, writeAtomic } from "@toonflow/file";
import { connectMcpServer } from "@toonflow/mcp/client";
import type { ProviderBalance, ProviderPrice, ProviderPriceRequest, ProviderTaskData, ProviderTools } from "@toonflow/providers";
import conf from "@/utils/conf";
import { getRuntimePlatform } from "@/lib/platform";
import { createMediaTools } from "@/utils/media/provider";
import { detectMimeType } from "@/utils/media/priceReference";
import { isWithin } from "@/utils/workspace/files";
import { isEnabled as isMultiTenantEnabled } from "@/utils/multiTenant/mode";

export const googleFlowProviderId = "googleFlow";
const googleFlowVersion = "1.0.0";
const maxMediaSize = 100 * 1024 * 1024;
const allowedImageMimeTypes = new Set(["image/png", "image/jpeg", "image/webp"]);
const allowedImageRatios = ["1:1", "9:16", "16:9", "4:3", "3:4"];
const defaultGflowPaths = [
  join(homedir(), ".local", "bin", "gflow"),
  "/usr/local/bin/gflow",
  "/usr/bin/gflow",
];

const googleFlowModels = [
  {
    id: "nano2",
    label: "Nano Banana 2.1",
    type: "image" as const,
    mode: ["text" as const],
    imageRatios: allowedImageRatios,
  },
  {
    id: "nano2-lite",
    label: "Nano Banana 2 Lite",
    type: "image" as const,
    mode: ["text" as const],
    imageRatios: allowedImageRatios,
  },
  {
    id: "nano3",
    label: "Nano Banana 3",
    type: "image" as const,
    mode: ["text" as const],
    imageRatios: allowedImageRatios,
  },
];

const googleFlowRules = [
  { type: "switch", field: "enabled", title: "启用本地 Google Flow", value: false },
  { type: "input", field: "profile", title: "gflow 账号配置（可选）", value: "" },
  { type: "input", field: "command", title: "gflow 可执行文件路径（可选）", value: "" },
];

type GoogleFlowConfig = {
  enabled?: boolean;
  profile?: string;
  command?: string;
};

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
  };
}

export function isGoogleFlowEnabled() {
  return !isMultiTenantEnabled() && getRuntimePlatform().local && getGoogleFlowConfig().enabled === true;
}

export function isGoogleFlowGenerationAuthorized() {
  return isGoogleFlowEnabled() && process.env.TOONFLOW_GFLOW_GENERATION_AUTHORIZED === "1";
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

function buildMcpEnv(config: GoogleFlowConfig, stagingDir?: string) {
  const env: Record<string, string> = {};
  if (process.env.PATH) env.PATH = process.env.PATH;
  if (process.env.HOME) env.HOME = process.env.HOME;
  if (process.env.DISPLAY) env.DISPLAY = process.env.DISPLAY;
  if (process.env.WAYLAND_DISPLAY) env.WAYLAND_DISPLAY = process.env.WAYLAND_DISPLAY;
  if (process.env.XAUTHORITY) env.XAUTHORITY = process.env.XAUTHORITY;
  if (process.env.DBUS_SESSION_BUS_ADDRESS) env.DBUS_SESSION_BUS_ADDRESS = process.env.DBUS_SESSION_BUS_ADDRESS;
  if (config.profile) env.GFLOW_CLI_PROFILE = config.profile;
  if (stagingDir) env.GFLOW_CLI_OUTPUT_DIR = stagingDir;
  return env;
}

async function withGflowMcp<T>(
  options: { spend: boolean; stagingDir?: string; signal?: AbortSignal },
  run: (callTool: (name: string, args: Record<string, unknown>) => Promise<Record<string, unknown>>) => Promise<T>,
): Promise<T> {
  const config = getGoogleFlowConfig();
  const command = await resolveGflowCommand(config);
  const args = ["mcp", "run", ...(options.spend ? [] : ["--no-spend"])];
  const { client, close } = await connectMcpServer({
    name: "Toonflow Google Flow",
    enabled: true,
    transport: "stdio",
    command,
    args,
    env: buildMcpEnv(config, options.stagingDir),
  });
  const onAbort = () => { void close().catch(() => {}); };
  options.signal?.addEventListener("abort", onAbort, { once: true });
  try {
    return await run(async (name, toolArgs) => {
      options.signal?.throwIfAborted();
      const result = await client.callTool({ name, arguments: toolArgs }, { signal: options.signal });
      const structured = record(result.structuredContent);
      const text = Array.isArray(result.content)
        ? result.content.filter((item): item is { type: "text"; text: string } => item?.type === "text" && typeof item.text === "string").map(item => item.text).join("\n")
        : "";
      if (result.isError) {
        const message = typeof structured.error === "string" ? structured.error : text || `gflow tool ${name} failed`;
        fail(message, 502);
      }
      if (Object.keys(structured).length) return structured;
      try { return record(JSON.parse(text)); } catch { return { text }; }
    });
  } finally {
    options.signal?.removeEventListener("abort", onAbort);
    await close().catch(() => {});
  }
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
  if (!googleFlowModels.some(model => model.id === request.model)) fail(`Google Flow 不支持模型 ${request.model}`);
  if (request.mask) fail("Google Flow 不支持局部重绘遮罩（mask）");
  if (request.images?.length) fail("Google Flow GF-1 仅支持文生图；参考图生图将在 GF-2 后开放");
  if (request.n !== undefined && request.n !== 1) fail("Google Flow GF-1 每次仅支持生成 1 张图片");
  if (request.size && request.size !== "1K") fail("Google Flow 仅支持原生 1K 分辨率，不支持放大规格");
  const ratio = request.ratio || "1:1";
  if (!allowedImageRatios.includes(ratio)) fail(`Google Flow 不支持画幅比例 ${ratio}`);
  return { model: request.model, aspect: ratio };
}

export function createGoogleFlowRuntimeProvider(
  signal?: AbortSignal,
  saveTaskData?: (data: ProviderTaskData) => Promise<void>,
  onStaging?: (stagingId: string) => void,
) {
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
      return withGflowMcp({ spend: false, signal }, async callTool => {
        const result = await callTool("gflow_get_credits", {});
        if (result.authenticated !== true || typeof result.credits !== "number") {
          fail("Google Flow 账号未登录或无法读取积分余额", 401);
        }
        return { balance: result.credits, unit: "Flow video credits" };
      });
    },
    getPrice: async (request: ProviderPriceRequest): Promise<ProviderPrice | null> => {
      assertLocalReadOnlyAccess();
      if (request.type !== "image") return null;
      validateImageRequest(request as ImageRequest);
      return {
        price: "0 Flow credits (daily image quota)",
        tips: "0 Flow credits under current image policy; daily image quota applies (remaining quota unknown).",
      };
    },
    generateImage: async (request: ImageRequest): Promise<MediaAsset[]> => {
      if (!isGoogleFlowEnabled()) fail("Google Flow (Local) 尚未启用或当前环境不支持", 403);
      if (!isGoogleFlowGenerationAuthorized()) {
        fail("Google Flow 自动生成当前已锁定，需先完成上游访问许可确认与 GF-2 授权", 403);
      }
      const { model, aspect } = validateImageRequest(request);
      const stagingId = randomUUID();
      const stagingDir = await ensureStagingDir(stagingId);
      onStaging?.(stagingId);
      const outFile = "output.png";
      await saveTaskData?.({ stage: "submitting", stagingId, outFile, model, aspect });
      let generated = false;
      try {
        await withGflowMcp({ spend: true, stagingDir, signal }, async callTool => {
          const reply = await callTool("gflow_generate_image", {
            prompt: request.prompt,
            model,
            aspect,
            count: 1,
            out_file: outFile,
            wait: true,
          });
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
        const asset = await readStagedImage(stagingDir, outFile);
        if (!asset) fail("Google Flow 暂存图片校验失败", 502);
        await saveTaskData?.({ stage: "staged", stagingId, outFile, model, aspect });
        if (!saveTaskData) await rm(stagingDir, { recursive: true, force: true }).catch(() => {});
        return [asset];
      } catch (error) {
        if (!generated) {
          const existing = await readStagedImage(stagingDir, outFile).catch(() => null);
          if (!existing) await rm(stagingDir, { recursive: true, force: true }).catch(() => {});
        }
        throw error;
      }
    },
    generateVideo: undefined as ((request: VideoRequest) => Promise<MediaAsset[]>) | undefined,
    generateAudio: undefined as ((request: AudioRequest) => Promise<MediaAsset[]>) | undefined,
    resumeTask: async (data: ProviderTaskData): Promise<MediaAsset[]> => {
      assertLocalReadOnlyAccess();
      const stagingId = typeof data.stagingId === "string" ? data.stagingId : "";
      const outFile = typeof data.outFile === "string" ? data.outFile : "output.png";
      if (!stagingId) fail("Google Flow 任务缺少暂存记录，无法确认上游状态；已禁止自动重提", 400, "MEDIA_TASK_FAILED");
      onStaging?.(stagingId);
      const stagingDir = await ensureStagingDir(stagingId);
      const staged = await readStagedImage(stagingDir, outFile);
      if (!staged) {
        fail("Google Flow 本地暂存结果缺失，无法确认上游是否已完成或消耗配额；为避免重复生成，已禁止自动重提", 409, "MEDIA_TASK_FAILED");
      }
      return [staged];
    },
  };
}
