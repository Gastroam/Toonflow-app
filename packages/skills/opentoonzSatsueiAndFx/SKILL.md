---
name: opentoonzSatsueiAndFx
description: "Postproducción anime (satsuei), efectos visuales (FX atmosféricos, cinéticos, ópticos y de terror/sobrenaturales), color script, iro-tore, looks nativos de OpenToonz (apply_look/remove_look), opacidad de capas (set_layer) y herramientas FFmpeg de acabado en ToonFlow (satsuei-grade, impact-flash, fluorescent-flicker, whip-blur). Úsala con Toonz Animator o opentoonzNode al terminar el bloqueo y animación para dar cohesión cinematográfica a cada plano."
license: "Conocimiento propio de ToonFlow sobre satsuei, FX y acabado anime en OpenToonz y FFmpeg; sin texto de terceros reproducido."
---

# Skill: opentoonzSatsueiAndFx — Satsuei, FX y Acabado Cinematográfico Anime

Esta skill complementa a `animeOpenToonz` (motor MCP y gate), `opentoonzMotionCraft` (rigging y movimiento), `opentoonzCharacterCrafting` (personajes 360°) y `opentoonzEnvironmentCrafting` (sets `2.35:1` seccionados). Convierte planos con animación limpia en **fotografía anime profesional (*satsuei*)** sin que los personajes parezcan recortes pegados sobre el fondo.

Referencia detallada:
- `references/fxAndColorScript.md` — catálogo de los 7 looks `.tnz` de `opentoonz_apply_look`, las 4 familias de FX, recetas FFmpeg *satsuei*, guía de *iro-tore* y mapa de color script por hora/tono.

---

## 1. Orden canónico de pasadas de *Satsuei*

Aplica siempre este orden (nunca gradúes antes de validar el movimiento ni interpoles antes de los impactos):

1. **Color Script de escena**: define temperatura, contraste y saturación base para toda la escena antes de tocar planos sueltos (p. ej. mañana fría cyan → tarde ámbar oblicua → atardecer índigo / fluorescente frío).
2. **Integración de línea y luz (*iro-tore* + sombra de contacto + rim)**:
   - Evita negro puro `#000000` en líneas internas de piel, brillo de pelo o elementos lejanos; usa tonos oscuros teñidos del relleno adyacente.
   - `PEG_SHADOW` siempre pegado al suelo (`parallax: 1.0` compartido con `BG` y `CHAR`).
3. **Atmósfera por encima del personaje**: coloca `FX_SUNBEAMS` (*kōsen*), `FX_DUST` (*hokori*) o niebla **sobre** `CHAR` para que el personaje atraviese físicamente la luz. Usa `opentoonz_set_layer` (`opacity: 0..1`) para regular intensidad o animar fantasmas/parpadeos.
4. **Look nativo de OpenToonz (`opentoonz_apply_look` / `opentoonz_remove_look`)**:
   - Aplica un look real del FX Schematic (`.tnz`): `anime_satsuei` (`strength: 0.22–0.35`, bloom flotante + color rico), `ghibli` (día pictórico + grano de papel), `klaus` (sombra de volumen + *rim light* direccional con `light_angle` alineado al `BG`), `painterly` o `spider_verse` (aberración cromática/cómic).
   - Para iterar sin ensuciar la escena, usa `opentoonz_remove_look` antes de probar otro look.
5. **Acabado post-render en ToonFlow (`opentoonzNode` / `videoNode`)**:
   - **`satsuei-grade`**: aplica preset de color script (`morning`, `afternoon`, `dusk`, `fluorescentHorror`, `memory`, `crimsonAccent`) + `bloom` (halación aislada en altas luces vía `screen`), `vignette`, `grain` y `chromaticAberration` (solo en tensión/impacto).
   - **`impact-flash` (*koma-uchi*)**: `1–4` frames (`invert`, `bw` o `white`) en el pico exacto de un golpe o susto. **Seguridad:** máximo 3 destellos grandes por segundo.
   - **`fluorescent-flicker`**: parpadeo eléctrico no periódico para pasillos, aulas vacías o baños en tensión.
   - **`whip-blur`**: desenfoque direccional horizontal/vertical para *whip pans* (`> 32 px/f`) o barridos rápidos.
6. **Cadencia vs Interpolación ×2 (Decisión por plano)**:
   - Mantén `24 fps` *on-twos/threes* en golpes, *smears*, impactos y *holds* dramáticos (la interpolación derrite el *snap*).
   - Reserva **RIFE / EMA-VFI / FFmpeg `minterpolate` (`scd_threshold=10`)** para paneos lentos, *T.U./T.B.* y planos atmosféricos tras A/B del propietario.

---

## 2. Las 4 familias de FX y su capa Z

| Familia | Ejemplos | Capa / Herramienta | Cadencia |
| --- | --- | --- | --- |
| **Atmosféricos** | *Komorebi*, polvo (*hokori*), niebla, lluvia en 3 profundidades, pétalos | `BG → FOG_BACK → CHAR → FX_SUNBEAMS → FX_DUST → RAIN_FG` | **1s** (deriva suave) o **2s** (lluvia dibujada) |
| **Cinéticos / *Sakuga*** | *Shūchūsen* (líneas de velocidad), *smears* (`1–2 f`), humo, chispas | `FX_SPEED` alrededor de `CHAR`; *smears* sustituyen el cel de `CHAR` | **1s–2s** en ráfagas cortas |
| **Ópticos** | Bloom/halación, *light wrap*, viñeta, grano, aberración cromática, DoF | `opentoonz_apply_look` + `satsuei-grade` / `whip-blur` | Estático (`Animate: False`) salvo motivo narrativo |
| **Terror / Psicológico** | Parpadeo fluorescente, reflejo desfasado en espejo, viñeta de tinta, drenaje de saturación con 1 foco rojo | `opentoonz_set_layer` + `fluorescent-flicker` + `satsuei-grade` (`fluorescentHorror` / `crimsonAccent`) | Irregular (nunca metrónomo) |

---

## 3. Reglas anti-error de *Satsuei*

1. **Nunca quemes los blancos**: mantén `bloom ≤ 0.35` en escenas diurnas normales; reserva `> 0.5` para fogonazos, recuerdos o luz sobrenatural.
2. **Nunca uses aberración cromática ni grano fuerte en todo el episodio**: pierden su poder narrativo. Úsalos solo cuando la psicología del plano se fractura o hay impacto.
3. **Siempre verifica con `opentoonz_contact_sheet`**: antes del render MP4, inspecciona 6 frames repartidos en una sola cuadrícula para comprobar exposición, sombras, opacidad y cero bordes negros.
