# CREATIVE-REM-1 — Revisión visual de la producción AT2026lck

> Revisión de solo lectura (sin modificar producción, composiciones ni assets; fotogramas de evidencia extraídos a `/tmp/opencode/creative1-at/`). Workspace: `~/Videos/vid-galaxias`; proyecto Remotion `remotion/at2026lck`; vídeo `produccion/AT2026lck_crudo.mp4`. Línea especializada de CREATIVE-1: el original se preserva intacto; las variantes del piloto irán en composiciones separadas.

## 1. Estado de la producción (hechos)

- **Vídeo final**: 80,000 s exactos, 2400 frames, 1080×1920 (9:16) a 30 fps, H.264 + AAC mono; tag `Made with Remotion 4.0.550`. La secuencia cruda son 12 clips concatenados con **cortes duros** en 7/13/20/27/34/41/48/55/61/67/73 s (duraciones alternas 7/6 s), confirmado por `AT2026lck_secuencia_cruda.mp4.timing.json`.
- **Narración aprobada**: perfil `narrador-at2026lck` (Gemini TTS, voz Leda, aprobado); WAV PCM 24 kHz mono de **79,56 s**. No se regenera en ninguna variante.
- **Música**: solo existe `music/musicalBible.md`; la cama M01 vive en staging externo (cuenta GF-MUS-4b pendiente de adopción por el propietario) — no es un asset local del workspace.
- **Código**: un único fichero real, `src/clips/At2026lckClips.tsx` (668 líneas) con 12 `Composition` en `Root.tsx`; `ExampleClip.tsx` es scaffold sin usar.
- **`render.mjs` vigente** (`4f9d17c4…`): es posterior al legacy `69107d65…`, que queda preservado como backup con fecha. No se tocó.
- **Assets desaprovechados**: los **12 frames Nano Banana 2.1** (768×1376, 9:16) existen en `assets/<uuid>/` con degradados, glow, filamentos y leader-lines — **ninguno aparece en las composiciones** (cero `<Img>`/`staticFile` en el fuente). Son el activo nº1 desaprovechado: ya generados, ya pagados en cuota.

## 2. Evaluación audiovisual

### Composición y espacio vertical
La geografía declarada («compañera arriba / enana blanca abajo», guion:38) solo se cumple en los clips 3, 11 y 12. La protagonista cambia de sitio y escala entre clips sin puente (compañera recortada enorme en el clip 4; enana a r=335 centrada en el 6; anillo tipo Saturno inexistente en el resto en el 7). Hay un gran vacío central recurrente (tercio medio vacío en clip 1; titular abajo en y≈1420 en el clip 4): el vertical se usa como «aire» entre titular y diagrama, no como recorrido. **[Interpretación]** Es composición de infografía por viñetas: cada clip es un cartel que se enciende, no un plano que continúa al siguiente.

### Cámara: casi siempre falsa
No hay cámara en 11 de 12 clips: no existe `translate/scale` global salvo el pull-out final del clip 12 (`At2026lckClips.tsx:630–642`), que es un **zoom uniforme sin parallax** (estrellas/titular fuera del grupo transformado) y de rango mínimo (×1,22 en 6,8 s). El «crecimiento» del clip 2 interpola el radio del círculo, no mueve ninguna cámara. Los saltos de escala ocurren en el corte, nunca en movimiento; no hay seguimiento del héroe (la parcela) en ningún momento. *Un zoom 2D no es un desplazamiento espacial* — el contrato de dirección (CREATIVE-1.4) lo prohíbe como sustituto cuando se declara movimiento de cámara.

### Profundidad y parallax: ausentes
Cero parallax real: fondo único de degradado CSS (`Bg`, líneas 71–83) y estrellas titilantes en el mismo plano que los sujetos. El polvo del clip 11 deriva ±28 px en bloque, delante del sistema: sugiere una capa, no profundidad.

### Movimiento interno y ritmo
El repertorio completo de movimiento es: un único helper `clampProg` (interpolate lineal con `Easing.out(cubic)`, líneas 25–30) reutilizado para todo; `spring` solo en titulares; `strokeDashoffset` en 3 sitios. Resultado observable: cada clip tiene **un gesto dominante en los primeros ~2–5 s y después imagen casi congelada** con titilación de estrellas. La locución continua (79,6 s) no dispara nada: ningún componente recibe timing de locución; todo son rangos de frames escritos a mano por clip.

### Continuidad
11 cortes duros, sin transiciones ni match-cuts. La «parcela héroe» se reinicia en cada clip (desaparece al llegar en el 3, reaparece en el 4 y el 5); ni las posiciones de estrellas coinciden entre clips adyacentes.

### Tipografía
Jerarquía legible (Impact + Ubuntu), pero: inconsistencia sans/serif ya registrada en el propio guion (línea 71) y visible en fotogramas; rótulos absolutos en pantalla no anclados a las piezas (en el clip 4 «parcela de gas» queda junto al arco, no junto a la parcela que ya se movió); sin subtítulos de locución quemados pese a prometerse desde el timing (línea 58).

### Ilustración y claridad científica
Estilo plano limpio y honesto: halos concéntricos, cifras correctas (×632 interpolado), curva gaussiana doble 2017/2026, marca «ESQUEMA ILUSTRATIVO» — el rigor científico está bien resguardado. La pérdida es visual, no factual: frente a los frames Nano Banana (degradados, glow, filamentos, eyección con volumen), la recreación en código lo perdió casi todo **por decisión documentada** del brief congelado («formas geométricas simples: discos, anillos y capas», AGENTS.md del workspace; Nano Banana «solo placas de fondo, pendientes de autorización», guion:38) — y en la práctica ni las placas se usaron. Errores observables: clip 6 muestra «la base arde primero» desde el frame 0 (div estático sin animación, líneas 398–400); clip 7 deja líneas de eyección colgando del vacío sin conectar con nada.

## 3. Causas raíz: por qué el pipeline completó sin aprovechar Remotion

1. **Arquitectura de clips autoconclusivos** (causa estructural nº1): 12 `Composition` separadas concatenadas con ffmpeg por cortes duros. Una cámara que siga a la parcela *entre* clips es imposible en ese montaje; cada clip nace y muere en su encuadre.
2. **Un gesto y un easing para todo el vídeo**: `clampProg` convierte cada fenómeno en rampas cúbicas de opacity/grosor/radio. Sin partículas, sin morphing, sin capas con inercia — pese a que las referencias del repo (`camaraTipografiaSubtitulos.md:7–9`, `svgDiagramasDatosParticulas.md:8–9,24–27`, `composicionPropsAnimacion.md:9,26`) prescriben cámara con seguimiento del héroe, dibujo progresivo, partículas con semántica y `<Sequence>`. Nada de ello pasó de `GasArc`. **[Inferida]** El scaffold `ExampleClip` (scale+opacity) ancló el techo de ambición.
3. **Decisión de diseño documentada, no fallo de render**: el estilo congelado manda discos/anillos/capas simples y relega Nano Banana a fondos «pendientes de autorización». El resultado es fiel al brief; el brief era plano.
4. **Revisión por stills**: la QA registrada («correctos en contenido», guion:71) es de un fotograma por clip. Un still no revela ausencia de movimiento, cámara ni transiciones: el pipeline validaba contenido, no lenguaje cinematográfico.
5. **Capacidades disponibles y no usadas** (grep en todo el fuente): sin `<Sequence>`, sin `TransitionSeries`, sin `<OffthreadVideo>`/`<Img>`/`staticFile`/`<Audio>`, sin `filter`/`mask`/`clipPath`/mezclas/blur/glow/ruido (el glow son círculos translúcidos), sin `@remotion/effects|paths|shapes` declarados (solo transitivos en `node_modules`), `spring` solo en titulares y ningún `Easing.inOut` ni retardos por causa encadenados.

Las tres secuencias del piloto se detallan en `CREATIVE-REM-1_Pilot_Shot_Design.md`.
