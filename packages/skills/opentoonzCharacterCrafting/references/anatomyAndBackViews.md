# Anatomía por Vista 360°, Orden Z y Matting Exterior

Referencia operativa de `opentoonzCharacterCrafting`.

## 1. Orden Z canónico según vista del Turnaround (de abajo hacia arriba)

| Vista | Orden Z de capas (fondo → frente) | Notas clave |
| --- | --- | --- |
| **`Front (0°)`** | `HAIR_BACK` → `LEG_L/R` → `SKIRT` → `ARM_L/R` → `TORSO` → `HEAD` (o brazos delante si gesticulan frente al pecho) | Ambos lados son simétricos; usa `PEG_SKIRT` delante de los muslos. |
| **`3/4 Front (45°)` (mirando derecha)** | `HAIR_BACK` → `LEG_FAR_L/T` → `LEG_NEAR_L/T` → `ARM_FAR_F/U` → `SKIRT` → `TORSO` → `HEAD` → `PROP` → `ARM_NEAR_F/U` | Viewer-left = **NEAR** (delante); viewer-right = **FAR** (detrás). Con `scale_x: -1` en `PEG_ROOT` obtienes `3/4 Front` mirando izquierda. |
| **`Side (90°)` (mirando derecha)** | `HAIR_BACK` → `ARM_FAR_F/U` → `LEG_FAR_L/T` → `SKIRT` → `TORSO` → `LEG_NEAR_L/T` → `HEAD` → `PROP` → `ARM_NEAR_F/U` | La pierna cercana y el brazo cercano pasan claramente por delante del plano lateral del torso. |
| **`3/4 Back (135°)` (espalda 3/4 derecha)** | `ARM_FAR_F/U` → `LEG_FAR_L/T` → `LEG_NEAR_L/T` → `SKIRT_BACK` → `TORSO_BACK` → `ARM_NEAR_F/U` → `HEAD_BACK` → `HAIR_BACK` | **Orden invertido en espalda**: `TORSO_BACK` oculta el brazo lejano y `HAIR_BACK` cae **por encima** del cuello y los hombros. |
| **`Back (180°)`** | `ARM_L/R` → `LEG_L/R` → `SKIRT_BACK` → `TORSO_BACK` → `HEAD_BACK` → `HAIR_BACK` | La espalda y el cabello trasero dominan el plano superior. |

---

## 2. Árbol de pegs para personaje con falda y cabello en 2 capas

```text
PEG_<CHAR>_ROOT [pivot = (centerX, soleY), y = 0 siempre]
 ├── PEG_SHADOW          [scale_x dinámico, sin bob Y]
 └── PEG_PELVIS          [bob vertical Y]
      ├── PEG_LEG_FAR_T  → PEG_LEG_FAR_L  (3 cels calzado)
      ├── PEG_LEG_NEAR_T → PEG_LEG_NEAR_L (3 cels calzado)
      ├── PEG_SKIRT      [pivot = cintura; vaivén +2f delante de muslos]
      └── PEG_TORSO      [pivot = cintura]
           ├── PEG_ARM_FAR_U  → PEG_ARM_FAR_F
           ├── PEG_HEAD       [pivot = base cuello; 3+ cels ojos/boca]
           │    └── PEG_HAIR_BACK [pivot = nuca; follow-through +2f]
           └── PEG_ARM_NEAR_U → PEG_ARM_NEAR_F [→ PEG_PROP]
```

---

## 3. Regla de *Matting* Exterior (Preservar prendas blancas)

Cuando una hoja de rig o *swaps* se genera sobre fondo `#FFFFFF`:
1. Crea una máscara binaria `is_white = (R >= 242) & (G >= 242) & (B >= 242)`.
2. Etiqueta componentes conectados en `is_white` y selecciona **únicamente los componentes que tocan el borde exterior de la imagen** (`y=0`, `y=H-1`, `x=0`, `x=W-1`).
3. Aplica dilatación de `1 px` restringida a píxeles de halo claro (`R+G+B > 690`) para eliminar el borde blanco anti-aliased sin morder la línea de tinta oscura.
4. Pon `alpha = 0` solo en esa máscara exterior. Las blusas blancas, calcetines blancos, esclerótica de los ojos y *uwabaki* interiores quedan intactos al 100%.

---

## 4. Verificación de proporciones al ensamblar piezas de grid

Los modelos de imagen tienden a sobredimensionar piezas pequeñas en grids `3×4`. Factores de corrección iniciales recomendados respecto a `TORSO = 1.00`:
- `HEAD` y `HAIR_BACK`: `0.85–0.90` (verificar altura cabeza ≈ `17–20%` de altura total en niños/adolescentes, `14–16%` en adultos).
- `ARM_U` / `ARM_F`: `0.74–0.82` (verificar que las puntas de los dedos queden a medio muslo en reposo, nunca a la rodilla).
- `SKIRT`: `1.04–1.08` (verificar largo de rodilla/sobre-rodilla según el turnaround).
- Confirmar visualmente con `preview_on_bg.png` y `preview_zoom_joints.png` antes de importar a OpenToonz.
