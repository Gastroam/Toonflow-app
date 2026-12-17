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
