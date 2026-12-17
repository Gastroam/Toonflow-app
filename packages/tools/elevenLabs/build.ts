import { createToolConfig } from "@toonflow/tools-scaffold";

await createToolConfig({
  name: "elevenLabs",
  displayName: "ElevenLabs 专业音频",
  description: "ElevenLabs 模型/音色发现、复用音色档案、转写与强制对齐及字幕导出；语音/对白/音效生成走既有 Audio Generation Node。",
  author: "Toonflow",
  github: "https://github.com/HBAI-Ltd/Toonflow-app",
  prompt: `生成路径：单人 TTS、多人对白与音效都通过既有 Audio Generation Node（模型 elevenLabs/*）与其 nodeTools——本插件只补发现、档案、转写、对齐与字幕导出，不要另建生成通道。

音色档案（audio/voiceProfiles.json）：稳定 ID、角色/旁白关联、provider+voiceId、语言/口音、模型、已批准参数、表演风格、发音词典引用、修订与审批状态、权利备注。同一角色跨场景复用同一档案；档案或所选音色不可用时明确报告，绝不自动换近似音色。克隆/新建音色需所有者单独授权与同意，本插件永不执行。

时间文档：转写（Scribe）与强制对齐产出同一 canonical timing 文档（音频哈希+时长实测+词/字符时间+speaker（若有）+来源/模型/请求ID+不确定区间+修订/溯源）。强制对齐不支持说话人分离，不要宣称 diarization。timing 与音频修订绑定：替换录音后旧 timing 失效，必须重新生成。Remotion clip 通过 timingPath 消费（全局区间→本地帧由 clip props/computations 映射），不要为每个视觉 clip 重新生成旁白。

成本：字符余额独立计量；同步请求失败且结果不确定时不自动重复提交（可能已扣费），先核对账户历史。`,
  configRules: [],
}, import.meta.url);
