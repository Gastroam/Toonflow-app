import { spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { join } from "node:path";
import { z } from "zod";
import { mkdir, readFile, rm, writeFile } from "@toonflow/file";
import conf from "@/utils/conf";
import { getRuntimePlatform } from "@/lib/platform";
import { isEnabled as isMultiTenantEnabled } from "@/utils/multiTenant/mode";
import type { ProviderBalance, ProviderPrice, ProviderPriceRequest, ProviderTaskData, ProviderTools } from "@toonflow/providers";
import { deleteVoiceProfile, readVoiceProfiles, resolveVoiceProfile, saveVoiceProfile, type VoiceProfile } from "@/utils/media/voiceProfiles";
import { buildTimingDocument, exportSubtitles, writeTimingDocument, type TimingDocument } from "@/utils/media/timing";
import type { ElevenLabsContext } from "@toonflow/tools-scaffold/runtime";
import { lockWorkspaceFiles } from "@/utils/workspace/files";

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
  { type: "input", field: "voiceProfileId", title: "语音档案 ID (voiceProfileId)", value: "", props: { placeholder: "audio/voiceProfiles.json 中的档案 ID（可选）" } },
  { type: "inputNumber", field: "stability", title: "稳定性 stability (0-1)", value: null, props: { min: 0, max: 1, step: 0.05, precision: 2 } },
  { type: "inputNumber", field: "similarityBoost", title: "相似度 similarity_boost (0-1)", value: null, props: { min: 0, max: 1, step: 0.05, precision: 2 } },
  { type: "inputNumber", field: "style", title: "风格 style (0-1)", value: null, props: { min: 0, max: 1, step: 0.05, precision: 2 } },
  { type: "switch", field: "useSpeakerBoost", title: "说话者增强 use_speaker_boost", value: true },
  { type: "switch", field: "withTimestamps", title: "请求时间戳对齐 with_timestamps", value: true },
  { type: "textarea", field: "dialogueSegments", title: "多说话人对白 (JSON 数组 [{voiceId,text}])", value: "", props: { rows: 3, placeholder: "[{\"voiceId\":\"...\",\"text\":\"...\"}]" } },
];

export const elevenLabsModels: { id: string; label: string; type: "audio"; rules: ElevenLabsRule[] }[] = [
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
    id: "eleven_text_to_sound_v2",
    label: "Eleven Text to Sound v2 (音效)",
    type: "audio" as const,
    rules: [
      { type: "inputNumber", field: "durationSeconds", title: "时长秒数 duration_seconds (0.5-30)", value: null, props: { min: 0.5, max: 30, step: 0.5, precision: 1 } },
      { type: "inputNumber", field: "promptInfluence", title: "提示影响 prompt_influence (0-1)", value: null, props: { min: 0, max: 1, step: 0.05, precision: 2 } },
      { type: "switch", field: "loop", title: "循环 loop", value: false },
    ],
  },
];

const TIMING_TTS_MODELS = new Set(["eleven_multilingual_v2", "eleven_flash_v2_5", "eleven_turbo_v2_5", "eleven_v3"]);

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
      "- TTS models (multilingual/flash/turbo/v3), multi-speaker dialogue (other.dialogueSegments), and text-to-sound effects.",
      "- Voice profiles are reusable project documents (audio/voiceProfiles.json); an unavailable selected voice is never silently substituted.",
      "- Character usage is a separate balance axis and is never mixed with Flow Music credits or platform points.",
      "- No paid call is made by listing models/voices or reading balance; generation requires the owner's configured API key and the normal generation flow.",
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
  maxCharacterLimit?: number;
  languages?: { languageId: string; name?: string }[];
}

interface ElevenLabsClientOptions {
  apiKey?: string;
  baseUrl?: string;
  signal?: AbortSignal;
  fetcher?: typeof fetch;
}

export class ElevenLabsClient {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly signal?: AbortSignal;
  private readonly fetcher: typeof fetch;

  constructor(options: ElevenLabsClientOptions = {}) {
    const config = getElevenLabsConfig();
    this.apiKey = options.apiKey ?? config.apiKey;
    this.baseUrl = (options.baseUrl ?? config.baseUrl).replace(/\/+$/, "");
    this.signal = options.signal;
    this.fetcher = options.fetcher ?? globalThis.fetch;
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
    const response = await this.fetcher(`${this.baseUrl}${path}`, {
      ...init,
      signal: this.signal,
      headers: this.headers(init.headers as Record<string, string> | undefined),
    });
    if (!response.ok) {
      const message = await this.errorMessage(response);
      fail(`ElevenLabs 请求失败 (${response.status})：${message}`, response.status === 401 || response.status === 403 ? 401 : 502);
    }
    return response;
  }

  async listModels(): Promise<ElevenLabsModelInfo[]> {
    const response = await this.request("/v1/models");
    const body = await response.json() as { models?: Record<string, unknown>[] };
    return (body.models ?? []).map(model => ({
      id: String(model.model_id ?? ""),
      name: String(model.name ?? model.model_id ?? ""),
      canDoTextToSpeech: model.can_do_text_to_speech === true,
      canDoTextToDialogue: model.can_do_text_to_dialogue === true,
      maxCharacterLimit: typeof model.max_character_limit === "number" ? model.max_character_limit : undefined,
      languages: Array.isArray(model.languages) ? (model.languages as Record<string, unknown>[]).map(l => ({ languageId: String(l.language_id ?? ""), name: typeof l.name === "string" ? l.name : undefined })) : undefined,
    })).filter(model => model.id);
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

  async getSubscription(): Promise<{ charactersUsed: number; charactersLimit: number | null; tier?: string }> {
    const response = await this.request("/v1/user");
    const body = await response.json() as { subscription?: Record<string, unknown> };
    const sub = body.subscription ?? {};
    const charactersLimit = typeof sub.character_limit === "number" ? sub.character_limit : null;
    return {
      charactersUsed: typeof sub.character_count === "number" ? sub.character_count : 0,
      charactersLimit,
      tier: typeof sub.tier === "string" ? sub.tier : undefined,
    };
  }

  async textToSpeech(request: { voiceId: string; text: string; modelId: string; voiceSettings?: z.infer<typeof voiceSettingsSchema>; languageCode?: string; outputFormat: string; withTimestamps: boolean; pronunciationDictionaryLocators?: { dictionaryId: string; versionId: string }[] }): Promise<{ audio: Buffer; requestId?: string; alignment?: { characters: { text: string; start: number; end: number; confidence?: number }[]; normalizedText?: string } }> {
    const body: Record<string, unknown> = { text: request.text, model_id: request.modelId };
    if (request.voiceSettings) body.voice_settings = toApiVoiceSettings(request.voiceSettings);
    if (request.languageCode) body.language_code = request.languageCode;
    if (request.pronunciationDictionaryLocators?.length) body.pronunciation_dictionary_locators = request.pronunciationDictionaryLocators;
    const suffix = request.withTimestamps ? "/with-timestamps" : "";
    const response = await this.request(`/v1/text-to-speech/${encodeURIComponent(request.voiceId)}${suffix}?output_format=${encodeURIComponent(request.outputFormat)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: request.withTimestamps ? "application/json" : "audio/mpeg" },
      body: JSON.stringify(body),
    });
    const requestId = response.headers.get("x-request-id") ?? undefined;
    if (request.withTimestamps) {
      const parsed = await response.json() as { audio_base64?: string; alignment?: { characters?: { text: string; start_time_seconds?: number; end_time_seconds?: number; confidence?: number }[] }; normalized_alignment?: { normalized_trancript?: string } };
      if (!parsed.audio_base64) fail("ElevenLabs with-timestamps 响应缺少 audio_base64", 502);
      return {
        audio: Buffer.from(parsed.audio_base64, "base64"),
        requestId,
        alignment: {
          characters: (parsed.alignment?.characters ?? []).map(c => ({ text: c.text, start: c.start_time_seconds ?? 0, end: c.end_time_seconds ?? 0, confidence: c.confidence })),
          normalizedText: parsed.normalized_alignment?.normalized_trancript,
        },
      };
    }
    return { audio: Buffer.from(await response.arrayBuffer()), requestId };
  }

  async textToDialogue(request: { inputs: { text: string; voiceId: string }[]; modelId?: string; languageCode?: string; outputFormat: string; previousRequestIds?: string[]; settings?: z.infer<typeof voiceSettingsSchema> }): Promise<{ audio: Buffer; requestId?: string }> {
    const body: Record<string, unknown> = { inputs: request.inputs.map(input => ({ text: input.text, voice_id: input.voiceId })), output_format: request.outputFormat };
    if (request.modelId) body.model_id = request.modelId;
    if (request.languageCode) body.language_code = request.languageCode;
    if (request.previousRequestIds?.length) body.previous_request_ids = request.previousRequestIds;
    if (request.settings) body.settings = toApiVoiceSettings(request.settings);
    const response = await this.request("/v1/text-to-dialogue", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify(body),
    });
    return { audio: Buffer.from(await response.arrayBuffer()), requestId: response.headers.get("x-request-id") ?? undefined };
  }

  async soundGeneration(request: { text: string; durationSeconds?: number; promptInfluence?: number; loop?: boolean; outputFormat: string }): Promise<{ audio: Buffer; requestId?: string }> {
    const body: Record<string, unknown> = { text: request.text, model_id: "eleven_text_to_sound_v2", output_format: request.outputFormat };
    if (request.durationSeconds !== undefined) body.duration_seconds = request.durationSeconds;
    if (request.promptInfluence !== undefined) body.prompt_influence = request.promptInfluence;
    if (request.loop !== undefined) body.loop = request.loop;
    const response = await this.request("/v1/sound-generation", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify(body),
    });
    return { audio: Buffer.from(await response.arrayBuffer()), requestId: response.headers.get("x-request-id") ?? undefined };
  }

  async speechToText(fileBytes: Buffer, fileName: string, options: { modelId?: string; languageCode?: string } = {}): Promise<{ text: string; languageCode?: string; words: { text: string; start: number; end: number; speakerId?: string }[]; requestId?: string }> {
    const form = new FormData();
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
      requestId: response.headers.get("x-request-id") ?? undefined,
    };
  }

  async forcedAlignment(fileBytes: Buffer, fileName: string, text: string): Promise<{ characters: { text: string; start: number; end: number; confidence?: number }[]; requestId?: string }> {
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(fileBytes)]), fileName);
    form.append("text", text);
    const response = await this.request("/v1/forced-alignment", { method: "POST", body: form });
    const parsed = await response.json() as { characters?: { text: string; start?: number; end?: number; loss?: number }[] };
    return {
      characters: (parsed.characters ?? []).map(c => ({ text: c.text, start: c.start ?? 0, end: c.end ?? 0, confidence: c.loss !== undefined ? Math.max(0, 1 - c.loss) : undefined })),
      requestId: response.headers.get("x-request-id") ?? undefined,
    };
  }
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

export function createElevenLabsRuntimeProvider(signal?: AbortSignal, saveTaskData?: (data: ProviderTaskData) => Promise<void>, directory?: string) {
  const sourceRevision = createHash("sha256").update(JSON.stringify({ id: elevenLabsProviderId, version: elevenLabsVersion, models: elevenLabsModels })).digest("hex");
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
    config: getElevenLabsConfig() as unknown as Record<string, unknown>,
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
      const client = new ElevenLabsClient({ signal });
      const sub = await client.getSubscription();
      const balance = sub.charactersLimit === null ? sub.charactersUsed : Math.max(0, sub.charactersLimit - sub.charactersUsed);
      return {
        balance,
        unit: "ElevenLabs characters",
        elevenLabsBalance: { charactersUsed: sub.charactersUsed, charactersLimit: sub.charactersLimit },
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

      // Sound effects model.
      if (request.model === "eleven_text_to_sound_v2") {
        const text = request.text ?? request.prompt;
        if (!text?.trim()) fail("音效提示词不能为空");
        const result = await client.soundGeneration({
          text,
          durationSeconds: typeof other.durationSeconds === "number" ? other.durationSeconds : (request as { seconds?: number }).seconds,
          promptInfluence: typeof other.promptInfluence === "number" ? other.promptInfluence : undefined,
          loop: typeof other.loop === "boolean" ? other.loop : undefined,
          outputFormat: outputFormatFor(request),
        });
        if (result.requestId) await remember({ elevenLabsRequestId: result.requestId, elevenLabsKind: "sound" });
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
        const segments: { text: string; voiceId: string }[] = [];
        for (const segment of dialogueRaw) {
          const segmentProfileId = typeof segment.voiceProfileId === "string" ? segment.voiceProfileId : undefined;
          const segmentProfile = segmentProfileId ? await resolveVoiceProfile(directory ?? "", segmentProfileId) : undefined;
          const voiceId = segmentProfile?.voiceId ?? (typeof segment.voiceId === "string" ? segment.voiceId : undefined) ?? (typeof segment.voice === "string" ? segment.voice : undefined);
          const text = typeof segment.text === "string" ? segment.text : "";
          if (!voiceId || !text.trim()) fail("dialogueSegments 每项必须包含 text 与 voiceId/voiceProfileId");
          segments.push({ text, voiceId });
        }
        const chunks: { text: string; voiceId: string }[] = [];
        for (const segment of segments) for (const part of splitIntoChunks(segment.text, 1800)) chunks.push({ text: part, voiceId: segment.voiceId });
        const audios: Buffer[] = [];
        const requestIds: string[] = [];
        for (const chunk of chunks) {
          signal?.throwIfAborted();
          const result = await client.textToDialogue({
            inputs: [chunk],
            modelId: request.model,
            languageCode: languageCodeFor(request.language ?? profile?.language),
            outputFormat: outputFormatFor(request),
            previousRequestIds: requestIds.slice(-3),
            settings: profile?.settings,
          });
          audios.push(result.audio);
          if (result.requestId) requestIds.push(result.requestId);
        }
        await remember({ elevenLabsRequestIds: requestIds, elevenLabsKind: "dialogue" });
        const joined = directory ? await concatMp3Chunks(directory, audios) : audios[0];
        return [{ type: "binary", data: new Uint8Array(joined), mimeType: "audio/mpeg", mediaType: "audio" }];
      }

      // Single-speaker TTS.
      const text = request.text;
      if (!text?.trim()) fail("TTS 文本不能为空（text 为实际朗读内容）");
      const voiceId = profile?.voiceId ?? request.voice;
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
      if (result.requestId) await remember({ elevenLabsRequestId: result.requestId, elevenLabsKind: "tts", elevenLabsVoiceId: voiceId, elevenLabsModel: request.model });
      if (result.alignment && directory) {
        // ACT (§E): 对齐侧车与音频字节绑定保存；采用后可用 elevenLabsAlign 生成标准 timing 文档。
        const audioHash = createHash("sha256").update(result.audio).digest("hex");
        const sidecarDir = join(directory, "audio", "timings");
        await mkdir(sidecarDir, { recursive: true }).catch(() => undefined);
        await writeFile(join(sidecarDir, `${audioHash.slice(0, 8)}.alignment.json`), JSON.stringify({
          audioSha256: audioHash, text, modelId: request.model, voiceId, requestId: result.requestId ?? null,
          characters: result.alignment.characters, normalizedText: result.alignment.normalizedText ?? null,
        }, null, 2)).catch(() => undefined);
      }
      return [{ type: "binary", data: new Uint8Array(result.audio), mimeType: outputFormatFor(request).startsWith("pcm") ? "audio/wav" : "audio/mpeg", mediaType: "audio" }];
    },
  };
}

export function createElevenLabsContext(workspace: string, signal?: AbortSignal): ElevenLabsContext {
  return {
    async discover() {
      const client = new ElevenLabsClient({ signal });
      const [models, voices, subscription] = await Promise.all([
        client.listModels().catch(() => []),
        client.searchVoices({ pageSize: 100, maxPages: 1 }).catch(() => []),
        client.getSubscription().catch(() => undefined),
      ]);
      return {
        models: models.map(m => ({ id: m.id, name: m.name, canDoTextToSpeech: m.canDoTextToSpeech, maxCharacterLimit: m.maxCharacterLimit })),
        voices,
        balance: subscription ? { charactersUsed: subscription.charactersUsed, charactersLimit: subscription.charactersLimit } : undefined,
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
      const saved = await saveVoiceProfile(workspace, profile, expectedRevision);
      return { profiles: saved.profiles, revision: saved.revision };
    },
    async deleteVoiceProfile(profileId, expectedRevision) {
      const saved = await deleteVoiceProfile(workspace, profileId, expectedRevision);
      return { profiles: saved.profiles, revision: saved.revision };
    },
    async transcribe(audioPath, options) {
      const result = await transcribeWithElevenLabs(workspace, audioPath, { ...options, signal });
      return { timingPath: result.timingPath, document: result.document };
    },
    async align(audioPath, transcript) {
      const result = await alignWithElevenLabs(workspace, audioPath, transcript, { signal });
      return { timingPath: result.timingPath, document: result.document };
    },
    async exportSubtitles(timingPath, format, options) {
      const doc = JSON.parse(await readFile(join(workspace, timingPath), "utf8")) as TimingDocument;
      const content = exportSubtitles(doc, format, options);
      const outPath = join(workspace, timingPath.replace(/\.timing\.json$/, `.${format}`));
      await writeFile(outPath, content);
      return { path: timingPath.replace(/\.timing\.json$/, `.${format}`), format };
    },
  };
}

export async function transcribeWithElevenLabs(workspace: string, audioPath: string, options: { modelId?: string; language?: string; signal?: AbortSignal } = {}): Promise<{ timingPath: string; document: TimingDocument }> {
  const client = new ElevenLabsClient({ signal: options.signal });
  const absolute = join(workspace, audioPath);
  const bytes = await readFile(absolute);
  const result = await client.speechToText(bytes, audioPath.split("/").pop() ?? "audio.wav", { modelId: options.modelId, languageCode: languageCodeFor(options.language) });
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

export async function alignWithElevenLabs(workspace: string, audioPath: string, transcript: string, options: { signal?: AbortSignal } = {}): Promise<{ timingPath: string; document: TimingDocument }> {
  const client = new ElevenLabsClient({ signal: options.signal });
  const absolute = join(workspace, audioPath);
  const bytes = await readFile(absolute);
  const result = await client.forcedAlignment(bytes, audioPath.split("/").pop() ?? "audio.wav", transcript);
  // Agrupar caracteres en palabras por espacios y saltos.
  const words: { text: string; start: number; end: number; confidence?: number }[] = [];
  let current: { text: string; start: number; end: number; confidences: number[] } | undefined;
  const flush = () => { if (current) { words.push({ text: current.text, start: current.start, end: current.end, confidence: current.confidences.length ? current.confidences.reduce((a, b) => a + b, 0) / current.confidences.length : undefined }); current = undefined; } };
  for (const character of result.characters) {
    if (/\s/.test(character.text)) { flush(); continue; }
    if (!current) current = { text: character.text, start: character.start, end: character.end, confidences: [] };
    else { current.text += character.text; current.end = character.end; }
    if (character.confidence !== undefined) current.confidences.push(character.confidence);
  }
  flush();
  const document = await buildTimingDocument(workspace, {
    audioPath,
    transcriptOriginal: transcript,
    words,
    characters: result.characters.map(c => ({ text: c.text, start: c.start, end: c.end, confidence: c.confidence })),
    source: { type: "elevenlabs-forced-alignment", providerRequestId: result.requestId, verified: true },
    generator: "toonflow-elevenlabs",
  });
  return { timingPath: await writeTimingDocument(workspace, document), document };
}
