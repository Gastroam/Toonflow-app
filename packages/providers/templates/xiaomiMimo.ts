/// <reference path="../types.d.ts" />

export default {
  id: "xiaomiMimo",
  label: "Xiaomi MiMo",
  version: "1.0.0",
  readme: "Xiaomi MiMo TTS native audio provider (https://api.xiaomimimo.com/v1/chat/completions). Preserves exact narration text and supports standard TTS, voice design, and explicitly consented voice cloning.",
  rules: [{
    type: "input",
    field: "apiKey",
    title: "MiMo API Key",
    value: "",
    props: { type: "password", showPassword: true, autocomplete: "off" },
  }],
  models: [
    {
      id: "mimo-v2.5-tts",
      label: "MiMo V2.5 TTS",
      type: "audio",
      voices: [
        { title: "MiMo Default", voice: "mimo_default" },
        { title: "Chloe", voice: "Chloe" },
        { title: "Mia", voice: "Mia" },
        { title: "Milo", voice: "Milo" },
        { title: "Dean", voice: "Dean" },
        { title: "冰糖", voice: "冰糖" },
        { title: "茉莉", voice: "茉莉" },
        { title: "苏打", voice: "苏打" },
        { title: "白桦", voice: "白桦" },
      ],
    },
    {
      id: "mimo-v2.5-tts-voicedesign",
      label: "MiMo V2.5 TTS Voice Design",
      type: "audio",
    },
    {
      id: "mimo-v2.5-tts-voiceclone",
      label: "MiMo V2.5 TTS Voice Clone",
      type: "audio",
      rules: [{
        type: "switch",
        field: "voiceCloneConsent",
        title: "已取得说话人明确授权并同意复刻该音色",
        value: false,
      }],
    },
  ],
  async getPrice(this: ProviderContext<{ apiKey?: string }>) {
    return {
      price: "按 Xiaomi MiMo API 实际用量计费（未知精确单价）",
      tips: "请勿假定促销免费额度永久有效，生成前请确认账户计费与配额状态。",
    };
  },
  async generateAudio(this: ProviderContext<{ apiKey?: string }>, request: AudioRequest): Promise<MediaAsset[]> {
    this.signal?.throwIfAborted();
    const apiKey = typeof this.config.apiKey === "string" ? this.config.apiKey.trim() : "";
    if (!apiKey) throw new Error("请先配置 Xiaomi MiMo API Key");

    if (!["mimo-v2.5-tts", "mimo-v2.5-tts-voicedesign", "mimo-v2.5-tts-voiceclone"].includes(request.model)) {
      throw new Error(`不支持的 MiMo 语音模型：${request.model}`);
    }

    // Preserve exact narration text without automatic rewriting.
    const narrationText = request.text ?? request.prompt;
    if (!narrationText || !narrationText.trim()) throw new Error("请输入待合成的文本");

    const instructionParts = [
      request.text && request.prompt?.trim() ? request.prompt.trim() : "",
      typeof request.other?.style === "string" ? request.other.style.trim() : "",
      request.emotion?.trim() ? `Emotion: ${request.emotion.trim()}` : "",
      request.language?.trim() ? `Language: ${request.language.trim()}` : "",
    ].filter(Boolean);

    const messages: Array<{ role: "user" | "assistant"; content: string }> = [];
    if (instructionParts.length) {
      messages.push({ role: "user", content: instructionParts.join("\n") });
    } else if (request.model === "mimo-v2.5-tts-voicedesign") {
      throw new Error("Voice Design 模型请在风格/表演提示词中描述目标音色特征");
    }
    messages.push({ role: "assistant", content: narrationText });

    const audioConfig: Record<string, string> = { format: "wav" };
    if (request.model === "mimo-v2.5-tts") {
      audioConfig.voice = request.voice?.trim() || "mimo_default";
    } else if (request.model === "mimo-v2.5-tts-voiceclone") {
      if (request.other?.voiceCloneConsent !== true) {
        throw new Error("使用音色复刻前必须明确确认已取得说话人授权");
      }
      const reference = request.audios?.[0];
      if (!reference) throw new Error("Voice Clone 模型需要提供一段参考音频");
      if (reference.type === "base64") {
        const data = reference.data.startsWith("data:") ? reference.data : `data:${reference.mimeType};base64,${reference.data}`;
        audioConfig.voice = data;
      } else if (reference.type === "binary") {
        audioConfig.voice = `data:${reference.mimeType};base64,${Buffer.from(reference.data).toString("base64")}`;
      } else {
        throw new Error("Voice Clone 参考音频仅支持本地已读取的 WAV/MP3 数据");
      }
    }

    const response = await this.tool.fetch("https://api.xiaomimimo.com/v1/chat/completions", {
      method: "POST",
      signal: this.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: request.model,
        messages,
        audio: audioConfig,
        stream: false,
      }),
    });

    const payload = await response.json().catch(() => null) as {
      choices?: Array<{ message?: { audio?: { data?: string } } }>;
      error?: unknown;
    } | null;
    if (!response.ok) {
      throw new Error(this.tool.errorMessage(payload ?? `MiMo 语音生成失败（HTTP ${response.status}）`) || `MiMo 语音生成失败（HTTP ${response.status}）`);
    }

    const audioBase64 = payload?.choices?.[0]?.message?.audio?.data;
    if (typeof audioBase64 !== "string" || !audioBase64.trim()) {
      throw new Error("MiMo 未返回有效的音频数据");
    }

    const wavBytes = Buffer.from(audioBase64.replace(/\s/g, ""), "base64");
    if (wavBytes.byteLength < 44
      || wavBytes.subarray(0, 4).toString("ascii") !== "RIFF"
      || wavBytes.subarray(8, 12).toString("ascii") !== "WAVE") {
      throw new Error("MiMo 返回的音频不是有效的 WAV 格式");
    }

    if (request.format === "mp3" || request.sampleRate) {
      const converted = await this.tool.audio.convert(wavBytes, {
        format: request.format === "mp3" ? "mp3" : "wav",
        ...(request.sampleRate ? { sampleRate: request.sampleRate } : {}),
      });
      return [{ type: "binary", mediaType: "audio", data: converted.data, mimeType: converted.mimeType }];
    }
    return [{ type: "binary", mediaType: "audio", data: wavBytes, mimeType: "audio/wav" }];
  },
};
