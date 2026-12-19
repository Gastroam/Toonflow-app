# Playbook de Cámara, Montaje, POVs y Emoción Anime

## 1. Tabla rápida de cámara (@24 fps)

| Técnica | Herramienta en ToonFlow | Parámetros seguros | Efecto emocional |
| --- | --- | --- | --- |
| Paneo descriptivo (*Yoko-kan*) | `opentoonz_camera_move(kind: "pan")` | `4–10 px/f`, ease `≥ 8 f`, BG `2.35:1` (`1692×720`) | Geografía, calma, recorrido |
| Seguimiento suave | `opentoonz_camera_follow` | `smooth_time: 7–12`, `axis: "x"` | Inmersión orgánica |
| Acercamiento / Alejamiento | `opentoonz_camera_move(kind: "truck")` | `zoom: 0.75–1.25`, `≥ 12 f` (`exp`) | Revelación / aislamiento |
| Golpe / portazo | `opentoonz_camera_move(kind: "shake")` | `strength: 6–12` (`×0.7/f`) | Impacto físico |
| Pánico / temblor sobrenatural | `opentoonz_camera_move(kind: "trauma")` | `strength: 8–18`, overscan `+24 px` | Inestabilidad psicológica |
| Acción con peso | `opentoonz_animate_action` | `anticipation: 0.15`, `overshoot: 0.10`, `settle_frames: 8` | Snap anime con vida |
| Pelo / falda / llaves | `opentoonz_follow_through` | `mode: "offset"`, `frequency: 2.0–2.5`, `damping: 0.35–0.45` | Fluidez orgánica sin patinaje |

---

## 2. Gramática de POVs y lentes equivalentes en 2D

| Plano / Recurso | Cómo construirlo en 2D | Uso narrativo |
| --- | --- | --- |
| **POV en 1.ª persona** | Cámara a la altura real de los ojos del personaje + vaivén sutil de paso + viñeta superior/inferior o parpadeo negro (`4–6 f`). | Habitar el miedo o descubrimiento subjetivo. |
| **OTS / *Dirty Single*** | Hombro oscuro/desenfocado ocupando `15–25%` del borde como capa `FG_BOOK`. | Profundidad instantánea y ancla del eje 180°. |
| **Contrapicado (*Aori*)** | Horizonte bajo (< tercio inferior). | Poder, amenaza, puerta/sombra imponente. |
| **Picado (*Fukan*)** | Horizonte alto (> tercio superior). | Vulnerabilidad, soledad, encierro. |
| **Marco dentro del marco** | Puertas, espejos, huecos de cubículo en capa `FG_BOOK`. | Vigilancia, aislamiento, frontera segura/maldita. |
| **Short-siding** | Personaje colocado mirando al borde cercano (sin aire por delante). | Claustrofobia y sensación de amenaza a la espalda. |
| **Lente angular (18–24 mm)** | Líneas de fuga acusadas y distorsión leve en bordes. | Vértigo, pasillo opresivo, velocidad. |
| **Teleobjetivo (85–135 mm)** | Fondo comprimido + `BG`/`FG` desenfocados (`blur`). | Aislamiento emocional, sensación de ser observado. |

---

## 3. Matriz de expresión emocional

| Estado | Ojos y rostro | Luz / Color | Cámara y tiempo |
| --- | --- | --- | --- |
| **Calma / Cotidiano** | Brillos múltiples en iris, parpadeo cada `72–110 f`. | `morning` / `afternoon`, bloom `0.22–0.28`. | Nivel de ojos, respiración `48–60 f`. |
| **Sospecha / Inquietud** | Párpados entrecerrados; los ojos se mueven `4–6 f` antes que la cabeza. | Temperatura fría, saturación `0.85`. | *Dutch* `3°–5°`, *ma* sostenido, marco-en-marco. |
| **Ocultamiento / Amenaza (*Kage*)** | Sombra dura sobre frente y ojos; boca inmóvil. | Luz cenital dura o contraluz en silueta. | Cámara bloqueada o *T.U.* muy lento; cero *manpu*. |
| **Terror / Choque** | Pupilas encogidas, **brillo ocular muerto** (iris mate). | Drenaje a gris frío (`crimsonAccent`) o `impact-flash` (`2 f`). | *Short-siding*, micro-temblor `1–2 px` en *twos*, corte a silencio. |
| **Disociación / Pánico** | Mirada vacía, respiración agitada (`18–24 f`). | Fondo real sustituido por vacío/estática, viñeta fuerte, CA `1–2 px`. | *Dutch* `10°–18°`, *jump cuts* o `trauma` shake. |
| **Comedia / *Slice of Life*** | *Manpu* (gota de sudor, vena, rubor, *kira*, ojos en blanco). | Luminoso, colores limpios. | *Snap* con `animate_action` (`overshoot: 0.15`), corte seco. |
