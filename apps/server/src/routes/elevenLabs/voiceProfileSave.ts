import u from "@/utils";
import { Router } from "express";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { saveVoiceProfile, voiceProfileSchema } from "@/utils/media/voiceProfiles";
import { z } from "zod";

const router = Router();

export default router.post("/", validateFields({
  directory: z.string().min(1).max(4096),
  profile: voiceProfileSchema,
  expectedRevision: z.string().max(128).optional(),
}), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供 ElevenLabs"), { status: 403 });
  const { directory } = await u.workspaceFile.resolveWorkspaceFile(req, req.body.directory, "");
  const saved = await saveVoiceProfile(directory, req.body.profile, req.body.expectedRevision);
  res.json(success({ profiles: saved.profiles, revision: saved.revision }, "语音档案已保存"));
});
