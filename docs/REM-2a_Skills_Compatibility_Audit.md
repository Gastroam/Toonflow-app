# REM-2a — Skills Compatibility Audit

> Evaluación (no importación): se leyó el contenido real de los candidatos, no solo sus nombres. Ninguna instalación externa fue modificada ni ejecutada; ninguna operación pagada se realizó. Decisión por skill en `docs/REM-2a_Skills_Decision_Register.json`.

## Baseline

- Rama `feature/rem-2-integrated-production-pipelines`, candidato `31568a2b`, **publicado y verificado en remoto** antes de esta evaluación (`origin/feature/rem-2-integrated-production-pipelines == 31568a2b`).

## A. Fuentes locales inspeccionadas

`~/.agents/skills`: **133 skills**. De la lista corta prioritaria (56), **todas existen** localmente. Se inspeccionaron `SKILL.md`, referencias, scripts presentes y metadatos de licencia.

Hallazgos materiales:

- **Remotion (14)**: `remotion-best-practices` es un router con subskills vendoreados (129 ficheros). Sus `SKILL.md` muestreados son **idénticos** a `remotion-dev/skills@5aa7ec5` (verificado por comparación byte a byte en best-practices, markup, captions, render y studio). Riesgos detectados solo como conocimiento: `npx remotion` (CLI) en varias, `credentialRefs` en render/docs. Adaptación: todo render/studio = jobs nativos del Remotion Clip Node; `remotion-license` aporta hechos pero sus operaciones MCP/Stripe se rechazan; `remotion-saas` se difiere (render servidor incompatible con la arquitectura local por proyecto).
- **Storytelling/preproducción (8)**: sin riesgos operativos; `brainstorming` trae scripts y 317 líneas (conocimiento sí, ejecución no). Todos son `ENHANCE`/`REFERENCE` hacia los métodos existentes de S1–S4.
- **Científicas (8)**: `explainer-engaging` (261 líneas) y `explainer-high-energy` (228) son la fuente creativa fuerte —viaje continuo de un elemento héroe por estaciones con cámara que sigue y revela el sistema completo; cambios al beat con tipografía cinética y forma que cruza transiciones— pero con ejecución propia por código+FFmpeg y reintento automático en una de ellas. Disposición `ADAPT`: se extrae el método creativo y se sustituye toda la ejecución por Remotion Clip Node, timing canónico, Sequence Assembly y Soundtrack. `motion-broll` igual (una forma que morfea y nunca corta), con un installCommand detectado que se rechaza.
- **Visuales (10)**: conocimiento de proveedor (nano-banana, veo-3) con licencia MIT en frontmatter en varios casos; la ejecución sigue siendo por los nodos/proveedores existentes. `frontend-design` y `ui-taste`/`ui-ux-pro-max` se difieren por alcance y superficie (scripts, 85 ficheros, referencias a credenciales).
- **Audio (7)**: `ai-music-and-sound` (licencias primero) y `voice-builder` alinean directamente con GF-MUS/ELV-1. `sound-effects` trae 117 ficheros y scripts: solo se extrae oficio de cues. `suno` se **rechaza** como proveedor (ruta musical autorizada = Flow Music); `descript` se difiere (editor externo frente a Sequence Assembly nativo).
- **Edición/entrega (9)**: `platform-specs-and-validation` se adapta a checklist S7; el resto son referencias de formato. `capcut` y `opus-clip` se difieren: editores/servicios externos incompatibles con el ensamblado nativo (sus notas de licencia sí son referencia).

**Licencias locales**: la mayoría de skills de `~/.agents/skills` **no declara licencia** en el paquete; excepciones con MIT en frontmatter (hook-writer, nano-banana, veo-3, image-prompt, brand-profile, voice-builder, reels-script, cross-platform-repurposing), `frontend-design` con LICENSE.txt y `ui-taste` Apache-2.0. Copiar texto wholesale sin derechos establecidos queda prohibido en la adaptación: extracción transformativa de conocimiento con atribución, y bundling solo donde la licencia lo permita.

## B. Inventario efectivo de ToonFlow (runtime real)

- **Loader**: `loadAgentSkills` (`apps/server/src/agent/skills/index.ts`) usa `loadSkills` de pi con `includeDefaults: false` y `skillPaths = [cwd/skill (workspace), dirname(conf.path)/skills (global)]`. Mismo nombre ⇒ **gana workspace** sobre global. Filtro posterior: `isEnabled(name)` contra `disabledSkills` de conf.
- **Globales instaladas** (`data/skills`): `workflow`, `canvas`, `v118workflow`, **`explicadores`** (+ fichero `initialized`). En el host, `disabledSkills` está ausente ⇒ **todas habilitadas**.
- **Divergencia repo↔runtime**: los `SKILL.md` instalados **difieren** de `packages/skills` (workflow 17 líneas de diff, canvas 19, v118workflow 188). Las copias efectivas son las de `data/skills`; el repo no es la fuente de verdad en runtime. No se tocó ninguna.
- **Workspace**: el mecanismo `cwd/skill` existe pero **ningún workspace actual lo puebla**.
- **Equipos**: `data/agents/storyboardTeam` con `skills/storyboard/SKILL.md` (10 líneas), `knowledge/continuity.md` y miembros director/writer/reviewer, con su `.toonflowInstall.json`.
- **Gestión**: rutas `skills` (list/get/read/save/create/install/move/order/setEnabled/uninstall) y la herramienta `skillOperator`, con validación de ruta anti-symlink, límite de 20 MB y nombres nuevos en lowerCamelCase ≤64 (impuesto por `locate()`), coherente con AGENTS.md. Las skills de `~/.agents` usan kebab-case: formato de otro ecosistema, no el efectivo de ToonFlow.
- **Huella**: `packages/skills` = 113 ficheros .md, ~1,46 MB (~365k tokens si se cargara todo — no ocurre: se cargan por demanda vía skillOperator); instaladas ~1,40 MB.

## C. Referencias externas inspeccionadas (solo lectura, clones someros en `/tmp/opencode/rem2a-ext`)

| Repo | Commit | Licencia | Relevante | Disposición |
|---|---|---|---|---|
| remotion-dev/skills | `5aa7ec5` | Sin LICENSE ni campo license (derechos de bundling no establecidos) | Las 14 skills Remotion, idénticas a las locales | REFERENCE; bundling DEFER |
| elevenlabs/skills | `0b96c47` | MIT | text-to-speech, speech-to-text, sound-effects, dubbing, voice-isolator, music… | REFERENCE de API; `setup-api-key` REJECT (clave en `.env`/chat) frente a clave solo-host ELV-1 |
| AustinZ21/cinematic-skills | `0e5b3fe` | MIT (+NOTICE) | shot-director, still-to-film | REFERENCE → candidato ENHANCE de shotDesign |
| cajias/agentic-video-skills | `204cefd` | Ambigua (NOTICE vendoring, sin LICENSE raíz) | ai-video-storyboard, cinematic-director, prompt-master | DEFER (derechos no establecidos) |
| zenstory-ai/drama-skills | `9b25bff` | MIT | Suite short-drama (8 skills) | REFERENCE; solapa el SOP shortDrama existente |
| swissmarley/gflow-skills | `9ac3aad` | MIT | cinema-production, character-pipeline, motion-graphics, music-video | REFERENCE creativo; REJECT `install.sh`/installers |
| iamaanahmad/agents-video-editing-skills | `263d96d` | MIT | remotion-programmatic-video, video-planning, desktop-video-editing, audiocraft, thumbnails | REFERENCE; desktop-video-editing REJECT como editor paralelo |
| kmilo93sd/agent-video-editor | `8e32c0a` | MIT | editing-videos | DEFER (editor externo) |
| affaan-m/ECC | `212717e` | MIT | remotion-video-creation, video-editing, manim-video… | REFERENCE selectivo; DEFER importación masiva |

En ninguno se ejecutó instalador, script ni instrucción externa. Procedencia completa por paquete: registro JSON.

## F. Seguridad (resumen; detalle en el registro)

Patrones buscados en cada candidato: comandos de instalación, referencias a credenciales, ejecución de shell, rutas hardcodeadas, proveedores de pago, CLI Remotion directo, FFmpeg directo, reintentos automáticos y operaciones destructivas. Ninguna skill evaluada aporta autoridad operativa: consumo, ejecución y ficheros siguen sujetos a permisos ToonFlow (NEX-1, presupuestos por operación, contratos de nodos). Hallazgos con acción: installCommands en `motion-broll`/`sound-effects` (rechazados), `setup-api-key` de elevenlabs (rechazado como patrón), installers de gflow-skills (rechazados), scripts presentes en brainstorming/diagramming-code/motion-broll/sound-effects/ui-taste/ui-ux-pro-max (no ejecutables en la adaptación).

## G. Explainer: estado real y hueco creativo

Comparadas tres fuentes: el SOP `scienceExplainer.md` (139 líneas, rigor/causalidad), el método `remotionProduction.md`, y el bundle instalado **`explicadores`** (SKILL.md de 96 líneas + 5 referencias, ~41 KB) —que sí existe, solo en runtime del propietario— más las dos skills locales fuertes.

Veredicto: `explicadores` está **bien construido como proceso** (S0–S7 nativos, autorización de gasto por solicitud completa, reutilización sin re-ejecución, evidencia honesta, coordinación workflow+canvas sin segundo motor) pero **le falta fuerza creativa**: no contiene el viaje continuo del elemento héroe por estaciones con cámara que sigue y revela el sistema, ni la tipografía cinética al beat con forma que atraviesa transiciones, ni la continuidad de una sola forma que morfea sin cortes. Sus referencias son operativas (lienzo/generación, montaje/control, voz/Whisper) y la sincronización Whisper debe adaptarse al timing canónico ElevenLabs de la casa. Disposición: **ADAPT (reforzar prioritariamente)** con `explainer-engaging` + `explainer-high-energy` + `motion-broll` como fuentes creativas, reescritos sobre Remotion Clip Node/timing/Sequence/Soundtrack, en paquete del repo — sin modificar la copia instalada del propietario.

`videos-explicativos-claude`: **no encontrado** ni en el repo ni en `data/skills` ni en `~/.agents/skills` (búsqueda sin resultados). No se afirma inspección alguna de ese bundle; si el propietario lo aporta, entra como fuente nueva en la revisión de adaptación.

## Faltantes / inaccesibles

- `videos-explicativos-claude`: ausente (ver arriba).
- Licencia de `remotion-dev/skills` y de `cajias/agentic-video-skills`: no establecida → bundling diferido.
- Licencia declarada en la mayoría de skills locales de `~/.agents`: ausente → solo extracción transformativa atribuida.
