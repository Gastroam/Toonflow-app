import { z } from "zod";
import { getModelLimits, getModelReasoning } from "@/utils/ai/provider";
import { chatgptProviderId, getValidAccessToken } from "@/utils/ai/chatgpt/credentials";

const openaiModelsUrl = "https://api.openai.com/v1/models";

const chatgptCatalogModelSchema = z.object({
  slug: z.string().min(1),
  display_name: z.string().optional(),
  visibility: z.string().optional(),
});

const standardModelSchema = z.object({
  id: z.string().min(1),
  display_name: z.string().optional(),
  displayName: z.string().optional(),
  visibility: z.string().optional(),
});

const catalogResponseSchema = z.union([
  z.object({ models: z.array(chatgptCatalogModelSchema) }),
  z.object({ data: z.array(standardModelSchema) }),
]);

export type ChatgptModelInfo = {
  providerId: string;
  providerLabel: string;
  modelId: string;
  label: string;
  protocol: "openai-responses";
  contextWindow: number;
  maxOutputTokens: number;
  reasoningLevels: ReturnType<typeof getModelReasoning>["reasoningLevels"];
};

export async function fetchChatgptModels(signal?: AbortSignal): Promise<ChatgptModelInfo[]> {
  const accessToken = await getValidAccessToken(undefined, signal);
  const timeoutSignal = AbortSignal.timeout(30_000);
  const requestSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal;

  const response = await fetch(openaiModelsUrl, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    redirect: "error",
    signal: requestSignal,
  });

  if (!response.ok) {
    throw Object.assign(new Error(`获取 ChatGPT 模型列表失败（HTTP ${response.status}）`), { status: response.status });
  }

  const parsed = catalogResponseSchema.parse(await response.json());
  const entries = "models" in parsed
    ? parsed.models
        .filter(item => !item.visibility || item.visibility === "list" || item.visibility === "visible")
        .map(item => ({ id: item.slug.trim(), label: item.display_name?.trim() || item.slug.trim() }))
    : parsed.data
        .filter(item => !item.visibility || item.visibility === "list" || item.visibility === "visible")
        .map(item => ({ id: item.id.trim(), label: (item.display_name || item.displayName || item.id).trim() }));

  const seen = new Set<string>();
  const models: ChatgptModelInfo[] = [];
  for (const entry of entries) {
    if (!entry.id || seen.has(entry.id)) continue;
    seen.add(entry.id);
    const limits = getModelLimits("openai", entry);
    const reasoning = getModelReasoning("openai", entry, "openai-responses");
    models.push({
      providerId: chatgptProviderId,
      providerLabel: "ChatGPT",
      modelId: entry.id,
      label: entry.label,
      protocol: "openai-responses",
      contextWindow: limits.contextWindow,
      maxOutputTokens: limits.maxTokens,
      reasoningLevels: reasoning.reasoningLevels,
    });
  }
  return models;
}
