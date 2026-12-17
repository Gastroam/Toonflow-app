# CREATIVE-1.1 — Evaluación de skills externas candidatas

> Evaluación de solo lectura (clonado superficial en `/tmp`, sin instalar ni ejecutar nada de los repos). Criterio rector: el conocimiento externo es saber creativo/técnico, **nunca autoridad** sobre gasto, host, red o instalaciones. Ninguna skill se incorpora en esta puerta.

## 1. `AustinZ21/cinematic-skills`

| Campo | Valor |
|---|---|
| URL / HEAD | `github.com/AustinZ21/cinematic-skills` · `main` @ `0e5b3fe575740cd022d9ffdec7b7568684c885a5` (2026-11-13) |
| Licencia | **MIT** (raíz y frontmatter por skill); `NOTICE.md` con atribuciones (estructura de Adrian Punk reescrita sin reproducir texto; elementos de Mr Tactical y aicreataro generalizados) y aviso: los scripts «llaman, no incluyen» HyperFrames/GSAP/Depth Anything V2/Swin2SR/Transformers/OpenCV/FFmpeg/Blender — **Depth Anything V2 Large es no comercial** |
| Veredicto licencia | MIT limpio para texto/código propios; verbatim permitido conservando `LICENSE`/`NOTICE.md`. Las dependencias externas no vienen incluidas: su licencia no contamina, pero tampoco se hereda al usarlas |

### 1.1 `shot-director` — candidata prioritaria transversal ✅ incorporar como conocimiento

100 % markdown (9 ficheros), **sin scripts ni dependencias**, sin instrucción alguna de gasto/host/instalación. Workflow de 6 pasos (brief+relojes → estructura → shot list → movimientos → instrucciones → revisión) con tabla de shot list (`# | In (tc) | Beat/propósito | Tamaño·ángulo·lente | Acción | Movimiento | Start→end | Holds | Cue de sonido/corte | Duración`) y regla de ≤2 movimientos principales por plano corto.

Conocimiento extraído (verificado):

- **Los 22 movimientos** (`references/moves.md`): 6 fijos (static, pan, whip pan, tilt, zoom, rack focus), 6 de cámara en viaje (push in, pull out, truck lateral, pedestal, tracking, orbit), 10 avanzados (handheld, gimbal follow, crane/jib, drone/aerial, POV, FPV, barrel roll, dolly zoom/Vértigo, long take, combinado).
- **9 pares confusos distinguidos**: pan vs truck (girar vs deslizar — el truck genera parallax), tilt vs pedestal, zoom vs dolly (test: ¿se deslizan los bordes cercanos?), handheld vs gimbal (misma ruta, distinta textura), crane vs pedestal, POV vs FPV, barrel roll vs Dutch angle, dolly zoom vs zoom, long take vs slow motion. Capas separadas: estabilización, ruta, POV, estructura temporal.
- **Composición y blocking** (`foundations.md`): 3 preguntas previas, blocking explícito (sujeto/cámara derivan si solo se describe la cámara), 6 capas del plano, orden de escritura; vocabulario llano de tamaños/alturas/ángulos.
- **Focal y foco**: lente ancha vs larga, profundidad de campo, rack focus; zoom ≠ dolly como criterio central.
- **Espacio** (`time-and-space.md`): escala necesita regla conocida, geografía antes de la acción, regla 180°, staging en 3 capas de profundidad, espacio vertical.
- **Tiempo y ritmo**: tres relojes (historia, pantalla, ritmo — beat = 60/BPM), líneas temporales convergentes, «sostener más de lo cómodo», acortar hacia el clímax, momento quieto antes del pico, cortes sobre el beat; movimientos omitidos por otros diccionarios (vehicle/body mount, insert, shot–reverse shot) y referencias de directores.
- **Continuidad y revisión** (`review.md`): fallos por plano (demasiados movimientos, mezclar movimiento+zoom, todo siempre en movimiento…) y de secuencia (dirección volteada, sin geografía/escala, ritmo plano, corte fuera de beat, primer frame inútil como portada), con notas en el mismo lenguaje de la shot list.
- **Vertical 9:16**: privilegia tilt/pedestal/crane/profundidad sobre truck/pan; frame 0 = póster.
- **Puente a renderer de profundidad** (`depth-renderer.md`): mapa movimiento→parámetros (`lz/pz/px/py/roll`, dolly zoom «gratis» subiendo `pz` con `lz` fijo) con límites honestos (pan/orbit grandes agotan la imagen).

**No restringir a Remotion**: es dirección independiente del motor; sus recomendaciones se traducen a TrumanMap (posiciones/trayectorias/cámaras), Google Flow (referencias, blocking, prompts de dirección con parámetros admitidos) o Remotion (transformaciones deterministas, sistemas de coordenadas, cámaras simuladas, capas/perspectiva/parallax) según el plano. Recomendación: **incorporar como referencia de conocimiento** (conservando `LICENSE`/`NOTICE.md` MIT y crédito a Adrian Punk), adaptando su marco «prompt para generador IA» a salidas de clip/shot list de ToonFlow. Nunca como autoridad de ejecución.

### 1.2 `still-to-film` — referencia técnica: adapt-transform selectivo, rechazar como runtime ⚠️

Pipeline (stills por beat → plates con upscale 4× + mapa de profundidad → animatic sobre beat grid → look test → producción → finish ffmpeg → QA) y técnicas valiosas: retro-proyección WebGL2 por píxel con parámetros de cámara segura (`cam(u)`: `vx, vy, lz, pz, px, py, roll`; rangos `px/py` ±0.05, `pz` 0–0.5), motion blur por submuestreo, «algo vivo en cada frame» (agua/sway/energía enmascarados, sprites con parallax, starfield procedural), decisiones depth-vs-CG y `pz: 0` para planos finos, finishing con matching por plano e igualación global + QA (contact sheet, flash scan, frame 0 = cover).

**Incompatible como skill ejecutable**: Requirements con `pip install …`, torch+transformers con **descarga de modelos de HuggingFace en runtime** (`prep_plate.py`), UV/Blender, `npx hyperframes@0.9.34` en plantilla y GSAP desde CDN. Su propio `AGENTS.md` dice «no instalar salvo petición del usuario», pero el flujo normaliza ejecutar scripts.

**Reproducible con React/SVG/CSS/Canvas/Remotion**: el concepto y rangos de `cam(u)` (matemática pura), el diseño del renderer de profundidad como primitiva propia alimentada por `useCurrentFrame()` con motion blur por subframes, efectos dentro del plano como shaders/canvas propios, máscaras procedurales/pintadas (no la generación automática por CV), y las heurísticas de pipeline/QA como conocimiento. **No reproducible** sin dependencias fuera de alcance: estimación de profundidad + super-resolución automáticas (solo si el depth map viene como activo del workspace), ruta Blender/`footage-as-light`, render HyperFrames.

Recomendación: **adapt-transform** (extraer parámetros de cámara, reglas de decisión, pipeline y QA; reescribir el renderer como primitiva propia si se adopta parallax) y **rechazar el runtime** (scripts de preparación, plantilla HyperFrames/CDN, ejemplo Blender, y su `ROADMAP.md` como compromiso).

## 2. `remotion-dev/skills` (upstream oficial)

| Campo | Valor |
|---|---|
| URL / HEAD | `github.com/remotion-dev/skills` (espejo de `packages/skills` del monorepo) · `main` @ `5aa7ec5dea3e3f8dcb97345393b05a4f43648e1a` (2026-12-14) |
| Versión | `4.0.550` (la misma que fijamos por proyecto) |
| Licencia de los textos | **Ninguna declarada**: sin `LICENSE`, sin campo en frontmatter/`package.json`, GitHub `license: null`. La skill de licencia describe la licencia comercial **del producto**, no concede derechos sobre estos textos |

Veredicto: remitente de REM-2a **sigue vigente** — no se ha curado. Nada verbatim; todo conocimiento aprovechable entra **reescrito con redacción propia** en nuestras referencias (los hechos de API no son contenido protegido; texto y snippets literales sí se tratan como reservados).

### 2.1 Qué complementa a nuestras 4 referencias actuales

Nuestras referencias (`workflow/references/remotion/`, originales, acopladas a Clip Node/manager NEX-1, props serializables y TimingDocument) van por delante en SVG semántico con honestidad de escalas, cámara simulada 2D y karaoke ligado a evidencia — sin equivalente upstream. Gaps reales donde upstream 4.0.550 aporta y local se queda atrás:

1. **Animación editable en Studio**: `Easing.bezier()/spring()` con `output: 'perceptual-scale'`, `interpolate()` inline en `style`, `scale/translate/rotate` como propiedades CSS separadas. Local usa `Easing.inOut(cubic)` genérico y `spring({config})` clásico.
2. **Media actual**: `<Video>`/`<Audio>` de `@remotion/media`, `<CanvasImage>`, `<AnimatedImage>` frente a nuestro `<OffthreadVideo>`/`<Img>` citado.
3. **Transiciones y secuenciación fina**: `TransitionSeries`, timing-props (`trimBefore`, `playbackRate`, `loop`), sequencing.
4. **Efectos y color**: catálogo `@remotion/effects`, LUTs, motion blur con `shutterAngle`, light leaks, matting, cropping.
5. **Registro y metadatos**: compositions source-editable, `calculate-metadata`, parámetros Zod, connected compositions.
6. **Fuentes y texto medido**: carga de fuentes, `measuring-text`, highlights, RTL.
7. **Audio avanzado**: trim/pitch/loop, visualización, SFX, detección de silencios, `ffmpeg` por frame.
8. **Captions con API concreta**: tipo `Caption` en ms y `parseSrt()` — complementan (no sustituyen) nuestro TimingDocument en segundos.

### 2.2 Riesgos (skills ejecutables pensadas para actuar)

- `remotion-create`: `npx create-video@latest` + `npm i` automáticos.
- `remotion-elements`, captions-display, interactividad: `npx remotion elements use/add`, `npx remotion add <pkg>` — copian/instalan código externo en el proyecto.
- `remotion-render`/`remotion-studio`: CLI directo `npx remotion render/studio` — contradice nuestra política (manager NEX-1, nunca CLI por libre).
- `remotion-license`: **compra real** (checkout Stripe por MCP, invitaciones) — autoridad de gasto; rechazable como instrucción de agente (el dato factual «gratis ≤3 personas» sirve solo para decisión humana).
- `remotion-docs`: POST a Algolia con API key embebida — red externa por diseño (rescatable solo el truco de docs con sufijo `.md`).
- `remotion-upgrade`, router `remotion-best-practices`: auto-actualización e instalación; importar el router invertiría nuestra política de no cargar skills externas de Remotion en runtime.
- `remotion-maps`/`remotion-saas`/`remotion-multimedia`: fuera de alcance (keys/servicios, Lambda) — YAGNI salvo necesidad futura.

### 2.3 Recomendación

| Skill upstream | Decisión |
|---|---|
| `remotion-markup` | **Adapt-transform**: reescribir patrones en nuestras referencias (animación editable, media actual, TransitionSeries, efectos, fuentes/medición, audio/ffmpeg) |
| `remotion-captions` | **Adapt-transform parcial**: campos `Caption`/`parseSrt` como conceptos; rechazar whisper con descarga de modelo y Element por `elements use` |
| `remotion-interactivity` | **Adapt-transform de principios** (valores editables inline, schema por tipos) alineado a nuestro contrato de props; no adoptar su runtime |
| `remotion-render`, `remotion-studio`, `remotion-create`, `remotion-elements`, `remotion-upgrade`, `remotion-docs`, `remotion-license` | **Rechazar como instrucción** (auto-install, CLI directo, red externa, gasto); rescatar solo hechos puntuales vía manager cuando aplique |
| `remotion-maps`, `remotion-saas`, `remotion-multimedia`, `remotion-best-practices` (como import) | **Rechazar por ahora** / usar solo como checklist de gaps |

## 3. Resumen ejecutivo

- **`shot-director` (MIT, cero dependencias)**: el hallazgo claro de esta evaluación — 22 movimientos verificados, pares confusos, relojes/ritmo/geografía/escala y revisión por shot list, inexistentes hoy en nuestro repo. Incorporar como conocimiento de dirección transversal (no atado a Remotion), con atribuciones MIT conservadas.
- **`still-to-film` (MIT)**: adapt-transform selectivo (cámara virtual sobre still+depth, pipeline animatic→look-test→finish, QA); rechazar su runtime (HyperFrames/CDN, PyTorch + descarga HF, Blender).
- **Remotion upstream 4.0.550**: sigue **sin licencia** para sus textos. Valor como checklist de gaps frente a nuestras referencias; sus skills ejecutables contradicen las tres restricciones duras (gasto, host, auto-install). Nada verbatim: se reescribe.
- Las tres fuentes quedan como **conocimiento**, nunca como autoridad de ejecución: ninguna puede autorizar gasto, acceso al host, red, instalaciones ni cambios de seguridad.

---

## 4. Ampliación CREATIVE-1 (segunda tanda evaluada)

### 4.1 `kmilo93sd/agent-video-editor` — skill `editing-videos`

| Campo | Valor |
|---|---|
| URL / HEAD evaluado | `github.com/kmilo93sd/agent-video-editor` · `main` @ `8e32c0aff64c445ef1e2b87bc04408a34d68c973` |
| Licencia | **MIT** (código y textos); biblioteca de audio y gráficos declarada **CC0 1.0** con evidencia por fichero (`library/LICENSES.md`, revisión 2026-10-04: Kenney, OpenGameArt, generados dedicados) |
| Qué contiene | Skill `editing-videos` (182 líneas) + 8 referencias (pacing/cortes, hook/retención, gráficos/texto, audio/SFX, color, licencias, herramientas, miniatura/título) + biblioteca CC0 (113 SFX WAV medidos a −22 LUFS, 15 músicas MP3) + 26 gráficos CC0 para HyperFrames + catálogo de memes sin media (59) + recipes por tipo de vídeo y plantilla de tutorial narrado (Playwright/ElevenLabs/HyperFrames) |

Conocimiento extraído y destino en ToonFlow:

- **Dirección editorial** (cortes con motivo, J/L cuts, B-roll con función, transiciones justificadas; ritmo variable con cifras etiquetadas por tipo de fuente; tipografía con tiempos de lectura y zonas seguras; niveles de audio con targets por destino y fórmula de ganancia desde niveles medidos; orden de color exposición→WB→matching→look; entrega separando exportación local de publicación) → incorporado reescrito en `workflow/references/methods/editorialDirection.md`, adaptado a géneros/formatos propios y sin imponer recetas de redes a todas las producciones. No se importa la skill como ejecutable ni su plantilla de tutorial (HyperFrames/Playwright quedan fuera).
- **Biblioteca** → inventario propuesto en `docs/CREATIVE-1_Asset_Library_Inventory.md` (~25 SFX iniciales; músicas solo catalogadas; gráficos como patrones a reimplementar). Ningún fichero copiado aún; nada de su runtime (HyperFrames) como requisito.
- **Memes**: solo referencia; prohibido incorporar media de terceros desde el catálogo.

### 4.2 `lostsock1/opencode-filmmaker`

| Campo | Valor |
|---|---|
| URL / HEAD evaluado | `github.com/lostsock1/opencode-filmmaker` · `main` @ `4b4a67c434976e0f34f254fd8a939269e0b2168e` |
| Licencia | **Ninguna declarada** (sin `LICENSE`; el README no otorga derechos). Solo se han estudiado conceptos; **no se ha copiado ningún fichero, prompt ni script** |
| Qué contiene | Suite de agentes OpenCode (researcher, creative-director, script-director, storyboard-artist, visual-designer, prompt-architect, remotion/manim engineers, assembly-editor) + skills (filmmaker, remotion-best-practices, storyboard-creation, video-color-grading, motion-designer…) + scripts de shell/Python (incl. PPQ, Manim) |

Conceptos estudiados y destino (reescritos en términos propios):

- **Tabla de escenas canónica** con justificación obligatoria de motor por escena («rendererRationale»: una línea de por qué este motor gana aquí), dependencias entre escenas (`dependsOn`), transición de ensamblado declarada y **escena ancla** (la que valida continuidad y se produce primero). Destino: contrato narrativo por escena (`scriptMaster/references/sceneContract.md`) traducido a nuestras rutas R1–R5, sin su formato JSON paralelo ni sus tres renderers PPQ/Remotion/Manim.
- **Rutas creativas** (segura/audaz/experimental con hook, metáfora, promesa emocional, primer fotograma y riesgo; motivos recurrentes; lista de clichés a evitar) → incorporadas como herramienta opcional de concepto en `scriptMaster` (sin obligar tres opciones por decisión).
- **Rechazado expresamente**: proveedores PPQ y su orquestación de gasto (sin PPQ en ToonFlow), Manim como requisito, scripts de ensamblado/bootstrap/preflight, configuración de permisos de OpenCode de los agentes, y cualquier importación de sus prompts o textos (sin licencia que lo ampare).

### 4.3 `calesthio/generative-media-skills` — `sound-design-foley` + `audio-mixing-mastering`

| Campo | Valor |
|---|---|
| URL / HEAD | `github.com/calesthio/generative-media-skills` · `main` @ `8c85352d5d75d4dcbe58480bd138e37b9742bab1` |
| Licencia | **MIT** |
| Contenido | Familia `production/audio-craft/`: sound-design-foley (366 líneas), audio-mixing-mastering (con script Python de medición loudnorm), dialogue-editing-adr, music-supervision-scoring, captions-media-accessibility, localization-dubbing-production, video-to-audio-foley |

Conocimiento adoptado (reescrito, con atribución): spotting pass por familias y trabajo emocional por evento, diseño de efectos por capas (transitorio/cuerpo/cola/sub/detalle), perspectiva por material/distancia, jerarquía de impactos con restricción deliberada, anticipación de transiciones, cadena de limpieza de diálogo, contrato de audio previo a la mezcla y tabla de objetivos loudness por destino con tipos de fuente. **No importado**: su script de medición Python (se usa el `loudnorm` de FFmpeg ya disponible en el host, medido sobre el archivo codificado), ni sus skills de generación/PPQ/localización.

### 4.4 `langchain-ai/design-agent` — skill `sound`

| Campo | Valor |
|---|---|
| URL / HEAD | `github.com/langchain-ai/design-agent` · `main` @ `b9661f5bd5fc688dcd9bed37aca62002877d4e0f` |
| Licencia | **Apache-2.0** |
| Contenido | Skill `sound` (72 líneas + referencia de voz/plan): síntesis de cues UI sin clave, generación vía herramientas del host, plan de mezcla JSON, vor a −16 LUFS, cama bajo la voz con ducking, cues con ganancia tal que el pico quede ~2 dB bajo la voz, master −14 LUFS/≤−1 dBTP medido con códigos de salida honestos |

Adoptado (conceptos): la voz manda y se nivela primero; la densidad sigue a la imagen (silencio donde la imagen reposa); familia consistente de micro-sonidos UI; «medido, no asumido» con fallo visible. **No importado**: sus scripts (`score.mjs`, `master.mjs`, síntesis de cues), su modelo de herramientas host ni su pipeline HyperFrames.

### 4.5 `Leonxlnx/earshot` — skill `real-sound`

| Campo | Valor |
|---|---|
| URL / HEAD | `github.com/Leonxlnx/earshot` · `main` @ `7a7f7c5c70d4a763a1eca4b3666af7c77e313f97` |
| Licencia | **MIT** |
| Contenido | Skill `real-sound` (199 líneas + 5 referencias + plantillas): soundtrack solo con grabaciones reales licenciadas, supervisor que «no puede oír» la película y mide en su lugar, sourcing por categoría con auditoría de licencia por fichero, edición musical a compases con confianza de downbeat declarada, QA medido (clics, edges, masking, harshness, sync, loudness) y crítica en cinco lentes |

Adoptado (conceptos): grabaciones reales primero y generación al final en la jerarquía de fuentes; auditoría de licencia por activo antes de entrar; lista de cues derivada de frames reales de la imagen (contactos, picos, impactos de texto) en vez de segundos inventados; edición musical por compases solo con confianza verificada; QA medido con trazabilidad regla→muestra; y la postura honesta «construyo la banda de una película que no puedo oír: mido, y declaro lo que no pude escuchar». **No importado**: el paquete Python `earshot`, sus scripts de sourcing/descarga (Freesound/Mixkit), su mixer determinista ni sus agentes críticos como runtime.
