import { spawn, type ChildProcess } from "node:child_process";
import { constants } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { z } from "zod";
import { access, createReadStream, createWriteStream, mkdir, readFile, readdir, realpath, stat, writeAtomic } from "@toonflow/file";
import conf from "@/utils/conf";
import { isWithin } from "@/utils/workspace/files";
import type { NativeExecContext, NativeExecJobView, NativeExecMode, NativeExecRequest } from "@toonflow/tools-scaffold/runtime";

// ACT: NEX-1a endurecimiento. La política vive en settings.nativeExecution y solo
// la escriben las rutas locales; el entorno del lanzador (bwrap/proceso host) se
// construye exclusivamente desde valores del host — las variables de la aplicación
// solicitadas por el agente jamás controlan loader, resolución de ejecutables,
// configuración del lanzador ni aislamiento. Default: deshabilitado (fail closed).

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
// ACT: variables que controlan loader/resolución/lanzador; nunca aceptadas desde el agente.
const launcherControlledPattern = /^(PATH|HOME|TMPDIR|SHELL|LD_|DYLD_|BUBBLEWRAP_|_)/i;
const maxLogBytes = 32 * 1024 * 1024;
const maxJobsKept = 200;
const tailLimit = 32 * 1024;
const systemToolDirs = ["/usr/bin", "/usr/local/bin", "/bin", "/usr/sbin", "/usr/local/sbin", "/sbin"];

export function readNativeExecutionPolicy(): NativeExecutionPolicy {
  const raw = (conf.get("settings", {}) as Record<string, unknown>).nativeExecution;
  const parsed = nativeExecutionPolicySchema.safeParse(raw ?? {});
  return parsed.success ? parsed.data : nativeExecutionPolicySchema.parse({});
}

function assertUnprivilegedUser() {
  const euid = typeof process.geteuid === "function" ? process.geteuid() : undefined;
  if (euid === 0) throw new Error("原生执行拒绝以 root 身份运行：请使用普通系统用户启动 ToonFlow");
}

type ExecutableKind = "system" | "userHome" | "project" | "external";

interface ResolvedExecutable {
  /** Ruta real (symlinks resueltos) usada para autorizar y lanzar. */
  path: string;
  kind: ExecutableKind;
}

interface RunningJob {
  child: ChildProcess;
  scopeUnit?: string;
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
  private discoveryCache: { at: number; tools: { name: string; path?: string; version?: string; usableInNativeWorkspace?: boolean }[] } | undefined;
  private bwrapProbe = new Map<string, { path: string; usable: boolean; error?: string }>();
  private persistQueue: Promise<void> = Promise.resolve();
  private shutdownHooked = false;

  constructor(private dataDirectory: string) {}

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
        // ACT: un job running/queued persistido sin proceso en memoria quedó
        // interrumpido por una salida anterior; nunca se relanza (resultado desconocido).
        if (job.status === "running" || job.status === "queued") {
          job.status = "interrupted";
          job.endedAt = job.endedAt ?? new Date().toISOString();
          job.durationMs = job.startedAt ? Math.max(0, Date.parse(job.endedAt) - Date.parse(job.startedAt)) : job.durationMs;
        }
        this.jobs.set(job.id, job);
      }
    } catch { /* primer arranque: aún no hay jobs persistidos */ }
    if (!this.shutdownHooked) {
      this.shutdownHooked = true;
      const killAll = () => { for (const run of this.running.values()) this.killTree(run, "SIGTERM"); };
      process.once("SIGTERM", killAll);
      process.once("SIGINT", killAll);
    }
  }

  /** Serializa la persistencia: nunca hay escrituras concurrentes del registro. */
  private persist(): Promise<void> {
    const write = async () => {
      try {
        const terminal = [...this.jobs.values()].filter(job => job.status !== "running" && job.status !== "queued");
        const active = [...this.jobs.values()].filter(job => job.status === "running" || job.status === "queued");
        // ACT: la retención conserva siempre los trabajos activos.
        const kept = [...active, ...terminal.slice(-Math.max(0, maxJobsKept - active.length))];
        await writeAtomic(this.jobsPath, JSON.stringify(kept, null, 2));
      } catch (error) {
        // ACT: un fallo de persistencia nunca se silencia.
        console.error("[nativeExecution] persistencia del registro de trabajos fallida:", error);
        throw error;
      }
    };
    this.persistQueue = this.persistQueue.then(write, write);
    return this.persistQueue;
  }

  private scopeProbePromise: Promise<boolean> | undefined;

  // ACT: scope de systemd = frontera de terminación por cgroup cuando está
  // disponible (Ubuntu desktop); sin systemd se degrada a grupo+árbol.
  private probeScope(): Promise<boolean> {
    this.scopeProbePromise ??= new Promise<boolean>(resolvePromise => {
      const env: Record<string, string> = { PATH: "/usr/bin:/bin" };
      if (process.env.DBUS_SESSION_BUS_ADDRESS) env.DBUS_SESSION_BUS_ADDRESS = process.env.DBUS_SESSION_BUS_ADDRESS;
      if (process.env.XDG_RUNTIME_DIR) env.XDG_RUNTIME_DIR = process.env.XDG_RUNTIME_DIR;
      const child = spawn("/usr/bin/systemd-run", ["--user", "--scope", "--quiet", "--collect", "--unit=toonflow-probe", "--", "/usr/bin/true"], { env, windowsHide: true, stdio: ["ignore", "ignore", "ignore"] });
      const timer = setTimeout(() => { child.kill("SIGKILL"); resolvePromise(false); }, 8000);
      child.on("error", () => { clearTimeout(timer); resolvePromise(false); });
      child.on("close", code => { clearTimeout(timer); resolvePromise(code === 0); });
    });
    return this.scopeProbePromise;
  }

  private async findBwrap(): Promise<string | null> {
    for (const candidate of ["/usr/bin/bwrap", "/bin/bwrap"]) {
      try { await access(candidate, constants.X_OK); return candidate; } catch { /* siguiente */ }
    }
    return null;
  }

  private bwrapArgs(policy: NativeExecutionPolicy, workspace: string, cwdAbsolute: string, env: Record<string, string>, networkAllowed: boolean, file: string, args: string[]): string[] {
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
    for (const bind of policy.additionalBinds) wrapped.push("--ro-bind", bind, bind);
    wrapped.push("--unshare-user", "--unshare-ipc", "--unshare-pid", "--unshare-uts");
    if (!networkAllowed) wrapped.push("--unshare-net");
    if (networkAllowed) wrapped.push("--ro-bind", "/etc/resolv.conf", "/etc/resolv.conf", "--ro-bind", "/etc/hosts", "/etc/hosts", "--ro-bind", "/etc/nsswitch.conf", "/etc/nsswitch.conf");
    wrapped.push("--hostname", "toonflow-native");
    // Variables de aplicación: se aplican DESPUÉS de establecer la frontera,
    // solo mediante --setenv del lanzador; el entorno del proceso bwrap es host.
    for (const [key, value] of Object.entries(env)) wrapped.push("--setenv", key, value);
    wrapped.push("--chdir", cwdAbsolute, "--", file, ...args);
    return wrapped;
  }

  // ACT: la sonda ejecuta el perfil completo de aislamiento (binds, unshare*
  // incluida red, /proc, /dev) sobre un `true` real, no una comprobación trivial.
  private async probeBwrap(workspace: string, policy: NativeExecutionPolicy): Promise<{ path: string; usable: boolean; error?: string } | null> {
    const cacheKey = workspace;
    const cached = this.bwrapProbe.get(cacheKey);
    if (cached) return cached;
    const path = await this.findBwrap();
    if (!path) return null;
    const args = this.bwrapArgs(policy, workspace, workspace, { PATH: "/usr/local/bin:/usr/bin:/bin", HOME: workspace, TMPDIR: "/tmp", LANG: "C.UTF-8" }, false, "/usr/bin/true", []);
    const result = await new Promise<{ usable: boolean; error?: string }>(resolvePromise => {
      const child = spawn(path, args, { env: { PATH: "/usr/bin:/bin", LANG: "C.UTF-8" }, windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
      let stderr = "";
      const timer = setTimeout(() => { child.kill("SIGKILL"); resolvePromise({ usable: false, error: "探活超时" }); }, 8000);
      child.stderr?.on("data", chunk => { stderr += String(chunk); });
      child.on("error", error => { clearTimeout(timer); resolvePromise({ usable: false, error: error.message }); });
      child.on("close", code => { clearTimeout(timer); resolvePromise(code === 0 ? { usable: true } : { usable: false, error: stderr.trim().split("\n")[0] || `exit ${code}` }); });
    });
    const probe = { path, ...result };
    this.bwrapProbe.set(cacheKey, probe);
    return probe;
  }

  private classifyExecutable(workspaceReal: string, realPath: string): ExecutableKind {
    if (isWithin(workspaceReal, realPath)) return "project";
    if (systemToolDirs.some(dir => isWithin(dir, realPath) || dirname(realPath) === dir)) return "system";
    if (isWithin(homedir(), realPath)) return "userHome";
    return "external";
  }

  private async realFile(path: string): Promise<string | null> {
    try {
      const info = await stat(path);
      if (!info.isFile()) return null;
      await access(path, constants.X_OK);
      return await realpath(path);
    } catch { return null; }
  }

  /** Resuelve la identidad efectiva (ruta real) ANTES de autorizar. */
  private async resolveExecutable(policy: NativeExecutionPolicy, workspace: string, workspaceReal: string, mode: NativeExecMode, command: string): Promise<ResolvedExecutable> {
    let candidate: string | null = null;
    if (isAbsolute(command)) {
      candidate = await this.realFile(command);
    } else if (command.includes("/") || command.includes("\\")) {
      candidate = await this.realFile(resolve(workspace, command));
    } else {
      const searchDirs = mode === "nativeWorkspace"
        ? [...systemToolDirs, ...policy.additionalBinds]
        : [...(process.env.PATH || "").split(":").filter(Boolean), ...systemToolDirs];
      for (const dir of searchDirs) {
        candidate = await this.realFile(join(dir, command));
        if (candidate) break;
      }
    }
    if (!candidate) {
      if (mode === "nativeWorkspace" && !isAbsolute(command) && !command.includes("/")) {
        for (const dir of (process.env.PATH || "").split(":").filter(Boolean)) {
          const hostFound = await this.realFile(join(dir, command));
          if (hostFound) throw new Error(`可执行文件 ${hostFound} 位于隔离边界之外：Native Workspace 中不可见。请由所有者将其目录加入 additionalBinds，或改用 Trusted Host`);
        }
      }
      throw new Error(`未找到可执行文件：${command}（请先用 nativeEnvironment 核对路径）`);
    }
    if (mode === "nativeWorkspace") {
      const kind = this.classifyExecutable(workspaceReal, candidate);
      const visible = kind === "system" || kind === "project" || policy.additionalBinds.some(bind => isWithin(bind, candidate) || candidate === bind);
      if (!visible) {
        throw new Error(`可执行文件 ${candidate} 位于隔离边界之外：Native Workspace 中不可见。请由所有者在设置中将其目录加入 additionalBinds（仅绑定该目录，不暴露整个 HOME），或改用 Trusted Host`);
      }
    }
    return { path: candidate, kind: this.classifyExecutable(workspaceReal, candidate) };
  }

  private executableAuthorized(policy: NativeExecutionPolicy, workspace: string, command: string, resolved: ResolvedExecutable): boolean {
    const grant = policy.projectGrants[workspace];
    const absoluteHit = (entries: string[] | undefined) => (entries ?? []).some(entry =>
      entry === resolved.path || entry === command || (isAbsolute(entry) && resolve(entry) === resolved.path));
    if (absoluteHit(policy.trustedExecutables) || absoluteHit(grant?.executables)) return true;
    // ACT: basename solo autoriza toolchain del sistema. Un basename jamás
    // autoriza binarios del proyecto ni del HOME (identidad ≠ nombre).
    const basenameHit = (entries: string[] | undefined) => resolved.kind === "system" && (entries ?? []).some(entry => !isAbsolute(entry) && !entry.includes("/") && entry === (command.split("/").pop() ?? command));
    if (basenameHit(policy.trustedExecutables) && resolved.kind === "system") return true;
    if (grant?.allowAllExecutables) return true;
    // Proyecto: las entradas del grant pueden ser rutas relativas al workspace.
    if (resolved.kind === "project" && (grant?.executables ?? []).some(entry => {
      const absolute = isAbsolute(entry) ? resolve(entry) : resolve(workspace, entry);
      return absolute === resolved.path || (dirname(absolute) === resolved.path && command === entry);
    })) return true;
    return false;
  }

  private buildAppEnv(policy: NativeExecutionPolicy, mode: NativeExecMode, workspace: string, extra?: Record<string, string>): Record<string, string> {
    const env: Record<string, string> = {};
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
      // ACT: Trusted Host tampoco hereda el entorno del servidor; solo claves
      // listadas por el propietario cruzan (y nunca las de aspecto secreto).
      for (const key of policy.envPassthrough) {
        if (secretKeyPattern.test(key) || launcherControlledPattern.test(key)) continue;
        if (process.env[key] !== undefined) env[key] = process.env[key];
      }
    }
    for (const [key, value] of Object.entries(extra ?? {})) {
      if (secretKeyPattern.test(key)) throw new Error(`拒绝将疑似密钥的环境变量 ${key} 传入执行环境；请由所有者通过 envPassthrough 显式配置`);
      if (launcherControlledPattern.test(key)) throw new Error(`环境变量 ${key} 由启动器控制，不接受 Agent 覆盖（PATH/HOME/TMPDIR 与 loader 变量由宿主固定）`);
      env[key] = value;
    }
    // Las críticas del lanzador se fijan siempre DESPUÉS de la entrada del agente.
    if (mode === "nativeWorkspace") {
      env.PATH = "/usr/local/bin:/usr/bin:/bin";
      env.HOME = join(workspace, ".toonflow", "nativeHome");
      env.TMPDIR = "/tmp";
    } else {
      env.PATH = process.env.PATH || "/usr/local/bin:/usr/bin:/bin";
      env.HOME = process.env.HOME || homedir();
      env.TMPDIR = process.env.TMPDIR || "/tmp";
    }
    return env;
  }

  private async buildCommand(
    policy: NativeExecutionPolicy, workspace: string, workspaceReal: string, mode: NativeExecMode,
    cwdAbsolute: string, request: NativeExecRequest, appEnv: Record<string, string>, networkAllowed: boolean,
  ): Promise<{ file: string; args: string[]; launcherEnv: Record<string, string>; spawnEnv: Record<string, string>; resolved?: ResolvedExecutable; scope: boolean }> {
    let file: string;
    let args: string[];
    let resolved: ResolvedExecutable | undefined;
    if (request.shellScript !== undefined) {
      const shellAllowed = policy.allowShell || policy.projectGrants[workspace]?.allowShell === true;
      if (!shellAllowed) throw new Error("Shell 脚本执行未授权：请在设置 > 原生执行中由所有者开启，或为当前项目授予 allowShell");
      file = "/bin/bash";
      args = ["-lc", request.shellScript];
    } else {
      resolved = await this.resolveExecutable(policy, workspace, workspaceReal, mode, request.command!);
      if (!this.executableAuthorized(policy, workspace, request.command!, resolved)) {
        throw new Error(`可执行文件 ${resolved.path}（${resolved.kind}）未获授权：basename 仅对系统工具链有效；请在设置 > 原生执行中按完整路径加入 trustedExecutables，或为项目 ${workspace} 授予该路径`);
      }
      file = resolved.path;
      args = request.args ?? [];
    }
    // Entorno del lanzador host: mínimo y confiable, jamás controlado por el agente.
    const launcherEnv = { PATH: "/usr/bin:/bin", LANG: process.env.LANG || "C.UTF-8" };
    const scope = await this.probeScope();
    if (mode !== "nativeWorkspace") return { file, args, launcherEnv, spawnEnv: appEnv, resolved, scope };
    const probe = await this.probeBwrap(workspace, policy);
    if (!probe) throw new Error("本机未安装 bubblewrap（bwrap），无法提供真实隔离的 Native Workspace 执行；请安装 bubblewrap 或改用 Trusted Host（需所有者显式开启）");
    if (!probe.usable) throw new Error(`bubblewrap 已安装但不可用（${probe.error ?? "探活失败"}）：本机可能禁用了用户命名空间。无法提供真实隔离时拒绝执行；请修复命名空间权限，或由所有者改用 Trusted Host（需显式开启）`);
    return {
      file: probe.path,
      args: this.bwrapArgs(policy, workspaceReal, cwdAbsolute, appEnv, networkAllowed, file, args),
      launcherEnv, spawnEnv: launcherEnv, resolved, scope,
    };
  }

  private async checkOutputs(job: NativeExecJobView) {
    const outputs: NativeExecJobView["outputs"] = [];
    let workspaceReal = job.workspace;
    try { workspaceReal = await realpath(job.workspace); } catch { /* workspace ya validado al lanzar */ }
    for (const requested of job.outputs.map(output => output.path)) {
      const absolute = resolve(job.workspace, requested);
      try {
        const real = await realpath(absolute);
        const info = await stat(real);
        outputs.push(isWithin(workspaceReal, real) && info.isFile() ? { path: requested, exists: true, size: info.size } : { path: requested, exists: false });
      } catch { outputs.push({ path: requested, exists: false }); }
    }
    job.outputs = outputs;
  }

  /** Recolecta descendientes vía /proc (Linux) para cerrar árboles que escapan al grupo. */
  private async descendants(rootPid: number): Promise<number[]> {
    if (process.platform !== "linux") return [];
    let entries: string[];
    try { entries = await readdir("/proc"); } catch { return []; }
    const children = new Map<number, number[]>();
    await Promise.all(entries.filter(entry => /^\d+$/.test(entry)).map(async entry => {
      try {
        const statText = await readFile(`/proc/${entry}/stat`, "utf8");
        const close = statText.lastIndexOf(") ");
        const ppid = Number(statText.slice(close + 2).split(" ")[1]);
        if (Number.isInteger(ppid)) children.set(ppid, [...(children.get(ppid) ?? []), Number(entry)]);
      } catch { /* proceso ya terminado */ }
    }));
    const found: number[] = [];
    const queue = [rootPid];
    while (queue.length) {
      const pid = queue.shift()!;
      for (const child of children.get(pid) ?? []) { found.push(child); queue.push(child); }
    }
    return found;
  }

  private stopScope(unit: string) {
    // ACT: la sesión D-Bus del usuario es del host (nunca del agente); sin ella systemctl no puede parar la unidad.
    const env: Record<string, string> = { PATH: "/usr/bin:/bin" };
    if (process.env.DBUS_SESSION_BUS_ADDRESS) env.DBUS_SESSION_BUS_ADDRESS = process.env.DBUS_SESSION_BUS_ADDRESS;
    if (process.env.XDG_RUNTIME_DIR) env.XDG_RUNTIME_DIR = process.env.XDG_RUNTIME_DIR;
    const child = spawn("/usr/bin/systemctl", ["--user", "stop", `${unit}.scope`], { env, windowsHide: true, detached: true, stdio: "ignore" });
    child.on("error", () => undefined);
    child.unref();
  }

  private killTree(job: RunningJob, signal: NodeJS.Signals) {
    const pid = job.child.pid;
    // ACT: con scope de systemd, parar la unidad mata el cgroup completo,
    // incluidos descendientes huérfanos/setsid que ya perdieron su cadena ppid.
    if (job.scopeUnit && signal === "SIGTERM") this.stopScope(job.scopeUnit);
    if (pid) {
      try { process.kill(-pid, signal); } catch { /* grupo ya disuelto */ }
      // Descendientes que aún cuelgan del árbol antes de reparentarse.
      void this.descendants(pid).then(descendants => {
        for (const childPid of descendants) {
          try { process.kill(childPid, signal); } catch { /* ya terminado */ }
        }
      }).catch(() => undefined);
      try { job.child.kill(signal); } catch { /* ya terminado */ }
    }
  }

  private launch(policy: NativeExecutionPolicy, workspace: string, workspaceReal: string, request: NativeExecRequest, mode: NativeExecMode, command: { file: string; args: string[]; spawnEnv: Record<string, string>; resolved?: ResolvedExecutable; scope: boolean }, cwdAbsolute: string): NativeExecJobView {
    const id = crypto.randomUUID();
    const scopeUnit = command.scope ? `toonflow-${id.replaceAll("-", "").slice(0, 20)}` : undefined;
    const spawnFile = scopeUnit ? "/usr/bin/systemd-run" : command.file;
    const spawnArgs = scopeUnit
      ? ["--user", "--scope", "--quiet", "--collect", `--unit=${scopeUnit}`, "--", command.file, ...command.args]
      : command.args;
    const job: NativeExecJobView = {
      id, workspace,
      mode,
      command: command.resolved?.path ?? request.command ?? "/bin/bash",
      args: request.args ?? [],
      shellScript: request.shellScript,
      cwd: cwdAbsolute,
      executablePath: command.resolved?.path,
      executableKind: command.resolved?.kind,
      networkUnrestricted: mode === "trustedHost",
      scopeUnit,
      status: "queued",
      logBytes: 0,
      allowNetwork: mode === "trustedHost" ? true : request.allowNetwork === true,
      outputs: (request.outputs ?? []).map(path => ({ path, exists: false })),
    };
    this.jobs.set(id, job);
    void this.persist().catch(error => { job.persistError = error instanceof Error ? error.message : String(error); });
    const logStream = createWriteStream(this.logPath(id), { flags: "a" });
    logStream.on("error", error => { job.error = `日志写入失败：${error instanceof Error ? error.message : String(error)}`; });
    // ACT: systemd-run (lanzador host) necesita la sesión del usuario del host;
    // esas variables nunca entran en el sandbox (ahí solo llegan vía --setenv).
    const spawnEnv = { ...command.spawnEnv };
    if (scopeUnit) {
      if (process.env.DBUS_SESSION_BUS_ADDRESS) spawnEnv.DBUS_SESSION_BUS_ADDRESS = process.env.DBUS_SESSION_BUS_ADDRESS;
      if (process.env.XDG_RUNTIME_DIR) spawnEnv.XDG_RUNTIME_DIR = process.env.XDG_RUNTIME_DIR;
    }
    const child = spawn(spawnFile, spawnArgs, {
      cwd: mode === "nativeWorkspace" ? workspaceReal : cwdAbsolute,
      env: spawnEnv, detached: true, windowsHide: true, stdio: ["pipe", "pipe", "pipe"],
    });
    child.stdin?.on("error", () => { /* stdin cerrado por el hijo: no es error del job */ });
    const running: RunningJob = { child, scopeUnit, logStream, stdoutTail: "", stderrTail: "", cancelRequested: false, logBytes: 0 };
    this.running.set(id, running);
    job.status = "running";
    job.pid = child.pid;
    job.startedAt = new Date().toISOString();
    void this.persist().catch(error => { job.persistError = error instanceof Error ? error.message : String(error); });
    const record = (vendor: "stdout" | "stderr", chunk: Buffer) => {
      if (running.logBytes < maxLogBytes) {
        const piece = chunk.subarray(0, maxLogBytes - running.logBytes);
        running.logBytes += piece.length;
        job.logBytes = running.logBytes;
        try { logStream.write(piece); } catch { /* el handler de error registra el fallo */ }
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
        this.killTree(running, "SIGKILL");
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
        void this.persist().catch(error => { job.persistError = error instanceof Error ? error.message : String(error); });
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

  private async tailsFor(jobId: string): Promise<{ stdoutTail: string; stderrTail: string }> {
    if (this.running.has(jobId)) return this.tails(jobId);
    const { text } = await this.logs(jobId, { tailBytes: tailLimit }).catch(() => ({ text: "" }));
    return { stdoutTail: text, stderrTail: "" };
  }

  private usableInNative(policy: NativeExecutionPolicy, workspaceReal: string | undefined, realPath: string | undefined): boolean {
    if (!realPath) return false;
    const kind = workspaceReal ? this.classifyExecutable(workspaceReal, realPath) : (systemToolDirs.some(dir => dirname(realPath) === dir) ? "system" : "external");
    if (kind === "system" || kind === "project") return true;
    return policy.additionalBinds.some(bind => isWithin(bind, realPath) || realPath === bind);
  }

  async discover(workspace?: string): Promise<{ enabled: boolean; mode: string; tools: { name: string; path?: string; version?: string; usableInNativeWorkspace?: boolean }[]; isolation: string }> {
    await this.ensureLoaded();
    const policy = readNativeExecutionPolicy();
    let workspaceReal: string | undefined;
    if (workspace) { try { workspaceReal = await realpath(workspace); } catch { workspaceReal = undefined; } }
    const probe = await this.probeBwrap(workspaceReal ?? this.dataDirectory, policy);
    const isolation = !probe ? "bubblewrap 未安装" : probe.usable ? `bubblewrap 可用 (${probe.path})` : `bubblewrap 不可用: ${probe.error ?? "探活失败"}`;
    if (this.discoveryCache && Date.now() - this.discoveryCache.at < 60_000 && !workspace) {
      return { enabled: policy.enabled, mode: policy.defaultMode, tools: this.discoveryCache.tools, isolation };
    }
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
    const tools: { name: string; path?: string; version?: string; usableInNativeWorkspace?: boolean }[] = [];
    for (const [name, guesses] of Object.entries(candidates)) {
      let found: string | undefined;
      for (const candidate of [...guesses, ...pathDirs.map(dir => join(dir, name))]) {
        try { await access(candidate, constants.X_OK); found = candidate; break; } catch { /* siguiente */ }
      }
      if (!found) { tools.push({ name, usableInNativeWorkspace: false }); continue; }
      let realFound = found;
      try { realFound = await realpath(found); } catch { /* usa la ruta tal cual */ }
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
      tools.push({ name, path: found, version, usableInNativeWorkspace: this.usableInNative(policy, workspaceReal, realFound) });
    }
    if (!workspace) this.discoveryCache = { at: Date.now(), tools };
    return { enabled: policy.enabled, mode: policy.defaultMode, tools, isolation };
  }

  private async prepare(workspace: string, request: NativeExecRequest, signal?: AbortSignal): Promise<{ policy: NativeExecutionPolicy; job: NativeExecJobView }> {
    await this.ensureLoaded();
    assertUnprivilegedUser();
    signal?.throwIfAborted();
    if ((conf.get("settings", {}) as Record<string, unknown>).multiTenantEnabled === true) {
      throw new Error("多租户模式不允许原生执行；Native Execution 仅限本地单用户工作站");
    }
    let policy = readNativeExecutionPolicy();
    if (!policy.enabled) throw new Error("原生执行未启用：请在设置 > 原生执行中由所有者开启 Native Execution");
    if (request.shellScript !== undefined && request.command !== undefined) {
      throw new Error("command/args 与 shellScript 不能同时使用；结构化执行优先，仅在明确需要 shell 时使用 shellScript");
    }
    if (request.shellScript === undefined && !request.command) throw new Error("缺少 command（结构化执行）或 shellScript（显式 shell 执行）");
    const mode = request.mode ?? policy.defaultMode;
    if (mode === "trustedHost" && !policy.trustedHostEnabled) throw new Error("Trusted Host 未由所有者启用：该模式以真实用户权限运行（含网络与用户文件系统全部访问），请在设置 > 原生执行中显式开启");
    const grant = policy.projectGrants[workspace];
    if (grant?.mode && grant.mode !== mode) throw new Error(`项目 ${workspace} 已被所有者限定为 ${grant.mode} 模式`);
    const workspaceReal = await realpath(workspace).catch(() => { throw new Error(`工作区不存在：${workspace}`); });
    const cwdAbsolute = resolve(workspace, request.cwd ?? ".");
    const cwdReal = await realpath(cwdAbsolute).catch(() => { throw new Error(`cwd 不存在：${request.cwd}`); });
    if (!isWithin(workspaceReal, cwdReal)) throw new Error(`cwd 必须位于工作区内（按真实路径校验）：${request.cwd}`);
    signal?.throwIfAborted();
    const appEnv = this.buildAppEnv(policy, mode, workspace, request.env);
    if (mode === "nativeWorkspace") await mkdir(appEnv.HOME, { recursive: true });
    const networkAllowed = mode === "nativeWorkspace" && request.allowNetwork === true && (policy.allowNetwork || policy.projectGrants[workspace]?.allowNetwork === true);
    const command = await this.buildCommand(policy, workspace, workspaceReal, mode, cwdReal, request, appEnv, networkAllowed);
    signal?.throwIfAborted();
    // ACT: relectura y reautorización inmediatamente antes de crear el proceso:
    // si la política cambió durante la preparación (sondas/awaits), no se lanza.
    policy = readNativeExecutionPolicy();
    if (!policy.enabled) throw new Error("原生执行策略已变更（已禁用），取消本次执行");
    if (mode === "trustedHost" && !policy.trustedHostEnabled) throw new Error("原生执行策略已变更（Trusted Host 已禁用），取消本次执行");
    if (command.resolved && !this.executableAuthorized(policy, workspace, request.command!, command.resolved)) {
      throw new Error(`可执行文件 ${command.resolved.path} 的授权已变更，取消本次执行`);
    }
    if (request.shellScript !== undefined && !(policy.allowShell || policy.projectGrants[workspace]?.allowShell === true)) {
      throw new Error("Shell 授权已变更，取消本次执行");
    }
    signal?.throwIfAborted();
    assertUnprivilegedUser();
    const job = this.launch(policy, workspace, workspaceReal, request, mode, command, cwdReal);
    return { policy, job };
  }

  async run(workspace: string, request: NativeExecRequest, signal?: AbortSignal): Promise<{ job: NativeExecJobView; stdoutTail: string; stderrTail: string }> {
    const { job } = await this.prepare(workspace, request, signal);
    const onAbort = () => { void this.cancel(job.id).catch(() => undefined); };
    signal?.addEventListener("abort", onAbort, { once: true });
    try {
      while (this.running.has(job.id)) {
        signal?.throwIfAborted();
        await new Promise(resolvePromise => setTimeout(resolvePromise, 100));
      }
    } finally { signal?.removeEventListener("abort", onAbort); }
    await this.checkOutputs(job);
    const tails = await this.tailsFor(job.id);
    return { job: this.view(job), stdoutTail: tails.stdoutTail, stderrTail: tails.stderrTail };
  }

  async start(workspace: string, request: NativeExecRequest): Promise<NativeExecJobView> {
    const { job } = await this.prepare(workspace, request);
    return this.view(job);
  }

  private ownedJob(jobId: string, ownerWorkspace?: string): NativeExecJobView {
    const job = this.jobs.get(jobId);
    if (!job) throw new Error(`任务不存在：${jobId}`);
    if (ownerWorkspace !== undefined && job.workspace !== ownerWorkspace) {
      throw new Error(`任务 ${jobId} 不属于当前项目上下文（${ownerWorkspace}），拒绝跨项目访问`);
    }
    return job;
  }

  async status(jobId: string, ownerWorkspace?: string): Promise<{ job: NativeExecJobView; stdoutTail: string; stderrTail: string }> {
    await this.ensureLoaded();
    const job = this.ownedJob(jobId, ownerWorkspace);
    await this.checkOutputs(job);
    const tails = await this.tailsFor(jobId);
    return { job: this.view(job), stdoutTail: tails.stdoutTail, stderrTail: tails.stderrTail };
  }

  async logs(jobId: string, options?: { offsetBytes?: number; limitBytes?: number; tailBytes?: number }, ownerWorkspace?: string): Promise<{ text: string; offsetBytes: number; nextOffsetBytes: number; totalBytes: number }> {
    await this.ensureLoaded();
    this.ownedJob(jobId, ownerWorkspace);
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

  async cancel(jobId: string, ownerWorkspace?: string): Promise<NativeExecJobView> {
    await this.ensureLoaded();
    const job = this.ownedJob(jobId, ownerWorkspace);
    const running = this.running.get(jobId);
    if (!running) {
      if (job.status === "running" || job.status === "queued") {
        job.status = "interrupted";
        await this.persist().catch(() => undefined);
      }
      throw new Error(`任务 ${jobId} 不在本进程中运行（当前状态 ${job.status}），无法取消；若状态为 interrupted，其结果未知，不会自动重跑`);
    }
    running.cancelRequested = true;
    this.killTree(running, "SIGTERM");
    running.killTimer = setTimeout(() => this.killTree(running, "SIGKILL"), 3000);
    running.killTimer.unref?.();
    return this.view(job);
  }

  async list(options?: { workspace?: string; status?: string; limit?: number; ownerWorkspace?: string }): Promise<NativeExecJobView[]> {
    await this.ensureLoaded();
    if (options?.ownerWorkspace !== undefined && options.workspace !== undefined && options.workspace !== options.ownerWorkspace) {
      throw new Error("只能查询当前项目上下文内的任务");
    }
    let jobs = [...this.jobs.values()];
    const workspaceFilter = options?.ownerWorkspace ?? options?.workspace;
    if (workspaceFilter) jobs = jobs.filter(job => job.workspace === workspaceFilter);
    if (options?.status) jobs = jobs.filter(job => job.status === options.status);
    jobs.sort((a, b) => String(b.startedAt ?? "").localeCompare(String(a.startedAt ?? "")));
    return jobs.slice(0, Math.min(Math.max(options?.limit ?? 50, 1), 200)).map(job => this.view(job));
  }

  async shutdown() {
    const running = [...this.running.values()];
    for (const run of running) { run.cancelRequested = true; this.killTree(run, "SIGTERM"); }
    await new Promise(resolvePromise => setTimeout(resolvePromise, 800));
    for (const run of running) this.killTree(run, "SIGKILL");
  }

  context(workspace: string): NativeExecContext {
    return {
      discover: () => this.discover(workspace),
      run: (request, signal) => this.run(workspace, request, signal),
      start: request => this.start(workspace, request),
      status: jobId => this.status(jobId, workspace),
      logs: (jobId, options) => this.logs(jobId, options, workspace),
      cancel: jobId => this.cancel(jobId, workspace),
      list: options => this.list({ ...options, ownerWorkspace: workspace }),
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
    discover: async () => ({ enabled: false, mode: "nativeWorkspace", tools: [], isolation: "不可用（远程/多租户模式）" }),
    run: denied, start: denied, status: denied, logs: denied, cancel: denied, list: denied,
  } as NativeExecContext;
}

/** Cierre ordenado: termina los grupos activos antes de que el servidor salga. */
export async function shutdownNativeExecution(): Promise<void> {
  if (!managerInstance) return;
  await managerInstance.shutdown();
}

export { NativeExecutionManager };
export type { NativeExecJobView };
