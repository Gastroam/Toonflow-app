---
name: opentoonzDirectingAndEmotion
description: "Dirección cinematográfica anime para OpenToonz y Sequence Assembly en ToonFlow: movimientos de cámara (pan/truck/shake/trauma/camera_follow), acción secundaria física (follow_through/animate_action), presupuesto de recorrido en fondos 2.35:1, transiciones por corte y J/L-cuts en Sequence Assembly, encuadres/POVs y representación visual de emociones (manpu vs drama psicológico). Úsala con Toonz Animator o al planificar y dirigir planos anime."
license: "Conocimiento propio de ToonFlow sobre dirección anime, cámara, montaje y lenguaje emocional; sin texto de terceros reproducido."
---

# Skill: opentoonzDirectingAndEmotion — Cámara, Montaje, POVs y Emoción Anime

Esta skill traduce la dirección cinematográfica anime a parámetros ejecutables de **OpenToonz MCP** y **Sequence Assembly** dentro de ToonFlow. Es independiente de `motionDesigner` (Remotion) y complementa a `shotDirector` con las reglas específicas del 2D anime.

Referencia detallada:
- `references/cameraAndEmotionPlaybook.md` — tabla de velocidades seguras de cámara, catálogo de transiciones, gramática de planos/lentes 2D, inventario *manpu* y matriz psicológica de ojos, *kage*, color y *ma*.

---

## 1. Movimientos de cámara en OpenToonz (Un movimiento principal por plano)

1. **Paneo lateral (*Yoko-kan*) y vertical (*Tate-kan*)**:
   - Usa `opentoonz_camera_move(kind: "pan")` con `parallax` por plano: `SKY 0.05–0.3`, `FAR_BG 0.3–0.5`, `MID_BG 0.6`, **`FLOOR / SHADOW / CHAR 1.0` (bloqueados entre sí)**, `FG_BOOK 1.2–1.8`.
   - **Límite anti-strobing (@24 fps)**: `≤ 10 px/frame` en fondos detallados (`≤ 20 px/f` en fondos suaves). Sobre `2.35:1` (`1692×720`), el margen útil es **`412 px`** (`±206 px` centrado → mínimo `42 frames` para recorrerlo entero a `10 px/f`).
   - Por encima de `32 px/frame` es un **Whip Pan**: añade `whip-blur` direccional y corta en el pico del desenfoque.
2. **Track Up (*T.U.*) / Track Back (*T.B.*)**:
   - Usa `opentoonz_camera_move(kind: "truck")` (`interp: "exp"`, mínimo `8 frames`; `< 8 f` se lee como *jump cut*). Para profundidad real, combina el *truck* con escalado diferencial entre `FG_BOOK` y `BG`.
3. **Seguimiento orgánico y acción secundaria automática**:
   - Usa **`opentoonz_camera_follow`** (`SmoothDamp`, `smooth_time: 7–12 f`) para seguir a un personaje caminando sin rigidez mecánica.
   - Usa **`opentoonz_follow_through`** sobre pelos, faldas, llaveros o capas (`mode: "offset"`, `target_param: "rotation"`, `frequency: 2.0–2.5 Hz`, `damping: 0.35–0.45`) en lugar de keyframear todo a mano.
   - Usa **`opentoonz_animate_action`** para entradas/reacciones con anticipación (`0.15`), *overshoot* (`0.10`) y asentamiento (*settle*) automáticos.
4. **Temblor e impacto**:
   - Golpe o portazo: `opentoonz_camera_move(kind: "shake")` (decae `×0.7/f` en unos).
   - Pánico, temblor sostenido o presencia sobrenatural: `opentoonz_camera_move(kind: "trauma")` (ruido Perlin orgánico en `x/y/rot`). Mantén `+24 px` de *overscan* en el fondo.
5. **Ángulo holandés (*Dutch*) y *Dolly Zoom***:
   - Inclinación de cámara (`set_keyframe` en `"camera"` `rotation`): `3°–6°` inquietud sutil, `8°–15°` tensión, `18°–25°` fractura psicológica.
   - *Dolly Zoom*: escala `BG` al alza mientras `CHAR` se mantiene o encoge levemente (`18–48 f`); resérvalo para **un clímax por episodio**.

---

## 2. Transiciones y montaje (*Tsunagi* en `Sequence Assembly`)

El 80–90% del anime son **cortes secos (`cut`)** motivados por acción, *eye-trace* (la mirada del espectador aterriza en el mismo punto XY) o sonido. Usa `setSequence` con los campos por clip cuando la escena pida puntuación:

- **`transitionOut` por límite de clip**: `"cut"` (defecto) | `"fade"` (*OL* / paso del tiempo `0.5–1.5 s`) | `"fadeblack"` (cambio de acto/escena `0.75–1.5 s`) | `"fadewhite"` (flashback/revelación `0.15–0.6 s`) | `"wipeleft"` / `"wiperight"` / `"smoothleft"` / `"smoothright"` / `"circleopen"`.
- **J-cut y L-cut (`audioOffsetSeconds`)**:
  - **J-cut** (`audioOffsetSeconds < 0`, p. ej. `-0.8`): el sonido del plano siguiente (zumbido fluorescente, pasos, timbre, jadeo) entra **antes** del corte visual para crear anticipación.
  - **L-cut**: alarga el plano anterior o retrasa la entrada de audio del nuevo plano para que el diálogo o eco emocional resuene sobre la reacción.
- ***Ma* (間 / Pillow Shot)**: inserta `24–72` frames estáticos de un reloj, cielo, azulejo o pasillo vacío antes de un giro para que el silencio golpee con fuerza.
- **Match Cut (estilo Satoshi Kon)**: alinea la geometría entre salida y entrada (p. ej. círculo de reloj → punto rojo de cerradura → pupila).

---

## 3. POVs, encuadres y los dos registros emocionales

- **Encuadres clave**: respeta la **regla de 180°** (cruza el eje *solo* en un giro o alucinación), usa **marco dentro del marco** (puertas, cubículos, espejos) para encierro y **short-siding** (personaje mirando hacia el borde cercano del encuadre) para generar claustrofobia inmediata.
- **Registro A — *Manpu* clásico** (solo comedia / *Slice of Life* ligero): gota de sudor, vena de enojo, líneas verticales de desánimo (*gān*), destellos (*kira*), líneas de rubor. **Nunca** metas *manpu* cómicos en clímax de terror.
- **Registro B — Drama psicológico y terror** (escenas de tensión):
  - **Ojos**: reducir o **apagar los brillos oculares** (iris mate plano = disociación/terror), encoger pupilas, adelantar la mirada `4–6` frames antes de girar la cabeza.
  - ***Kage***: sombra dura sobre la mitad superior del rostro ocultando los ojos.
  - **Fondo abstracto emocional**: sustituir o fundir el fondo real a un color plano/vacío cuando la emoción interna desborda el espacio físico.
  - **Ritmo físico**: respiración tranquila (`48–60 f`) vs jadeo corto (`18–24 f`), micro-temblor (`1–2 px` en *twos*) y *holds* incómodos antes de reaccionar.
