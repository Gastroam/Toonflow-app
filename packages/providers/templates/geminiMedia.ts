/// <reference path="../types.d.ts" />

export default {
  id: "geminiMedia",
  label: "Gemini",
  version: "1.1.0",
  readme: "Google Gemini Developer API native image and speech provider (`x-goog-api-key`). Supports text-to-image, single/multi-reference image editing, and single-speaker Gemini TTS.",
  rules: [{
    type: "input",
    field: "apiKey",
    title: "Gemini API Key",
    value: "",
    props: { type: "password", showPassword: true, autocomplete: "off" },
  }],
  models: [
    {
      id: "gemini-3.1-flash-image",
      label: "Gemini 3.1 Flash Image",
      type: "image",
      mode: ["text", "singleImage", "multiReference"],
      imageSizes: ["1K", "2K", "4K"],
      imageRatios: ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "21:9", "5:4", "4:5", "4:1", "1:4", "8:1", "1:8"],
    },
    {
      id: "gemini-3.1-flash-lite-image",
      label: "Gemini 3.1 Flash Lite Image",
      type: "image",
      mode: ["text", "singleImage", "multiReference"],
      imageSizes: ["1K"],
      imageRatios: ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "21:9", "5:4", "4:5", "4:1", "1:4", "8:1", "1:8"],
    },
    {
      id: "gemini-3-pro-image",
      label: "Gemini 3 Pro Image",
      type: "image",
      mode: ["text", "singleImage", "multiReference"],
      imageSizes: ["1K", "2K", "4K"],
      imageRatios: ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "21:9", "5:4", "4:5"],
    },
    {
      id: "gemini-nano-banana-2.1",
      label: "Nano Banana 2.1",
      type: "image",
      mode: ["text", "singleImage", "multiReference"],
      imageSizes: ["1K", "2K", "4K"],
      imageRatios: ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "21:9", "5:4", "4:5", "4:1", "1:4", "8:1", "1:8"],
    },
    {
      id: "gemini-nano-banana-3",
      label: "Nano Banana 3",
      type: "image",
      mode: ["text", "singleImage", "multiReference"],
      imageSizes: ["1K", "2K", "4K"],
      imageRatios: ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "21:9", "5:4", "4:5", "4:1", "1:4", "8:1", "1:8"],
    },
    {
      id: "gemini-3.8-flash-tts",
      label: "Gemini 3.8 Flash TTS",
      type: "audio",
      voices: [
        { title: "Kore", voice: "Kore" },
        { title: "Puck", voice: "Puck" },
        { title: "Charon", voice: "Charon" },
        { title: "Fenrir", voice: "Fenrir" },
        { title: "Leda", voice: "Leda" },
        { title: "Orus", voice: "Orus" },
        { title: "Aoede", voice: "Aoede" },
        { title: "Zephyr", voice: "Zephyr" },
        { title: "Enceladus", voice: "Enceladus" },
      ],
      rules: [
        {
          type: "select",
          field: "voice",
          title: "音色",
          value: "Kore",
          options: [
            { label: "Kore", value: "Kore" },
            { label: "Puck", value: "Puck" },
            { label: "Charon", value: "Charon" },
            { label: "Fenrir", value: "Fenrir" },
            { label: "Leda", value: "Leda" },
            { label: "Orus", value: "Orus" },
            { label: "Aoede", value: "Aoede" },
            { label: "Zephyr", value: "Zephyr" },
            { label: "Enceladus", value: "Enceladus" },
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
    {
      id: "gemini-3.8-flash-lite-tts",
      label: "Gemini 3.8 Flash Lite TTS",
      type: "audio",
      voices: [
        { title: "Kore", voice: "Kore" },
        { title: "Puck", voice: "Puck" },
        { title: "Charon", voice: "Charon" },
        { title: "Fenrir", voice: "Fenrir" },
        { title: "Leda", voice: "Leda" },
        { title: "Orus", voice: "Orus" },
        { title: "Aoede", voice: "Aoede" },
        { title: "Zephyr", voice: "Zephyr" },
        { title: "Enceladus", voice: "Enceladus" },
      ],
      rules: [
        {
          type: "select",
          field: "voice",
          title: "音色",
          value: "Kore",
          options: [
            { label: "Kore", value: "Kore" },
            { label: "Puck", value: "Puck" },
            { label: "Charon", value: "Charon" },
            { label: "Fenrir", value: "Fenrir" },
            { label: "Leda", value: "Leda" },
            { label: "Orus", value: "Orus" },
            { label: "Aoede", value: "Aoede" },
            { label: "Zephyr", value: "Zephyr" },
            { label: "Enceladus", value: "Enceladus" },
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
  async getPrice(this: ProviderContext<{ apiKey?: string }>) {
    return {
      price: "按 Google Gemini API 实际用量计费（未知精确单价）",
      tips: "Gemini Developer API 按请求及输出分辨率/音频时长计费，生成前请确认配额与计费设置。",
    };
  },
  async generateImage(this: ProviderContext<{ apiKey?: string }>, request: ImageRequest): Promise<MediaAsset[]> {
    this.signal?.throwIfAborted();
    const apiKey = typeof this.config.apiKey === "string" ? this.config.apiKey.trim() : "";
    if (!apiKey) throw new Error("请先配置 Gemini API Key");
    const prompt = request.prompt?.trim();
    if (!prompt) throw new Error("请输入图片生成提示词");
    if (request.mask) throw new Error("当前 Gemini 图片接口不支持遮罩（mask）编辑");
    if (request.n !== undefined && request.n !== 1) throw new Error("当前 Gemini 图片接口每次请求仅支持生成 1 张图片");

    const baseRatios = ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "21:9", "5:4", "4:5"];
    const extendedRatios = [...baseRatios, "4:1", "1:4", "8:1", "1:8"];
    const standardSizes = ["1K", "2K", "4K"];
    const imageCaps: Record<string, { sizes: string[]; ratios: string[]; maxRefs: number }> = {
      "gemini-3.1-flash-image": { sizes: standardSizes, ratios: extendedRatios, maxRefs: 14 },
      "gemini-3.1-flash-lite-image": { sizes: ["1K"], ratios: extendedRatios, maxRefs: 14 },
      "gemini-3-pro-image": { sizes: standardSizes, ratios: baseRatios, maxRefs: 14 },
      "gemini-nano-banana-2.1": { sizes: standardSizes, ratios: extendedRatios, maxRefs: 14 },
      "gemini-nano-banana-3": { sizes: standardSizes, ratios: extendedRatios, maxRefs: 14 },
    };
    const cap = imageCaps[request.model];
    if (!cap) throw new Error(`不支持的 Gemini 图片模型：${request.model}`);
    if (request.ratio && !cap.ratios.includes(request.ratio)) throw new Error(`模型 ${request.model} 不支持比例 ${request.ratio}`);
    if (request.size && !cap.sizes.includes(request.size)) throw new Error(`模型 ${request.model} 不支持分辨率 ${request.size}`);
    if ((request.images?.length ?? 0) > cap.maxRefs) throw new Error(`模型 ${request.model} 最多支持 ${cap.maxRefs} 张参考图`);

    const toInlinePart = async (input: MediaInput) => {
      if (input.type === "base64") {
        const match = /^data:([^;,]+);base64,([\s\S]+)$/.exec(input.data);
        return { inlineData: { mimeType: match?.[1] ?? input.mimeType, data: (match?.[2] ?? input.data).replace(/\s/g, "") } };
      }
      if (input.type === "binary") {
        return { inlineData: { mimeType: input.mimeType, data: Buffer.from(input.data).toString("base64") } };
      }
      const res = await this.tool.fetch(input.url, { signal: this.signal });
      if (!res.ok) throw new Error(`读取参考图片失败（HTTP ${res.status}）`);
      const buf = Buffer.from(await res.arrayBuffer());
      return { inlineData: { mimeType: input.mimeType || res.headers.get("content-type")?.split(";")[0] || "image/png", data: buf.toString("base64") } };
    };

    const parts: Record<string, unknown>[] = [];
    for (const image of request.images ?? []) parts.push(await toInlinePart(image));
    parts.push({ text: prompt });

    const imageConfig: Record<string, string> = {};
    if (request.ratio) imageConfig.aspectRatio = request.ratio;
    if (request.size) imageConfig.imageSize = request.size;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(request.model)}:generateContent`;
    const response = await this.tool.fetch(endpoint, {
      method: "POST",
      signal: this.signal,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          responseModalities: ["TEXT", "IMAGE"],
          ...(Object.keys(imageConfig).length ? { imageConfig } : {}),
        },
      }),
    });

    const payload = await response.json().catch(() => null) as {
      candidates?: Array<{ finishReason?: string; content?: { parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }> } }>;
      error?: unknown;
    } | null;
    if (!response.ok) {
      throw new Error(this.tool.errorMessage(payload ?? `Gemini 图片生成失败（HTTP ${response.status}）`) || `Gemini 图片生成失败（HTTP ${response.status}）`);
    }

    const candidate = payload?.candidates?.[0];
    if (candidate?.finishReason && candidate.finishReason !== "STOP") {
      throw new Error(`Gemini 图片生成未正常完成（finishReason: ${candidate.finishReason}）`);
    }

    const outputParts = candidate?.content?.parts ?? [];
    const assets: MediaAsset[] = [];
    for (const part of outputParts) {
      const data = part.inlineData?.data;
      const mimeType = part.inlineData?.mimeType;
      if (data && mimeType?.startsWith("image/")) {
        assets.push({ type: "base64", mediaType: "image", data, mimeType });
      }
    }
    if (!assets.length) throw new Error("Gemini 未返回图片数据");
    return assets;
  },
  async generateAudio(this: ProviderContext<{ apiKey?: string }>, request: AudioRequest): Promise<MediaAsset[]> {
    this.signal?.throwIfAborted();
    const apiKey = typeof this.config.apiKey === "string" ? this.config.apiKey.trim() : "";
    if (!apiKey) throw new Error("请先配置 Gemini API Key");
    if (!["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"].includes(request.model)) {
      throw new Error(`不支持的 Gemini 语音模型：${request.model}`);
    }
    if (request.audios?.length || request.images?.length) {
      throw new Error("当前 Gemini 语音模型不支持参考音频或参考图片");
    }
    if (request.format && !["wav", "mp3", "pcm"].includes(request.format)) {
      throw new Error(`Gemini 语音暂不支持输出格式：${request.format}`);
    }
    if (request.speed !== undefined && request.speed !== 1) {
      throw new Error("当前 Gemini 语音接口不支持语速倍率参数，请在表演风格中描述节奏");
    }
    if (request.volume !== undefined || request.pitch !== undefined) {
      throw new Error("当前 Gemini 语音接口不支持音量或音调数值参数");
    }

    const spokenText = (request.text ?? request.prompt ?? "").trim();
    if (!spokenText) throw new Error("请输入待合成的文本");

    const rawStyle = typeof request.other?.style === "string" ? request.other.style.trim() : "";
    const extraStyle = [
      rawStyle,
      request.text && request.prompt?.trim() ? request.prompt.trim() : "",
      request.emotion?.trim() ? `Emotion: ${request.emotion.trim()}` : "",
    ].filter(Boolean).join("; ");

    const part: Record<string, unknown> = { text: spokenText };
    if (extraStyle) part.speechMetadata = { style: extraStyle };

    const voiceName = (request.voice ?? (typeof request.other?.voice === "string" ? request.other.voice : "")).trim() || "Kore";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(request.model)}:generateContent`;
    const response = await this.tool.fetch(endpoint, {
      method: "POST",
      signal: this.signal,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [part] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      }),
    });

    const payload = await response.json().catch(() => null) as {
      candidates?: Array<{ finishReason?: string; content?: { parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }> } }>;
      error?: unknown;
    } | null;
    if (!response.ok) {
      throw new Error(this.tool.errorMessage(payload ?? `Gemini 语音生成失败（HTTP ${response.status}）`) || `Gemini 语音生成失败（HTTP ${response.status}）`);
    }

    const candidate = payload?.candidates?.[0];
    if (candidate?.finishReason && candidate.finishReason !== "STOP") {
      throw new Error(`Gemini 语音生成未正常完成（finishReason: ${candidate.finishReason}）`);
    }

    const audioPart = candidate?.content?.parts?.find(item => item.inlineData?.data && item.inlineData?.mimeType?.startsWith("audio/"));
    if (!audioPart?.inlineData?.data) throw new Error("Gemini 未返回音频数据");

    const rawBytes = Buffer.from(audioPart.inlineData.data, "base64");
    if (!rawBytes.byteLength) throw new Error("Gemini 返回的音频数据为空");

    const mime = (audioPart.inlineData.mimeType ?? "").toLowerCase();
    let wavBytes: Uint8Array;
    if (mime.includes("wav")) {
      if (rawBytes.byteLength < 44 || rawBytes.subarray(0, 4).toString("ascii") !== "RIFF" || rawBytes.subarray(8, 12).toString("ascii") !== "WAVE") {
        throw new Error("Gemini 返回的 WAV 音频头无效");
      }
      wavBytes = rawBytes;
    } else if (mime.includes("l16") || mime.includes("pcm")) {
      if (request.format === "pcm" && !request.sampleRate) {
        return [{ type: "binary", mediaType: "audio", data: rawBytes, mimeType: "audio/pcm" }];
      }
      const rateMatch = /rate=(\d+)/i.exec(mime);
      const sampleRate = rateMatch ? Number(rateMatch[1]) : 24000;
      const header = Buffer.alloc(44);
      header.write("RIFF", 0, "ascii");
      header.writeUInt32LE(36 + rawBytes.byteLength, 4);
      header.write("WAVE", 8, "ascii");
      header.write("fmt ", 12, "ascii");
      header.writeUInt32LE(16, 16);
      header.writeUInt16LE(1, 20);
      header.writeUInt16LE(1, 22);
      header.writeUInt32LE(sampleRate, 24);
      header.writeUInt32LE(sampleRate * 2, 28);
      header.writeUInt16LE(2, 32);
      header.writeUInt16LE(16, 34);
      header.write("data", 36, "ascii");
      header.writeUInt32LE(rawBytes.byteLength, 40);
      wavBytes = Buffer.concat([header, rawBytes]);
    } else {
      throw new Error(`Gemini 返回了不支持的音频格式：${mime || "unknown"}`);
    }

    const targetFormat = request.format === "mp3" ? "mp3" : "wav";
    if (targetFormat === "mp3" || request.sampleRate) {
      const converted = await this.tool.audio.convert(wavBytes, {
        format: targetFormat,
        ...(request.sampleRate ? { sampleRate: request.sampleRate } : {}),
      });
      return [{ type: "binary", mediaType: "audio", data: converted.data, mimeType: converted.mimeType }];
    }
    return [{ type: "binary", mediaType: "audio", data: wavBytes, mimeType: "audio/wav" }];
  },
};
