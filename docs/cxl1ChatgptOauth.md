# CXL-1.0 — 原生 ChatGPT OAuth 语言模型提供方架构与兼容性检查

**分支：** `feature/cxl-1-chatgpt-oauth`  
**起始基线 SHA：** `872541458b9532d66a82988f360ee618d6226af1`  
**目标范围：** 个人本地可控桌面工作站（独立模式，非多租户 SaaS）

---

## 1. 现有语言模型与 Agent 链路盘点

经检索仓库内所有 `getConfiguredProviders`、`getConfiguredModel`、`listAiModels`、`streamAi`、`createAgentModel`、`configureAgentRequests`、`setRuntimeApiKey`、`openai-responses`、`customProviders` 与 `requireDirectModelAccess` 调用方，确认所有语言模型推理均通过以下共享基础设施：

1. **配置与目录解析 (`apps/server/src/utils/ai/provider.ts`, `index.ts`, `models.ts`)**
   - `getConfiguredProviders()` 读取 `settings.customProviders` 与 `settings.toonflowProvider`（通过 `conf` 持久化于 `<TOONFLOW_DATA_DIR>/settings.json`）。
   - `getConfiguredModel(providerId, modelId)` 在非多租户模式下从 `getConfiguredProviders()` 解析提供方与模型。
   - `listAiModels()` 为前端模型选择器（含插件节点 `packages/nodeScaffold/src/nodeAi.ts`）提供统一的公开模型目录（不含 `apiKey` 与 `apiUrl`）。
2. **HTTP 推理与流式输出 (`apps/server/src/routes/ai/generate.ts`, `utils/ai/index.ts`)**
   - `streamAi()` 统一通过 `@earendil-works/pi-ai` 的 `aiApis[protocol].streamSimple(...)` 发起流式请求，支持 `onPayload` 与自定义 `fetch` 钩子。
   - `createFileTransport()` (`utils/ai/files.ts`) 管理附件与 `Connection: close` / `AbortSignal` 传输策略。
3. **Agent 运行时 (`apps/server/src/agent/runtime/`)**
   - `createAgentModel()` (`model.ts`) 通过 `ModelRuntime.create({ credentials: new InMemoryCredentialStore(), modelsPath: null, refreshOnCreate: false })` 注册提供方，并支持 `runtime.registerNativeProvider` 的异步 `auth.apiKey.resolve` 钩子。
   - `configureAgentRequests()` (`requests.ts`) 统一拦截 `session.agent.streamFunction`，供主对话 (`index.ts`)、子 Agent (`subAgent.ts`)、单 Agent (`utils/singleAgent/index.ts`) 与 A2A (`agent/a2a/index.ts`) 共用。
   - `automations.ts` 管理后台定时任务，目前已在多租户模式下通过 `isEnabled()` 拦截。
4. **插件与节点路径**
   - 节点 (`packages/nodeScaffold/src/nodeAi.ts`) 通过 `/api/ai/models` 与 `/api/ai/generate` 接入；工具 (`utils/plugins/modelContext.ts`) 复用 `streamAi` 并受 `requireDirectModelAccess()` 约束。
   - 未发现绕过上述共享链路的独立语言推理旁路。

---

## 2. Pi AI (`0.85.1`) 与 OpenAI Responses 兼容性结论

检查 `apps/server/node_modules/@earendil-works/pi-ai/dist/api/openai-responses.js`：

1. `openAIResponsesApi().streamSimple` 内部构造 `OpenAI` 客户端并调用 `buildParams()`，随后执行 `options?.onPayload?.(params, model)`，再发起 `client.responses.create(params, requestOptions)`。
2. `buildParams()` 默认设置 `store: false`、`stream: true`，但会附带 `prompt_cache_key`、`prompt_cache_retention`（当 `cacheRetention === "long"` 且 `compat.supportsLongCacheRetention !== false`）、`max_output_tokens`（当 `compat.supportsMaxOutputTokens !== false`）、`temperature` 等字段。
3. **结论：** 无需替换 Pi AI 引擎。通过在 `streamAi()` 与 `configureAgentRequests()` 中复用 `onPayload`（针对保留 ID `"chatgpt"` 执行 `normalizeChatgptPayload()` 清理不兼容字段并强制 `store: false, stream: true`）以及自定义 `fetch`（动态注入有效 OAuth Access Token、校验 `https://api.openai.com/v1/responses` 目标并禁止重定向 `redirect: "error"`），即可满足官方 Sign in with ChatGPT (SIWC) 契约。

---

## 3. OpenAI Sign in with ChatGPT (SIWC) 规范验证

已实测 `https://auth.openai.com/.well-known/openid-configuration`，返回如下核心端点与能力：

- `issuer`: `https://auth.openai.com`
- `authorization_endpoint`: `https://auth.openai.com/api/accounts/authorize`
- `token_endpoint`: `https://auth.openai.com/api/accounts/oauth/token`
- `revocation_endpoint`: `https://auth.openai.com/api/accounts/oauth/revoke`
- `jwks_uri`: `https://auth.openai.com/.well-known/jwks.json`
- `id_token_signing_alg_values_supported`: `["RS256"]`

初始注册参数：`client_id=dynamic_agent_client`、`agent_name_hint=Toonflow`、`ext_agent_host_id=urn:uuid:<uuid>`、`response_type=code`、`resource=https://api.openai.com/v1`、`scope=openid profile email offline_access resource.invoke chatgpt.tokens.use.direct`、`code_challenge_method=S256`、随机 `state` 与 `nonce`、以及固定绑定 `127.0.0.1` 的回环回调 `http://127.0.0.1:<port>/auth/callback`。

ID Token 验签需验证 RS256 签名（JWKS）、`iss`、`aud`（对应签发的 `client_id`）、`exp`/`iat` 与 `nonce`。为避免自实现 JWT 验签算法，服务端引入轻量标准库 `jose`。

---

## 4. 安全与隔离边界

1. **保留提供方 ID**：`providerId = "chatgpt"`，在 `settings/save.ts`、`customProviders` 校验与前端语言模型列表均禁止创建、覆盖或删除。
2. **凭据隔离**：
   - 宿主标识与账号凭据持久化于 `<TOONFLOW_DATA_DIR>/chatgpt/host.json` 与 `accounts.json`，使用 `@toonflow/file` 的 `writeAtomic` 原子写入并设置 `0o600` 权限，校验非符号链接。
   - `accessToken`、`refreshToken`、`idToken`、PKCE `code_verifier` 严禁进入 `settings.json`、`customProviders`、`/api/settings/get`、`/api/ai/models`、前端 Store 或日志。
3. **运行时边界（Fail-Closed）**：
   - 多租户模式（`isEnabled()`）下显式拒绝 ChatGPT OAuth 连接与推理。
   - 桌面远端连接（`connection.remote` / 设备互联 `isMobileLinkRequest(req)`）与后台自动化任务（`automations.ts`）、MCP/A2A 外部触发均禁止使用 ChatGPT 订阅推理。
   - 独立服务端（`apps/server/src/index.ts`）未绑定仅限本机地址且开放 CORS，CXL-1 阶段仅在受控本地运行时下允许发起 OAuth。
4. **网络出口锁定**：
   - OIDC 发现与令牌交换仅允许 `https://auth.openai.com`；模型目录与推理仅允许 `https://api.openai.com/v1/models` 与 `https://api.openai.com/v1/responses`，禁止用户覆盖 `apiUrl` 或重定向。

---

## 5. 独立本地运行的托管依赖清单（CXL-2 参考）

按「个人创意工作站」范围修订，记录以下当前阻碍完全脱离托管基础设施运行的耦合点（CXL-1 暂不重构，留待 CXL-2 处理）：

1. **Toonflow 账号与在线供应商目录**：`apps/server/src/utils/ai/provider.ts` (`toonflowAccount` / `toonflowProvider`)、`utils/channel/`（在线读取内置供应商、账号、市场与钱包）及前端 `languageModel/index.vue` 中固定渲染的 `<toonflowProviderCard />`。
2. **多租户网关与直连门禁**：`utils/multiTenant/gateway.ts` 及散落在本地模型/工具中的 `requireDirectModelAccess()` 检查。
3. **启动与设置结构**：`settings/save.ts` 与 `conf/index.ts` 中针对 `toonflowProvider` 的联动清理逻辑。

---

## 6. 最小可行实现范围（CXL-1.1 / Gate A）

1. `apps/server` 引入 `jose` 用于 OIDC ID Token JWKS 验签。
2. 新增 `apps/server/src/utils/ai/chatgpt/`：
   - `credentials.ts`：持久化 `hostId` (`urn:uuid:...`) 与账号记录（`accounts.json`），提供原子读写、状态脱敏导出、有效 Access Token 解析与并发刷新锁。
   - `auth.ts`：OIDC 发现校验、PKCE/state/nonce 生成、`127.0.0.1` 临时回调监听、回调 `client_id` 提取、Token 交换、`jose` ID Token 验签与作用域检查。
   - `models.ts`：`GET https://api.openai.com/v1/models` 订阅目录获取。
   - `responses.ts`：`normalizeChatgptPayload()` 与受限 `fetch`（锁定 `https://api.openai.com/v1/responses`、禁止重定向、实时注入 Bearer Token），接入 `streamAi` 进行端到端流式推理验证。
3. 新增最小本地受控路由（并执行 `bun run routes`）以触发浏览器授权、查看脱敏状态、发现模型并验证真实推理，完成后在 **Gate A** 停止并汇报。
