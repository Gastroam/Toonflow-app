import { Router } from "express";
import { z } from "zod";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import u from "@/utils";
import { getGoogleFlowConfig, listGoogleFlowRemoteProjects, resolveProfileQueueKey } from "@/utils/media/googleFlow";
import { getWorkspaceFlowProjectConfig } from "@/utils/media/googleFlowProjects";

export default Router().get("/", validateFields({
  directory: z.string().min(1).max(4096),
  includeRemote: z.enum(["true", "false"]).optional(),
}, "query"), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  const query = req.query as { directory: string; includeRemote?: "true" | "false" };
  const slot = await resolveProfileQueueKey(getGoogleFlowConfig());
  const workspace = await getWorkspaceFlowProjectConfig(query.directory);
  const remoteProjects = query.includeRemote === "true"
    ? await listGoogleFlowRemoteProjects(slot.profile || undefined)
    : undefined;
  res.set("Cache-Control", "no-store").json(success({
    profile: slot.profile || null,
    home: slot.home,
    workspace,
    ...(remoteProjects !== undefined ? { remoteProjects } : {}),
  }));
});
