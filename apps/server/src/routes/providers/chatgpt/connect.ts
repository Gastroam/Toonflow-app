import { Router } from "express";
import { success } from "@/lib/responseFormat";
import { assertLocalChatgptAccess, startChatgptOAuth } from "@/utils/ai/chatgpt/auth";

export default Router().post("/", async (req, res) => {
  assertLocalChatgptAccess(req);
  res.json(success(await startChatgptOAuth()));
});
