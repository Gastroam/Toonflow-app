# Blueprint Técnico de Rig Híbrido y Ciclo en OpenToonz

Referencia operativa de `opentoonzMotionCraft`. Contiene las convenciones exactas verificadas contra `opentoonz-mcp 1.2.0` y OpenToonz 1.8.

## 1. Convenciones de coordenadas en `opentoonz-mcp`
- **Resolución estándar**: `1280×720` px, `24 fps`, frames 1-based (`1..N`, tope recomendado `120 f` = `5.0 s`).
- **Ejes en `set_keyframe`**:
  - `x`: píxeles horizontales (`+x` derecha).
  - `y`: píxeles verticales (**`+y` abajo**, `-y` arriba). El wrapper convierte internamente a pulgadas OpenToonz.
  - `rotation`: grados **CCW positivos** (`+deg` gira una extremidad colgante hacia la **derecha/adelante** cuando el personaje mira a la derecha; `-deg` dobla una rodilla hacia atrás).
  - `scale` (uniforme, `1.0 = 100%`) o `scale_x` / `scale_y` independientes (útil en `PEG_SHADOW`).
- **Pivotes (`set_pivot`)**: en píxeles absolutos del lienzo `1280×720` en postura de reposo.

## 2. Árbol anatómico canónico de pegs

```text
Table
 ├── BG (Col 1)
 ├── PEG_<CHAR>_ROOT            [pivot = (centerX, soleY) — NUNCA (640,360); y=0 siempre]
 │    ├── PEG_SHADOW            [pivot = (centerX, soleY) — scale_x dinámico, sin bob Y]
 │    │    └── SHADOW_GROUND
 │    └── PEG_PELVIS            [pivot = centro cadera — bob vertical Y]
 │         ├── PEG_LEG_FAR_T    [pivot = cadera lejana]
 │         │    ├── COL_LEG_FAR_T
 │         │    └── PEG_LEG_FAR_L  [pivot = rodilla lejana]
 │         │         └── COL_LEG_FAR_L  (3 cels: d1 flat, d2 push/pass, d3 heel)
 │         ├── PEG_LEG_NEAR_T   [pivot = cadera cercana]
 │         │    ├── COL_LEG_NEAR_T
 │         │    └── PEG_LEG_NEAR_L [pivot = rodilla cercana]
 │         │         └── COL_LEG_NEAR_L (3 cels: d1 flat, d2 push/pass, d3 heel)
 │         ├── PEG_KEYS         [pivot = hebilla cinturón — péndulo +2f]
 │         │    └── COL_KEYS
 │         └── PEG_TORSO        [pivot = cintura]
 │              ├── PEG_ARM_FAR_U  [pivot = hombro lejano]
 │              │    ├── COL_ARM_FAR_U
 │              │    └── PEG_ARM_FAR_F  [pivot = codo lejano]
 │              │         └── COL_ARM_FAR_F
 │              ├── COL_TORSO
 │              ├── PEG_HEAD       [pivot = base cuello]
 │              │    └── COL_HEAD  (3 cels: d1 abierto, d2 semi, d3 cerrado)
 │              └── PEG_ARM_NEAR_U [pivot = hombro cercano]
 │                   ├── COL_ARM_NEAR_U
 │                   └── PEG_ARM_NEAR_F [pivot = codo cercano]
 │                        ├── PEG_TOOLBOX  [pivot = asa en palma — péndulo prop]
 │                        │    └── COL_TOOLBOX
 │                        └── COL_ARM_NEAR_F
 ├── FG_BOOK (opcional, delante del personaje)
 ├── FX_SUNBEAMS
 └── PEG_DUST → FX_DUST
```

## 3. Orden Z de columnas (de abajo hacia arriba)

1. `BG` (o `SKY` → `BG`)
2. `SHADOW_GROUND`
3. `COL_LEG_FAR_L` (debajo de `COL_LEG_FAR_T` para ocultar la junta de rodilla al flexionar)
4. `COL_LEG_FAR_T`
5. `COL_LEG_NEAR_L` (debajo de `COL_LEG_NEAR_T`)
6. `COL_LEG_NEAR_T`
7. `COL_ARM_FAR_F` (debajo de `COL_ARM_FAR_U`)
8. `COL_ARM_FAR_U` (detrás de `COL_TORSO`: el torso oculta el hombro lejano)
9. `COL_TORSO` (delante de muslos y brazo lejano)
10. `COL_KEYS` (props de cintura delante del torso)
11. `COL_HEAD` (cuello metido dentro del cuello de la camisa)
12. `COL_TOOLBOX` (o prop en mano cercana: delante del torso/pierna, **detrás** de la mano cercana)
13. `COL_ARM_NEAR_U` (delante del torso, hombro limpio y difuminado)
14. `COL_ARM_NEAR_F` (encima del asa del prop para agarre real de dedos)
15. `FG_BOOK` (si existe recorte en primer plano)
16. `FX_SUNBEAMS`
17. `FX_DUST`

## 4. Ciclo de caminata tranquila en 3/4 derecha (24 frames @ 24 fps, 12f/paso)

Tabla base validada (ángulos en grados CCW, `bob_y` en px `+y` abajo, `shadow_sx` escala horizontal, `keys_rot` aplicado con offset `+2 frames`):

| `dt` | Fase | `bob_y` | `torso` | `head` | `legN_T` | `legN_L` | `legF_T` | `legF_L` | `armN_U` | `armN_F` | `prop` | `armF_U` | `armF_F` | `sh_sx` | `keys(+2f)` |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 0 | Contact R | +2.0 | +2.0 | -1.0 | +9.0 | -2.0 | -7.0 | -14.0 | -4.0 | +3.0 | +4.0 | +11.0 | +9.0 | 1.12 | -7.0 |
| 3 | Recoil R | +5.5 | +2.5 | +0.5 | +5.0 | -6.0 | -9.0 | -20.0 | -5.0 | +2.0 | +5.0 | +9.0 | +10.0 | 1.06 | +4.0 |
| 6 | Passing R | -2.0 | +1.5 | -1.0 | 0.0 | 0.0 | +4.0 | -24.0 | 0.0 | +2.0 | 0.0 | +1.0 | +5.0 | 0.86 | +7.0 |
| 9 | High R | -3.5 | +1.0 | -1.5 | -6.0 | -4.0 | +11.0 | -10.0 | +3.0 | +4.0 | -3.0 | -4.0 | +4.0 | 0.96 | -2.0 |
| 12 | Contact L | +2.0 | +2.0 | -1.0 | -10.0 | -10.0 | +12.0 | -2.0 | +4.0 | +4.0 | -4.0 | -6.0 | +4.0 | 1.12 | -7.0 |
| 15 | Recoil L | +5.5 | +2.5 | +0.5 | -12.0 | -16.0 | +7.0 | -6.0 | +5.0 | +3.0 | -5.0 | -5.0 | +6.0 | 1.06 | +4.0 |
| 18 | Passing L | -2.0 | +1.5 | -1.0 | +3.0 | -24.0 | 0.0 | 0.0 | 0.0 | +2.0 | 0.0 | +1.0 | +5.0 | 0.86 | +7.0 |
| 21 | High L | -3.5 | +1.0 | -1.5 | +9.0 | -10.0 | -5.0 | -4.0 | -3.0 | +3.0 | +3.0 | +8.0 | +8.0 | 0.96 | -2.0 |

### Mapa de *cel swaps* de botas sincronizado al ciclo (`dt = (frame - 1) % 24`)
- **Pierna NEAR**: `dt ∈ {23, 0, 1}` → `d3` (*heel-strike*); `dt ∈ [2..11]` → `d1` (*flat* apoyado); `dt ∈ [12..22]` → `d2` (*push-off / passing*).
- **Pierna FAR**: exactamente el mismo mapa desfasado `+12` frames (`dt_f = (dt + 12) % 24`).
- **Parada**: ambos pies vuelven a `d1` (*flat*) durante la desaceleración y el *moving hold*.
