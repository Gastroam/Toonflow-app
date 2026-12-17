# CREATIVE-1.0 — Auditoría de inteligencia creativa existente

> Rama `feature/creative-1-audit` desde master `309ed186`. Alcance: inventario de las instrucciones que intervienen en una producción audiovisual, distinguiendo lo presente en el repositorio de lo efectivamente cargado por el agente interno. Sin cambios en runtime ni en skills activas. Primera puerta: **CREATIVE-1.0–1.5 — Owner Creative Architecture Review**.

## 1. Mapa de instrucciones

### 1.1 Presentes en el repositorio (`packages/skills/`, 121 ficheros)

| Skill | Contenido | Carácter |
|---|---|---|
| `workflow` v4.4.1 | 92 ficheros (incl. legacy `old/`, 1.406 líneas en chino, mismo frontmatter `name: workflow`) | Productor general: puerta de entrada en 3 pasos, backbone S0–S7 (`SKILL.md:94–107`), 48 SOPs en 9 categorías, 15 métodos, 11 formatRules, 4 referencias Remotion |
| `canvas` v2.3.0 | `SKILL.md` + `references/videoProduction.md` | Manual de herramientas del canvas **más** un método de producción por fases (§0–§7) con ruta Remotion y ruta ElevenLabs |
| `explicadores` (REM-2b) | `SKILL.md` + 3 referencias | Especialización de divulgación sobre el SOP `scienceExplainer`; declara explícitamente no ser «un workflow» |
| `v118workflow` v1.1.0 | 23 ficheros | Pipeline episódico congelado v1.1.8: 14 pasos con puerta, estructura de 3 canvas por proyecto, 7 ficheros de conocimiento propios |

- **Storyboard**: no existe como skill de primer nivel en `packages/skills/`. Existe como skill de *equipo* (`packages/teams/storyboardTeam/skills/storyboard/SKILL.md`, 10 líneas + `knowledge/continuity.md` + 3 prompts de miembro). El *método* de storyboard vive además en cuatro sitios más (ver F4).
- **TrumanMap**: ninguna skill ni instrucción en `packages/skills/` (0 referencias). Existe solo como código de producto: nodo `packages/nodes/trumanMap/`, herramienta `packages/tools/trumanMap/`, páginas web y copy de marketing.
- **Google Flow**: sin skill dedicada; reglas dispersas en formatRules (`nanoBanana.md`, `veo.md`, `omni.md`, `flowMusic.md`, 13–36 líneas) y notas en `canvas`.
- **Remotion**: 4 referencias técnicas en `workflow/references/remotion/` + router `methods/remotionProduction.md`. **Ninguno de los 48 SOPs menciona Remotion** (verificado por grep).
- **Audio**: ElevenLabs en `workflow/references/methods/voiceAndDialogueProduction.md` + `canvas/SKILL.md:132–134` (no existe `formatRules/elevenLabs.md`); Gemini TTS y Xiaomi MiMo en formatRules de 16–17 líneas; Flow Music en `flowMusic.md` + `musicalDirection.md` + `sound.md`.
- **Sistema/workspace**: el `AGENTS.md` de la raíz del repo es de desarrollo/multiinquilino, cero contenido creativo. El `AGENTS.md` creativo es el **del workspace** (p. ej. `vid-galaxias/AGENTS.md`: estilo, modelos, 60–90 s, 9:16), que `workflow` lee como fuente de verdad (`references/preferences.md:7–9`). El Charter (§4 modularidad, §5 interoperabilidad, §6 no-destructivo, §9 «preservar S0–S7», §13 soberanía de referencias del usuario) es el marco superior.

### 1.2 Efectivamente cargadas en el escritorio

El loader (`apps/server/src/agent/skills/index.ts:10–24`) carga `cwd/skill` (workspace, gana en colisión) y las globales de `data/skills`, filtradas por `disabledSkills`. Hoy:

- **Globales presentes**: `canvas`, `explicadores`, `v118workflow`, `workflow`. `disabledSkills` no está definido ⇒ las cuatro cargan.
- **Workspace `vid-galaxias`**: sin directorio `skill/` (ni en ningún `~/Videos/*/skill`). Solo cargan las cuatro globales. Su `.agent/` contiene sesiones/adjuntos, no skills.
- **Comparación byte a byte (SHA-256) repo vs. runtime**: `workflow` 92/92 idénticos, `canvas` 2/2, `explicadores` 4/4 — pero **`v118workflow` 0/23 idénticos**: el runtime conserva el original chino antiguo (p. ej. `SKILL.md` 11.517 B frente a 16.115 B del repo, que es la traducción española). Causa: la siembra inicial (`utils/plugins/initialize.ts`) retorna temprano si existe el marcador `initialized` y copia con `force: false`; los runs desde código fuente no pasan revisión. **Cualquier edición futura en el repo tampoco se reflejaría sin forzar reinstalación del marcador.**
- **StoryboardTeam**: presente en `data/agents/` y byte-idéntico al repo, pero la instalación de equipos incorporados está desactivada en código; es resto de una instalación anterior y carga por el mecanismo de equipos, no por `loadAgentSkills`.

### 1.3 Veredicto sobre la premisa «todos los vídeos se tratan igual»

**Mitad verdad — y la mitad falsa oculta el problema real.** Sí existe un sistema de tipos real (9 categorías, 48 SOPs diferenciados, bifurcaciones, matriz de rutas anti-monolito en `remotionProduction.md:42–56`: «nunca Remotion para todo ni vídeo generativo para todo»). Pero sobre ese contenido diferenciado se impone **una única capa de proceso uniforme**, que es lo primero que un agente ejecuta:

- Una sola identidad y puerta de entrada: «Esta skill produce vídeos. Da igual que el usuario diga cortometraje, drama animado, animación o pieza: es lo mismo» (`workflow/SKILL.md:13`); pasos 1–3 idénticos para todo (confirmar preferencias → fijar estilo → ejecutar SOP).
- Una sola retícula de fases S0–S7 para todo el repositorio (`workflow/SKILL.md:94–107`), congelada además por el Charter §9.
- Una sola plantilla de SOP de diez secciones y lectura de métodos limitada a lo que la §6 de cada SOP liste (`workflow/SKILL.md:65`).
- Una sola puerta de storyboard completo antes del primer prompt (`workflow/SKILL.md:71`).
- Perfiles de duración presentados como «valores de partida» pero aplicados vía checklists de aceptación («trabaja directamente con ellos», `workflow/SKILL.md:88`).

Y, lo más grave, **las rutas nuevas (Remotion programático, ElevenLabs con timing) son inalcanzables desde esa capa uniforme**: la regla §6 + 0/48 SOPs mencionando Remotion hacen que un agente fiel a `workflow` nunca llegue legítimamente a la ruta Remotion. El material recibido (input) sí decide por dónde empezar (`sopRouting.md:3–5`), pero el tipo de producción deseada no cambia el proceso.

## 2. Hallazgos

Severidad = impacto en calidad creativa si no se aborda. **A**lto / **M**edio / **B**ajo.

### F1 [A] — El `v118workflow` cargado es el original chino obsoleto; las correcciones del repo nunca llegan
23/23 ficheros difieren (runtime = chino antiguo; repo = traducción española). Siembra con retorno temprano + `force: false` (`utils/plugins/initialize.ts:10,24`). El agente recibe instrucciones en chino para un producto en español, y el mecanismo afecta en silencio a cualquier skill futura.

### F2 [A] — TrumanMap (previsualización 3D, storyboard, blocking) es invisible instruccionalmente
Cero referencias en `packages/skills/` pese a tener nodo, herramienta y páginas completos. Ninguna skill dice al agente que use previsión espacial para cámara/blocking en lugar de adivinar planos en texto. Capacidad insignia sin explotar; las reglas de diseño de planos de `workflow` (`shotDesign.md:62–64`, mapa espacial primero) no tienen camino a un set 3D real.

### F3 [A] — La ruta Remotion está huérfana dentro de `workflow`: inalcanzable vía §6
`workflow/SKILL.md:65` + 0/48 SOPs con Remotion, frente a `remotionProduction.md`, 4 referencias técnicas y la promoción explícita en `canvas:130` y `explicadores`. Contradicción entre ficheros gobernantes: seguir `workflow` al pie de la letra impide usar Remotion; `explicadores` lo presupone.

### F4 [A] — Storyboard definido cuatro veces, con cuatro puertas distintas
(a) `workflow` (`shotDesign.md` + `segmentationAndAssembly.md` + S4 por SOP); (b) `canvas/references/videoProduction.md:11–18` incluye «mini-fragmento» de prueba — contradice directamente (c) `workflow/SKILL.md:71` («sin storyboard completo… no se escribe el primer prompt»); (d) `v118workflow` pasos 10–12; (e) skill de equipo de 10 líneas sin números. Resultado: sobreplanificación o violación de la puerta, según qué lea el agente. Aprobaciones redundantes garantizadas.

### F5 [A] — Cadencias de confirmación contradictorias entre skills cargadas
`workflow` prohíbe rondas rutina (`SKILL.md:34,63,73`: varias etapas autorizadas pueden completarse juntas) frente a `canvas` (solo la fase confirmada; preguntar ajustes y esperar, `SKILL.md:22` + `videoProduction.md:20–23`: `askUser` tras cada fase) y `v118workflow` (cada paso: guardar → releer → mostrar → esperar). Tres skills cargadas, tres ritmos de aprobación para el mismo trabajo; `explicadores` añade una cuarta formulación. El propietario es interrogado de formas incompatibles en la misma sesión.

### F6 [M] — Las reglas de interrogación se contradicen dentro del propio `workflow`
Agrupar decisiones relacionadas (`SKILL.md:30,42`, `responseStyle.md:60`) frente a «por defecto, una a la vez» (`responseStyle.md:176`, `sopRouting.md:88`), reforzado por que cada SOP §2 es un interrogatorio de 3–5 preguntas. En la práctica: cuestionamiento serial, exactamente la fricción que `workflow` dice prohibir.

### F7 [A] — Restricciones uniformes de proceso que reducen la calidad visual
(a) Fijación de estilo en la puerta de entrada: 14 ejes, ley de valor único, pegado verbatim, sin negativos, sin movimientos de cámara, bucle de confirmación con 1 imagen (`globalStyle.md:27,49–64,132–153`); el estilo se prohíbe en prompts de vídeo (`workflow/SKILL.md:51`), así que el vídeo text-only pierde el look salvo que se recuerde la excepción. (b) Storyboard completo antes del primer prompt bloquea la iteración visual barata. (c) Tablas de %/segundos por SOP aplicadas como puertas de aceptación comprimen el ritmo en plantillas (p. ej. «cambiar cada 7–10 s»). `explicadores:30–32` ya concede el patrón de corrección (firme vs. adaptable); `workflow` no tiene esa distinción: todo se lee como firme.

### F8 [M] — Defaults conservadores de calidad: resolución/duración mínimas, 16:9
`preferences.md:55,66` («el nivel más bajo es el punto de partida conservador; no se sube por defecto»); `canvas/videoProduction.md:85` (imagen: resolución mínima + 16:9; vídeo: duración mínima y resolución mínima). Pensado como seguridad de gasto, pero nada fuerza un paso explícito de «subir para el final»: las piezas finales arriesgan salir con especificación de borrador. Tensa además con `videoProduction.md:91` («no bajes resolución para hacerlo funcionar») solo tras confirmación.

### F9 [M] — Reglas de proveedores obsoletas, finas o inalcanzables; dependencias injustificadas
(a) `geminiTts.md`/`geminiImage.md` nombran modelos `gemini-3.8-*`/`3.1-*`; `nanoBanana.md` admite que la mayoría de modos están «pendientes de calificación en vivo», pero los SOP presuponen esos modelos. (b) La lista de lectura obligatoria de `workflow` (`SKILL.md:67`) omite `flowMusic.md` y todo el método ElevenLabs; el directorio de `sopRouting.md:117` omite `flowMusic`, `remotionProduction`, `musicalDirection`, `voiceAndDialogueProduction`: el índice va por detrás de los ficheros. (c) ElevenLabs vive solo en `canvas` + un método, sin formatRule; en el workspace real está `locked` mientras Gemini TTS (`ready`) es un fichero de 17 líneas con límites de hablante único/sin clonación: el trabajo con diálogo no tiene ruta cualificada en la lista de lectura del propio `workflow`. (d) formatRules legacy `seedance.md` (209 líneas, plantillas en chino) y `minimaxH3.md` (227 líneas, «narración en chino») se conservan «por compatibilidad» y se filtran a ejemplos de SOP (prompt Seedance en chino en `portraitDrama.md` §10) en un producto hispanohablante.

### F10 [M] — Duplicación y responsabilidades superpuestas
Diseño de assets ×3; sonido ×4 (Cue Sheet/timing solapados, cf. `sound.md:61` vs `flowMusic.md:10–11`); Remotion ×3; método explicador ×2 (`explicadores/*` vs SOP `scienceExplainer`, complementarios declarados pero con el resumen S0–S7 duplicado). La política de soberanía del usuario se repite en 4+ sitios (Charter §13, `workflow/SKILL.md:111`, `canvas/SKILL.md:72`, `explicadores:67`, `assetDesign.md`): consistente hoy, propensa a deriva mañana.

### F11 [M] — `workflow/old/` legacy arriesga colisión en el loader y contradice el routing actual
`workflow/old/SKILL.md` (1.406 líneas) comparte frontmatter `name: workflow` con la skill vigente; su contenido bloquea automáticamente toda tarea con guion terminado en Seedance-only, aislada de otros métodos. `workflow/SKILL.md:19–24` intenta vallarlo («no la mezcles; consérvala entera»), pero un escaneo recursivo ve dos skills `workflow`. La copia en runtime es byte-idéntica: el riesgo es presente, no hipotético.

### F12 [M] — Capacidades existentes que las skills no aprovechan
Previsión TrumanMap (F2); clips Remotion (F3); `sequenceAssemble` + pipeline Soundtrack/timing descrito en `canvas:130,134` y `voiceAndDialogueProduction.md:30` pero ausente de las listas §6 y de la enumeración de formatRules en `workflow/SKILL.md:67`; bloques de diálogo/timing ElevenLabs (`voiceAndDialogueProduction.md:15–16,24–27`) frente a la lista TTS de `workflow` que solo nombra MiMo/Gemini; routing `nativeEnvironment`/`ffmpeg` (`canvas:126`) sin referencia en ningún SOP; conocimiento `continuity.md` del equipo de storyboard sin referenciar. Las técnicas de `explicadores` (hero journey, morph, partículas) no tienen puerta de entrada desde la §6 de `scienceExplainer`, que prescribe métodos de plano genéricos.

### F13 [B] — El Charter congela el backbone uniforme
Charter §9: «Preserve the established S0–S7 production workflow» frente a §4–§5 (modularidad/interoperabilidad) y §13. Los principios creativos del propio Charter argumentan contra el proceso único; §9 lo congela por nombre. Cualquier corrección necesita lectura a nivel de Charter, no solo edición de skills.

### F14 [B] — El `AGENTS.md` creativo del workspace es invisible para la tooling del repo
`workflow` lo trata como fuente de verdad de estilo/modelos/formato (`preferences.md:7–9,74–76`), pero nada lo valida: `vid-galaxias` fija ElevenLabs estando `locked` y Flow Music «por confirmar», y el paso 1 de `workflow` debe sortear sus propios proveedores fijados-pero-no-disponibles vía la tabla de readiness.

## 3. Síntesis

Presente-en-repo ≠ cargado-en-runtime para `v118workflow` (original chino obsoleto, 23/23 ficheros). `workflow` sí diferencia tipos en sus 48 SOPs, pero es uniforme en proceso (S0–S7, fijación de estilo, storyboard-primero, lectura §6-gateada) — y esa uniformidad, más las rutas Remotion/ElevenLabs huérfanas (§6) y TrumanMap invisible instruccionalmente, es donde se pierde calidad creativa. La distinción material-de-entrada vs. tipo-de-producción existe en el routing, pero no cambia el proceso aguas abajo.

El detalle de la producción real que evidencia estos hallazgos está en `CREATIVE-REM-1_AT2026lck_Visual_Review.md`; la evaluación de conocimiento externo aplicable, en `CREATIVE-1_External_Skills_Evaluation.md`.
