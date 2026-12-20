import { z } from "zod";
import type { ToolPlugin } from "@toonflow/tools-scaffold/runtime";
import {
  elevenLabsAlignSchema, elevenLabsDiscoverSchema, elevenLabsRecoverAudioSchema, elevenLabsTimingFromTtsSchema, elevenLabsTranscribeSchema,
  timingExportSchema, voiceProfileIdSchema, voiceProfileSaveSchema,
} from "./schema";

const configSchema = z.strictObject({});

function textResult(details: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(details) }], details };
}

const plugin: ToolPlugin = {
  validateConfig: config => configSchema.parse(config),
  createTools(context) {
    if (!context.elevenLabs) return [];
    const elevenLabs = context.elevenLabs;
    const guidelines = [
      "语音生成走既有 Audio Generation Node 与其 nodeTools（模型 elevenLabs/*）：首选生产模型为 eleven_v4（已通过原生 TTS + timestamps 实测验证；eleven_v4_turbo 暂未通过原生 timestamps 资格验证）；其余模型（eleven_multilingual_v2/eleven_flash_v2_5/eleven_turbo_v2_5/eleven_v3）仍保留可用。单人 TTS 传 voice 或 other.voiceProfileId；多说话人对白传 other.dialogueSegments（有序 [{voiceId 或 voiceProfileId, text}]，长场景自动分块并链式续接）；音效用 eleven_text_to_sound_v3 模型（other.durationSeconds/promptInfluence/loop；eleven_text_to_sound_v2 已弃用）。精确文本与表演指令分开：text 是逐字朗读内容，style 类参数只在模型真实支持时透传。注意区分原生 API (elevenLabs，字符余额，支持 timestamps/forced-alignment/dialogue) 与 MCP OAuth (elevenLabsMcp，MCP 积分，不支持 timestamps)。",
      "先用 elevenLabsDiscover 发现账户模型/音色/字符余额；音色档案复用 audio/voiceProfiles.json（elevenLabsVoiceProfileSave），同一角色跨场景/集数复用，档案不可用时不要换一个近似音色顶替——直接报告。",
      "转写与对齐：elevenLabsTranscribe（Scribe，产出带词级时间的 canonical timing 文档）与 elevenLabsAlign（强制对齐到已批准文本；不提供说话人分离，不要宣称 diarization）。timingExportSubtitles 导出 SRT/VTT（可按 clip 窗口裁剪偏移）。timing 文档以音频哈希+修订绑定，音频被替换后必须重新生成，不要把旧 timing 套到新录音。",
      "计费边界：字符余额是独立轴（elevenLabsBalance），不与 Flow Music 积分或平台点数混算；生成是同步请求，结果未知时不自动重复提交（可能已扣费）。无真实付费调用授权时只做发现与本地处理。",
      "不要克隆或创建新音色（需所有者单独授权与同意）；已授权的系统/共享音色直接可用。",
    ];
    return [{
      name: "elevenLabsDiscover",
      label: "ElevenLabs 发现",
      description: "读取账户可用的 ElevenLabs 模型、音色目录（支持搜索/分类/语言/性别/口音过滤）与字符余额（只读，不产生费用）。",
      parameters: z.toJSONSchema(elevenLabsDiscoverSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params, signal) {
        const request = elevenLabsDiscoverSchema.parse(params);
        signal?.throwIfAborted();
        return elevenLabs.discover().then(textResult);
      },
    }, {
      name: "voiceProfileList",
      label: "语音档案列表",
      description: "读取本项目可复用的音色档案（audio/voiceProfiles.json）与文档修订号。",
      parameters: z.toJSONSchema(z.strictObject({}), { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        z.strictObject({}).parse(params);
        return elevenLabs.listVoiceProfiles().then(textResult);
      },
    }, {
      name: "voiceProfileGet",
      label: "语音档案详情",
      description: "按 ID 读取一个音色档案（提供商、voiceId、模型、参数、表演风格、审批状态、权利备注）。",
      parameters: z.toJSONSchema(z.strictObject({ profileId: z.string().min(1).max(128) }), { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        return elevenLabs.getVoiceProfile(z.strictObject({ profileId: z.string().min(1).max(128) }).parse(params).profileId).then(textResult);
      },
    }, {
      name: "voiceProfileSave",
      label: "保存语音档案",
      description: "新建或更新一个可复用音色档案（修订自动递增；expectedRevision 不匹配时拒绝并报告冲突）。不创建/克隆供应商音色。",
      parameters: z.toJSONSchema(voiceProfileSaveSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = voiceProfileSaveSchema.parse(params);
        return elevenLabs.saveVoiceProfile(request.profile, request.expectedRevision).then(textResult);
      },
    }, {
      name: "voiceProfileDelete",
      label: "删除语音档案",
      description: "删除一个音色档案（不删除任何音频资产；正在使用的生成会按档案缺失报错，绝不自动替换）。",
      parameters: z.toJSONSchema(voiceProfileIdSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = voiceProfileIdSchema.parse(params);
        return elevenLabs.deleteVoiceProfile(request.profileId, request.expectedRevision).then(textResult);
      },
    }, {
      name: "elevenLabsTranscribe",
      label: "ElevenLabs 转写",
      description: "转写工作区音频/视频音轨并生成 canonical timing 文档（词级时间、语言、speaker 字段若有）：返回 timingPath 与文档摘要。",
      parameters: z.toJSONSchema(elevenLabsTranscribeSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = elevenLabsTranscribeSchema.parse(params);
        return elevenLabs.transcribe(request.audioPath, request).then(textResult);
      },
    }, {
      name: "elevenLabsAlign",
      label: "ElevenLabs 强制对齐",
      description: "把已批准文本强制对齐到真实录音，产出 timing 文档（含字符级时间与置信度近似）；不支持说话人分离。",
      parameters: z.toJSONSchema(elevenLabsAlignSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = elevenLabsAlignSchema.parse(params);
        return elevenLabs.align(request.audioPath, request.transcript, { maxBillableUnits: request.maxBillableUnits }).then(textResult);
      },
    }, {
      name: "elevenLabsTimingFromTts",
      label: "TTS 对齐转 timing 文档",
      description: "把生成时已保存的 TTS/对白块对齐证据（original+normalized）按音频哈希转换为 canonical timing 文档；不需要再次付费对齐调用，找不到证据时明确报错。",
      parameters: z.toJSONSchema(elevenLabsTimingFromTtsSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = elevenLabsTimingFromTtsSchema.parse(params);
        return elevenLabs.timingFromTtsAlignment(request.audioPath).then(textResult);
      },
    }, {
      name: "elevenLabsRecoverAudio",
      label: "按 requestId 恢复音频",
      description: "仅在已有 requestId（checkpoint 保存）时，通过官方 history 查找并下载已生成音频到指定工作区路径；找不到则明确报错，不重新生成、不重复计费。",
      parameters: z.toJSONSchema(elevenLabsRecoverAudioSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = elevenLabsRecoverAudioSchema.parse(params);
        return elevenLabs.recoverAudio(request.requestId, request.outputPath).then(textResult);
      },
    }, {
      name: "timingExportSubtitles",
      label: "导出字幕",
      description: "由 canonical timing 文档导出 SRT/VTT（可按 clip 全局窗口裁剪并加偏移，映射全局→本地时间），写入 timing 文档旁。",
      parameters: z.toJSONSchema(timingExportSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = timingExportSchema.parse(params);
        return elevenLabs.exportSubtitles(request.timingPath, request.format, request).then(textResult);
      },
    }];
  },
};

export default plugin;
