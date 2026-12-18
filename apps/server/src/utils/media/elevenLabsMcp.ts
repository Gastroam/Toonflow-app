import { createHash, randomUUID } from "node:crypto";
import { join } from "node:path";
import { mkdir, rm, writeAtomic, writeFile } from "@toonflow/file";
import type { ProviderPrice, ProviderPriceRequest, ProviderTaskData, ProviderTools } from "@toonflow/providers";
import type { MediaModel } from "@toonflow/tools-scaffold/runtime";
import type { SavedMcpServer } from "@toonflow/mcp/client";
import { callMcpTool, effectiveExposure, isElevenLabsMcpServer, listMcpServers, primeMcpOAuthStore } from "@/utils/mcp/servers";
import { findFfprobe, probeAudioDuration } from "@/utils/media/timing";
import { reserveProductionBudget } from "@/agent/runtime/productionAuth";
import { detectMimeType } from "@/utils/media/priceReference";

// ACT (MCP-MEDIA-2): ruta ElevenLabs (MCP OAuth) como proveedor multimedia
// DIFERENCIADO del nativo ELV-1 (elevenLabs, API key). No comparte config ni
// readiness con el nativo: una sesión OAuth jamás marca el proveedor nativo
// como ready. Reutiliza el gestor MCP existente (sin cliente paralelo), el
// pipeline de adopción de generation.ts (devuelve el audio ya descargado como
// asset binario) y el patrón de presupuesto por operación de ELV-1/Google
// Flow, con su propia unidad: créditos MCP (nunca caracteres de la API key).
// Esta fase no produce alineación temporal: el esquema MCP de TTS inspeccionado
// no devuelve timestamps, y jamás se inventa un documento de timing.

export const elevenLabsMcpProviderId = "elevenLabsMcp";

const mcpVoiceRule = { type: "select", field: "voice", title: "Voz (descubrimiento MCP)", value: "" };
const mcpMaxCreditsRule = {
  type: "inputNumber", field: "maxCredits", title: "Presupuesto máximo por operación (créditos MCP)", value: null,
  props: { min: 0, step: 1, precision: 0, placeholder: "Obligatorio, ej. 100" },
};

export const elevenLabsMcpModels: { id: string; label: string; type: "audio"; rules: typeof mcpVoiceRule[] | (typeof mcpVoiceRule | typeof mcpMaxCreditsRule)[] }[] = [
  { id: "eleven_v4", label: "Eleven v4 (TTS, MCP OAuth)", type: "audio" as const, rules: [mcpVoiceRule, mcpMaxCreditsRule] },
  { id: "eleven_v3", label: "Eleven v3 (TTS, MCP OAuth)", type: "audio" as const, rules: [mcpVoiceRule, mcpMaxCreditsRule] },
  { id: "eleven_multilingual_v2", label: "Eleven Multilingual v2 (TTS, MCP OAuth)", type: "audio" as const, rules: [mcpVoiceRule, mcpMaxCreditsRule] },
  { id: "eleven_flash_v2_5", label: "Eleven Flash v2.5 (TTS, MCP OAuth)", type: "audio" as const, rules: [mcpVoiceRule, mcpMaxCreditsRule] },
  { id: "eleven_turbo_v2_5", label: "Eleven Turbo v2.5 (TTS, MCP OAuth)", type: "audio" as const, rules: [mcpVoiceRule, mcpMaxCreditsRule] },
];

const LIST_VOICES_TOOL = "creative_list_voices";
const GENERATE_SPEECH_TOOL = "creative_generate_speech";
const RUN_STATUS_TOOL = "creative_get_flow_run_status";
const REQUIRED_SCOPE = "text_to_speech";
const maxDownloadBytes = 100 * 1024 * 1024;
const pollDeadlineMs = 15 * 60_000;

function fail(message: string, status = 400, code?: string): never {
  throw Object.assign(new Error(message), { status, ...(code ? { code } : {}) });
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

function parseMaxCredits(value: unknown): number | null {
  if (typeof value === "number") return Number.isSafeInteger(value) && value >= 0 ? value : null;
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    const parsed = Number(value.trim());
    return Number.isSafeInteger(parsed) && parsed >= 0 ? parsed : null;
  }
  return null;
}

export function identifyElevenLabsMcpServer<T extends { transport: string; url?: string; auth?: unknown; enabled?: boolean }>(servers: T[]): T | undefined {
  const candidates = servers.filter(server => isElevenLabsMcpServer(server as unknown as Parameters<typeof isElevenLabsMcpServer>[0]));
  return candidates.find(server => server.enabled !== false) ?? candidates[0];
}

export interface ElevenLabsMcpRouteState {
  server?: SavedMcpServer & { authStatus?: string; grantedScopes?: string };
  authenticated: boolean;
  grantedScopes: string;
  exposureOff: boolean;
  accessAuthorized: string[];
  operationAuthorized: string[];
}

export async function getElevenLabsMcpRouteState(connectorIdOverride?: string): Promise<ElevenLabsMcpRouteState> {
  await primeMcpOAuthStore().catch(() => undefined);
  const servers = listMcpServers() as (SavedMcpServer & { authStatus?: string; grantedScopes?: string })[];
  const server = connectorIdOverride
    ? servers.find(item => item.id === connectorIdOverride)
    : identifyElevenLabsMcpServer(servers);
  const remote = server && server.transport !== "stdio" ? server : undefined;
  return {
    server,
    authenticated: server?.authStatus === "connected",
    grantedScopes: server?.grantedScopes ?? "",
    // MCP-UX-1: exposure defaults to AUTO once the owner saves+enables+
    // authenticates the connector; only an explicit "off" locks the route.
    exposureOff: !remote || effectiveExposure(remote) === "off",
    accessAuthorized: remote?.authorizedTools ?? [],
    operationAuthorized: remote?.operationAuthorizedTools ?? [],
  };
}

export function elevenLabsMcpReadiness(state: ElevenLabsMcpRouteState, voicesVerified?: boolean): { readiness: NonNullable<MediaModel["readiness"]>; readinessReason?: string } {
  const server = state.server;
  if (!server) return { readiness: "unconfigured", readinessReason: "Sin conector MCP de ElevenLabs: añade el servidor MCP OAuth de ElevenLabs en Ajustes para usar esta ruta." };
  if (!server.enabled) return { readiness: "locked", readinessReason: "Conector MCP de ElevenLabs desactivado en Ajustes." };
  if (!state.authenticated) return { readiness: "locked", readinessReason: "MCP OAuth sin autenticar: inicia sesión desde la tarjeta del conector. La autenticación no concede gasto ni expone herramientas." };
  if (!state.grantedScopes.split(/\s+/).filter(Boolean).includes(REQUIRED_SCOPE)) {
    return { readiness: "locked", readinessReason: `Scope insuficiente: la sesión concede «${state.grantedScopes || "ninguno"}» y esta ruta requiere ${REQUIRED_SCOPE}. Re-autentícate con ese scope explícito; no se amplía automáticamente.` };
  }
  if (state.exposureOff) return { readiness: "locked", readinessReason: "Exposición desactivada explícitamente en el conector MCP (restricción avanzada del propietario): actívala en Ajustes para usar esta ruta." };
  // MCP-UX-1: tools are auto-discovered/available after connect+auth+enable.
  // An explicit non-empty allowlist saved by the owner remains an advanced
  // restriction and is honored; empty/missing means automatic. The
  // operation tier is the media pipeline itself (mandatory estimate +
  // per-operation maxCredits), never a generic-agent bypass: generation
  // tools stay off the generic MCP route (servers.ts §E).
  const missingAccess = state.accessAuthorized.length
    ? [GENERATE_SPEECH_TOOL, RUN_STATUS_TOOL].filter(name => !state.accessAuthorized.includes(name))
    : [];
  if (missingAccess.length) {
    return { readiness: "locked", readinessReason: `Restricción avanzada del propietario: la allowlist del conector no incluye ${missingAccess.join(", ")}.` };
  }
  if (voicesVerified) return { readiness: "ready", readinessReason: "Ruta MCP verificada (descubrimiento de voces correcto). Cada generación exige estimación y presupuesto en créditos (maxCredits) por operación." };
  return { readiness: "authUnknown", readinessReason: "Herramientas autorizadas; descubrimiento de voces no verificado todavía. Cada generación exige estimación y presupuesto en créditos (maxCredits) por operación." };
}

function payloadOf(result: Awaited<ReturnType<typeof callMcpTool>>): Record<string, unknown> {
  if (result.structuredContent && typeof result.structuredContent === "object" && !Array.isArray(result.structuredContent)) {
    return result.structuredContent as Record<string, unknown>;
  }
  for (const part of result.content ?? []) {
    if (part.type === "text") {
      try {
        const parsed: unknown = JSON.parse(part.text);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as Record<string, unknown>;
      } catch { /* siguiente parte */ }
    }
  }
  return {};
}

export interface McpVoice { title: string; voice: string; category?: string; language?: string }
const voicesCache = new Map<string, { at: number; value: { voices: McpVoice[]; hasMore: boolean; nextCursor?: string; totalCount?: number } }>();

const mcpVoiceCategories = ["professional", "famous", "high_quality"] as const;

export async function searchElevenLabsMcpVoices(options: { search?: string; languages?: string[]; voiceCategory?: string; pageSize?: number; cursor?: string; signal?: AbortSignal; connectorId?: string } = {}): Promise<{ voices: McpVoice[]; hasMore: boolean; nextCursor?: string; totalCount?: number }> {
  const state = await getElevenLabsMcpRouteState(options.connectorId);
  const server = state.server;
  if (!server) fail("Sin conector MCP de ElevenLabs configurado", 400);
  const voiceCategory = options.voiceCategory && (mcpVoiceCategories as readonly string[]).includes(options.voiceCategory) ? options.voiceCategory : undefined;
  const cacheKey = createHash("sha256").update(JSON.stringify([
    server!.id, state.grantedScopes, state.exposureOff, state.accessAuthorized, options.search ?? "", options.languages ?? [], voiceCategory ?? "", options.pageSize ?? 100, options.cursor ?? "",
  ])).digest("hex");
  const cached = voicesCache.get(cacheKey);
  if (cached && Date.now() - cached.at < 5 * 60_000) return cached.value;
  const payload = payloadOf(await callMcpTool(server!.id, LIST_VOICES_TOOL, {
    ...(options.search ? { search: options.search } : {}),
    ...(options.languages?.length ? { languages: options.languages } : {}),
    ...(voiceCategory ? { voice_category: voiceCategory } : {}),
    page_size: Math.min(Math.max(options.pageSize ?? 100, 1), 100),
    ...(options.cursor ? { cursor: options.cursor } : {}),
  }, options.signal));
  const voices: McpVoice[] = (Array.isArray(payload.voices) ? payload.voices : []).flatMap(item => {
    const voice = record(item);
    const labels = record(voice.labels);
    return typeof voice.voice_id === "string" && typeof voice.name === "string"
      ? [{
          title: voice.name, voice: voice.voice_id,
          category: typeof voice.category === "string" ? voice.category : undefined,
          language: typeof labels.language === "string" ? labels.language : undefined,
        }]
      : [];
  });
  const value = {
    voices, hasMore: payload.has_more === true,
    nextCursor: typeof payload.next_cursor === "string" ? payload.next_cursor : undefined,
    totalCount: typeof payload.total_count === "number" ? payload.total_count : undefined,
  };
  if (voicesCache.size >= 16) voicesCache.delete(voicesCache.keys().next().value!);
  voicesCache.set(cacheKey, { at: Date.now(), value });
  return value;
}

export async function listElevenLabsMcpMediaModels(connectorIdOverride?: string): Promise<MediaModel[]> {
  const state = await getElevenLabsMcpRouteState(connectorIdOverride);
  if (!state.server) return [];
  let voices: McpVoice[] = [];
  let voicesVerified = false;
  const canDiscover = state.authenticated && !state.exposureOff && (!state.accessAuthorized.length || state.accessAuthorized.includes(LIST_VOICES_TOOL))
    && (!state.grantedScopes || state.grantedScopes.split(/\s+/).includes(REQUIRED_SCOPE));
  if (canDiscover) {
    try {
      // ACT (MCP-MEDIA-2a §3): el catálogo inicial sigue páginas hasta 300
      // voces; el resto se alcanza con la búsqueda paginada del nodo (ruta
      // elevenLabsMcpVoices), nunca queda limitado a la primera página.
      const seen = new Set<string>();
      let cursor: string | undefined;
      for (let page = 0; page < 3; page++) {
        const result = await searchElevenLabsMcpVoices({ connectorId: state.server.id, cursor });
        for (const voice of result.voices) {
          if (seen.has(voice.voice)) continue;
          seen.add(voice.voice);
          voices.push(voice);
        }
        if (!result.hasMore || !result.nextCursor) break;
        cursor = result.nextCursor;
      }
      voicesVerified = true;
    } catch { /* el estado de readiness lo refleja, nunca se inventan voces */ }
  }
  const { readiness, readinessReason } = elevenLabsMcpReadiness(state, voicesVerified);
  return elevenLabsMcpModels.map(model => ({
    providerId: elevenLabsMcpProviderId,
    providerLabel: "ElevenLabs (MCP OAuth)",
    modelId: model.id,
    label: model.label,
    type: "audio" as const,
    supportsPrice: true,
    readiness,
    readinessReason,
    rules: model.rules.map(rule => rule.field === "voice" && voices.length
      ? { ...rule, options: voices.map(voice => ({ label: [voice.title, voice.category, voice.language].filter(Boolean).join(" · "), value: voice.voice })) }
      : rule),
    voices: voices.map(voice => ({ title: voice.title, voice: voice.voice, category: voice.category, language: voice.language })),
  })) as MediaModel[];
}

export interface ElevenLabsMcpEstimate { credits: number; priceCents?: number; currency: string; estimatedRuntimeSeconds?: number; flowId?: string }

export async function estimateElevenLabsMcpSpeech(input: { modelId: string; voiceId: string; text: string; signal?: AbortSignal; connectorId?: string }): Promise<ElevenLabsMcpEstimate> {
  const state = await getElevenLabsMcpRouteState(input.connectorId);
  if (!state.server) fail("Sin conector MCP de ElevenLabs configurado", 400);
  // estimate_only:true es contrato del esquema MCP inspeccionado («nothing was
  // generated and nothing was charged»): jamás se envía una generación sin
  // pasar antes por esta estimación.
  const payload = payloadOf(await callMcpTool(state.server!.id, GENERATE_SPEECH_TOOL, {
    prompt: input.text,
    model_id: input.modelId,
    voice_id: input.voiceId,
    generations_count: 1,
    estimate_only: true,
  }, input.signal));
  const estimate = record(payload.estimate);
  if (typeof estimate.credits !== "number" || !Number.isFinite(estimate.credits) || estimate.credits < 0) {
    fail("ElevenLabs MCP no devolvió una estimación verificable en créditos; sin estimación no se envía ninguna generación", 502);
  }
  if (estimate.generations_count !== undefined && estimate.generations_count !== 1) {
    fail(`La estimación MCP no corresponde a una única generación (generations_count=${String(estimate.generations_count)}); se aborta`, 502);
  }
  return {
    credits: estimate.credits,
    priceCents: typeof estimate.price_cents === "number" ? estimate.price_cents : undefined,
    currency: typeof estimate.currency === "string" && estimate.currency ? estimate.currency : "credits",
    estimatedRuntimeSeconds: typeof estimate.estimated_runtime_seconds === "number" ? estimate.estimated_runtime_seconds : undefined,
    // ACT (MCP-MEDIA-2a): la estimación crea un flow esqueleto; se reutiliza en
    // la llamada real («pass the same flow_id») en vez de crear otro.
    flowId: typeof payload.flow_id === "string" && payload.flow_id ? payload.flow_id : undefined,
  };
}

async function downloadSignedAudio(urlValue: string, signal?: AbortSignal): Promise<Uint8Array> {
  let url: URL;
  try { url = new URL(urlValue); } catch { fail("URL de descarga MCP inválida", 502); }
  const loopback = ["127.0.0.1", "localhost", "::1"].includes(url!.hostname);
  if (url!.protocol !== "https:" && !(url!.protocol === "http:" && loopback)) fail(`Destino de descarga no permitido: ${url!.protocol}//${url!.hostname}`, 502);
  let response: Response;
  try {
    response = await fetch(url!, {
      redirect: "error",
      signal: AbortSignal.any([signal ?? new AbortController().signal, AbortSignal.timeout(120_000)]),
      headers: { accept: "audio/*, application/octet-stream" },
    });
  } catch (cause) {
    fail(`Descarga del audio MCP fallida (sin credenciales propias): ${cause instanceof Error ? cause.message : String(cause)}`, 502);
  }
  if (!response!.ok) {
    await response!.body?.cancel().catch(() => undefined);
    fail(`Descarga del audio MCP fallida (HTTP ${response!.status})`, 502, [401, 403, 404, 410].includes(response!.status) ? "MEDIA_ASSET_URL_EXPIRED" : undefined);
  }
  const declared = Number(response!.headers.get("content-length") ?? "");
  if (Number.isFinite(declared) && declared > maxDownloadBytes) fail("El audio MCP supera el límite de 100 MB", 502);
  const chunks: Uint8Array[] = [];
  let total = 0;
  const reader = response!.body!.getReader();
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxDownloadBytes) fail("El audio MCP supera el límite de 100 MB", 502);
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

function sleep(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolvePromise, rejectPromise) => {
    if (signal?.aborted) { rejectPromise(signal.reason); return; }
    const timer = setTimeout(() => { signal?.removeEventListener("abort", onAbort); resolvePromise(); }, ms);
    const onAbort = () => { clearTimeout(timer); rejectPromise(signal?.reason ?? new Error("abort")); };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

interface RunMeta { flowId: string; nodeId?: string; sessionIds: string[]; voiceId: string; modelId: string; estimatedCredits: number; maxCredits: number }

async function pollRun(connectorId: string, flowId: string, sessionIds: string[], signal?: AbortSignal): Promise<{ link: Record<string, unknown>; generation: Record<string, unknown> }> {
  const deadline = Date.now() + pollDeadlineMs;
  for (;;) {
    let payload: Record<string, unknown>;
    try {
      payload = payloadOf(await callMcpTool(connectorId, RUN_STATUS_TOOL, { flow_id: flowId, session_ids: sessionIds }, signal));
    } catch (cause) {
      if (signal?.aborted) {
        fail(`Cancelación local durante el sondeo MCP: el trabajo remoto puede continuar y haberse cobrado; no se confirma cancelación remota. flow_id=${flowId}, session_ids=${sessionIds.join(",")}; reanudar con resumeTask no creará otra generación`, 409);
      }
      throw cause;
    }
    const generations = Array.isArray(payload.generations) ? payload.generations.map(item => record(item)) : [];
    if (payload.has_failures === true) {
      const failed = generations.find(item => item.error_message) ?? generations[0];
      fail(`Generación remota ElevenLabs MCP fallida: ${String(failed?.error_message ?? failed?.failure_reason ?? payload.error_message ?? payload.status ?? "sin detalle")}; no se reintenta automáticamente`, 502);
    }
    if (payload.all_completed === true) {
      const links = Array.isArray(payload.generation_links) ? payload.generation_links.map(item => record(item)) : [];
      const link = links.find(item => item.kind === "audio") ?? links[0];
      if (!link || typeof link.download_url !== "string") fail("La ejecución MCP terminó sin enlace de descarga de audio; no se inventa ningún resultado", 502);
      return { link: link!, generation: generations[0] ?? {} };
    }
    if (Date.now() >= deadline) {
      fail(`Tiempo de espera agotado sondeando la generación MCP (sigue en curso o incierta). flow_id=${flowId}, session_ids=${sessionIds.join(",")}; reanudar con resumeTask no creará otra generación`, 409);
    }
    const waitSeconds = typeof payload.poll_after_seconds === "number" && Number.isFinite(payload.poll_after_seconds)
      ? Math.min(Math.max(payload.poll_after_seconds, 1), 30) : 3;
    try {
      await sleep(waitSeconds * 1000, signal);
    } catch {
      fail(`Cancelación local durante el sondeo MCP: el trabajo remoto puede continuar y haberse cobrado; no se confirma cancelación remota. flow_id=${flowId}, session_ids=${sessionIds.join(",")}; reanudar con resumeTask no creará otra generación`, 409);
    }
  }
}

async function adoptDownloadedAudio(input: {
  bytes: Uint8Array; directory?: string; connectorId: string; meta: RunMeta; generation: Record<string, unknown>;
}): Promise<{ audioSha256: string; durationSecondsVerified: number | null; provenancePath?: string }> {
  const audioSha256 = createHash("sha256").update(input.bytes).digest("hex");
  const reportedDuration = typeof input.generation.duration_secs === "number" && Number.isFinite(input.generation.duration_secs) ? input.generation.duration_secs : null;
  let durationSecondsVerified: number | null = null;
  let provenancePath: string | undefined;
  if (input.directory) {
    const dir = join(input.directory, "audio", "provenance");
    await mkdir(dir, { recursive: true }).catch(() => undefined);
    const probePath = join(dir, `.probe-${randomUUID()}.tmp`);
    try {
      await writeFile(probePath, input.bytes);
      durationSecondsVerified = await probeAudioDuration(findFfprobe(), probePath).catch(() => null);
    } catch { /* durationVerified queda null: se declara, no se inventa */ }
    finally { await rm(probePath, { force: true }).catch(() => undefined); }
    const reportedPrice = input.generation.price ?? null;
    const payload = JSON.stringify({
      connectorId: input.connectorId,
      providerRoute: elevenLabsMcpProviderId,
      generationId: typeof input.generation.id === "string" ? input.generation.id : null,
      flowId: input.meta.flowId,
      nodeId: input.meta.nodeId ?? null,
      sessionIds: input.meta.sessionIds,
      voiceId: input.meta.voiceId,
      modelId: input.meta.modelId,
      durationSecondsVerified,
      durationSecondsReported: reportedDuration,
      estimatedCredits: input.meta.estimatedCredits,
      maxCreditsAuthorized: input.meta.maxCredits,
      reportedPrice,
      realCostCredits: typeof reportedPrice === "number" && Number.isFinite(reportedPrice) ? reportedPrice : null,
      costUnit: "credits",
      alignment: "none (la ruta MCP TTS no devuelve alineación temporal; no se crea ningún timing)",
      audioSha256,
      createdAt: new Date().toISOString(),
    }, null, 2) + "\n";
    const basePath = join(dir, `${audioSha256}.json`);
    try {
      await writeAtomic(basePath, payload, { exclusive: true });
      provenancePath = basePath;
    } catch {
      const altPath = join(dir, `${audioSha256}.${String(input.generation.id ?? "mcp").slice(0, 8)}.json`);
      await writeAtomic(altPath, payload, { exclusive: true }).catch(() => undefined);
      provenancePath = altPath;
    }
  }
  return { audioSha256, durationSecondsVerified, provenancePath };
}

export function createElevenLabsMcpRuntimeProvider(
  signal?: AbortSignal,
  saveTaskData?: (data: ProviderTaskData) => Promise<void>,
  directory?: string,
  connectorIdOverride?: string,
) {
  const sourceRevision = createHash("sha256").update(JSON.stringify({ id: elevenLabsMcpProviderId, models: elevenLabsMcpModels })).digest("hex");
  const tool: ProviderTools = {
    fetch: globalThis.fetch,
    errorMessage: value => value instanceof Error ? value.message : String(value),
    hash: Bun.hash,
    image: Bun.Image,
    media: {
      inspectImage: async () => fail("ElevenLabs MCP no soporta inspección de imágenes"),
      resizeImage: async () => fail("ElevenLabs MCP no soporta redimensionar imágenes"),
    },
    audio: {
      convert: async () => fail("ElevenLabs MCP no convierte audio; la adopción local usa el pipeline existente"),
    },
    ffmpeg: async () => fail("ElevenLabs MCP no usa FFmpeg"),
    terminal: async () => fail("ElevenLabs MCP no permite terminal genérica", 403),
  };
  // ACT (MCP-MEDIA-2a, lección GF-MUS-4b): persistir NO es best-effort. Si el
  // checkpoint no se guarda, resumeTask perdería el trabajo remoto y un
  // reintento podría cobrar dos veces. Se reintenta una vez y después se
  // falla con la identidad remota incluida en el mensaje.
  const remember = async (data: Record<string, unknown>) => {
    if (!saveTaskData) return;
    try { await saveTaskData(data as ProviderTaskData); return; }
    catch { /* un reintento inmediato antes de declarar el fallo */ }
    try { await saveTaskData(data as ProviderTaskData); }
    catch (cause) {
      const ids = [data.elevenLabsMcpFlowId, ...(Array.isArray(data.elevenLabsMcpSessionIds) ? data.elevenLabsMcpSessionIds : [])].filter(Boolean).join(", ");
      fail(`No se pudo persistir el estado de la tarea MCP ElevenLabs (etapa ${String(data.elevenLabsMcpStage ?? "?")}): ${cause instanceof Error ? cause.message : String(cause)}${ids ? `; flow_id/session_ids=${ids}` : ""}. No reenvíes la generación sin revisar el trabajo remoto`, 502);
    }
  };
  const resolveConnector = async () => {
    const state = await getElevenLabsMcpRouteState(connectorIdOverride);
    if (!state.server) fail("Sin conector MCP de ElevenLabs configurado: añade el servidor MCP OAuth en Ajustes", 400);
    return state;
  };

  const completeRun = async (meta: RunMeta): Promise<MediaAsset[]> => {
    const state = await resolveConnector();
    const { link, generation } = await pollRun(state.server!.id, meta.flowId, meta.sessionIds, signal);
    const bytes = await downloadSignedAudio(String(link.download_url), signal);
    const adopted = await adoptDownloadedAudio({ bytes, directory, connectorId: state.server!.id, meta, generation });
    await remember({
      elevenLabsMcpStage: "completed",
      elevenLabsMcpGenerationId: typeof generation.id === "string" ? generation.id : null,
      elevenLabsMcpAudioSha256: adopted.audioSha256,
      elevenLabsMcpFlowId: meta.flowId,
      elevenLabsMcpSessionIds: meta.sessionIds,
      elevenLabsMcpRealCostCredits: typeof generation.price === "number" ? generation.price : null,
    });
    const mimeType = detectMimeType(bytes, "audio/mpeg");
    return [{ type: "binary", data: bytes, mimeType, mediaType: "audio" }];
  };

  return {
    id: elevenLabsMcpProviderId,
    label: "ElevenLabs (MCP OAuth)",
    icon: undefined,
    version: "1.0.0",
    apiUrl: undefined,
    modelsUrl: undefined,
    protocol: undefined,
    readme: [
      "# ElevenLabs (MCP OAuth)",
      "",
      "Ruta multimedia diferenciada del proveedor nativo elevenLabs (API key). Usa la sesión OAuth del conector MCP de ElevenLabs sin extraer tokens fuera del recurso autorizado.",
      "- Descubrimiento de voces con creative_list_voices; generación TTS asíncrona (una sola toma) con estimación estimate_only previa obligatoria y presupuesto por operación en créditos (other.maxCredits).",
      "- La salida se descarga con URLs firmadas por el host y se adopta con el pipeline existente; la procedencia queda en audio/provenance/<sha256>.json.",
      "- Sin alineación temporal: este MCP no devuelve timestamps en TTS y no se crea ningún documento de timing ficticio.",
      "- La estimación no es el coste real: el servidor puede cobrar finalmente otra cantidad; el tope se aplica sobre la estimación antes de enviar.",
    ].join("\n"),
    rules: [],
    models: elevenLabsMcpModels,
    sourceRevision,
    config: {},
    signal,
    saveTaskData,
    queryFetch: globalThis.fetch,
    tool,
    generateImage: undefined,
    generateVideo: undefined,
    getPrice: async (request: ProviderPriceRequest): Promise<ProviderPrice | null> => {
      const audio = request as unknown as { type?: string; model?: string; text?: string; voice?: string; other?: Record<string, unknown> };
      if (audio.type !== "audio") return null;
      const voiceId = audio.voice ?? (typeof audio.other?.voice === "string" ? audio.other.voice : undefined);
      if (!audio.model || !audio.text?.trim() || !voiceId) {
        return { price: "Créditos ElevenLabs MCP (según estimación)", tips: "Selecciona modelo, voz y texto para cotizar con estimate_only; la estimación no es el coste real final." };
      }
      const state = await resolveConnector();
      const readiness = elevenLabsMcpReadiness(state);
      if (readiness.readiness === "locked") fail(readiness.readinessReason ?? "Ruta MCP ElevenLabs no disponible", 403);
      const estimate = await estimateElevenLabsMcpSpeech({ modelId: audio.model, voiceId, text: audio.text, signal, connectorId: state.server!.id });
      return {
        price: `${estimate.credits} créditos ElevenLabs MCP`,
        tips: `Cotización estimate_only para una generación (sin generar).${estimate.priceCents !== undefined ? ` Equivalente orientativo: ${estimate.priceCents} centavos (${estimate.currency}).` : ""} El coste final lo cobra el servidor y puede diferir de la estimación.`,
      };
    },
    resumeTask: async (data: ProviderTaskData): Promise<MediaAsset[]> => {
      const flowId = typeof data.elevenLabsMcpFlowId === "string" ? data.elevenLabsMcpFlowId : "";
      const sessionIds = Array.isArray(data.elevenLabsMcpSessionIds) ? data.elevenLabsMcpSessionIds.filter((item): item is string => typeof item === "string") : [];
      if (!flowId || !sessionIds.length) {
        fail("La tarea MCP no conserva flow_id/session_ids; no se puede recuperar el trabajo remoto y no se reenvía ninguna generación", 409);
      }
      return completeRun({
        flowId, sessionIds,
        voiceId: typeof data.elevenLabsMcpVoiceId === "string" ? data.elevenLabsMcpVoiceId : "",
        modelId: typeof data.elevenLabsMcpModelId === "string" ? data.elevenLabsMcpModelId : "",
        estimatedCredits: typeof data.elevenLabsMcpEstimatedCredits === "number" ? data.elevenLabsMcpEstimatedCredits : 0,
        maxCredits: typeof data.elevenLabsMcpMaxCredits === "number" ? data.elevenLabsMcpMaxCredits : 0,
      });
    },
    generateAudio: async (request: AudioRequest): Promise<MediaAsset[]> => {
      signal?.throwIfAborted();
      if (!elevenLabsMcpModels.some(model => model.id === request.model)) fail(`Modelo MCP no soportado en esta ruta: ${request.model}`, 400);
      const text = request.text ?? "";
      if (!text.trim()) fail("TTS MCP: el texto (prompt) está vacío", 400);
      const other = (request.other ?? {}) as Record<string, unknown>;
      const voiceId = request.voice ?? (typeof other.voice === "string" && other.voice ? other.voice : undefined);
      if (!voiceId) fail("TTS MCP: falta la voz (voice); selecciónala desde el descubrimiento MCP o por voiceProfileId", 400);
      const state = await resolveConnector();
      const readiness = elevenLabsMcpReadiness(state);
      if (readiness.readiness === "locked") fail(readiness.readinessReason ?? "Ruta MCP ElevenLabs no disponible", 403);
      const maxCredits = parseMaxCredits(other.maxCredits);
      if (maxCredits === null) {
        fail("Presupuesto por operación requerido: define other.maxCredits (créditos MCP, entero ≥ 0) para ESTA operación; sin tope no se envía nada facturable", 402);
      }
      const estimate = await estimateElevenLabsMcpSpeech({ modelId: request.model, voiceId: voiceId!, text, signal, connectorId: state.server!.id });
      if (estimate.credits > maxCredits!) {
        fail(`Presupuesto MCP excedido antes de enviar: estimado ${estimate.credits} créditos > maxCredits ${maxCredits} para esta operación. La estimación no es el coste real final; ajusta el tope o divide el texto`, 402);
      }
      // Creative Studio (paso 2): la autorización de producción, si existe,
      // reserva créditos MCP y caracteres antes del envío facturable.
      await reserveProductionBudget({ creditsMcp: estimate.credits, ttsCharacters: [...text].length });
      await remember({ elevenLabsMcpStage: "estimated", elevenLabsMcpEstimatedCredits: estimate.credits, elevenLabsMcpMaxCredits: maxCredits, elevenLabsMcpVoiceId: voiceId, elevenLabsMcpModelId: request.model, ...(estimate.flowId ? { elevenLabsMcpFlowId: estimate.flowId } : {}) });
      let started: Record<string, unknown>;
      try {
        started = payloadOf(await callMcpTool(state.server!.id, GENERATE_SPEECH_TOOL, {
          prompt: text, model_id: request.model, voice_id: voiceId, generations_count: 1,
          ...(estimate.flowId ? { flow_id: estimate.flowId } : {}),
        }, signal));
      } catch (cause) {
        if (signal?.aborted) {
          fail("Cancelación local durante el envío MCP: no puede confirmarse si la generación remota empezó ni si se cobró; no reenvíes automáticamente", 409);
        }
        fail(`Resultado incierto al enviar la generación MCP: ${cause instanceof Error ? cause.message : String(cause)}. Si el servidor la inició, puede haberse cobrado; no se reintenta automáticamente`, 502);
      }
      const flowId = typeof started!.flow_id === "string" ? started!.flow_id : "";
      const sessionIds = (Array.isArray(started!.session_ids) ? started!.session_ids : []).filter((item): item is string => typeof item === "string");
      if (!flowId || !sessionIds.length) {
        fail("La generación MCP no devolvió flow_id/session_ids; se detiene sin reintentar (podría haberse iniciado un trabajo cobrado e irrecuperable)", 502);
      }
      const meta: RunMeta = { flowId, nodeId: typeof started!.node_id === "string" ? started!.node_id : undefined, sessionIds, voiceId: voiceId!, modelId: request.model, estimatedCredits: estimate.credits, maxCredits: maxCredits! };
      await remember({
        elevenLabsMcpStage: "submitted", elevenLabsMcpFlowId: flowId, elevenLabsMcpNodeId: meta.nodeId ?? null,
        elevenLabsMcpSessionIds: sessionIds, elevenLabsMcpVoiceId: voiceId, elevenLabsMcpModelId: request.model,
        elevenLabsMcpEstimatedCredits: estimate.credits, elevenLabsMcpMaxCredits: maxCredits,
      });
      return completeRun(meta);
    },
  };
}
