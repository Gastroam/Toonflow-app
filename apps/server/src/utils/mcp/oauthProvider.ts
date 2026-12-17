import { createServer, type Server as HttpServer } from "node:http";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { discoverOAuthServerInfo, exchangeAuthorization, registerClient, startAuthorization, validateClientMetadataUrl } from "@toonflow/mcp/client";
import type { OAuthClientMetadata, OAuthClientProvider, OAuthDiscoveryState, SavedMcpServer, StoredOAuthClientInformation, StoredOAuthTokens } from "@toonflow/mcp/client";
import { credentialSeq, deleteMcpOAuthEntry, getMcpOAuthEntry, saveMcpOAuthEntry } from "@/utils/mcp/oauthStore";
import { t } from "@/lib/i18n";

// ACT (MCP-AUTH-1a §C/D): el flujo interactivo se orquesta con primitivas del
// SDK (discovery, registro CIMD/DCR, PKCE, intercambio) en vez de auth(), porque
// determineScope() del SDK pide TODOS los scopes_supported del PRM cuando no se
// pasa scope explícito. Aquí: scopes solo si el propietario los configuró; si
// no, la petición de autorización no lleva scope y lo concedido lo decide el AS
// en su pantalla de consentimiento (provider-managed), quedando registrado y
// visible después (grantedScopes). Nunca se inventan scopes ni hay step-up
// automático. La sesión vive hasta que la operación completa termina: recibir
// el callback NO la elimina, así cancelar durante el intercambio impide guardar.

export const mcpOAuthDocumentedPort = 39217;
/** CIMD por defecto del proyecto (GitHub Pages); configurable por conector. */
export const defaultMcpCimdUrl = "https://gastroam.github.io/Toonflow-app/oauth/client-metadata.json";

function sessionTimeoutMs(): number {
  const raw = process.env.TOONFLOW_MCP_OAUTH_SESSION_TIMEOUT_MS;
  if (!raw) return 10 * 60_000;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 1_000 || value > 600_000) throw new Error(t`TOONFLOW_MCP_OAUTH_SESSION_TIMEOUT_MS 无效：必须是 1000–600000 的整数毫秒`);
  return value;
}

function callbackPort(): number {
  const raw = process.env.TOONFLOW_MCP_OAUTH_CALLBACK_PORT;
  if (raw === undefined || raw.trim() === "") return 0;
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 0 || port > 65535) throw new Error(t`TOONFLOW_MCP_OAUTH_CALLBACK_PORT 无效：必须是 0–65535（0=随机临时端口）`);
  return port;
}

function documentedRedirectUrl(): string {
  return `http://127.0.0.1:${mcpOAuthDocumentedPort}/oauth/callback`;
}

function normalizeUrlText(value: string): string {
  return value.replace(/\/+$/, "");
}

interface OAuthSession {
  serverId: string;
  state: string;
  codeVerifier?: string;
  discoveryState?: OAuthDiscoveryState;
  redirectUrl?: string;
  cancelled: boolean;
  settled: boolean;
  listener?: HttpServer;
  timer?: ReturnType<typeof setTimeout>;
  resolveReady: (url: string | null) => void;
  rejectReady: (error: Error) => void;
  resolveCallback: (value: { code: string; iss?: string }) => void;
  rejectCallback: (error: Error) => void;
  ready: Promise<string | null>;
  callback: Promise<{ code: string; iss?: string }>;
  expiresAt: string;
  scopesSupported: string[];
  requestedScopes?: string;
}

const sessions = new Map<string, OAuthSession>();

function closeListener(session: OAuthSession) {
  session.listener?.close();
  session.listener = undefined;
}

function finishSession(session: OAuthSession) {
  if (session.timer) clearTimeout(session.timer);
  closeListener(session);
  if (sessions.get(session.serverId) === session) sessions.delete(session.serverId);
}

function failSession(session: OAuthSession, error: Error) {
  if (session.settled) return;
  session.settled = true;
  session.cancelled = true;
  finishSession(session);
  session.rejectReady(error);
  session.rejectCallback(error);
}

export function hasMcpOAuthSession(serverId: string): boolean {
  return sessions.has(serverId);
}

export function cancelMcpOAuthSession(serverId: string) {
  const session = sessions.get(serverId);
  if (session) failSession(session, new Error("OAuth 授权已取消"));
}

class McpOAuthProvider implements OAuthClientProvider {
  pendingRedirectUrl?: string;
  private seqAtFirstRead?: number;
  private fallbackState?: string;
  private stashedVerifier?: string;

  constructor(
    private server: SavedMcpServer,
    private session?: OAuthSession,
    private onRedirect?: (url: string) => void,
  ) {}

  private canonicalResource(): string | undefined {
    return this.server.transport === "stdio" ? undefined : normalizeUrlText(this.server.url);
  }

  private entryMatchesResource(resource?: string): boolean {
    // ACT (MCP-AUTH-1b §B): binding ausente o distinto ⇒ NO reutilizar jamás.
    // Las entradas legítimas siempre llevan resource (lo fijan todos los saves).
    const current = this.canonicalResource();
    return !!current && !!resource && normalizeUrlText(resource) === current;
  }

  private async savePatch(patch: Parameters<typeof saveMcpOAuthEntry>[1]): Promise<void> {
    this.assertCanPersist();
    await saveMcpOAuthEntry(this.server.id, patch, this.seqAtFirstRead);
  }

  private captureSeq() {
    this.seqAtFirstRead ??= credentialSeq(this.server.id);
  }

  private assertCanPersist() {
    if (this.session && (this.session.cancelled || sessions.get(this.server.id) !== this.session)) {
      throw new Error(t`OAuth 会话已失效或被取消：拒绝保存凭据`);
    }
    this.captureSeq();
    if (credentialSeq(this.server.id) !== this.seqAtFirstRead) {
      throw new Error(t`凭据存储已变更（已断开或删除）：拒绝保存过期令牌`);
    }
  }

  private assertNotCancelled() {
    if (this.session?.cancelled) throw new Error("OAuth 授权已取消");
  }

  get redirectUrl(): string {
    // ACT (MCP-AUTH-1a §D): siempre definida. Sin redirectUrl el SDK clasifica
    // el flujo como no-interactivo y nunca ejecuta la rama de refresh; con una
    // URL loopback documentada (sin listener: nadie la visita) el refresco de
    // tokens funciona y un REDIRECT sin sesión solo se anota vía onRedirect.
    return this.session?.redirectUrl ?? documentedRedirectUrl();
  }

  get clientMetadataUrl(): string | undefined {
    return this.server.transport === "stdio" ? undefined : (this.server.auth?.clientMetadataUrl ?? defaultMcpCimdUrl);
  }

  get clientMetadata(): OAuthClientMetadata {
    const scopes = this.server.transport === "stdio" ? undefined : this.server.auth?.scopes;
    return {
      client_name: "ToonFlow",
      redirect_uris: [this.session?.redirectUrl ?? documentedRedirectUrl()],
      grant_types: ["authorization_code", "refresh_token"],
      response_types: ["code"],
      token_endpoint_auth_method: "none",
      application_type: "native",
      ...(scopes?.length ? { scope: scopes.join(" ") } : {}),
    };
  }

  state(): string {
    if (this.session) return this.session.state;
    this.fallbackState ??= randomBytes(32).toString("base64url");
    return this.fallbackState;
  }

  async clientInformation(ctx?: { issuer?: string }): Promise<StoredOAuthClientInformation | undefined> {
    this.captureSeq();
    const entry = await getMcpOAuthEntry(this.server.id);
    if (!entry?.clientInformation || !this.entryMatchesResource(entry.resource)) return undefined;
    if (ctx?.issuer && entry.issuer && ctx.issuer !== entry.issuer) return undefined;
    return entry.clientInformation as StoredOAuthClientInformation;
  }

  async saveClientInformation(info: StoredOAuthClientInformation, ctx?: { issuer?: string }): Promise<void> {
    await this.savePatch({
      clientInformation: info as Record<string, unknown>,
      issuer: ctx?.issuer ?? info.issuer ?? (await getMcpOAuthEntry(this.server.id))?.issuer,
      resource: this.canonicalResource(),
    });
  }

  async tokens(ctx?: { issuer?: string }): Promise<StoredOAuthTokens | undefined> {
    this.captureSeq();
    const entry = await getMcpOAuthEntry(this.server.id);
    if (!entry?.tokens || !this.entryMatchesResource(entry.resource)) return undefined;
    if (ctx?.issuer && entry.issuer && ctx.issuer !== entry.issuer) return undefined;
    return entry.tokens as StoredOAuthTokens;
  }

  async saveTokens(tokens: StoredOAuthTokens, ctx?: { issuer?: string }): Promise<void> {
    this.assertNotCancelled();
    await this.savePatch({
      tokens: tokens as Record<string, unknown>,
      issuer: ctx?.issuer ?? tokens.issuer ?? (await getMcpOAuthEntry(this.server.id))?.issuer,
      resource: this.canonicalResource(),
      grantedScopes: typeof tokens.scope === "string" ? tokens.scope : undefined,
    });
  }

  redirectToAuthorization(url: URL): void {
    this.pendingRedirectUrl = url.href;
    if (this.session) {
      this.session.resolveReady(url.href);
    }
    this.onRedirect?.(url.href);
  }

  saveCodeVerifier(codeVerifier: string): void {
    if (this.session) this.session.codeVerifier = codeVerifier;
    else this.stashedVerifier = codeVerifier;
  }

  codeVerifier(): string {
    const verifier = this.session?.codeVerifier ?? this.stashedVerifier;
    if (!verifier) throw new Error("PKCE verifier 不存在：授权会话已失效，请重新登录");
    return verifier;
  }

  async saveDiscoveryState(state: OAuthDiscoveryState): Promise<void> {
    if (this.session) this.session.discoveryState = state;
    await this.savePatch({ discoveryState: state as unknown as Record<string, unknown>, issuer: state.authorizationServerMetadata?.issuer, resource: this.canonicalResource() });
  }

  async discoveryState(): Promise<OAuthDiscoveryState | undefined> {
    if (this.session?.discoveryState) return this.session.discoveryState;
    const entry = await getMcpOAuthEntry(this.server.id);
    return entry?.discoveryState as OAuthDiscoveryState | undefined;
  }

  async validateResourceURL(serverUrl: string | URL, resource?: string): Promise<URL | undefined> {
    if (this.server.transport === "stdio") return undefined;
    const expected = new URL(this.server.url);
    if (resource && normalizeUrlText(resource) !== normalizeUrlText(expected.href)) {
      throw new Error(t`OAuth resource 与 MCP 服务器不匹配：拒绝使用其他资源的令牌`);
    }
    return expected;
  }

  async invalidateCredentials(scope: "all" | "client" | "tokens" | "verifier" | "discovery"): Promise<void> {
    if (scope === "verifier") {
      if (this.session) this.session.codeVerifier = undefined;
      return;
    }
    if (scope === "all") {
      await deleteMcpOAuthEntry(this.server.id);
      return;
    }
    const existing = await getMcpOAuthEntry(this.server.id);
    if (!existing) return;
    try {
      if (scope === "discovery") {
        if (this.session) this.session.discoveryState = undefined;
        await this.savePatch({ discoveryState: undefined });
      } else if (scope === "client") {
        await this.savePatch({ clientInformation: undefined, tokens: undefined, grantedScopes: undefined });
      } else {
        await this.savePatch({ tokens: undefined, grantedScopes: undefined });
      }
    } catch { /* la entrada ya fue eliminada por una desconexión concurrente: estado final ya correcto */ }
  }
}

export function createMcpOAuthProvider(server: SavedMcpServer, onRedirect?: (url: string) => void): OAuthClientProvider {
  return new McpOAuthProvider(server, undefined, onRedirect);
}

export interface McpOAuthHandle {
  ready: Promise<string | null>;
  completion: Promise<{ grantedScopes?: string }>;
  expiresAt: string;
  scopesSupported: string[];
  requestedScopes?: string;
}

function startListener(session: OAuthSession): Promise<void> {
  return new Promise<void>((resolvePromise, rejectPromise) => {
    const listener = createServer((req, res) => {
      const fail = (status: number, message: string) => {
        res.writeHead(status, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
        res.end(`<!doctype html><title>ToonFlow</title><p>${message}</p>`);
      };
      let url: URL;
      try { url = new URL(req.url ?? "", "http://127.0.0.1"); } catch { fail(400, "Invalid callback"); return; }
      if (url.pathname !== "/oauth/callback") { fail(404, "Not found"); return; }
      const remote = req.socket.remoteAddress ?? "";
      if (!["127.0.0.1", "::1", "::ffff:127.0.0.1"].includes(remote)) { fail(403, "Forbidden"); return; }
      const state = url.searchParams.get("state") ?? "";
      const expected = Buffer.from(session.state);
      const actual = Buffer.from(state);
      const stateOk = expected.length === actual.length && timingSafeEqual(expected, actual);
      if (!stateOk) { failSession(session, new Error(t`OAuth 回调 state 不匹配，已拒绝`)); fail(400, "Authentication state mismatch. You can close this tab."); return; }
      const errorCode = url.searchParams.get("error");
      if (errorCode) { failSession(session, new Error(`OAuth 授权失败：${errorCode}`)); fail(400, "Authorization failed. You can close this tab."); return; }
      const code = url.searchParams.get("code");
      if (!code) { fail(400, "Missing authorization code. You can close this tab."); return; }
      // ACT: el callback NO cierra la sesión: el intercambio sigue bajo la
      // misma sesión cancelable; solo se cierra el listener.
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
      res.end("<!doctype html><title>ToonFlow</title><p>Returning to ToonFlow… you can close this tab.</p>");
      closeListener(session);
      session.resolveReady(null);
      session.resolveCallback({ code, iss: url.searchParams.get("iss") ?? undefined });
    });
    session.listener = listener;
    listener.once("error", error => {
      const code = (error as NodeJS.ErrnoException).code;
      const failure = code === "EADDRINUSE"
        ? new Error(t`OAuth 回调端口已被占用（固定端口模式）：请释放该端口或改用临时端口（清空 TOONFLOW_MCP_OAUTH_CALLBACK_PORT）后重试`)
        : error instanceof Error ? error : new Error(String(error));
      failSession(session, failure);
      rejectPromise(failure);
    });
    listener.listen(callbackPort(), "127.0.0.1", () => {
      const address = listener.address();
      if (!address || typeof address === "string") { failSession(session, new Error("OAuth 回调监听启动失败")); return; }
      session.redirectUrl = `http://127.0.0.1:${address.port}/oauth/callback`;
      resolvePromise();
    });
  });
}

// ACT (MCP-AUTH-1b §C): el endpoint de revocación sale SOLO de metadata de
// autorización validada por el SDK (issuer verificado en el discovery). Nunca
// se redirige un token a un AS no verificado.
async function validatedRevocationEndpoint(server: SavedMcpServer, expectedIssuer?: string): Promise<string | undefined> {
  if (server.transport === "stdio") return undefined;
  const info = await discoverOAuthServerInfo(server.url).catch(() => undefined);
  const metadata = info?.authorizationServerMetadata;
  const endpoint = (metadata as { revocation_endpoint?: string } | undefined)?.revocation_endpoint;
  if (!endpoint) return undefined;
  if (expectedIssuer && metadata!.issuer !== expectedIssuer) return undefined;
  return endpoint;
}

export function beginMcpOAuthSession(server: SavedMcpServer): McpOAuthHandle {
  if (server.transport === "stdio" || !server.auth) throw new Error(t`该 MCP 未配置 OAuth，无法开始登录`);
  // ACT: el validador del SDK exige HTTPS; las URL loopback de prueba (única
  // excepción HTTP que permite el esquema) se aceptan tal cual aquí.
  const cimdUrl = server.auth.clientMetadataUrl ?? defaultMcpCimdUrl;
  if (cimdUrl.startsWith("https://")) validateClientMetadataUrl(cimdUrl);
  cancelMcpOAuthSession(server.id);
  let resolveReady!: (url: string | null) => void;
  let rejectReady!: (error: Error) => void;
  let resolveCallback!: (value: { code: string; iss?: string }) => void;
  let rejectCallback!: (error: Error) => void;
  const timeoutMs = sessionTimeoutMs();
  const session: OAuthSession = {
    serverId: server.id,
    state: randomBytes(32).toString("base64url"),
    cancelled: false,
    settled: false,
    resolveReady: value => resolveReady(value),
    rejectReady: error => rejectReady(error),
    resolveCallback: value => resolveCallback(value),
    rejectCallback: error => rejectCallback(error),
    ready: new Promise<string | null>((resolvePromise, rejectPromise) => { resolveReady = resolvePromise; rejectReady = rejectPromise; }),
    callback: new Promise((resolvePromise, rejectPromise) => { resolveCallback = resolvePromise; rejectCallback = rejectPromise; }),
    expiresAt: new Date(Date.now() + timeoutMs).toISOString(),
    scopesSupported: [],
    requestedScopes: server.auth.scopes?.length ? server.auth.scopes.join(" ") : undefined,
  };
  session.ready.catch(() => undefined);
  session.callback.catch(() => undefined);
  sessions.set(server.id, session);
  session.timer = setTimeout(() => failSession(session, new Error(t`OAuth 登录已超时，请重新登录`)), timeoutMs);
  const provider = new McpOAuthProvider(server, session);
  const handle: McpOAuthHandle = {
    ready: session.ready,
    completion: undefined as unknown as Promise<{ grantedScopes?: string }>,
    expiresAt: session.expiresAt,
    scopesSupported: session.scopesSupported,
    requestedScopes: session.requestedScopes,
  };
  const completion = (async () => {
    try {
      await startListener(session);
      const info = await discoverOAuthServerInfo(server.url);
      if (session.cancelled) throw new Error("OAuth 授权已取消");
      const metadata = info.authorizationServerMetadata;
      if (!metadata) throw new Error(t`无法发现 OAuth 授权服务器元数据`);
      session.scopesSupported = info.resourceMetadata?.scopes_supported ?? metadata.scopes_supported ?? [];
      handle.scopesSupported = session.scopesSupported;
      await provider.saveDiscoveryState(info);
      const issuer = metadata.issuer;
      let clientInformation = await provider.clientInformation({ issuer });
      if (!clientInformation) {
        const cimdSupported = (metadata as { client_id_metadata_document_supported?: boolean }).client_id_metadata_document_supported === true;
        if (cimdSupported && provider.clientMetadataUrl) {
          clientInformation = { client_id: provider.clientMetadataUrl, issuer };
        } else if (metadata.registration_endpoint) {
          const registered = await registerClient(info.authorizationServerUrl, { metadata, clientMetadata: provider.clientMetadata, scope: session.requestedScopes });
          clientInformation = { ...registered, issuer };
        } else {
          throw new Error(t`授权服务器不支持 CIMD 也未提供动态注册端点，无法登记客户端`);
        }
        await provider.saveClientInformation(clientInformation, { issuer });
      }
      if (session.cancelled) throw new Error("OAuth 授权已取消");
      const redirectUrl = session.redirectUrl;
      if (!redirectUrl) throw new Error(t`OAuth 回调地址未就绪`);
      const resource = new URL(info.resourceMetadata?.resource ?? server.url);
      const started = await startAuthorization(info.authorizationServerUrl, {
        metadata, clientInformation, redirectUrl, state: session.state, resource,
        ...(session.requestedScopes ? { scope: session.requestedScopes } : {}),
      });
      provider.saveCodeVerifier(started.codeVerifier);
      provider.redirectToAuthorization(started.authorizationUrl);
      const { code, iss } = await session.callback;
      if (session.cancelled) throw new Error("OAuth 授权已取消");
      const tokens = await exchangeAuthorization(info.authorizationServerUrl, {
        metadata, clientInformation, authorizationCode: code, iss,
        codeVerifier: started.codeVerifier, redirectUri: redirectUrl, resource,
      });
      await provider.saveTokens({ ...tokens, issuer }, { issuer });
      const loginRevocationEndpoint = (metadata as { revocation_endpoint?: string }).revocation_endpoint;
      if (!session.cancelled && loginRevocationEndpoint) {
        await saveMcpOAuthEntry(server.id, { revocationEndpoint: loginRevocationEndpoint }).catch(() => undefined);
      }
      const entry = await getMcpOAuthEntry(server.id);
      return { grantedScopes: typeof tokens.scope === "string" ? tokens.scope : entry?.grantedScopes };
    } finally {
      session.settled = true;
      finishSession(session);
    }
  })();
  handle.completion = completion;
  completion.catch(() => undefined);
  return handle;
}

export async function revokeMcpOAuthTokens(server: SavedMcpServer): Promise<boolean> {
  const entry = await getMcpOAuthEntry(server.id);
  const refreshToken = typeof entry?.tokens?.refresh_token === "string" ? entry.tokens.refresh_token : undefined;
  const accessToken = typeof entry?.tokens?.access_token === "string" ? entry.tokens.access_token : undefined;
  const token = refreshToken ?? accessToken;
  if (!token) return false;
  const endpoint = entry?.revocationEndpoint ?? await validatedRevocationEndpoint(server, entry?.issuer);
  if (!endpoint) return false;
  const clientId = typeof entry?.clientInformation?.client_id === "string"
    ? entry.clientInformation.client_id
    : (server.transport === "stdio" ? undefined : server.auth?.clientMetadataUrl ?? defaultMcpCimdUrl);
  const body = new URLSearchParams({ token, token_type_hint: refreshToken ? "refresh_token" : "access_token" });
  if (clientId) body.set("client_id", clientId);
  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(10_000),
    });
    return response.ok;
  } catch { return false; }
}
