# Plan adaptado — Enforcement de skills y guardrails pre-render en OpenToonz

> Propuesta del reviewer (`INSTRUCCIÓN DE ARQUITECTURA — ENFORCEMENT DE SKILLS Y GUARDRAILS EN CÓDIGO`) adaptada al código real del repo, para inspección del reviewer antes de implementar.
> Rama: `feat/opentoonz-mcp` · Estado: **Fase A+B implementada** (gate+cura­duría en el plugin, skill-binding en `opentoonzNode`, skill reescrito, fixture externa 11/11); Fase C postergada por decisión del owner · Fecha: 2026-12-18 · Decisiones §4 resueltas por el owner (híbrido characterLayers+heurística, umbrales con tope duro 120 y cadence obligatoria, build_character no legítimo por defecto tras smoke visual, fixture externa aceptada)

## 0. Evidencia del fallo que motiva esto (2026-12-18, escenas SC01_SH01/SH02)

Reconstruido desde `~/.local/share/opentoonz-mcp/journal/<escena>.jsonl` y `state/<escena>.json`:

- BG correcto: imagen `nano3` (nodo BG-01) importada como raster a capa BG.
- Personaje **nunca importado** desde el character sheet (`nano3`): SH01 recibió **2 primitivas** `draw` en capa MG; SH02, 10–11 primitivas en CHAR (polígonos/rectángulos con fill plano, ver `state.drawings`).
- Exposición única `1x480` / `1x576` (hold muerto de 20–24 s); SH02 solo traslada la capa CHAR en X (−680 → +330 px) sin cambio de pose.
- El propio `render` upstream advirtió *“dead hold of 480 frames (>48)”* y renderizó igual. El nodo estaba en `twos`: la configuración no mandó.

Scripts de reproducción de la evidencia: journal/state citados arriba (siguen en disco; escenas `SC01_SH01.tnz`, `SC01_SH02.tnz` en el sandbox).

## 1. Cómo se adapta cada punto del reviewer a la arquitectura existente

### 1.1 Skill-binding — NO existe un runner central de nodos creativos

Hechos del repo:

- Cada nodo es un plugin independiente; no hay un `CREATIVE_STAGE_SKILLS` ni un middleware compartido de ejecución creativa. Los stages reales hoy: `workflow` (coordinación, SOPs), roles Creative Studio con subset de skills por perfil (`resolveSpecialist`, settings), y skills cargadas por el loader de Pi en el Canvas Agent.
- `singleAgent` (el runtime que usa nuestro nodo) crea sesiones con **`noSkills: true`** por diseño (`apps/server/src/utils/singleAgent/index.ts:240-245`): las sesiones efímeras de nodo **no** reciben skills del host.
- El patrón soportado para que un nodo ate su skill es el de TrumanMap (`packages/nodes/trumanMap/src/agentHost.ts:64-95`): listar vía `GET /api/agent/skills`, leer el cuerpo vía `GET /api/skills/read?name=…`, e inline del contenido en el prompt del agente.

**Adaptación propuesta (Fase A, acotada al nodo OpenToonz):**

1. `opentoonzNode` declara `requiredSkill = "animeOpenToonz"`.
2. Antes de `singleAgent/create`, el nodo lee el cuerpo de la skill (`/api/skills/read`, límite ~20 000 caracteres como TrumanMap) y lo inline en el `systemPrompt` junto a las reglas del gate.
3. Si la skill no existe, está deshabilitada o no se puede leer → **error bloqueante** (`SkillBindingError: animeOpenToonz no disponible`) y no se crea la sesión. Sin fallback silencioso.
4. La whitelist de tools ya es determinista: el nodo declara `tools: [{ plugin: "opentoonz", names: [...] }]` y el host rechaza nombres inexistentes/no habilitados.

**Fase C (opcional, decisión del owner):** registro global `CREATIVE_STAGE_SKILLS` + opción `skills` en `singleAgent/create` (servidor). Toca infraestructura compartida (`noSkills`, `DefaultResourceLoader`, riesgo para TrumanMap y futuros nodos); se recomienda solo si se quiere el patrón para todos los nodos, no solo OpenToonz.

### 1.2 Gate pre-render — SÍ puede ser estructural, en el wrapper del plugin

Hecho clave: la única vía de render expuesta a los agentes es nuestro wrapper `opentoonz_render` (el `render` upstream no se expone directamente). Por tanto, un gate dentro del wrapper es **infranqueable por el agente**: si bloquea, no hay llamada a `tcomposer`.

Evidencia disponible para el gate (sin parsear el `.tnz`):

- **Journal** (`<otmcpWork>/journal/<scene>.jsonl`): secuencia de llamadas — `draw` (con `n_shapes`), `import_image`/`import_svg` (paths), `build_character`, `paint`, `apply_look`, `set_exposure` (cells), `set_keyframe` (x/y/frame), `camera_move`, `blink`, `lip_sync`.
- **State** (`<otmcpWork>/state/<scene>.json`): por capa `mode`, `drawings` (frames → lista de primitivas con `type`/`fill`/`stroke`, o imágenes importadas con `src`), `cells_sig` (índice de dibujo por frame), `timing`.

Checks concretos (códigos estables en el error devuelto a la herramienta):

| Código | Regla | Fuente de evidencia |
|---|---|---|
| `NO_PRIMITIVE_CHARACTERS` | Una capa de personaje (nombre `CHAR*` o capa vectorial no-BG con dibujos) cuyos dibujos son **solo primitivas** en state y cuyo journal no registra `import_image`/`import_svg`/`build_character` sobre ella → bloquear. | state.drawings (types) + journal |
| `DEAD_HOLD` | Mismo índice de dibujo durante >48 frames consecutivos en capa de personaje sin movimiento secundario en el journal (`camera_move`, `blink`, `set_keyframe`, `lip_sync` solapados) → bloquear. Umbral 48 = el que ya usa upstream. | state.cells_sig + journal |
| `CARDBOARD_SLIDING` | `set_keyframe` sobre capa de personaje con \|Δx\| o \|Δy\| > 30 px entre keyframes mientras la capa tiene **un solo dibujo** en state → bloquear; exigir `walk_cycle` o secuencia de poses. | journal + state.drawings |
| `CADENCE_MISMATCH` | El render recibe `cadence` (`ones\|twos\|threes`, desde la config del nodo vía prompt) y se verifica: hold máximo sin movimiento secundario = 24/48/72 frames respectivamente; y si `cadence=ones`, la capa de personaje debe tener ≥2 dibujos distintos salvo hold justificado con movimiento secundario. | journal + state.cells_sig |
| `MISSING_BASE_LAYERS` | Checklist mínimo: existe capa BG con dibujo importado/raster; existe capa de personaje con fuente legítima (import/build_character); existe sombra/FX (`paint` en journal, o capa `SHADOW/FX_*`, o `apply_look` en journal) → si falta alguno, bloquear con la lista. | state.layers + journal |

Comportamiento ante bloqueo: la herramienta devuelve error estructurado `{ code: "RENDER_BLOCKED", violations: [{code, layer?, detail, remedy}] }`. El agente está en un loop (sesión `singleAgent`) y corrige la escena antes de reintentar — el "ciclo de corrección" es el propio loop del agente; no se inventa un reintentador paralelo. No se reescribe la xsheet automáticamente (sería destructivo/opaco): el gate bloquea y diagnostica, el agente (con la skill inline) corrige.

Alcance honesto: el gate vive en el plugin y cubre el render vía ToonFlow. Un humano con el GUI de OpenToonz puede renderizar por fuera — fuera del alcance del sistema, igual que hoy.

### 1.3 Curaduría de tools — se suman las 7 del reviewer (+ `list_looks`)

Verificado contra `tools/list` upstream (59 tools). Nuevas a exponer con wrapper `opentoonz_*` y esquemas Zod espejo:

`build_character` (scene, name, person, age, sex, x, ground_y, px_per_m, facing, hair, colors, style, region, bmi, design, outfit, hat, appeal, skin_tone, face), `anatomy_reference` (person, age, sex, height_px, px_per_m, region, bmi), `ink_layer` (scene, layer), `paint` (scene, layer, frame, points, color), `apply_look` (scene, look, layers, strength, light_angle), `list_looks` (), `style_guide` (topic), `walk_cycle` (scene, character, start, end, cycles, speed, cadence, travel, on, bounce, arm_swing, lean, phase, mood).

Total curado: 18 → 26. Nota: `build_character` cuenta como fuente legítima de personaje para `NO_PRIMITIVE_CHARACTERS` (construcción por partes del propio motor, no primitivas sueltas); a validar en el smoke de implementación.

### 1.4 Skill `animeOpenToonz` — reescritura de contenido (tras referencias del owner)

Estructura a incorporar (el owner está reuniendo referencias externas; este plan deja el esqueleto):

1. Pipeline completo: BG matte → sheet de personaje → **poses como material** (import trazado/raster o `build_character`) → ink/cleanup → paint (color plano por paleta) → sombra/brillo → integración de luz/escala/perspectiva con el BG.
2. Animación limitada: on 1s/2s/3s por tipo de acción, **moving holds** (hold con drift de cámara, parpadeo, respiración), cámara multiplano/parallax.
3. Integración BG↔personaje: contacto/sombra de suelo, dirección de luz compartida, color script.
4. Checklist anti-Flash alineada 1:1 con los códigos del gate (`NO_PRIMITIVE_CHARACTERS`, `DEAD_HOLD`, `CARDBOARD_SLIDING`, `CADENCE_MISMATCH`, `MISSING_BASE_LAYERS`) para que skill y código digan lo mismo.
5. Uso del sheet como **material importado**, nunca como referencia visual para redibujar de memoria.

## 2. Plan de archivos (Fase A+B, sin tocar servidor)

| Archivo | Cambio |
|---|---|
| `packages/tools/opentoonz/src/index.ts` | Módulo de gate (lectura journal/state, 5 checks, error estructurado) ejecutado al inicio de `opentoonz_render` (nuevo parámetro opcional `cadence`); +8 factorías de tools nuevas; `opentoonz_validate_scene` marca violaciones del gate en `details` sin bloquear (diagnóstico temprano). |
| `packages/tools/opentoonz/readme.md` | Documentar el gate, códigos y fuentes de evidencia. |
| `packages/nodes/opentoonzNode/src/index.vue` | Skill-binding: leer `animeOpenToonz` vía `/api/skills/read` e inline en `systemPrompt`; ausencia → error bloqueante previo a crear sesión. Prompt incluye `cadence` (desde timing del nodo) y la instrucción de pasarla al render. |
| `packages/skills/animeOpenToonz/SKILL.md` | Reescritura completa (§1.4). |
| `packages/skills/workflow/SKILL.md`, `packages/skills/canvas/SKILL.md` | Sin cambio (punteros ya existen); solo si el reviewer pide más. |

Sin cambios en `apps/server` en Fase A+B. Fase C (registro global + skills en `singleAgent`) queda como decisión separada (§1.1).

## 3. Verificación — adaptación necesaria (política del repo)

El reviewer pide tests unitarios en el repo. **La política vigente del proyecto prohíbe módulos de tests dentro del repo** (todas las cualificaciones previas viven como fixtures externas en `incident-backups/`). Adaptación propuesta, a confirmar por owner/reviewer:

- Fixture externa (fuera del repo) que importa el bundle compilado del plugin con contexto falso y journal/state sintéticos:
  1. **Caso de hoy (debe bloquear):** state/journal equivalentes a SC01_SH02 → `NO_PRIMITIVE_CHARACTERS` + `DEAD_HOLD` + `CARDBOARD_SLIDING`, cero llamadas a `tcomposer`.
  2. **Caso cadencia:** `cadence=twos` con hold único de 480 → `CADENCE_MISMATCH`/`DEAD_HOLD`.
  3. **Caso positivo (debe pasar):** BG importado + personaje vía `build_character` o import trazado + poses múltiples + `paint`/`apply_look` → render procede y adopta.
- Smoke real posterior en desktop con un plano bueno y uno malo forzado.

Si owner/reviewer quieren tests dentro del repo, hay que levantar explícitamente esa política — no se asume.

## 4. Decisiones abiertas para reviewer/owner

1. **Identificación de "capa de personaje"**: heurística por nombre (`CHAR*`, `*CHAR*`) + vectorial no-BG. ¿Suficiente, o debe declararse en la llamada al render (`characterLayers`)?
2. **Umbrales**: dead hold 48 (upstream), sliding >30 px (propuesta reviewer), caps de cadencia 24/48/72. ¿Se confirman o se ajustan?
3. **`build_character` como fuente legítima**: ¿se acepta sin validación de calidad visual adicional, o el gate exige además ≥N formas/drawings?
4. **Tests fuera del repo** (§3): ¿se acepta la adaptación a la política vigente?
5. **Fase C** (registro global `CREATIVE_STAGE_SKILLS` + skills en `singleAgent`): ¿ahora o se deja para cuando otro nodo lo necesite?

## 5. Fuera de alcance

- Reescritura automática de timing/xsheet por código (el gate bloquea y diagnostica; corrige el agente/skills).
- Cambios en el loader de skills, perfiles Creative Studio o `singleAgent` (Fase A+B).
- Control sobre renders manuales en el GUI de OpenToonz.
