import { spawn, type ChildProcess } from "node:child_process";
import { constants } from "node:fs";
import { homedir } from "node:os";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { z } from "zod";
import { access, createReadStream, createWriteStream, existsSync, lstat, mkdir, readFile, readdir, realpath, realpathSync, stat, writeAtomic } from "@toonflow/file";
import conf from "@/utils/conf";
import { getRuntimePlatform } from "@/lib/platform";
import { currentIdentity } from "@/utils/multiTenant/context";
import { isWithin } from "@/utils/workspace/files";
import { isInLocalSession } from "@/utils/workspace/index";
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
export type NativeProjectGrant = NonNullable<NativeExecutionPolicy["projectGrants"][string]>;

const secretKeyPattern = /key|token|secret|password|passwd|credential|cookie|authorization|session/i;
// ACT: variables que controlan loader/resolución/lanzador; nunca aceptadas desde el agente.
const launcherControlledPattern = /^(PATH|HOME|TMPDIR|SHELL|LD_|DYLD_|BUBBLEWRAP_|_)/i;
// ACT (NEX-1b): variables de comunicación del lanzador systemd/host. Solo viven
// en el entorno del proceso lanzador; jamás en la app dentro de Native Workspace.
const launcherCommPattern = /^(DBUS_SESSION_BUS_ADDRESS|XDG_RUNTIME_DIR|WAYLAND_DISPLAY|XAUTHORITY)$/;
const maxLogBytes = 32 * 1024 * 1024;
const maxJobsKept = 200;
const tailLimit = 32 * 1024;
const systemToolDirs = ["/usr/bin", "/usr/local/bin", "/bin", "/usr/sbin", "/usr/local/sbin", "/sbin"];

// CREATIVE-1c §B: an invalid stored policy fails CLOSED (empty policy) but
// is never silent: the error is recorded here and surfaced by the get route
// so the owner sees why their authorizations stopped applying instead of
// silently losing them.
let lastNativeExecutionPolicyError: string | undefined;
export function nativeExecutionPolicyError(): string | undefined {
  return lastNativeExecutionPolicyError;
}

export function readNativeExecutionPolicy(): NativeExecutionPolicy {
  const raw = (conf.get("settings", {}) as Record<string, unknown>).nativeExecution;
  const parsed = nativeExecutionPolicySchema.safeParse(raw ?? {});
  if (parsed.success) {
    lastNativeExecutionPolicyError = undefined;
    return parsed.data;
  }
  lastNativeExecutionPolicyError = parsed.error.issues.map(issue => `${issue.path.join(".")}: ${issue.message}`).join("; ");
  console.error(`[nativeExecution] stored policy is invalid and was NOT applied (fail-closed empty policy): ${lastNativeExecutionPolicyError}`);
  return nativeExecutionPolicySchema.parse({});
}

/** CREATIVE-1c §B: project grants are keyed by workspace path; match by
 * exact key first, then by canonical (realpath) equality so a grant saved
 * under a symlinked/non-canonical spelling still applies — and surface the
 * canonical key when saving (see the save route). */
export function grantForWorkspace(policy: NativeExecutionPolicy, workspace: string): NativeProjectGrant | undefined {
  if (!workspace) return undefined;
  const direct = policy.projectGrants[workspace];
  if (direct !== undefined) return direct;
  let canonical: string;
  try { canonical = realpathSync(workspace); } catch { canonical = resolve(workspace); }
  for (const [key, grant] of Object.entries(policy.projectGrants)) {
    let keyCanonical: string;
    try { keyCanonical = realpathSync(key); } catch { keyCanonical = resolve(key); }
    if (keyCanonical === canonical) return grant;
  }
  return undefined;
}

export function canonicalWorkspaceKey(workspace: string): string {
  try { return realpathSync(workspace); } catch { return resolve(workspace); }
}

function canonicalPolicy(policy: NativeExecutionPolicy): string {
  const sortDeep = (value: unknown): unknown => {
    if (Array.isArray(value)) return value.map(sortDeep);
    if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, sortDeep(v)]));
    return value;
  };
  return JSON.stringify(sortDeep(policy));
}

function assertUnprivilegedUser() {
  const euid = typeof process.geteuid === "function" ? process.geteuid() : undefined;
  if (euid === 0) throw new Error("原生执行拒绝以 root 身份运行：请使用普通系统用户启动 ToonFlow");
}

// ACT (NEX-1b): autorización local POSITIVA del propietario/sesión. La ausencia
// de multi-tenancy/gateway/root no basta: se exige una señal afirmativa que el
// agente no puede fabricar — el host de escritorio registrado por la propia app
// (setRuntimeHost("desktop")) o la variable de proceso que solo el propietario
// fija al lanzar el servidor (mismo precedente que TOONFLOW_GFLOW_MUSIC_AUTHORIZED).
// Una sesión multi-tenant de rol "user" jamás cuenta como autorización local.
export function hasPositiveLocalOwnerAuthorization(): boolean {
  const identity = currentIdentity();
  if (identity && identity.role === "user") return false;
  if ((conf.get("settings", {}) as Record<string, unknown>).multiTenantEnabled === true) return false;
  // ACT (NEX-1b): desktop NO equivale a sesión local — Mobile Link también llega
  // a un host desktop. Se exige además sesión local positiva ya identificada por
  // isLocalHostRequest (workspace/index.ts): ALS presente y verdadero. Sin
  // contexto de petición (automatizaciones, llamadas internas) no hay autorización.
  if (isInLocalSession() !== true) return false;
  if (getRuntimePlatform().desktop) return true;
  return process.env.TOONFLOW_NATIVE_EXECUTION_OWNER === "1";
}

function assertPositiveLocalOwnerAuthorization() {
  if (!hasPositiveLocalOwnerAuthorization()) {
    throw new Error("缺少正面的本地所有者授权：原生执行仅允许由所有者通过桌面应用启动的本地会话，或以 TOONFLOW_NATIVE_EXECUTION_OWNER=1 启动服务器；无多租户/无 gateway 本身不构成授权");
  }
}

type ExecutableKind = "system" | "userHome" | "project" | "external";

interface ResolvedExecutable {
  /** Ruta real (symlinks resueltos) usada para autorizar y lanzar. */
  path: string;
  kind: ExecutableKind;
}

interface RunningJob {
  jobId: string;
  child: ChildProcess;
  scopeUnit?: string;
  /** Confirmación de terminación en curso (true = cgroup/árbol vacío). El estado terminal la espera. */
  termination?: Promise<boolean>;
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
  private discoveryCache: { at: number; policyHash: string; tools: { name: string; path?: string; version?: string; usableInNativeWorkspace?: boolean; visibleInNativeWorkspace?: boolean; authorized?: boolean }[] } | undefined;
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
      const killAll = () => { for (const run of this.running.values()) void this.beginTermination(run.jobId, run, "SIGTERM"); };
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
    // ACT (MEDIA-OPS-1): system libraries resolve through
    // /etc/alternatives symlinks (e.g. libblas.so.3 for ffmpeg); without
    // this bind the loader fails inside the sandbox even for authorized
    // system executables. Same read-only system profile as ld.so.cache.
    if (existsSync("/etc/alternatives")) wrapped.push("--ro-bind", "/etc/alternatives", "/etc/alternatives");
    for (const bind of policy.additionalBinds) wrapped.push("--ro-bind", bind, bind);
    wrapped.push("--unshare-user", "--unshare-ipc", "--unshare-pid", "--unshare-uts");
    if (!networkAllowed) wrapped.push("--unshare-net");
    if (networkAllowed) wrapped.push("--ro-bind", "/etc/resolv.conf", "/etc/resolv.conf", "--ro-bind", "/etc/hosts", "/etc/hosts", "--ro-bind", "/etc/nsswitch.conf", "/etc/nsswitch.conf");
    wrapped.push("--hostname", "toonflow-native");
    // ACT (NEX-1b): --clearenv ANTES de los --setenv de la aplicación: sin él,
    // bwrap heredaría al sandbox todo el entorno del proceso lanzador (incl.
    // variables de comunicación systemd del host). Solo pasan las autorizadas.
    wrapped.push("--clearenv");
    for (const [key, value] of Object.entries(env)) wrapped.push("--setenv", key, value);
    wrapped.push("--chdir", cwdAbsolute, "--", file, ...args);
    return wrapped;
  }

  // ACT: la sonda ejecuta el perfil completo de aislamiento (binds, unshare*
  // incluida red, /proc, /dev) sobre un `true` real, no una comprobación trivial.
  private async probeBwrap(workspace: string, policy: NativeExecutionPolicy, force = false): Promise<{ path: string; usable: boolean; error?: string } | null> {
    // ACT (NEX-REM-1a §E): la sonda se cachea por workspace Y hash canónico de
    // la política; cualquier cambio de política (binds, red, modo) re-sondea.
    // ACT (NEX-REM-1b §D): force (recheck explícito) ignora la caché incluso
    // con la política intacta — p. ej. tras reparar AppArmor fuera de la app.
    const cacheKey = `${workspace}\0${canonicalPolicy(policy)}`;
    const cached = force ? undefined : this.bwrapProbe.get(cacheKey);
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
    // ACT: caché acotada — si crece más allá de 32 entradas se purga entera
    // (las sondas son baratas frente a una fuga de memoria sin límite).
    if (this.bwrapProbe.size >= 32) this.bwrapProbe.clear();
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

  // ACT (NEX-1b): ninguna coincidencia nominal elude la clasificación de la ruta
  // real. Se autoriza por: (a) ruta real exacta (entrada absoluta comparada tras
  // realpath), (b) basename SOLO para toolchain del sistema ya clasificada,
  // (c) ruta del proyecto resuelta contra el workspace real del grant,
  // (d) allowAllExecutables explícito del propietario para ese proyecto.
  private async executableAuthorized(policy: NativeExecutionPolicy, workspace: string, resolved: ResolvedExecutable): Promise<boolean> {
    const grant = grantForWorkspace(policy, workspace);
    const absoluteHit = async (entries: string[] | undefined) => {
      for (const entry of entries ?? []) {
        if (!isAbsolute(entry)) continue;
        try { if (await realpath(entry) === resolved.path) return true; } catch { /* entrada inexistente */ }
      }
      return false;
    };
    if (await absoluteHit(policy.trustedExecutables) || await absoluteHit(grant?.executables)) return true;
    const base = resolved.path.split("/").pop() ?? resolved.path;
    const bareHit = (entries: string[] | undefined) => resolved.kind === "system" && (entries ?? []).some(entry => !isAbsolute(entry) && !entry.includes("/") && entry === base);
    if (bareHit(policy.trustedExecutables) || bareHit(grant?.executables)) return true;
    if (resolved.kind === "project") {
      for (const entry of grant?.executables ?? []) {
        if (isAbsolute(entry)) continue;
        const absolute = resolve(workspace, entry);
        if (absolute === resolved.path) return true;
        try { if (await realpath(absolute) === resolved.path) return true; } catch { /* inexistente */ }
      }
    }
    if (grant?.allowAllExecutables) return true;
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
        if (launcherControlledPattern.test(key)) continue;
        // ACT: DBUS_SESSION_BUS_ADDRESS contiene "session" pero no es un secreto;
        // si el propietario lo lista explícitamente, cruza como variable de launcher.
        if (secretKeyPattern.test(key) && !launcherCommPattern.test(key)) continue;
        if (process.env[key] !== undefined) env[key] = process.env[key];
      }
    }
    for (const [key, value] of Object.entries(extra ?? {})) {
      if (launcherControlledPattern.test(key)) throw new Error(`环境变量 ${key} 由启动器控制，不接受 Agent 覆盖（PATH/HOME/TMPDIR 与 loader 变量由宿主固定）`);
      if (launcherCommPattern.test(key)) {
        if (mode === "nativeWorkspace") throw new Error(`环境变量 ${key} 是启动器通信变量，不进入 Native Workspace 应用环境`);
      } else if (secretKeyPattern.test(key)) {
        throw new Error(`拒绝将疑似密钥的环境变量 ${key} 传入执行环境；请由所有者通过 envPassthrough 显式配置`);
      }
      env[key] = value;
    }
    // Las críticas del lanzador se fijan siempre DESPUÉS de la entrada del agente.
    if (mode === "nativeWorkspace") {
      env.PATH = "/usr/local/bin:/usr/bin:/bin";
      env.HOME = join(workspace, ".toonflow", "nativeHome");
      env.TMPDIR = "/tmp";
      // Defensa en profundidad: ninguna variable de comunicación del lanzador
      // (DBUS/XDG/Wayland) existe en el entorno de la aplicación aislada.
      for (const key of Object.keys(env)) if (launcherCommPattern.test(key)) delete env[key];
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
      const shellAllowed = policy.allowShell || grantForWorkspace(policy, workspace)?.allowShell === true;
      if (!shellAllowed) throw new Error("Shell 脚本执行未授权：请在设置 > 原生执行中由所有者开启，或为当前项目授予 allowShell");
      file = "/bin/bash";
      args = ["-lc", request.shellScript];
    } else {
      resolved = await this.resolveExecutable(policy, workspace, workspaceReal, mode, request.command!);
      if (!(await this.executableAuthorized(policy, workspace, resolved))) {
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

  // ACT: sesión D-Bus del host (nunca del agente) para hablar con systemd --user.
  private hostSessionEnv(): Record<string, string> {
    const env: Record<string, string> = { PATH: "/usr/bin:/bin" };
    if (process.env.DBUS_SESSION_BUS_ADDRESS) env.DBUS_SESSION_BUS_ADDRESS = process.env.DBUS_SESSION_BUS_ADDRESS;
    if (process.env.XDG_RUNTIME_DIR) env.XDG_RUNTIME_DIR = process.env.XDG_RUNTIME_DIR;
    return env;
  }

  private runSystemctl(args: string[]): Promise<{ code: number | null; stdout: string }> {
    return new Promise(resolvePromise => {
      const child = spawn("/usr/bin/systemctl", ["--user", ...args], { env: this.hostSessionEnv(), windowsHide: true, stdio: ["ignore", "pipe", "ignore"] });
      let stdout = "";
      const timer = setTimeout(() => { child.kill("SIGKILL"); resolvePromise({ code: null, stdout }); }, 10000);
      child.stdout?.on("data", chunk => { stdout += String(chunk); });
      child.on("error", () => { clearTimeout(timer); resolvePromise({ code: null, stdout }); });
      child.on("close", code => { clearTimeout(timer); resolvePromise({ code, stdout }); });
    });
  }

  private scopeCgroupPaths = new Map<string, string>();

  /** Respaldo: localizar el cgroup de la unidad escaneando /sys/fs/cgroup por su hoja. */
  private async findScopeCgroup(unit: string): Promise<string | undefined> {
    const leaf = `${unit}.scope`;
    const walk = async (dir: string, depth: number): Promise<string | undefined> => {
      if (depth > 4) return undefined;
      let entries: string[];
      try { entries = await readdir(dir); } catch { return undefined; }
      for (const entry of entries) {
        const path = join(dir, entry);
        if (entry === leaf) return path;
        try { if ((await stat(path)).isDirectory()) { const found = await walk(path, depth + 1); if (found) return found; } } catch { /* siguiente */ }
      }
      return undefined;
    };
    return walk("/sys/fs/cgroup", 0);
  }

  /** true = cgroup vacío (o ya retirado); false = aún con procesos; undefined = no comprobable. */
  private async scopeEmpty(unit: string): Promise<boolean | undefined> {
    let cgroupPath = this.scopeCgroupPaths.get(unit);
    const readProcs = async (path: string) => {
      try {
        const procs = await readFile(join("/sys/fs/cgroup", path, "cgroup.procs"), "utf8");
        return procs.trim().length === 0;
      } catch { return undefined; }
    };
    if (!cgroupPath) {
      // ACT: ruta predecible de un scope --user: evita escanear todo el árbol cgroup
      // en cada polling (lento y bloqueante). El escaneo queda como último recurso.
      const uid = typeof process.getuid === "function" ? process.getuid() : undefined;
      if (uid !== undefined) {
        const candidate = `/user.slice/user-${uid}.slice/user@${uid}.service/app.slice/${unit}.scope`;
        const empty = await readProcs(candidate);
        if (empty !== undefined) { this.scopeCgroupPaths.set(unit, candidate); return empty; }
      }
      const shown = await this.runSystemctl(["show", `${unit}.scope`, "--property=ControlGroup", "--value"]);
      cgroupPath = shown.stdout.trim().split("\n")[0]?.trim();
      if (!cgroupPath || shown.code !== 0) {
        const found = await this.findScopeCgroup(unit).catch(() => undefined);
        if (!found) return undefined;
        cgroupPath = found.replace("/sys/fs/cgroup", "");
      }
      this.scopeCgroupPaths.set(unit, cgroupPath);
    }
    return readProcs(cgroupPath);
  }

  private async waitScopeEmpty(unit: string, timeoutMs: number): Promise<boolean> {
    const deadline = Date.now() + timeoutMs;
    for (;;) {
      const empty = await this.scopeEmpty(unit);
      if (empty !== false) return true;
      if (Date.now() >= deadline) return false;
      await new Promise(resolvePromise => setTimeout(resolvePromise, 150));
    }
  }

  /**
   * ACT (NEX-1b): terminación ÚNICA para cancelación, timeout y shutdown.
   * Con scope: para la unidad y CONFIRMA el cgroup vacío antes de concluir;
   * si no vacía, escala a SIGKILL sobre la unidad. Sin scope: grupo + árbol.
   * Guarda de membresía: si el job ya salió (running ya no lo contiene), no se
   * señala ningún pid — los pids pudieron reutilizarse por otros procesos.
   */
  /** Inicia (una sola vez) la terminación y devuelve la promesa de confirmación. */
  private beginTermination(jobId: string, running: RunningJob, signal: NodeJS.Signals): Promise<boolean> {
    running.termination ??= this.terminateJob(jobId, running, signal);
    return running.termination;
  }

  private async terminateJob(jobId: string, running: RunningJob, signal: NodeJS.Signals): Promise<boolean> {
    if (this.running.get(jobId) !== running) return true;
    if (running.scopeUnit) {
      if (signal === "SIGKILL") await this.runSystemctl(["kill", "--signal=SIGKILL", `${running.scopeUnit}.scope`]);
      else await this.runSystemctl(["stop", `${running.scopeUnit}.scope`]);
      let empty = await this.waitScopeEmpty(running.scopeUnit, 3000);
      if (!empty) {
        await this.runSystemctl(["kill", "--signal=SIGKILL", `${running.scopeUnit}.scope`]);
        empty = await this.waitScopeEmpty(running.scopeUnit, 2000);
      }
      if (this.running.get(jobId) !== running) return true;
      if (empty) return true;
      const jobView = this.jobs.get(jobId);
      if (jobView) jobView.error = `Terminación no confirmada: el cgroup ${running.scopeUnit}.scope aún contiene procesos`;
      // Scope no vacío: respaldo por grupo/árbol solo si sigue siendo nuestro.
    }
    if (this.running.get(jobId) !== running) return true;
    const pid = running.child.pid;
    if (pid) {
      try { process.kill(-pid, signal); } catch { /* grupo ya disuelto */ }
      const descendants = await this.descendants(pid).catch(() => [] as number[]);
      if (this.running.get(jobId) !== running) return true;
      for (const childPid of descendants) {
        try { process.kill(childPid, signal); } catch { /* ya terminado */ }
      }
      try { running.child.kill(signal); } catch { /* ya terminado */ }
    }
    return running.scopeUnit ? false : true;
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
    const running: RunningJob = { jobId: id, child, scopeUnit, logStream, stdoutTail: "", stderrTail: "", cancelRequested: false, logBytes: 0 };
    this.running.set(id, running);
    job.status = "running";
    job.pid = child.pid;
    job.startedAt = new Date().toISOString();
    void this.persist().catch(error => { job.persistError = error instanceof Error ? error.message : String(error); });
    let logEnded = false;
    const record = (vendor: "stdout" | "stderr", chunk: Buffer) => {
      if (logEnded) return;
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
        void this.beginTermination(id, running, "SIGKILL");
      }, request.timeoutMs);
      running.timeout.unref?.();
    }
    child.on("error", error => { job.error = error.message; });
    // ACT (NEX-1b): finalizar en `exit` O `close`, una sola vez. Un nieto escapado
    // que hereda el pipe de stdout retrasa `close` hasta que muere; el estado
    // terminal no puede esperar eso: en `exit` se confirma el cgroup y se fijan
    // estado y resultado efectivo, destruyendo el stdio restante.
    let finalized = false;
    const finalize = async (code: number | null, signal: NodeJS.Signals | null) => {
      if (finalized) return;
      finalized = true;
      void (async () => {
        try {
          if (running.timeout) clearTimeout(running.timeout);
          if (running.killTimer) clearTimeout(running.killTimer);
          logEnded = true;
          running.logStream.end();
          // ACT (NEX-1b): el estado terminal refleja el resultado EFECTIVO de la
          // comprobación de terminación. Si hay terminación en curso se espera su
          // confirmación (cgroup vacío); en salida natural se confirma igualmente
          // que no quedan procesos en el scope antes de declarar éxito. El job
          // permanece en el registro de activos hasta fijar el estado terminal.
          let confirmed = true;
          if (running.scopeUnit) {
            if (running.termination) confirmed = await running.termination.catch(() => false);
            else confirmed = await this.waitScopeEmpty(running.scopeUnit, 2000).catch(() => true);
          }
          job.endedAt = new Date().toISOString();
          job.exitCode = code;
          job.signal = signal;
          job.durationMs = job.startedAt ? Date.parse(job.endedAt) - Date.parse(job.startedAt) : undefined;
          if (!confirmed) {
            job.status = "failed";
            job.error = [job.error, `Terminación no confirmada: el cgroup ${running.scopeUnit}.scope aún contiene procesos tras la salida`].filter(Boolean).join("; ");
          }
          else if (running.cancelRequested) job.status = "cancelled";
          else if (code === 0) job.status = "succeeded";
          else job.status = "failed";
          this.running.delete(id);
          await this.checkOutputs(job).catch(() => undefined);
        } catch (error) {
          job.status = "failed";
          job.error = job.error ?? (error instanceof Error ? error.message : String(error));
          this.running.delete(id);
        }
        this.jobs.set(id, job);
        void this.persist().catch(error => { job.persistError = error instanceof Error ? error.message : String(error); });
        // Liberar stdio retenido por descendientes: su escritura recibirá SIGPIPE.
        child.stdout?.destroy();
        child.stderr?.destroy();
      })();
    };
    child.on("exit", (code, signal) => { void finalize(code, signal); });
    child.on("close", (code, signal) => { void finalize(code, signal); });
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

  private classifyForDiscovery(workspaceReal: string | undefined, realPath: string): ExecutableKind {
    return workspaceReal ? this.classifyExecutable(workspaceReal, realPath) : (systemToolDirs.some(dir => dirname(realPath) === dir) ? "system" : "external");
  }

  private usableInNative(policy: NativeExecutionPolicy, workspaceReal: string | undefined, realPath: string | undefined): boolean {
    if (!realPath) return false;
    const kind = this.classifyForDiscovery(workspaceReal, realPath);
    if (kind === "system" || kind === "project") return true;
    return policy.additionalBinds.some(bind => isWithin(bind, realPath) || realPath === bind);
  }

  async discover(workspace?: string, opts?: { recheck?: boolean; mode?: NativeExecMode }): Promise<{ enabled: boolean; mode: string; ownerAuthorized: boolean; executionReady: boolean; executionBlockers: string[]; tools: { name: string; path?: string; version?: string; usableInNativeWorkspace?: boolean; visibleInNativeWorkspace?: boolean; authorized?: boolean }[]; isolation: string; isolationUsable: boolean }> {
    await this.ensureLoaded();
    const policy = readNativeExecutionPolicy();
    const policyHash = canonicalPolicy(policy);
    // ACT (NEX-REM-1b §D): el modo evaluado es el SOLICITADO (p. ej. el del
    // render), no solo el predeterminado; recheck fuerza re-sondeo de bwrap.
    const effectiveMode = opts?.mode ?? policy.defaultMode;
    let workspaceReal: string | undefined;
    if (workspace) { try { workspaceReal = await realpath(workspace); } catch { workspaceReal = undefined; } }
    const probe = await this.probeBwrap(workspaceReal ?? this.dataDirectory, policy, opts?.recheck === true);
    const isolation = !probe ? "bubblewrap 未安装" : probe.usable ? `bubblewrap 可用 (${probe.path})` : `bubblewrap 不可用: ${probe.error ?? "探活失败"}`;
    const isolationUsable = probe?.usable ?? false;
    // ACT (NEX-REM-1a §B): el discovery refleja EXACTAMENTE las mismas puertas
    // que prepare() aplica al ejecutar (habilitado, autorización positiva del
    // propietario, modo efectivo y restricción de modo por proyecto, aislamiento
    // real). Es advisory: la autorización en tiempo de invocación no cambia.
    const ownerAuthorized = hasPositiveLocalOwnerAuthorization();
    const grant = workspace ? grantForWorkspace(policy, workspace) : undefined;
    const executionBlockers: string[] = [];
    if (!policy.enabled) executionBlockers.push("原生执行未启用");
    if (!ownerAuthorized) executionBlockers.push("缺少本地所有者授权（仅限桌面端或设置 TOONFLOW_NATIVE_EXECUTION_OWNER=1 的本机启动）");
    if (effectiveMode === "trustedHost" && !policy.trustedHostEnabled) executionBlockers.push("Trusted Host 未由所有者启用");
    if (grant?.mode && grant.mode !== effectiveMode) executionBlockers.push("项目已被所有者限定为其他执行模式");
    if (effectiveMode === "nativeWorkspace" && !isolationUsable) executionBlockers.push(`隔离不可用：${isolation}`);
    const executionReady = executionBlockers.length === 0;
    if (!opts?.recheck && this.discoveryCache && Date.now() - this.discoveryCache.at < 60_000 && !workspace && this.discoveryCache.policyHash === policyHash) {
      return { enabled: policy.enabled, mode: effectiveMode, ownerAuthorized, executionReady, executionBlockers, tools: this.discoveryCache.tools, isolation, isolationUsable };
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
    // ACT: Node instalado vía nvm vive bajo HOME (fuera del boundary por defecto);
    // el discovery debe encontrarlo para poder reportarlo como instalado-pero-no-visible
    // en vez de «no encontrado». Las versiones nvm se prueban tras PATH.
    let nvmNodeGuesses: string[] = [];
    try {
      const entries = await readdir(join(home, ".nvm", "versions", "node"));
      // ACT: «default» (alias nvm) primero; el resto por semver descendente real.
      const semverOf = (name: string) => {
        if (name === "default") return [Number.MAX_SAFE_INTEGER, 0, 0];
        const match = name.match(/^v?(\d+)\.(\d+)\.(\d+)/);
        return match ? [Number(match[1]), Number(match[2]), Number(match[3])] : [0, 0, 0];
      };
      const versions = entries.sort((a, b) => {
        const left = semverOf(a); const right = semverOf(b);
        for (let index = 0; index < 3; index++) { if (left[index] !== right[index]) return right[index]! - left[index]!; }
        return b.localeCompare(a);
      });
      nvmNodeGuesses = versions.map(version => join(home, ".nvm", "versions", "node", version, "bin", "node"));
    } catch { /* nvm no presente */ }
    const tools: { name: string; path?: string; version?: string; usableInNativeWorkspace?: boolean; visibleInNativeWorkspace?: boolean; authorized?: boolean }[] = [];
    for (const [name, guesses] of Object.entries(candidates)) {
      let found: string | undefined;
      const allGuesses = [...guesses, ...pathDirs.map(dir => join(dir, name)), ...(name === "node" ? nvmNodeGuesses : [])];
      for (const candidate of allGuesses) {
        try { await access(candidate, constants.X_OK); found = candidate; break; } catch { /* siguiente */ }
      }
      if (!found) { tools.push({ name, usableInNativeWorkspace: false, visibleInNativeWorkspace: false, authorized: false }); continue; }
      let realFound = found;
      try { realFound = await realpath(found); } catch { /* usa la ruta tal cual */ }
      const kind = this.classifyForDiscovery(workspaceReal, realFound);
      const visible = this.usableInNative(policy, workspaceReal, realFound);
      const authorized = await this.executableAuthorized(policy, workspace ?? "", { path: realFound, kind });
      // ACT (NEX-REM-1b §C): la sonda ejecuta el binario EN EL HOST; solo los
      // binarios de sistema (toolchain confiable del SO) se ejecutan aquí.
      // Proyecto/bind/autorización NO implican confianza para ejecutar sin
      // restricciones: esos se reportan sin versión verificada (undefined) y
      // su verificación real ocurre dentro del sandbox al ejecutar.
      const trustedToProbe = kind === "system";
      const version = trustedToProbe ? await new Promise<string | undefined>(resolvePromise => {
        const versionArgs = name === "ffmpeg" || name === "ffprobe" ? ["-hide_banner", "-version"] : ["--version"];
        const child = spawn(realFound, versionArgs, { env: { PATH: "/usr/bin:/bin" }, windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
        let out = "";
        let errOut = "";
        const pick = () => out.split("\n").map(l => l.trim()).find(Boolean) ?? errOut.split("\n").map(l => l.trim()).find(Boolean);
        const timer = setTimeout(() => { child.kill("SIGKILL"); resolvePromise(pick()); }, 5000);
        child.stdout?.on("data", chunk => { out += String(chunk); });
        child.stderr?.on("data", chunk => { errOut += String(chunk); });
        child.on("error", () => { clearTimeout(timer); resolvePromise(undefined); });
        child.on("close", () => { clearTimeout(timer); resolvePromise(pick()); });
      }) : undefined;
      tools.push({
        name, path: found, version, usableInNativeWorkspace: visible, visibleInNativeWorkspace: visible,
        authorized,
      });
    }
    if (!workspace) this.discoveryCache = { at: Date.now(), policyHash, tools };
    return { enabled: policy.enabled, mode: effectiveMode, ownerAuthorized, executionReady, executionBlockers, tools, isolation, isolationUsable };
  }

  private async prepare(workspace: string, request: NativeExecRequest, signal?: AbortSignal): Promise<{ policy: NativeExecutionPolicy; job: NativeExecJobView }> {
    await this.ensureLoaded();
    assertUnprivilegedUser();
    assertPositiveLocalOwnerAuthorization();
    signal?.throwIfAborted();
    if ((conf.get("settings", {}) as Record<string, unknown>).multiTenantEnabled === true) {
      throw new Error("多租户模式不允许原生执行；Native Execution 仅限本地单用户工作站");
    }
    let policy = readNativeExecutionPolicy();
    const policySnapshot = canonicalPolicy(policy);
    if (!policy.enabled) throw new Error("原生执行未启用：请在设置 > 原生执行中由所有者开启 Native Execution");
    if (request.shellScript !== undefined && request.command !== undefined) {
      throw new Error("command/args 与 shellScript 不能同时使用；结构化执行优先，仅在明确需要 shell 时使用 shellScript");
    }
    if (request.shellScript === undefined && !request.command) throw new Error("缺少 command（结构化执行）或 shellScript（显式 shell 执行）");
    const mode = request.mode ?? policy.defaultMode;
    if (mode === "trustedHost" && !policy.trustedHostEnabled) throw new Error("Trusted Host 未由所有者启用：该模式以真实用户权限运行（含网络与用户文件系统全部访问），请在设置 > 原生执行中显式开启");
    const grant = grantForWorkspace(policy, workspace);
    if (grant?.mode && grant.mode !== mode) throw new Error(`项目 ${workspace} 已被所有者限定为 ${grant.mode} 模式`);
    const workspaceReal = await realpath(workspace).catch(() => { throw new Error(`工作区不存在：${workspace}`); });
    const cwdAbsolute = resolve(workspace, request.cwd ?? ".");
    const cwdReal = await realpath(cwdAbsolute).catch(() => { throw new Error(`cwd 不存在：${request.cwd}`); });
    if (!isWithin(workspaceReal, cwdReal)) throw new Error(`cwd 必须位于工作区内（按真实路径校验）：${request.cwd}`);
    signal?.throwIfAborted();
    const appEnv = this.buildAppEnv(policy, mode, workspace, request.env);
    if (mode === "nativeWorkspace") {
      // ACT (NEX-1b): validar contención real del HOME del proyecto ANTES de crear
      // directorios — un .toonflow symlink fuera del workspace se rechaza.
      const homeParent = join(workspaceReal, ".toonflow");
      try {
        const parentStat = await lstat(homeParent);
        if (parentStat.isSymbolicLink() && !isWithin(workspaceReal, await realpath(homeParent))) {
          throw new Error(`项目 HOME 父路径逃逸出工作区：${homeParent}`);
        }
      } catch (error) {
        if (error instanceof Error && error.message.includes("逃逸")) throw error;
        /* .toonflow aún no existe: se crea dentro, validado abajo */
      }
      await mkdir(appEnv.HOME, { recursive: true });
      const homeReal = await realpath(appEnv.HOME);
      if (!isWithin(workspaceReal, homeReal)) throw new Error(`项目 HOME 逃逸出工作区：${appEnv.HOME}`);
    }
    const networkAllowed = mode === "nativeWorkspace" && request.allowNetwork === true && (policy.allowNetwork || grantForWorkspace(policy, workspace)?.allowNetwork === true);
    const command = await this.buildCommand(policy, workspace, workspaceReal, mode, cwdReal, request, appEnv, networkAllowed);
    signal?.throwIfAborted();
    // ACT (NEX-1b): revalidación completa inmediatamente antes del lanzamiento.
    // El perfil ya construido (red, binds, modo, ejecutable, entorno) depende de
    // la política leída al inicio; si CUALQUIER campo cambió durante las sondas
    // (red/binds/modo/ejecutables/env/grants), se rechaza en vez de lanzar un
    // perfil obsoleto. La autorización positiva local también se re-verifica.
    assertPositiveLocalOwnerAuthorization();
    policy = readNativeExecutionPolicy();
    if (canonicalPolicy(policy) !== policySnapshot) {
      throw new Error("原生执行策略在准备期间已变更（网络/绑定/模式/可执行文件/环境授权），拒绝按旧配置启动；请重试");
    }
    if (!policy.enabled) throw new Error("原生执行策略已变更（已禁用），取消本次执行");
    if (mode === "trustedHost" && !policy.trustedHostEnabled) throw new Error("原生执行策略已变更（Trusted Host 已禁用），取消本次执行");
    if (command.resolved && !(await this.executableAuthorized(policy, workspace, command.resolved))) {
      throw new Error(`可执行文件 ${command.resolved.path} 的授权已变更，取消本次执行`);
    }
    if (request.shellScript !== undefined && !(policy.allowShell || grantForWorkspace(policy, workspace)?.allowShell === true)) {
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
    void this.beginTermination(jobId, running, "SIGTERM");
    running.killTimer = setTimeout(() => { void this.beginTermination(jobId, running, "SIGKILL"); }, 3000);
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
    // ACT (NEX-1b): misma terminación unificada que cancelación/timeout;
    // se espera a que cada scope confirme el cgroup vacío (con tope global).
    const running = [...this.running.values()];
    for (const run of running) run.cancelRequested = true;
    await Promise.race([
      Promise.allSettled(running.map(run => this.beginTermination(run.jobId, run, "SIGTERM"))),
      new Promise(resolvePromise => setTimeout(resolvePromise, 5000)),
    ]);
    const stillRunning = running.filter(run => this.running.get(run.jobId) === run);
    if (stillRunning.length) {
      await Promise.race([
        Promise.allSettled(stillRunning.map(run => this.beginTermination(run.jobId, run, "SIGKILL"))),
        new Promise(resolvePromise => setTimeout(resolvePromise, 3000)),
      ]);
    }
  }

  context(workspace: string): NativeExecContext {
    return {
      discover: opts => this.discover(workspace, opts),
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
