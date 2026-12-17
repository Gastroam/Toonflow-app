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
  clip: z.string().min(1).max(128),
  kind: z.enum(["media", "still"]).optional(),
  frame: z.number().int().nonnegative().optional(),
  frameRange: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]).optional(),
  inputProps: z.record(z.string(), z.unknown()).optional(),
  outputPath: z.string().min(1).max(4096).optional(),
  mode: z.enum(["nativeWorkspace", "trustedHost"]).optional(),
  concurrency: z.number().int().positive().max(64).optional(),
  scale: z.number().positive().max(8).optional(),
  quality: z.number().int().min(1).max(100).optional(),
  assetRefs: z.array(z.string().min(1).max(4096)).max(256).optional(),
  overwrite: z.boolean().optional(),
  timingPath: z.string().min(1).max(4096).optional(),
}), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供 Remotion"), { status: 403 });
  const { directory } = await u.workspaceFile.resolveWorkspaceFile(req, req.body.directory, "");
  const job = await runWithLocalSessionValue(true, () => createRemotionContext(directory).render(req.body.project, req.body.clip, {
    kind: req.body.kind, frame: req.body.frame, frameRange: req.body.frameRange,
    inputProps: req.body.inputProps, outputPath: req.body.outputPath, mode: req.body.mode,
    concurrency: req.body.concurrency, scale: req.body.scale, quality: req.body.quality,
    assetRefs: req.body.assetRefs, timingPath: req.body.timingPath, overwrite: req.body.overwrite,
  }));
  res.json(success({ job }, "Remotion 渲染已启动"));
});
