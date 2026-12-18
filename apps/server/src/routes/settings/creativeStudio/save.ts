import u from "@/utils";
import { Router } from "express";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import { creativeStudioSchema } from "@/utils/creativeStudio";

const router = Router();

export default router.put("/", validateFields({ creativeStudio: creativeStudioSchema }), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  const saved = u.creativeStudio.saveCreativeStudio(req.body.creativeStudio);
  res.json(success(saved, "Creative Studio guardado"));
});
