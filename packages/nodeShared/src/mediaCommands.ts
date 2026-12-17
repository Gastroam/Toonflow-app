import type { BrowserFfmpegCommand, BrowserFfmpegFactory, FfprobeData } from "@toonflow/nodes-scaffold/nodeFfmpeg";

export function probeMedia(ffmpeg: BrowserFfmpegFactory, path: string, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const command = ffmpeg(path);
  const cancel = () => command.kill();
  signal?.addEventListener("abort", cancel, { once: true });
  return new Promise<FfprobeData>((resolve, reject) => {
    command.ffprobe((error, data) => {
      if (signal?.aborted) reject(signal.reason);
      else if (error) reject(error);
      else resolve(data);
    });
  }).finally(() => signal?.removeEventListener("abort", cancel));
}

export function runCommand(command: BrowserFfmpegCommand, signal?: AbortSignal) {
  signal?.throwIfAborted();
  const cancel = () => command.kill();
  signal?.addEventListener("abort", cancel, { once: true });
  return new Promise<void>((resolve, reject) => {
    command.on("start", () => { if (signal?.aborted) command.kill(); });
    command.on("error", error => reject(signal?.aborted ? signal.reason : error));
    command.on("end", () => signal?.aborted ? reject(signal.reason) : resolve());
    command.run();
  }).finally(() => signal?.removeEventListener("abort", cancel));
}

// CREATIVE-1c §C/F (adjustments): assisted Native Execution setup requests
// are bound to the originating operation/node/workspace. A setup request
// carries a unique requestId plus nodeId/operation/workspace and the exact
// tools that operation requires; the dialog proposes missing binds AND
// missing executable authorizations for those tools in a single
// confirmation, and only an event echoing the same requestId may resume
// (or discard) the pending operation. Cancellation is explicit: the
// pending resume is dropped, never revived by a later confirmation.
const nativeSetupBlockerPattern = /不可见|未获授权|隔离边界|额外只读绑定|additionalBinds|trustedExecutables|原生执行未启用|执行环境未授权/;

export type NativeSetupRequestDetail = {
  requestId: string;
  nodeId?: string;
  operation?: string;
  workspace?: string;
  requiredTools?: string[];
};

export type NativeSetupEnvironment = {
  enabled: boolean;
  mode: string;
  executionBlockers?: string[];
  tools: Array<{ name: string; path?: string; visibleInNativeWorkspace?: boolean; authorized?: boolean }>;
};

export type NativeSetupMissing = {
  enable: boolean;
  binds: Array<{ dir: string; tools: string[] }>;
  executables: Array<{ name: string; path: string }>;
  notInstalled: string[];
  blockers: string[];
};

/** Pure missing-permission computation shared by the setup dialog and by
 * nodes revalidating readiness before resuming. When `requiredTools` is
 * given, only those tools are considered — never every discovered tool. */
export function computeNativeSetupMissing(environment: NativeSetupEnvironment, requiredTools?: string[]): NativeSetupMissing {
  const required = requiredTools?.length ? new Set(requiredTools) : undefined;
  const binds = new Map<string, string[]>();
  const executables: Array<{ name: string; path: string }> = [];
  const notInstalled: string[] = [];
  for (const tool of environment.tools ?? []) {
    if (required && !required.has(tool.name)) continue;
    if (!tool.path) { notInstalled.push(tool.name); continue; }
    if (environment.mode === "nativeWorkspace" && !tool.visibleInNativeWorkspace) {
      const trimmed = tool.path.replace(/\/+$/, "");
      const slash = trimmed.lastIndexOf("/");
      const dir = slash > 0 ? trimmed.slice(0, slash) : trimmed;
      binds.set(dir, [...(binds.get(dir) ?? []), tool.name]);
    }
    // Independent of visibility: propose the executable authorization in
    // the SAME confirmation when it is also missing.
    if (!tool.authorized) executables.push({ name: tool.name, path: tool.path });
  }
  return {
    enable: !environment.enabled,
    binds: [...binds.entries()].map(([dir, tools]) => ({ dir, tools })),
    executables,
    notInstalled,
    blockers: environment.executionBlockers ?? [],
  };
}

export function nativeSetupSatisfied(missing: NativeSetupMissing): boolean {
  return !missing.enable && missing.binds.length === 0 && missing.executables.length === 0;
}

let nativeSetupCounter = 0;
export function requestNativeExecutionSetup(error: unknown, detail: Omit<NativeSetupRequestDetail, "requestId"> = {}): string | undefined {
  if (typeof window === "undefined") return undefined;
  const message = error instanceof Error ? error.message : String(error);
  if (!nativeSetupBlockerPattern.test(message)) return undefined;
  const requestId = `native-setup-${Date.now()}-${++nativeSetupCounter}`;
  window.dispatchEvent(new CustomEvent("toonflow:native-setup-needed", { detail: { ...detail, requestId } satisfies NativeSetupRequestDetail }));
  return requestId;
}
