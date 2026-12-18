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
`opentoonz_preview_frame`, `opentoonz_validate_scene` y `opentoonz_render`
(esta última con adopción automática al workspace vía `targetRelativePath`).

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
