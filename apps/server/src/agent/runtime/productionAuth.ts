import { AsyncLocalStorage } from "node:async_hooks";
import { join } from "node:path";
import { z } from "zod";
import { SessionManager } from "@earendil-works/pi-coding-agent";
import type { ToolDefinition } from "@earendil-works/pi-coding-agent";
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

// --- Paso 2: enforcement -------------------------------------------------
// El contexto viaja por AsyncLocalStorage desde el run() del agente: las
// generaciones lanzadas desde la UI de nodos fuera de una conversación no
// tienen contexto y conserva su consentimiento habitual. Los subagentes
// delegados heredan el contexto del coordinador (misma autorización).
const productionAuthContext = new AsyncLocalStorage<{ history: SessionManager; publish?: (productionAuth: AgentProductionAuth | null) => void }>();

export function enterProductionAuthHistory(history: SessionManager, sessionsDirectory: string, publish?: (productionAuth: AgentProductionAuth | null) => void) {
  let root = history;
  const seen = new Set<string>();
  for (;;) {
    const parent = root.getHeader()?.parentSession;
    if (!parent || seen.has(parent)) break;
    seen.add(parent);
    try { root = SessionManager.open(join(sessionsDirectory, parent), sessionsDirectory, root.getCwd()); }
    catch { break; }
  }
  productionAuthContext.enterWith({ history: root, publish });
}

export function currentContextProductionAuth(): AgentProductionAuth | null {
  const store = productionAuthContext.getStore();
  return store ? readProductionAuth(store.history) : null;
}

// ACT (paso 2): serialización en proceso — ToonFlow ejecuta un único servidor
// por instalación; varios procesos sobre el mismo workspace no comparten la
// cola (mismo límite ya aceptado para conf y bloqueos de workspace).
let reservationQueue: Promise<unknown> = Promise.resolve();
function serialized<T>(operation: () => T): Promise<T> {
  const run = reservationQueue.then(operation, operation);
  reservationQueue = run.then(() => undefined, () => undefined);
  return run;
}

export type ProductionReservation = { entries: Partial<Record<ProductionCapKey, number>>; release: () => Promise<void> };

function budgetExceeded(key: ProductionCapKey, used: number, amount: number, cap: number) {
  return Object.assign(new Error(
    `Autorización de producción agotada en ${productionCapLabels[key]}: usado ${used} + ${amount} supera el tope ${cap} de la autorización vigente. ` +
    `La operación no se envió. Revoca o amplía la autorización desde el panel de la conversación si quieres continuar con más margen.`,
  ), { status: 402 });
}

// Reserva ANTES de enviar: comprueba todos los topes y suma el consumo bajo
// la cola serializada. Sin autorización activa (o sin tope para la clave)
// devuelve null y el llamante procede exactamente como hasta ahora.
export async function reserveProductionBudget(entries: Partial<Record<ProductionCapKey, number>>): Promise<ProductionReservation | null> {
  const store = productionAuthContext.getStore();
  if (!store) return null;
  return serialized(() => {
    const current = currentProductionAuthFrom(store.history);
    if (!current || current.status !== "active") return null;
    const applied: Partial<Record<ProductionCapKey, number>> = {};
    for (const [key, amount] of Object.entries(entries) as [ProductionCapKey, number][]) {
      if (!Number.isFinite(amount) || amount <= 0) continue;
      const cap = current.caps[key];
      if (cap === undefined) continue;
      const used = current.used[key] ?? 0;
      if (used + amount > cap) throw budgetExceeded(key, used, amount, cap);
      applied[key] = amount;
    }
    if (!Object.keys(applied).length) return null;
    const used = { ...current.used };
    for (const [key, amount] of Object.entries(applied) as [ProductionCapKey, number][]) used[key] = (used[key] ?? 0) + amount;
    const next = { ...current, revision: current.revision + 1, used };
    store.history.appendCustomEntry("toonflowProductionAuth", next);
    // Paso 3: la superficie de control recibe el consumo en vivo.
    store.publish?.(projectProductionAuth(next));
    let released = false;
    return {
      entries: applied,
      release: async () => {
        if (released) return;
        released = true;
        await serialized(() => {
          const latest = currentProductionAuthFrom(store.history);
          if (!latest || latest.id !== current.id) return;
          const nextUsed = { ...latest.used };
          for (const [key, amount] of Object.entries(applied) as [ProductionCapKey, number][]) nextUsed[key] = Math.max(0, (nextUsed[key] ?? 0) - amount);
          const next = { ...latest, revision: latest.revision + 1, used: nextUsed };
          store.history.appendCustomEntry("toonflowProductionAuth", next);
          store.publish?.(projectProductionAuth(next));
        });
      },
    };
  });
}

function currentProductionAuthFrom(history: SessionManager): ProductionAuthState | null {
  return currentProductionAuth(history);
}

// Imágenes: prefiere el tope de realización; si no existe y hay tope de
// preproducción, cuenta contra ese (sin doble conteo).
export async function reserveImageBudget(): Promise<ProductionReservation | null> {
  const auth = currentContextProductionAuth();
  if (!auth || auth.status !== "active") return null;
  return reserveProductionBudget(auth.caps.images !== undefined ? { images: 1 } : { preproductionImages: 1 });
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
