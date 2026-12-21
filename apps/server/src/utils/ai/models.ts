import { t } from "@/lib/i18n";
import { z } from "zod";
import { getProviderBaseUrl } from "@/utils/ai/provider";

const modelSchema = z.object({
  id: z.string().optional(), name: z.string().optional(),
  display_name: z.string().optional(), displayName: z.string().optional(),
  inputTokenLimit: z.number().int().positive().optional(),
  outputTokenLimit: z.number().int().positive().optional(),
  // CTX-2: provider-advertised capacity variants across gateways
  // (OpenAI/OpenRouter/Anthropic-style shapes, incl. nested top_provider).
  contextWindow: z.number().int().positive().optional(),
  context_window: z.number().int().positive().optional(),
  context_length: z.number().int().positive().optional(),
  max_input_tokens: z.number().int().positive().optional(),
  max_output_tokens: z.number().int().positive().optional(),
  max_completion_tokens: z.number().int().positive().optional(),
  max_tokens: z.number().int().positive().optional(),
  top_provider: z.object({
    context_length: z.number().int().positive().optional(),
    max_completion_tokens: z.number().int().positive().optional(),
  }).optional(),
  limits: z.object({
    input: z.number().int().positive().optional(),
    output: z.number().int().positive().optional(),
  }).optional(),
  limit: z.object({
    context: z.number().int().positive().optional().catch(undefined),
    input: z.number().int().positive().optional().catch(undefined),
    output: z.number().int().positive().optional().catch(undefined),
  }).optional().catch(undefined),
});

function advertisedLimits(item: z.infer<typeof modelSchema>, hostname: string) {
  const limit = hostname === "opencode.ai" ? item.limit : undefined;
  const first = (...values: (number | undefined)[]) => values.find(value => value !== undefined);
  return {
    advertisedContextWindow: first(item.contextWindow, item.top_provider?.context_length, item.context_length, item.context_window, item.inputTokenLimit, item.limits?.input, item.max_input_tokens, limit?.context),
    advertisedMaxOutputTokens: first(item.max_output_tokens, item.top_provider?.max_completion_tokens, item.max_completion_tokens, item.outputTokenLimit, item.limits?.output, limit?.output),
    advertisedMaxInputTokens: first(item.max_input_tokens, item.inputTokenLimit, item.limits?.input, limit?.input),
  };
}

export async function fetchProviderModels({ apiUrl, protocol, apiKey, headers: customHeaders, signal }: { apiUrl: string; protocol: string; apiKey: string; headers?: Record<string, string>; signal?: AbortSignal }) {
  const url = new URL(getProviderBaseUrl(apiUrl, protocol));
  url.pathname = `${url.pathname.replace(/\/+$/, "")}${protocol === "anthropic-messages" ? "/v1" : ""}/models`;
  const headers = new Headers({ Accept: "application/json" });
  if (protocol === "anthropic-messages") {
    headers.set("anthropic-version", "2023-06-01");
    headers.set("x-api-key", apiKey);
    url.searchParams.set("limit", "1000");
  } else if (apiKey) headers.set("Authorization", `Bearer ${apiKey}`);
  for (const [name, value] of Object.entries(customHeaders ?? {})) headers.set(name, value);

  const models = new Map<string, { id: string; label: string; advertisedContextWindow?: number; advertisedMaxOutputTokens?: number; advertisedMaxInputTokens?: number }>();
  const cursors = new Set<string>();
  const timeoutSignal = AbortSignal.timeout(30000);
  const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;
  while (true) {
    const response = await fetch(url, { headers, signal: requestSignal, redirect: "error" });
    if (!response.ok) throw new Error(t`模型列表获取失败（HTTP ${response.status}），请检查 API 地址、连接协议和密钥是否正确。`);
    const result = z.object({
      data: z.array(modelSchema),
      has_more: z.boolean().optional(), last_id: z.string().nullable().optional(),
    }).parse(await response.json());
    const items = result.data;
    for (const item of items) {
      const id = item.id?.trim();
      if (!id) throw new Error("获取到的模型列表包含无效的模型 ID，无法正常加载。");
      models.set(id, { id, label: item.display_name || item.displayName || id, ...advertisedLimits(item, url.hostname) });
    }
    const cursor = protocol === "anthropic-messages" && result.has_more ? result.last_id : undefined;
    if (protocol === "anthropic-messages" && result.has_more && !cursor) throw new Error("模型列表缺少分页游标，无法继续获取后续模型。");
    if (!cursor) break;
    if (cursors.has(cursor)) throw new Error("模型列表返回了重复的分页游标，已停止获取后续模型。");
    cursors.add(cursor);
    url.searchParams.set("after_id", cursor);
  }
  return [...models.values()];
}
