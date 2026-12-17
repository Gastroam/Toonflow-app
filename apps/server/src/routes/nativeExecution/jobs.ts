import u from "@/utils";
import { Router } from "express";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { getNativeExecutionManager } from "@/utils/nativeExecution/manager";
import { z } from "zod";

const router = Router();

export default router.get("/jobs", validateFields({
  workspace: z.string().min(1).max(4096).optional(),
  status: z.enum(["queued", "running", "succeeded", "failed", "cancelled", "interrupted"]).optional(),
  limit: z.coerce.number().int().positive().max(200).optional(),
}, "query"), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供原生执行任务"), { status: 403 });
  res.set("Cache-Control", "no-store");
  const jobs = await getNativeExecutionManager().list({
    workspace: req.query.workspace as string | undefined,
    status: req.query.status as string | undefined,
    limit: req.query.limit === undefined ? undefined : Number(req.query.limit),
  });
  res.json(success({ jobs }));
});
