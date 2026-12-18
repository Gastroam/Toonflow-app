---
name: animeOpenToonz
description: "Producción de planos 2D anime tradicionales en OpenToonz dentro de ToonFlow: pipeline real de anime japonés — fondo matte, character sheet, poses importadas, ink→paint→sombra→brillo, animación limitada on 1s/2s/3s con moving holds, cámara multiplano — vía opentoonz-mcp y el nodo opentoonzNode, con gate pre-render bloqueante anti-Flash. Úsala cuando el plano se anima a mano en OpenToonz en vez de generarse con modelos de video; la coordinación sigue en workflow y este skill aporta la mecánica del motor, el proceso de dibujo y el contrato de calidad."
license: "Conocimiento propio de ToonFlow sobre la mecánica de OpenToonz y el puente opentoonz-mcp (konkomaji/opentoonz-mcp, MIT); sin texto de terceros reproducido en sustancia."
---

# Anime OpenToonz — pipeline de animación japonesa tradicional

Especialista de **mecánica + proceso de dibujo**: cómo se construye un plano anime que parezca anime de verdad — no vectores Flash — dentro de OpenToonz, y cómo baja al canvas como clip adoptado. No coordina la producción ni decide la historia.

| Responsabilidad | Skill |
|---|---|
| Coordinación única | `workflow` |
| Narrativa / guion | `script-master` |
| Encuadre, cámara y coreografía | `shot-director` |
| Carácter del movimiento | `motion-designer` |
| Materialización en nodos | `canvas` |
| Mecánica OpenToonz + dibujo anime | **esta skill** |

## La regla de oro (de aquí sale todo lo demás)

**El personaje entra a la escena como material importado, jamás dibujado a mano alzada con primitivas.** Las poses se generan como imágenes (sheet/poses del nodo de imagen) y entran con `opentoonz_import_image`/`opentoonz_import_svg` (trazado o raster según el acabado buscado). Dibujar al personaje con círculos/rectángulos/polígonos sueltos es exactamente el fallo "Flash" auditado el 2026-12-18 (escenas SC01_SH01/SH02): el gate pre-render lo bloquea (`NO_PRIMITIVE_CHARACTERS`), así que no hay camino útil por ahí. `opentoonz_build_character` solo sirve para **blocking** (layout/escala de la figura): su puppet es un cutout genérico de perfil, no un personaje anime final.

## Pipeline completo de un plano

1. **Fondo (matte painting anime)**: genera el BG como imagen (nodo de imagen, estilo gouache/pintura mate) e impórtalo a la capa `BG` raster. El fondo manda en luz, paleta y perspectiva.
2. **Character sheet como material, no como referencia visual**: el sheet aprobado se importa a la escena (trazado para línea editable o raster si el acabado es pictórico). Nunca lo uses "de inspiración" para redibujar: si el personaje no está importado, no existe para el gate.
3. **Poses**: genera o deriva las poses necesarias del plano (in-betweenes incluida la pose clave de cada acción) y impórtalas a las capas del personaje. Una pose por dibujo del xsheet.
4. **Ink → paint → sombra → brillo** (el cel de verdad, por capas separadas):
   - **Ink**: línea limpia con peso variable (`opentoonz_ink_layer` sobre lo importado; trazo con taper, nunca contorno de grosor constante).
   - **Paint**: color plano por zona según paleta del sheet (`opentoonz_paint` o el color ya importado).
   - **Sombra**: capa `SHADOW*` (o `opentoonz_apply_look`) con el segundo tono de cel en la dirección de luz **del fondo** — mínimo dos tonos por superficie (base + sombra). `paint` a secas no es integración de luz.
   - **Brillo**: tercer tono/highlight donde la luz del BG lo pide.
5. **Integración BG↔personaje**: escala y punto de fuga coherentes con el fondo, contacto con el suelo (sombra de contacto), misma dirección de luz y temperatura de color. Un personaje bien dibujado pero con otra luz "flota" sobre el fondo igual de mal que uno primitivo.
6. **Timing y exposición**: reparte los dibujos en el xsheet con `opentoonz_set_exposure`. Disciplina de animación limitada a 24 fps, declarada como `cadence` del nodo:
   - **ones**: un dibujo por frame — sakuga/acción rápida (tope de hold: 24 frames).
   - **twos**: cada dibujo dura 2 frames — diálogo/acción normal (tope: 48).
   - **threes**: cada dibujo dura 3 frames — holds/diálogo pausado (tope: 72).
7. **Holds vivos (moving holds)**: un dibujo mantenido solo es válido si algo se mueve: parpadeo (`opentoonz_blink`), boca (`opentoonz_lip_sync`), respiración/drift sutil (`opentoonz_camera_move`), o cambio de dibujo. **Desplazar un dibujo estático en X/Y no es animación** — es `CARDBOARD_SLIDING` y el gate lo bloquea; caminar se anima con `opentoonz_walk_cycle` o poses.
8. **Cámara multiplano**: paneos/zooms con parallax por capa (`opentoonz_camera_move` con `parallax`) para dar profundidad entre BG/MG/CHAR/FG — la cámara sirve a la acción, sin convertir cada plano en un travelling.
9. **Revisión**: `opentoonz_validate_scene` (incluye el diagnóstico del gate) y `opentoonz_preview_frame` en frames clave. Corrige todo lo que el gate marque **antes** de renderizar.
10. **Render y adopción**: `opentoonz_render` con `cadence` (obligatoria), `characterLayers` si los nombres no son evidentes, y siempre `targetRelativePath` (`assets/<nodeId>/shot_<ts>.mp4`).

## El gate pre-render (bloqueante, en código)

`opentoonz_render` verifica journal+estado de la escena antes de llamar a `tcomposer`. Si viola algo, devuelve `RENDER_BLOCKED` con códigos — corrige la causa y reintenta; el gate no se negocia:

| Código | Qué bloquea | Corrección |
|---|---|---|
| `NO_PRIMITIVE_CHARACTERS` | Personaje construido solo con primitivas (rect/polygon/circle…) sin `import_image`/`import_svg` de poses. Aplica a toda capa no-`BG*`/`SHADOW*`/`FX*` con dibujos (incl. una capa `MG` que haga de personaje). | Importa poses/sheet reales a la capa del personaje. |
| `DEAD_HOLD` | Mismo dibujo >48 frames sin cambio/blink/lip_sync/cámara; o >120 frames sin cambio de dibujo/blink/lip_sync **aunque haya cámara**. `set_keyframe` no exime. | Poses nuevas, blink, lip_sync o cámara dentro de los topes. |
| `CARDBOARD_SLIDING` | Traslación >30 px de la capa con un único dibujo. | `opentoonz_walk_cycle` o secuencia de poses. |
| `CADENCE_MISMATCH` | Hold sin movimiento que supera el tope de la cadencia declarada (ones 24 / twos 48 / threes 72). | Reparte los dibujos según la cadencia o usa moving holds. |
| `MISSING_BASE_LAYERS` | Falta BG con contenido, personaje legítimo importado, o integración (apply_look **o** capa `SHADOW*`/`FX_*`; paint solo no cuenta). | Completa fondo, personaje importado e integración de luz. |

## Orden de capas y jerarquía

`BG → MG → CHAR → SHADOW/FX → FG`. Personajes con pegs para jerarquías (cabeza→torso→extremidades) cuando haya articulación; el padre de una capa importada de cuerpo entero puede ser `Table` si no hay articulación prevista. Las capas posteriores se dibujan encima: el orden no es decorativo, es el acabado.

## Adopción y preservación

El MCP escribe en su propio `renders/<scene>/` y borra los frames en cada render: adopción inmediata con `targetRelativePath` obligatorio para conectar la salida `video` del nodo (o `node:setOpenToonzOutput` si se renderizó fuera). Las escenas `.tnz` y niveles `.pli` quedan en el sandbox para edición manual en el GUI; no regeneres una escena existente para corregir un plano — reabre, ajusta y re-renderiza.

## Checklist anti-Flash (autochequeo antes de renderizar)

- [ ] El personaje entró **importado** (sheet/poses), con ink de peso variable, rostro y manos resueltos — nada de primitivas sueltas.
- [ ] Mínimo dos tonos de cel por superficie y luz coherente con el BG (sombra de contacto incluida).
- [ ] Ningún hold supera su tope de cadencia sin blink/lip_sync/cámara; nada de holds de un dibujo en todo el plano.
- [ ] Caminar/actuar = poses o `walk_cycle`, nunca desplazamiento de un dibujo estático.
- [ ] `opentoonz_validate_scene` limpio de violaciones del gate y preview revisado en frames clave.
