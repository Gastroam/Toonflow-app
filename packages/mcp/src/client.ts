import { Client, SSEClientTransport, StreamableHTTPClientTransport, UnauthorizedError, auth, discoverOAuthServerInfo, exchangeAuthorization, registerClient, startAuthorization, validateAuthorizationResponseIssuer, validateClientMetadataUrl } from "@modelcontextprotocol/client";
import type { OAuthClientMetadata, OAuthClientProvider, OAuthDiscoveryState, OAuthServerInfo, StoredOAuthClientInformation, StoredOAuthTokens } from "@modelcontextprotocol/client";

export { auth, discoverOAuthServerInfo, exchangeAuthorization, registerClient, startAuthorization, validateAuthorizationResponseIssuer, validateClientMetadataUrl };
export type { OAuthClientMetadata, OAuthClientProvider, OAuthDiscoveryState, OAuthServerInfo, StoredOAuthClientInformation, StoredOAuthTokens };
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";
import { z } from "zod";

const textSchema = z.string().max(8192).refine(value => !value.includes("\0"), "不能包含空字符");
const valuesSchema = z.record(z.string().min(1).max(256), textSchema);
const serverFields = {
  id: z.uuid().optional(),
  name: z.string().trim().min(1).max(100),
  enabled: z.boolean(),
};
const urlSchema = z.url().max(8192).refine(value => {
  const url = new URL(value);
  return ["http:", "https:"].includes(url.protocol) && !url.username && !url.password;
}, "MCP 地址必须是 HTTP 或 HTTPS，账号和密码请填写到请求头");

export const mcpServerSchema = z.discriminatedUnion("transport", [
  z.strictObject({
    ...serverFields, transport: z.literal("stdio"),
    command: textSchema.refine(value => !!value.trim(), "请填写启动命令"),
    args: z.array(textSchema).max(256).optional(),
    env: valuesSchema.refine(values => Object.keys(values).every(key => !/[=\0]/.test(key)), "环境变量名称无效").optional(),
    cwd: textSchema.optional(),
  }),
  z.strictObject({
    ...serverFields, transport: z.enum(["http", "sse"]),
    url: urlSchema,
    headers: valuesSchema.refine(values => {
      try { new Headers(values); return true; } catch { return false; }
    }, "请求头名称或内容无效").optional(),
    // ACT (MCP-AUTH-1): OAuth es aditivo y excluyente con headers estáticos de
    // autoridad. Sin credenciales en este objeto: los tokens viven solo en el
    // almacén sellado del host, nunca en la configuración exportable.
    auth: z.strictObject({
      type: z.literal("oauth"),
      clientMetadataUrl: z.url().max(2048).refine(value => value.startsWith("https://") || /^http:\/\/(127\.0\.0\.1|localhost|\[::1\])(:\d+)?\//.test(value), "OAuth 客户端元数据地址必须是 HTTPS（本机回环测试环境除外）").optional(),
      scopes: z.array(z.string().trim().min(1).max(128)).max(32).optional(),
    }).optional(),
    exposure: z.enum(["off", "readOnly", "all"]).optional(),
    // ACT (MCP-UX-1): tools auto-discover after enable+login. A non-empty
    // authorizedTools remains an owner-saved advanced allowlist restriction.
    authorizedTools: z.array(textSchema).max(512).optional(),
    // ACT (MCP-AUTH-1b §A, kept for destructive): tools declared destructive
    // always require this explicit list; a non-empty list also restricts
    // consequential tools to those listed. Empty/missing = automatic.
    operationAuthorizedTools: z.array(textSchema).max(512).optional(),
  }).refine(value => !(value.auth && value.headers && Object.keys(value.headers).length),
    "OAuth 与静态请求头不能同时用于鉴权，请二选一")
    .refine(value => {
      // ACT (MCP-AUTH-1a §E): OAuth remoto exige HTTPS; solo el loopback local
      // (entornos de prueba explícitos) puede usar HTTP.
      if (!value.auth) return true;
      const url = new URL(value.url);
      return url.protocol === "https:" || ["127.0.0.1", "localhost", "[::1]", "::1"].includes(url.hostname);
    }, "OAuth 连接必须使用 HTTPS（仅本机回环测试环境例外）"),
]);

export type McpServerConfig = z.infer<typeof mcpServerSchema>;
export type SavedMcpServer = McpServerConfig & { id: string };

export function getMcpError(error: unknown, server: McpServerConfig) {
  let message = error instanceof Error ? error.message : String(error);
  const secrets = Object.values(server.transport === "stdio" ? server.env ?? {} : server.headers ?? {});
  for (const secret of secrets) {
    if (secret) message = message.replaceAll(secret, "[REDACTED]");
    const token = secret.match(/^(?:Bearer|Basic)\s+(.+)$/i)?.[1];
    if (token) message = message.replaceAll(token, "[REDACTED]");
  }
  return message
    .replace(/\bBearer\s+[A-Za-z0-9\-._~+/=]{8,}/gi, "Bearer [REDACTED]")
    .replace(/https?:\/\/[^\s"'<>]+/g, value => {
      try { const url = new URL(value); url.search = ""; url.hash = ""; return url.href; } catch { return value; }
    }).slice(0, 2000);
}

export function isMcpUnauthorized(error: unknown): boolean {
  return error instanceof UnauthorizedError;
}

export async function connectMcpServer(server: McpServerConfig, authProvider?: OAuthClientProvider) {
  // ACT (MCP-AUTH-1 §D): sin sesión interactiva no se inicia ningún flujo de
  // autorización desde una conexión ordinaria (tampoco desde el agente).
  // El login lo inicia el propietario desde la tarjeta del conector.
  if (authProvider) {
    const existing = await (async () => authProvider.tokens())().catch(() => undefined);
    if (!existing?.access_token) throw new UnauthorizedError("OAuth bearer token required: inicia sesión con el navegador desde la tarjeta del conector");
  }
  const transport = server.transport === "stdio"
    ? new StdioClientTransport({ command: server.command, args: server.args, env: server.env, cwd: server.cwd || undefined, stderr: "pipe" })
    // ACT (MCP-AUTH-1a §C): sin step-up automático de scopes. Ante un 403
    // insufficient_scope el transporte lanza en vez de re-autorizar solo.
    : server.transport === "sse"
      ? new SSEClientTransport(new URL(server.url), { requestInit: { headers: server.headers }, authProvider, ...(authProvider ? { maxStepUpRetries: 0 } : {}) })
      : new StreamableHTTPClientTransport(new URL(server.url), { requestInit: { headers: server.headers }, authProvider, ...(authProvider ? { onInsufficientScope: "throw" as const } : {}) });
  let stderr = "";
  if (transport instanceof StdioClientTransport) {
    transport.stderr?.on("data", chunk => { stderr = `${stderr}${String(chunk)}`.slice(-2000); });
  }
  const client = new Client({ name: "toonflow", version: "0.0.0" });
  let timer: ReturnType<typeof setTimeout> | undefined;
  const close = async () => {
    let closeTimer: ReturnType<typeof setTimeout> | undefined;
    try {
      if (transport instanceof StreamableHTTPClientTransport) {
        await Promise.race([
          transport.terminateSession().catch(() => {}),
          new Promise<void>(resolve => { closeTimer = setTimeout(resolve, 1000); }),
        ]);
      }
    } finally {
      clearTimeout(closeTimer);
      await client.close();
    }
  };
  try {
    await Promise.race([
      client.connect(transport, { timeout: 15_000 }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("MCP 连接超时（15 秒），请检查启动命令或服务地址")), 15_000);
      }),
    ]);
    return { client, close };
  } catch (error) {
    await client.close().catch(() => {});
    const message = getMcpError(error, server);
    throw new Error(`${message}${stderr.trim() ? `\n${getMcpError(stderr.trim(), server)}` : ""}`);
  } finally {
    clearTimeout(timer);
  }
}
