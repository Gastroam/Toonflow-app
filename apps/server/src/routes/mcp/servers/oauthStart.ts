import { Router } from "express";
import { z } from "zod";
import u from "@/utils";
import { validateFields } from "@/lib/middleware";
import { error, success } from "@/lib/responseFormat";

const router = Router();

export default router.post("/", validateFields({ id: z.uuid() }), async (req, res) => {
  if (!u.workspace.isLocalWorkspaceRequest(req)) return res.status(403).json(error("请在桌面端或服务器本机登录 MCP", null, 403));
  try {
    res.json(success(await u.mcpServers.startMcpOAuthLogin(req.body.id), "OAuth 授权已发起，请在浏览器中完成登录"));
  } catch (cause) {
    res.status(400).json(error(cause instanceof Error ? cause.message : String(cause), null, 400));
  }
});
