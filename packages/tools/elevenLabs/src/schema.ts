import { z } from "zod";

export const elevenLabsDiscoverSchema = z.strictObject({
  search: z.string().max(256).optional().describe("搜索词（姓名/描述/标签）"),
  category: z.string().max(64).optional().describe("分类 premade/cloned/generated/professional"),
  language: z.string().max(64).optional(),
  gender: z.string().max(64).optional(),
  accent: z.string().max(128).optional(),
});

export const voiceProfileInputSchema = z.strictObject({
  id: z.string().min(1).max(128).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/),
  name: z.string().min(1).max(256),
  character: z.string().max(256).optional(),
  providerId: z.string().min(1).max(96).default("elevenLabs"),
  voiceId: z.string().min(1).max(256),
  voiceName: z.string().max(256).optional(),
  language: z.string().max(64).optional(),
  accent: z.string().max(128).optional(),
  modelId: z.string().min(1).max(200),
  settings: z.strictObject({
    stability: z.number().min(0).max(1).optional(),
    similarityBoost: z.number().min(0).max(1).optional(),
    style: z.number().min(0).max(1).optional(),
    useSpeakerBoost: z.boolean().optional(),
    speed: z.number().min(0.25).max(4).optional(),
  }).optional(),
  performanceStyle: z.string().max(2000).optional(),
  pronunciationDictionaries: z.array(z.strictObject({ dictionaryId: z.string().min(1), versionId: z.string().min(1) })).max(3).optional(),
  approvalStatus: z.enum(["draft", "approved", "rejected"]).default("draft"),
  rightsNote: z.string().max(2000).optional(),
});

export const voiceProfileSaveSchema = z.strictObject({
  profile: voiceProfileInputSchema,
  expectedRevision: z.string().max(128).optional().describe("文档修订（冲突检测；缺省不校验）"),
});

export const voiceProfileIdSchema = z.strictObject({
  profileId: z.string().min(1).max(128),
  expectedRevision: z.string().max(128).optional(),
});

export const elevenLabsTranscribeSchema = z.strictObject({
  audioPath: z.string().min(1).max(4096).describe("工作区相对音频/视频路径"),
  language: z.string().max(64).optional(),
  modelId: z.string().max(200).optional().default("scribe_v2"),
  diarize: z.boolean().optional().describe("true 显式请求说话人分离（Scribe）; 缺省不请求"),
  numSpeakers: z.number().int().positive().max(32).optional(),
  maxBillableUnits: z.number().finite().positive().describe("Presupuesto de ESTA operación (minutos estimados); obligatorio: ausente no significa ilimitado"),
});

export const elevenLabsTimingFromTtsSchema = z.strictObject({
  audioPath: z.string().min(1).max(4096).describe("已采用的 TTS/对白块音频路径（按哈希查找既有对齐证据，无新计费调用）"),
});

export const elevenLabsRecoverAudioSchema = z.strictObject({
  requestId: z.string().min(1).max(256).describe("生成时保存的 ElevenLabs request_id"),
  outputPath: z.string().min(1).max(4096).describe("工作区相对恢复输出路径"),
});

export const elevenLabsAlignSchema = z.strictObject({
  audioPath: z.string().min(1).max(4096),
  transcript: z.string().min(1).max(2_000_000).describe("已批准的准确文本（强制对齐，不做说话人分离）"),
  maxBillableUnits: z.number().finite().positive().describe("Presupuesto de ESTA operación (caracteres estimados); obligatorio"),
});

export const timingExportSchema = z.strictObject({
  timingPath: z.string().min(1).max(4096).describe("audio/timings/*.timing.json 路径"),
  format: z.enum(["srt", "vtt"]),
  offsetSeconds: z.number().finite().optional(),
  clipStartSeconds: z.number().finite().nonnegative().optional(),
  clipEndSeconds: z.number().finite().nonnegative().optional(),
});
