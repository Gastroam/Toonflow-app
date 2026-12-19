# Entorno Multiplano, *Book* y *Satsuei* en OpenToonz

Referencia operativa de `opentoonzMotionCraft` para generar, preparar y componer entornos vivos al estilo anime japonés dentro de ToonFlow + OpenToonz.

## 1. Dimensionado de fondos (*Oversize* para cámara)

| Movimiento de cámara | Resolución recomendada del BG (sobre plano `1280×720`) | Notas |
| --- | --- | --- |
| Deriva sutil / tracking corto (`≤ 30 px`) | `1360×765` (`1.06×`) | Evita bordes vacíos sin perder nitidez al importar desde placas 2K (`2720×1530`). |
| Paneo horizontal (*Yoko-kan*) | `1920×720` a `2560×720` (`1.5×–2.0×`) | Genera el fondo continuo antes de animar; nunca estires un 16:9 estándar. |
| Paneo vertical (*Tate-kan*) | `1280×1080` a `1280×1440` (`1.5×–2.0×`) | Ideal para revelar edificios, pasillos altos o cielos. |

## 2. Separación multiplano (*Sky → BG → Char → Book → FX*)

- **`SKY` (parallax `0.3–0.5`)**: cielo, nubes lentas o exterior visible tras ventanas; aporta profundidad sin distraer.
- **`BG` (parallax `1.0`)**: arquitectura/piso donde apoya el personaje. **Regla crítica**: el personaje y `SHADOW_GROUND` deben compartir exactamente el mismo parallax (`1.0`) que el plano del suelo del `BG` para evitar deriva de pies.
- **`FG_BOOK` / `FG_OVERLAY` (parallax `1.2–1.5`)**: recortes del primer plano (lavabos cercanos, marcos de puerta, barandas, follaje) colocados **encima** del personaje. Si el personaje entra o sale pasando detrás de un *Book*, la sensación 3D es inmediata.

## 3. Atmósfera y *Satsuei* (Fotografía digital)

1. **`FX_SUNBEAMS` (*kōsen*)**:
   - Alinea los polígonos de luz exactamente al ángulo real de las ventanas o fuentes de luz ya pintadas en el `BG`.
   - Usa blanco cálido o azulado según la hora del guion con baja opacidad (`alpha 24–38 / 255`) y desenfoque gaussiano amplio (`18–26 px`).
   - Colócalo **encima** del personaje para que la luz real del cuarto bañe su ropa y rostro al atravesar el haz.
2. **`FX_DUST` (*hokori*)**:
   - `30–50` motas diminutas (`radio 1–3 px`, `alpha 55–130`, blur `1.0–1.5 px`) concentradas dentro del cono de luz.
   - Anima `PEG_DUST` con deriva lineal lenta (`dx: +20..+30 px`, `dy: -10..-18 px` en 120 frames).
3. **Look de acabado (`opentoonz_apply_look`)**:
   - Interiores matutinos / dramáticos: `anime_satsuei` a `strength: 0.22–0.30` (bloom sutil en luces y cohesión de color sin lavar el dibujo).
   - Exteriores diurnos / pictóricos: `ghibli` a `strength: 0.25–0.35`.
   - Luz volumétrica marcada sobre personaje: `klaus` con `light_angle` alineado al `BG`.

## 4. Post-procesado opcional en ToonFlow (Interpolación ×2)

Una vez adoptado el MP4 limpio de OpenToonz en el nodo `opentoonzNode`, el propietario puede decidir por plano (A/B) si mantener la cadencia original (`24 fps`) o pasar un motor de flujo óptico desde el submenú de vídeo del nodo (siempre genera fichero nuevo sin sobrescribir el render):
- **RIFE 4.25 Lite (`×2`)**: fluido en paneos suaves y movimientos limpios.
- **EMA-VFI Small (`×2`)**: alternativa neuronal para probar nitidez de líneas cel.
- **FFmpeg `minterpolate` (`fps=48`, `scd_threshold=10`)**: sin modelo; el umbral evita fundir poses bruscas o *smears*.
