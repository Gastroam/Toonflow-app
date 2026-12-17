import { Router } from "express";
import { z } from "zod";
import u from "@/utils";
import { validateFields } from "@/lib/middleware";
import { error, success } from "@/lib/responseFormat";

const router = Router();

export default router.post("/", validateFields({ id: z.uuid() }), async (req, res) => {
  if (!u.workspace.isLocalWorkspaceRequest(req)) return res.status(403).json(error("请在桌面端或服务器本机断开 MCP 登录", null, 403));
  const result = await u.mcpServers.disconnectMcpOAuth(req.body.id);
  res.json(success(result, result.revokedRemotely ? "MCP 登录已断开并在授权服务器撤销" : "本地凭据已删除；远程撤销未确认（服务器不可用或不支持）"));
});
