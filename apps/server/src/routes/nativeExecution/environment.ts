import u from "@/utils";
import { Router } from "express";
import { success } from "@/lib/responseFormat";
import { getNativeExecutionManager } from "@/utils/nativeExecution/manager";

const router = Router();

export default router.get("/", async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供原生环境发现"), { status: 403 });
  res.set("Cache-Control", "no-store");
  const workspace = typeof req.query.workspace === "string" && req.query.workspace ? req.query.workspace : undefined;
  const environment = await getNativeExecutionManager().discover(workspace, { recheck: req.query.recheck === "1" });
  res.json(success({ environment }));
});
