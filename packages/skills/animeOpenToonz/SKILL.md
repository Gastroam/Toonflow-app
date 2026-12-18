---
name: animeOpenToonz
description: "Producción de planos 2D anime tradicionales en OpenToonz dentro de ToonFlow: escenas .tnz reales vía opentoonz-mcp (capas vectoriales, xsheet, timing on 1s/2s/3s, cámara, render tcomposer) y el nodo opentoonzNode del canvas. Úsala cuando el plano se anima a mano en OpenToonz en vez de generarse con modelos de video; la coordinación sigue en workflow y este skill solo aporta la mecánica del motor y el puente con el canvas."
license: "Conocimiento propio de ToonFlow sobre la mecánica de OpenToonz y el puente opentoonz-mcp (konkomaji/opentoonz-mcp, MIT); sin texto de terceros reproducido en sustancia."
---

# Anime OpenToonz — animación 2D tradicional en OpenToonz

Especialista de **mecánica de motor**: cómo se construye, temporiza y renderiza un plano anime dentro de OpenToonz, y cómo baja ese plano al canvas como clip adoptado. No coordina la producción ni decide la historia.

| Responsabilidad | Skill |
|---|---|
| Coordinación única de la producción | `workflow` |
| Narrativa / guion | `script-master` |
| Encuadre, cámara y coreografía | `shot-director` |
| Carácter del movimiento | `motion-designer` |
| Materialización en nodos | `canvas` |
| Mecánica OpenToonz + puente | **esta skill** |

## Cuándo usarla (y cuándo no)

Úsala cuando el plano es **animación 2D tradicional por capas** (dibujo vectorial/raster, xsheet, pegs, cámara de satsuei) y el resultado debe ser una escena `.tnz` editable, no solo un MP4 generado. Las rutas R1 (Remotion), R2 (Google Flow), R3 (TrumanMap), R4 (Still-to-Film) y R5 (híbrida) de `workflow` siguen siendo las vías para el resto de planos; OpenToonz es una ruta de realización más, elegida por plano, no un sustituto global.

## Superficie de herramientas

El plugin de servidor `opentoonz` (puente `uvx opentoonz-mcp`) expone herramientas `opentoonz_*` al Canvas Agent y al agente interno del nodo: diagnóstico (`opentoonz_info`), escenas (`opentoonz_create_scene`, `opentoonz_list_scenes`, `opentoonz_set_scene_settings`, `opentoonz_scene_context`), construcción (`opentoonz_add_layer`, `opentoonz_set_parent`, `opentoonz_draw`, `opentoonz_import_image`, `opentoonz_import_svg`), timing (`opentoonz_set_exposure`, `opentoonz_set_keyframe`, `opentoonz_camera_move`, `opentoonz_lip_sync`, `opentoonz_blink`), revisión (`opentoonz_preview_frame`, `opentoonz_validate_scene`) y `opentoonz_render`.

En el canvas, el nodo **`opentoonzNode`** materializa un plano: entradas `script` (STRING) y `ref` (IMAGE), salida `video` (VIDEO). Su botón renderiza vía el agente interno del host (`singleAgent`) con esas mismas herramientas; el Canvas Agent puede actuar sobre el nodo con `node:renderOpenToonzScene` (disparar) y `node:setOpenToonzOutput` (asignar un MP4 ya adoptado a la salida).

## Flujo de un plano (24 fps)

1. **Escena**: `opentoonz_create_scene` a 24 fps con el nombre estable del plano (`shot_<ts>`), o reabre la existente con `opentoonz_scene_context`.
2. **Capas en orden BG → MG → CHAR → FG** (las posteriores se dibujan encima). Fondo como capa raster/importada o formas simples; personajes en capas vectoriales propias con pegs para jerarquía.
3. **Contenido antes que timing**: cada capa lleva dibujos (`opentoonz_draw`, `opentoonz_import_image`, `opentoonz_import_svg`) en los frames que ocupa.
4. **Exposición en el xsheet** con `opentoonz_set_exposure` (run-length, ej. `1x6 2x6 0x2`). Disciplina anime limitada, como punto de partida expresivo — no como regla ciega:
   - **on 2s** (cada dibujo dura 2 frames): diálogo y acción normal.
   - **on 1s** (un dibujo por frame): sakuga y acción rápida.
   - **on 3s** (cada dibujo dura 3 frames): holds y diálogo pausado.
   El timing elegido se declara en el nodo (`twos`/`ones`/`threes`) y manda sobre la plantilla.
5. **Movimiento**: keyframes con `opentoonz_set_keyframe` (capas, pegs, `camera`), cámara con `opentoonz_camera_move` (pan/zoom/parallax por capa), boca con `opentoonz_lip_sync` y parpadeos con `opentoonz_blink` cuando apliquen.
6. **Revisión**: `opentoonz_validate_scene` y `opentoonz_preview_frame` en los frames clave antes del render definitivo.
7. **Render y adopción** (ver abajo).

## Regla del guard del MCP (obligatoria)

`opentoonz_render` **rechaza escenas vacías**: ninguna capa con dibujo expuesto en el xsheet ⇒ nada que renderizar. El orden correcto es siempre **nivel + contenido + exposición** y solo después validar/renderizar. Si el render falla por vacío, el arreglo es construir la capa/dibujo/exposición que falta — nunca reintentar el mismo render ni rodear el guard con herramientas externas.

## Adopción del MP4 en el workspace

El MCP escribe **siempre** en su propio `renders/<scene>/` y **borra los frames en cada render**. Por eso todo render lleva `targetRelativePath` (`assets/<nodeId>/shot_<ts>.mp4`): el wrapper copia el archivo al workspace al terminar y devuelve `{ url, mimeType: "video/mp4", scene, sourcePath }`. Reglas:

- Pasa siempre la ruta destino al usar el nodo o al renderizar para un nodo concreto; el retorno `url` es la salida `video` del nodo.
- Si renderizaste fuera del flujo del nodo, conecta el resultado con `node:setOpenToonzOutput` en vez de copiar a mano.
- Copia/adopta **antes** de cualquier re-render de la misma escena (los frames previos se borran).
- Verifica el adoptado: duración ≈ frames/24 s y metadatos (ffprobe); un MP4 de 0 frames no es un plano.

## Preservación para edición manual

Las escenas `.tnz` y los niveles `.pli` quedan en el proyecto sandbox del MCP (`~/.config/OpenToonz/stuff/sandbox`) para abrirlos en el GUI de OpenToonz y retocar a mano. No regeneres una escena existente para corregir un plano: reabre con `opentoonz_scene_context`, ajusta capas/timing y re-renderiza; los demás planos y clips adoptados no se invalidan.
