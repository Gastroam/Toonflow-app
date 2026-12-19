# OpenToonz MCP (`@toonflow/tool-opentoonz`)

Puente servidor entre ToonFlow y `uvx opentoonz-mcp` (konkomaji/opentoonz-mcp):
un proceso persistente por singleton de módulo habla JSON-RPC 2.0 por stdio
con el servidor MCP, que a su vez renderiza con el `tcomposer` de OpenToonz.

## Configuración

| Campo | Default | Nota |
|---|---|---|
| `uvxPath` | `uvx` | Ejecutable uvx que lanza el paquete `opentoonz-mcp`. |
| `opentoonzHome` | `~/.local/opt/opentoonz-1.8/squashfs-root/bin` | Carpeta que contiene `tcomposer` y `OpenToonz` (AppImage 1.8 extraído). Sin shim ni `LD_LIBRARY_PATH`: el binario es autocontenido. |
| `opentoonzStuff` | `""` | Vacío no setea `OPENTOONZ_STUFF` (el MCP autodetecta `~/.config/OpenToonz/stuff`). |
| `otmcpWork` | `~/.local/share/opentoonz-mcp` | Datos del MCP: estado y `renders/<scene>/`. |

Las rutas se expanden con `~` en `validateConfig` y el hijo `uvx` recibe un
entorno scrubbeado (`PATH`, `HOME`, locale, las variables de display de la
sesión —`tcomposer` es Qt/xcb y aborta sin ellas—, `OPENTOONZ_HOME`,
`OTMCP_WORK` y opcionalmente `OPENTOONZ_STUFF`).

## Herramientas expuestas

`opentoonz_info`, `opentoonz_scene_context`, `opentoonz_create_scene`,
`opentoonz_list_scenes`, `opentoonz_set_scene_settings`, `opentoonz_add_layer`,
`opentoonz_set_parent`, `opentoonz_draw`, `opentoonz_import_image`,
`opentoonz_import_svg`, `opentoonz_set_exposure`, `opentoonz_set_keyframe`,
`opentoonz_camera_move`, `opentoonz_lip_sync`, `opentoonz_blink`,
`opentoonz_preview_frame`, `opentoonz_validate_scene`, `opentoonz_render`,
`opentoonz_style_guide`, `opentoonz_list_looks`, `opentoonz_apply_look`,
`opentoonz_anatomy_reference`, `opentoonz_build_character`,
`opentoonz_ink_layer`, `opentoonz_paint` y `opentoonz_walk_cycle`.

## Gate pre-render (bloqueante)

`opentoonz_render` exige `cadence` (`ones|twos|threes`) y, antes de invocar a
`tcomposer`, verifica journal+state de la escena en `OTMCP_WORK`. Violaciones →
error `RENDER_BLOCKED` con códigos: `NO_PRIMITIVE_CHARACTERS` (personaje solo con
primitivas sin import de poses; heurística sobre toda capa no-BG/SHADOW/FX o
`characterLayers` explícito), `DEAD_HOLD` (>48 frames sin cambio/blink/lip_sync/
cámara; >120 aun con cámara; `set_keyframe` no exime), `CADENCE_MISMATCH`
(topes 24/48/72), `CARDBOARD_SLIDING` (>30 px con un solo dibujo) y
`MISSING_BASE_LAYERS` (BG, personaje legítimo e integración vía `apply_look` o
capa `SHADOW*/FX_*`; `paint` solo no cuenta). `build_character` es solo blocking:
no cuenta como fuente legítima (smoke visual 2026-12-18).

Si se pasa `shotSheet` (texto íntegro de la hoja de exposición, skill §6 +
`references/motionConstruction.md`), el gate difiere además la hoja contra la
escena: `SHEET_MISMATCH` si la `cadence` declarada en la hoja no coincide con la
del render, si una capa expone menos dibujos distintos que su
`LAYER <capa> minDrawings <n>`, o si `SECONDARY: required` no tiene evidencia
(capa `SHADOW*`/`FX_*`, `blink`, `lip_sync` o `camera_move`).

## Decisiones

- **Transporte**: cliente JSON-RPC 2.0 mínimo sobre `Bun.spawn`. El transporte
  stdio del SDK MCP instalado está pensado para Node (`child_process`); este
  plugin corre en Bun y el protocolo necesario son 4 métodos.
- **NEX**: `context.nativeExec` solo ofrece jobs one-shot, no sesiones stdio
  persistentes. Si está presente se valida la autorización local del
  propietario (`discover().ownerAuthorized === false` bloquea); el singleton
  persistente lo lanza el propio plugin (código servidor confiable, mismo
  patrón que el plugin browser) con limpieza en SIGTERM/SIGINT/exit.
- **Render**: el MCP siempre escribe en `$OTMCP_WORK/renders/<scene>/` y borra
  los frames en cada render; `opentoonz_render` copia el archivo al workspace
  de inmediato al terminar.
