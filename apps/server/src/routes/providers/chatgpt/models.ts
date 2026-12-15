import { Router } from "express";
import { success } from "@/lib/responseFormat";
import { assertLocalChatgptAccess } from "@/utils/ai/chatgpt/auth";
import { fetchChatgptModels } from "@/utils/ai/chatgpt/models";

export default Router().get("/", async (req, res) => {
  assertLocalChatgptAccess(req);
  res.set("Cache-Control", "no-store");
  res.json(success(await fetchChatgptModels()));
});
