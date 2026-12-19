import { z } from "zod";
import conf from "@/utils/conf";
import { thinkingLevels } from "@/lib/modelReasoning";

// Creative Studio (paso 0): perfiles de especialista por rol. El modelo de
// razonamiento y los proveedores multimedia siguen siendo ejes separados:
// un perfil solo elige el modelo de inteligencia del subagente, nunca el
// proveedor TTS/imagen/vídeo. Sin perfiles configurados, la delegación se
// comporta exactamente como antes (herencia del agente principal).
export const creativeStudioRoles = ["scriptMaster", "shotDirector", "motionDesigner", "toonzAnimator", "audioEngineer", "visualCritic"] as const;
export type CreativeStudioRole = typeof creativeStudioRoles[number];

export const creativeStudioProfileSchema = z.object({
  enabled: z.boolean().optional(),
  providerId: z.string().min(1).max(256).optional(),
  modelId: z.string().min(1).max(256).optional(),
  thinkingLevel: z.enum(thinkingLevels).optional(),
  instructions: z.string().max(8000).optional(),
  skills: z.array(z.string().min(1).max(64)).max(16).optional(),
}).refine(value => (value.providerId === undefined) === (value.modelId === undefined), {
  message: "providerId y modelId deben configurarse juntos",
});

export const creativeStudioSchema = z.object({
  enabled: z.boolean().optional(),
  profiles: z.strictObject(Object.fromEntries(creativeStudioRoles.map(role => [role, creativeStudioProfileSchema.optional()])) as Record<CreativeStudioRole, z.ZodOptional<typeof creativeStudioProfileSchema>>).optional(),
});
export type CreativeStudioSettings = z.infer<typeof creativeStudioSchema>;
export type CreativeStudioProfile = z.infer<typeof creativeStudioProfileSchema>;

export function readCreativeStudio(): CreativeStudioSettings {
  const raw = conf.get("settings", {}).creativeStudio;
  const parsed = creativeStudioSchema.safeParse(raw);
  // ACT: configuración inválida se trata como no configurada (fail-open a la
  // herencia actual); el panel muestra el error de validación al guardar.
  return parsed.success ? parsed.data : {};
}

export type SpecialistResolution =
  | { kind: "inherit" }
  | { kind: "profile"; providerId?: string; modelId?: string; thinkingLevel?: CreativeStudioProfile["thinkingLevel"]; instructions?: string; skills?: string[] }
  | { kind: "disabled"; role: CreativeStudioRole };

// Resolución pura: nombre de tarea → perfil. El nombre debe coincidir con el
// rol (lowerCamelCase) o con su etiqueta legible; sin coincidencia, herencia.
export function resolveSpecialist(settings: CreativeStudioSettings, name: string): SpecialistResolution {
  if (!settings.enabled || !settings.profiles) return { kind: "inherit" };
  const normalized = name.trim().toLowerCase().replace(/[\s_-]+/g, "");
  const role = creativeStudioRoles.find(item => item.toLowerCase() === normalized);
  if (!role) return { kind: "inherit" };
  const profile = settings.profiles[role];
  if (!profile) return { kind: "inherit" };
  if (profile.enabled === false) return { kind: "disabled", role };
  return { kind: "profile", providerId: profile.providerId, modelId: profile.modelId, thinkingLevel: profile.thinkingLevel, instructions: profile.instructions, skills: profile.skills };
}

export function saveCreativeStudio(value: unknown): CreativeStudioSettings {
  const parsed = creativeStudioSchema.parse(value);
  const settings = conf.get("settings", {});
  settings.creativeStudio = parsed;
  conf.set("settings", settings);
  return parsed;
}
