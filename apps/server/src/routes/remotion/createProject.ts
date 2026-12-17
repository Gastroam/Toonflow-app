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
  id: z.string().min(1).max(128).optional(),
  name: z.string().min(1).max(256).optional(),
}), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供 Remotion"), { status: 403 });
  const { directory } = await u.workspaceFile.resolveWorkspaceFile(req, req.body.directory, "");
  const project = await runWithLocalSessionValue(true, () => createRemotionContext(directory).createProject({ id: req.body.id, name: req.body.name }));
  res.json(success({ project }, "Remotion 项目已创建"));
});
