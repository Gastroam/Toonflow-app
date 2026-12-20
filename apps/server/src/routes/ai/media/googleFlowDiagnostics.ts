import { Router } from "express";
import { success } from "@/lib/responseFormat";
import u from "@/utils";
import { getGoogleFlowRuntimeDiagnostics } from "@/utils/media/googleFlow";

export default Router().get("/", async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  res.set("Cache-Control", "no-store").json(success(await getGoogleFlowRuntimeDiagnostics()));
});
