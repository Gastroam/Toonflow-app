import { homedir } from "node:os";
import { dirname, isAbsolute, join, resolve, sep } from "node:path";
import { file } from "@toonflow/file/bun";
import { z } from "zod";
import type { NativeExecContext, ToolContext, ToolDefinition, ToolPlugin } from "@toonflow/tools-scaffold/runtime";
import { evaluateRenderGate, renderBlockedError } from "./gate";

// ---------- Config ----------

const configSchema = z.object({
  uvxPath: z.string().trim().min(1).default("uvx"),
  opentoonzHome: z.string().trim().min(1).default("~/.local/opt/opentoonz-1.8/squashfs-root/bin"),
  opentoonzStuff: z.string().trim().default(""),
  otmcpWork: z.string().trim().min(1).default("~/.local/share/opentoonz-mcp"),
}).strict();

type OpenToonzConfig = z.infer<typeof configSchema>;

function expandHome(value: string): string {
  if (value === "~") return homedir();
  if (value.startsWith("~/")) return join(homedir(), value.slice(2));
  return value;
}

function normalizeConfig(input: Record<string, unknown>): OpenToonzConfig {
  const parsed = configSchema.parse(input);
  return {
    uvxPath: parsed.uvxPath.startsWith("~") ? expandHome(parsed.uvxPath) : parsed.uvxPath,
    opentoonzHome: expandHome(parsed.opentoonzHome),
    opentoonzStuff: parsed.opentoonzStuff ? expandHome(parsed.opentoonzStuff) : "",
    otmcpWork: expandHome(parsed.otmcpWork),
  };
}

// ---------- Cliente MCP stdio (singleton de módulo, JSON-RPC 2.0 sobre Bun.spawn) ----------

type Pending = {
  resolve(value: unknown): void;
  reject(error: unknown): void;
};

interface McpClient {
  key: string;
  proc: Bun.Subprocess;
  writeLine(line: string): void;
  stdout: ReadableStream<Uint8Array>;
  stderr: ReadableStream<Uint8Array>;
  pending: Map<number, Pending>;
  nextId: number;
  toolNames: Set<string> | null;
  stderrTail: string;
  dead: boolean;
}

// ACT: el scaffold no tiene hook de teardown y createTools se invoca por turno/sesión;
// el proceso uvx vive en un singleton de módulo (mismo patrón que packages/tools/browser)
// y se limpia en SIGTERM/SIGINT/exit y al morir el hijo. AbortSignal de una llamada solo
// rechaza esa llamada: matar el servidor compartido por un abort rompería las demás.
let current: { key: string; promise: Promise<McpClient> } | null = null;
let liveClient: McpClient | null = null;
let cleanupRegistered = false;

function registerCleanup() {
  if (cleanupRegistered) return;
  cleanupRegistered = true;
  const stop = () => {
    const client = liveClient;
    liveClient = null;
    current = null;
    if (!client || client.dead) return;
    client.dead = true;
    try { client.proc.kill(); } catch { /* ya muerto */ }
  };
  process.once("SIGTERM", stop);
  process.once("SIGINT", stop);
  process.once("exit", stop);
}

function failClient(client: McpClient, error: Error) {
  if (client.dead) return;
  client.dead = true;
  if (liveClient === client) liveClient = null;
  if (current?.key === client.key) current = null;
  for (const pending of client.pending.values()) pending.reject(error);
  client.pending.clear();
}

function request(
  client: McpClient,
  method: string,
  params: Record<string, unknown> | undefined,
  options: { timeoutMs: number; signal?: AbortSignal },
): Promise<any> {
  if (client.dead) return Promise.reject(new Error("El servidor MCP de OpenToonz no está en ejecución"));
  const id = ++client.nextId;
  return new Promise((resolvePromise, rejectPromise) => {
    const timer = setTimeout(() => {
      if (client.pending.delete(id)) {
        rejectPromise(new Error(`opentoonz-mcp no respondió a ${method} en ${options.timeoutMs} ms${client.stderrTail ? `; stderr reciente: ${client.stderrTail.slice(-800)}` : ""}`));
      }
    }, options.timeoutMs);
    const onAbort = () => {
      clearTimeout(timer);
      if (client.pending.delete(id)) {
        rejectPromise(options.signal?.reason instanceof Error ? options.signal.reason : new Error(`Llamada ${method} cancelada`));
      }
    };
    if (options.signal) {
      if (options.signal.aborted) { onAbort(); return; }
      options.signal.addEventListener("abort", onAbort, { once: true });
    }
    client.pending.set(id, {
      resolve(value) {
        clearTimeout(timer);
        options.signal?.removeEventListener("abort", onAbort);
        resolvePromise(value);
      },
      reject(error) {
        clearTimeout(timer);
        options.signal?.removeEventListener("abort", onAbort);
        rejectPromise(error);
      },
    });
    client.writeLine(`${JSON.stringify({ jsonrpc: "2.0", id, method, ...(params !== undefined ? { params } : {}) })}\n`);
  });
}

function notify(client: McpClient, method: string) {
  client.writeLine(`${JSON.stringify({ jsonrpc: "2.0", method })}\n`);
}

async function readLoop(client: McpClient) {
  const reader = client.stdout.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let end: number;
      while ((end = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, end).trim();
        buffer = buffer.slice(end + 1);
        if (!line) continue;
        let message: any;
        try { message = JSON.parse(line); } catch { continue; }
        if (typeof message?.id !== "number") continue;
        const pending = client.pending.get(message.id);
        if (!pending) continue;
        client.pending.delete(message.id);
        if (message.error) pending.reject(new Error(typeof message.error?.message === "string" ? message.error.message : `Error MCP en opentoonz-mcp`));
        else pending.resolve(message.result);
      }
    }
  } catch { /* cierre del stream al morir el hijo */ }
  failClient(client, new Error(`opentoonz-mcp terminó inesperadamente${client.stderrTail ? `; stderr reciente: ${client.stderrTail.slice(-800)}` : ""}`));
}

async function drainStderr(client: McpClient) {
  const reader = client.stderr.getReader();
  const decoder = new TextDecoder();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      client.stderrTail = (client.stderrTail + decoder.decode(value, { stream: true })).slice(-4000);
    }
  } catch { /* sin stderr útil */ }
}

async function startClient(config: OpenToonzConfig, nativeExec?: NativeExecContext): Promise<McpClient> {
  // ACT (NEX): nativeExec solo ofrece jobs one-shot (run/start/status), sin sesiones
  // stdio persistentes, así que no puede alojar el MCP. Si el host lo expone, ya pasó
  // la puerta de autorización local positiva; aquí solo se bloquea ante una denegación
  // explícita y el singleton se lanza directo con env scrubbeado (patrón browser).
  if (nativeExec?.discover) {
    try {
      const discovery = await nativeExec.discover();
      if (discovery && discovery.ownerAuthorized === false) {
        throw new Error("OpenToonz requiere la autorización local del propietario (Native Execution) antes de lanzar procesos; actívala en Ajustes y vuelve a intentarlo");
      }
    } catch (error) {
      if (error instanceof Error && error.message.startsWith("OpenToonz requiere")) throw error;
      // Un discover fallido no bloquea: el lanzamiento directo sigue el patrón browser.
    }
  }
  registerCleanup();
  const env: Record<string, string> = {};
  // ACT: solo lo imprescindible para uvx/Python y OpenToonz (PATH/HOME/locale/tmp),
  // sin secretos ni variables del host; las rutas OpenToonz van explícitas.
  // DISPLAY/XAUTHORITY/XDG_RUNTIME_DIR/WAYLAND_DISPLAY: tcomposer es una app Qt (xcb)
  // y aborta (SIGABRT) sin el entorno de display de la sesión del mismo usuario —
  // verificado en el spike: offscreen también aborta, con display renderiza limpio.
  for (const key of ["PATH", "HOME", "LANG", "LC_ALL", "TMPDIR", "DISPLAY", "XAUTHORITY", "XDG_RUNTIME_DIR", "WAYLAND_DISPLAY"]) {
    const value = process.env[key];
    if (value) env[key] = value;
  }
  env.OPENTOONZ_HOME = config.opentoonzHome;
  env.OTMCP_WORK = config.otmcpWork;
  if (config.opentoonzStuff) env.OPENTOONZ_STUFF = config.opentoonzStuff;

  let proc: Bun.Subprocess;
  try {
    proc = Bun.spawn([config.uvxPath, "opentoonz-mcp"], {
      env,
      stdin: "pipe",
      stdout: "pipe",
      stderr: "pipe",
    });
  } catch (error) {
    throw new Error(`No se pudo lanzar uvx opentoonz-mcp (${config.uvxPath}): ${error instanceof Error ? error.message : String(error)}`);
  }
  // ACT: Bun tipa stdin/stdout/stderr como uniones con fd numérico; con "pipe" son streams.
  const stdin = proc.stdin as unknown as { write(data: string): void };
  const client: McpClient = {
    key: JSON.stringify(config),
    proc,
    writeLine: line => { stdin.write(line); },
    stdout: proc.stdout as ReadableStream<Uint8Array>,
    stderr: proc.stderr as ReadableStream<Uint8Array>,
    pending: new Map(),
    nextId: 0,
    toolNames: null,
    stderrTail: "",
    dead: false,
  };
  liveClient = client;
  void drainStderr(client);
  void readLoop(client);
  try {
    await request(client, "initialize", {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "toonflow-opentoonz", version: "1.0.0" },
    }, { timeoutMs: 120000 });
    notify(client, "notifications/initialized");
    const listed = await request(client, "tools/list", {}, { timeoutMs: 60000 });
    const tools = Array.isArray(listed?.tools) ? listed.tools : [];
    client.toolNames = new Set(tools.map((tool: any) => tool?.name).filter((name: unknown) => typeof name === "string"));
  } catch (error) {
    failClient(client, error instanceof Error ? error : new Error("Fallo al inicializar opentoonz-mcp"));
    throw error;
  }
  return client;
}

async function ensureClient(config: OpenToonzConfig, nativeExec?: NativeExecContext): Promise<McpClient> {
  const key = JSON.stringify(config);
  if (current?.key === key) return current.promise;
  if (current) {
    const old = await current.promise.catch(() => null);
    current = null;
    if (old) {
      old.dead = true;
      if (liveClient === old) liveClient = null;
      try { old.proc.kill(); } catch { /* ya muerto */ }
    }
  }
  const promise = startClient(config, nativeExec);
  current = { key, promise };
  promise.catch(() => { if (current?.promise === promise) current = null; });
  return promise;
}

// ---------- Conversión de resultados ----------

function textOf(result: any): string {
  const parts = Array.isArray(result?.content) ? result.content : [];
  return parts.filter((part: any) => part?.type === "text" && typeof part.text === "string").map((part: any) => part.text).join("\n");
}

function parseResultJson(result: any): Record<string, unknown> | undefined {
  if (result?.structuredContent && typeof result.structuredContent === "object") return result.structuredContent;
  const text = textOf(result).trim();
  if (!text.startsWith("{")) return undefined;
  try {
    const parsed = JSON.parse(text);
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : undefined;
  } catch { return undefined; }
}

function toToolResult(result: any) {
  const parts: any[] = [];
  for (const part of Array.isArray(result?.content) ? result.content : []) {
    if (part?.type === "text" && typeof part.text === "string") parts.push({ type: "text", text: part.text });
    else if (part?.type === "image" && typeof part.data === "string" && typeof part.mimeType === "string") parts.push({ type: "image", data: part.data, mimeType: part.mimeType });
  }
  if (!parts.length) parts.push({ type: "text", text: JSON.stringify(result?.structuredContent ?? result ?? null) });
  const parsed = parseResultJson(result);
  return { content: parts, details: parsed ?? {} };
}

function stripUndefined(args: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(args).filter(([, value]) => value !== undefined));
}

async function callUpstream(
  config: OpenToonzConfig,
  nativeExec: NativeExecContext | undefined,
  upstream: string,
  args: Record<string, unknown>,
  options: { timeoutMs: number; signal?: AbortSignal },
) {
  const client = await ensureClient(config, nativeExec);
  if (client.toolNames && !client.toolNames.has(upstream)) {
    throw new Error(`opentoonz-mcp no expone la herramienta ${upstream} en esta versión`);
  }
  const result = await request(client, "tools/call", { name: upstream, arguments: args }, options);
  if (result?.isError) throw new Error(textOf(result).slice(0, 4000) || `opentoonz-mcp reportó un error en ${upstream}`);
  return result;
}

// ---------- Adopción del render al workspace ----------

function normalizeWorkspaceTarget(target: string): string {
  const value = target.replaceAll("\\", "/").trim();
  if (!value || value.includes("\0") || value.startsWith("/") || /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(value)) {
    throw new Error(`targetRelativePath inválido: ${target}`);
  }
  const segments: string[] = [];
  for (const segment of value.split("/")) {
    if (!segment || segment === ".") continue;
    if (segment === "..") throw new Error(`targetRelativePath no puede salir del workspace: ${target}`);
    segments.push(segment);
  }
  if (!segments.length) throw new Error(`targetRelativePath inválido: ${target}`);
  return segments.join("/");
}

// Las referencias del canvas llegan como rutas relativas al workspace (assets/...);
// opentoonz-mcp las buscaría contra SU cwd (el del proceso uvx) y no las encontraría,
// así que el wrapper las resuelve contra context.cwd antes de llamar al servidor.
// ACT: una ruta absoluta explícita se respeta tal cual (origen legítimo fuera del
// workspace, p. ej. material del usuario); una relativa jamás puede salir del workspace.
function resolveWorkspaceInputPath(cwd: string, value: string): string {
  if (isAbsolute(value)) return value;
  const root = resolve(cwd);
  const resolved = resolve(root, value);
  if (resolved !== root && !resolved.startsWith(`${root}${sep}`)) {
    throw new Error(`La ruta sale del workspace: ${value}`);
  }
  return resolved;
}

async function adoptRender(
  context: ToolContext,
  result: any,
  scene: string,
  format: string,
  targetRelativePath: string,
) {
  const parsed = parseResultJson(result);
  const sourcePath = typeof parsed?.output === "string" ? parsed.output : undefined;
  if (!sourcePath) {
    throw new Error("opentoonz_render terminó sin un archivo de salida único (el formato png devuelve frames_dir); usa format mp4 o gif para adoptar al workspace");
  }
  const target = normalizeWorkspaceTarget(targetRelativePath);
  const resolvedTarget = resolve(await context.resolvePath(target));
  const resolvedCwd = resolve(context.cwd);
  if (resolvedTarget !== resolvedCwd && !resolvedTarget.startsWith(`${resolvedCwd}${sep}`)) {
    throw new Error(`targetRelativePath fuera del workspace: ${targetRelativePath}`);
  }
  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await file(sourcePath).arrayBuffer());
  } catch (error) {
    throw new Error(`No se pudo leer el render en ${sourcePath}: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!bytes.length) throw new Error(`El render en ${sourcePath} está vacío`);
  const directory = dirname(target);
  if (directory !== ".") await context.files.mkdir(directory, true);
  await context.files.writeFile(target, bytes);
  const stat = await context.files.stat(target);
  if (!stat.isFile() || stat.size === 0) throw new Error(`La adopción falló: ${target} no quedó escrito en el workspace`);
  return {
    url: target,
    mimeType: format === "gif" ? "image/gif" : "video/mp4",
    scene,
    sourcePath,
  };
}

// ---------- Esquemas de parámetros (espejo de tools/list upstream) ----------

const sceneName = z.string().trim().min(1).max(200).describe("Nombre de la escena (sin extensión)");
const optInt = z.number().int().optional();
const optPositiveInt = z.number().int().positive().optional();
const optNumber = z.number().optional();
const optString = z.string().optional();
const optBool = z.boolean().optional();
const nullableNumber = z.number().nullable().optional();

const infoSchema = z.strictObject({});
const sceneContextSchema = z.strictObject({ scene: sceneName });
const createSceneSchema = z.strictObject({
  name: sceneName.describe("Nombre de la nueva escena"),
  width: optPositiveInt.describe("Ancho en px (default 1920)"),
  height: optPositiveInt.describe("Alto en px (default 1080)"),
  fps: z.number().positive().optional().describe("Fotogramas por segundo (default 24)"),
  frames: optPositiveInt.describe("Duración en frames (default 48)"),
  bg_color: optString.describe("Color de fondo hex, ej. #ffffff"),
  style: optString.describe("Estilo: anime, feature, cartoon, sketch, clean"),
  overwrite: optBool.describe("Sobrescribir si la escena ya existe"),
});
const listScenesSchema = z.strictObject({});
const setSceneSettingsSchema = z.strictObject({
  scene: sceneName,
  frames: optPositiveInt,
  fps: z.number().positive().optional(),
  bg_color: optString,
  style: optString,
});
const addLayerSchema = z.strictObject({
  scene: sceneName,
  layer: z.string().trim().min(1).describe("Nombre de la capa/columna"),
  mode: optString.describe("vector | ink | raster | traced"),
  style: optString,
  parent: optString.describe("Padre: Table, un peg o una capa (default Table)"),
  boil: optBool.describe("Línea boil (re-dibujo)"),
});
const setParentSchema = z.strictObject({
  scene: sceneName,
  target: z.string().trim().min(1).describe("Capa o peg a re-parentar"),
  parent: z.string().trim().min(1).describe("Nuevo padre: Table, un peg o una capa"),
});
const setPivotSchema = z.strictObject({
  scene: sceneName,
  target: z.string().trim().min(1).describe("Capa o peg cuyo pivote se fija"),
  x: z.union([z.number(), z.string()]).optional().describe("Centro x en px, o 'auto' desde el bbox del dibujo (default)"),
  y: nullableNumber.describe("Centro y en px (null = auto)"),
  anchor: z.enum(["bottom", "center", "top"]).optional().describe("Ancla: bottom = pies (default), center, top"),
});
const drawSchema = z.strictObject({
  scene: sceneName,
  layer: z.string().trim().min(1),
  frame: z.number().int().min(1).describe("Frame del dibujo (1-based)"),
  shapes: z.array(z.record(z.string(), z.unknown())).min(1).describe("Formas en px (origen top-left): circle{x,y,r}, ellipse{x,y,rx,ry,rotation}, rect{x,y,w,h,radius}, ... en orden de pintado"),
  force: optBool,
});
const importImageSchema = z.strictObject({
  scene: sceneName,
  layer: z.string().trim().min(1),
  path: z.string().trim().min(1).describe("Ruta de la imagen: relativa al workspace (assets/...; el puente la resuelve a absoluta) o absoluta"),
  frame: optPositiveInt,
  box: z.array(z.number()).optional(),
  fit: optString.describe("contain | cover | stretch"),
  trace: optString,
  max_colors: optPositiveInt,
  accuracy: optPositiveInt,
  despeckling: optPositiveInt,
  threshold: optPositiveInt,
});
const importSvgSchema = z.strictObject({
  scene: sceneName,
  layer: z.string().trim().min(1),
  path: z.string().trim().min(1).describe("Ruta del SVG: relativa al workspace (assets/...; el puente la resuelve a absoluta) o absoluta"),
  frame: optPositiveInt,
  box: z.array(z.number()).optional(),
  human: optBool,
  force: optBool,
});
const setExposureSchema = z.strictObject({
  scene: sceneName,
  layer: z.string().trim().min(1),
  cells: z.union([z.array(z.number().int()), z.string().min(1)]).describe("Celdas por frame ([1,1,0]) o run-length '1x6 2x6 0x2'"),
});
const setKeyframeSchema = z.strictObject({
  scene: sceneName,
  target: z.string().trim().min(1).describe("Capa, peg o 'camera'"),
  frame: z.number().int().min(1),
  x: nullableNumber.describe("Desplazamiento x en px desde el reposo"),
  y: nullableNumber.describe("Desplazamiento y en px (+y abajo)"),
  rotation: nullableNumber.describe("Rotación en grados CCW"),
  scale: nullableNumber.describe("Escala uniforme (1.0 = 100%)"),
  scale_x: nullableNumber,
  scale_y: nullableNumber,
  z: nullableNumber,
  interp: optString.describe("Interpolación: ease por defecto"),
});
const cameraMoveSchema = z.strictObject({
  scene: sceneName,
  kind: z.string().trim().min(1).describe("pan | truck | shake | trauma (shake = impacto decaído x0.7/f; trauma = temblor Perlin x/y/rot orgánico)"),
  start: z.number().int().min(1),
  end: z.number().int().min(1).nullable().optional(),
  dx: z.number().optional().describe("Desplazamiento x en px"),
  dy: z.number().optional().describe("Desplazamiento y en px"),
  zoom: nullableNumber,
  strength: optNumber,
  parallax: z.record(z.string(), z.number()).nullable().optional().describe("{layer: ratio}"),
});
const cameraFollowSchema = z.strictObject({
  scene: sceneName,
  target: z.string().trim().min(1).describe("Capa o peg a seguir con la cámara"),
  start: z.number().int().min(1),
  end: z.number().int().min(1),
  smooth_time: z.number().positive().optional().describe("Suavizado SmoothDamp en frames (default 7 = ~0.3 s)"),
  axis: z.enum(["x", "y", "xy"]).optional().describe("Eje seguido: x | y | xy"),
  offset: optNumber.describe("Desplazamiento en px añadido a la posición seguida"),
});
const followThroughSchema = z.strictObject({
  scene: sceneName,
  target: z.string().trim().min(1).describe("Capa o peg secundario (pelo, falda, llaves, capa)"),
  driver: z.string().trim().min(1).describe("Capa o peg conductor cuyo movimiento arrastra al secundario"),
  start: z.number().int().min(1),
  end: z.number().int().min(1),
  param: optString.describe("Parámetro del driver (default 'x')"),
  target_param: z.string().nullable().optional().describe("Parámetro del target (p. ej. 'rotation' para péndulo/pelo)"),
  frequency: z.number().positive().optional().describe("Frecuencia Hz (pelo 2–2.5, orejas 3, capa 1.2; ≤2.5 en twos)"),
  damping: z.number().positive().optional().describe("Amortiguación (0.25–0.5 da 15–45% de overshoot)"),
  response: optNumber.describe("Respuesta (<0 añade anticipación)"),
  gain: optNumber.describe("Ganancia (grados por px cuando target_param='rotation')"),
  mode: z.enum(["offset", "follow"]).optional().describe("offset (hijo del driver) | follow (objeto independiente)"),
});
const animateActionSchema = z.strictObject({
  scene: sceneName,
  target: z.string().trim().min(1).describe("Capa, peg o 'camera'"),
  start: z.number().int().min(1),
  end: z.number().int().min(1),
  to: z.record(z.string(), z.number()).describe("Valores destino {x,y,rotation,scale,scale_x,scale_y}"),
  from_: z.record(z.string(), z.number()).nullable().optional().describe("Valores origen opcionales (default = valor actual en start)"),
  anticipation: optNumber.describe("Amplitud de anticipación (default 0.15)"),
  overshoot: optNumber.describe("Sobrepaso al llegar (default 0.10)"),
  settle_frames: optPositiveInt.describe("Frames de asentamiento tras end (default 8)"),
  easing: optString.describe("Curva de easing (default 'ease')"),
});
const contactSheetSchema = z.strictObject({
  scene: sceneName,
  frames: z.array(z.number().int().min(1)).min(1).nullable().optional().describe("Lista de frames 1-based a muestrear (default 6 repartidos)"),
  thumb_width: optPositiveInt.describe("Ancho de cada miniatura en px (default 480)"),
});
const setLayerSchema = z.strictObject({
  scene: sceneName,
  layer: z.string().trim().min(1).describe("Nombre de la capa"),
  visible: optBool.describe("Visibilidad en render"),
  opacity: z.number().min(0).max(1).nullable().optional().describe("Opacidad 0–1 (renderizable; útil para parpadeo fluorescente, fantasmas y atmósfera)"),
  boil: optBool.describe("Activar/desactivar línea boil"),
  style: optString.describe("Estilo de línea (requiere redibujo)"),
  timing: z.enum(["auto", "manual"]).nullable().optional().describe("Modo de timing"),
});
const clearKeyframesSchema = z.strictObject({
  scene: sceneName,
  target: z.string().trim().min(1).describe("Capa, peg o 'camera'"),
  param: z.string().nullable().optional().describe("Parámetro opcional: x,y,rotation,scale,scale_x,scale_y,z (omitir = todos)"),
  start: optPositiveInt.describe("Inicio del rango a limpiar (1-based)"),
  end: optPositiveInt.describe("Fin del rango a limpiar (1-based)"),
});
const removeLookSchema = z.strictObject({ scene: sceneName });
const physicsBounceSchema = z.strictObject({
  scene: sceneName,
  target: z.string().trim().min(1).describe("Capa o peg que rebota (pivote en base)"),
  start: z.number().int().min(1),
  height: z.number().positive().describe("Altura inicial en px"),
  fall_frames: nullableNumber.describe("Frames de la primera caída (default gravedad real)"),
  material: optString.describe("rubber_ball | table_tennis | basketball | tennis | soft_rubber | bowling | balloon"),
  bounces: optPositiveInt.describe("Número de rebotes (default 4)"),
  travel_x: optNumber.describe("Desplazamiento horizontal total en px"),
  squash: optBool.describe("Squash/stretch conservando área (default true)"),
  start_on_ground: optBool,
});
const physicsJumpSchema = z.strictObject({
  scene: sceneName,
  target: z.string().trim().min(1).describe("Capa o peg que salta (pivote en pies)"),
  start: z.number().int().min(1),
  height: z.number().positive().describe("Altura del salto en px"),
  air_frames: nullableNumber.describe("Frames en el aire (default gravedad real)"),
  style: z.enum(["realistic", "feature", "cartoon"]).optional().describe("Estilo de agachado/estiramiento/caída"),
});
const lipSyncSchema = z.strictObject({
  scene: sceneName,
  layer: z.string().trim().min(1),
  text: z.string().min(1).describe("Texto a animar en boca (sin audio)"),
  start: z.number().int().min(1),
  part: z.string().trim().min(1).describe("Parte de boca del library part"),
  x: z.number().describe("Centro x px"),
  y: z.number().describe("Centro y px"),
  scale: optNumber,
  chart: optString.describe("anime3 | blair"),
  frames_per_syllable: optPositiveInt,
});
const blinkSchema = z.strictObject({
  scene: sceneName,
  layer: z.string().trim().min(1),
  start: z.number().int().min(1),
  open_drawing: z.number().int().min(1),
  closed_drawing: z.number().int().min(1),
  half_drawing: z.number().int().min(1).nullable().optional(),
  pattern: optString.describe("standard | quick | anime_twos | physiological | sleepy"),
});
const previewFrameSchema = z.strictObject({
  scene: sceneName,
  frame: optPositiveInt,
  max_width: optPositiveInt,
});
const validateSceneSchema = z.strictObject({
  scene: sceneName,
  render_test: optBool.describe("Render de prueba de 1 frame (default true)"),
  cadence: z.enum(["ones", "twos", "threes"]).optional().describe("Cadencia declarada para comprobar contra shotSheet"),
  shotSheet: z.string().max(20000).optional().describe("Texto íntegro del shotSheet (hoja de exposición) del plano; el gate lo difiere contra la escena (SHEET_MISMATCH)"),
});
const renderSchema = z.strictObject({
  scene: sceneName,
  format: z.enum(["mp4", "gif", "png"]).optional().describe("mp4 por defecto"),
  start: z.number().int().min(1).nullable().optional(),
  end: z.number().int().min(1).nullable().optional(),
  shrink: optPositiveInt.describe("2 = mitad de tamaño (borradores rápidos)"),
  targetRelativePath: z.string().trim().min(1).optional().describe("Ruta relativa al workspace (assets/<nodeId>/shot_<ts>.mp4) donde adoptar el archivo renderizado; requerida para conectar la salida"),
  cadence: z.enum(["ones", "twos", "threes"]).describe("Cadencia de exposición declarada del nodo (obligatoria): el gate la verifica contra el xsheet real antes de renderizar"),
  shotSheet: z.string().max(20000).optional().describe("Texto íntegro del shotSheet (hoja de exposición) del plano; el gate lo difiere contra la escena (SHEET_MISMATCH: cadencia, minDrawings por capa, secundaria exigida) antes de invocar tcomposer"),
  characterLayers: z.array(z.string().trim().min(1)).min(1).optional().describe("Nombres de las capas de personaje; si se omiten, el gate usa su heurística estricta (toda capa no BG*/SHADOW*/FX* con dibujos)"),
});
const styleGuideSchema = z.strictObject({ topic: optString.describe("Tema del style guide (null = guía general)") });
const listLooksSchema = z.strictObject({});
const applyLookSchema = z.strictObject({
  scene: sceneName,
  look: z.string().trim().min(1).describe("Look a aplicar (ver opentoonz_list_looks)"),
  layers: z.array(z.string()).nullable().optional(),
  strength: optNumber,
  light_angle: optNumber,
});
const fleshNullable = z.union([z.number(), z.string()]).nullable().optional();
const anatomyReferenceSchema = z.strictObject({
  person: z.string().nullable().optional(),
  age: fleshNullable,
  sex: z.string().nullable().optional(),
  height_px: nullableNumber,
  px_per_m: optNumber,
  region: z.string().nullable().optional(),
  bmi: fleshNullable,
});
const buildCharacterSchema = z.strictObject({
  scene: sceneName,
  name: z.string().trim().min(1).describe("Nombre del personaje (prefijo de sus capas)"),
  person: z.string().nullable().optional(),
  age: fleshNullable,
  sex: z.string().nullable().optional(),
  x: nullableNumber,
  ground_y: nullableNumber,
  px_per_m: optNumber,
  facing: optString,
  hair: optString,
  colors: z.record(z.string(), z.unknown()).nullable().optional(),
  style: z.string().nullable().optional(),
  region: z.string().nullable().optional(),
  bmi: fleshNullable,
  design: optString,
  outfit: optString,
  hat: optString,
  appeal: optNumber,
  skin_tone: z.number().int().nullable().optional(),
  face: z.record(z.string(), z.unknown()).nullable().optional(),
});
const addPegSchema = z.strictObject({
  scene: sceneName,
  peg: z.string().trim().min(1).describe("Nombre del pegbar a crear"),
  parent: optString.describe("Padre del peg (default Table)"),
});
const inkLayerSchema = z.strictObject({
  scene: sceneName,
  layer: z.string().trim().min(1).describe("Capa a entintar/limpiar"),
});
const paintSchema = z.strictObject({
  scene: sceneName,
  layer: z.string().trim().min(1),
  frame: z.number().int().min(1),
  points: z.array(z.array(z.number())).min(3).describe("Polígono [[x,y],...] en px (origen top-left)"),
  color: optString.describe("Color hex del relleno"),
});
const walkCycleSchema = z.strictObject({
  scene: sceneName,
  character: z.string().trim().min(1).describe("Capa/raíz del personaje que camina"),
  start: optPositiveInt,
  end: z.number().int().min(1).nullable().optional(),
  cycles: nullableNumber,
  speed: nullableNumber,
  cadence: nullableNumber.describe("Frames por dibujo del ciclo"),
  travel: optBool,
  on: optPositiveInt,
  bounce: optNumber,
  arm_swing: optNumber,
  lean: optNumber,
  phase: optNumber,
  mood: optString,
});

// ---------- Plugin ----------

const defaultTimeoutMs = 180000;
const renderTimeoutMs = 900000;

function passTool(options: {
  name: string;
  upstream: string;
  label: string;
  description: string;
  promptSnippet: string;
  schema: z.ZodType<any>;
  timeoutMs?: number;
  absolutePathParam?: string;
}): (context: ToolContext, config: OpenToonzConfig) => ToolDefinition {
  return (context, config) => ({
    name: options.name,
    label: options.label,
    description: options.description,
    promptSnippet: options.promptSnippet,
    parameters: z.toJSONSchema(options.schema, { io: "input", target: "draft-07" }),
    async execute(_id, params, signal) {
      const args = stripUndefined(options.schema.parse(params)) as Record<string, unknown>;
      if (options.absolutePathParam) {
        const pathValue = args[options.absolutePathParam];
        if (typeof pathValue === "string") {
          args[options.absolutePathParam] = resolveWorkspaceInputPath(context.cwd, pathValue);
        }
      }
      const result = await callUpstream(config, context.nativeExec, options.upstream, args, {
        timeoutMs: options.timeoutMs ?? defaultTimeoutMs,
        signal,
      });
      return toToolResult(result);
    },
  });
}

const toolFactories = [
  passTool({
    name: "opentoonz_info", upstream: "opentoonz_info",
    label: "OpenToonz: diagnóstico",
    description: "Diagnóstico de la instalación OpenToonz vía opentoonz-mcp: rutas detectadas (home/stuff/work), versión de tcomposer, salud, escenas conocidas y si la GUI está abierta.",
    promptSnippet: "Comprueba rutas y salud de OpenToonz antes de producir.",
    schema: infoSchema,
  }),
  passTool({
    name: "opentoonz_scene_context", upstream: "scene_context",
    label: "OpenToonz: contexto de escena",
    description: "Estado completo de una escena desde disco: ajustes, capas, timing, keyframes, cambios externos (GUI), notas, journal reciente y warnings. Llámala primero al retomar una escena.",
    promptSnippet: "Lee el estado completo de una escena.",
    schema: sceneContextSchema,
  }),
  passTool({
    name: "opentoonz_create_scene", upstream: "create_scene",
    label: "OpenToonz: crear escena",
    description: "Crea una escena OpenToonz nueva (24 fps por defecto) en el proyecto sandbox del MCP.",
    promptSnippet: "Crea una escena 2D nueva.",
    schema: createSceneSchema,
  }),
  passTool({
    name: "opentoonz_list_scenes", upstream: "list_scenes",
    label: "OpenToonz: listar escenas",
    description: "Lista las escenas conocidas por el MCP.",
    promptSnippet: "Lista las escenas existentes.",
    schema: listScenesSchema,
  }),
  passTool({
    name: "opentoonz_set_scene_settings", upstream: "set_scene_settings",
    label: "OpenToonz: ajustes de escena",
    description: "Ajusta frames, fps, color de fondo o estilo de una escena existente.",
    promptSnippet: "Ajusta los parámetros de una escena.",
    schema: setSceneSettingsSchema,
  }),
  passTool({
    name: "opentoonz_add_layer", upstream: "add_layer",
    label: "OpenToonz: añadir capa",
    description: "Añade una columna con su propio nivel de dibujo (vector, ink, raster o traced). Las capas posteriores se dibujan encima; orden BG → MG → CHAR → FG.",
    promptSnippet: "Añade una capa/nivel de dibujo a la escena.",
    schema: addLayerSchema,
  }),
  passTool({
    name: "opentoonz_set_parent", upstream: "set_parent",
    label: "OpenToonz: re-parentar",
    description: "Re-parenta una capa o peg a Table, a un peg o a otra capa.",
    promptSnippet: "Cambia el padre en la jerarquía de capas/pegs.",
    schema: setParentSchema,
  }),
  passTool({
    name: "opentoonz_set_pivot", upstream: "set_pivot",
    label: "OpenToonz: fijar pivote",
    description: "Fija el pivote de rotación/escala de una capa o peg sin moverla (Stage Schematic): x/y en px o x='auto' desde el bbox; anchor 'bottom' (pies, para squash/stretch sobre el suelo) | 'center' | 'top'. Hacerlo antes de keyframes de escala/rotación.",
    promptSnippet: "Fija el pivote (pies) de una capa/peg.",
    schema: setPivotSchema,
  }),
  passTool({
    name: "opentoonz_draw", upstream: "draw",
    label: "OpenToonz: dibujar",
    description: "Dibuja formas vectoriales (px, origen top-left) en un frame de una capa: circle, ellipse, rect y demás formas del MCP, pintadas en orden.",
    promptSnippet: "Dibuja formas vectoriales en un frame.",
    schema: drawSchema,
  }),
  passTool({
    name: "opentoonz_import_image", upstream: "import_image",
    label: "OpenToonz: importar imagen",
    description: "Importa una imagen (referencia, escaneo, pintura) a una capa raster o trazada como vector.",
    promptSnippet: "Trae una imagen de referencia a una capa.",
    schema: importImageSchema,
    absolutePathParam: "path",
  }),
  passTool({
    name: "opentoonz_import_svg", upstream: "import_svg",
    label: "OpenToonz: importar SVG",
    description: "Importa un SVG como formas vectoriales editables sobre un dibujo.",
    promptSnippet: "Importa un SVG como vectores editables.",
    schema: importSvgSchema,
    absolutePathParam: "path",
  }),
  passTool({
    name: "opentoonz_set_exposure", upstream: "set_exposure",
    label: "OpenToonz: exposición xsheet",
    description: "Timing en el xsheet de una capa (manual): celdas por frame o run-length '1x6 2x6 0x2'. On 2s = cada dibujo dura 2 frames; on 1s/3s análogo.",
    promptSnippet: "Fija el timing (ones/twos/threes) en el xsheet.",
    schema: setExposureSchema,
  }),
  passTool({
    name: "opentoonz_set_keyframe", upstream: "set_keyframe",
    label: "OpenToonz: keyframe",
    description: "Keyframe real de OpenToonz para una capa, peg o la cámara (editable en el Function Editor): posición, rotación y escala.",
    promptSnippet: "Inserta un keyframe de transformación.",
    schema: setKeyframeSchema,
  }),
  passTool({
    name: "opentoonz_camera_move", upstream: "camera_move",
    label: "OpenToonz: movimiento de cámara",
    description: "Cámara (satsuei): pan (con parallax por capa), truck (zoom exponencial), shake (impacto decaído) y trauma (temblor Perlin orgánico x/y/rot).",
    promptSnippet: "Anima la cámara (pan/truck/shake/trauma).",
    schema: cameraMoveSchema,
  }),
  passTool({
    name: "opentoonz_camera_follow", upstream: "camera_follow",
    label: "OpenToonz: seguimiento de cámara",
    description: "Sigue automáticamente una capa o peg con suavizado SmoothDamp (eje x, y o xy) con retardo cinematográfico natural.",
    promptSnippet: "Sigue un personaje/peg con cámara suavizada.",
    schema: cameraFollowSchema,
  }),
  passTool({
    name: "opentoonz_follow_through", upstream: "follow_through",
    label: "OpenToonz: acción secundaria (resorte)",
    description: "Genera acción secundaria/follow-through amortiguada por resorte (pelo, falda, llaves, capa) a partir del movimiento del peg conductor.",
    promptSnippet: "Genera acción secundaria física (pelo/falda/props).",
    schema: followThroughSchema,
  }),
  passTool({
    name: "opentoonz_animate_action", upstream: "animate_action",
    label: "OpenToonz: animar acción",
    description: "Anima un movimiento de capa, peg o cámara con anticipación, easing, overshoot y asentamiento (settle) integrados.",
    promptSnippet: "Anima un movimiento con anticipación y overshoot.",
    schema: animateActionSchema,
  }),
  passTool({
    name: "opentoonz_contact_sheet", upstream: "contact_sheet",
    label: "OpenToonz: hoja de contacto",
    description: "Renderiza varios frames de la escena en una sola cuadrícula etiquetada para revisar movimiento, contacto y continuidad antes del render final.",
    promptSnippet: "Genera una hoja de contacto multi-frame para QA.",
    schema: contactSheetSchema,
    timeoutMs: renderTimeoutMs,
  }),
  passTool({
    name: "opentoonz_set_layer", upstream: "set_layer",
    label: "OpenToonz: propiedades de capa",
    description: "Ajusta visibilidad, opacidad (0–1, renderizable para atmósferas/parpadeos), boil, estilo o modo de timing de una capa.",
    promptSnippet: "Ajusta visibilidad, opacidad o boil de una capa.",
    schema: setLayerSchema,
  }),
  passTool({
    name: "opentoonz_clear_keyframes", upstream: "clear_keyframes",
    label: "OpenToonz: limpiar keyframes",
    description: "Elimina keyframes de una capa, peg o cámara (todos o de un parámetro y rango concreto) sin recrear la escena.",
    promptSnippet: "Limpia keyframes para iterar timing.",
    schema: clearKeyframesSchema,
  }),
  passTool({
    name: "opentoonz_remove_look", upstream: "remove_look",
    label: "OpenToonz: quitar look",
    description: "Elimina la cadena de FX añadida por opentoonz_apply_look sin tocar otros nodos manuales de la escena.",
    promptSnippet: "Retira el look aplicado a la escena.",
    schema: removeLookSchema,
  }),
  passTool({
    name: "opentoonz_physics_bounce", upstream: "physics_bounce",
    label: "OpenToonz: rebote físico",
    description: "Genera parábolas de rebote con gravedad, restitución por material y squash/stretch para objetos o props.",
    promptSnippet: "Anima un rebote físico con gravedad y squash.",
    schema: physicsBounceSchema,
  }),
  passTool({
    name: "opentoonz_physics_jump", upstream: "physics_jump",
    label: "OpenToonz: salto físico",
    description: "Anima un salto completo (agachado de anticipación, despegue, parábola, squash de aterrizaje y recuperación).",
    promptSnippet: "Anima un salto físico con anticipación y caída.",
    schema: physicsJumpSchema,
  }),
  passTool({
    name: "opentoonz_lip_sync", upstream: "lip_sync",
    label: "OpenToonz: lip sync",
    description: "Anima una boca desde texto (sin audio) con las variantes de un library part (charts anime3/blair).",
    promptSnippet: "Genera lip sync desde el texto del diálogo.",
    schema: lipSyncSchema,
  }),
  passTool({
    name: "opentoonz_blink", upstream: "blink",
    label: "OpenToonz: parpadeo",
    description: "Inserta un parpadeo en el xsheet de una capa (patrones standard/quick/anime_twos/physiological/sleepy).",
    promptSnippet: "Añade un parpadeo natural.",
    schema: blinkSchema,
  }),
  passTool({
    name: "opentoonz_preview_frame", upstream: "preview_frame",
    label: "OpenToonz: preview de frame",
    description: "Renderiza un frame por tcomposer y devuelve la imagen para revisarla visualmente antes del render completo.",
    promptSnippet: "Revisa un frame renderizado antes de renderizar todo.",
    schema: previewFrameSchema,
    timeoutMs: renderTimeoutMs,
  }),
  passTool({
    name: "opentoonz_style_guide", upstream: "style_guide",
    label: "OpenToonz: guía de estilo",
    description: "Guía de estilo del MCP por tema (dibujo, color, timing anime): consúltala antes de construir personajes.",
    promptSnippet: "Consulta la guía de estilo anime del MCP.",
    schema: styleGuideSchema,
  }),
  passTool({
    name: "opentoonz_list_looks", upstream: "list_looks",
    label: "OpenToonz: listar looks",
    description: "Lista los looks guardados que se pueden aplicar a una escena.",
    promptSnippet: "Lista looks disponibles.",
    schema: listLooksSchema,
  }),
  passTool({
    name: "opentoonz_apply_look", upstream: "apply_look",
    label: "OpenToonz: aplicar look",
    description: "Aplica un look (luz/color global) a la escena o a capas concretas. Contar como integración en el gate pre-render requiere esta llamada o una capa SHADOW/FX.",
    promptSnippet: "Unifica luz y color con un look.",
    schema: applyLookSchema,
  }),
  passTool({
    name: "opentoonz_anatomy_reference", upstream: "anatomy_reference",
    label: "OpenToonz: referencia anatómica",
    description: "Proporciones anatómicas (estatura, cabezas, segmentos) para una edad/sexo/región dados: úsala para escalar personajes con criterio antes de importarlos.",
    promptSnippet: "Consulta proporciones anatómicas reales.",
    schema: anatomyReferenceSchema,
  }),
  passTool({
    name: "opentoonz_build_character", upstream: "build_character",
    label: "OpenToonz: construir personaje (blocking)",
    description: "Construye un puppet articulado por partes (brazos/piernas/torso) con proporciones anatómicas. OJO: es material de blocking/layout — el gate pre-render NO lo acepta como fuente legítima de personaje final; para el plano definitivo importa poses (import_image/svg).",
    promptSnippet: "Monta un puppet articulado para blocking.",
    schema: buildCharacterSchema,
    timeoutMs: renderTimeoutMs,
  }),
  passTool({
    name: "opentoonz_add_peg", upstream: "add_peg",
    label: "OpenToonz: añadir peg",
    description: "Crea un pegbar (nodo de transformación invisible del Stage Schematic) para agrupar capas que se mueven juntas, p. ej. CHAR con su SHADOW_GROUND.",
    promptSnippet: "Crea un peg para jerarquías del stage.",
    schema: addPegSchema,
  }),
  passTool({
    name: "opentoonz_ink_layer", upstream: "ink_layer",
    label: "OpenToonz: entintar capa",
    description: "Pase de limpieza/entintado sobre una capa (línea lista para pintar en el pipeline ink→paint→sombra).",
    promptSnippet: "Entinta/limpia una capa de dibujo.",
    schema: inkLayerSchema,
  }),
  passTool({
    name: "opentoonz_paint", upstream: "paint",
    label: "OpenToonz: pintar forma",
    description: "Pinta un polígono de color plano sobre un frame (cel básico). Ojo: paint a secas NO cuenta como integración de luz/sombra ante el gate.",
    promptSnippet: "Aplica color plano (cel) a una forma.",
    schema: paintSchema,
  }),
  passTool({
    name: "opentoonz_walk_cycle", upstream: "walk_cycle",
    label: "OpenToonz: ciclo de caminata",
    description: "Genera un ciclo de caminata sobre el rig de build_character. OJO: solo es válido para blocking de ese puppet; NO es fuente legítima de personaje final y usarlo no resuelve CARDBOARD_SLIDING ante el gate (las capas finales deben ser poses importadas con import_image/svg).",
    promptSnippet: "Anima una caminata con poses reales.",
    schema: walkCycleSchema,
    timeoutMs: renderTimeoutMs,
  }),
];

const plugin: ToolPlugin = {
  validateConfig: config => normalizeConfig(config),
  createTools(context) {
    const config = normalizeConfig(context.config);
    const tools = toolFactories.map(factory => factory(context, config));
    tools.push({
      name: "opentoonz_render",
      label: "OpenToonz: renderizar",
      description: "Renderiza una escena con tcomposer (mp4/gif/png) tras pasar el gate pre-render bloqueante (personajes primitivos, dead holds, cardboard sliding, cadencia, capas base y, si pasas shotSheet, SHEET_MISMATCH contra la hoja de exposición). cadence es obligatorio. Con targetRelativePath adopta el archivo copiado al workspace como { url, mimeType, scene, sourcePath }.",
      promptSnippet: "Renderiza la escena a MP4 y adóptala en el workspace.",
      parameters: z.toJSONSchema(renderSchema, { io: "input", target: "draft-07" }),
      async execute(_id, params, signal) {
        const args = renderSchema.parse(params);
        const { targetRelativePath, cadence, shotSheet, characterLayers, ...upstreamArgs } = args;
        const violations = await evaluateRenderGate({
          otmcpWork: config.otmcpWork,
          scene: args.scene,
          cadence,
          characterLayers,
          shotSheet,
        });
        if (violations.length) throw renderBlockedError(violations);
        const result = await callUpstream(config, context.nativeExec, "render", stripUndefined(upstreamArgs), {
          timeoutMs: renderTimeoutMs,
          signal,
        });
        if (!targetRelativePath) return toToolResult(result);
        const format = args.format ?? "mp4";
        const adopted = await adoptRender(context, result, args.scene, format, targetRelativePath);
        return {
          content: [{ type: "text", text: `Render de ${adopted.scene} adoptado en el workspace: ${adopted.url} (${adopted.mimeType}, origen ${adopted.sourcePath})` }],
          details: adopted,
        };
      },
    });
    tools.push({
      name: "opentoonz_validate_scene",
      label: "OpenToonz: validar escena",
      description: "Doble chequeo de una escena: estructura, archivos, timing, reglas de estudio y render de prueba de 1 frame, más el diagnóstico del gate pre-render (los mismos códigos que bloquearán opentoonz_render).",
      promptSnippet: "Valida la escena antes de renderizar.",
      parameters: z.toJSONSchema(validateSceneSchema, { io: "input", target: "draft-07" }),
      async execute(_id, params, signal) {
        const args = validateSceneSchema.parse(params);
        const { shotSheet, cadence, ...upstreamArgs } = args;
        const result = await callUpstream(config, context.nativeExec, "validate_scene", stripUndefined(upstreamArgs), {
          timeoutMs: renderTimeoutMs,
          signal,
        });
        const violations = await evaluateRenderGate({ otmcpWork: config.otmcpWork, scene: args.scene, cadence, shotSheet });
        const base = toToolResult(result);
        const details = (base.details && typeof base.details === "object" ? base.details : {}) as Record<string, unknown>;
        const content = [...base.content];
        if (violations.length) {
          content.push({
            type: "text",
            text: `Gate de producción (bloqueante en opentoonz_render):\n${violations.map(v => `- ${v.code}${v.layer ? ` [${v.layer}]` : ""}: ${v.detail} → ${v.remedy}`).join("\n")}`,
          });
        }
        return { content, details: { ...details, gateViolations: violations } };
      },
    });
    return tools;
  },
};

export default plugin;
