import { createServer, type Server as HttpServer } from "node:http";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { auth, validateClientMetadataUrl } from "@toonflow/mcp/client";
import type { OAuthClientMetadata, OAuthClientProvider, OAuthDiscoveryState, SavedMcpServer, StoredOAuthClientInformation, StoredOAuthTokens } from "@toonflow/mcp/client";
import { deleteMcpOAuthEntry, getMcpOAuthEntry, saveMcpOAuthEntry } from "@/utils/mcp/oauthStore";
import { t } from "@/lib/i18n";

// ACT (MCP-AUTH-1 §2/§E): sesión de autorización corta, de un solo uso, con
// listener loopback exclusivo en 127.0.0.1. Puerto efímero por defecto; si el
// servidor de autorización exige puerto exacto (validar en el primer login en
// vivo), TOONFLOW_MCP_OAUTH_CALLBACK_PORT fija el puerto documentado en el
// CIMD del proyecto. state/iss/resource los valida el SDK; aquí se valida
// además el state del callback antes de entregar el código.

export const mcpOAuthSessionTimeoutMs = 10 * 60_000;
export const mcpOAuthDocumentedPort = 39217;
/** CIMD por defecto del proyecto (GitHub Pages); configurable por conector. */
export const defaultMcpCimdUrl = "https://gastroam.github.io/Toonflow-app/oauth/client-metadata.json";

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

interface OAuthSession {
  serverId: string;
  state: string;
  codeVerifier?: string;
  discoveryState?: OAuthDiscoveryState;
  redirectUrl?: string;
  authorizationUrl?: string;
  listener?: HttpServer;
  timer?: ReturnType<typeof setTimeout>;
  settled: boolean;
  resolveReady: (url: string | null) => void;
  rejectReady: (error: Error) => void;
  resolveCallback: (value: { code: string; iss?: string }) => void;
  rejectCallback: (error: Error) => void;
  ready: Promise<string | null>;
  callback: Promise<{ code: string; iss?: string }>;
  expiresAt: string;
}

const sessions = new Map<string, OAuthSession>();

function closeSession(session: OAuthSession) {
  if (session.timer) clearTimeout(session.timer);
  session.listener?.close();
  session.listener = undefined;
  if (sessions.get(session.serverId) === session) sessions.delete(session.serverId);
}

function failSession(session: OAuthSession, error: Error) {
  if (session.settled) return;
  session.settled = true;
  closeSession(session);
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

  constructor(
    private server: SavedMcpServer,
    private session?: OAuthSession,
    private onRedirect?: (url: string) => void,
  ) {}

  get redirectUrl(): string | undefined {
    return this.session?.redirectUrl;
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
    if (!this.session) throw new Error("OAuth 会话不存在，无法开始授权");
    return this.session.state;
  }

  async clientInformation(ctx?: { issuer?: string }): Promise<StoredOAuthClientInformation | undefined> {
    const entry = await getMcpOAuthEntry(this.server.id);
    if (!entry?.clientInformation) return undefined;
    if (ctx?.issuer && entry.issuer && ctx.issuer !== entry.issuer) return undefined;
    return entry.clientInformation as StoredOAuthClientInformation;
  }

  async saveClientInformation(info: StoredOAuthClientInformation, ctx?: { issuer?: string }): Promise<void> {
    await saveMcpOAuthEntry(this.server.id, {
      clientInformation: info as Record<string, unknown>,
      issuer: ctx?.issuer ?? info.issuer ?? (await getMcpOAuthEntry(this.server.id))?.issuer,
    });
  }

  async tokens(ctx?: { issuer?: string }): Promise<StoredOAuthTokens | undefined> {
    const entry = await getMcpOAuthEntry(this.server.id);
    if (!entry?.tokens) return undefined;
    if (ctx?.issuer && entry.issuer && ctx.issuer !== entry.issuer) return undefined;
    return entry.tokens as StoredOAuthTokens;
  }

  async saveTokens(tokens: StoredOAuthTokens, ctx?: { issuer?: string }): Promise<void> {
    await saveMcpOAuthEntry(this.server.id, {
      tokens: tokens as Record<string, unknown>,
      issuer: ctx?.issuer ?? tokens.issuer ?? (await getMcpOAuthEntry(this.server.id))?.issuer,
      grantedScopes: typeof tokens.scope === "string" ? tokens.scope : undefined,
    });
  }

  redirectToAuthorization(url: URL): void {
    this.pendingRedirectUrl = url.href;
    if (this.session) {
      this.session.authorizationUrl = url.href;
      this.session.resolveReady(url.href);
    }
    this.onRedirect?.(url.href);
  }

  saveCodeVerifier(codeVerifier: string): void {
    if (!this.session) throw new Error("OAuth 会话不存在，无法保存 PKCE verifier");
    this.session.codeVerifier = codeVerifier;
  }

  codeVerifier(): string {
    if (!this.session?.codeVerifier) throw new Error("PKCE verifier 不存在：授权会话已失效，请重新登录");
    return this.session.codeVerifier;
  }

  async validateResourceURL(serverUrl: string | URL, resource?: string): Promise<URL | undefined> {
    if (this.server.transport === "stdio") return undefined;
    const expected = new URL(this.server.url);
    const normalize = (value: string) => value.replace(/\/+$/, "");
    if (resource && normalize(resource) !== normalize(expected.href)) {
      throw new Error(t`OAuth resource 与 MCP 服务器不匹配：拒绝使用其他资源的令牌`);
    }
    return expected;
  }

  async saveDiscoveryState(state: OAuthDiscoveryState): Promise<void> {
    if (this.session) this.session.discoveryState = state;
    await saveMcpOAuthEntry(this.server.id, { discoveryState: state as unknown as Record<string, unknown>, issuer: state.authorizationServerMetadata?.issuer });
  }

  async discoveryState(): Promise<OAuthDiscoveryState | undefined> {
    if (this.session?.discoveryState) return this.session.discoveryState;
    const entry = await getMcpOAuthEntry(this.server.id);
    return entry?.discoveryState as OAuthDiscoveryState | undefined;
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
    if (scope === "client") await saveMcpOAuthEntry(this.server.id, { clientInformation: undefined });
    else await saveMcpOAuthEntry(this.server.id, { tokens: undefined });
  }
}

export function createMcpOAuthProvider(server: SavedMcpServer, onRedirect?: (url: string) => void): OAuthClientProvider {
  return new McpOAuthProvider(server, undefined, onRedirect);
}

export interface McpOAuthHandle {
  ready: Promise<string | null>;
  completion: Promise<{ grantedScopes?: string }>;
  expiresAt: string;
}

function startListener(session: OAuthSession): Promise<void> {
  return new Promise<void>((resolvePromise) => {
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
      const errorCode = url.searchParams.get("error");
      const state = url.searchParams.get("state") ?? "";
      const expected = Buffer.from(session.state);
      const actual = Buffer.from(state);
      const stateOk = expected.length === actual.length && timingSafeEqual(expected, actual);
      if (!stateOk) { failSession(session, new Error(t`OAuth 回调 state 不匹配，已拒绝`)); fail(400, "Authentication state mismatch. You can close this tab."); return; }
      if (errorCode) { failSession(session, new Error(`OAuth 授权失败：${errorCode}`)); fail(400, "Authorization failed. You can close this tab."); return; }
      const code = url.searchParams.get("code");
      if (!code) { fail(400, "Missing authorization code. You can close this tab."); return; }
      if (session.settled) { fail(409, "This login session has already finished."); return; }
      session.settled = true;
      res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
      res.end("<!doctype html><title>ToonFlow</title><p>Authentication complete. You can close this tab and return to ToonFlow.</p>");
      closeSession(session);
      session.resolveReady(null);
      session.resolveCallback({ code, iss: url.searchParams.get("iss") ?? undefined });
    });
    session.listener = listener;
    listener.once("error", error => failSession(session, error instanceof Error ? error : new Error(String(error))));
    listener.listen(callbackPort(), "127.0.0.1", () => {
      const address = listener.address();
      if (!address || typeof address === "string") { failSession(session, new Error("OAuth 回调监听启动失败")); return; }
      session.redirectUrl = `http://127.0.0.1:${address.port}/oauth/callback`;
      resolvePromise();
    });
  });
}

async function discoverRevocationEndpoint(server: SavedMcpServer): Promise<string | undefined> {
  if (server.transport === "stdio") return undefined;
  const resource = new URL(server.url);
  const prmUrl = new URL(`/.well-known/oauth-protected-resource${resource.pathname}`, resource.origin);
  const prmResponse = await fetch(prmUrl, { signal: AbortSignal.timeout(10_000) });
  if (!prmResponse.ok) return undefined;
  const prm = await prmResponse.json() as { authorization_servers?: string[] };
  const issuer = prm.authorization_servers?.[0];
  if (!issuer) return undefined;
  const metadataResponse = await fetch(new URL("/.well-known/oauth-authorization-server", issuer), { signal: AbortSignal.timeout(10_000) });
  if (!metadataResponse.ok) return undefined;
  const metadata = await metadataResponse.json() as { revocation_endpoint?: string };
  return metadata.revocation_endpoint;
}

export function beginMcpOAuthSession(server: SavedMcpServer): McpOAuthHandle {
  if (server.transport === "stdio" || !server.auth) throw new Error(t`该 MCP 未配置 OAuth，无法开始登录`);
  validateClientMetadataUrl(server.auth.clientMetadataUrl ?? defaultMcpCimdUrl);
  cancelMcpOAuthSession(server.id);
  let resolveReady!: (url: string | null) => void;
  let rejectReady!: (error: Error) => void;
  let resolveCallback!: (value: { code: string; iss?: string }) => void;
  let rejectCallback!: (error: Error) => void;
  const session: OAuthSession = {
    serverId: server.id,
    state: randomBytes(32).toString("base64url"),
    settled: false,
    resolveReady: value => resolveReady(value),
    rejectReady: error => rejectReady(error),
    resolveCallback: value => resolveCallback(value),
    rejectCallback: error => rejectCallback(error),
    ready: new Promise<string | null>((resolvePromise, rejectPromise) => { resolveReady = resolvePromise; rejectReady = rejectPromise; }),
    callback: new Promise((resolvePromise, rejectPromise) => { resolveCallback = resolvePromise; rejectCallback = rejectPromise; }),
    expiresAt: new Date(Date.now() + mcpOAuthSessionTimeoutMs).toISOString(),
  };
  session.ready.catch(() => undefined);
  session.callback.catch(() => undefined);
  sessions.set(server.id, session);
  session.timer = setTimeout(() => failSession(session, new Error(t`OAuth 登录已超时，请重新登录`)), mcpOAuthSessionTimeoutMs);
  const provider = new McpOAuthProvider(server, session);
  const completion = (async () => {
    try {
      await startListener(session);
      const scope = server.auth?.scopes?.length ? server.auth.scopes.join(" ") : undefined;
      const first = await auth(provider, { serverUrl: server.url, scope });
      if (first === "AUTHORIZED") {
        session.settled = true;
        closeSession(session);
        session.resolveReady(null);
        const entry = await getMcpOAuthEntry(server.id);
        return { grantedScopes: entry?.grantedScopes };
      }
      const { code, iss } = await session.callback;
      const second = await auth(provider, {
        serverUrl: server.url, scope,
        authorizationCode: code,
        ...(iss ? { iss } : {}),
      });
      if (second !== "AUTHORIZED") throw new Error(t`OAuth 授权未完成，请重新登录`);
      const entry = await getMcpOAuthEntry(server.id);
      const revocationEndpoint = await discoverRevocationEndpoint(server).catch(() => undefined);
      if (revocationEndpoint) await saveMcpOAuthEntry(server.id, { revocationEndpoint }).catch(() => undefined);
      return { grantedScopes: entry?.grantedScopes ?? (typeof entry?.tokens?.scope === "string" ? entry.tokens.scope : undefined) };
    } catch (error) {
      failSession(session, error instanceof Error ? error : new Error(String(error)));
      throw error;
    } finally {
      closeSession(session);
    }
  })();
  completion.catch(() => undefined);
  return { ready: session.ready, completion, expiresAt: session.expiresAt };
}

export async function revokeMcpOAuthTokens(server: SavedMcpServer): Promise<boolean> {
  const entry = await getMcpOAuthEntry(server.id);
  const refreshToken = typeof entry?.tokens?.refresh_token === "string" ? entry.tokens.refresh_token : undefined;
  const accessToken = typeof entry?.tokens?.access_token === "string" ? entry.tokens.access_token : undefined;
  const token = refreshToken ?? accessToken;
  if (!token) return false;
  const endpoint = entry?.revocationEndpoint ?? await discoverRevocationEndpoint(server).catch(() => undefined);
  if (!endpoint) return false;
  const clientId = typeof entry?.clientInformation?.client_id === "string"
    ? entry.clientInformation.client_id
    : (server.transport === "stdio" ? undefined : server.auth?.clientMetadataUrl);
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
