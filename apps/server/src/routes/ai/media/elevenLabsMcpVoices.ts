import { Router } from "express";
import { z } from "zod";
import { validateFields } from "@/lib/middleware";
import { success } from "@/lib/responseFormat";
import u from "@/utils";
import { searchElevenLabsMcpVoices } from "@/utils/media/elevenLabsMcp";

// ACT (MCP-MEDIA-2a §3): búsqueda paginada de voces para el selector del nodo
// de audio. Solo descubrimiento (creative_list_voices) a través del gestor
// MCP existente, que re-verifica tiers; nunca crea voces ni expone el token.
export default Router().get("/", validateFields({
  search: z.string().max(200).optional(),
  languages: z.string().max(100).optional(),
  voiceCategory: z.enum(["professional", "famous", "high_quality"]).optional(),
  cursor: z.string().max(2000).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
}, "query"), async (req, res) => {
  u.mcpControl.assertAppRequest(req);
  u.workspace.assertLocalWorkstation(req);
  if (u.multiTenant.isEnabled()) throw Object.assign(new Error("多租户模式不提供 ElevenLabs MCP"), { status: 403 });
  const query = req.query as { search?: string; languages?: string; voiceCategory?: string; cursor?: string; pageSize?: number };
  const languages = query.languages?.split(",").map(item => item.trim().toLowerCase()).filter(item => /^[a-z]{2,3}$/.test(item)) ?? [];
  const result = await searchElevenLabsMcpVoices({
    search: query.search || undefined,
    languages: languages.length ? languages : undefined,
    voiceCategory: query.voiceCategory,
    cursor: query.cursor || undefined,
    pageSize: query.pageSize,
  });
  res.set("Cache-Control", "no-store");
  res.json(success(result));
});
