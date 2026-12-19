# Capas, Parallax y Prompts de Escenarios Seccionados

Referencia operativa de `opentoonzEnvironmentCrafting`.

## 1. Orden Z y Parallax en OpenToonz (Cero deriva de pies)

```text
Table
 ├── SKY                    [parallax 0.3–0.5]  Cielo/nubes/horizonte tras ventanas
 ├── BG_BASE                [parallax 1.0]      Concha vacía del cuarto (piso continuo)
 ├── MID_FURNITURE_BACK     [parallax 1.0]      Filas traseras (pupitres, lavabos lejanos)
 ├── SHADOW_GROUND          [parallax 1.0]      Sombra de contacto (hijo de PEG_CHAR_ROOT)
 ├── CHAR_*                 [parallax 1.0]      Personajes (pies fijados en y_soles)
 ├── PROP_INTERACTIVE       [parallax 1.0]      Puertas móviles, cubo, fregona, examen
 ├── FG_BOOK / MID_FRONT    [parallax 1.15–1.4] Marcos de puerta, pupitres frontales, barandas
 ├── FX_SUNBEAMS            [parallax 1.05]     Haces de luz alineados a las ventanas
 └── PEG_DUST → FX_DUST     [parallax 1.2]      Motas de polvo derivando en la luz
```

> **Regla crítica**: `BG_BASE`, `SHADOW_GROUND`, `CHAR_*` y cualquier `PROP_INTERACTIVE` apoyado en el suelo deben compartir exactamente el mismo parallax (`1.0`). Solo `SKY` va más lento y `FG_BOOK` / `FX_DUST` más rápidos.

---

## 2. Receta de recorte `2.35:1` sobre placas `16:9` (2K)

Cuando el modelo devuelve `2720×1530` (`16:9`):
- `target_h = round(w / 2.35)` → `1157 px` en una placa `2720 px`.
- Ajusta `y_bias` entre `0.50` y `0.62` para conservar el **suelo de apoyo** en interiores (`0.58–0.62`) o el **horizonte/cielo** en exteriores (`0.50`).
- Redimensiona con `LANCZOS` a **`1692×720`** (para `1280×720`) o **`2538×1080`** (para `1920×1080`). Guarda siempre copias no destructivas en `assets/envPacks/ultrawide235/`.

---

## 3. Plantillas de prompts en ToonFlow (`googleFlow/nano3`, `16:9`)

### Concha vacía (`ENV-*-BASE`)
```text
Strictly match the painterly theatrical anime background art style, muted natural colors, weathered textures, and fine dark charcoal-brown linework of {{ref 1}}. NO characters, NO people, NO text watermarks. Create the EMPTY room shell with ALL movable desks, chairs, and foreground clutter completely REMOVED so characters and furniture can be layered separately in OpenToonz. Keep the floor continuous across the entire bottom third and frame the main action safely inside the central 75% vertical band (2.35:1-safe).
```

### Cielo para parallax (`ENV-SKY-*`)
```text
Strictly match the painterly anime palette of {{ref 1}}. Wide panoramic 2.35:1-framed sky plate ONLY (seen outside windows at <HORA/AMBIENTE>): <GRADIENTE_Y_NUBES>, distant muted rooftops/trees hugging only the very bottom 12% edge. NO characters, NO window frames.
```

### Hoja de elementos / muebles / props (`EL-*`)
```text
Strictly match the anime cel/background linework and muted palette of {{ref 1}}. Pure flat solid white #FFFFFF background, every object completely separated with generous pure white space, zero floor shadows, zero text, zero labels, zero arrows, zero grid lines. Create a clean modular sprite sheet in 2 neat rows: <LISTA_NUMERADA_DE_ELEMENTOS_Y_ESTADOS>.
```

---

## 4. Checklist QA antes de entregar un set al animador
- [ ] `ENV-*-BASE` recortado a `2.35:1` (`1692×720`), suelo continuo y sin personas ni mobiliario fantasma.
- [ ] Al menos 1 `SKY` si el set tiene ventanas visibles o cambio de hora en el guion.
- [ ] Hojas `EL-*` con piezas **no solapadas** sobre `#FFFFFF`, incluyendo estados de puertas/cerraduras/props que el guion acciona.
- [ ] `y_soles` y línea de horizonte medidos sobre el `BG_BASE` antes de armar el rig.
- [ ] `FG_BOOK` identificado si algún personaje cruza detrás de un marco, pupitre o lavabo.
