import { Router } from "express";
import { z } from "zod";
import { dirname, join } from "node:path";
import { readFile, writeAtomic } from "@toonflow/file";
import u from "@/utils";
import { validateFields } from "@/lib/middleware";
import { error, success } from "@/lib/responseFormat";

const router = Router();

// ACT (NEX-REM-1a §G): diagnóstico local y acotado del congelamiento de la UI.
// Solo recoge contadores numéricos y la deriva del hilo principal que envía el
// frontend; nunca contenido del canvas, prompts ni credenciales. Fichero
// JSONL rotado a las últimas 1000 muestras en el directorio de datos (0600).
let queue: Promise<void> = Promise.resolve();

export default router.post("/", validateFields({
  lagMs: z.number().min(0).max(60_000),
  longTasks: z.number().int().min(0).max(1_000_000),
  saves: z.number().int().min(0).max(1_000_000),
}), async (req, res) => {
  if (!u.workspace.isLocalWorkspaceRequest(req)) return res.status(403).json(error("请在本机记录诊断数据", null, 403));
  const line = JSON.stringify({ ts: new Date().toISOString(), lagMs: Math.round(req.body.lagMs), longTasks: req.body.longTasks, saves: req.body.saves });
  // ACT (NEX-REM-1b §E): el fallo de persistencia se DISTINGUE de la ausencia
  // de muestras: se responde persisted:false y queda constancia en el log del
  // servidor. La ausencia de líneas por sí sola no prueba ningún fallo.
  let persisted = true;
  queue = queue.then(async () => {
    const path = join(dirname(u.conf.path), "diagnostics.jsonl");
    let previous = "";
    try { previous = await readFile(path, "utf8"); } catch { /* primera muestra */ }
    const lines = previous ? previous.trimEnd().split("\n").slice(-999) : [];
    lines.push(line);
    await writeAtomic(path, `${lines.join("\n")}\n`, { mode: 0o600 });
  }).catch(cause => {
    persisted = false;
    console.warn(`[diagnostics] persistencia falló: ${cause instanceof Error ? cause.message : String(cause)}`);
  });
  await queue;
  res.json(success({ persisted }));
});
