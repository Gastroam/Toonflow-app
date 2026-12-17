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

// CREATIVE-1c §C/F: when a native render is blocked because the environment
// is not authorized yet, nodes dispatch this event (the web app shows the
// assisted setup dialog). The blocked operation never started a job, so a
// retry after "toonflow:native-setup-configured" is safe; uncertain states
// are never retried automatically by this helper.
const nativeSetupBlockerPattern = /不可见|未获授权|隔离边界|额外只读绑定|additionalBinds|trustedExecutables|原生执行未启用|执行环境未授权/;

export function requestNativeExecutionSetup(error: unknown, workspace?: string): boolean {
  if (typeof window === "undefined") return false;
  const message = error instanceof Error ? error.message : String(error);
  if (!nativeSetupBlockerPattern.test(message)) return false;
  window.dispatchEvent(new CustomEvent("toonflow:native-setup-needed", { detail: { workspace } }));
  return true;
}
