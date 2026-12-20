import u from "@/utils";
import { Router } from "express";
import { z } from "zod";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { alignWithElevenLabs } from "@/utils/media/elevenLabs";
import { hasPositiveLocalOwnerAuthorization } from "@/utils/nativeExecution/manager";

// Aligns an existing workspace audio asset (including MCP-generated narration)
// against an approved transcript without regenerating speech.
export default Router().post("/", validateFields({
  directory: z.string().min(1).max(4096),
  audioPath: z.string().min(1).max(4096),
  transcript: z.string().min(1).max(2_000_000),
  maxBillableUnits: z.number().finite().positive(),
}), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供 ElevenLabs"), { status: 403 });
  if (!hasPositiveLocalOwnerAuthorization()) {
    throw Object.assign(new Error("Alineación forzada requiere autorización local positiva del propietario"), { status: 403 });
  }
  const { directory } = await u.workspaceFile.resolveWorkspaceFile(req, req.body.directory as string, "");
  const result = await alignWithElevenLabs(directory, req.body.audioPath, req.body.transcript, {
    maxBillableUnits: req.body.maxBillableUnits,
  });
  res.set("Cache-Control", "no-store").json(success(result));
});
