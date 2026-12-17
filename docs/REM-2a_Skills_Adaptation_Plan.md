# REM-2a — Skills Adaptation Plan

> Plan de adaptación (diseño). REM-2a no importa ni ejecuta skills externas; la implementación requiere aprobación en **REM-2a — Production Knowledge Adaptation Review** y se hará paquete a paquete, cualificando cada uno. Registro de decisiones: `docs/REM-2a_Skills_Decision_Register.json`.

## Principio de adaptación (sustituciones obligatorias)

Toda capacidad adoptada se reescribe sobre contratos nativos ToonFlow; el texto fuente nunca aporta autoridad operativa:

| En la fuente externa/local | En ToonFlow (sustitución) |
|---|---|
| `npx remotion …` / CLI directo | Remotion Clip Node + jobs del manager (render/bundle/Studio vía NEX-1) |
| Generación directa con gflow/CLI | Proveedor Google Flow y nodos de generación existentes |
| SDK ElevenLabs / scripts de API | Proveedor builtin ElevenLabs + herramientas tipadas (presupuesto por operación obligatorio) |
| Mezcla independiente (DAW/scripts) | Soundtrack Node + Cue Sheet existentes |
| Líneas de tiempo propias | Sequence Assembly + TimingDocument canónico |
| Instaladores (`install.sh`, npm/pip) | Mecanismos de skills de ToonFlow (rutas `skills/*`, skillOperator) revisados por el propietario |
| Clave en `.env`/chat | Clave solo en el host (Ajustes); el agente nunca la lee |
| Reintentos automáticos | Estados `submitting→unknown`, recuperación explícita, sin reenvíos facturables |

## Orden de adaptación propuesto

### 1. Reforzar `explicadores` (prioridad: fuerza creativa) — ADAPT
- Destino: paquete `explicadores` del repo (lowerCamelCase) o referencias reforzadas dentro de `workflow`, a decidir en la revisión. **La copia instalada del propietario en `data/skills` no se toca.**
- Incorpora desde `explainer-engaging`: viaje continuo con elemento héroe que atraviesa estaciones del sistema explicado, cámara que sigue al elemento y pull-out final que revela el todo; desde `explainer-high-energy`: cortes al beat, tipografía cinética y HUD como sistema; desde `motion-broll`: una sola forma que morfea y nunca corta para B-roll conceptual.
- Todo reescrito sobre componentes Remotion del proyecto compartido (SVG/mecanismos/diagramas como componentes reutilizables), timing por palabra para disparos, Sequence Assembly `cut`/xfade y Soundtrack. Whisper → timing canónico (ElevenLabs STT/alineación ya pagada) como evidencia.
- Mantiene del original: cadena causal, autorización por solicitud completa, reutilización sin re-ejecutar, honestidad de evidencia, coordinación S0–S7 con workflow+canvas.
- Cualificación: producir un explainer del pipeline REM-2 (Q1) con narración y timing reales (cuando ElevenLabs esté configurado) comparando ritmo/claridad frente a la versión actual.

### 2. Enriquecer métodos existentes — ENHANCE (sin skills nuevas)
- `storyDevelopment` ← storytelling-and-narrative; `scriptsAndNarration` ← story-writer + idea-generation; `shotDesign` ← scripting-and-storyboarding (+ shot-director de cinematic-skills como referencia); `scienceExplainer` ← educational-content-and-how-to; `voiceAndDialogueProduction` ← voice-builder; `musicalDirection` ← ai-music-and-sound (licencias).
- Cada incorporación: referencias acotadas (progressive disclosure), con procedencia registrada. Sin duplicar el workflow S0–S7.

### 3. Referencias de proveedor y entrega — REFERENCE
- nano-banana/veo-3/image-prompt/ai-image-editing/design-and-templates/thumbnail-design: conocimiento de prompting y entrega, ejecutado siempre por nodos existentes. Licencias MIT declaradas en estos casos.
- platform-specs-and-validation → checklist S7 adaptada a postType nativo.
- youtube-long-form/shorts, reels-script, short-form-video-script, cross-platform-repurposing, content-recycling, captions-and-clipping, podcast-and-audiograms: referencias de formato sobre las rutas ya existentes.

### 4. Remotion — REFERENCE continua, bundling diferido
- Las skills locales ya son idénticas al upstream (§C de la auditoría). Se mantienen como referencia experta **fuera** del árbol del repo (`~/.agents/skills`), sin copiarlas a `packages/skills` hasta establecer licencia de redistribución de remotion-dev/skills. El conocimiento operativo ya vive en `remotionProduction.md` + manager nativo.
- `remotion-saas` DEFER; operaciones de `remotion-license` (MCP/Stripe) REJECT.

### 5. Diferidas/rechazadas (no implementar)
- REJECT: suno (proveedor ajeno a la ruta Flow Music), instaladores de gflow-skills, `setup-api-key` de elevenlabs como patrón, cli.mjs/desktop-video-editing de iamaanahmad como editor paralelo, scripts de las skills locales (solo conocimiento).
- DEFER: descript, capcut, opus-clip, agent-video-editor (editores/servicios externos), frontend-design, ui-taste, ui-ux-pro-max (fuera de alcance/superficie), importación masiva de ECC y de drama-skills (solapa el SOP shortDrama; reevaluar como ENHANCE puntual), agentic-video-skills (licencia no establecida).

## Inventario final propuesto (paquetes efectivos)

| Paquete | Origen | Cambio |
|---|---|---|
| `workflow` | repo + runtime (preservar) | ENHANCE con referencias acotadas (paso 2) |
| `canvas` | repo + runtime (preservar) | Sin cambios funcionales; alinear copia repo↔runtime en su momento con el propietario |
| `v118workflow` | histórico | Intacto |
| `explicadores` | runtime del propietario → versión repo reforzada | ADAPT (paso 1), sin tocar la copia instalada |
| storyboardTeam | equipo del propietario | Intacto (`skills/storyboard`, knowledge) |
| (skills de `~/.agents` y repos externos) | fuera del árbol | REFERENCE/DEFER/REJECT según registro |

Decisión abierta para la revisión: si `explicadores` reforzado vive como paquete propio o como referencias dentro de `workflow` (recomendación: referencias bajo `workflow/references/sop/educationalVideos/` + método, para no multiplicar skills de nivel superior; paquete propio solo si el propietario lo prefiere).

## Huella de contexto estimada

- Actual efectivo (instaladas): ~1,40 MB de Markdown en global, cargado por demanda (nada se inyecta entero).
- Propuesta: añadir referencias acotadas ~30–60 KB al método workflow (pasos 1–2) en vez de importar skills completas (las 56 candidatas suman >600 KB en `~/.agents` solo en SKILL.md, y miles de ficheros con referencias/scripts). Objetivo: que el agente cargue ≤2 referencias por tarea (progressive disclosure), manteniendo el coste por producción en el orden de las referencias actuales de `explicadores` (~57 KB totales).

## Licencias y procedencia (requisito previo a cualquier bundling)

- MIT (declarado): elevenlabs/skills, cinematic-skills, drama-skills, gflow-skills, agents-video-editing-skills, agent-video-editor, ECC; y en frontmatter de varias skills locales (hook-writer, nano-banana, veo-3, image-prompt, brand-profile, voice-builder, reels-script, cross-platform-repurposing).
- Otras: ui-taste Apache-2.0; frontend-design LICENSE.txt propio.
- **No establecida**: remotion-dev/skills (sin LICENSE), cajias/agentic-video-skills (NOTICE de vendoring sin licencia raíz), mayoría de skills locales sin declarar, `explicadores` instalado sin declarar. ⇒ Solo extracción transformativa atribuida; ningún texto wholesale hasta establecer derechos. Cada referencia adoptada registrará origen (repo+commit o ruta local), licencia y fecha en el propio fichero o en un índice de procedencia del paquete.

## Dependencias (mapeo)

- Remotion skills → manager nativo + proyecto compartido por producción (sin CLI, sin servidor paralelo).
- ElevenLabs skills → proveedor builtin + herramientas tipadas + presupuesto por operación (REM-2 B).
- gflow skills → proveedor Google Flow existente (binario/candidato sin sustituir).
- Explainer/motion skills → componentes Remotion + timing + Sequence Assembly + Soundtrack.
- Edición externa (capcut/descript/opus) → ninguna dependencia: Sequence Assembly es el editor.

## Escenarios de cualificación (por paquete adaptado)

1. Explainer reforzado: pieza 60–90 s con elemento héroe continuo, timing real por palabra, subtítulos y QA narrativa (exactitud/causalidad) — paradas en S4/S7.
2. Método storytelling: guion S1 de un episodio con escaleta causal revisada por el equipo storyboardTeam.
3. Referencias de proveedor: una generación real por ruta ya autorizada (imagen/vídeo existentes) con el prompt adaptado.
4. Checklist S7: validación de una entrega multi-formato sin rechazos de plataforma.
5. Regresión: las baterías REM-2/ELV-1 siguen en verde tras cada paquete; typecheck/build limpios.

## Riesgos y límites honestos

- Sin licencia establecida no hay bundling (remotion-dev, agentic-video, mayoría de locales, explicadores instalado): la adaptación será reescritura con atribución, no copia.
- `videos-explicativos-claude` no está disponible: no se planifica sobre él hasta que el propietario lo aporte.
- La copia runtime difiere del repo (workflow/canvas/v118): cualquier sincronización es decisión del propietario, fuera de esta adaptación.
- Nada de esto autoriza gasto nuevo: las operaciones reales siguen requiriendo presupuestos por operación y las autorizaciones existentes.
