import { join } from "node:path";
import { file } from "@toonflow/file/bun";

// Gate pre-render estructural (Fase A+B, ver docs/opentoonzEnforcementPlan.md).
// Vive en el wrapper opentoonz_render: es la única vía de render expuesta a los
// agentes, así que si bloquea aquí, tcomposer nunca se invoca. La evidencia es
// el journal + state que opentoonz-mcp persiste por escena en OTMCP_WORK.

export type GateViolation = { code: string; layer?: string; detail: string; remedy: string };
export type GateCadence = "ones" | "twos" | "threes";

export const DEAD_HOLD_FRAMES = 48;
export const DEAD_HOLD_HARD_CAP = 120;
export const SLIDING_PX = 30;
export const CADENCE_CAPS: Record<GateCadence, number> = { ones: 24, twos: 48, threes: 72 };

// Formas primitivas del journal/state: un personaje construido solo con estos
// tipos (sin import/build de poses) es el fallo "Flash" auditado el 2026-12-18.
const PRIMITIVE_TYPES = new Set(["rect", "polygon", "circle", "ellipse", "line", "polyline", "path", "point"]);
// ACT: build_character NO es fuente legítima por defecto (smoke visual 2026-12-18:
// puppet articulado con proporciones y 2 tonos correctos, pero cutout genérico de
// perfil — no estética anime). Sirve para blocking/layout; el personaje final debe
// entrar como import_image/import_svg (poses) o estar ya en la escena desde el GUI.
export const BUILD_CHARACTER_IS_LEGITIMATE_SOURCE = false;

type JournalEntry = { tool?: string; args?: Record<string, unknown> };
type LayerState = { mode?: string; drawings?: Record<string, Record<string, unknown>[]>; cells_sig?: string; timing?: string };

const isNonBgLayer = (name: string) => !/^(BG|SHADOW|FX)/i.test(name);

function layerDrawings(layer: LayerState | undefined): { type: string }[] {
  if (!layer?.drawings) return [];
  return Object.values(layer.drawings).flat().filter((item): item is { type: string } => typeof item?.type === "string");
}

function parseCells(layer: LayerState | undefined): number[] {
  if (!layer?.cells_sig) return [];
  return layer.cells_sig.split(",").map(v => Number(v.trim())).filter(v => Number.isFinite(v));
}

async function readJsonLines(path: string): Promise<JournalEntry[]> {
  try {
    const text = await file(path).text();
    return text.split("\n").filter(Boolean).map(line => {
      try { return JSON.parse(line) as JournalEntry; } catch { return {}; }
    });
  } catch { return []; }
}

async function readState(path: string): Promise<{ frames?: number; layers?: Record<string, LayerState> } | null> {
  try {
    const parsed = JSON.parse(await file(path).text());
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch { return null; }
}

// Prefijo de personaje en rigs híbridos multi-capa (p. ej. COL_MIKA_TORSO -> COL_MIKA).
function rigCharacterPrefix(layerName: string): string | undefined {
  const match = layerName.match(/^(COL_[A-Z0-9]+)_.+/i);
  return match ? match[1]!.toUpperCase() : undefined;
}

// Tramos exentos por capa: blink/lip_sync rompen el hold; camera_move, follow_through
// y cambios de cel en capas hermanas del mismo rig híbrido eximen del umbral suave
// pero NO del tope duro de 120. set_keyframe jamás exime (aprobado).
function exemptFrames(journal: JournalEntry[], layer: string, siblingSwapFrames: Set<number>) {
  const hard = new Set<number>(); // blink + lip_sync (rompen también el tope duro)
  const soft = new Set<number>(siblingSwapFrames); // + camera_move / follow_through / rig swaps
  for (const entry of journal) {
    const args = entry.args ?? {};
    if (entry.tool === "blink" && args.layer === layer && typeof args.start === "number") {
      for (let f = args.start; f < args.start + 24; f++) { hard.add(f); soft.add(f); }
    } else if (entry.tool === "lip_sync" && args.layer === layer && typeof args.start === "number") {
      const per = typeof args.frames_per_syllable === "number" ? args.frames_per_syllable : 4;
      const count = typeof args.text === "string" ? Math.max(1, args.text.length) : 1;
      const end = args.start + Math.max(1, Math.round(count * per));
      for (let f = args.start; f < end; f++) { hard.add(f); soft.add(f); }
    } else if (entry.tool === "camera_move" && typeof args.start === "number") {
      const end = typeof args.end === "number" ? args.end : args.start + 8;
      for (let f = args.start; f <= end; f++) soft.add(f);
    } else if (entry.tool === "follow_through" && typeof args.start === "number" && typeof args.end === "number") {
      const target = typeof args.target === "string" ? args.target : "";
      if (target === layer || target.replace(/^PEG_/i, "COL_") === layer) {
        for (let f = args.start; f <= args.end; f++) soft.add(f);
      }
    }
  }
  return { hard, soft };
}

// Longitud máxima de tramo consecutivo dentro de [start,end] sin frames de exSet.
function longestUnexemptRun(start: number, end: number, exSet: Set<number>): number {
  let longest = 0;
  let current = 0;
  for (let f = start; f <= end; f++) {
    if (exSet.has(f)) current = 0;
    else { current++; longest = Math.max(longest, current); }
  }
  return longest;
}

// shotSheet (animeOpenToonz §6 + references/motionConstruction.md): contrato de
// movimiento que el ensamblaje debe cumplir. El gate lo difiere contra journal/
// state: cadencia declarada, dibujos distintos mínimos por capa y secundaria
// exigida. Formato contractual mínimo (líneas clave, tolerante a mayúsculas):
//   cadence <ones|twos|threes>
//   LAYER <nombre> minDrawings <n>
//   SECONDARY: required
export type ParsedShotSheet = { cadence?: GateCadence; minDrawings: Map<string, number>; secondaryRequired: boolean };

export function parseShotSheet(text: string): ParsedShotSheet {
  const cadence = text.match(/cadence\s+(ones|twos|threes)/i)?.[1]?.toLowerCase() as GateCadence | undefined;
  const minDrawings = new Map<string, number>();
  for (const match of text.matchAll(/LAYER\s+(\S+)\s+minDrawings\s+(\d+)/gi)) {
    minDrawings.set(match[1]!, Number(match[2]));
  }
  return { cadence, minDrawings, secondaryRequired: /SECONDARY:\s*required/i.test(text) };
}

export async function evaluateRenderGate(options: {
  otmcpWork: string;
  scene: string;
  cadence?: GateCadence;
  characterLayers?: string[];
  shotSheet?: string;
}): Promise<GateViolation[]> {
  const violations: GateViolation[] = [];
  const journal = await readJsonLines(join(options.otmcpWork, "journal", `${options.scene}.jsonl`));
  const state = await readState(join(options.otmcpWork, "state", `${options.scene}.json`));
  const layers = state?.layers ?? {};

  const importedLayers = new Set<string>();
  let hasApplyLook = false;
  for (const entry of journal) {
    const layer = entry.args?.layer;
    if ((entry.tool === "import_image" || entry.tool === "import_svg") && typeof layer === "string") importedLayers.add(layer);
    if (entry.tool === "apply_look") hasApplyLook = true;
  }
  const hasLegitimateSource = (layer: string) => {
    if (importedLayers.has(layer)) return true;
    if (BUILD_CHARACTER_IS_LEGITIMATE_SOURCE && journal.some(e => e.tool === "build_character")) return true;
    return layerDrawings(layers[layer]).some(d => d.type === "image");
  };

  // MISSING_BASE_LAYERS — BG con contenido, personaje legítimo, integración real
  // (apply_look o capa SHADOW/FX; paint a secas NO cuenta: puede ser fill plano).
  const hasBg = Object.entries(layers).some(([name, layer]) => /^BG/i.test(name) && layerDrawings(layer).length > 0);
  if (!hasBg) {
    violations.push({ code: "MISSING_BASE_LAYERS", detail: "No existe capa BG* con dibujo importado", remedy: "Importa el fondo generado a una capa BG raster (opentoonz_import_image) antes de renderizar" });
  }
  const hasShadowOrFx = Object.keys(layers).some(name => /^(SHADOW|FX)/i.test(name));
  if (!hasApplyLook && !hasShadowOrFx) {
    violations.push({ code: "MISSING_BASE_LAYERS", detail: "Sin integración de luz/sombra: ni apply_look en el journal ni capa SHADOW*/FX_* (paint a secas no cuenta)", remedy: "Aplica opentoonz_apply_look a la escena o añade una capa SHADOW/FX con las sombras del personaje" });
  }

  // SHEET_MISMATCH — la escena debe cumplir la hoja de exposición declarada.
  const sheet = options.shotSheet ? parseShotSheet(options.shotSheet) : undefined;
  if (sheet) {
    if (sheet.cadence && options.cadence && sheet.cadence !== options.cadence) {
      violations.push({ code: "SHEET_MISMATCH", detail: `La hoja declara cadence ${sheet.cadence} pero el render usa ${options.cadence}`, remedy: "Alinea cadence con la hoja de exposición del shotSheet o corrige la hoja antes de renderizar" });
    }
    if (sheet.cadence && !options.cadence) {
      violations.push({ code: "SHEET_MISMATCH", detail: `La hoja declara cadence ${sheet.cadence} y el render no declara ninguna (cadence es obligatoria)`, remedy: `Pasa cadence=\"${sheet.cadence}\" a opentoonz_render` });
    }
    if (sheet.secondaryRequired) {
      const hasSecondaryEvidence = hasShadowOrFx
        || journal.some(entry => entry.tool === "blink" || entry.tool === "lip_sync" || entry.tool === "camera_move" || entry.tool === "follow_through");
      if (!hasSecondaryEvidence) {
        violations.push({ code: "SHEET_MISMATCH", detail: "La hoja exige SECONDARY required pero la escena no tiene capa SHADOW*/FX_* ni blink/lip_sync/camera_move/follow_through en el journal", remedy: "Añade la acción secundaria declarada en la hoja (sombra de contacto por peso, blink, lip_sync, follow_through o movimiento de cámara) o retira required de la hoja si el plano no la necesita" });
      }
    }
  }

  // Capas de personaje: híbrido (explícitas si vienen; heurística estricta si no).
  const characterLayers = options.characterLayers?.length
    ? options.characterLayers
    : Object.entries(layers)
      .filter(([name, layer]) => isNonBgLayer(name) && layerDrawings(layer).length > 0)
      .map(([name]) => name);

  // Recolecta frames donde alguna capa hermana del mismo rig híbrido (COL_<CHAR>_*)
  // cambia de dibujo real (ojos, boca, manos, pies) para no bloquear falsamente
  // torso/pelo/falda en planos con cámara fija.
  const rigSwapFrames = new Map<string, Set<number>>();
  for (const [name, layer] of Object.entries(layers)) {
    const prefix = rigCharacterPrefix(name);
    if (!prefix) continue;
    const c = parseCells(layer);
    if (new Set(c.filter(v => v !== 0)).size < 2) continue;
    let frames = rigSwapFrames.get(prefix);
    if (!frames) { frames = new Set<number>(); rigSwapFrames.set(prefix, frames); }
    for (let i = 1; i < c.length; i++) {
      if (c[i] !== c[i - 1]) frames.add(i + 1);
    }
  }

  let anyLegitimateCharacter = false;
  for (const layerName of characterLayers) {
    const layer = layers[layerName];
    const drawings = layerDrawings(layer);
    const legitimate = layer ? hasLegitimateSource(layerName) : false;
    if (legitimate) anyLegitimateCharacter = true;

    // NO_PRIMITIVE_CHARACTERS
    if (!legitimate) {
      const types = [...new Set(drawings.map(d => d.type).filter(Boolean))];
      const onlyPrimitives = drawings.length > 0 && types.every(t => PRIMITIVE_TYPES.has(t));
      violations.push({
        code: "NO_PRIMITIVE_CHARACTERS",
        layer: layerName,
        detail: drawings.length === 0
          ? `La capa de personaje ${layerName} no tiene dibujos`
          : onlyPrimitives
            ? `La capa ${layerName} solo contiene primitivas (${types.join(", ")}) sin import_image/import_svg de poses`
            : `La capa ${layerName} no registra fuente legítima (import_image/import_svg de poses)`,
        remedy: "Importa las poses del personaje desde el character sheet (opentoonz_import_image/svg) a esta capa; no dibujes el personaje con primitivas",
      });
    }

    const cells = parseCells(layer);
    const distinctDrawings = new Set(cells.filter(v => v !== 0)).size;
    const prefix = rigCharacterPrefix(layerName);
    const siblingSwaps = distinctDrawings === 1 && prefix ? (rigSwapFrames.get(prefix) ?? new Set<number>()) : new Set<number>();
    const { hard, soft } = exemptFrames(journal, layerName, siblingSwaps);

    // DEAD_HOLD (suave >48 sin exención blanda; duro >120 aun con cámara)
    let hardRun = 0;
    let softRun = 0;
    for (let i = 0; i < cells.length;) {
      const value = cells[i]!;
      if (value === 0) { i++; continue; }
      let j = i;
      while (j < cells.length && cells[j] === value) j++;
      hardRun = Math.max(hardRun, longestUnexemptRun(i + 1, j, hard));
      softRun = Math.max(softRun, longestUnexemptRun(i + 1, j, soft));
      i = j;
    }
    if (hardRun > DEAD_HOLD_HARD_CAP) {
      violations.push({ code: "DEAD_HOLD", layer: layerName, detail: `Hold duro de ${hardRun} frames sin cambio de dibujo/blink/lip_sync en ${layerName} (tope 120 aun con cámara)`, remedy: "Añade poses/dibujos intermedios, blink, lip_sync o acorta el plano; camera_move no exime más allá de 120 frames" });
    } else if (softRun > DEAD_HOLD_FRAMES) {
      violations.push({ code: "DEAD_HOLD", layer: layerName, detail: `Hold muerto de ${softRun} frames sin cambio de dibujo/blink/lip_sync/cámara en ${layerName} (máx. 48)`, remedy: "Rompe el hold: poses nuevas, blink, lip_sync o movimiento de cámara" });
    }

    // CADENCE_MISMATCH contra la cadencia declarada (obligatoria en render)
    if (options.cadence) {
      const cap = CADENCE_CAPS[options.cadence];
      if (softRun > cap) {
        violations.push({ code: "CADENCE_MISMATCH", layer: layerName, detail: `Tramo sin cambio de dibujo/movimiento de ${softRun} frames supera la cadencia ${options.cadence} (tope ${cap}) en ${layerName}`, remedy: `Respeta la cadencia ${options.cadence}: reparte los dibujos según el timing (${options.cadence === "ones" ? "un dibujo por frame" : options.cadence === "twos" ? "cada dibujo 2 frames" : "cada dibujo 3 frames"}) o usa moving holds (blink/lip_sync/cámara)` });
      }
    }

    // SHEET_MISMATCH — dibujos distintos mínimos declarados en la hoja para esta capa
    const sheetMinimum = sheet?.minDrawings.get(layerName);
    if (sheetMinimum !== undefined && distinctDrawings < sheetMinimum) {
      violations.push({ code: "SHEET_MISMATCH", layer: layerName, detail: `La hoja exige ≥${sheetMinimum} dibujos distintos en ${layerName} y la escena expone ${distinctDrawings}`, remedy: "Importa la familia de poses completa declarada en el shotSheet (references/motionConstruction.md §2) y expón cada pose según el chart; no sustituyas la familia por un dibujo repetido" });
    }

    // CARDBOARD_SLIDING — traslación >30 px de la capa con un solo dibujo
    if (distinctDrawings === 1) {
      const keys = journal
        .filter(e => e.tool === "set_keyframe" && e.args?.target === layerName)
        .map(e => ({ frame: typeof e.args?.frame === "number" ? e.args.frame : 0, x: typeof e.args?.x === "number" ? e.args.x : null, y: typeof e.args?.y === "number" ? e.args.y : null }))
        .sort((a, b) => a.frame - b.frame);
      let sliding = false;
      for (let k = 1; k < keys.length; k++) {
        const dx = keys[k]!.x !== null && keys[k - 1]!.x !== null ? Math.abs(keys[k]!.x! - keys[k - 1]!.x!) : 0;
        const dy = keys[k]!.y !== null && keys[k - 1]!.y !== null ? Math.abs(keys[k]!.y! - keys[k - 1]!.y!) : 0;
        if (dx > SLIDING_PX || dy > SLIDING_PX) sliding = true;
      }
      if (sliding) {
        violations.push({ code: "CARDBOARD_SLIDING", layer: layerName, detail: `La capa ${layerName} se desplaza >${SLIDING_PX} px manteniendo un único dibujo (personaje-cartón)`, remedy: "Importa una secuencia de poses reales (opentoonz_import_image u opentoonz_import_svg: contacto→paso→paso→contacto) y expónlas con opentoonz_set_exposure sincronizadas con la traslación; no uses opentoonz_walk_cycle/build_character (puppet de blocking, no fuente legítima) ni desplaces un dibujo estático como sustituto de caminar" });
      }
    }
  }

  if (!anyLegitimateCharacter) {
    violations.push({ code: "MISSING_BASE_LAYERS", detail: "Ninguna capa de personaje tiene fuente legítima importada (import_image/import_svg de poses)", remedy: "Importa el personaje desde el character sheet/poses generadas a una capa CHAR antes de renderizar" });
  }

  return violations;
}

export function renderBlockedError(violations: GateViolation[]): Error {
  const summary = violations.map(v => `${v.code}${v.layer ? ` [${v.layer}]` : ""}: ${v.detail} → ${v.remedy}`).join(" | ");
  return new Error(`RENDER_BLOCKED ${JSON.stringify({ violations })} — ${summary}`);
}
