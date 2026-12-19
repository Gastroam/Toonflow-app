# Referencia: FX Schematic, Color Script y Post-FX Satsuei

## 1. Looks nativos disponibles en `opentoonz_apply_look`

`opentoonz-mcp` inyecta nodos reales del FX Schematic dentro del `.tnz` (limpiables en un clic con `opentoonz_remove_look`):

| Look | Cadena real en `.tnz` | Cuándo usarlo |
| --- | --- | --- |
| `anime_satsuei` | `iwa_BloomFx` + `hsvScaleFx` (`sat 108`) | Estándar anime moderno; usar `strength: 0.22–0.35`. |
| `ghibli` | `iwa_BloomFx` suave + `hsvScaleFx` (`sat 92, val 102`) + `noiseFx` estático | Exteriores diurnos, aula cálida, recuerdos suaves. |
| `klaus` | `bodyHighLightFx` por capa (`multiply` sombra `#6a5a86` + `add` *rim* `#ffcf8a` según `light_angle`) + grano | Planos con fuente lateral fuerte (ventanas, pasillo al atardecer). |
| `painterly` | `inohsvNoiseFx` (moteado pictórico) + `noiseFx` | Planos artísticos, recuerdos o secuencias oníricas. |
| `spider_verse` | `iwa_BarrelDistortFx` (aberración cromática `0.006`) + `posterizeFx` + `saltpepperNoiseFx` | Golpes gráficos, distorsión psicológica o estética cómic. |
| `cartoon_saloon` | `hsvScaleFx` (`sat 85`) + textura fina | Estética editorial / libro ilustrado. |
| `comic` | `posterizeFx` + motas de imprenta | Viñetas estilizadas o insertos gráficos. |

---

## 2. Mapa de Color Script (Presets de `satsuei-grade`)

| Preset | Atmósfera / Hora | Parámetros sugeridos (`bloom` / `vignette` / `grain` / `CA`) |
| --- | --- | --- |
| `morning` | Mañana temprana (`07:15`), aire fresco cyan-blanco | `0.20 / 0.12 / 3 / 0` |
| `afternoon` | Tarde soleada (`15:40`), luz ámbar oblicua | `0.30 / 0.15 / 3 / 0` |
| `dusk` | Atardecer índigo-violeta, sombras largas | `0.25 / 0.25 / 4 / 0` |
| `fluorescentHorror` | Baño/pasillo con tubo frío verdoso y alto contraste | `0.15 / 0.35 / 6 / 1–2` |
| `memory` | Flashback, negros levantados, calidez suave | `0.40 / 0.25 / 5 / 0` |
| `crimsonAccent` | Drenaje de color a gris frío manteniendo énfasis rojo/cálido | `0.15 / 0.40 / 6 / 2` |

---

## 3. Recetas rápidas de terror / tensión (sin plugins extra)

1. **Tubo fluorescente fallando**: renderiza el plano base en OpenToonz → pasa `fluorescent-flicker` (`frequency: "medium"`, `intensity: 0.55`) → añade `satsuei-grade` (`fluorescentHorror`, `vignette: 0.35`, `grain: 6`).
2. **Golpe de susto (*koma-uchi*)**: sobre el MP4 del plano, aplica `impact-flash` en el segundo exacto del corte o apertura (`style: "invert"` o `"bw"`, `frames: 2`).
3. **Desincronización de espejo**: coloca una copia del rig en capa `MIRROR_CHAR` detrás de la máscara del espejo con `opentoonz_set_layer(opacity: 0.78)` y desfasa su exposición `3–6` frames o sustituye solo el cel de ojos/cabeza.
4. **Seguridad visual**: nunca apiles más de 3 destellos de luminancia por segundo ni uses `chromaticAberration > 3` fuera de picos de impacto de `< 1 s`.
