/// <reference path="../types.d.ts" />

export default {
  id: "xiaomiMimo",
  label: "Xiaomi MiMo",
  version: "1.1.0",
  readme: "Xiaomi MiMo TTS native audio provider (default https://api.xiaomimimo.com/v1; configurable for dedicated endpoints such as https://token-plan-sgp.xiaomimimo.com/v1). Preserves exact narration text via assistant role and performance style via user role. Voice design and voice clone remain disabled until independently qualified.",
  rules: [{
    type: "input",
    field: "apiKey",
    title: "MiMo API Key",
    value: "",
    props: { type: "password", showPassword: true, autocomplete: "off" },
  }, {
    type: "input",
    field: "baseUrl",
    title: "API Base URL",
    value: "https://api.xiaomimimo.com/v1",
    props: { placeholder: "https://api.xiaomimimo.com/v1" },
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
      rules: [
        {
          type: "select",
          field: "voice",
          title: "音色",
          value: "mimo_default",
          options: [
            { label: "MiMo Default", value: "mimo_default" },
            { label: "Chloe", value: "Chloe" },
            { label: "Mia", value: "Mia" },
            { label: "Milo", value: "Milo" },
            { label: "Dean", value: "Dean" },
            { label: "冰糖", value: "冰糖" },
            { label: "茉莉", value: "茉莉" },
            { label: "苏打", value: "苏打" },
            { label: "白桦", value: "白桦" },
          ],
        },
        {
          type: "input",
          field: "style",
          title: "表演风格",
          value: "",
          props: { type: "textarea", rows: 2, placeholder: "如：克制、沉稳的电影旁白，自然发音，慢节奏" },
        },
      ],
    },
  ],
  async getPrice(this: ProviderContext<{ apiKey?: string; baseUrl?: string }>) {
    return {
      price: "按 Xiaomi MiMo API 实际用量计费（未知精确单价）",
      tips: "请勿假定促销免费额度永久有效，生成前请确认账户计费与配额状态。",
    };
  },
  async generateAudio(this: ProviderContext<{ apiKey?: string; baseUrl?: string }>, request: AudioRequest): Promise<MediaAsset[]> {
    this.signal?.throwIfAborted();
    const apiKey = typeof this.config.apiKey === "string" ? this.config.apiKey.trim() : "";
    if (!apiKey) throw new Error("请先配置 Xiaomi MiMo API Key");
    const rawBaseUrl = typeof this.config.baseUrl === "string" && this.config.baseUrl.trim()
      ? this.config.baseUrl.trim()
      : "https://api.xiaomimimo.com/v1";
    let parsedBaseUrl: URL;
    try {
      parsedBaseUrl = new URL(rawBaseUrl);
    } catch {
      throw new Error("Xiaomi MiMo Base URL 格式无效");
    }
    if (parsedBaseUrl.protocol !== "https:" || parsedBaseUrl.username || parsedBaseUrl.password) {
      throw new Error("Xiaomi MiMo Base URL 仅支持不含凭据的 HTTPS 地址");
    }
    const baseUrl = parsedBaseUrl.toString().replace(/\/+$/, "").replace(/\/chat\/completions$/i, "");
    if (request.model !== "mimo-v2.5-tts") {
      throw new Error(`当前仅启用 mimo-v2.5-tts，模型 ${request.model} 尚未通过生产准入验证`);
    }
    if (request.images?.length || request.audios?.length) {
      throw new Error("mimo-v2.5-tts 不支持参考图片或参考音频");
    }
    if (request.format && !["wav", "mp3"].includes(request.format)) {
      throw new Error(`MiMo 语音暂不支持输出格式：${request.format}`);
    }
    if (request.speed !== undefined && request.speed !== 1) {
      throw new Error("当前 MiMo 语音接口不支持语速倍率参数，请在表演风格中描述节奏");
    }
    if (request.volume !== undefined || request.pitch !== undefined) {
      throw new Error("当前 MiMo 语音接口不支持音量或音调数值参数");
    }

    // Preserve exact narration text without automatic optimization.
    const narrationText = request.text ?? request.prompt;
    if (!narrationText || !narrationText.trim()) throw new Error("请输入待合成的文本");

    const style = typeof request.other?.style === "string" ? request.other.style.trim() : "";
    const instructionParts = [
      style,
      request.text && request.prompt?.trim() ? request.prompt.trim() : "",
      request.emotion?.trim() ? `Emotion: ${request.emotion.trim()}` : "",
    ].filter(Boolean);

    const messages: Array<{ role: "user" | "assistant"; content: string }> = [];
    if (instructionParts.length) {
      messages.push({ role: "user", content: instructionParts.join("\n") });
    }
    messages.push({ role: "assistant", content: narrationText });

    const voice = (request.voice ?? (typeof request.other?.voice === "string" ? request.other.voice : "")).trim() || "mimo_default";
    const response = await this.tool.fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      signal: this.signal,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: request.model,
        messages,
        audio: { format: "wav", voice },
        stream: false,
      }),
    });

    const payload = await response.json().catch(() => null) as {
      choices?: Array<{ finish_reason?: string; message?: { audio?: { data?: string } } }>;
      error?: unknown;
    } | null;
    if (!response.ok) {
      throw new Error(this.tool.errorMessage(payload ?? `MiMo 语音生成失败（HTTP ${response.status}）`) || `MiMo 语音生成失败（HTTP ${response.status}）`);
    }

    const choice = payload?.choices?.[0];
    if (choice?.finish_reason && !["stop", "completed"].includes(choice.finish_reason)) {
      throw new Error(`MiMo 语音生成未正常完成（finish_reason: ${choice.finish_reason}）`);
    }

    const audioBase64 = choice?.message?.audio?.data;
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
