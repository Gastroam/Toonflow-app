import type { Request } from "express";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { z } from "zod";
import { assertAppRequest } from "@/utils/mcp/control";
import { isMobileLinkRequest } from "@/utils/mobileLink";
import { getRuntimePlatform } from "@/lib/platform";
import {
  clearAccountTokens,
  deriveRegistrationId,
  getAccountByRegistrationId,
  getActiveAccount,
  getOrCreateHostId,
  hasPlanUsageScope,
  setRefreshTokenHandler,
  upsertAccount,
  type ChatgptAccount,
} from "@/utils/ai/chatgpt/credentials";
import { isEnabled } from "@/utils/multiTenant/mode";

const openidIssuer = "https://auth.openai.com";
const openidConfigUrl = `${openidIssuer}/.well-known/openid-configuration`;
const openaiResource = "https://api.openai.com/v1";
const dynamicClientId = "dynamic_agent_client";
const oauthTimeoutMs = 5 * 60 * 1000;
const requestedScopes = [
  "openid",
  "profile",
  "email",
  "offline_access",
  "resource.invoke",
  "chatgpt.tokens.use.direct",
];

const discoverySchema = z.object({
  issuer: z.literal(openidIssuer),
  authorization_endpoint: z.string().url(),
  token_endpoint: z.string().url(),
  revocation_endpoint: z.string().url().optional(),
  jwks_uri: z.string().url(),
});

const tokenResponseSchema = z.object({
  access_token: z.string().min(1),
  token_type: z.string().optional(),
  refresh_token: z.string().min(1).optional(),
  id_token: z.string().min(1).optional(),
  expires_in: z.number().positive().optional(),
  scope: z.string().optional(),
});

type OidcDiscovery = z.infer<typeof discoverySchema>;

let cachedDiscovery: { value: OidcDiscovery; fetchedAt: number } | undefined;
let cachedJwks: ReturnType<typeof createRemoteJWKSet> | undefined;
let cachedJwksUri: string | undefined;

function assertApprovedAuthEndpoint(rawUrl: string) {
  const url = new URL(rawUrl);
  if (url.protocol !== "https:" || url.origin !== openidIssuer) {
    throw new Error("OpenAI 认证端点来源无效");
  }
  return url.toString();
}

export function assertLocalChatgptAccess(req: Request) {
  assertAppRequest(req);
  if (isEnabled()) throw Object.assign(new Error("多租户模式下不支持本地 ChatGPT OAuth 授权"), { status: 403 });
  if (isMobileLinkRequest(req) || getRuntimePlatform().requiresLocalHost && !["localhost", "127.0.0.1", "[::1]"].includes(req.hostname)) {
    throw Object.assign(new Error("仅允许在本地 Toonflow 桌面端使用 ChatGPT OAuth"), { status: 403 });
  }
}

export async function getOidcDiscovery(signal?: AbortSignal): Promise<OidcDiscovery> {
  const now = Date.now();
  if (cachedDiscovery && now - cachedDiscovery.fetchedAt < 3600_000) {
    return cachedDiscovery.value;
  }
  const response = await fetch(openidConfigUrl, {
    headers: { Accept: "application/json" },
    redirect: "error",
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(15_000)]) : AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`获取 OpenAI OIDC 配置失败（HTTP ${response.status}）`);
  const parsed = discoverySchema.parse(await response.json());
  assertApprovedAuthEndpoint(parsed.authorization_endpoint);
  assertApprovedAuthEndpoint(parsed.token_endpoint);
  assertApprovedAuthEndpoint(parsed.jwks_uri);
  if (parsed.revocation_endpoint) assertApprovedAuthEndpoint(parsed.revocation_endpoint);
  cachedDiscovery = { value: parsed, fetchedAt: now };
  return parsed;
}

function getJwks(jwksUri: string) {
  if (!cachedJwks || cachedJwksUri !== jwksUri) {
    cachedJwks = createRemoteJWKSet(new URL(jwksUri));
    cachedJwksUri = jwksUri;
  }
  return cachedJwks;
}

function randomBase64Url(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

function sha256Base64Url(value: string) {
  return createHash("sha256").update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

function renderCallbackHtml(success: boolean, message: string) {
  const title = success ? "ChatGPT 授权成功" : "ChatGPT 授权未完成";
  const escaped = message.replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[ch] ?? ch));
  return `<!doctype html>
<html lang="zh-CN">
<head><meta charset="utf-8"><title>${title}</title></head>
<body style="font-family:system-ui,-apple-system,sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;margin:0;background:#111;color:#f5f5f5;">
  <div style="max-width:420px;padding:28px;border-radius:12px;background:#1c1c1c;border:1px solid #2e2e2e;text-align:center;">
    <h2 style="margin:0 0 12px;font-size:18px;">${title}</h2>
    <p style="margin:0;color:#b8b8b8;font-size:14px;line-height:1.6;">${escaped}</p>
  </div>
</body>
</html>`;
}

export type OAuthAttemptStatus = {
  attemptId?: string;
  state: "idle" | "authorizing" | "completed" | "failed" | "cancelled";
  error?: string;
  registrationId?: string;
  expiresAt?: number;
};

type ActiveAttempt = {
  attemptId: string;
  state: string;
  nonce: string;
  codeVerifier: string;
  redirectUri: string;
  server: Server;
  timeout: ReturnType<typeof setTimeout>;
  expiresAt: number;
  settled: boolean;
};

let activeAttempt: ActiveAttempt | undefined;
let lastAttemptStatus: OAuthAttemptStatus = { state: "idle" };

function cleanupActiveAttempt(nextStatus?: OAuthAttemptStatus) {
  if (activeAttempt) {
    clearTimeout(activeAttempt.timeout);
    try { activeAttempt.server.close(); } catch {}
    activeAttempt = undefined;
  }
  if (nextStatus) lastAttemptStatus = nextStatus;
}

export function getOAuthAttemptStatus(): OAuthAttemptStatus {
  if (activeAttempt && Date.now() > activeAttempt.expiresAt) {
    cleanupActiveAttempt({ attemptId: activeAttempt.attemptId, state: "failed", error: "授权已超时，请重试" });
  }
  return lastAttemptStatus;
}

export function cancelChatgptOAuth(): OAuthAttemptStatus {
  if (!activeAttempt) return lastAttemptStatus;
  const attemptId = activeAttempt.attemptId;
  cleanupActiveAttempt({ attemptId, state: "cancelled", error: "用户已取消授权" });
  return lastAttemptStatus;
}

async function verifyIdToken(idToken: string, clientId: string, nonce: string, discovery: OidcDiscovery) {
  const jwks = getJwks(discovery.jwks_uri);
  const { payload } = await jwtVerify(idToken, jwks, {
    issuer: discovery.issuer,
    audience: clientId,
    algorithms: ["RS256"],
  });
  if (typeof payload.nonce !== "string" || !safeEqual(payload.nonce, nonce)) {
    throw new Error("ID Token nonce 校验失败");
  }
  if (typeof payload.sub !== "string" || !payload.sub.trim()) {
    throw new Error("ID Token 缺少有效的 subject 标识");
  }
  return {
    subject: payload.sub,
    email: typeof payload.email === "string" ? payload.email : undefined,
  };
}

export async function startChatgptOAuth(): Promise<{ attemptId: string; authorizeUrl: string; expiresAt: number }> {
  if (isEnabled()) {
    throw Object.assign(new Error("多租户模式下不支持本地 ChatGPT OAuth 授权"), { status: 403 });
  }
  cleanupActiveAttempt();

  const discovery = await getOidcDiscovery();
  const hostId = await getOrCreateHostId();
  const attemptId = randomBase64Url(12);
  const state = randomBase64Url(24);
  const nonce = randomBase64Url(24);
  const codeVerifier = randomBase64Url(48);
  const codeChallenge = sha256Base64Url(codeVerifier);

  const server = createServer((req, res) => {
    void (async () => {
      const attempt = activeAttempt;
      if (!attempt || attempt.attemptId !== attemptId || attempt.settled) {
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(renderCallbackHtml(false, "授权会话已失效，请返回 Toonflow 重新发起连接。"));
        return;
      }
      const reqUrl = new URL(req.url ?? "/", attempt.redirectUri);
      if (req.method !== "GET" || reqUrl.pathname !== "/auth/callback") {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not Found");
        return;
      }

      attempt.settled = true;
      const returnedState = reqUrl.searchParams.get("state") ?? "";
      if (!returnedState || !safeEqual(returnedState, attempt.state)) {
        cleanupActiveAttempt({ attemptId, state: "failed", error: "OAuth state 校验失败" });
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(renderCallbackHtml(false, "安全校验失败（state 不匹配），请返回 Toonflow 重试。"));
        return;
      }

      const oauthError = reqUrl.searchParams.get("error");
      if (oauthError) {
        const message = oauthError === "access_denied"
          ? "您已拒绝授权，如需连接可随时在设置中重新发起。"
          : `授权未完成（${oauthError}）。`;
        cleanupActiveAttempt({ attemptId, state: "failed", error: message });
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(renderCallbackHtml(false, message));
        return;
      }

      const code = reqUrl.searchParams.get("code")?.trim();
      const issuedClientId = reqUrl.searchParams.get("client_id")?.trim();
      if (!code || !issuedClientId) {
        cleanupActiveAttempt({ attemptId, state: "failed", error: "回调缺少授权码或签发的客户端 ID" });
        res.writeHead(400, { "Content-Type": "text/html; charset=utf-8" });
        res.end(renderCallbackHtml(false, "授权响应格式无效，请返回 Toonflow 重试。"));
        return;
      }

      try {
        const body = new URLSearchParams({
          grant_type: "authorization_code",
          client_id: issuedClientId,
          code,
          code_verifier: attempt.codeVerifier,
          redirect_uri: attempt.redirectUri,
          resource: openaiResource,
        });
        const tokenResponse = await fetch(discovery.token_endpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
            Accept: "application/json",
          },
          body: body.toString(),
          redirect: "error",
          signal: AbortSignal.timeout(20_000),
        });
        if (!tokenResponse.ok) {
          const errorBody = await tokenResponse.json().catch(() => null) as { error?: unknown; error_description?: unknown } | null;
          const oauthErr = typeof errorBody?.error === "string" ? errorBody.error : "";
          const oauthDesc = typeof errorBody?.error_description === "string" ? errorBody.error_description : "";
          const detail = [oauthErr, oauthDesc].filter(Boolean).join(": ");
          throw new Error(`Token exchange failed (HTTP ${tokenResponse.status})${detail ? ` — ${detail}` : ""}`);
        }
        const tokens = tokenResponseSchema.parse(await tokenResponse.json());
        if (!tokens.id_token) {
          throw new Error("令牌响应缺少 id_token");
        }
        const identity = await verifyIdToken(tokens.id_token, issuedClientId, attempt.nonce, discovery);
        const grantedScopes = (tokens.scope ?? "").split(/\s+/).filter(Boolean);
        const planEnabled = hasPlanUsageScope(grantedScopes);
        const registrationId = deriveRegistrationId(discovery.issuer, identity.subject, issuedClientId);
        const account: ChatgptAccount = {
          registrationId,
          label: identity.email || `ChatGPT (${identity.subject.slice(0, 8)})`,
          clientId: issuedClientId,
          issuer: discovery.issuer,
          subject: identity.subject,
          email: identity.email,
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
          idToken: tokens.id_token,
          scopes: grantedScopes,
          expiresAt: tokens.expires_in ? Date.now() + tokens.expires_in * 1000 : undefined,
          updatedAt: Date.now(),
          status: planEnabled ? "connected" : "missing_plan_permission",
        };
        await upsertAccount(account, true);
        cleanupActiveAttempt({
          attemptId,
          state: "completed",
          registrationId,
          ...(planEnabled ? {} : { error: "已登录 ChatGPT，但未授予套餐使用权限" }),
        });
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(renderCallbackHtml(
          true,
          planEnabled
            ? "授权已完成，请返回 Toonflow 继续使用。"
            : "已登录 ChatGPT，但未授予套餐使用权限。请返回 Toonflow 查看状态。",
        ));
      } catch (error) {
        const message = error instanceof Error ? error.message : "授权校验失败";
        cleanupActiveAttempt({ attemptId, state: "failed", error: message });
        res.writeHead(500, { "Content-Type": "text/html; charset=utf-8" });
        res.end(renderCallbackHtml(false, `${message}，请返回 Toonflow 重试。`));
      }
    })();
  });

  await new Promise<void>((resolveListen, rejectListen) => {
    server.once("error", rejectListen);
    server.listen(0, "127.0.0.1", () => resolveListen());
  });

  const port = (server.address() as AddressInfo).port;
  const redirectUri = `http://127.0.0.1:${port}/auth/callback`;
  const expiresAt = Date.now() + oauthTimeoutMs;
  const timeout = setTimeout(() => {
    if (activeAttempt?.attemptId === attemptId) {
      cleanupActiveAttempt({ attemptId, state: "failed", error: "授权超时，请重新连接" });
    }
  }, oauthTimeoutMs);
  timeout.unref();

  activeAttempt = {
    attemptId,
    state,
    nonce,
    codeVerifier,
    redirectUri,
    server,
    timeout,
    expiresAt,
    settled: false,
  };
  lastAttemptStatus = { attemptId, state: "authorizing", expiresAt };

  const authorizeUrl = new URL(discovery.authorization_endpoint);
  authorizeUrl.searchParams.set("client_id", dynamicClientId);
  authorizeUrl.searchParams.set("agent_name_hint", "Toonflow");
  authorizeUrl.searchParams.set("ext_agent_host_id", hostId);
  authorizeUrl.searchParams.set("response_type", "code");
  authorizeUrl.searchParams.set("resource", openaiResource);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("scope", requestedScopes.join(" "));
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("nonce", nonce);
  authorizeUrl.searchParams.set("code_challenge_method", "S256");
  authorizeUrl.searchParams.set("code_challenge", codeChallenge);

  return { attemptId, authorizeUrl: authorizeUrl.toString(), expiresAt };
}

async function refreshChatgptToken(account: ChatgptAccount, signal?: AbortSignal) {
  if (!account.refreshToken) {
    throw Object.assign(new Error("缺少刷新令牌，请重新授权"), { status: 401 });
  }
  const discovery = await getOidcDiscovery(signal);
  const body = new URLSearchParams({
    grant_type: "refresh_token",
    client_id: account.clientId,
    refresh_token: account.refreshToken,
    resource: openaiResource,
  });
  const response = await fetch(discovery.token_endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: body.toString(),
    redirect: "error",
    signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(20_000)]) : AbortSignal.timeout(20_000),
  });
  if (!response.ok) {
    const errorPayload = await response.json().catch(() => null) as { error?: unknown } | null;
    const oauthError = typeof errorPayload?.error === "string" ? errorPayload.error : "";
    if (oauthError === "invalid_grant" || oauthError === "invalid_refresh_token") {
      await clearAccountTokens(account.registrationId, "reauth_required");
      throw Object.assign(new Error("ChatGPT 登录已过期或被撤销，请重新授权"), { status: 401, code: oauthError });
    }
    throw Object.assign(new Error(`ChatGPT 令牌刷新失败（HTTP ${response.status}）`), { status: response.status });
  }
  const tokens = tokenResponseSchema.parse(await response.json());
  return {
    accessToken: tokens.access_token,
    refreshToken: tokens.refresh_token,
    idToken: tokens.id_token,
    expiresAt: tokens.expires_in ? Date.now() + tokens.expires_in * 1000 : undefined,
  };
}

setRefreshTokenHandler(refreshChatgptToken);

export async function disconnectChatgptAccount(registrationId?: string): Promise<{ remoteRevoked: boolean }> {
  const account = registrationId
    ? await getAccountByRegistrationId(registrationId)
    : await getActiveAccount();
  if (!account) return { remoteRevoked: false };

  let remoteRevoked = false;
  if (account.refreshToken) {
    try {
      const discovery = await getOidcDiscovery();
      if (discovery.revocation_endpoint) {
        const body = new URLSearchParams({
          token: account.refreshToken,
          token_type_hint: "refresh_token",
          client_id: account.clientId,
        });
        const response = await fetch(discovery.revocation_endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: body.toString(),
          redirect: "error",
          signal: AbortSignal.timeout(10_000),
        });
        remoteRevoked = response.ok;
      }
    } catch {
      remoteRevoked = false;
    }
  }
  await clearAccountTokens(account.registrationId, "disconnected");
  return { remoteRevoked };
}
