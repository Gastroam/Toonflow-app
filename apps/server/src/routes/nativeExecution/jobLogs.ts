import u from "@/utils";
import { Router } from "express";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { getNativeExecutionManager } from "@/utils/nativeExecution/manager";
import { z } from "zod";

const router = Router();

export default router.get("/jobLogs", validateFields({
  jobId: z.string().min(1).max(128),
  tailBytes: z.coerce.number().int().positive().max(262144).optional(),
}, "query"), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供原生执行日志"), { status: 403 });
  res.set("Cache-Control", "no-store");
  const logs = await getNativeExecutionManager().logs(String(req.query.jobId), {
    tailBytes: req.query.tailBytes === undefined ? undefined : Number(req.query.tailBytes),
  });
  res.json(success({ logs }));
});
