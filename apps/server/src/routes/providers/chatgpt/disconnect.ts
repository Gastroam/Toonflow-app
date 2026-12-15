import { Router } from "express";
import { z } from "zod";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { assertLocalChatgptAccess, disconnectChatgptAccount } from "@/utils/ai/chatgpt/auth";

export default Router().post("/", validateFields({
  registrationId: z.string().min(1).optional(),
}), async (req, res) => {
  assertLocalChatgptAccess(req);
  const { registrationId } = req.body as { registrationId?: string };
  res.json(success(await disconnectChatgptAccount(registrationId)));
});
