import u from "@/utils";
import { Router } from "express";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { getNativeExecutionManager } from "@/utils/nativeExecution/manager";
import { z } from "zod";

const router = Router();

export default router.post("/jobs/cancel", validateFields({ jobId: z.string().min(1).max(128) }), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供原生执行任务"), { status: 403 });
  const job = await getNativeExecutionManager().cancel(String(req.body.jobId));
  res.json(success({ job }, "任务已请求取消"));
});
