import u from "@/utils";
import { Router } from "express";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { createRemotionContext } from "@/utils/remotion/manager";
import { runWithLocalSessionValue } from "@/utils/workspace/index";
import { z } from "zod";

const router = Router();

const clipTransition = z.enum(["cut", "fade", "fadeblack", "fadewhite", "wipeleft", "wiperight", "smoothleft", "smoothright", "circleopen"]);

export default router.post("/", validateFields({
  directory: z.string().min(1).max(4096),
  clips: z.array(z.strictObject({
    path: z.string().min(1).max(4096),
    trimStartSeconds: z.number().nonnegative().optional(),
    trimEndSeconds: z.number().positive().optional(),
    transitionOut: clipTransition.optional(),
    transitionDurationSeconds: z.number().positive().max(10).optional(),
    audioOffsetSeconds: z.number().min(-10).max(10).optional(),
  })).min(1).max(512),
  outputPath: z.string().min(1).max(4096),
  width: z.number().int().positive().max(16384).optional(),
  height: z.number().int().positive().max(16384).optional(),
  fps: z.number().positive().max(480).optional(),
  transition: z.enum(["cut", "xfade"]).optional(),
  transitionDurationSeconds: z.number().positive().max(10).optional(),
  audioPolicy: z.enum(["retain", "mute", "separate"]).optional(),
  mode: z.enum(["nativeWorkspace", "trustedHost"]).optional(),
}), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供序列组装"), { status: 403 });
  const { directory } = await u.workspaceFile.resolveWorkspaceFile(req, req.body.directory, "");
  const job = await runWithLocalSessionValue(true, () => createRemotionContext(directory).assembleSequence({
    clips: req.body.clips, outputPath: req.body.outputPath, width: req.body.width, height: req.body.height,
    fps: req.body.fps, transition: req.body.transition, transitionDurationSeconds: req.body.transitionDurationSeconds, audioPolicy: req.body.audioPolicy, mode: req.body.mode,
  }));
  res.json(success({ job }, "序列组装已启动"));
});
