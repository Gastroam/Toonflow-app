import { Router } from "express";
import { z } from "zod";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import u from "@/utils";

// ACT (GF-MUS-4b §D/F): reconciliar el cargo de una composición Flow Music
// sin regenerar: lee el saldo actual contra la línea base persistida.
export default Router().post("/", validateFields({
  directory: z.string().min(1).max(4096), taskIds: z.array(z.uuid()).min(1).max(100),
}), async (req, res) => {
  u.workspace.assertLocalWorkstation(req);
  const { directory, taskIds } = req.body;
  const cwd = await u.workspace.resolveWorkspace(req, directory);
  res.set("Cache-Control", "no-store").json(success(await u.mediaTasks.reconcileMusic(cwd, taskIds, u.multiTenant.requestIdentity(req))));
});
