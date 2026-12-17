import { Router } from "express";
import { z } from "zod";
import u from "@/utils";
import { validateFields } from "@/lib/middleware";
import { error, success } from "@/lib/responseFormat";

const router = Router();

export default router.post("/", validateFields({ id: z.uuid() }), (req, res) => {
  if (!u.workspace.isLocalWorkspaceRequest(req)) return res.status(403).json(error("请在桌面端或服务器本机取消 MCP 登录", null, 403));
  u.mcpServers.cancelMcpOAuthLogin(req.body.id);
  res.json(success(null, "OAuth 登录已取消"));
});
