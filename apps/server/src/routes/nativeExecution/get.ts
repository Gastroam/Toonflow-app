import u from "@/utils";
import { Router } from "express";
import { success } from "@/lib/responseFormat";
import { nativeExecutionPolicyError, readNativeExecutionPolicy } from "@/utils/nativeExecution/manager";

const router = Router();

export default router.get("/", async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供原生执行"), { status: 403 });
  res.set("Cache-Control", "no-store");
  res.json(success({ policy: readNativeExecutionPolicy(), policyError: nativeExecutionPolicyError(), multiTenantEnabled: false }));
});
