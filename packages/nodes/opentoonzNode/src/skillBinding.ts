// Skill-binding reutilizable para nodos creativos (Fase A del plan de enforcement,
// docs/opentoonzEnforcementPlan.md §1.1): los singleAgent del host corren con
// noSkills:true, así que el nodo lee el SKILL.md obligatorio vía /api/skills/read
// (patrón TrumanMap), valida existencia y tamaño SIN truncar en silencio, y lo
// inline en el systemPrompt. Si el binding falla, el render no arranca jamás.

export class SkillBindingError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SkillBindingError";
  }
}

export const skillBindingMaxChars = 20000;

export async function readBoundSkillBody(options: {
  name: string;
  maxChars?: number;
  signal?: AbortSignal;
}): Promise<string> {
  const name = options.name;
  if (!/^[a-z][a-zA-Z0-9]*$/.test(name)) {
    throw new SkillBindingError(`Nombre de skill inválido para binding: ${name}`);
  }
  const maxChars = options.maxChars ?? skillBindingMaxChars;
  let response: Response;
  try {
    response = await fetch(`/api/skills/read?name=${encodeURIComponent(name)}`, {
      headers: { "x-toonflow-workspace": "1" },
      signal: options.signal ?? AbortSignal.timeout(15000),
    });
  } catch (error) {
    throw new SkillBindingError(`Skill obligatorio "${name}" no legible: ${error instanceof Error ? error.message : String(error)}`);
  }
  if (!response.ok) {
    throw new SkillBindingError(`Skill obligatorio "${name}" no disponible (HTTP ${response.status}): el proceso creativo no puede continuar sin su skill asignado`);
  }
  const result = await response.json().catch(() => null) as { data?: { content?: unknown }; content?: unknown } | null;
  const content = result?.data?.content ?? result?.content;
  if (typeof content !== "string" || !content.trim()) {
    throw new SkillBindingError(`Skill obligatorio "${name}" sin cuerpo legible: el proceso creativo no puede continuar sin su skill asignado`);
  }
  if (content.length > maxChars) {
    throw new SkillBindingError(`Skill obligatorio "${name}" excede ${maxChars} caracteres (${content.length}): recorta el SKILL.md o sube el límite de binding explícitamente; nunca se trunca en silencio`);
  }
  return content;
}
