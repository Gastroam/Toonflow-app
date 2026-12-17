import u from "@/utils";
import { Router } from "express";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { nativeExecutionPolicySchema, readNativeExecutionPolicy } from "@/utils/nativeExecution/manager";
import { z } from "zod";

const router = Router();

export default router.put("/", validateFields({ policy: nativeExecutionPolicySchema }), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供原生执行策略修改"), { status: 403 });
  const policy = nativeExecutionPolicySchema.parse(req.body.policy);
  const settings = u.conf.get("settings", {}) as Record<string, unknown>;
  // ACT:策略只由本接口（本地工作站断言后）写入；Agent 工具没有写策略的能力。
  u.conf.set("settings", { ...settings, nativeExecution: policy });
  res.json(success({ policy: readNativeExecutionPolicy() }, "原生执行策略已保存"));
});
