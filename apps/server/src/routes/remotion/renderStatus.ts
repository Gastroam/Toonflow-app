import u from "@/utils";
import { Router } from "express";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { createRemotionContext } from "@/utils/remotion/manager";
import { runWithLocalSessionValue } from "@/utils/workspace/index";
import { z } from "zod";

const router = Router();

export default router.get("/", validateFields({ directory: z.string().min(1).max(4096), jobId: z.string().min(1).max(128), project: z.string().min(1).max(128).optional() }, "query"), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供 Remotion"), { status: 403 });
  const { directory } = await u.workspaceFile.resolveWorkspaceFile(req, req.query.directory as string, "");
  const status = await runWithLocalSessionValue(true, () => createRemotionContext(directory).jobStatus(req.query.jobId as string, req.query.project as string | undefined));
  res.set("Cache-Control", "no-store");
  res.json(success({ status }));
});
