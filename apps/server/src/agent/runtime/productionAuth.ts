import { z } from "zod";
import type { SessionManager, ToolDefinition } from "@earendil-works/pi-coding-agent";
import type { ActiveAgentSession } from "@/agent/runtime/sessions";
import type { AgentProductionAuth } from "@/agent/runtime/types";

// Creative Studio (paso 1): autorización de producción creada al aprobar un
// plan con campos estructurados. Es un objeto versionado por sesión (patrón
// de goal.ts): techos por recurso + contadores consumidos. Sin autorización
// activa, ningún pipeline cambia su comportamiento actual. Los contadores
// (`used`) los incrementará el enforcement del paso 2 en los puntos de
// medición existentes; aquí nacen a cero para los topes declarados.
export const productionCapKeys = [
  "preproductionImages", "images", "videoClips", "ttsCharacters", "musicGenerations",
  "extraAttemptsPerClip", "creditsVideo", "creditsMusic", "creditsMcp",
] as const;
export type ProductionCapKey = typeof productionCapKeys[number];

export const productionCapLabels: Record<ProductionCapKey, string> = {
  preproductionImages: "Imágenes de preproducción (storyboard visual)",
  images: "Imágenes generativas",
  videoClips: "Clips de vídeo generativo",
  ttsCharacters: "Caracteres TTS (locución)",
  musicGenerations: "Generaciones de música",
  extraAttemptsPerClip: "Intentos adicionales por clip",
  creditsVideo: "Créditos de vídeo (solo si el proveedor los mide)",
  creditsMusic: "Créditos de música (solo si el proveedor los mide)",
  creditsMcp: "Créditos MCP (solo si el proveedor los mide)",
};

const intCap = z.number().int().min(0).max(100_000_000);
const creditCap = z.number().min(0).max(1_000_000_000);
export const productionCapsSchema = z.strictObject({
  preproductionImages: intCap.optional(),
  images: intCap.optional(),
  videoClips: intCap.optional(),
  ttsCharacters: intCap.optional(),
  musicGenerations: intCap.optional(),
  extraAttemptsPerClip: intCap.max(100).optional(),
  creditsVideo: creditCap.optional(),
  creditsMusic: creditCap.optional(),
  creditsMcp: creditCap.optional(),
});
export type ProductionCaps = z.infer<typeof productionCapsSchema>;

export const productionScopeSchema = z.strictObject({
  format: z.string().trim().min(1).max(64).optional(),
  durationSeconds: z.number().min(0).max(86400).optional(),
});
export type ProductionScope = z.infer<typeof productionScopeSchema>;

const productionAuthState = z.strictObject({
  id: z.uuid(), revision: z.number().int().positive(),
  status: z.enum(["active", "revoked"]),
  createdFromPlanHeading: z.string().trim().min(1).max(200).optional(),
  scope: productionScopeSchema,
  caps: productionCapsSchema,
  used: productionCapsSchema,
});
type ProductionAuthState = z.infer<typeof productionAuthState>;

function conflict(message: string) {
  return Object.assign(new Error(message), { status: 409 });
}

function currentProductionAuth(history: SessionManager): ProductionAuthState | null {
  const entry = history.getBranch().findLast(entry => entry.type === "custom" && entry.customType === "toonflowProductionAuth");
  if (entry?.type !== "custom" || entry.data === null) return null;
  return productionAuthState.parse(entry.data);
}

function projectProductionAuth(auth: ProductionAuthState | null): AgentProductionAuth | null {
  return auth && { ...auth, scope: { ...auth.scope }, caps: { ...auth.caps }, used: { ...auth.used } };
}

export function readProductionAuth(history: SessionManager): AgentProductionAuth | null {
  return projectProductionAuth(currentProductionAuth(history));
}

function saveProductionAuth(history: SessionManager, auth: ProductionAuthState | null, active?: ActiveAgentSession) {
  history.appendCustomEntry("toonflowProductionAuth", auth);
  const result = projectProductionAuth(auth);
  active?.send({ type: "productionAuth", productionAuth: result });
  return result;
}

export function createProductionAuth(
  history: SessionManager,
  draft: { caps: ProductionCaps; scope: ProductionScope; planHeading?: string },
  active?: ActiveAgentSession,
): AgentProductionAuth {
  const current = currentProductionAuth(history);
  if (current?.status === "active") throw conflict("Ya hay una autorización de producción activa; revócala antes de crear otra");
  const caps = productionCapsSchema.parse(draft.caps);
  const used = Object.fromEntries(productionCapKeys.filter(key => caps[key] !== undefined).map(key => [key, 0])) as ProductionCaps;
  return saveProductionAuth(history, {
    id: crypto.randomUUID(), revision: 1, status: "active",
    createdFromPlanHeading: draft.planHeading,
    scope: productionScopeSchema.parse(draft.scope), caps, used,
  }, active)!;
}

export function revokeProductionAuth(history: SessionManager, ref: { id: string; revision: number }, active?: ActiveAgentSession) {
  const current = currentProductionAuth(history);
  if (!current || current.id !== ref.id || current.revision !== ref.revision) throw conflict("La autorización de producción ha cambiado; recarga la conversación e inténtalo de nuevo");
  if (current.status !== "active") throw conflict("La autorización de producción ya no está activa");
  return saveProductionAuth(history, { ...current, revision: current.revision + 1, status: "revoked" }, active);
}

export function createProductionAuthTools(active: ActiveAgentSession): ToolDefinition[] {
  const ref = z.strictObject({ id: productionAuthState.shape.id, revision: productionAuthState.shape.revision });
  return [{
    name: "getProductionAuth", label: "Leer autorización de producción", description: "Lee la autorización de producción vigente de esta conversación: alcance, topes por recurso y consumo registrado. Sin autorización activa, devuelve null y rige el consentimiento por operación habitual.",
    parameters: z.toJSONSchema(z.strictObject({})),
    async execute(_id, _params, signal) {
      signal?.throwIfAborted();
      const productionAuth = readProductionAuth(active.history);
      return { content: [{ type: "text", text: JSON.stringify(productionAuth) }], details: { productionAuth } };
    },
  }, {
    name: "revokeProductionAuth", label: "Revocar autorización de producción", description: "Revoca la autorización de producción vigente (id y revision actuales). A partir de la revocación, toda generación vuelve a requerir el consentimiento por operación habitual.",
    parameters: z.toJSONSchema(ref, { io: "input", target: "draft-07" }),
    executionMode: "sequential",
    async execute(_id, params, signal) {
      signal?.throwIfAborted();
      active.signal.throwIfAborted();
      const { id, revision } = ref.parse(params);
      const productionAuth = revokeProductionAuth(active.history, { id, revision }, active);
      return { content: [{ type: "text", text: JSON.stringify(productionAuth) }], details: { productionAuth } };
    },
  }];
}
