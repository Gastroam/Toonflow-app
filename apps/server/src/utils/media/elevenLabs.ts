import { spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { dirname, join, relative, resolve } from "node:path";
import { z } from "zod";
import { mkdir, readdir, readFile, realpath, rm, stat, writeAtomic, writeFile } from "@toonflow/file";
import { isWithin, resolveWorkspacePath } from "@/utils/workspace/files";
import conf from "@/utils/conf";
import { getRuntimePlatform } from "@/lib/platform";
import { isEnabled as isMultiTenantEnabled } from "@/utils/multiTenant/mode";
import type { ProviderBalance, ProviderPrice, ProviderPriceRequest, ProviderTaskData, ProviderTools } from "@toonflow/providers";
import { deleteVoiceProfile, readVoiceProfiles, resolveVoiceProfile, saveVoiceProfile, type VoiceProfile } from "@/utils/media/voiceProfiles";
import { buildTimingDocument, exportSubtitles, findFfprobe, probeAudioDuration, timingDocumentSchema, writeTimingDocument, type TimingDocument } from "@/utils/media/timing";
import type { ElevenLabsContext } from "@toonflow/tools-scaffold/runtime";
import { lockWorkspaceFiles } from "@/utils/workspace/files";
import { reserveProductionBudget } from "@/agent/runtime/productionAuth";

// ACT (ELV-1 §B): builtin runtime provider mirroring the Google Flow pattern —
// official ElevenLabs HTTPS APIs, credentials host-side only, no MCP/terminal
// for ordinary calls, no paid call is made by import or by listing models.

export const elevenLabsProviderId = "elevenLabs";
export const elevenLabsVersion = "1.0.0";

const elevenLabsRules = [
  { type: "switch", field: "enabled", title: "启用 ElevenLabs", value: false },
  { type: "input", field: "apiKey", title: "ElevenLabs API Key", value: "", props: { type: "password", showPassword: true, autocomplete: "off" } },
  { type: "input", field: "baseUrl", title: "API Base URL", value: "https://api.elevenlabs.io", props: { placeholder: "https://api.elevenlabs.io" } },
];

type ElevenLabsRule = Record<string, string | number | boolean | null | Record<string, string | number | boolean>> & { field: string; value: unknown; type: string };

const voiceSettingsRules: ElevenLabsRule[] = [
  { type: "select", field: "voice", title: "音色 (账户发现)", value: "" },
  { type: "input", field: "voiceProfileId", title: "语音档案 ID (voiceProfileId)", value: "", props: { placeholder: "audio/voiceProfiles.json 中的档案 ID（可选）" } },
  { type: "inputNumber", field: "stability", title: "稳定性 stability (0-1)", value: null, props: { min: 0, max: 1, step: 0.05, precision: 2 } },
  { type: "inputNumber", field: "similarityBoost", title: "相似度 similarity_boost (0-1)", value: null, props: { min: 0, max: 1, step: 0.05, precision: 2 } },
  { type: "inputNumber", field: "style", title: "风格 style (0-1)", value: null, props: { min: 0, max: 1, step: 0.05, precision: 2 } },
  { type: "switch", field: "useSpeakerBoost", title: "说话者增强 use_speaker_boost", value: true },
  { type: "switch", field: "withTimestamps", title: "请求时间戳对齐 with_timestamps", value: true },
  { type: "textarea", field: "dialogueSegments", title: "多说话人对白 (JSON 数组 [{voiceId,text}])", value: "", props: { rows: 3, placeholder: "[{\"voiceId\":\"...\",\"text\":\"...\"}]" } },
];

const v4VoiceSettingsRules: ElevenLabsRule[] = [
  { type: "select", field: "voice", title: "音色 (账户发现)", value: "" },
  { type: "input", field: "voiceProfileId", title: "语音档案 ID (voiceProfileId)", value: "", props: { placeholder: "audio/voiceProfiles.json 中的档案 ID（可选）" } },
  { type: "inputNumber", field: "stability", title: "稳定性 stability (0-1)", value: null, props: { min: 0, max: 1, step: 0.05, precision: 2 } },
  { type: "inputNumber", field: "similarityBoost", title: "相似度 similarity_boost (0-1)", value: null, props: { min: 0, max: 1, step: 0.05, precision: 2 } },
  { type: "switch", field: "withTimestamps", title: "请求时间戳对齐 with_timestamps", value: true },
  { type: "textarea", field: "dialogueSegments", title: "多说话人对白 (JSON 数组 [{voiceId,text}])", value: "", props: { rows: 3, placeholder: "[{\"voiceId\":\"...\",\"text\":\"...\"}]" } },
];

export const elevenLabsModels: { id: string; label: string; type: "audio"; rules: ElevenLabsRule[] }[] = [
  {
    id: "eleven_v4",
    label: "Eleven v4 (TTS, recomendado)",
    type: "audio" as const,
    rules: v4VoiceSettingsRules,
  },
  {
    id: "eleven_multilingual_v2",
    label: "Eleven Multilingual v2 (TTS)",
    type: "audio" as const,
    rules: voiceSettingsRules,
  },
  {
    id: "eleven_flash_v2_5",
    label: "Eleven Flash v2.5 (TTS, 低延迟)",
    type: "audio" as const,
    rules: voiceSettingsRules,
  },
  {
    id: "eleven_turbo_v2_5",
    label: "Eleven Turbo v2.5 (TTS)",
    type: "audio" as const,
    rules: voiceSettingsRules,
  },
  {
    id: "eleven_v3",
    label: "Eleven v3 (TTS, 表现标签)",
    type: "audio" as const,
    rules: voiceSettingsRules,
  },
  {
    id: "eleven_text_to_sound_v3",
    label: "Eleven Text to Sound v3 (音效)",
    type: "audio" as const,
    rules: [
      { type: "inputNumber", field: "durationSeconds", title: "时长秒数 duration_seconds (0.5-30)", value: null, props: { min: 0.5, max: 30, step: 0.5, precision: 1 } },
      { type: "inputNumber", field: "promptInfluence", title: "提示影响 prompt_influence (0-1)", value: null, props: { min: 0, max: 1, step: 0.05, precision: 2 } },
      { type: "switch", field: "loop", title: "循环 loop", value: false },
    ],
  },
  {
    id: "eleven_text_to_sound_v2",
    label: "Eleven Text to Sound v2 (已弃用 → v3)",
    type: "audio" as const,
    rules: [
      { type: "inputNumber", field: "durationSeconds", title: "时长秒数 duration_seconds (0.5-30)", value: null, props: { min: 0.5, max: 30, step: 0.5, precision: 1 } },
      { type: "inputNumber", field: "promptInfluence", title: "提示影响 prompt_influence (0-1)", value: null, props: { min: 0, max: 1, step: 0.05, precision: 2 } },
      { type: "switch", field: "loop", title: "循环 loop", value: false },
    ],
  },
];

/** Modelos deprecados y su reemplazo cualificado (ELV-1 §B): se siguen aceptando
 * en peticiones guardadas, pero el upstream siempre usa el modelo vigente. */
export const DEPRECATED_ELEVENLABS_MODELS: Record<string, string> = {
  eleven_text_to_sound_v2: "eleven_text_to_sound_v3",
};

const TIMING_TTS_MODELS = new Set(["eleven_v4", "eleven_multilingual_v2", "eleven_flash_v2_5", "eleven_turbo_v2_5", "eleven_v3"]);

export type ElevenLabsConfig = { enabled: boolean; apiKey: string; baseUrl: string };

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}

export function getElevenLabsConfig(): ElevenLabsConfig {
  const configs = record(conf.get("settings", {}).mediaProviderConfigs);
  const raw = record(configs[elevenLabsProviderId]);
  const baseUrl = typeof raw.baseUrl === "string" && raw.baseUrl.trim() ? raw.baseUrl.trim().replace(/\/+$/, "") : "https://api.elevenlabs.io";
  return {
    enabled: raw.enabled === true,
    apiKey: typeof raw.apiKey === "string" ? raw.apiKey.trim() : "",
    baseUrl,
  };
}

export function isElevenLabsEnabled(): boolean {
  return !isMultiTenantEnabled() && getRuntimePlatform().local && getElevenLabsConfig().enabled === true;
}

export function elevenLabsProviderMetadata() {
  return {
    fileName: "elevenLabs.ts",
    id: elevenLabsProviderId,
    label: "ElevenLabs",
    icon: undefined as string | undefined,
    version: elevenLabsVersion,
    readme: [
      "# ElevenLabs",
      "",
      "Official ElevenLabs HTTPS APIs, host-side credentials only. Disabled by default; enable in Media Model settings.",
      "- Preferred production model: `eleven_v4` (qualified native TTS with timestamps; `eleven_v4_turbo` remains unqualified for native timestamps). Other models remain available in the catalog (`eleven_multilingual_v2`, `eleven_flash_v2_5`, `eleven_turbo_v2_5`, `eleven_v3`, `eleven_text_to_sound_v3`).",
      "- TTS models (`eleven_v4`/multilingual/flash/turbo/v3), multi-speaker dialogue (other.dialogueSegments), and text-to-sound effects (`eleven_text_to_sound_v3`).",
      "- Voice profiles are reusable project documents (audio/voiceProfiles.json); an unavailable selected voice is never silently substituted.",
      "- Character usage is a separate balance axis and is never mixed with Flow Music credits or platform points.",
      "- No paid call is made by listing models/voices or reading balance; generation requires the owner's configured API key and the normal generation flow.",
      "- TOONFLOW_ELEVENLABS_AUTHORIZED=1 is only the provider-level enablement switch at server launch, NOT a spending limit. Per-operation budget: other.maxBillableUnits (estimated characters for TTS/dialogue, seconds for sound effects) checked before sending; other.operationAuthorized records explicit confirmation for that concrete operation.",
    ].join("\n"),
    modelsUrl: undefined as string | undefined,
    rules: elevenLabsRules as { type: string; field: string; title: string; value: boolean | string }[],
    models: elevenLabsModels,
    supportsPrice: true,
    supportsBalance: true,
    terminal: false,
    revision: "",
    loadError: "",
  };
}

function fail(message: string, status = 400, code?: string): never {
  throw Object.assign(new Error(message), { status, ...(code ? { code } : {}) });
}

// ACT (ELV-1 cierre §6): la autorización general del proveedor
// (TOONFLOW_ELEVENLABS_AUTHORIZED=1 al lanzar) solo habilita que existan
// operaciones facturables; NO es un límite de gasto por operación. El
// presupuesto de una operación concreta se declara por llamada en
// other.maxBillableUnits (+ other.operationAuthorized como confirmación
// explícita) y se comprueba ANTES de enviar nada, con la estimación propia
// de cada tipo (caracteres en TTS/diálogo; segundos en efectos).
export function assertOperationBudget(other: Record<string, unknown>, estimatedUnits: number, unitLabel: string) {
  // ACT (REM-2 §B1): el presupuesto por operación es obligatorio en toda
  // ruta de gasto; su ausencia ya no significa consumo ilimitado. Solo se
  // exime cuando la estimación es cero (nada se enviará: p. ej. reanudar
  // una sesión ya completada).
  if (estimatedUnits <= 0) return;
  const maxRaw = other.maxBillableUnits;
  if (maxRaw === undefined) fail(`Presupuesto por operación requerido: define other.maxBillableUnits para ESTA operación (estimación: ${estimatedUnits} ${unitLabel}); sin presupuesto no se envía nada facturable`, 402);
  const max = Number(maxRaw);
  if (!Number.isFinite(max) || max <= 0) fail(`other.maxBillableUnits inválido: ${String(maxRaw)} (debe ser un número positivo de unidades para ESTA operación)`);
  if (estimatedUnits > max) {
    fail(`Presupuesto de la operación excedido antes de enviar: estimado ${estimatedUnits} ${unitLabel} > maxBillableUnits ${max} para esta operación. La autorización general del proveedor no actúa como límite de gasto; ajusta maxBillableUnits de esta llamada o divídela.`, 402);
  }
}

const voiceSettingsSchema = z.strictObject({
  stability: z.number().min(0).max(1).optional(),
  similarityBoost: z.number().min(0).max(1).optional(),
  style: z.number().min(0).max(1).optional(),
  useSpeakerBoost: z.boolean().optional(),
  speed: z.number().min(0.25).max(4).optional(),
});

export interface ElevenLabsVoice {
  voiceId: string;
  name: string;
  category?: string;
  labels: Record<string, string>;
  previewUrl?: string;
}

export interface ElevenLabsModelInfo {
  id: string;
  name: string;
  canDoTextToSpeech: boolean;
  canDoTextToDialogue?: boolean;
  canUseStyle?: boolean;
  canUseSpeakerBoost?: boolean;
  characterCostMultiplier?: number;
  maxCharacterLimit?: number;
  languages?: { languageId: string; name?: string }[];
}

interface ElevenLabsClientOptions {
  apiKey?: string;
  baseUrl?: string;
  signal?: AbortSignal;
  fetcher?: typeof fetch;
}

export interface ParsedAlignment {
  characters: { text: string; start: number; end: number }[];
  normalizedText?: string;
  normalizedCharacters?: { text: string; start: number; end: number }[];
}

function parseCharacterAlignment(raw: unknown, label: string): { text: string; start: number; end: number }[] {
  const alignment = raw && typeof raw === "object" ? raw as Record<string, unknown> : null;
  const chars = alignment?.characters;
  const starts = alignment?.character_start_times_seconds;
  const ends = alignment?.character_end_times_seconds;
  if (!Array.isArray(chars) || !Array.isArray(starts) || !Array.isArray(ends) || chars.length !== starts.length || chars.length !== ends.length) {
    fail(`ElevenLabs ${label} 对齐数组不一致，拒绝采用（不以 0 填充）`, 502);
  }
  const parsed = chars.map((ch, i) => ({ text: String(ch), start: Number(starts[i]), end: Number(ends[i]) }));
  let previous = 0;
  for (const [i, c] of parsed.entries()) {
    if (!Number.isFinite(c.start) || !Number.isFinite(c.end) || c.end < c.start || c.start < previous - 0.05) {
      fail(`ElevenLabs ${label} 对齐时间无效（第 ${i} 个字符），拒绝采用`, 502);
    }
    previous = Math.max(previous, c.end);
  }
  return parsed;
}

function wrapPcm16ToWav(pcm: Buffer, sampleRate: number): Buffer {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono (ElevenLabs pcm_* es mono 16-bit)
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

const audioFileExtensions = new Set(["mp3", "wav", "ogg", "opus", "flac", "pcm", "aac", "m4a", "wma", "aiff", "aif", "mp4", "mov", "webm", "mkv"]);

/** ACT (ELV-1 §C): validación de frontera ANTES de leer/transmitir: ruta real
 * contenida en el workspace, fichero regular, tamaño dentro del límite oficial
 * aplicado y extensión de medio reconocible. Fuera de esto no hay red. */
export async function readWorkspaceAudioFile(workspace: string, audioPath: string, maxBytes: number): Promise<Buffer> {
  const extension = audioPath.split(".").pop()?.toLowerCase() ?? "";
  if (!audioFileExtensions.has(extension)) fail(`Extensión de audio no admitida: .${extension} (${audioPath})`);
  const workspaceReal = await realpath(workspace).catch(() => { throw Object.assign(new Error(`Workspace no existe: ${workspace}`), { status: 400 }); });
  const absolute = join(workspace, audioPath);
  const real = await realpath(absolute).catch(() => { throw Object.assign(new Error(`Archivo de audio no encontrado: ${audioPath}`), { status: 404 }); });
  if (!isWithin(workspaceReal, real)) fail(`La ruta de audio escapa del workspace: ${audioPath}`, 403);
  const { stat } = await import("@toonflow/file");
  const info = await stat(real);
  if (!info.isFile()) fail(`No es un fichero regular: ${audioPath}`);
  if (info.size > maxBytes) fail(`Audio demasiado grande (${info.size} bytes > ${maxBytes}): ${audioPath}`);
  return readFile(real);
}

export class ElevenLabsClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly signal?: AbortSignal;
  private readonly fetcher: typeof fetch;

  constructor(options: ElevenLabsClientOptions = {}) {
    const config = getElevenLabsConfig();
    this.apiKey = options.apiKey ?? config.apiKey;
    const baseUrl = (options.baseUrl ?? config.baseUrl).replace(/\/+$/, "");
    // ACT (ELV-1 §C): credential-bearing requests go only to authorized HTTPS
    // destinations (localhost http allowed for local fixtures/dev only).
    let parsed: URL;
    try { parsed = new URL(baseUrl); } catch { fail(`ElevenLabs baseUrl 无效: ${baseUrl}`); }
    const localHttp = parsed!.protocol === "http:" && ["localhost", "127.0.0.1", "::1"].includes(parsed!.hostname);
    if (parsed!.protocol !== "https:" && !localHttp) fail(`ElevenLabs baseUrl 必须是 HTTPS（当前: ${parsed!.protocol}）`);
    this.baseUrl = baseUrl;
    this.signal = options.signal;
    this.fetcher = options.fetcher ?? globalThis.fetch;
  }

  assertBillableAuthorized() {
    // ACT (ELV-1 §C): una clave configurada no autoriza por sí sola operaciones
    // facturables; se exige la autorización de gasto del propietario al lanzar.
    if (process.env.TOONFLOW_ELEVENLABS_AUTHORIZED !== "1") {
      fail("ElevenLabs: autorización general del proveedor ausente — se requiere TOONFLOW_ELEVENLABS_AUTHORIZED=1 al lanzar el servidor. Es un interruptor general (discovery/saldo siguen en solo lectura), NO un límite de gasto: el presupuesto de cada operación concreta se declara con other.maxBillableUnits.", 403);
    }
  }

  private headers(extra: Record<string, string> = {}): Record<string, string> {
    if (!this.apiKey) fail("请先在「设置 → 媒体模型 → ElevenLabs」中配置 API Key", 428);
    return { "xi-api-key": this.apiKey, ...extra };
  }

  private async errorMessage(response: Response): Promise<string> {
    try {
      const text = await response.clone().text();
      const parsed = JSON.parse(text) as Record<string, unknown>;
      const detail = (parsed.detail ?? parsed.message ?? parsed.error) as { message?: string } | string | undefined;
      if (typeof detail === "string") return detail.slice(0, 500);
      if (detail && typeof detail.message === "string") return detail.message.slice(0, 500);
      return text.slice(0, 500);
    } catch { return `HTTP ${response.status}`; }
  }

  async request(path: string, init: RequestInit = {}): Promise<Response> {
    this.signal?.throwIfAborted();
    let response: Response;
    try {
      response = await this.fetcher(`${this.baseUrl}${path}`, {
        ...init,
        // ACT: nunca seguir redirects con la credencial hacia hosts no aprobados.
        redirect: "error",
        signal: this.signal,
        headers: this.headers(init.headers as Record<string, string> | undefined),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      fail(`ElevenLabs 请求网络错误（未确认是否已扣费，不自动重试）: ${this.apiKey ? message.replaceAll(this.apiKey, "••••••") : message}`, 502);
    }
    if (!response.ok) {
      const rawMessage = await this.errorMessage(response);
      const message = this.apiKey ? rawMessage.replaceAll(this.apiKey, "••••••") : rawMessage;
      const status = response.status;
      if (status === 401) fail(`ElevenLabs autenticación fallida (401): verifica que la API Key sea válida y no esté revocada. ${message}`, 401, "ELEVENLABS_UNAUTHORIZED");
      if (status === 403) fail(`ElevenLabs permiso denegado (403): la API Key no tiene permisos para este endpoint o función. ${message}`, 403, "ELEVENLABS_FORBIDDEN");
      if (status === 429) fail(`ElevenLabs límite de uso o cuota excedida (429): espera antes de reintentar. ${message}`, 429, "ELEVENLABS_RATE_LIMITED");
      const mappedStatus = status >= 400 && status < 500 ? status : 502;
      fail(`ElevenLabs 请求失败 (${status})：${message}`, mappedStatus);
    }
    return response;
  }

  async listModels(): Promise<ElevenLabsModelInfo[]> {
    const response = await this.request("/v1/models");
    const body = await response.json() as unknown;
    // Official GET /v1/models returns a root JSON array; retain object wrapper fallback defensively.
    const rawModels = Array.isArray(body)
      ? body
      : body && typeof body === "object" && Array.isArray((body as { models?: unknown }).models)
        ? (body as { models: Record<string, unknown>[] }).models
        : [];
    return rawModels.map(entry => {
      const model = record(entry);
      const rates = record(model.model_rates);
      const maxChars = typeof model.maximum_text_length_per_request === "number"
        ? model.maximum_text_length_per_request
        : typeof model.max_character_limit === "number" ? model.max_character_limit : undefined;
      return {
        id: String(model.model_id ?? ""),
        name: String(model.name ?? model.model_id ?? ""),
        canDoTextToSpeech: model.can_do_text_to_speech === true,
        canDoTextToDialogue: typeof model.can_do_text_to_dialogue === "boolean" ? model.can_do_text_to_dialogue : undefined,
        canUseStyle: typeof model.can_use_style === "boolean" ? model.can_use_style : undefined,
        canUseSpeakerBoost: typeof model.can_use_speaker_boost === "boolean" ? model.can_use_speaker_boost : undefined,
        characterCostMultiplier: typeof rates.character_cost_multiplier === "number" ? rates.character_cost_multiplier : undefined,
        maxCharacterLimit: maxChars,
        languages: Array.isArray(model.languages) ? (model.languages as Record<string, unknown>[]).map(l => ({ languageId: String(l.language_id ?? ""), name: typeof l.name === "string" ? l.name : undefined })) : undefined,
      };
    }).filter(model => model.id);
  }

  async searchVoices(options: { search?: string; category?: string; language?: string; gender?: string; accent?: string; pageSize?: number; maxPages?: number } = {}): Promise<ElevenLabsVoice[]> {
    const voices: ElevenLabsVoice[] = [];
    let pageToken: string | undefined;
    const maxPages = Math.min(Math.max(options.maxPages ?? 3, 1), 10);
    for (let page = 0; page < maxPages; page++) {
      const params = new URLSearchParams({ page_size: String(Math.min(Math.max(options.pageSize ?? 100, 1), 100)) });
      if (options.search) params.set("search", options.search);
      if (options.category) params.set("category", options.category);
      if (options.language) params.set("language", options.language);
      if (options.gender) params.set("gender", options.gender);
      if (options.accent) params.set("accent", options.accent);
      if (pageToken) params.set("next_page_token", pageToken);
      const response = await this.request(`/v2/voices?${params}`);
      const body = await response.json() as { voices?: Record<string, unknown>[]; has_more?: boolean; next_page_token?: string };
      for (const voice of body.voices ?? []) {
        voices.push({
          voiceId: String(voice.voice_id ?? ""),
          name: String(voice.name ?? voice.voice_id ?? ""),
          category: typeof voice.category === "string" ? voice.category : undefined,
          labels: (voice.labels && typeof voice.labels === "object" ? voice.labels : {}) as Record<string, string>,
          previewUrl: typeof voice.preview_url === "string" ? voice.preview_url : undefined,
        });
      }
      if (!body.has_more || !body.next_page_token) break;
      pageToken = body.next_page_token;
    }
    return voices.filter(voice => voice.voiceId);
  }

  async getSubscription(): Promise<{ charactersUsed: number; charactersLimit: number | null; tier?: string; status?: string; nextResetUnix?: number | null }> {
    const response = await this.request("/v1/user");
    const body = await response.json() as { subscription?: Record<string, unknown> };
    const sub = body.subscription ?? {};
    const charactersLimit = typeof sub.character_limit === "number" ? sub.character_limit : null;
    return {
      charactersUsed: typeof sub.character_count === "number" ? sub.character_count : 0,
      charactersLimit,
      tier: typeof sub.tier === "string" ? sub.tier : undefined,
      status: typeof sub.status === "string" ? sub.status : undefined,
      nextResetUnix: typeof sub.next_character_count_reset_unix === "number" ? sub.next_character_count_reset_unix : null,
    };
  }

  async textToSpeech(request: { voiceId: string; text: string; modelId: string; voiceSettings?: z.infer<typeof voiceSettingsSchema>; languageCode?: string; outputFormat: string; withTimestamps: boolean; pronunciationDictionaryLocators?: { dictionaryId: string; versionId: string }[] }): Promise<{ audio: Buffer; requestId?: string; alignment?: ParsedAlignment }> {
    this.assertBillableAuthorized();
    const body: Record<string, unknown> = { text: request.text, model_id: request.modelId };
    if (request.voiceSettings) body.voice_settings = toApiVoiceSettings(request.voiceSettings);
    // ACT: eleven_multilingual_v2 no acepta language_code (doc oficial); se omite en silencio documentado.
    if (request.languageCode && request.modelId !== "eleven_multilingual_v2") body.language_code = request.languageCode;
    if (request.pronunciationDictionaryLocators?.length) body.pronunciation_dictionary_locators = request.pronunciationDictionaryLocators;
    const suffix = request.withTimestamps ? "/with-timestamps" : "";
    const response = await this.request(`/v1/text-to-speech/${encodeURIComponent(request.voiceId)}${suffix}?output_format=${encodeURIComponent(request.outputFormat)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: request.withTimestamps ? "application/json" : "audio/mpeg" },
      body: JSON.stringify(body),
    });
    const requestId = readElevenLabsRequestId(response.headers);
    if (request.withTimestamps) {
      const parsed = await response.json() as { audio_base64?: string; alignment?: unknown; normalized_alignment?: unknown };
      if (!parsed.audio_base64 || typeof parsed.audio_base64 !== "string") fail("ElevenLabs with-timestamps 响应缺少 audio_base64", 502);
      const audio = Buffer.from(parsed.audio_base64, "base64");
      const characters = parseCharacterAlignment(parsed.alignment, "TTS");
      const normalized = parsed.normalized_alignment ? parseCharacterAlignment(parsed.normalized_alignment, "TTS normalized") : undefined;
      return {
        audio: wrapIfPcm(audio, request.outputFormat),
        requestId,
        alignment: {
          characters,
          normalizedCharacters: normalized,
          normalizedText: normalized?.map(c => c.text).join(""),
        },
      };
    }
    const raw = Buffer.from(await response.arrayBuffer());
    return { audio: wrapIfPcm(raw, request.outputFormat), requestId };
  }

  async textToDialogue(request: { inputs: { text: string; voiceId: string }[]; modelId?: string; languageCode?: string; outputFormat: string; previousRequestIds?: string[]; settings?: z.infer<typeof voiceSettingsSchema> }): Promise<{ audio: Buffer; requestId?: string }> {
    this.assertBillableAuthorized();
    const body: Record<string, unknown> = { inputs: request.inputs.map(input => ({ text: input.text, voice_id: input.voiceId })) };
    if (request.modelId) body.model_id = request.modelId;
    if (request.languageCode && request.modelId !== "eleven_multilingual_v2") body.language_code = request.languageCode;
    if (request.previousRequestIds?.length) body.previous_request_ids = request.previousRequestIds;
    if (request.settings) body.settings = toApiVoiceSettings(request.settings);
    const response = await this.request(`/v1/text-to-dialogue?output_format=${encodeURIComponent(request.outputFormat)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify(body),
    });
    return { audio: wrapIfPcm(Buffer.from(await response.arrayBuffer()), request.outputFormat), requestId: readElevenLabsRequestId(response.headers) };
  }

  async textToDialogueWithTimestamps(request: { inputs: { text: string; voiceId: string }[]; modelId?: string; languageCode?: string; outputFormat: string; previousRequestIds?: string[]; settings?: z.infer<typeof voiceSettingsSchema> }): Promise<{ audio: Buffer; requestId?: string; alignment: ParsedAlignment; voiceSegments: { voiceId: string; start: number; end: number; characterStartIndex: number; characterEndIndex: number; dialogueInputIndex: number }[] }> {
    this.assertBillableAuthorized();
    const body: Record<string, unknown> = { inputs: request.inputs.map(input => ({ text: input.text, voice_id: input.voiceId })) };
    if (request.modelId) body.model_id = request.modelId;
    if (request.languageCode && request.modelId !== "eleven_multilingual_v2") body.language_code = request.languageCode;
    if (request.previousRequestIds?.length) body.previous_request_ids = request.previousRequestIds;
    if (request.settings) body.settings = toApiVoiceSettings(request.settings);
    const response = await this.request(`/v1/text-to-dialogue/with-timestamps?output_format=${encodeURIComponent(request.outputFormat)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
    });
    const parsed = await response.json() as { audio_base64?: string; alignment?: unknown; normalized_alignment?: unknown; voice_segments?: Record<string, unknown>[] };
    if (!parsed.audio_base64 || typeof parsed.audio_base64 !== "string") fail("ElevenLabs dialogue with-timestamps 响应缺少 audio_base64", 502);
    const characters = parseCharacterAlignment(parsed.alignment, "dialogue");
    const normalized = parsed.normalized_alignment ? parseCharacterAlignment(parsed.normalized_alignment, "dialogue normalized") : undefined;
    return {
      audio: wrapIfPcm(Buffer.from(parsed.audio_base64, "base64"), request.outputFormat),
      requestId: readElevenLabsRequestId(response.headers),
      alignment: { characters, normalizedCharacters: normalized, normalizedText: normalized?.map(c => c.text).join("") },
      voiceSegments: (parsed.voice_segments ?? []).map(segment => ({
        voiceId: String(segment.voice_id ?? ""),
        start: Number(segment.start_time_seconds),
        end: Number(segment.end_time_seconds),
        characterStartIndex: Number(segment.character_start_index),
        characterEndIndex: Number(segment.character_end_index),
        dialogueInputIndex: Number(segment.dialogue_input_index),
      })),
    };
  }

  async soundGeneration(request: { text: string; durationSeconds?: number; promptInfluence?: number; loop?: boolean; outputFormat: string; modelId?: string }): Promise<{ audio: Buffer; requestId?: string }> {
    this.assertBillableAuthorized();
    const body: Record<string, unknown> = { text: request.text, model_id: request.modelId ?? "eleven_text_to_sound_v3" };
    if (request.durationSeconds !== undefined) body.duration_seconds = request.durationSeconds;
    if (request.promptInfluence !== undefined) body.prompt_influence = request.promptInfluence;
    if (request.loop !== undefined) body.loop = request.loop;
    const response = await this.request(`/v1/sound-generation?output_format=${encodeURIComponent(request.outputFormat)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify(body),
    });
    return { audio: wrapIfPcm(Buffer.from(await response.arrayBuffer()), request.outputFormat), requestId: readElevenLabsRequestId(response.headers) };
  }

  /** Recuperación documentada: localiza el ítem de historial por requestId y descarga su audio (solo con autorización expresa del llamante). */
  async downloadHistoryAudioByRequestId(requestId: string): Promise<Buffer> {
    const listResponse = await this.request("/v1/history?page_size=100");
    const body = await listResponse.json() as { history?: { history_item_id?: string; request_id?: string }[] };
    const item = (body.history ?? []).find(entry => entry.request_id === requestId);
    if (!item?.history_item_id) fail(`Historial ElevenLabs sin resultados para requestId ${requestId}`, 404);
    const audioResponse = await this.request(`/v1/history/${encodeURIComponent(item.history_item_id)}/audio`);
    return Buffer.from(await audioResponse.arrayBuffer());
  }

  async speechToText(fileBytes: Buffer, fileName: string, options: { modelId?: string; languageCode?: string; diarize?: boolean; numSpeakers?: number } = {}): Promise<{ text: string; languageCode?: string; words: { text: string; start: number; end: number; speakerId?: string }[]; requestId?: string }> {
    this.assertBillableAuthorized();
    const form = new FormData();
    if (options.diarize !== undefined) form.append("diarize", String(options.diarize));
    if (options.numSpeakers !== undefined) form.append("num_speakers", String(options.numSpeakers));
    form.append("file", new Blob([new Uint8Array(fileBytes)]), fileName);
    form.append("model_id", options.modelId ?? "scribe_v2");
    if (options.languageCode) form.append("language_code", options.languageCode);
    form.append("timestamps_granularity", "word");
    const response = await this.request("/v1/speech-to-text", { method: "POST", body: form });
    const parsed = await response.json() as { text?: string; language_code?: string; words?: { text: string; start?: number; end?: number; speaker_id?: string; type?: string }[] };
    return {
      text: parsed.text ?? "",
      languageCode: parsed.language_code,
      words: (parsed.words ?? []).filter(w => w.type !== "spacing").map(w => ({ text: w.text, start: w.start ?? 0, end: w.end ?? 0, speakerId: w.speaker_id })),
      requestId: readElevenLabsRequestId(response.headers),
    };
  }

  async forcedAlignment(fileBytes: Buffer, fileName: string, text: string): Promise<{ characters: { text: string; start: number; end: number }[]; words: { text: string; start: number; end: number; loss: number }[]; loss: number; requestId?: string }> {
    this.assertBillableAuthorized();
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(fileBytes)]), fileName);
    form.append("text", text);
    const response = await this.request("/v1/forced-alignment", { method: "POST", body: form });
    const parsed = await response.json() as { characters?: { text: string; start?: number; end?: number }[]; words?: { text: string; start?: number; end?: number; loss?: number }[]; loss?: number };
    const finite = (value: unknown) => {
      const n = Number(value);
      if (!Number.isFinite(n)) fail("ElevenLabs forced-alignment: tiempo no finito en la respuesta; se rechaza", 502);
      return n;
    };
    return {
      characters: (parsed.characters ?? []).map(c => ({ text: String(c.text), start: finite(c.start), end: finite(c.end) })),
      words: (parsed.words ?? []).map(w => ({ text: String(w.text), start: finite(w.start), end: finite(w.end), loss: finite(w.loss) })),
      loss: finite(parsed.loss),
      requestId: readElevenLabsRequestId(response.headers),
    };
  }
}

export function readElevenLabsRequestId(headers: Headers): string | undefined {
  const value = headers.get("request-id") ?? headers.get("x-request-id");
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function wrapIfPcm(audio: Buffer, outputFormat: string): Buffer {
  if (!outputFormat.startsWith("pcm_")) return audio;
  const rate = Number(outputFormat.replace("pcm_", ""));
  return wrapPcm16ToWav(audio, Number.isFinite(rate) && rate > 0 ? rate : 44100);
}

export function toApiVoiceSettings(settings: z.infer<typeof voiceSettingsSchema>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (settings.stability !== undefined) out.stability = settings.stability;
  if (settings.similarityBoost !== undefined) out.similarity_boost = settings.similarityBoost;
  if (settings.style !== undefined) out.style = settings.style;
  if (settings.useSpeakerBoost !== undefined) out.use_speaker_boost = settings.useSpeakerBoost;
  if (settings.speed !== undefined) out.speed = settings.speed;
  return out;
}

function outputFormatFor(request: AudioRequest): string {
  const format = (request.format ?? "mp3").toLowerCase();
  const sampleRates = [8000, 16000, 22050, 24000, 32000, 44100, 48000];
  const target = request.sampleRate ?? 44100;
  const nearest = sampleRates.reduce((best, rate) => Math.abs(rate - target) < Math.abs(best - target) ? rate : best, 44100);
  const bitrate = request.bitrateKbps !== undefined && [32, 64, 96, 128, 192].includes(request.bitrateKbps) ? request.bitrateKbps : 128;
  if (format === "wav") return `pcm_${nearest}`;
  if (format === "pcm") return `pcm_${nearest}`;
  return `mp3_${nearest}_${bitrate}`;
}

function languageCodeFor(language: string | undefined): string | undefined {
  if (!language) return undefined;
  return language.split(/[-_]/)[0]?.toLowerCase() || undefined;
}

function splitIntoChunks(text: string, maxChars: number): string[] {
  const chunks: string[] = [];
  let current = "";
  for (const sentence of text.match(/[^.!?。！？]+[.!?。！？]?\s*/g) ?? [text]) {
    if (sentence.length > maxChars) {
      if (current) { chunks.push(current); current = ""; }
      for (let i = 0; i < sentence.length; i += maxChars) chunks.push(sentence.slice(i, i + maxChars));
      continue;
    }
    if (current.length + sentence.length > maxChars && current) { chunks.push(current); current = sentence; }
    else current += sentence;
  }
  if (current.trim()) chunks.push(current);
  return chunks.length ? chunks : [text];
}

async function concatMp3Chunks(workspace: string, chunks: Buffer[]): Promise<Buffer> {
  if (chunks.length === 1) return chunks[0];
  const dir = join(workspace, ".toonflow", `elv-${randomUUID().slice(0, 8)}`);
  const release = lockWorkspaceFiles([dir]);
  try {
    await mkdir(dir, { recursive: true });
    const inputs = await Promise.all(chunks.map(async (chunk, index) => {
      const file = join(dir, `chunk-${index}.mp3`);
      await writeFile(file, chunk);
      return file;
    }));
    const output = join(dir, "joined.mp3");
    await new Promise<void>((resolvePromise, rejectPromise) => {
      const args = ["-y", "-hide_banner", "-loglevel", "error"];
      for (const file of inputs) args.push("-i", file);
      args.push("-filter_complex", inputs.map((_, i) => `[${i}:a]`).join("") + `concat=n=${inputs.length}:v=0:a=1[out]`, "-map", "[out]", "-c:a", "libmp3lame", "-b:a", "128k", output);
      const child = spawn("/usr/bin/ffmpeg", args, { windowsHide: true, stdio: ["ignore", "ignore", "pipe"] });
      let err = "";
      child.stderr?.on("data", chunk => { err += String(chunk); });
      child.on("error", rejectPromise);
      child.on("close", code => code === 0 ? resolvePromise() : rejectPromise(new Error(`ffmpeg concat falló (${code}): ${err.slice(0, 300)}`)));
    });
    return readFile(output);
  } finally {
    release();
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
}

let voicesCache: { at: number; voices: { title: string; voice: string }[] } | undefined;

export async function discoverProviderVoices(signal?: AbortSignal): Promise<{ title: string; voice: string }[]> {
  if (voicesCache && Date.now() - voicesCache.at < 5 * 60_000) return voicesCache.voices;
  if (!isElevenLabsEnabled() || !getElevenLabsConfig().apiKey) return [];
  try {
    const client = new ElevenLabsClient({ signal: AbortSignal.any([signal ?? new AbortController().signal, AbortSignal.timeout(8000)]) });
    const voices = await client.searchVoices({ pageSize: 100, maxPages: 1 });
    const mapped = voices.map(voice => ({ title: voice.name, voice: voice.voiceId }));
    voicesCache = { at: Date.now(), voices: mapped };
    return mapped;
  } catch { return []; }
}

// ACT (ELV-1 cierre §2): exclusión efectiva en proceso por workspace+sesión
// de diálogo. El servidor de escritorio/independiente es monoproceso (ver
// AGENTS); una segunda operación concurrente sobre la misma sesión se
// rechaza con 409 en lugar de duplicar envíos facturables.
const activeDialogueSessions = new Set<string>();

export function createElevenLabsRuntimeProvider(signal?: AbortSignal, saveTaskData?: (data: ProviderTaskData) => Promise<void>, directory?: string, apiKeyOverride?: string) {
  const sourceRevision = createHash("sha256").update(JSON.stringify({ id: elevenLabsProviderId, version: elevenLabsVersion, models: elevenLabsModels })).digest("hex");
  const effectiveConfig = apiKeyOverride === undefined
    ? getElevenLabsConfig()
    : { ...getElevenLabsConfig(), apiKey: apiKeyOverride.trim() };
  const tool: ProviderTools = {
    fetch: globalThis.fetch,
    errorMessage: value => value instanceof Error ? value.message : String(value),
    hash: Bun.hash,
    image: Bun.Image,
    media: {
      inspectImage: async () => fail("ElevenLabs 不支持内置图片处理"),
      resizeImage: async () => fail("ElevenLabs 不支持内置图片缩放"),
    },
    audio: {
      convert: async () => fail("ElevenLabs 不内置音频转码；本地处理走既有音频设施"),
    },
    ffmpeg: async () => fail("ElevenLabs 不使用 FFmpeg"),
    terminal: async () => fail("ElevenLabs 不允许调用通用终端", 403),
  };
  return {
    id: elevenLabsProviderId,
    label: "ElevenLabs",
    icon: undefined,
    version: elevenLabsVersion,
    apiUrl: undefined,
    modelsUrl: undefined,
    protocol: undefined,
    readme: elevenLabsProviderMetadata().readme,
    rules: elevenLabsRules,
    models: elevenLabsModels,
    sourceRevision,
    config: effectiveConfig as unknown as Record<string, unknown>,
    signal,
    saveTaskData,
    queryFetch: globalThis.fetch,
    tool,
    generateImage: undefined,
    generateVideo: undefined,
    resumeTask: undefined,
    getPrice: async (): Promise<ProviderPrice | null> => ({
      price: "按 ElevenLabs 账户字符用量计费（单价以账户订阅为准，不预设）",
      tips: "生成前请确认账户字符余额；未知费用不视为 0。elevenLabsBalance 与 Flow Music 积分严格分开。",
    }),
    getBalance: async (): Promise<ProviderBalance> => {
      const client = new ElevenLabsClient({ signal, apiKey: effectiveConfig.apiKey, baseUrl: effectiveConfig.baseUrl });
      const sub = await client.getSubscription();
      // ACT (ELV-1 §G): límite desconocido/ilimitado jamás se presenta como
      // consumido ni como cero: -1 documentado = sin límite reportado.
      const balance = sub.charactersLimit === null ? -1 : Math.max(0, sub.charactersLimit - sub.charactersUsed);
      return {
        balance,
        unit: "ElevenLabs characters",
        elevenLabsBalance: {
          charactersUsed: sub.charactersUsed,
          charactersLimit: sub.charactersLimit,
          tier: sub.tier,
          status: sub.status,
          nextResetUnix: sub.nextResetUnix ?? null,
        },
      } as ProviderBalance;
    },
    generateAudio: async (request: AudioRequest): Promise<MediaAsset[]> => {
      signal?.throwIfAborted();
      if (!isElevenLabsEnabled()) fail("ElevenLabs 尚未启用或当前环境不支持", 403);
      const client = new ElevenLabsClient({ signal });
      const other = (request.other ?? {}) as Record<string, unknown>;
      const profileId = typeof other.voiceProfileId === "string" && other.voiceProfileId ? other.voiceProfileId : undefined;
      const profile: VoiceProfile | undefined = profileId
        ? await resolveVoiceProfile(directory ?? "", profileId)
        : undefined;
      if (profile && profile.providerId !== elevenLabsProviderId) fail(`语音档案 ${profileId} 属于其他供应商 (${profile.providerId})，拒绝跨供应商替换`);
      const remember = async (data: Record<string, unknown>) => { await saveTaskData?.(data as ProviderTaskData).catch(() => undefined); };

      // Sound effects model (v2 guardado se mapea al v3 vigente; ver DEPRECATED).
      if (request.model === "eleven_text_to_sound_v2" || request.model === "eleven_text_to_sound_v3") {
        const text = request.text ?? request.prompt;
        if (!text?.trim()) fail("音效提示词不能为空");
        assertOperationBudget(other, typeof other.durationSeconds === "number" ? other.durationSeconds : (typeof (request as { seconds?: number }).seconds === "number" ? (request as { seconds?: number }).seconds! : 30), "segundos estimados (efectos)");
        const result = await client.soundGeneration({
          modelId: "eleven_text_to_sound_v3",
          text,
          durationSeconds: typeof other.durationSeconds === "number" ? other.durationSeconds : (request as { seconds?: number }).seconds,
          promptInfluence: typeof other.promptInfluence === "number" ? other.promptInfluence : undefined,
          loop: typeof other.loop === "boolean" ? other.loop : undefined,
          outputFormat: outputFormatFor(request),
        });
        if (result.requestId) await remember({ elevenLabsRequestId: result.requestId, elevenLabsKind: "sound", elevenLabsOperationAuthorized: other.operationAuthorized === true, elevenLabsMaxBillableUnits: typeof other.maxBillableUnits === "number" ? other.maxBillableUnits : null });
        return [{ type: "binary", data: new Uint8Array(result.audio), mimeType: outputFormatFor(request).startsWith("pcm") ? "audio/wav" : "audio/mpeg", mediaType: "audio" }];
      }

      // Multi-speaker dialogue mode (explicit selection via other.dialogueSegments;
      // the creator form may supply it as a JSON string).
      let dialogueInput: unknown = other.dialogueSegments;
      if (typeof dialogueInput === "string" && dialogueInput.trim()) {
        try { dialogueInput = JSON.parse(dialogueInput); } catch { fail("other.dialogueSegments 不是合法 JSON"); }
      }
      const dialogueRaw = Array.isArray(dialogueInput) ? dialogueInput as Record<string, unknown>[] : undefined;
      if (dialogueRaw?.length) {
        if (!directory) fail("Diálogo multi-hablante requiere directorio de trabajo (sesión por bloques en audio/dialogue/)");
        interface DialogueSegmentInput { text: string; voiceId: string; profileId?: string }
        const segments: DialogueSegmentInput[] = [];
        for (const segment of dialogueRaw) {
          const segmentProfileId = typeof segment.voiceProfileId === "string" ? segment.voiceProfileId : undefined;
          const segmentProfile = segmentProfileId ? await resolveVoiceProfile(directory, segmentProfileId) : undefined;
          const voiceId = segmentProfile?.voiceId ?? (typeof segment.voiceId === "string" ? segment.voiceId : undefined) ?? (typeof segment.voice === "string" ? segment.voice : undefined);
          const text = typeof segment.text === "string" ? segment.text : "";
          if (!voiceId || !text.trim()) fail("dialogueSegments 每项必须包含 text 与 voiceId/voiceProfileId");
          segments.push({ text, voiceId, profileId: segmentProfileId });
        }
        // ACT (ELV-1 §E): bloques narrativos (entradas ordenadas, ≤1800 caracteres
        // por petición) con sesión persistida: checkpoint tras cada bloque
        // facturado, evidencia parcial preservada, desconocido jamás reenviado.
        const sessionIdRaw = typeof other.dialogueSessionId === "string" && other.dialogueSessionId ? other.dialogueSessionId : createHash("sha256").update(JSON.stringify(segments)).digest("hex").slice(0, 12);
        if (!/^[A-Za-z0-9][A-Za-z0-9_-]*$/.test(sessionIdRaw)) fail(`dialogueSessionId inválido: ${sessionIdRaw}`);
        const sessionId = sessionIdRaw;
        const sessionDir = join(directory, "audio", "dialogue", sessionId);
        const sessionPath = join(directory, "audio", "dialogue", `${sessionId}.json`);
        interface DialogueBlockVersion { version: number; attemptId: string; audioPath?: string; alignmentPath?: string; requestId?: string; audioSha256?: string; createdAt: string }
        interface DialogueBlockRecord { index: number; inputs: { text: string; voiceId: string; profileId?: string }[]; status: "pending" | "submitting" | "completed" | "failed" | "unknown"; requestId?: string; audioPath?: string; alignmentPath?: string; error?: string; attemptId?: string; submittedAt?: string; version?: number; versions?: DialogueBlockVersion[]; candidateVersion?: number }
        interface DialogueSession { version: 1; sessionId: string; modelId: string; inputsHash: string; blocks: DialogueBlockRecord[]; updatedAt: string; operationAuthorized?: boolean; maxBillableUnits?: number }
        const inputsHash = createHash("sha256").update(JSON.stringify(segments)).digest("hex");
        const packBlocks = (): DialogueSegmentInput[][] => {
          const blocks: DialogueSegmentInput[][] = [];
          let current: DialogueSegmentInput[] = [];
          let currentChars = 0;
          for (const segment of segments) {
            const parts = splitIntoChunks(segment.text, 1800).map(text => ({ text, voiceId: segment.voiceId, profileId: segment.profileId }));
            for (const part of parts) {
              if (current.length && currentChars + part.text.length > 1800) { blocks.push(current); current = []; currentChars = 0; }
              current.push(part);
              currentChars += part.text.length;
            }
          }
          if (current.length) blocks.push(current);
          return blocks;
        };
        const loadSession = async (): Promise<DialogueSession> => {
          let raw: string;
          try {
            raw = await readFile(sessionPath, "utf8");
          } catch (error) {
            const code = (error as { code?: string }).code;
            if (code !== "ENOENT") {
              fail(`No se puede leer la sesión de diálogo ${sessionId} (${String(error)}): se bloquea la recuperación; no se crea una sesión nueva sobre datos ilegibles`, 409);
            }
            const blocks = packBlocks().map((inputs, index) => ({ index, inputs, status: "pending" as const, versions: [] }));
            return { version: 1, sessionId, modelId: request.model, inputsHash, blocks, updatedAt: new Date().toISOString() };
          }
          // ACT (REM-2 §B2): corrupción o validación fallida bloquean; jamás
          // se inicializa una sesión nueva encima de un documento dañado.
          let parsed: DialogueSession;
          try {
            parsed = JSON.parse(raw) as DialogueSession;
          } catch {
            fail(`Sesión de diálogo ${sessionId} corrupta (JSON inválido): recuperación bloqueada; no se crea sesión nueva`, 409);
          }
          const validStatus = new Set(["pending", "submitting", "completed", "failed", "unknown"]);
          const structurallyValid = parsed!.version === 1 && parsed!.sessionId === sessionId && Array.isArray(parsed!.blocks)
            && parsed!.blocks.every(b => typeof b?.index === "number" && Array.isArray(b?.inputs) && validStatus.has(b?.status));
          if (!structurallyValid) fail(`Sesión de diálogo ${sessionId} corrupta (estructura/validación): recuperación bloqueada; no se crea sesión nueva`, 409);
          if (parsed!.inputsHash !== inputsHash && typeof other.regenerateBlockIndex !== "number") {
            fail(`La sesión de diálogo ${sessionId} ya existe con otros inputs; usa un dialogueSessionId nuevo`);
          }
          // ACT (cierre §1): un bloque "submitting" al cargar significa que un
          // proceso anterior murió tras persistir el envío pero antes de
          // confirmar resultado: pasa a unknown y jamás se reenvía solo.
          for (const block of parsed!.blocks) {
            if (block.status === "submitting") {
              block.status = "unknown";
              block.error = `Envío interrumpido en estado submitting (attempt ${block.attemptId ?? "?"}, ${block.submittedAt ?? "?"}) sin resultado confirmado: tratado como unknown; no reenviar sin decisión explícita`;
            }
            block.versions ??= block.audioPath ? [{ version: block.version ?? 1, attemptId: block.attemptId ?? "legacy", audioPath: block.audioPath, alignmentPath: block.alignmentPath, requestId: block.requestId, createdAt: parsed!.updatedAt ?? "" }] : [];
            block.version ??= block.versions.length ? block.versions.at(-1)!.version : undefined;
          }
          return parsed!;
        };
        const saveSession = async (session: DialogueSession) => {
          session.updatedAt = new Date().toISOString();
          await mkdir(join(directory, "audio", "dialogue"), { recursive: true });
          const { writeAtomic } = await import("@toonflow/file");
          await writeAtomic(sessionPath, JSON.stringify(session, null, 2) + "\n");
        };
        // ACT (cierre §2): exclusión por workspace+sesión ANTES de cargar.
        const sessionLockKey = `${resolve(directory)}::${sessionId}`;
        if (activeDialogueSessions.has(sessionLockKey)) fail(`La sesión de diálogo ${sessionId} ya tiene una operación en curso en este workspace: no se admiten operaciones concurrentes duplicadas (409)`, 409);
        activeDialogueSessions.add(sessionLockKey);
        try {
        const session = await loadSession();
        if (typeof other.operationAuthorized === "boolean") session.operationAuthorized = other.operationAuthorized;
        if (typeof other.maxBillableUnits === "number") session.maxBillableUnits = other.maxBillableUnits;
        const regenerateIndex = typeof other.regenerateBlockIndex === "number" ? other.regenerateBlockIndex : undefined;
        const retryUnknown = other.retryUnknownBlocks === true;
        // ACT (cierre §6): presupuesto de ESTA operación, estimado solo sobre
        // los bloques que realmente se enviarán; la puerta general no limita.
        const willSubmitChars = session.blocks
          .filter(b => b.index === regenerateIndex || (b.status !== "completed" && !(b.status === "unknown" && !retryUnknown)))
          .reduce((sum, b) => sum + b.inputs.reduce((s, i) => s + [...i.text].length, 0), 0);
        assertOperationBudget(other, willSubmitChars, "caracteres estimados (diálogo)");
        // ACT (cierre §3): adopción explícita de una versión anterior de un
        // bloque ya generado (sin red): solo re-apunta el puntero; ninguna
        // versión se borra jamás.
        const adoptIndex = typeof other.adoptBlockIndex === "number" ? other.adoptBlockIndex : undefined;
        const adoptVersion = typeof other.adoptBlockVersion === "number" ? other.adoptBlockVersion : undefined;
        // Creative Studio (paso 2): reserva única por el total que se enviará
        // (una adopción sin envío de bloques no consume topes).
        if (adoptIndex === undefined) await reserveProductionBudget({ ttsCharacters: willSubmitChars });
        if (adoptIndex !== undefined || adoptVersion !== undefined) {
          if (adoptIndex === undefined || adoptVersion === undefined) fail("other.adoptBlockIndex y other.adoptBlockVersion deben indicarse juntos para adoptar una versión");
          const adoptBlock = session.blocks.find(b => b.index === adoptIndex);
          const target = adoptBlock?.versions?.find(v => v.version === adoptVersion);
          if (!adoptBlock || !target?.audioPath) fail(`Versión ${adoptVersion} del bloque ${adoptIndex} no encontrada en la sesión ${sessionId}`);
          adoptBlock.audioPath = target.audioPath;
          adoptBlock.alignmentPath = target.alignmentPath;
          adoptBlock.requestId = target.requestId;
          adoptBlock.version = target.version;
          if (adoptBlock.candidateVersion === adoptVersion) adoptBlock.candidateVersion = undefined;
          adoptBlock.status = "completed";
          adoptBlock.error = undefined;
          await saveSession(session);
        }
        const dialogueTimestampsModels = new Set(["eleven_multilingual_v2", "eleven_v3"]);
        const useTimestamps = dialogueTimestampsModels.has(request.model) && other.withTimestamps !== false;
        await mkdir(sessionDir, { recursive: true });
        const previousRequestIds: string[] = session.blocks.filter(b => b.status === "completed" && b.requestId).map(b => b.requestId!);
        for (const block of session.blocks) {
          const isRegenerate = regenerateIndex === block.index;
          if (block.status === "unknown" && !retryUnknown && !isRegenerate) {
            fail(`Bloque de diálogo ${block.index} en estado unknown (posible cargo sin resultado conocido): no se reenvía automáticamente; revisa la sesión ${sessionId} o usa retryUnknownBlocks explícito`);
          }
          if (block.status === "completed" && !isRegenerate) continue;
          if (regenerateIndex !== undefined && !isRegenerate) continue;
          signal?.throwIfAborted();
          // ACT (cierre §1+§3): primero se persiste "submitting" (attempt,
          // instante, número de versión) y SOLO después se envía la petición
          // facturable. Un cierre abrupto deja submitting -> unknown al
          // recargar. Audio/alineación van a ficheros de versión nuevos
          // (exclusive): regenerar nunca sobrescribe una versión adoptada.
          const attemptId = randomUUID();
          const versionNumber = (block.versions?.length ?? 0) + 1;
          const adoptedVersionBeforeAttempt = block.version;
          block.attemptId = attemptId;
          block.version = versionNumber;
          block.status = "submitting";
          block.submittedAt = new Date().toISOString();
          block.error = undefined;
          await saveSession(session);
          await remember({ elevenLabsDialogueSessionId: sessionId, elevenLabsBlockIndex: block.index, elevenLabsAttemptId: attemptId, elevenLabsStatus: "submitting", elevenLabsKind: "dialogue", elevenLabsOperationAuthorized: session.operationAuthorized === true, elevenLabsMaxBillableUnits: other.maxBillableUnits ?? null });
          let submittedAudioSha256: string | undefined;
          let generatedAudioPath: string | undefined;
          let generatedAlignmentPath: string | undefined;
          let generatedRequestId: string | undefined;
          try {
            const { writeAtomic } = await import("@toonflow/file");
            if (useTimestamps) {
              const result = await client.textToDialogueWithTimestamps({
                inputs: block.inputs,
                modelId: request.model,
                languageCode: languageCodeFor(request.language ?? profile?.language),
                outputFormat: outputFormatFor(request),
                previousRequestIds: previousRequestIds.slice(-3),
                settings: profile?.settings,
              });
              const isWav = result.audio.subarray(0, 4).toString("ascii") === "RIFF";
              submittedAudioSha256 = createHash("sha256").update(result.audio).digest("hex");
              const audioRelative = join("audio", "dialogue", sessionId, `block-${block.index}.v${versionNumber}-${attemptId.slice(0, 8)}.${isWav ? "wav" : "mp3"}`);
              await writeAtomic(join(directory, audioRelative), result.audio, { exclusive: true });
              const alignmentRelative = join("audio", "dialogue", sessionId, `block-${block.index}.v${versionNumber}-${attemptId.slice(0, 8)}.alignment.json`);
              await writeAtomic(join(directory, alignmentRelative), JSON.stringify({
                audioSha256: createHash("sha256").update(result.audio).digest("hex"),
                kind: "dialogue-block", sessionId, blockIndex: block.index,
                inputs: block.inputs, modelId: request.model, requestId: result.requestId ?? null,
                characters: result.alignment.characters, normalizedCharacters: result.alignment.normalizedCharacters ?? null,
                normalizedText: result.alignment.normalizedText ?? null, voiceSegments: result.voiceSegments,
              }, null, 2) + "\n");
              generatedAudioPath = audioRelative;
              generatedAlignmentPath = alignmentRelative;
              generatedRequestId = result.requestId;
            } else {
              const result = await client.textToDialogue({
                inputs: block.inputs,
                modelId: request.model,
                languageCode: languageCodeFor(request.language ?? profile?.language),
                outputFormat: outputFormatFor(request),
                previousRequestIds: previousRequestIds.slice(-3),
                settings: profile?.settings,
              });
              const isWav = result.audio.subarray(0, 4).toString("ascii") === "RIFF";
              submittedAudioSha256 = createHash("sha256").update(result.audio).digest("hex");
              const audioRelative = join("audio", "dialogue", sessionId, `block-${block.index}.v${versionNumber}-${attemptId.slice(0, 8)}.${isWav ? "wav" : "mp3"}`);
              await writeAtomic(join(directory, audioRelative), result.audio, { exclusive: true });
              generatedAudioPath = audioRelative;
              generatedRequestId = result.requestId;
            }
            block.status = "completed";
            block.submittedAt = undefined;
            // ACT (cierre §3 + REM-2 §B3): la versión queda registrada e
            // intacta. Solo se adopta automáticamente cuando el bloque aún
            // no tenía interpretación adoptada; si ya había una aprobada, la
            // nueva queda como candidata (candidateVersion) y el puntero
            // adoptado NO se mueve hasta una adopción explícita
            // (adoptBlockIndex/adoptBlockVersion, sin red).
            block.versions = [...(block.versions ?? []), { version: versionNumber, attemptId, audioPath: generatedAudioPath, alignmentPath: generatedAlignmentPath, requestId: generatedRequestId, audioSha256: submittedAudioSha256, createdAt: new Date().toISOString() }];
            if (block.audioPath === undefined) {
              block.audioPath = generatedAudioPath;
              block.alignmentPath = generatedAlignmentPath;
              block.requestId = generatedRequestId;
              block.version = versionNumber;
              block.candidateVersion = undefined;
            } else {
              block.candidateVersion = versionNumber;
              // block.version quedó con la versión del intento al persistir
              // submitting: se restaura la adoptada (el puntero no se movió).
              block.version = adoptedVersionBeforeAttempt ?? block.versions.at(-2)?.version ?? versionNumber;
            }
            if (generatedRequestId) previousRequestIds.push(generatedRequestId);
            await saveSession(session);
            // Checkpoint ANTES de enviar el siguiente bloque facturable.
            await remember({ elevenLabsDialogueSessionId: sessionId, elevenLabsBlockIndex: block.index, elevenLabsRequestId: block.requestId ?? null, elevenLabsKind: "dialogue" });
          } catch (error) {
            const failure = error as { status?: number; message?: string };
            const isDefinite = typeof failure?.status === "number" && failure.status >= 400 && failure.status < 500;
            block.status = isDefinite ? "failed" : "unknown";
            block.error = failure?.message ?? String(error);
            await saveSession(session).catch(() => undefined);
            const completed = session.blocks.filter(b => b.status === "completed").map(b => b.index);
            fail(`Diálogo bloque ${block.index} ${block.status} (${failure?.message ?? String(error)}). Bloques completados preservados: [${completed.join(", ")}] en ${sessionDir}; no se reenvía nada automáticamente`);
          }
        }
        const incomplete = session.blocks.filter(b => b.status !== "completed");
        if (incomplete.length) fail(`Diálogo incompleto: bloques pendientes ${incomplete.map(b => b.index).join(", ")} (sesión ${sessionId})`);
        const blockAudios: Buffer[] = [];
        for (const block of session.blocks) blockAudios.push(await readFile(join(directory, block.audioPath!)));
        await remember({ elevenLabsDialogueSessionId: sessionId, elevenLabsRequestIds: session.blocks.map(b => b.requestId).filter(Boolean), elevenLabsKind: "dialogue" });
        const joined = await concatMp3Chunks(directory, blockAudios);
        return [{ type: "binary", data: new Uint8Array(joined), mimeType: "audio/mpeg", mediaType: "audio" }];
        } finally {
          activeDialogueSessions.delete(sessionLockKey);
        }
      }

      // Single-speaker TTS.
      const text = request.text;
      if (!text?.trim()) fail("TTS 文本不能为空（text 为实际朗读内容）");
      const voiceId = profile?.voiceId ?? request.voice ?? (typeof other.voice === "string" && other.voice ? other.voice : undefined);
      if (!voiceId) fail("TTS 缺少 voice：请在节点中选择音色或通过 voiceProfileId 指定已批准档案");
      const mergedSettings = voiceSettingsSchema.parse({
        ...(profile?.settings ?? {}),
        ...(typeof other.stability === "number" ? { stability: other.stability } : {}),
        ...(typeof other.similarityBoost === "number" ? { similarityBoost: other.similarityBoost } : {}),
        ...(typeof other.style === "number" ? { style: other.style } : {}),
        ...(typeof other.useSpeakerBoost === "boolean" ? { useSpeakerBoost: other.useSpeakerBoost } : {}),
        ...(request.speed !== undefined ? { speed: request.speed } : {}),
        ...(typeof other.speed === "number" ? { speed: other.speed } : {}),
      });
      assertOperationBudget(other, [...text].length, "caracteres estimados (TTS)");
      // Creative Studio (paso 2): reserva contra la autorización de producción.
      await reserveProductionBudget({ ttsCharacters: [...text].length });
      const withTimestamps = other.withTimestamps !== false && TIMING_TTS_MODELS.has(request.model);
      const result = await client.textToSpeech({
        voiceId,
        text,
        modelId: profile?.modelId && request.model === "eleven_multilingual_v2" ? profile.modelId : request.model,
        voiceSettings: Object.keys(mergedSettings).length ? mergedSettings : undefined,
        languageCode: languageCodeFor(request.language ?? profile?.language),
        outputFormat: outputFormatFor(request),
        withTimestamps,
        pronunciationDictionaryLocators: profile?.pronunciationDictionaries,
      });
      if (result.requestId) await remember({ elevenLabsRequestId: result.requestId, elevenLabsKind: "tts", elevenLabsVoiceId: voiceId, elevenLabsModel: request.model, elevenLabsOperationAuthorized: other.operationAuthorized === true, elevenLabsMaxBillableUnits: typeof other.maxBillableUnits === "number" ? other.maxBillableUnits : null });
      if (result.alignment && directory) {
        // ACT (§D): la alineación oficial (original + normalizada) queda ligada
        // por hash de audio; tras adoptar el fichero se convierte en timing
        // canónico sin ninguna llamada pagada adicional.
        const audioHash = createHash("sha256").update(result.audio).digest("hex");
        const sidecarDir = join(directory, "audio", "timings");
        await mkdir(sidecarDir, { recursive: true }).catch(() => undefined);
        // ACT (cierre §5): el sidecar se nombra por el hash COMPLETO del audio
        // y nunca se sobrescribe en silencio: si ya existe evidencia con otro
        // requestId, la nueva se guarda junto a ella (sufijo de requestId).
        const sidecarPayload = JSON.stringify({
          audioSha256: audioHash, kind: "tts", text, normalizedText: result.alignment.normalizedText ?? null,
          modelId: request.model, voiceId, requestId: result.requestId ?? null,
          characters: result.alignment.characters,
          normalizedCharacters: result.alignment.normalizedCharacters ?? null,
        }, null, 2) + "\n";
        const sidecarPath = join(sidecarDir, `${audioHash}.alignment.json`);
        const existingSidecar = await readFile(sidecarPath, "utf8").catch(() => null);
        if (!existingSidecar) {
          await writeAtomic(sidecarPath, sidecarPayload, { exclusive: true }).catch(() => undefined);
        } else {
          let sameRequest = false;
          try { sameRequest = (JSON.parse(existingSidecar) as { requestId?: string | null }).requestId === (result.requestId ?? null); } catch { sameRequest = false; }
          if (!sameRequest) {
            const altPath = join(sidecarDir, `${audioHash}.${(result.requestId ?? "sin-request").slice(0, 8)}.alignment.json`);
            await writeAtomic(altPath, sidecarPayload, { exclusive: true }).catch(() => undefined);
          }
        }
      }
      return [{ type: "binary", data: new Uint8Array(result.audio), mimeType: outputFormatFor(request).startsWith("pcm") ? "audio/wav" : "audio/mpeg", mediaType: "audio" }];
    },
  };
}

function groupCharactersToWords(characters: { text: string; start: number; end: number }[]): { text: string; start: number; end: number }[] {
  const words: { text: string; start: number; end: number }[] = [];
  let current: { text: string; start: number; end: number } | undefined;
  const flush = () => { if (current) { words.push(current); current = undefined; } };
  for (const character of characters) {
    if (/\s/.test(character.text)) { flush(); continue; }
    if (!current) current = { text: character.text, start: character.start, end: character.end };
    else { current.text += character.text; current.end = character.end; }
  }
  flush();
  return words;
}

/** ACT (ELV-1 §D): convierte la alineación ya pagada (sidecar por hash) en el
 * documento canónico contra el audio adoptado, sin ninguna llamada nueva. */
export async function timingFromTtsAlignment(workspace: string, audioPath: string): Promise<{ timingPath: string; document: TimingDocument }> {
  const bytes = await readWorkspaceAudioFile(workspace, audioPath, 1024 * 1024 * 1024);
  const audioHash = createHash("sha256").update(bytes).digest("hex");
  const short = audioHash.slice(0, 8);
  const candidates = [
    join(workspace, "audio", "timings", `${audioHash}.alignment.json`),
    join(workspace, "audio", "timings", `${short}.alignment.json`),
  ];
  let sidecar: Record<string, unknown> | undefined;
  for (const candidate of candidates) {
    try { sidecar = JSON.parse(await readFile(candidate, "utf8")) as Record<string, unknown>; break; } catch { /* siguiente */ }
  }
  if (!sidecar) {
    // Variantes por requestId del mismo hash completo (cierre §5).
    const timingsDir = join(workspace, "audio", "timings");
    const timingFiles = (await readdir(timingsDir).catch(() => [] as string[])).filter(name => name.startsWith(`${audioHash}.`) && name.endsWith(".alignment.json")).sort();
    for (const name of timingFiles) {
      try { sidecar = JSON.parse(await readFile(join(timingsDir, name), "utf8")) as Record<string, unknown>; break; } catch { /* siguiente */ }
    }
  }
  if (!sidecar) {
    const dialogueRoot = join(workspace, "audio", "dialogue");
    const sessions = await readdir(dialogueRoot).catch(() => [] as string[]);
    for (const session of sessions) {
      if (!session.endsWith(".json")) continue;
      try {
        const manifest = JSON.parse(await readFile(join(dialogueRoot, session), "utf8")) as { blocks?: { alignmentPath?: string }[] };
        for (const block of manifest.blocks ?? []) {
          if (!block.alignmentPath) continue;
          const parsed = JSON.parse(await readFile(join(workspace, block.alignmentPath), "utf8")) as Record<string, unknown>;
          if (parsed.audioSha256 === audioHash) { sidecar = parsed; break; }
        }
      } catch { /* siguiente sesión */ }
      if (sidecar) break;
    }
  }
  if (!sidecar) fail(`Sin evidencia de alineación para ${audioPath} (hash ${short}): usa elevenLabsAlign sobre el audio adoptado`, 404);
  // ACT (cierre §4): el hash COMPLETO del audio adoptado debe coincidir con
  // el de la evidencia ANTES de producir el documento canónico; un prefijo
  // corto o una evidencia de otro audio jamás se adoptan.
  if (typeof sidecar!.audioSha256 !== "string" || !/^[a-f0-9]{64}$/.test(sidecar!.audioSha256) || sidecar!.audioSha256 !== audioHash) {
    fail(`El hash completo del audio (${audioHash.slice(0, 12)}…) no coincide con la evidencia de alineación (${typeof sidecar!.audioSha256 === "string" ? sidecar!.audioSha256.slice(0, 12) : "sin hash"}…): se rechaza producir el documento canónico`, 409);
  }
  const characters = (sidecar!.characters as { text: string; start: number; end: number }[] | undefined) ?? [];
  const normalizedCharacters = sidecar!.normalizedCharacters as { text: string; start: number; end: number }[] | null | undefined;
  const voiceSegments = sidecar!.voiceSegments as { voiceId: string; start: number; end: number; characterStartIndex: number; characterEndIndex: number; dialogueInputIndex: number }[] | undefined;
  const inputs = sidecar!.inputs as { text: string; voiceId: string }[] | undefined;
  const document = await buildTimingDocument(workspace, {
    audioPath,
    language: undefined,
    transcriptOriginal: typeof sidecar!.text === "string" ? sidecar!.text : (inputs ?? []).map(i => i.text).join(" "),
    transcriptNormalized: typeof sidecar!.normalizedText === "string" && sidecar!.normalizedText ? sidecar!.normalizedText : normalizedCharacters?.map(c => c.text).join(""),
    words: groupCharactersToWords(characters),
    normalizedWords: normalizedCharacters ? groupCharactersToWords(normalizedCharacters) : undefined,
    characters: characters.map(c => ({ text: c.text, start: c.start, end: c.end })),
    segments: voiceSegments?.map(segment => ({
      speakerId: segment.voiceId,
      text: inputs?.[segment.dialogueInputIndex]?.text ?? characters.slice(segment.characterStartIndex, segment.characterEndIndex).map(c => c.text).join(""),
      start: segment.start,
      end: segment.end,
    })),
    source: { type: "elevenlabs-tts-timestamps", modelId: typeof sidecar!.modelId === "string" ? sidecar!.modelId : undefined, providerRequestId: typeof sidecar!.requestId === "string" ? sidecar!.requestId : undefined, verified: true },
    generator: "toonflow-elevenlabs",
  });
  return { timingPath: await writeTimingDocument(workspace, document), document };
}

let accountProbeCache: { at: number; ok: boolean } | undefined;

/** Sonda de acceso real a cuenta (cacheada): distingue autenticado de no verificado. */
export async function probeElevenLabsAccount(signal?: AbortSignal): Promise<boolean> {
  if (accountProbeCache && Date.now() - accountProbeCache.at < 5 * 60_000) return accountProbeCache.ok;
  if (!isElevenLabsEnabled() || !getElevenLabsConfig().apiKey) return false;
  try {
    const client = new ElevenLabsClient({ signal: AbortSignal.any([signal ?? new AbortController().signal, AbortSignal.timeout(8000)]) });
    await client.getSubscription();
    accountProbeCache = { at: Date.now(), ok: true };
    return true;
  } catch {
    accountProbeCache = { at: Date.now(), ok: false };
    return false;
  }
}

export function createElevenLabsContext(workspace: string, signal?: AbortSignal, options: { allowConsequential?: boolean } = {}): ElevenLabsContext {
  const allowConsequential = options.allowConsequential !== false;
  const assertConsequentialAllowed = (operation: string) => {
    if (!allowConsequential) {
      fail(`ElevenLabs: ${operation} requiere autorización local positiva del propietario (Native Execution); el descubrimiento y la lectura siguen disponibles.`, 403, "ELEVENLABS_CONSEQUENTIAL_LOCKED");
    }
  };
  return {
    async discover() {
      const client = new ElevenLabsClient({ signal });
      const [models, voices, subscription] = await Promise.all([
        client.listModels().catch(() => []),
        client.searchVoices({ pageSize: 100, maxPages: 1 }).catch(() => []),
        client.getSubscription().catch(() => undefined),
      ]);
      return {
        models: models.map(m => ({
          id: m.id,
          name: m.name,
          canDoTextToSpeech: m.canDoTextToSpeech,
          canDoTextToDialogue: m.canDoTextToDialogue,
          canUseStyle: m.canUseStyle,
          canUseSpeakerBoost: m.canUseSpeakerBoost,
          characterCostMultiplier: m.characterCostMultiplier,
          maxCharacterLimit: m.maxCharacterLimit,
        })),
        voices,
        balance: subscription ? {
          charactersUsed: subscription.charactersUsed,
          charactersLimit: subscription.charactersLimit,
          tier: subscription.tier,
          status: subscription.status,
          nextResetUnix: subscription.nextResetUnix ?? null,
        } : undefined,
        enabled: isElevenLabsEnabled(),
      };
    },
    async listVoiceProfiles() {
      const document = await readVoiceProfiles(workspace);
      return { profiles: document.profiles, revision: document.revision };
    },
    async getVoiceProfile(profileId) {
      return resolveVoiceProfile(workspace, profileId);
    },
    async saveVoiceProfile(profile, expectedRevision) {
      assertConsequentialAllowed("saveVoiceProfile");
      const saved = await saveVoiceProfile(workspace, profile, expectedRevision);
      return { profiles: saved.profiles, revision: saved.revision };
    },
    async deleteVoiceProfile(profileId, expectedRevision) {
      assertConsequentialAllowed("deleteVoiceProfile");
      const saved = await deleteVoiceProfile(workspace, profileId, expectedRevision);
      return { profiles: saved.profiles, revision: saved.revision };
    },
    async transcribe(audioPath, options) {
      assertConsequentialAllowed("transcribe");
      const result = await transcribeWithElevenLabs(workspace, audioPath, { ...options, signal });
      return { timingPath: result.timingPath, document: result.document };
    },
    async timingFromTtsAlignment(audioPath) {
      const result = await timingFromTtsAlignment(workspace, audioPath);
      return { timingPath: result.timingPath, document: result.document };
    },
    async recoverAudio(requestId, outputPath) {
      assertConsequentialAllowed("recoverAudio");
      if (!requestId?.trim()) fail("recoverAudio requiere un requestId conocido (checkpoint), sin él no hay recuperación posible");
      // ACT (cierre §5): frontera de workspace (ruta real contenida, sin
      // escapes por symlink) y protección de sobrescritura ANTES de red.
      const workspaceReal = await realpath(workspace).catch(() => fail(`Workspace no existe: ${workspace}`, 400));
      const resolved = await resolveWorkspacePath(workspaceReal!, outputPath, true);
      const alreadyExists = await stat(resolved.path).then(() => true).catch(() => false);
      if (alreadyExists) fail(`outputPath ya existe y no se sobrescribe (protección de sobrescritura): ${outputPath}; elige otra ruta de salida`, 409);
      const client = new ElevenLabsClient({ signal });
      const audio = await client.downloadHistoryAudioByRequestId(requestId);
      await mkdir(dirname(resolved.path), { recursive: true });
      try {
        await writeAtomic(resolved.path, audio, { exclusive: true });
      } catch {
        fail(`No se pudo adoptar la recuperación sin sobrescribir: ${outputPath} ya existe (protección de sobrescritura)`, 409);
      }
      return { path: relative(workspaceReal!, resolved.path), bytes: audio.length, requestId };
    },
    async align(audioPath, transcript, options?: { maxBillableUnits?: number }) {
      assertConsequentialAllowed("align");
      const result = await alignWithElevenLabs(workspace, audioPath, transcript, { signal, maxBillableUnits: options?.maxBillableUnits });
      return { timingPath: result.timingPath, document: result.document };
    },
    async exportSubtitles(timingPath, format, options) {
      // ACT (cierre §5): lectura contenida en el workspace con esquema
      // canónico validado, y escritura exclusiva (sin sobrescribir).
      const workspaceReal = await realpath(workspace).catch(() => fail(`Workspace no existe: ${workspace}`, 400));
      const resolved = await resolveWorkspacePath(workspaceReal!, timingPath);
      const doc = timingDocumentSchema.parse(JSON.parse(await readFile(resolved.path, "utf8")) as unknown);
      const content = exportSubtitles(doc, format, options);
      const relativeTiming = relative(workspaceReal!, resolved.path);
      const outRelative = relativeTiming.replace(/\.timing\.json$/, `.${format}`);
      if (outRelative === relativeTiming) fail(`timingPath debe terminar en .timing.json para derivar la salida: ${timingPath}`);
      const outResolved = await resolveWorkspacePath(workspaceReal!, outRelative, true);
      try {
        await writeAtomic(outResolved.path, content, { exclusive: true });
      } catch {
        fail(`La exportación ya existe y no se sobrescribe (protección de sobrescritura): ${outRelative}; elimínala o elige otro timingPath`, 409);
      }
      return { path: outRelative, format };
    },
  };
}

export async function transcribeWithElevenLabs(workspace: string, audioPath: string, options: { modelId?: string; language?: string; diarize?: boolean; numSpeakers?: number; signal?: AbortSignal; maxBillableUnits?: number } = {}): Promise<{ timingPath: string; document: TimingDocument }> {
  const client = new ElevenLabsClient({ signal: options.signal });
  const bytes = await readWorkspaceAudioFile(workspace, audioPath, 1024 * 1024 * 1024);
  // ACT (REM-2 §B1): presupuesto obligatorio ANTES de red; estimación en
  // minutos de audio medidos localmente (unidad de facturación de STT).
  const measuredSeconds = await probeAudioDuration(findFfprobe(), join(workspace, audioPath)).catch(() => null);
  if (measuredSeconds === null) fail(`No se pudo medir la duración de ${audioPath} para estimar el presupuesto de transcripción: no se envía nada facturable`, 502);
  assertOperationBudget({ maxBillableUnits: options.maxBillableUnits }, Math.max(1, Math.ceil(measuredSeconds! / 60)), "minutos estimados (transcripción)");
  const result = await client.speechToText(bytes, audioPath.split("/").pop() ?? "audio.wav", { modelId: options.modelId, languageCode: languageCodeFor(options.language), diarize: options.diarize, numSpeakers: options.numSpeakers });
  const document = await buildTimingDocument(workspace, {
    audioPath,
    language: result.languageCode ?? options.language,
    transcriptOriginal: result.text,
    words: result.words,
    source: { type: "elevenlabs-scribe", modelId: options.modelId ?? "scribe_v2", providerRequestId: result.requestId, verified: true },
    generator: "toonflow-elevenlabs",
  });
  return { timingPath: await writeTimingDocument(workspace, document), document };
}

export async function alignWithElevenLabs(workspace: string, audioPath: string, transcript: string, options: { signal?: AbortSignal; maxBillableUnits?: number } = {}): Promise<{ timingPath: string; document: TimingDocument }> {
  const client = new ElevenLabsClient({ signal: options.signal });
  assertOperationBudget({ maxBillableUnits: options.maxBillableUnits }, [...transcript].length, "caracteres estimados (alineación forzada)");
  const absolute = join(workspace, audioPath);
  const bytes = await readWorkspaceAudioFile(workspace, audioPath, 1024 * 1024 * 1024);
  const result = await client.forcedAlignment(bytes, audioPath.split("/").pop() ?? "audio.wav", transcript);
  void absolute;
  // ACT (ELV-1 §D): se usan las palabras y loss REALES del proveedor, sin
  // agrupar caracteres ni derivar confianza desde transformaciones no documentadas.
  const document = await buildTimingDocument(workspace, {
    audioPath,
    transcriptOriginal: transcript,
    words: result.words.map(w => ({ text: w.text, start: w.start, end: w.end, loss: w.loss })),
    characters: result.characters.map(c => ({ text: c.text, start: c.start, end: c.end })),
    source: { type: "elevenlabs-forced-alignment", providerRequestId: result.requestId, verified: true },
    generator: "toonflow-elevenlabs",
  });
  return { timingPath: await writeTimingDocument(workspace, document), document };
}
