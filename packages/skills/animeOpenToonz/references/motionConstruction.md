# Construcción de movimiento — del plano al shotSheet

Conocimiento propio de ToonFlow sobre el proceso de animación japonesa limitada (genga → douga → satsuei), reescrito sin reproducir texto de terceros. Esta referencia es el **cerebro de craft** que `animeOpenToonz` (mecánica del motor + gate) no necesita cargar entero: se lee cuando un plano tiene personaje en movimiento. El gate (§2 de `animeOpenToonz`) sigue siendo la red de seguridad; esta referencia es lo que **produce** buen movimiento. Las reglas capturan mal output; el craft produce bueno.

## 0. Por qué

El fallo auditado (2026-12-18): un dibujo del personaje trasladado ~200 px sobre el fondo, piernas congeladas, maletín soldado a la mano, sombra-blob viajando con él. Eso es `CARDBOARD_SLIDING` + `DEAD_HOLD` a la vez, y el agente lo hizo **a pesar** de que la skill lo prohíbe. Causa raíz: la skill dice qué no hacer y qué botones pulsar, pero nunca enseña a construir una caminata ni obliga a planificar antes de ensamblar. Sin modelo de craft, el agente cae en lo más barato que permite el MCP: importar un PNG y moverlo con `set_keyframe`.

Corrección: **ningún plano con personaje en movimiento se ensambla sin un shotSheet previo** (hoja de exposición). El shotSheet se emite antes de tocar OpenToonz, se pasa al ensamblaje como contrato, y el gate lo verifica contra la escena (`SHEET_MISMATCH` además de los 5 códigos existentes).

## 1. Descomposición del plano (obligatorio, paso 1)

Para cada plano escribe:

- **INTENCIÓN**: qué cuenta el movimiento (peso, emoción, narrativa). Una frase.
- **BEATS**: lista ordenada de acciones (`entra → camina → se detiene → mira`). Cada beat con tipo: `locomotion` / `acting` / `impact` / `hold`.
- **DURACIÓN** por beat en frames @24 fps y **cadencia por beat** (`ones`/`twos`/`threes`): `twos` es el estándar de acción; `ones` solo impactos y smears; `threes` calma y holds.
- Un beat **nunca** es «mover la capa X de A a B»: eso es un síntoma, no una acción. Todo beat de locomoción o gesto dispara una familia de poses (§2).

Los beats se derivan de la intención del guion/storyboard y, cuando existe, del mapa espacial de TrumanMap (ruta del personaje, cámara, duración del plano en frames — ver §5). La traslación en pantalla se **deriva** de la geometría; no se improvisa en espacio de pantalla.

## 2. Familias de poses mínimas (genga)

**Nunca importes 1 dibujo para una acción.** Mínimos por tipo de beat:

### Locomoción (caminata) — ciclo de 4 keys por paso

Por cada paso: **CONTACT** (pierna adelantada apoyada) → **DOWN** (peso abajo, compresión) → **PASSING** (pierna de apoyo vertical, la otra pasa) → **UP** (impulso, extensión). En anime limitado on-twos: 4 dibujos = 8 frames por paso (~3 pasos/s es rápido; caminata normal ≈2 pasos/s = 12 frames/paso, con holds en passing). Mínimo **4 dibujos distintos por ciclo de un paso** (el ciclo completo alternando piernas suma **8**: `contact_L, down_L, passing_L, up_L, contact_R, down_R, passing_R, up_R`); el ciclo se reutiliza alternando piernas. La traslación X total del plano se **reparte entre los contacts**: cada cambio de dibujo avanza una fracción del recorrido. Un `set_keyframe` de >30 px sobre un dibujo único es exactamente el fallo que el gate bloquea.

### Gesto / acción física — 3 keys

**ANTICIPACIÓN** (preparación, peso atrás) → **EXTREMO** (la acción; smear si es veloz) → **ASENTAMIENTO** (overshoot + settle, con follow-through de pelo/ropa/props). Mínimo 3 dibujos distintos por gesto.

### Acting / diálogo — moving hold

Pose base + micro-pose de respiración (2.º dibujo) + `blink` (cada 72–110 frames) + `lip_sync` si hay voz. Un hold sin ninguno de estos es `DEAD_HOLD` aunque la cámara se mueva (tope duro 120 frames).

### Impacto

Anticipación comprimida + extremo con smear + asentamiento con shake/trauma contenido. On-ones solo en el extremo.

Las poses se generan **como familia** desde el character sheet aprobado (misma identidad, vestuario y escala en todos los dibujos del ciclo), con alfa limpio (matte ORMBG si llega sin él, ver `assets.md` §9 de workflow). Generar «una pose y darla por buena» es el cuello de botella real: la familia completa es el entregable.

## 3. Timing y spacing — la hoja de exposición (douga)

Para cada familia define el **chart** de spacing entre keys:

- Slow-in / slow-out en los extremos (aceleración y deceleración reales).
- Spacing amplio en el extremo rápido; apretado en anticipación y asentamiento.
- **Nunca spacing uniforme** salvo movimiento mecánico constante (una cinta transportadora, no un personaje).

Formato del chart (una línea por familia): `key@frame(exposición)` encadenado. Ejemplo de caminata on-twos:

```
walk_A: contact_L@1(2) down_L@3(2) passing_L@5(2) up_L@7(2) contact_R@9(2) down_R@11(2) passing_R@13(2) up_R@15(2) …
```

El chart **es** el timing: el ensamblaje expone cada dibujo en su frame sin improvisar duraciones.

## 4. Arcos, peso y acción secundaria (lo que mata el «cardboard»)

- **Arco de cadera/cabeza**: trayectoria curva, no línea recta. La cadera sube en `passing` y baja en `contact` (Δy típico ±2–6 px según escala del plano). Sin arco vertical, el personaje «patina» aunque haya ciclo de piernas.
- **Prop con inercia** (maletín, bolso, herramienta): oscila con retraso respecto a la mano (offset 1–3 frames); al parar el cuerpo, el prop sigue 2–4 frames y asienta. Un prop rígido soldado a la mano = slide, aunque el gate no lo detecte directamente.
- **Follow-through**: pelo, ropa, colas continúan tras el stop del cuerpo (+2–4 frames).
- **Sombra de contacto**: cambia de ancho/escala con el peso (más ancha en `down`, más estrecha en `up`); no es un blob fijo trasladado. Se keyframea por pose, pegada al peg del personaje.
- **Overlap**: las partes del cuerpo no arrancan ni paran a la vez; offsets de 1–3 frames entre torso, cabeza, extremidades y props.
- **Oclusión**: si la ruta pasa detrás de un mueble/elemento, ese elemento vive en `FG_*`/`BG_OVERLAY` por encima del personaje (ver §5 de `animeOpenToonz`); la ruta de TrumanMap lo decide, no el ojo en el momento del ensamblaje.

## 5. TrumanMap → shotSheet

TrumanMap ya es el modelo espacial del proyecto (ruta R3): escena en metros, cámaras con posición/foco/exposición, ruta de performance del sujeto, y exporta por plano el 镜头表 (shot list), el 分镜脚本 (script de tomas), el 白模视频 (blockout por plano) y el 预演小样 (previs completa). De ahí se deriva el esqueleto determinista del shotSheet (export item `shotSheet` / 动作单): nº de plano, duración en frames @24, cámara, tamaño de plano, focal, movimiento, sujeto, reparto en cuadro, nota de diálogo y avisos (越轴 / 台词说不完).

El especialista (shotDirector para encuadre/cámara, motionDesigner para carácter del movimiento) **completa** ese esqueleto con beats, familias, chart y secundaria; el resultado es el shotSheet final que consume el ensamblaje. La calibración mapa↔fondo ya ocurrió en TrumanMap (el fondo es la foto del set; el mapa, su plano): si discrepan, el fondo manda en encuadre y el mapa manda en movimiento, y se anota la discrepancia en el propio shotSheet.

## 6. El shotSheet (artefacto obligatorio)

Bloque de texto que se emite **antes** de llamar a OpenToonz y se pasa íntegro al nodo como entrada de guion. Es el contrato que consume el ensamblaje y verifica el gate:

```
SHOT_SHEET
SHOT <id> | fps 24 | cadence <ones|twos|threes> | dur <frames>
BEATS:
  B1 walk_in    f<inicio>–f<fin>  locomotion  cycle=walk_A
  B2 stop_look  f<inicio>–f<fin>  acting      moving_hold+blink
POSES:
  CHAR_<NOMBRE> minDrawings <n>   # n = mínimo de dibujos distintos de la familia
  walk_A: [contact_L, down_L, passing_L, up_L, contact_R, down_R, passing_R, up_R]
  stop:   [stand, stand_breathe, blink]
EXPOSURE CHART:
  f1:contact_L(2) f3:down_L(2) f5:passing_L(2) f7:up_L(2) … (continuar hasta dur)
TRANSFORM: dx/dy repartidos por pose (nunca un dibujo único desplazado >30 px)
SECONDARY: required | prop_swing offset +2f; shadow_scale por peso; hair_settle +3f
CAMERA: <deriva/paneo> ease; parallax BG 0.8 / CHAR 1.0 / FG 1.5 (ajustar al plano)
LOOK: <look de list_looks> strength <0.35–0.7>; light_angle <alineado con el BG>
```

Reglas de lectura por el gate:

- `cadence` del encabezado debe coincidir con el `cadence` declarado en render/`validate_scene` → si no, `SHEET_MISMATCH`.
- Cada `LAYER <nombre> minDrawings <n>` exige ≥ n dibujos distintos expuestos en esa capa → si no, `SHEET_MISMATCH`.
- `SECONDARY: required` exige evidencia en el journal/escena (capa `SHADOW*`/`FX_*`, o `blink`/`lip_sync`, o `camera_move`) → si no hay ninguna, `SHEET_MISMATCH`.
- Los 5 códigos estructurales existentes se aplican igual (primitivas, dead hold, sliding, cadencia, capas base): el sheet no exime de ninguno.

## 7. Handoff al ensamblaje

`opentoonzNode` recibe el shotSheet como entrada de guion y ensambla **estrictamente desde él**: importa exactamente las poses listadas, expone según el chart, aplica secundaria y cámara declaradas, y pasa el texto íntegro del sheet como parámetro `shotSheet` en `opentoonz_validate_scene` y `opentoonz_render`. No improvisa timing, no sustituye familias por `walk_cycle`/`build_character` (blocking, nunca fuente final) y no desplaza un dibujo único como sustituto de caminar. Si falta una familia mínima (§2), se vuelve a ese paso: **no se renderiza**.

Cadena completa: `guion/storyboard → TrumanMap (geometría/cámara/ruta, 镜头表+白模视频) → esqueleto shotSheet → especialista completa beats/familias/chart → shotSheet final → opentoonzNode ensambla desde la hoja → gate valida escena vs hoja (SHEET_MISMATCH + 5 códigos) → render adoptado`.
