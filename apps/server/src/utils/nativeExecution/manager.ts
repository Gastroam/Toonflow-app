import { spawn, type ChildProcess } from "node:child_process";
import { constants } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { z } from "zod";
import { access, createReadStream, createWriteStream, mkdir, readFile, stat, writeAtomic } from "@toonflow/file";
import conf from "@/utils/conf";
import { isWithin } from "@/utils/workspace/files";
import type { NativeExecContext, NativeExecJobView, NativeExecMode, NativeExecRequest } from "@toonflow/tools-scaffold/runtime";

// ACT: NEX-1 host-side execution. Policy lives in settings.nativeExecution and is
// only writable through the local-workstation settings routes; agent tools can
// read job state but never modify policy. Default is disabled (fail closed).

export const nativeProjectGrantSchema = z.strictObject({
  mode: z.enum(["nativeWorkspace", "trustedHost"]).optional(),
  executables: z.array(z.string().min(1).max(4096)).max(256).optional(),
  allowAllExecutables: z.boolean().optional(),
  allowShell: z.boolean().optional(),
  allowNetwork: z.boolean().optional(),
}).optional();

export const nativeExecutionPolicySchema = z.strictObject({
  enabled: z.boolean().default(false),
  trustedHostEnabled: z.boolean().default(false),
  defaultMode: z.enum(["nativeWorkspace", "trustedHost"]).default("nativeWorkspace"),
  allowShell: z.boolean().default(false),
  allowNetwork: z.boolean().default(false),
  trustedExecutables: z.array(z.string().min(1).max(4096)).max(256).default([]),
  envPassthrough: z.array(z.string().min(1).max(128)).max(64).default([]),
  additionalBinds: z.array(z.string().min(1).max(4096)).max(64).default([]),
  projectGrants: z.record(z.string(), nativeProjectGrantSchema).default({}),
});

export type NativeExecutionPolicy = z.infer<typeof nativeExecutionPolicySchema>;

const secretKeyPattern = /key|token|secret|password|passwd|credential|cookie|authorization|session/i;
const maxLogBytes = 32 * 1024 * 1024;
const maxJobsKept = 200;
const tailLimit = 32 * 1024;

export function readNativeExecutionPolicy(): NativeExecutionPolicy {
  const raw = (conf.get("settings", {}) as Record<string, unknown>).nativeExecution;
  const parsed = nativeExecutionPolicySchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : nativeExecutionPolicySchema.parse({});
}

interface RunningJob {
  child: ChildProcess;
  logStream: ReturnType<typeof createWriteStream>;
  stdoutTail: string;
  stderrTail: string;
  timeout?: ReturnType<typeof setTimeout>;
  killTimer?: ReturnType<typeof setTimeout>;
  cancelRequested: boolean;
  logBytes: number;
}

class NativeExecutionManager {
  private jobs = new Map<string, NativeExecJobView>();
  private running = new Map<string, RunningJob>();
  private loaded = false;
  private discoveryCache: { at: number; tools: { name: string; path?: string; version?: string }[] } | undefined;
  private bwrapPath: string | null | undefined;
  private shutdownHooked = false;

  // ACT: 是否允许原生执行由每次会话的上下文决定（远程/多租户为 false），不固化在单例上。
  constructor(private dataDirectory: string, private nativeAllowed = true) {}

  get storageDirectory() { return join(this.dataDirectory, "nativeExecution"); }
  get jobsPath() { return join(this.storageDirectory, "jobs.json"); }
  logPath(jobId: string) { return join(this.storageDirectory, "logs", `${jobId}.log`); }

  private async ensureLoaded() {
    if (this.loaded) return;
    this.loaded = true;
    await mkdir(join(this.storageDirectory, "logs"), { recursive: true });
    try {
      const parsed = JSON.parse(await readFile(this.jobsPath, "utf8")) as NativeExecJobView[];
      for (const job of parsed) {
        // ACT: a persisted running/queued job whose process is not in this
        // process memory was interrupted by a previous server exit; never
        // auto-resubmit it (its external result is unknown).
        if (job.status === "running" || job.status === "queued") {
          job.status = "interrupted";
          job.endedAt = job.endedAt ?? new Date().toISOString();
          job.durationMs = job.startedAt ? Math.max(0, Date.parse(job.endedAt) - Date.parse(job.startedAt)) : job.durationMs;
        }
        this.jobs.set(job.id, job);
      }
    } catch { /* first boot: no persisted jobs yet */ }
    if (!this.shutdownHooked) {
      this.shutdownHooked = true;
      const killAll = () => { for (const job of this.running.values()) this.killGroup(job, "SIGTERM"); };
      process.once("SIGTERM", killAll);
      process.once("SIGINT", killAll);
    }
  }

  private async persist() {
    const jobs = [...this.jobs.values()].slice(-maxJobsKept);
    await writeAtomic(this.jobsPath, JSON.stringify(jobs, null, 2));
  }

  private bwrapProbe: { path: string; usable: boolean; error?: string } | null | undefined;

  private async findBwrap(): Promise<string | null> {
    if (this.bwrapPath !== undefined) return this.bwrapPath;
    for (const candidate of ["/usr/bin/bwrap", "/bin/bwrap"]) {
      try { await access(candidate, constants.X_OK); this.bwrapPath = candidate; return candidate; } catch { /* next */ }
    }
    this.bwrapPath = null;
    return null;
  }

  // ACT: 仅“二进制存在”不等于隔离可用——某些环境禁用了用户命名空间。
  // 首次构建 Native Workspace 命令时真实探活一次，不可用则失败关闭，绝不退化为仅校验 cwd。
  private async probeBwrap(): Promise<{ path: string; usable: boolean; error?: string } | null> {
    if (this.bwrapProbe !== undefined) return this.bwrapProbe;
    const path = await this.findBwrap();
    if (!path) { this.bwrapProbe = null; return null; }
    const result = await new Promise<{ usable: boolean; error?: string }>(resolvePromise => {
      const child = spawn(path, ["--ro-bind", "/usr", "/usr", "--symlink", "usr/bin", "/bin", "--proc", "/proc", "--dev", "/dev", "--tmpfs", "/tmp", "--", "/usr/bin/true"], { windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
      let stderr = "";
      const timer = setTimeout(() => { child.kill("SIGKILL"); resolvePromise({ usable: false, error: "探活超时" }); }, 5000);
      child.stderr?.on("data", chunk => { stderr += String(chunk); });
      child.on("error", error => { clearTimeout(timer); resolvePromise({ usable: false, error: error.message }); });
      child.on("close", code => { clearTimeout(timer); resolvePromise(code === 0 ? { usable: true } : { usable: false, error: stderr.trim().split("\n")[0] || `exit ${code}` }); });
    });
    this.bwrapProbe = { path, ...result };
    return this.bwrapProbe;
  }

  private executableAllowed(policy: NativeExecutionPolicy, workspace: string, executable: string): boolean {
    const grant = policy.projectGrants[workspace];
    const wanted = [executable, executable.split("/").pop() ?? executable];
    if (policy.trustedExecutables.some(entry => wanted.includes(entry))) return true;
    if (grant?.allowAllExecutables) return true;
    return (grant?.executables ?? []).some(entry => wanted.includes(entry));
  }

  private resolveExecutable(mode: NativeExecMode, workspace: string, command: string): string {
    if (isAbsolute(command)) {
      if (mode === "nativeWorkspace" && !isWithin(workspace, resolve(command))) {
        throw new Error(`Native Workspace 模式仅允许执行工作区内的可执行文件；工作区外路径可用 additionalBinds 绑定或改用 Trusted Host：${command}`);
      }
      return resolve(command);
    }
    if (command.includes("/") || command.includes("\\")) {
      const absolute = resolve(workspace, command);
      if (mode === "nativeWorkspace" && !isWithin(workspace, absolute)) throw new Error(`可执行文件必须位于工作区内：${command}`);
      return absolute;
    }
    return command; // bare name: resolved through the scrubbed PATH at spawn time
  }

  private buildEnv(policy: NativeExecutionPolicy, mode: NativeExecMode, workspace: string, extra?: Record<string, string>): Record<string, string> {
    const env: Record<string, string> = {};
    const grant = policy.projectGrants[workspace];
    if (mode === "nativeWorkspace") {
      env.PATH = "/usr/local/bin:/usr/bin:/bin";
      env.HOME = join(workspace, ".toonflow", "nativeHome");
      env.TMPDIR = "/tmp";
      env.LANG = process.env.LANG || "C.UTF-8";
    } else {
      env.PATH = process.env.PATH || "/usr/local/bin:/usr/bin:/bin";
      env.HOME = process.env.HOME || homedir();
      env.TMPDIR = process.env.TMPDIR || "/tmp";
      env.LANG = process.env.LANG || "C.UTF-8";
      if (process.env.LC_ALL) env.LC_ALL = process.env.LC_ALL;
      if (process.env.TZ) env.TZ = process.env.TZ;
      // ACT: Trusted Host still never inherits the server environment wholesale;
      // only owner-listed keys (policy.envPassthrough) cross the boundary.
      for (const key of [...policy.envPassthrough, ...(grant?.executables ? [] : [])]) {
        if (secretKeyPattern.test(key)) continue;
        if (process.env[key] !== undefined) env[key] = process.env[key];
      }
    }
    for (const [key, value] of Object.entries(extra ?? {})) {
      if (secretKeyPattern.test(key)) throw new Error(`拒绝将疑似密钥的环境变量 ${key} 传入执行环境；请由所有者通过 envPassthrough 显式配置`);
      env[key] = value;
    }
    return env;
  }

  private async buildCommand(policy: NativeExecutionPolicy, workspace: string, mode: NativeExecMode, cwdAbsolute: string, request: NativeExecRequest, env: Record<string, string>): Promise<{ file: string; args: string[]; shell: boolean }> {
    let file: string;
    let args: string[];
    let shell = false;
    if (request.shellScript !== undefined) {
      const shellAllowed = policy.allowShell || policy.projectGrants[workspace]?.allowShell === true;
      if (!shellAllowed) throw new Error("Shell 脚本执行未授权：请在设置 > 原生执行中由所有者开启，或为当前项目授予 allowShell");
      file = "/bin/bash";
      args = ["-lc", request.shellScript];
      shell = true;
    } else {
      file = this.resolveExecutable(mode, workspace, request.command!);
      args = request.args ?? [];
      if (!this.executableAllowed(policy, workspace, request.command!)) {
        throw new Error(`可执行文件 ${request.command} 未获授权：请在设置 > 原生执行中将其加入 trustedExecutables，或为项目 ${workspace} 授予该可执行文件`);
      }
    }
    if (mode !== "nativeWorkspace") return { file, args, shell };
    const probe = await this.probeBwrap();
    if (!probe) throw new Error("本机未安装 bubblewrap（bwrap），无法提供真实隔离的 Native Workspace 执行；请安装 bubblewrap 或改用 Trusted Host（需所有者显式开启）");
    if (!probe.usable) throw new Error(`bubblewrap 已安装但不可用（${probe.error ?? "探活失败"}）：本机可能禁用了用户命名空间。无法提供真实隔离时拒绝执行；请修复命名空间权限，或由所有者改用 Trusted Host（需显式开启）`);
    const bwrap = probe.path;
    const wrapped: string[] = [
      "--die-with-parent", "--new-session",
      "--ro-bind", "/usr", "/usr",
      "--symlink", "usr/bin", "/bin",
      "--symlink", "usr/lib", "/lib",
      "--symlink", "usr/lib64", "/lib64",
      "--ro-bind", "/etc/ld.so.cache", "/etc/ld.so.cache",
      "--ro-bind", "/etc/ld.so.conf.d", "/etc/ld.so.conf.d",
      "--proc", "/proc", "--dev", "/dev",
      "--tmpfs", "/tmp",
      "--bind", workspace, workspace,
    ];
    for (const bind of policy.additionalBinds) {
      if (!isAbsolute(bind)) throw new Error(`additionalBinds 条目必须是绝对路径：${bind}`);
      wrapped.push("--ro-bind", bind, bind);
    }
    wrapped.push("--unshare-user", "--unshare-ipc", "--unshare-pid", "--unshare-uts");
    const networkAllowed = request.allowNetwork === true && (policy.allowNetwork || policy.projectGrants[workspace]?.allowNetwork === true);
    if (!networkAllowed) wrapped.push("--unshare-net");
    if (networkAllowed) wrapped.push("--ro-bind", "/etc/resolv.conf", "/etc/resolv.conf", "--ro-bind", "/etc/hosts", "/etc/hosts", "--ro-bind", "/etc/nsswitch.conf", "/etc/nsswitch.conf");
    wrapped.push("--hostname", "toonflow-native");
    for (const [key, value] of Object.entries(env)) wrapped.push("--setenv", key, value);
    wrapped.push("--chdir", cwdAbsolute, "--", file, ...args);
    return { file: bwrap, args: wrapped, shell };
  }

  private async checkOutputs(job: NativeExecJobView) {
    const outputs: NativeExecJobView["outputs"] = [];
    for (const requested of job.outputs.map(output => output.path)) {
      const absolute = resolve(job.workspace, requested);
      if (!isWithin(job.workspace, absolute)) { outputs.push({ path: requested, exists: false }); continue; }
      try { const info = await stat(absolute); outputs.push({ path: requested, exists: info.isFile(), size: info.size }); }
      catch { outputs.push({ path: requested, exists: false }); }
    }
    job.outputs = outputs;
  }

  private killGroup(job: RunningJob, signal: NodeJS.Signals) {
    const pid = job.child.pid;
    if (!pid) return;
    try { process.kill(-pid, signal); }
    catch { try { job.child.kill(signal); } catch { /* already gone */ } }
  }

  private launch(policy: NativeExecutionPolicy, workspace: string, request: NativeExecRequest, command: { file: string; args: string[] }, env: Record<string, string>, cwdAbsolute: string): NativeExecJobView {
    const id = crypto.randomUUID();
    const job: NativeExecJobView = {
      id, workspace,
      mode: request.mode ?? policy.defaultMode,
      command: request.command ?? "/bin/bash",
      args: request.args ?? [],
      shellScript: request.shellScript,
      cwd: cwdAbsolute,
      status: "queued",
      logBytes: 0,
      allowNetwork: request.allowNetwork === true,
      outputs: (request.outputs ?? []).map(path => ({ path, exists: false })),
    };
    this.jobs.set(id, job);
    void this.persist().catch(() => undefined);
    const logStream = createWriteStream(this.logPath(id), { flags: "a" });
    const child = spawn(command.file, command.args, {
      cwd: request.mode === "nativeWorkspace" ? workspace : cwdAbsolute,
      env, detached: true, windowsHide: true, stdio: ["pipe", "pipe", "pipe"],
    });
    const running: RunningJob = { child, logStream, stdoutTail: "", stderrTail: "", cancelRequested: false, logBytes: 0 };
    this.running.set(id, running);
    job.status = "running";
    job.pid = child.pid;
    job.startedAt = new Date().toISOString();
    void this.persist().catch(() => undefined);
    const record = (vendor: "stdout" | "stderr", chunk: Buffer) => {
      if (running.logBytes < maxLogBytes) {
        const piece = chunk.subarray(0, maxLogBytes - running.logBytes);
        running.logBytes += piece.length;
        job.logBytes = running.logBytes;
        logStream.write(piece);
      }
      const tailKey = vendor === "stdout" ? "stdoutTail" : "stderrTail";
      running[tailKey] = (running[tailKey] + chunk.toString("utf8")).slice(-tailLimit);
    };
    child.stdout?.on("data", chunk => record("stdout", chunk as Buffer));
    child.stderr?.on("data", chunk => record("stderr", chunk as Buffer));
    if (request.input !== undefined && child.stdin) { child.stdin.end(request.input); } else child.stdin?.end();
    if (request.timeoutMs && request.timeoutMs > 0) {
      running.timeout = setTimeout(() => {
        job.error = `执行超过 ${request.timeoutMs} ms，已终止`;
        this.killGroup(running, "SIGKILL");
      }, request.timeoutMs);
      running.timeout.unref?.();
    }
    child.on("error", error => { job.error = error.message; });
    child.on("close", (code, signal) => {
      if (running.timeout) clearTimeout(running.timeout);
      if (running.killTimer) clearTimeout(running.killTimer);
      this.running.delete(id);
      running.logStream.end();
      job.endedAt = new Date().toISOString();
      job.exitCode = code;
      job.signal = signal;
      job.durationMs = job.startedAt ? Date.parse(job.endedAt) - Date.parse(job.startedAt) : undefined;
      if (running.cancelRequested) job.status = "cancelled";
      else if (code === 0) job.status = "succeeded";
      else job.status = "failed";
      void this.checkOutputs(job).finally(() => {
        this.jobs.set(id, job);
        if (this.jobs.size > maxJobsKept) {
          for (const key of this.jobs.keys()) { if (this.jobs.size <= maxJobsKept) break; this.jobs.delete(key); }
        }
        void this.persist().catch(() => undefined);
      });
    });
    return job;
  }

  private view(job: NativeExecJobView): NativeExecJobView {
    return { ...job, outputs: job.outputs.map(output => ({ ...output })), args: [...job.args] };
  }

  private tails(jobId: string): { stdoutTail: string; stderrTail: string } {
    const running = this.running.get(jobId);
    return { stdoutTail: running?.stdoutTail ?? "", stderrTail: running?.stderrTail ?? "" };
  }

  // ACT: al cerrar, el registro en memoria se libera; la cola visible de un job
  // terminado se reconstruye desde su log persistido (últimos 32 KiB).
  private async tailsFor(jobId: string): Promise<{ stdoutTail: string; stderrTail: string }> {
    if (this.running.has(jobId)) return this.tails(jobId);
    const { text } = await this.logs(jobId, { tailBytes: tailLimit }).catch(() => ({ text: "" }));
    return { stdoutTail: text, stderrTail: "" };
  }

  async discover(): Promise<{ enabled: boolean; mode: string; tools: { name: string; path?: string; version?: string }[]; isolation: string }> {
    await this.ensureLoaded();
    const policy = readNativeExecutionPolicy();
    const probe = await this.probeBwrap();
    const isolation = !probe ? "bubblewrap 未安装" : probe.usable ? `bubblewrap 可用 (${probe.path})` : `bubblewrap 不可用: ${probe.error ?? "探活失败"}`;
    if (this.discoveryCache && Date.now() - this.discoveryCache.at < 60_000) return { enabled: this.nativeAllowed && policy.enabled, mode: policy.defaultMode, tools: this.discoveryCache.tools, isolation };
    const home = homedir();
    const candidates: Record<string, string[]> = {
      bun: [join(home, ".bun/bin/bun"), "/usr/local/bin/bun", "/usr/bin/bun"],
      node: ["/usr/bin/node", "/usr/local/bin/node"],
      npm: ["/usr/bin/npm", "/usr/local/bin/npm"],
      npx: ["/usr/bin/npx", "/usr/local/bin/npx"],
      python3: ["/usr/bin/python3", "/usr/local/bin/python3"],
      uv: [join(home, ".local/bin/uv"), "/usr/local/bin/uv", "/usr/bin/uv"],
      uvx: [join(home, ".local/bin/uvx"), "/usr/local/bin/uvx", "/usr/bin/uvx"],
      ffmpeg: ["/usr/bin/ffmpeg", "/usr/local/bin/ffmpeg"],
      ffprobe: ["/usr/bin/ffprobe", "/usr/local/bin/ffprobe"],
      git: ["/usr/bin/git", "/usr/local/bin/git"],
    };
    const pathDirs = (process.env.PATH || "").split(":").filter(Boolean);
    const tools: { name: string; path?: string; version?: string }[] = [];
    for (const [name, guesses] of Object.entries(candidates)) {
      let found: string | undefined;
      for (const candidate of [...guesses, ...pathDirs.map(dir => join(dir, name))]) {
        try { await access(candidate, constants.X_OK); found = candidate; break; } catch { /* next */ }
      }
      if (!found) { tools.push({ name }); continue; }
      const version = await new Promise<string | undefined>(resolvePromise => {
        const versionArgs = name === "ffmpeg" || name === "ffprobe" ? ["-hide_banner", "-version"] : ["--version"];
        const child = spawn(found!, versionArgs, { env: { PATH: process.env.PATH || "/usr/bin:/bin" }, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
        let out = "";
        let errOut = "";
        const pick = () => out.split("\n").map(l => l.trim()).find(Boolean) ?? errOut.split("\n").map(l => l.trim()).find(Boolean);
        const timer = setTimeout(() => { child.kill("SIGKILL"); resolvePromise(pick()); }, 5000);
        child.stdout?.on("data", chunk => { out += String(chunk); });
        child.stderr?.on("data", chunk => { errOut += String(chunk); });
        child.on("error", () => { clearTimeout(timer); resolvePromise(undefined); });
        child.on("close", () => { clearTimeout(timer); resolvePromise(pick()); });
      });
      tools.push({ name, path: found, version });
    }
    this.discoveryCache = { at: Date.now(), tools };
    return { enabled: this.nativeAllowed && policy.enabled, mode: policy.defaultMode, tools, isolation };
  }

  private async prepare(workspace: string, request: NativeExecRequest): Promise<{ policy: NativeExecutionPolicy; job: NativeExecJobView }> {
    await this.ensureLoaded();
    if (!this.nativeAllowed) throw new Error("当前运行模式（远程/多租户）不允许原生执行；Native Execution 仅限本地单用户工作站");
    const policy = readNativeExecutionPolicy();
    if (!policy.enabled) throw new Error("原生执行未启用：请在设置 > 原生执行中由所有者开启 Native Execution");
    if (request.shellScript !== undefined && request.command !== undefined) {
      throw new Error("command/args 与 shellScript 不能同时使用；结构化执行优先，仅在明确需要 shell 时使用 shellScript");
    }
    if (request.shellScript === undefined && !request.command) throw new Error("缺少 command（结构化执行）或 shellScript（显式 shell 执行）");
    const mode = request.mode ?? policy.defaultMode;
    if (mode === "trustedHost" && !policy.trustedHostEnabled) throw new Error("Trusted Host 未由所有者启用：该模式以真实用户权限运行，请在设置 > 原生执行中显式开启");
    const grant = policy.projectGrants[workspace];
    if (grant?.mode && grant.mode !== mode) throw new Error(`项目 ${workspace} 已被所有者限定为 ${grant.mode} 模式`);
    const cwdAbsolute = resolve(workspace, request.cwd ?? ".");
    if (!isWithin(workspace, cwdAbsolute)) throw new Error(`cwd 必须位于工作区内：${request.cwd}`);
    const env = this.buildEnv(policy, mode, workspace, request.env);
    if (mode === "nativeWorkspace") await mkdir(env.HOME, { recursive: true });
    const command = await this.buildCommand(policy, workspace, mode, cwdAbsolute, request, env);
    const job = this.launch(policy, workspace, request, command, env, cwdAbsolute);
    return { policy, job };
  }

  async run(workspace: string, request: NativeExecRequest, signal?: AbortSignal): Promise<{ job: NativeExecJobView; stdoutTail: string; stderrTail: string }> {
    const { job } = await this.prepare(workspace, request);
    const onAbort = () => { void this.cancel(job.id).catch(() => undefined); };
    signal?.addEventListener("abort", onAbort, { once: true });
    try {
      while (this.running.has(job.id)) {
        signal?.throwIfAborted();
        await new Promise(resolvePromise => setTimeout(resolvePromise, 100));
      }
    } finally { signal?.removeEventListener("abort", onAbort); }
    await this.checkOutputs(job);
    return { job: this.view(job), stdoutTail: (await this.tailsFor(job.id)).stdoutTail, stderrTail: (await this.tailsFor(job.id)).stderrTail };
  }

  async start(workspace: string, request: NativeExecRequest): Promise<NativeExecJobView> {
    const { job } = await this.prepare(workspace, request);
    return this.view(job);
  }

  async status(jobId: string): Promise<{ job: NativeExecJobView; stdoutTail: string; stderrTail: string }> {
    await this.ensureLoaded();
    const job = this.jobs.get(jobId);
    if (!job) throw new Error(`任务不存在：${jobId}`);
    await this.checkOutputs(job);
    const tails = await this.tailsFor(jobId);
    return { job: this.view(job), stdoutTail: tails.stdoutTail, stderrTail: tails.stderrTail };
  }

  async logs(jobId: string, options?: { offsetBytes?: number; limitBytes?: number; tailBytes?: number }): Promise<{ text: string; offsetBytes: number; nextOffsetBytes: number; totalBytes: number }> {
    await this.ensureLoaded();
    const job = this.jobs.get(jobId);
    if (!job) throw new Error(`任务不存在：${jobId}`);
    const path = this.logPath(jobId);
    let totalBytes = 0;
    try { totalBytes = (await stat(path)).size; } catch { totalBytes = 0; }
    const limit = Math.min(Math.max(options?.limitBytes ?? 32 * 1024, 0), 256 * 1024);
    let start = options?.offsetBytes ?? 0;
    if (options?.tailBytes !== undefined) start = Math.max(0, totalBytes - Math.min(Math.max(options.tailBytes, 0), 256 * 1024));
    start = Math.min(Math.max(start, 0), totalBytes);
    const end = Math.min(totalBytes, start + limit);
    let text = "";
    if (end > start) {
      const chunks: Buffer[] = [];
      await new Promise<void>((resolvePromise, rejectPromise) => {
        const stream = createReadStream(path, { start, end: end - 1 });
        stream.on("data", chunk => chunks.push(chunk as Buffer));
        stream.on("end", () => resolvePromise());
        stream.on("error", rejectPromise);
      });
      text = Buffer.concat(chunks).toString("utf8");
    }
    return { text, offsetBytes: start, nextOffsetBytes: end, totalBytes };
  }

  async cancel(jobId: string): Promise<NativeExecJobView> {
    await this.ensureLoaded();
    const job = this.jobs.get(jobId);
    if (!job) throw new Error(`任务不存在：${jobId}`);
    const running = this.running.get(jobId);
    if (!running) {
      if (job.status === "running" || job.status === "queued") {
        job.status = "interrupted";
        await this.persist();
      }
      throw new Error(`任务 ${jobId} 不在本进程中运行（当前状态 ${job.status}），无法取消；若状态为 interrupted，其结果未知，不会自动重跑`);
    }
    running.cancelRequested = true;
    this.killGroup(running, "SIGTERM");
    running.killTimer = setTimeout(() => this.killGroup(running, "SIGKILL"), 3000);
    running.killTimer.unref?.();
    return this.view(job);
  }

  async list(options?: { workspace?: string; status?: string; limit?: number }): Promise<NativeExecJobView[]> {
    await this.ensureLoaded();
    let jobs = [...this.jobs.values()];
    if (options?.workspace) jobs = jobs.filter(job => job.workspace === options.workspace);
    if (options?.status) jobs = jobs.filter(job => job.status === options.status);
    jobs.sort((a, b) => String(b.startedAt ?? "").localeCompare(String(a.startedAt ?? "")));
    return jobs.slice(0, Math.min(Math.max(options?.limit ?? 50, 1), 200)).map(job => this.view(job));
  }

  context(workspace: string): NativeExecContext {
    return {
      discover: () => this.discover(),
      run: (request, signal) => this.run(workspace, request, signal),
      start: request => this.start(workspace, request),
      status: jobId => this.status(jobId),
      logs: (jobId, options) => this.logs(jobId, options),
      cancel: jobId => this.cancel(jobId),
      list: options => this.list({ ...options, workspace: options?.workspace ?? workspace }),
    };
  }
}

let managerInstance: NativeExecutionManager | undefined;

export function getNativeExecutionManager(): NativeExecutionManager {
  managerInstance ??= new NativeExecutionManager(dirname(conf.path));
  return managerInstance;
}

export function createNativeExecContext(workspace: string, nativeAllowed: boolean): NativeExecContext {
  const manager = getNativeExecutionManager();
  if (nativeAllowed) return manager.context(workspace);
  const denied = () => { throw new Error("当前运行模式（远程/多租户）不允许原生执行；Native Execution 仅限本地单用户工作站"); };
  return {
    discover: async () => ({ enabled: false, mode: "nativeWorkspace", tools: [] }),
    run: denied, start: denied, status: denied, logs: denied, cancel: denied, list: denied,
  } as NativeExecContext;
}

export { NativeExecutionManager };
export type { NativeExecJobView };
