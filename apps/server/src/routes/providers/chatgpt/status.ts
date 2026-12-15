import { Router } from "express";
import { success } from "@/lib/responseFormat";
import { assertLocalChatgptAccess, getOAuthAttemptStatus } from "@/utils/ai/chatgpt/auth";
import { getAccountStatuses } from "@/utils/ai/chatgpt/credentials";

export default Router().get("/", async (req, res) => {
  assertLocalChatgptAccess(req);
  res.set("Cache-Control", "no-store");
  const [accounts, attempt] = await Promise.all([
    getAccountStatuses(),
    Promise.resolve(getOAuthAttemptStatus()),
  ]);
  res.json(success({ accounts, attempt }));
});
