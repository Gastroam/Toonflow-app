import u from "@/utils";
import { Router } from "express";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { readVoiceProfiles } from "@/utils/media/voiceProfiles";
import { z } from "zod";

const router = Router();

export default router.get("/", validateFields({ directory: z.string().min(1).max(4096) }, "query"), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供 ElevenLabs"), { status: 403 });
  const { directory } = await u.workspaceFile.resolveWorkspaceFile(req, req.query.directory as string, "");
  const document = await readVoiceProfiles(directory);
  res.set("Cache-Control", "no-store");
  res.json(success({ profiles: document.profiles, revision: document.revision }));
});
