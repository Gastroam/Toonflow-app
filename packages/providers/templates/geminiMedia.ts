/// <reference path="../types.d.ts" />

export default {
  id: "geminiMedia",
  label: "Gemini",
  version: "1.0.0",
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

    const imageCaps: Record<string, { sizes: string[]; ratios: string[] }> = {
      "gemini-3.1-flash-image": {
        sizes: ["1K", "2K", "4K"],
        ratios: ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "21:9", "5:4", "4:5", "4:1", "1:4", "8:1", "1:8"],
      },
      "gemini-3.1-flash-lite-image": {
        sizes: ["1K"],
        ratios: ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "21:9", "5:4", "4:5", "4:1", "1:4", "8:1", "1:8"],
      },
      "gemini-3-pro-image": {
        sizes: ["1K", "2K", "4K"],
        ratios: ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "21:9", "5:4", "4:5"],
      },
      "gemini-nano-banana-2.1": {
        sizes: ["1K", "2K", "4K"],
        ratios: ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "21:9", "5:4", "4:5", "4:1", "1:4", "8:1", "1:8"],
      },
      "gemini-nano-banana-3": {
        sizes: ["1K", "2K", "4K"],
        ratios: ["1:1", "16:9", "9:16", "4:3", "3:4", "3:2", "2:3", "21:9", "5:4", "4:5", "4:1", "1:4", "8:1", "1:8"],
      },
    };
    const cap = imageCaps[request.model];
    if (!cap) throw new Error(`不支持的 Gemini 图片模型：${request.model}`);
    if (request.ratio && !cap.ratios.includes(request.ratio)) throw new Error(`模型 ${request.model} 不支持比例 ${request.ratio}`);
    if (request.size && !cap.sizes.includes(request.size)) throw new Error(`模型 ${request.model} 不支持分辨率 ${request.size}`);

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
    if (request.mask) parts.push(await toInlinePart(request.mask));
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
      candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }> } }>;
      error?: unknown;
    } | null;
    if (!response.ok) {
      throw new Error(this.tool.errorMessage(payload ?? `Gemini 图片生成失败（HTTP ${response.status}）`) || `Gemini 图片生成失败（HTTP ${response.status}）`);
    }

    const outputParts = payload?.candidates?.[0]?.content?.parts ?? [];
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

    const spokenText = (request.text ?? request.prompt ?? "").trim();
    if (!spokenText) throw new Error("请输入待合成的文本");
    const styleParts = [
      request.text && request.prompt?.trim() ? request.prompt.trim() : "",
      request.emotion?.trim() ? `Emotion: ${request.emotion.trim()}` : "",
      request.language?.trim() ? `Language: ${request.language.trim()}` : "",
    ].filter(Boolean);
    const fullText = styleParts.length ? `[${styleParts.join("; ")}]\n${spokenText}` : spokenText;

    const voiceName = request.voice?.trim() || "Kore";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(request.model)}:generateContent`;
    const response = await this.tool.fetch(endpoint, {
      method: "POST",
      signal: this.signal,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: fullText }] }],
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
      candidates?: Array<{ content?: { parts?: Array<{ inlineData?: { mimeType?: string; data?: string } }> } }>;
      error?: unknown;
    } | null;
    if (!response.ok) {
      throw new Error(this.tool.errorMessage(payload ?? `Gemini 语音生成失败（HTTP ${response.status}）`) || `Gemini 语音生成失败（HTTP ${response.status}）`);
    }

    const audioPart = payload?.candidates?.[0]?.content?.parts?.find(part => part.inlineData?.data && part.inlineData?.mimeType?.startsWith("audio/"));
    if (!audioPart?.inlineData?.data) throw new Error("Gemini 未返回音频数据");

    const rawBytes = Buffer.from(audioPart.inlineData.data, "base64");
    if (!rawBytes.byteLength) throw new Error("Gemini 返回的音频数据为空");

    const mime = (audioPart.inlineData.mimeType ?? "").toLowerCase();
    let wavBytes: Uint8Array;
    if (mime.includes("wav") && rawBytes.byteLength >= 44 && rawBytes.subarray(0, 4).toString("ascii") === "RIFF") {
      wavBytes = rawBytes;
    } else if (mime.includes("l16") || mime.includes("pcm")) {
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
      return [{ type: "binary", mediaType: "audio", data: rawBytes, mimeType: mime.split(";")[0] || "audio/wav" }];
    }

    const targetFormat = request.format === "mp3" ? "mp3" : request.format === "wav" || !request.format ? "wav" : undefined;
    if (targetFormat && (targetFormat === "mp3" || request.sampleRate)) {
      const converted = await this.tool.audio.convert(wavBytes, {
        format: targetFormat,
        ...(request.sampleRate ? { sampleRate: request.sampleRate } : {}),
      });
      return [{ type: "binary", mediaType: "audio", data: converted.data, mimeType: converted.mimeType }];
    }
    return [{ type: "binary", mediaType: "audio", data: wavBytes, mimeType: "audio/wav" }];
  },
};
