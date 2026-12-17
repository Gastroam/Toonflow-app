import u from "@/utils";
import { Router } from "express";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { createRemotionContext } from "@/utils/remotion/manager";
import { runWithLocalSessionValue } from "@/utils/workspace/index";
import { z } from "zod";

const router = Router();

export default router.post("/", validateFields({
  directory: z.string().min(1).max(4096),
  project: z.string().min(1).max(128),
  port: z.number().int().min(1024).max(65535).optional(),
  mode: z.enum(["nativeWorkspace", "trustedHost"]).optional(),
}), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供 Remotion Studio"), { status: 403 });
  const { directory } = await u.workspaceFile.resolveWorkspaceFile(req, req.body.directory, "");
  const studio = await runWithLocalSessionValue(true, () => createRemotionContext(directory).studioStart(req.body.project, { port: req.body.port, mode: req.body.mode }));
  res.json(success({ studio }, "Remotion Studio 已启动"));
});
