import { Router } from "express";
import { dirname, join } from "node:path";
import { readFile } from "@toonflow/file";
import u from "@/utils";
import { validateFields } from "@/lib/middleware";
import { error, success } from "@/lib/responseFormat";

const router = Router();

// ACT (NEX-REM-1b §E): chequeo independiente de responsividad del servidor
// para la cualificación de escritorio. No escribe nada: solo lee el final del
// registro local. Que no haya muestras NO prueba por sí solo un fallo de
// WebView/servidor/host; hay que correlacionar con el freeze observado.
export default router.get("/", validateFields({}, "query"), async (req, res) => {
  if (!u.workspace.isLocalWorkspaceRequest(req)) return res.status(403).json(error("请在本机查看诊断状态", null, 403));
  let samples = 0;
  let lastSampleAt: string | null = null;
  let readable = true;
  try {
    const content = await readFile(join(dirname(u.conf.path), "diagnostics.jsonl"), "utf8");
    const lines = content.trim() ? content.trimEnd().split("\n") : [];
    samples = lines.length;
    if (lines.length) {
      try { lastSampleAt = (JSON.parse(lines[lines.length - 1]!) as { ts?: string }).ts ?? null; } catch { lastSampleAt = null; }
    }
  } catch { readable = false; }
  res.json(success({ ok: true, samples, lastSampleAt, readable, uptimeSeconds: Math.round(process.uptime()) }));
});
