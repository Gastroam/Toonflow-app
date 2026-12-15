# CXL-2 — Native Media Models and Creative MCP Integration

## 1. Baseline and Disposition

- **Repository:** `Gastroam/Toonflow-app`
- **Target branch:** `feature/cxl-2-media-mcp-integration`
- **Starting SHA:** `872541458b9532d66a82988f360ee618d6226af1` (clean `master`)
- **Preserved CXL-1 candidate:** `feature/cxl-1-chatgpt-oauth` at `13e66de1ea146cade77dfec4a5a6935b1543c009` (Gate A suspended due to external ChatGPT account eligibility blocker; no implementation defect observed)
- **Target product:** Personally controlled Toonflow desktop creative workstation (Bun, TypeScript, Express, Vue 3, Element Plus, Electrobun)

## 2. Existing Architecture Inspection

### 2.1 Native Media Provider System (`packages/providers`, `apps/server/src/utils/media/provider.ts`)

- **Local installation and execution:** Custom media providers are `.ts` modules stored locally under the server data directory and executed inside a `node:vm` `SourceTextModule` sandbox via `loadMediaProviderSource()` (`apps/server/src/utils/media/provider.ts`).
- **Independence from Toonflow.net:** When `modelGateway.enabled()` is `false` (standalone/desktop personal workstation), `listMediaModels()` (`apps/server/src/utils/media/generation.ts`), `getMediaPrice()`, `getProviderBalance()` (`apps/server/src/utils/media/billing.ts`), and `generateMedia()` run **100% locally** without a Toonflow account or subscription. The `"toonflow"` built-in account provider is only exposed when `getAccountProvider()` is present.
- **Provider contract (`packages/providers/types.d.ts`):**
  - `generateImage(request: ImageRequest) => Promise<MediaAsset[]>`
  - `generateVideo(request: VideoRequest) => Promise<MediaAsset[]>`
  - `generateAudio(request: AudioRequest) => Promise<MediaAsset[]>`
  - `getPrice?(request: ProviderPriceRequest) => Promise<ProviderPrice | null>`
  - `getBalance?() => Promise<ProviderBalance>`
  - `resumeTask?(data: ProviderTaskData) => Promise<MediaAsset[]>`
- **Host-injected tools (`this.tool`):**
  - `fetch`, `errorMessage` (auto-redacts secrets from config and URL query params), `hash`, `image` (`Bun.Image`)
  - `media.inspectImage` / `media.resizeImage`
  - `audio.convert` (in-memory WAV trim/resample and `lamejs` MP3 encoding via `apps/server/src/utils/media/audioProcessor.ts`)
  - `ffmpeg()` (workspace-scoped `@renmu/fluent-ffmpeg` factory)
  - `terminal(command, options)` (desktop-only, `!isEnabled()`, requires `allowTerminal: true` user confirmation on install/save)

### 2.2 Task Persistence, Billing, and Asset Ingestion

- **Media generation & asset pipeline (`apps/server/src/utils/media/generation.ts`):**
  - `generateMedia()` enforces prompt validation, reads workspace reference files (`readReference`, 100 MB cap, MIME sniffing), calls the provider's `generate*` method, validates returned `MediaAsset` (`url`, `base64`, or `binary`), and atomically writes outputs to `<cwd>/assets/generated/<mediaType><id>.<ext>` via `writeWorkspaceFile` under `lockWorkspaceFiles`.
- **Task recovery (`apps/server/src/utils/media/tasks.ts`):**
  - Persists task records under `<dirname(conf.path)>/mediaTasks/workspace<hash>/task<id>.json` (`0o700` directory, symlink-checked).
  - `saveTaskData()` validates JSON via `parseTaskData()` (`apps/server/src/utils/media/provider.ts`), rejecting keys matching `secretFields` (`apiKey`, `token`, `authorization`, `cookie`, etc.), `Bearer ...` strings, URLs with userinfo, or values containing configured secrets.
  - Externalizes >4 KB base64 blobs into `media<sha256>.bin` with hash verification.
  - `resumeTask` reuses `checkpoint.providerData` without re-submitting `generate*`, preventing duplicate charges on interrupted polling.
- **Billing & cost controls (`apps/server/src/utils/media/billing.ts`):**
  - `getProviderPrice()` caches read-only quotes for 30s (`fresh` bypasses cache).
  - `getProviderBalance()` and `balanceEvents` provide per-account SSE balance updates.
- **Workspace assets (`apps/server/src/routes/assets/*`):**
  - Ordinary project files under the workspace (`save.ts`, `list.ts`, `read.ts`, `mkdir.ts`, `rename.ts`, `remove.ts`) require no LLM or agent conversation.

### 2.3 MCP Client and Server Lifecycle (`packages/mcp/src/client.ts`, `apps/server/src/utils/mcp/servers.ts`)

- **Transports supported:** `stdio` (`StdioClientTransport`), `http` (`StreamableHTTPClientTransport`), and `sse` (`SSEClientTransport`).
- **Configuration & importer:** `importMcpServers()` accepts standard `{ mcpServers: { ... } }` JSON, arrays, or single server objects (`streamable-http` normalized to `http`). Stored in `conf` (`settings.json` under `mcpServers`).
- **Agent tool exposure:** `createMcpAgentTools()` connects enabled servers lazily, maps each MCP tool to a Pi `ToolDefinition` (`mcp_<name>_<hash>`), caps text responses at `DEFAULT_MAX_BYTES` (50 KB), and treats `result.isError` as a thrown error.
- **Credential & security boundaries:**
  - `getMcpError()` redacts values from `server.env` / `server.headers` and strips URL query/hash strings.
  - **Finding:** `GET /api/mcp/servers/list` (`apps/server/src/routes/mcp/servers/list.ts`) returns raw `headers` and `env` when `isLocalWorkspaceRequest(req)` is `true` (so the local settings UI can edit them), while stripping them for non-local requests. Secrets in `mcpServers` therefore reside in `settings.json` and are visible to the local UI.
  - **Limitation:** `connectMcpServer()` only passes `requestInit: { headers }` to `StreamableHTTPClientTransport`; it does **not** implement an MCP OAuth `authProvider` lifecycle.

### 2.4 Toonflow Hosted-Service Dependencies

- **Independent local operation works today for:** Custom media providers (`addMediaProvider`, `generateMedia`, `listMediaModels`), MCP servers (`stdio`, `http`, `sse`), and workspace asset management (`assets/*`).
- **Hosted dependencies remain only in optional paths:**
  - `GET /api/providers/builtin/list` and `/source` (`apps/server/src/routes/providers/builtin/*`) call `u.channel.getChannel().getVendors(...)` (remote catalog for one-click built-in vendor templates and upgrade checks). Offline failure in `useBuiltinUpgrades` is non-fatal.
  - `"toonflow"` account provider and `modelGateway` (`apps/server/src/utils/multiTenant/gateway.ts`) require Toonflow hosted login/credits when enabled.

---

## 3. CXL-2.1 Google Flow MCP Qualification (`gflow-cli`)

- **Executable:** `/home/aleks/.local/bin/gflow`
- **Version:** `gflow, version 0.116.0` (community-maintained CLI, not an official Google API)
- **Transport tested:** `stdio` via Toonflow's `connectMcpServer()` with `args: ["mcp", "run", "--no-spend"]`
- **Observed `--no-spend` behavior:** Confirmed in `gflow mcp run --help` and live `tools/list`. `--no-spend` omits all credit-spending generation tools (`image` and `video` generation, `face_prompt` character generation) from `tools/list`, exposing **28** read-only/utility tools (`gflow_auth_status`, `gflow_list_models`, `gflow_get_credits`, `gflow_list_projects`, `gflow_list_tools`, `gflow_character_list`, `gflow_check_media`, `gflow_voice_tts`, etc.).
- **Live read-only tool results (no spend, no cookies/tokens logged):**
  - `gflow_auth_status`: `status: "authenticated"`, active profile present, `wire: { status: "store_unreadable", build: null }`.
  - `gflow_list_models`: Returned live/cached catalog including image models `NARWHAL` (Nano Banana 2.1, `ref_cap: 10`), `GEM_PIX_2` (Nano Banana Pro, `ref_cap: 10`), `IMAGEN_3_5` (Imagen 4, `ref_cap: 3`), `HARBOR_SEAL` (Nano Banana 2 Lite, `ref_cap: 3`), `BELUGA_THINKING_MED` (Nano Banana 3, `ref_cap: 14`), image aspect ratios (`9:16`, `16:9`, `1:1`, `4:3`, `3:4`), and video models (`omni_flash`, etc.).
  - `gflow_list_projects`: `status: "ok"`, `count: 0`, `projects: []`.
  - `gflow_get_credits`: Returned `isError: true` (`UiModeUnavailableError`) because `wire.status === "store_unreadable"` in this headless session (`DISPLAY` / `WAYLAND_DISPLAY` unset), causing `gflow` to attempt a headed browser fallback. Setting `GFLOW_CLI_BROWSER_VISIBILITY=headless` or running inside a desktop display session is required for browser-backed credit checks.
  - **Lifecycle:** Initialized, called multiple tools, closed cleanly, reconnected, and re-listed 28 tools with zero errors.
  - **Conclusion:** Toonflow's existing `packages/mcp/src/client.ts` and `apps/server/src/utils/mcp/servers.ts` require **no runtime changes** for Google Flow MCP (`--no-spend`).

---

## 4. Provider and MCP Capability Matrix

| Provider / Integration | Verified Functionality (Gate A) | Proposed Implementation (Next Gates) | External Dependencies | Blocked / Unsupported Capabilities |
|---|---|---|---|---|
| **Google Flow MCP (`gflow-cli`)** | `stdio` connection via `connectMcpServer`; `--no-spend` hides spend tools; 28 tools discovered; `gflow_auth_status`, `gflow_list_models`, `gflow_list_projects` succeed; reconnect clean | Gate A complete with zero runtime edits. Optionally document `GFLOW_CLI_BROWSER_VISIBILITY=headless` when headless | `gflow` `0.116.0` (`~/.local/bin/gflow`), authenticated Google Flow profile | `gflow_get_credits` failed in headless env (`UiModeUnavailableError`, no `DISPLAY`); `wire.status: store_unreadable` |
| **Nano Banana Image Provider** | Native `ProviderDefinition` (`generateImage`, `this.tool.terminal` or official Gemini HTTP API) & `imageGenerationNode` verified | Smallest path: native `.ts` media provider (`generateImage`, `getPrice`, `getBalance`) wrapping either authorized Gemini Image API (`fetch`) or `gflow` CLI (`terminal` with `--max-credits` / quote check) | Owner authorization + Gemini API key or desktop `gflow` session | Live generation not executed in Gate A (no spend authorized) |
| **Google Flow Video Provider** | Native `generateVideo`, `saveTaskData`, `resumeTask`, `getPrice` contracts verified in `provider.ts` & `tasks.ts` | Native `.ts` media provider (`generateVideo` + `saveTaskData` + `resumeTask`) with pre-submit quote confirmation and `--max-credits` enforcement | Owner authorization + active Flow/Veo access + credits | Live generation not executed in Gate A (no spend authorized) |
| **Google Stitch MCP** | Endpoint `https://stitch.googleapis.com/mcp` reachable (`HTTP 400` on empty unauth POST); `http` (`StreamableHTTPClientTransport`) + custom `headers` (`X-Goog-Api-Key`) supported by `client.ts` | Register via `importMcpServers` using `http` transport and `X-Goog-Api-Key` header; treat returned HTML/JS as untrusted; import approved screenshots via `assets/*` | Owner `STITCH_API_KEY` (`UNSET` in current env) | Live tool discovery & read calls `BLOCKED` pending `STITCH_API_KEY` |
| **Local ComfyUI MCP** | `stdio` MCP transport available; `comfyui_8188` unreachable (`000`) and `comfy`/`comfy-mcp` not installed in PATH | Connect `comfy-mcp` via `stdio` when installed; keep paid partner API nodes disabled | Local ComfyUI server + `comfy-mcp` package | `BLOCKED` (no local ComfyUI / `comfy-mcp` running in current env) |
| **ElevenLabs** | `https://api.elevenlabs.io/v1/mcp` reachable (`HTTP 401`, requires OAuth); `packages/mcp/src/client.ts` has no OAuth `authProvider` | Prefer native `.ts` HTTP API-key media provider (`generateAudio`) over MCP wrapper for deterministic `audioGenerationNode` workflows | Owner `ELEVENLABS_API_KEY` (`UNSET` in current env) | Hosted ElevenLabs MCP OAuth `BLOCKED` by missing MCP OAuth `authProvider` in `client.ts` |
| **Xiaomi MiMo TTS (P0)** | `generateAudio`, `this.tool.audio.convert` (WAV/MP3), and `audioGenerationNode` verified | Native `.ts` media provider targeting `https://api.xiaomimimo.com/v1/chat/completions` (`mimo-v2.5-tts`, `mimo-v2.5-tts-voicedesign`, `mimo-v2.5-tts-voiceclone`), non-streaming WAV decode -> `MediaAsset` | Owner `MIMO_API_KEY` (`UNSET` in current env) | Live generation not executed in Gate A |
| **Gemini TTS & Lyria (P0)** | `generateAudio` + `audioProcessor.ts` verified | Native `.ts` media provider using official Gemini `v1beta` Interactions API (`gemini-3.8-flash-tts`, `gemini-3.8-flash-lite-tts`) with single & two-speaker dialogue; separate music capability investigation for `lyria-3.5` / `lyria-3-clip-preview` | Owner `GEMINI_API_KEY` (`UNSET` in current env) | Live generation not executed in Gate A |

---

## 5. Smallest Native Implementation Paths (Post-Gate A)

1. **Native Media Providers (Image, Video, MiMo TTS, Gemini TTS, ElevenLabs):**
   - Implement as standalone local `.ts` media providers installed via `POST /api/providers/media/add` (no core server engine duplication).
   - Image/Video/Audio nodes (`packages/nodes/*GenerationNode`) automatically discover installed providers via `listMediaModels()` and persist results as ordinary workspace assets under `assets/generated/`.
   - Video provider must implement `getPrice`, `saveTaskData`, and `resumeTask` so interrupted tasks recover without duplicate charges.
2. **Voice Continuity & Dialogue Production (CXL-2.6.3 – CXL-2.6.4):**
   - Reuse `ProviderModel.voices`, `AudioRequest` (`voice`, `language`, `prompt` for performance style, `text` for exact script), and workspace asset metadata instead of building a parallel character/asset subsystem.
3. **MCP Integrations (Google Flow, Stitch, ComfyUI):**
   - Zero core MCP client modifications required for `stdio` (`gflow`, `comfy-mcp`) or API-key `StreamableHTTP` (`stitch.googleapis.com/mcp`).
   - Only `packages/mcp/src/client.ts` lacks OAuth `authProvider` support (defer unless hosted ElevenLabs MCP is specifically prioritized over a native ElevenLabs API-key media provider).

---

## 6. Gate A Verification Summary

- **Git:** `feature/cxl-2-media-mcp-integration` created cleanly from `master` (`872541458b9532d66a82988f360ee618d6226af1`); `feature/cxl-1-chatgpt-oauth` preserved at `13e66de1ea146cade77dfec4a5a6935b1543c009`.
- **Google Flow MCP:** Connected and disconnected cleanly via `connectMcpServer()` using `gflow mcp run --no-spend` (`0.116.0`), discovering 28 tools and executing `gflow_auth_status`, `gflow_list_models`, and `gflow_list_projects` without spending credits.
- **Google Stitch / ComfyUI / Audio APIs:** Endpoint reachability verified (`stitch_mcp=400`, `elevenlabs_mcp=401`, `comfyui_8188=UNREACHABLE`); API keys (`STITCH_API_KEY`, `GEMINI_API_KEY`, `MIMO_API_KEY`, `ELEVENLABS_API_KEY`) are currently unset in the environment.
- **No runtime source files modified; zero generation credits spent.**

---

## 7. CXL-2.B.2 (Gate F0 / F1.0) — Google Flow Native Image Provider Disposition

### 7.1 Technical Feasibility (Accepted at Gate F0)
- **Evaluated interfaces in `gflow-cli` `0.116.0`:**
  1. `gflow serve` local OpenAI-compatible HTTP API (`POST /v1/images/generations`, `POST /v1/images/edits`, `GET /v1/models`, `b64_json` responses, loopback `127.0.0.1` default, optional `GFLOW_DAEMON_TOKEN` Bearer auth).
  2. `gflow mcp run` (kept in `--no-spend` mode for agent safety).
  3. `gflow image gen` CLI (`this.tool.terminal`, desktop-only).
- **Flow image model matrix (`gflow models --json`):**
  - `NARWHAL` (`nano2`, Nano Banana 2.1, `ref_cap: 10`), `BELUGA_THINKING_MED` (`nano3`, Nano Banana 3, `ref_cap: 14`), `HARBOR_SEAL` (`nano2-lite`, Nano Banana 2 Lite, `ref_cap: 3`), `GEM_PIX_2` (`nano-pro`, Nano Banana Pro, `ref_cap: 10`), `IMAGEN_3_5` (`image4`, `ref_cap: 3`, exit `36` on `flow.google.com`).
  - Native resolution `1K`, 5 aspect ratios (`9:16`, `16:9`, `1:1`, `4:3`, `3:4`); `2k`/`4k` upscaling is separate (`gflow image upscale` via `batchexecute` `SPrCad`, 4K Ultra-tier-gated).
- **Known operational limitations:** `cancel.server: "no"`, `idempotent_submit: "no"`, no mask editing, no streaming, and per-model daily image quotas are not readable (`credits.balance` `992` applies to Veo video credits only).

### 7.2 F1.0 Permitted-Use Assessment & Block Decision
- **Distinction between technical feasibility and permitted access:** Google Flow does **not** provide an official public generation API. `gflow-cli` (`0.116.0`) documents (`gflow docs account-safety`, `image-upscale-recon`) that it automates `flow.google.com` using reverse-engineered `batchexecute` RPCs, headless Chrome reCAPTCHA token minting, and randomized interaction timing, carrying explicit WAF/reCAPTCHA (`WafRejectionError`, `PUBLIC_ERROR_UNUSUAL_ACTIVITY`, exit `10`) and account-terms risk.
- **Decision (F1.0):** Permitted upstream access without circumventing protective measures **cannot be established** from community-tool documentation alone. Therefore, **automated Google Flow image generation (`googleFlow.ts`) remains BLOCKED** in Toonflow.
- **Approved workflow:** Keep `googleFlow` MCP strictly in read-only `--no-spend` mode, use **manual Google Flow asset import** (download from Flow's official web UI -> import via Toonflow workspace/asset management), and use the official **`geminiMedia`** (`x-goog-api-key`) and **`xiaomiMimo`** providers for automated native generation.

> **Historical status notice (CXL-5.2b).** Sections 7.1–7.2 record the F1.0 assessment as it stood at that gate and are preserved unchanged. They are **not** the current state of the adapter. The subsequent gates (GF-1, GF-3, CXL-5.1) implemented the trusted local Google Flow provider behind an explicit runtime lock, and the current authorization model is [`isGoogleFlowGenerationAuthorized()`](../apps/server/src/utils/media/googleFlow.ts), which requires the locally enabled provider plus `TOONFLOW_GFLOW_GENERATION_AUTHORIZED=1` on a local desktop runtime. For the current accepted qualification record see [CXL-5.1 closure](cxl51Closure.md). Keep the five distinct concepts separate when reading either document: historical adapter qualification, currently installed `gflow` version, locally declared model capabilities, live-qualified combinations, and the runtime authorization state.

