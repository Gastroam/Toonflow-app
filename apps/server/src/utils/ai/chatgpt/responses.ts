import { getValidAccessToken } from "@/utils/ai/chatgpt/credentials";

const approvedResponsesUrl = "https://api.openai.com/v1/responses";

const unsupportedChatgptParams = [
  "background",
  "conversation",
  "max_output_tokens",
  "max_tool_calls",
  "metadata",
  "moderation",
  "multi_agent",
  "prompt",
  "prompt_cache_retention",
  "safety_identifier",
  "temperature",
  "top_logprobs",
  "top_p",
  "truncation",
  "user",
  "previous_response_id",
] as const;

export function normalizeChatgptPayload(payload: Record<string, unknown>): Record<string, unknown> {
  const normalized: Record<string, unknown> = { ...payload };
  for (const key of unsupportedChatgptParams) {
    delete normalized[key];
  }
  normalized.store = false;
  normalized.stream = true;

  if (Array.isArray(normalized.input)) {
    normalized.input = normalized.input.map(item => {
      if (item && typeof item === "object" && (item as { role?: unknown }).role === "system") {
        return { ...(item as Record<string, unknown>), role: "developer" };
      }
      return item;
    });
  }
  return normalized;
}

export function createChatgptFetch(registrationId?: string, baseFetch: typeof fetch = globalThis.fetch): typeof fetch {
  return Object.assign(async (input: Parameters<typeof fetch>[0], init?: Parameters<typeof fetch>[1]) => {
    const rawUrl = typeof input === "string"
      ? input
      : input instanceof URL
        ? input.toString()
        : input.url;
    const parsedUrl = new URL(rawUrl);
    if (parsedUrl.origin + parsedUrl.pathname !== approvedResponsesUrl || parsedUrl.search || parsedUrl.hash) {
      throw Object.assign(new Error("ChatGPT 提供方仅允许请求官方 OpenAI Responses 端点"), { status: 403 });
    }

    const inputRequest = typeof input === "object" && "url" in input ? input : undefined;
    const signal = init?.signal ?? inputRequest?.signal;
    const accessToken = await getValidAccessToken(registrationId, signal ?? undefined);

    const headers = new Headers(init?.headers ?? inputRequest?.headers);
    headers.set("Authorization", `Bearer ${accessToken}`);

    return baseFetch(input, {
      ...init,
      headers,
      redirect: "error",
    });
  }, baseFetch);
}
