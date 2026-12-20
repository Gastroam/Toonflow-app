---
name: animeOpenToonz
description: "Producción de planos 2D anime tradicionales en OpenToonz dentro de ToonFlow: pipeline real de anime japonés — fondo matte, character sheet como material, poses importadas, ink→paint→sombra→brillo, animación limitada on 1s/2s/3s con moving holds, cámara multiplano — vía opentoonz-mcp y el nodo opentoonzNode, con gate pre-render bloqueante anti-Flash. Úsala cuando el plano se anima a mano en OpenToonz en vez de generarse con modelos de video; la coordinación sigue en workflow y este skill aporta la mecánica del motor, el proceso de dibujo y el contrato de calidad."
license: "Conocimiento propio de ToonFlow sobre la mecánica de OpenToonz y el puente opentoonz-mcp (konkomaji/opentoonz-mcp, MIT); sin texto de terceros reproducido en sustancia."
---

# Skill: animeOpenToonz — Producción de Planos Anime en OpenToonz MCP

## 1. Propósito y Contrato de Calidad
Tu objetivo es ensamblar, animar, iluminar y renderizar planos con estética de **anime japonés** usando `opentoonz-mcp 1.2.0`. El resultado debe verse como un plano compuesto de anime (fondo pictórico integrado + personaje expresivo con cel shading + movimiento con intención + cámara viva), **nunca** como una animación Flash de figuras geométricas planas deslizándose sobre un fondo.

### Realidad técnica del motor (`opentoonz-mcp 1.2.0`)
Trabaja estrictamente con lo que el servidor soporta:
- **Niveles disponibles:**
  - `raster`: secuencias PNG estándar con canal alfa (`import_image`). **Formato principal para fondos (`BG`) y para poses de personajes generadas externamente con cel shading ya pintado.**
  - `traced`: PNG vectorizado por OpenToonz en tiempo de compilación (`add_layer(mode="traced")`, métodos `outline` para regiones de color o `centerline` para líneas de tinta, con `maxColors`, `accuracy`, `despeckling`, `threshold`). Útil cuando necesitas limpiar o adaptar a vector `.pli` un dibujo de línea o color plano.
  - `vector`: formas editables (`.pli` al compilar) vía `import_svg` o `draw`.
- **Qué NO existe en este MCP:** No hay niveles Toonz Raster `.tlv`, ni paletas indexadas `.tpl`, ni `Palette Filter`, ni nodo `Cast Shadow`. Por tanto, el cel shading del personaje **debe venir pintado en las imágenes de pose importadas** (o trazado en `outline`/SVG) y la integración de luz/atmósfera se ejecuta con capas `SHADOW_*`/`FX_*` + `apply_look`.
- **Presentación del nodo (`CANVAS-UX-2`):** `opentoonzNode` reutiliza `mediaNodePreview`, el `videoPlayer` compartido, `captureFrame` y la barra superior (`Renderizar` y cancelación vía `processingState.cancel`), sin formulario técnico inferior. La configuración técnica se lee y actualiza mediante `getOpenToonzConfig` y `setOpenToonzConfig`.

---

## 2. Reglas Duras (Anti-Flash) — Alineadas con el Gate Pre-Render
`opentoonz_render` ejecuta un gate estructural infranqueable antes de invocar `tcomposer`. Cualquier violación devuelve `RENDER_BLOCKED`.

1. **`NO_PRIMITIVE_CHARACTERS`:**
   - **Prohibido** dibujar personajes o props narrativos principales con `draw` (círculos, elipses, rectángulos, polígonos).
   - **Prohibido** dejar un personaje de `build_character` como capa final de render. `build_character` genera cutouts paramétricos genéricos y NO respeta el character sheet; úsalo **solo como blocking temporal de escala/posición** y elimínalo u ocúltalo antes de renderizar (o usa `anatomy_reference` solo para consultar proporciones y `px_per_m`).
   - **Fuente legítima obligatoria:** `import_image` (raster PNG con alfa limpio o `traced`) o `import_svg` provenientes del character sheet y poses clave generadas para el plano.
   - Esta regla aplica a `characterLayers` y a toda capa que no sea `BG*`, `SHADOW*` o `FX*` (no escondas primitivas en capas como `MG`).
2. **`DEAD_HOLD`:**
   - Ninguna capa de personaje puede mantener el mismo dibujo más de **48 frames consecutivos** sin vida.
   - `set_keyframe` (mover/escalar una imagen fija) **NO exime** de `DEAD_HOLD`.
   - Solo eximen: cambio real de dibujo en Xsheet (`set_exposure`), `blink`, `lip_sync`, o `camera_move`. Incluso con `camera_move`, existe un **tope duro de 120 frames** sin cambio de dibujo, `blink` o `lip_sync`.
3. **`CARDBOARD_SLIDING`:**
   - **Prohibido** trasladar una capa de personaje con `set_keyframe` más de **30 px** (`|Δx|` o `|Δy| > 30`) mientras tenga un solo dibujo. Para desplazamiento en espacio debes usar una secuencia de poses importadas (mínimo ciclo de paso/poses clave expuestas en Xsheet).
4. **`CADENCE_MISMATCH`:**
   - El parámetro `cadence` (`ones` | `twos` | `threes`) es **obligatorio** en `opentoonz_render` y debe coincidir con la configuración del nodo.
   - Topes máximos de hold sin movimiento secundario: `ones` = **24 frames**, `twos` = **48 frames**, `threes` = **72 frames**. Si `cadence="ones"`, la capa de personaje debe contener ≥2 dibujos distintos salvo hold justificado.
5. **`MISSING_BASE_LAYERS`:**
   - Toda escena renderizable requiere como mínimo:
     1. Capa `BG*` con imagen importada/raster.
     2. Capa de personaje (`CHAR*`) con fuente legítima (`import_image` o `import_svg`).
     3. Integración de luz/sombra verificable: `apply_look` ejecutado en el journal **y/o** capa explícita `SHADOW*` / `FX_*`. (`paint` por sí solo no satisface este requisito).

---

## 3. Pipeline Paso a Paso de Construcción de Escena

### Paso 1 — Contrato Visual y Lectura del BG
Antes de crear capas de personaje:
1. Consulta `style_guide` si necesitas validar encuadre, timing o convenciones de plano.
2. Importa el fondo en `BG` (`mode="raster"`) con `import_image`.
3. Analiza el `BG` como director de fotografía:
   - **Dirección de luz principal:** calcula el ángulo aproximado en grados (referencia `apply_look`: `90` = desde arriba, `135` = superior-izquierda, `45` = superior-derecha).
   - **Temperatura ambiental:** identifica el tinte dominante de las sombras del entorno (ej. verde-azulado en interiores con azulejo, azul frío nocturno, ámbar de atardecer). Nunca uses negro puro `#000000` para sombras.
   - **Escala y línea de suelo:** usa `anatomy_reference` (`height_px`, `px_per_m`) y referencias arquitectónicas reales del BG (puertas, lavabos, mesas, azulejos) para fijar la altura del personaje y su `ground_y`.
   - **Planos de oclusión:** si el personaje pasa *detrás* de un objeto del fondo (lavabo, marco, barra), separa o importa ese elemento en una capa `FG_*` / `BG_OVERLAY` por encima de `CHAR_*`.

### Paso 2 — Estructura de Capas (Orden Z de fondo a frente)
Organiza el Xsheet con nombres limpios y predecibles:
1. `BG` (raster) — Fondo pictórico principal.
2. `BG_MID` (opcional, raster) — Elementos medios para paralaje.
3. `SHADOW_GROUND` (vector/raster) — Sombra de contacto en suelo/pared bajo los pies o puntos de apoyo del personaje.
4. `CHAR_<NOMBRE>` (raster o `traced` o SVG importado) — Personaje principal. Nunca primitivas `draw`.
5. `FG_<ELEMENTO>` (opcional, raster) — Primer plano para profundidad y oclusión real.
6. `FX_LIGHT` / `FX_ATMOS` (opcional, vector/raster) — Haces de luz, partículas, viñeta sutil o atmósfera que pase *por delante* del personaje.

### Paso 3 — Personaje: Del Character Sheet a Poses Importadas
El character sheet es **material de producción**, nunca una referencia para redibujar a mano con formas básicas.
- **Imágenes ya sombreadas (flujo principal):** importa las poses generadas del personaje (`import_image` en capa `raster` con fondo transparente limpio) como dibujos numerados del mismo nivel (`frame 1, 2, 3...`). Si una pose llega sin alfa limpio, matte previo con el modelo local ORMBG (`workflow/references/methods/formatRules/assets.md` §9); nunca importes el fondo quemado dentro del personaje.
- **Trazado opcional (`mode="traced"`):** usa `outline` solo si necesitas convertir una pose limpia a vector `.pli` conservando regiones de color, o `centerline` + `ink_layer` + `paint` cuando trabajes lineart limpio que requiera limpieza/coloreado controlado.
- **Anclaje y jerarquía (`Stage Schematic`):**
  - Crea un peg con `add_peg` y vincula `CHAR_<NOMBRE>` y `SHADOW_GROUND` con `set_parent` cuando ambos deban moverse juntos.
  - Fija el pivote en la base de los pies con `set_pivot` (`bottom`) para que cualquier ajuste de escala, respiración o inclinación mantenga los pies pegados al suelo sin flotar.

### Paso 4 — Animación Limitada Estilo Anime (Xsheet y Timing)
El anime logra fluidez y peso mediante **poses fuertes + ritmo irregular**, no moviendo un recorte rígido.
- **Cadencia por intención narrativa:**
  - `ones` (24 fps): solo impactos rápidos, sacudidas, *smear frames* o gestos muy veloces.
  - `twos` (12 fps): estándar para caminatas, giros de cabeza, cambios de expresión y acciones físicas.
  - `threes` (8 fps): gestos lentos, calma tensa, respiración, diálogo contenido.
- **Secuencia Pose-to-Pose:**
  - Importa al menos 3 dibujos clave por acción significativa (*anticipación → acción/extremo → asentamiento*) y exponlos en el Xsheet con `set_exposure` respetando la `cadence` del nodo.
  - Para desplazamientos (`>30 px`), usa una secuencia real de poses de caminata (*contact → down → passing → up*) sincronizada con la traslación en X/Y; no deslices un único dibujo.
- **Moving Holds (planos contemplativos o de diálogo):**
  - Combina un hold controlado con `blink` (parpadeo natural cada 72–110 frames), `lip_sync` cuando haya voz, o un segundo dibujo de micro-pose (respiración, movimiento de cabello/ropa, cambio de mirada).
  - Si el plano dura >48 frames y es atmosférico, acompaña con `camera_move` lento **más** al menos un `blink` o cambio de dibujo antes del frame 120.

### Paso 5 — Cámara, Profundidad y Curvas (Stage Schematic + Function Editor)
Evita la cámara estática frontal tipo escenario teatral:
- **Profundidad y Paralaje:**
  - Usa `camera_move` con ratios de paralaje por capa para simular multiplano real (ej. cielo `0.05`–`0.2`, `BG` `0.6`–`1.0`, `CHAR_*` `1.0`, `FG_*` `1.4`–`1.8`).
  - Usa `set_keyframe` sobre `camera` o `pegs` con parámetro `z` para empujes de profundidad y curvas reales del Function Editor:
    - `ease`: entradas y salidas naturales de cámara o gestos (regla general).
    - `exp`: *truck-in* / *truck-out* dramáticos para velocidad visual constante.
    - `linear`: solo desplazamientos mecánicos continuos (trenes, cintas, paneos largos constantes).
    - `constant`: cortes en seco de posición sin interpolación.
- **Lenguaje de cámara anime:**
  - *Tensión / Establecimiento:* slow drift (paneo o zoom suave de 2–5% durante todo el plano).
  - *Inquietud / Terror psicológico:* ligero *Dutch angle* (rotación de cámara 4°–10°), aire asimétrico hacia el espacio vacío amenazante, o *shake/trauma* contenido en impactos.
  - Respeta siempre los límites físicos del motor en `camera_move`: evita *whip pans* involuntarios (`>32 px/f`) y *strobing* en fondos detallados (`>10 px/f`).

### Paso 6 — Integración de Luz, Sombra y Look (`FX Schematic`)
Un personaje sin contacto ni atmósfera parece pegado encima del BG.
1. **Sombra de contacto (`SHADOW_GROUND`):**
   - Crea una sombra suave y baja en el punto de apoyo de los pies (opacidad moderada, teñida con el color oscuro ambiental del BG, nunca negro puro). Debe respetar el ángulo de luz del fondo.
2. **Selección de Look real (`list_looks` → `apply_look`):**
   Usa únicamente los **7 looks verificados** del servidor según la intención del plano:
   - `anime_satsuei` (`bloom → hsvScaleFx`): estándar anime cinematográfico; suaviza bordes duros e integra brillos con el fondo. **Opción por defecto para anime moderno/terror atmosférico.**
   - `ghibli` (`iwa_BloomFx → hsvScaleFx → noiseFx`): acabado anime clásico con halo óptico cálido y grano fino de papel/película. **Ideal para folclore, melancolía y fondos pictóricos.**
   - `klaus` (`hsvScaleFx → noiseFx` + por capa `bodyHighLightFx ×2`: sombra de volumen multiply + rim light add): **único look con iluminación direccional por capa.** Úsalo sobre `CHAR_*` pasando `light_angle` alineado con la fuente de luz real del BG cuando el personaje necesite volumen y *rim light* adicionales.
   - `painterly` (`inohsvNoiseFx → noiseFx`): textura pictórica orgánica para recuerdos, sueños o leyendas antiguas.
   - `cartoon_saloon` (`hsvScaleFx` atenuado + `noiseFx`): acabado ilustrado suave.
   - `comic` / `spider_verse` (`posterizeFx`, `saltpepperNoiseFx`, `iwa_BarrelDistortFx`): solo para planos estilizados, glitch psicológico o distorsión cromática puntual; **no usar como estándar anime.**
   - Ajusta `strength` con mesura (valores moderados `0.35`–`0.7` suelen integrar mejor que saturar al `1.0`).

---

## 4. Validación Obligatoria Antes de Renderizar
Antes de llamar a `opentoonz_render`:
1. Ejecuta `opentoonz_validate_scene` y revisa `details`: corrige cualquier advertencia o violación anticipada del gate.
2. Verifica este checklist rápido:
   - [ ] `BG` es imagen raster importada con escala coherente.
   - [ ] Todas las capas de personaje vienen de `import_image` o `import_svg` (cero primitivas `draw`, cero `build_character` residual).
   - [ ] Existe `SHADOW_GROUND` (u otra capa `SHADOW*`/`FX_*`) y `apply_look` aplicado con uno de los 7 looks reales.
   - [ ] No hay holds muertos `>48` frames ni deslizamientos `>30 px` con un solo dibujo.
   - [ ] `opentoonz_render` se invoca pasando explícitamente `cadence` (`ones` | `twos` | `threes`) y `characterLayers` si hay múltiples capas de personaje.
3. Si `opentoonz_render` devuelve `RENDER_BLOCKED`, lee cada objeto de `violations` (`code`, `layer`, `detail`, `remedy`), corrige la causa raíz en la escena (nunca intentes engañar el umbral con drifts pequeños o renombrando capas) y vuelve a validar antes de reintentar el render.

---

## 5. Disciplina por Planos y Pasadas (Blocking → Tie-down)
Referencia de proceso: el breakdown de jartcore en OpenToonz (un mismo plano construido en 5 pasadas). Nunca construyas el plano definitivo de una sola pasada: primero se fijan ritmo, escala y cámara; el detalle se reemplaza después, columna por columna, sin retocar el timing.

**Z-stack obligatorio por plano:** `BG` (clean-plate raster) → `MG_INTERACT` (puertas, pestillos, papeles y props que se mueven; nunca pegados al BG) → `CHAR_*` (principal en su columna) → `ENTITY_FX` (presencias o efectos con timing propio, ej. Hanako; se ajusta sin tocar `CHAR_*`) → `FG_*` (marco en primer plano). `SHADOW_GROUND` comparte peg con su `CHAR_*`.

**Etapa A — Blocking (validar antes de limpiar):** el timeline se construye UNA vez: `BG`+`FG_*` reales, blocking volumétrico de `CHAR_*` (`build_character`/`anatomy_reference` o silueta importada; nunca `draw` como arte), bloques de `MG_INTERACT`, `camera_move` y exposiciones on 1s/2s/3s. Valida SOLO con `opentoonz_preview_frame` en 2–3 keys (inicio/acción/final): escala, contacto con el suelo, encuadre y ritmo. Un blocking con primitivas NO pasa `opentoonz_render` (lo bloquea `NO_PRIMITIVE_CHARACTERS`): no intentes renderizarlo.

**Etapa B — Tie-down, color y render:** con el blocking validado, reemplaza `CHAR_*` y `MG_INTERACT` por poses importadas (`import_image`/`import_svg`; `MG_INTERACT` tampoco está exento del gate) conservando intactas cámara y exposiciones —no re-hagas el timing—. Solo entonces: `opentoonz_validate_scene`, `opentoonz_apply_look` y `opentoonz_render` adoptado.

---

## 6. Construcción de Movimiento: el shotSheet obligatorio

Las reglas de §2 detectan síntomas; **no enseñan a construir movimiento**. Antes de ensamblar cualquier plano con personaje en movimiento, emite el **shotSheet** (hoja de exposición: beats, familias de poses con mínimos por tipo, chart de spacing, arcos/peso/acción secundaria, cámara y look) y ensambla estrictamente desde él. Manual completo y plantilla contractual: `references/motionConstruction.md` (léela con skillOperator antes de construir el plano; el esqueleto determinista por plano lo exporta TrumanMap, ítem 动作单). El gate verifica además la hoja (`SHEET_MISMATCH`: cadencia, `minDrawings` por capa y secundaria exigida), pasando su texto íntegro como `shotSheet` a `opentoonz_validate_scene` y `opentoonz_render`. Sin shotSheet no hay ensamblaje; si falta una familia mínima, vuelve al manual, no renderices.
