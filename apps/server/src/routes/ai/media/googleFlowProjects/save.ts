import { Router } from "express";
import { z } from "zod";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import u from "@/utils";
import { getGoogleFlowConfig, resolveProfileQueueKey } from "@/utils/media/googleFlow";
import { saveWorkspaceFlowProjectConfig } from "@/utils/media/googleFlowProjects";

export default Router().put("/", validateFields({
  directory: z.string().min(1).max(4096),
  mode: z.enum(["auto", "existing", "independent"]).optional(),
  activeProjectId: z.string().max(128).nullable().optional(),
  bindProject: z.object({
    id: z.string().regex(/^[A-Za-z0-9-]{1,128}$/),
    label: z.string().max(200).optional(),
    source: z.enum(["created", "existing"]).optional(),
  }).optional(),
  removeProjectId: z.string().max(128).optional(),
  clearPendingCreation: z.boolean().optional(),
}), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  const slot = await resolveProfileQueueKey(getGoogleFlowConfig());
  const saved = await saveWorkspaceFlowProjectConfig(req.body.directory, {
    mode: req.body.mode,
    activeProjectId: req.body.activeProjectId,
    bindProject: req.body.bindProject ? { ...req.body.bindProject, profile: slot.profile, home: slot.home } : undefined,
    removeProjectId: req.body.removeProjectId,
    clearPendingCreation: req.body.clearPendingCreation,
  });
  res.set("Cache-Control", "no-store").json(success(saved));
});
