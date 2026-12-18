import u from "@/utils";
import { Router } from "express";
import { success } from "@/lib/responseFormat";
import { creativeStudioRoles } from "@/utils/creativeStudio";

const router = Router();

export default router.get("/", (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  res.set("Cache-Control", "no-store");
  res.json(success({ roles: creativeStudioRoles, ...u.creativeStudio.readCreativeStudio() }));
});
