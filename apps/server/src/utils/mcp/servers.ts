import { createHash, randomUUID } from "node:crypto";
import { basename, isAbsolute } from "node:path";
import { DEFAULT_MAX_BYTES, formatSize, type ToolDefinition } from "@earendil-works/pi-coding-agent";
import { connectMcpServer, getMcpError, isMcpUnauthorized, mcpServerSchema } from "@toonflow/mcp/client";
import type { McpServerConfig, SavedMcpServer } from "@toonflow/mcp/client";
import conf from "@/utils/conf";
import { getRuntimePlatform } from "@/lib/platform";
import { removeMcpBundle } from "@/utils/mcp/dxt";
import { beginMcpOAuthSession, cancelMcpOAuthSession, createMcpOAuthProvider, hasMcpOAuthSession, revokeMcpOAuthTokens } from "@/utils/mcp/oauthProvider";
import { deleteMcpOAuthEntry, getMcpOAuthEntry, peekMcpOAuthEntry } from "@/utils/mcp/oauthStore";
import { t, translateMessage } from "@/lib/i18n";

export { mcpServerSchema };

type Connection = Awaited<ReturnType<typeof connectMcpServer>>;
type McpAuthStatus = "required" | "pending" | "connected" | "expired" | "revoked" | "scopeRequired";
type ServerState = { status: "connected" | "error"; toolCount?: number; loadError?: string; authStatus?: McpAuthStatus; grantedScopes?: string };

function isOAuthServer(server: McpServerConfig): boolean {
  return server.transport !== "stdio" && !!server.auth;
}

export function effectiveExposure(server: McpServerConfig): "off" | "readOnly" | "all" {
  if (server.transport === "stdio") return "all";
  // ACT (MCP-UX-1 §A, supersedes MCP-AUTH-1 §4 default): when the owner
  // explicitly saves/enables and authenticates a remote connector, its
  // tools are auto-discovered and available. An explicit exposure="off"
  // (or "readOnly") saved by the owner is preserved as an advanced
  // restriction; only the *default* changed. Unauthenticated connectors
  // still cannot connect, so the default alone grants nothing.
  return server.exposure ?? "all";
}

interface McpToolAnnotationsLike { readOnlyHint?: boolean; destructiveHint?: boolean; openWorldHint?: boolean }

// ACT (MCP-AUTH-1b §A, preserved): clasificación de tier. Las anotaciones
// remotas NO son prueba de inocuidad: solo separan «declarado solo lectura»
// de «consecuente o no clasificable» (y marcan lo destructivo declarado).
export function isConsequentialTool(annotations?: McpToolAnnotationsLike): boolean {
  return annotations?.readOnlyHint !== true || annotations?.destructiveHint === true || annotations?.openWorldHint === true;
}

// ACT (MCP-UX-1 §A/E): la segunda autorización ya no se preconfigura
// herramienta a herramienta por defecto. Reglas:
//  - destructivo declarado: SIEMPRE exige lista explícita
//    operationAuthorizedTools (restricción avanzada del propietario).
//  - lista de operación explícita no vacía: se respeta como restricción
//    avanzada (solo lo listado puede ejecutar operaciones consecuentes).
//  - resto de consecuentes no destructivos: disponibles tras habilitar+
//    autenticar el conector; su confirmación es contextual (en la
//    conversación, vía la descripción de la herramienta) y lo facturable
//    reconocido pasa por su pipeline con estimación y presupuesto.
//  - solo lectura declarado: directo.
export function operationAllowed(server: McpServerConfig, name: string, annotations?: McpToolAnnotationsLike): boolean {
  if (!isOAuthServer(server)) return true;
  if (annotations?.destructiveHint === true) {
    return server.transport !== "stdio" && !!server.operationAuthorizedTools?.includes(name);
  }
  if (!isConsequentialTool(annotations)) return true;
  if (server.transport !== "stdio" && server.operationAuthorizedTools?.length) {
    return server.operationAuthorizedTools.includes(name);
  }
  return true;
}

export function toolAllowed(server: McpServerConfig, name: string, readOnlyHint?: boolean): boolean {
  const exposure = effectiveExposure(server);
  if (exposure === "off") return false;
  if (exposure === "readOnly" && readOnlyHint !== true) return false;
  // ACT (MCP-UX-1 §A/D): en remotos autenticados las herramientas se
  // descubren y permiten automáticamente al habilitar el conector. Una
  // allowlist explícita NO vacía guardada por el propietario sigue siendo
  // una restricción avanzada válida y se respeta; ausente/vacía = auto.
  // Los conectores legados sin OAuth conservan su comportamiento previo.
  if (server.transport !== "stdio" && server.auth) {
    if (!server.authorizedTools?.length) return true;
    return server.authorizedTools.includes(name);
  }
  if (server.transport !== "stdio" && server.authorizedTools && !server.authorizedTools.includes(name)) return false;
  return true;
}

function authStatusFor(server: SavedMcpServer, state?: ServerState): McpAuthStatus | undefined {
  if (!isOAuthServer(server)) return undefined;
  if (hasMcpOAuthSession(server.id)) return "pending";
  if (state?.authStatus) return state.authStatus;
  const entry = peekMcpOAuthEntry(server.id);
  if (entry?.tokens) return "connected";
  return entry ? "expired" : "required";
}

function markAuthError(server: McpServerConfig, error: unknown) {
  if (!isOAuthServer(server) || !("id" in server) || !server.id) return;
  const parts: string[] = [];
  let cursor: unknown = error;
  for (let depth = 0; depth < 5 && cursor; depth++) {
    if (cursor instanceof Error) { parts.push(cursor.name, cursor.message); cursor = (cursor as { cause?: unknown }).cause; }
    else { parts.push(String(cursor)); break; }
  }
  const message = parts.join(" ");
  const insufficientScope = message.includes("InsufficientScopeError") || /insufficient[ _]scope/i.test(message);
  if (insufficientScope) {
    serverStates.set(server.id, { ...serverStates.get(server.id), status: "error", authStatus: "scopeRequired" });
    return;
  }
  if (message.includes("invalid_grant")) {
    serverStates.set(server.id, { ...serverStates.get(server.id), status: "error", authStatus: "expired" });
    return;
  }
  if (isMcpUnauthorized(error) || /\b401\b/.test(message)) {
    if (serverStates.get(server.id)?.authStatus === "scopeRequired") return;
    const hadTokens = !!peekMcpOAuthEntry(server.id)?.tokens;
    serverStates.set(server.id, { ...serverStates.get(server.id), status: "error", authStatus: hadTokens ? "expired" : "required" });
  }
}

function connectWithAuth(server: McpServerConfig) {
  if (!isOAuthServer(server) || !("id" in server) || !server.id) return connectMcpServer(server);
  const saved = server as SavedMcpServer;
  return connectMcpServer(server, createMcpOAuthProvider(saved, () => {
    if (serverStates.get(saved.id)?.authStatus !== "scopeRequired") {
      serverStates.set(saved.id, { ...serverStates.get(saved.id), status: "error", authStatus: "required" });
    }
  }));
}
const connections = new Map<string, { revision: string; pending: Promise<Connection> }>();
const serverStates = new Map<string, ServerState>();

/** ACT (MCP-AUTH-1b §C): tras un reinicio la caché del almacén está fría; el
 * listado espera la carga para que el estado persistido sea exacto. */
export async function primeMcpOAuthStore(): Promise<void> {
  await Promise.all(conf.get("mcpServers", []).filter(isOAuthServer).map(server => getMcpOAuthEntry(server.id).catch(() => undefined)));
}

export function listMcpServers() {
  return conf.get("mcpServers", []).map(server => {
    const state = server.enabled ? serverStates.get(server.id) : undefined;
    const authStatus = server.enabled ? authStatusFor(server, state) : undefined;
    const grantedScopes = state?.grantedScopes ?? peekMcpOAuthEntry(server.id)?.grantedScopes;
    return {
      ...server, status: server.enabled ? "idle" : "disabled", ...state,
      ...(authStatus ? { authStatus } : {}),
      ...(isOAuthServer(server) && grantedScopes ? { grantedScopes } : {}),
      ...(state?.loadError ? { loadError: translateMessage(state.loadError) } : {}),
    };
  });
}

function validateServer(input: McpServerConfig) {
  const server = mcpServerSchema.parse(input);
  if (server.transport === "stdio") {
    if (getRuntimePlatform().mobile) throw Object.assign(new Error("当前移动端不支持启动本地 MCP，请添加远程 MCP"), { status: 400 });
    if (server.cwd && !isAbsolute(server.cwd)) throw Object.assign(new Error("MCP 工作目录必须是绝对路径"), { status: 400 });
  }
  return server;
}

async function closeServer(id: string) {
  const entry = connections.get(id);
  connections.delete(id);
  serverStates.delete(id);
  if (entry) await (await entry.pending.catch(() => undefined))?.close().catch(() => { });
}

export async function closeMcpServers() {
  await Promise.all([...connections.keys()].map(closeServer));
}

export async function saveMcpServer(input: McpServerConfig) {
  const parsed = validateServer(input);
  const servers = conf.get("mcpServers", []);
  const index = parsed.id ? servers.findIndex(server => server.id === parsed.id) : -1;
  if (parsed.id && index < 0) throw Object.assign(new Error("MCP 配置不存在，请刷新后重试"), { status: 404 });
  if (index < 0 && servers.length >= 128) throw Object.assign(new Error("最多添加 128 个 MCP 服务"), { status: 400 });
  const server: SavedMcpServer = { ...parsed, id: parsed.id ?? randomUUID() };
  // ACT (MCP-UX-1 §C): for a recognized ElevenLabs connector with no
  // configured scopes, propose the known minimum scope automatically at
  // save time. The owner can override it in advanced settings; tool names
  // are never scopes and no step-up is ever automatic.
  if (isElevenLabsMcpServer(server) && server.transport !== "stdio" && server.auth && !server.auth.scopes?.length) {
    (server as Extract<SavedMcpServer, { transport: "http" | "sse" }>).auth = { ...(server as Extract<SavedMcpServer, { transport: "http" | "sse" }>).auth!, scopes: ["text_to_speech"] };
  }
  const previous = index >= 0 ? servers[index] : undefined;
  if (index < 0) servers.push(server);
  else servers[index] = server;
  conf.set("mcpServers", servers);
  await closeServer(server.id);
  // ACT: cambiar la URL o el CIMD (binding) invalida las credenciales ligadas;
  // quitar OAuth también las retira. Cambiar solo scopes/exposición no.
  const bindingOf = (item: McpServerConfig) => item.transport === "stdio" ? item.transport : `${item.transport}\0${item.url}\0${item.auth?.clientMetadataUrl ?? ""}\0${item.auth ? "oauth" : "none"}`;
  if (previous && bindingOf(previous) !== bindingOf(server)) {
    cancelMcpOAuthSession(server.id);
    // ACT (MCP-AUTH-1b §B): el fallo de borrado tras un cambio de identidad NO
    // se silencia: la configuración nueva quedó guardada pero las credenciales
    // viejas siguen presentes y el llamador debe saberlo para reintentar.
    try {
      await deleteMcpOAuthEntry(server.id);
    } catch (cause) {
      throw Object.assign(new Error(t`凭据删除失败：${cause instanceof Error ? getMcpError(cause, server) : String(cause)}（新配置已保存，旧凭据仍在，请重试保存）`), { status: 500 });
    }
  }
  return server;
}

export function saveImportedMcpServers(inputs: McpServerConfig[], bundleId?: string) {
  // ACT (MCP-UX-1 §A/F): una importación explícita del propietario se
  // comporta como un alta manual: descubrimiento automático al habilitar y
  // autenticar. Solo se eliminan los ids (nunca se heredan credenciales:
  // el almacén sellado es por id nuevo y exige login propio). Las
  // restricciones explícitas presentes en el origen se conservan tal cual.
  const imported = inputs.map(input => {
    const validated = validateServer({ ...input, id: undefined });
    return { ...validated, id: randomUUID() };
  });
  const servers = conf.get("mcpServers", []);
  if (!imported.length || imported.length + servers.length > 128) {
    throw Object.assign(new Error("请导入至少一个 MCP 服务，服务总数不能超过 128 个"), { status: 400 });
  }
  // ACT: 整批校验后一次存盘，任一配置无效时不留下部分导入结果。
  conf.set({
    mcpServers: [...servers, ...imported],
    ...(bundleId ? { mcpBundles: { ...conf.get("mcpBundles", {}), [imported[0]!.id]: bundleId } } : {}),
  });
  return imported;
}

export function importMcpServers(source: string) {
  const invalid = (message: string): never => { throw Object.assign(new Error(message), { status: 400 }); };
  const isRecord = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
  let parsed: unknown;
  try { parsed = JSON.parse(source); }
  catch { return invalid("请输入有效的 MCP JSON 配置"); }
  let entries: [string | undefined, unknown][];
  if (isRecord(parsed) && Object.hasOwn(parsed, "mcpServers")) {
    if (!isRecord(parsed.mcpServers)) return invalid("mcpServers 必须是以服务名称为键的 JSON 对象");
    entries = Object.entries(parsed.mcpServers);
  } else if (Array.isArray(parsed)) {
    entries = parsed.map(value => [undefined, value]);
  } else if (isRecord(parsed)) {
    entries = [[undefined, parsed]];
  } else return invalid("请提供 mcpServers 对象或带名称的 MCP 配置");
  if (!entries.length || entries.length > 128) return invalid("一次可导入 1 至 128 个 MCP 服务");
  const fields = new Set(["id", "name", "type", "transport", "enabled", "disabled", "command", "args", "env", "cwd", "url", "headers", "auth", "exposure", "authorizedTools", "operationAuthorizedTools"]);
  const servers = entries.map(([key, value], index) => {
    const label = t`第 ${index + 1} 个 MCP 配置`;
    if (!isRecord(value)) return invalid(t`${label}必须是 JSON 对象`);
    if (Object.keys(value).some(field => !fields.has(field))) return invalid(t`${label}包含不支持的字段，请保留名称、连接方式和连接参数`);
    const normalizeTransport = (transport: unknown) => transport === "streamable-http" ? "http" : transport;
    if (value.type !== undefined && value.transport !== undefined && normalizeTransport(value.type) !== normalizeTransport(value.transport)) {
      return invalid(t`${label}的 type 与 transport 不一致`);
    }
    if (value.disabled !== undefined && typeof value.disabled !== "boolean") return invalid(t`${label}的 disabled 必须是布尔值`);
    if (value.enabled !== undefined && value.disabled !== undefined && value.enabled === value.disabled) return invalid(t`${label}的 enabled 与 disabled 冲突`);
    const { id: _id, type: _type, disabled, ...config } = value;
    const result = mcpServerSchema.safeParse({
      ...config,
      name: key ?? value.name,
      transport: normalizeTransport(value.transport !== undefined ? value.transport : value.type !== undefined ? value.type : value.url !== undefined ? "http" : "stdio"),
      enabled: value.enabled !== undefined ? value.enabled : disabled === undefined ? true : !disabled,
    });
    if (!result.success) {
      const field = result.error.issues[0]?.path.join(".") || translateMessage("配置");
      return invalid(t`${label}的 ${field} 格式无效，请检查必填项和字段类型`);
    }
    return result.data;
  });
  return saveImportedMcpServers(servers);
}

export async function setMcpServerEnabled(id: string, enabled: boolean) {
  const server = conf.get("mcpServers", []).find(item => item.id === id);
  if (!server) throw Object.assign(new Error("MCP 配置不存在，请刷新后重试"), { status: 404 });
  return saveMcpServer({ ...server, enabled });
}

export async function removeMcpServer(id: string) {
  const servers = conf.get("mcpServers", []);
  if (!servers.some(server => server.id === id)) throw Object.assign(new Error("MCP 配置不存在，请刷新后重试"), { status: 404 });
  // ACT: 包文件删除失败时保留已停用的配置，用户可重试，Agent 不会重新启动正在删除的服务。
  conf.set("mcpServers", servers.map(server => server.id === id ? { ...server, enabled: false } : server));
  await closeServer(id);
  cancelMcpOAuthSession(id);
  try {
    await deleteMcpOAuthEntry(id);
  } catch (cause) {
    throw Object.assign(new Error(t`凭据删除失败：${cause instanceof Error ? cause.message : String(cause)}（MCP 配置仍在但已禁用，请重试删除）`), { status: 500 });
  }
  await removeMcpBundle(id);
  conf.set("mcpServers", conf.get("mcpServers", []).filter(server => server.id !== id));
}

async function readTools(connection: Connection) {
  if (!connection.client.getServerCapabilities()?.tools) return [];
  return (await connection.client.listTools(undefined, { timeout: 15_000, signal: AbortSignal.timeout(15_000), cacheMode: "refresh" })).tools;
}

export async function testMcpServer(input: McpServerConfig) {
  const server = validateServer(input);
  let connection: Connection | undefined;
  try {
    connection = await connectWithAuth(server);
    const tools = await readTools(connection);
    return {
      serverName: connection.client.getServerVersion()?.name,
      tools: tools.map(tool => ({ name: tool.name, description: tool.description ?? "" })),
    };
  } catch (error) {
    markAuthError(server, error);
    if (isOAuthServer(server) && (isMcpUnauthorized(error) || /\b401\b/.test(error instanceof Error ? error.message : String(error)))) {
      throw Object.assign(new Error(t`该 MCP 需要 OAuth 登录：请先保存配置并在服务器卡片上点击登录（浏览器授权），然后再测试连接`), { status: 400 });
    }
    throw Object.assign(new Error(getMcpError(error, server)), { status: 400 });
  } finally {
    await connection?.close();
  }
}

function findSavedServer(id: string): SavedMcpServer {
  const server = conf.get("mcpServers", []).find(item => item.id === id);
  if (!server) throw Object.assign(new Error("MCP 配置不存在，请刷新后重试"), { status: 404 });
  return server;
}

export async function startMcpOAuthLogin(id: string) {
  const server = findSavedServer(id);
  if (!isOAuthServer(server)) throw Object.assign(new Error(t`该 MCP 未配置 OAuth 登录`), { status: 400 });
  const previous = serverStates.get(id);
  serverStates.set(id, { ...previous, status: previous?.status ?? "error", authStatus: "pending" });
  const handle = beginMcpOAuthSession(server);
  handle.completion.then(async () => {
    await closeServer(id);
    const entry = await getMcpOAuthEntry(id).catch(() => undefined);
    serverStates.set(id, { status: "error", authStatus: "connected", grantedScopes: entry?.grantedScopes });
  }).catch(error => {
    const current = serverStates.get(id);
    if (current?.authStatus !== "pending") return;
    const message = error instanceof Error ? error.message : String(error);
    const insufficientScope = /insufficient[ _]scope/i.test(message);
    serverStates.set(id, {
      ...current, status: "error",
      authStatus: insufficientScope ? "scopeRequired" : "required",
      loadError: getMcpError(error, server),
    });
  });
  let authorizationUrl: string | null;
  try {
    authorizationUrl = await handle.ready;
  } catch (error) {
    throw Object.assign(new Error(getMcpError(error, server)), { status: 400 });
  }
  return {
    authorizationUrl, expiresAt: handle.expiresAt,
    scopesSupported: handle.scopesSupported,
    requestedScopes: handle.requestedScopes ?? null,
  };
}

export function cancelMcpOAuthLogin(id: string) {
  findSavedServer(id);
  cancelMcpOAuthSession(id);
  const current = serverStates.get(id);
  serverStates.set(id, { ...current, status: current?.status ?? "error", authStatus: "required" });
}

export async function disconnectMcpOAuth(id: string) {
  const server = findSavedServer(id);
  cancelMcpOAuthSession(id);
  // ACT (MCP-AUTH-1a §F): revocación remota y borrado local son resultados
  // distintos. Si la revocación remota falla se reporta, pero el borrado local
  // siempre se intenta y su fallo NO se silencia.
  const revokedRemotely = isOAuthServer(server) ? await revokeMcpOAuthTokens(server).catch(() => false) : false;
  try {
    await deleteMcpOAuthEntry(id);
  } catch (cause) {
    throw Object.assign(new Error(t`本地凭据删除失败：${cause instanceof Error ? getMcpError(cause, server) : String(cause)}`), { status: 500 });
  }
  await closeServer(id);
  serverStates.set(id, { status: "error", authStatus: "revoked" });
  return { revokedRemotely, localDeleted: true };
}

async function getConnection(server: SavedMcpServer) {
  const revision = JSON.stringify(server);
  const current = conf.get("mcpServers", []).find(item => item.id === server.id);
  if (!current?.enabled || JSON.stringify(current) !== revision) throw new Error("MCP 配置已修改，请重新连接");
  const existing = connections.get(server.id);
  if (existing?.revision === revision) return existing.pending;
  const entry = {
    revision,
    pending: Promise.resolve().then(async () => {
      if (existing) await (await existing.pending.catch(() => undefined))?.close().catch(() => { });
      if (connections.get(server.id) !== entry) throw new Error("MCP 配置已修改，请重新连接");
      return connectWithAuth(server);
    }).then(async connection => {
      if (connections.get(server.id) !== entry) {
        await connection.close();
        throw new Error("MCP 配置已修改，请重新连接");
      }
      connection.client.onclose = () => {
        if (connections.get(server.id) !== entry) return;
        connections.delete(server.id);
        serverStates.set(server.id, { ...serverStates.get(server.id), status: "error", loadError: "MCP 连接已断开，下次使用时重新连接" });
      };
      return connection;
    }).catch(error => {
      if (connections.get(server.id) === entry) connections.delete(server.id);
      throw error;
    }),
  };
  connections.set(server.id, entry);
  return entry.pending;
}

function toolName(id: string, name: string) {
  return `mcp_${name.replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 32)}_${createHash("sha256").update(`${id}\0${name}`).digest("hex").slice(0, 16)}`;
}

type ResultContent = { type: "text"; text: string } | { type: "image"; data: string; mimeType: string };

// ACT: MCP 结果大小不受控，文本总量沿用 read 的 50KB 上限并保留头部；截断处不保证 JSON 结构完整，需要更多内容时由模型缩小查询或分页。
function limitResultText(parts: ResultContent[]) {
  let remaining = DEFAULT_MAX_BYTES;
  let omitted = 0;
  const content = parts.flatMap((part): ResultContent[] => {
    if (part.type !== "text") return [part];
    const size = Buffer.byteLength(part.text);
    if (size <= remaining) {
      remaining -= size;
      return [part];
    }
    // 截断点可能落在多字节字符中间，去掉残缺字符。
    const text = Buffer.from(part.text).subarray(0, remaining).toString().replace(/�+$/, "");
    omitted += size - remaining;
    remaining = 0;
    return text ? [{ type: "text", text }] : [];
  });
  if (omitted) content.push({ type: "text", text: `[MCP 结果超过 ${formatSize(DEFAULT_MAX_BYTES)}，已截断 ${formatSize(omitted)}；请缩小查询范围或分页获取]` });
  return content;
}

// ACT: 按真实启动配置识别「gflow mcp run --no-spend」，不依赖显示名称或工具清单差异。
function isNonSpendingGoogleFlowMcp(server: SavedMcpServer) {
  if (server.transport !== "stdio") return false;
  if (basename(server.command).toLowerCase().replace(/\.exe$/, "") !== "gflow") return false;
  const args = server.args ?? [];
  return args.includes("mcp") && args.includes("run") && args.includes("--no-spend");
}

const googleFlowMcpGuideline =
  "El MCP de Google Flow configurado sin consumo se usa para consultar capacidades, disponibilidad, saldo y el resto de operaciones permitidas por sus herramientas. Para generar imágenes o vídeos, usa el proveedor nativo de Toonflow por defecto mediante las funciones registradas del nodo de generación; también se admiten herramientas nativas directas cuando el usuario las autorice explícitamente, con la misma solicitud completa y topes. Si el proveedor no está disponible o está bloqueado, informa del impedimento y detén la generación. No busques una vía alternativa que eluda la autorización, el límite de consumo o el registro de tareas.";

// ACT (MCP-MEDIA-2 §E): la generación creativa de ElevenLabs por MCP NO se
// expone como herramienta genérica del agente: invocarla directamente eludiría
// la estimación y el presupuesto por operación de la ruta multimedia
// elevenLabsMcp. El descubrimiento de voces (solo lectura) sí puede exponerse
// si el propietario lo autoriza en la allowlist.
export function isElevenLabsMcpServer(server: McpServerConfig): boolean {
  if (server.transport === "stdio" || !server.auth) return false;
  try { return new URL(server.url).hostname.endsWith("elevenlabs.io"); } catch { return false; }
}

// ACT (MCP-UX-1): herramientas del pipeline multimedia reconocido de
// ElevenLabs. La exposición genérica (off/readOnly) gobierna la ruta del
// agente; las llamadas host-side del pipeline (callMcpTool) conservan su
// propio control — estimación obligatoria y presupuesto por operación —
// y no quedan bloqueadas por un modo readOnly pensado para el agente. Una
// exposición explícita "off" o una allowlist avanzada que excluya la
// herramienta sí bloquean también el pipeline.
const ELEVENLABS_MCP_PIPELINE_TOOLS = new Set([
  "creative_list_voices",
  "creative_generate_speech",
  "creative_get_flow_run_status",
]);

const ELEVENLABS_MCP_MEDIA_GENERATION_TOOLS = new Set([
  "creative_generate_speech",
  "creative_generate_in_flow",
  "creative_design_voice",
  "creative_save_designed_voice",
]);

const elevenLabsMcpGuideline =
  "El conector ElevenLabs por MCP OAuth se descubre automáticamente al habilitarlo y autenticarlo: úsalo para descubrir voces (creative_list_voices). La generación de voz va por el proveedor multimedia «ElevenLabs (MCP OAuth)» (elevenLabsMcp) del nodo de audio, con estimación y presupuesto por operación; no invoques las herramientas creativas de generación de este servidor directamente, ni las presentes como disponibles si el catálogo multimedia las marca locked: reporta la razón indicada (readinessReason) y detente.";

export async function createMcpAgentTools(): Promise<ToolDefinition[]> {
  const servers = conf.get("mcpServers", []).filter(server => server.enabled);
  const groups = await Promise.all(servers.map(async server => {
    try {
      validateServer(server);
      // ACT (MCP-AUTH-1 §4): exposición OFF ni siquiera conecta para el agente;
      // el descubrimiento queda para test/listado y revisión del propietario.
      if (effectiveExposure(server) === "off") {
        serverStates.set(server.id, { ...serverStates.get(server.id), status: "error", authStatus: authStatusFor(server, serverStates.get(server.id)) });
        return [];
      }
      const connection = await getConnection(server);
      const definitions = await readTools(connection);
      serverStates.set(server.id, {
        status: "connected", toolCount: definitions.length,
        ...(isOAuthServer(server) ? { authStatus: "connected" as const, grantedScopes: peekMcpOAuthEntry(server.id)?.grantedScopes } : {}),
      });
      const guideline = isNonSpendingGoogleFlowMcp(server) ? [googleFlowMcpGuideline]
        : isElevenLabsMcpServer(server) ? [elevenLabsMcpGuideline] : undefined;
      // ACT: Cada herramienta conserva la guía tras el filtrado de equipos; buildSystemPrompt ya deduplica el texto.
      // Las anotaciones readOnlyHint son declaraciones no confiables del servidor:
      // filtran la exposición inicial, pero la autorización por herramienta se
      // re-verifica en cada invocación contra la configuración vigente.
      return definitions.filter(definition => toolAllowed(server, definition.name, definition.annotations?.readOnlyHint)
        && operationAllowed(server, definition.name, definition.annotations)
        // ACT (MCP-MEDIA-2 §E): el espacio creative_* de generación de
        // ElevenLabs nunca va por la ruta genérica del agente en remotos
        // OAuth, sea cual sea el hostname del conector.
        && !(server.transport !== "stdio" && server.auth && ELEVENLABS_MCP_MEDIA_GENERATION_TOOLS.has(definition.name))).map((definition): ToolDefinition => ({
        name: toolName(server.id, definition.name),
        label: `${server.name} · ${definition.title ?? definition.name}`,
        // ACT (MCP-UX-1 §E): disponibilidad ≠ autorización ilimitada. Las
        // herramientas consecuentes no destructivas se marcan para que el
        // agente pida confirmación contextual al propietario en esta
        // conversación antes de invocarlas (sin reconfirmar lo ya autorizado).
        description: `[MCP: ${server.name}] ${definition.description ?? definition.name}${isOAuthServer(server) && isConsequentialTool(definition.annotations) && definition.annotations?.destructiveHint !== true ? " [Operación consecuente: confirma con el propietario en esta conversación antes de invocarla; no invoques lo destructivo sin autorización avanzada explícita.]" : ""}`,
        promptGuidelines: guideline,
        parameters: definition.inputSchema,
        async execute(_id, args, signal) {
          signal?.throwIfAborted();
          const current = conf.get("mcpServers", []).find(item => item.id === server.id);
          if (!current?.enabled) throw new Error(`MCP ${server.name} 已停用或删除`);
          // ACT (MCP-AUTH-1a §A): la autorización se verifica ANTES del control
          // de revisión (revocación a mitad de turno ⇒ error de autorización
          // preciso) y se RE-verifica tras establecer la conexión asíncrona.
          if (!toolAllowed(current, definition.name, definition.annotations?.readOnlyHint)) {
            throw new Error(`MCP ${server.name} 工具 ${definition.name} 未获所有者授权（exposure=${effectiveExposure(current)}）：该工具被连接器的显式限制排除（暴露关闭/只读模式或高级允许列表），请在设置的高级配置中调整`);
          }
          if (!operationAllowed(current, definition.name, definition.annotations)) {
            throw new Error(`MCP ${server.name} 工具 ${definition.name} 未获操作授权：该工具被声明为破坏性操作或被高级操作允许列表排除，需要所有者在设置的高级配置中显式授权（operationAuthorizedTools）`);
          }
          if (JSON.stringify(current) !== JSON.stringify(server)) throw new Error(`MCP ${server.name} 配置已修改，请重新发送消息以加载工具`);
          const active = await getConnection(current);
          const afterConnect = conf.get("mcpServers", []).find(item => item.id === server.id);
          if (!afterConnect?.enabled || !toolAllowed(afterConnect, definition.name, definition.annotations?.readOnlyHint)) {
            throw new Error(`MCP ${server.name} 工具 ${definition.name} 未获所有者授权（exposure=${afterConnect ? effectiveExposure(afterConnect) : "off"}）：该工具被连接器的显式限制排除（暴露关闭/只读模式或高级允许列表），请在设置的高级配置中调整`);
          }
          if (!operationAllowed(afterConnect, definition.name, definition.annotations)) {
            throw new Error(`MCP ${server.name} 工具 ${definition.name} 未获操作授权：该工具被声明为破坏性操作或被高级操作允许列表排除，需要所有者在设置的高级配置中显式授权（operationAuthorizedTools）`);
          }
          const result = await active.client.callTool({ name: definition.name, arguments: args as Record<string, unknown> }, { signal, timeout: 30 * 60_000 });
          const content = limitResultText(result.content.map(part => {
            if (part.type === "text") return { type: "text" as const, text: part.text };
            if (part.type === "image") return { type: "image" as const, data: part.data, mimeType: part.mimeType };
            return { type: "text" as const, text: JSON.stringify(part) };
          }));
          // ACT: Pi 只把抛出的错误记为工具失败；MCP isError 不能作为普通成功结果返回。
          if (result.isError) throw new Error(content.filter(part => part.type === "text").map(part => part.text).join("\n") || `MCP ${server.name} 工具执行失败`);
          if (!content.length && result.structuredContent !== undefined) content.push(...limitResultText([{ type: "text", text: JSON.stringify(result.structuredContent) }]));
          return { content, details: { serverId: server.id, toolName: definition.name, structuredContent: result.structuredContent } };
        },
      }));
    } catch (error) {
      markAuthError(server, error);
      const loadError = isOAuthServer(server) && isMcpUnauthorized(error)
        ? t`需要 OAuth 登录：请在设置中为该 MCP 点击登录（浏览器授权）`
        : getMcpError(error, server);
      serverStates.set(server.id, { ...serverStates.get(server.id), status: "error", loadError });
      // ACT: 单个外部服务离线时保留其他工具，并向 Agent 明确提供故障原因。
      return [{
        name: toolName(server.id, "connectionError"), label: `${server.name} · 连接失败`,
        description: `MCP ${server.name} 当前无法连接：${loadError}。请告知用户在设置的插件市场中检查此 MCP。`,
        parameters: { type: "object", properties: {}, additionalProperties: false },
        async execute() { throw new Error(`MCP ${server.name}：${loadError}`); },
      } satisfies ToolDefinition];
    }
  }));
  return groups.flat();
}

// ACT (MCP-MEDIA-2 §D): invocación host-side para puentes multimedia
// (p. ej. la ruta ElevenLabs MCP del catálogo). Reutiliza la ÚNICA conexión
// del gestor y re-verifica los tiers de acceso y de operación contra la
// configuración vigente — antes de invocar y otra vez tras conectar, igual
// que el ejecutor del agente — pero devuelve el structuredContent completo
// que el adaptador necesita (estimaciones, estados, enlaces). Los tokens
// nunca salen de este módulo: viajan solo dentro del cliente MCP hacia el
// recurso autorizado.
export async function callMcpTool(serverId: string, name: string, args: Record<string, unknown>, signal?: AbortSignal) {
  const server = findSavedServer(serverId);
  if (!server.enabled) throw new Error(`MCP ${server.name} 已停用或删除`);
  const assertUsable = (current: SavedMcpServer | undefined) => {
    if (!current?.enabled) throw new Error(`MCP ${server.name} 已停用或删除`);
    // ACT (MCP-UX-1): sin definiciones aún no hay anotaciones; el nivel de
    // acceso se verifica con la definición real justo debajo
    // (assertUsableWithDefinition). Aquí solo se exige habilitación.
    return current;
  };
  assertUsable(conf.get("mcpServers", []).find(item => item.id === serverId));
  const connection = await getConnection(server);
  const definitions = await readTools(connection);
  const definition = definitions.find(item => item.name === name);
  if (!definition) throw new Error(`MCP ${server.name} no anuncia la herramienta ${name}; no se inventa ninguna capacidad`);
  const assertUsableWithDefinition = (current: SavedMcpServer | undefined) => {
    if (!current?.enabled) throw new Error(`MCP ${server.name} 已停用或删除`);
    const pipelineTool = isElevenLabsMcpServer(current) && current.transport !== "stdio" && ELEVENLABS_MCP_PIPELINE_TOOLS.has(name)
      && effectiveExposure(current) !== "off"
      && (!current.authorizedTools?.length || current.authorizedTools.includes(name));
    if (!pipelineTool && !toolAllowed(current, name, definition.annotations?.readOnlyHint)) {
      throw new Error(`MCP ${server.name} 工具 ${name} 未获所有者授权（exposure=${effectiveExposure(current)}）：该工具被连接器的显式限制排除（暴露关闭/只读模式或高级允许列表），请在设置的高级配置中调整`);
    }
    if (!operationAllowed(current, name, definition.annotations)) {
      throw new Error(`MCP ${server.name} 工具 ${name} 未获操作授权：该工具属于后果性/不可分类操作，需要所有者在设置中单独显式授权（operationAuthorizedTools）`);
    }
    return current;
  };
  assertUsableWithDefinition(conf.get("mcpServers", []).find(item => item.id === serverId));
  signal?.throwIfAborted();
  const result = await connection.client.callTool({ name, arguments: args }, { signal, timeout: 30 * 60_000 });
  const after = conf.get("mcpServers", []).find(item => item.id === serverId);
  assertUsableWithDefinition(after);
  if (result.isError) {
    const text = result.content.filter(part => part.type === "text").map(part => part.text).join("\n").trim();
    throw new Error(text || `MCP ${server.name} 工具 ${name} 执行失败`);
  }
  return { structuredContent: result.structuredContent, content: result.content };
}
