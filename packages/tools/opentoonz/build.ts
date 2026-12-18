import { createToolConfig } from "@toonflow/tools-scaffold";

await createToolConfig({
  name: "opentoonz",
  displayName: "OpenToonz MCP",
  description: "Puente con uvx opentoonz-mcp (konkomaji): escenas 2D anime reales en OpenToonz — capas vectoriales, xsheet, cámara y render a MP4 adoptado en el workspace.",
  prompt: `Usa las herramientas opentoonz_* para producción 2D anime en OpenToonz (24 fps). Disciplina de timing: on 2s en diálogo/acción normal, on 1s (ones) en sakuga/acción rápida, on 3s (threes) en holds y diálogo pausado. Orden de capas: BG → MG → CHAR → FG.
Regla del guard del MCP: nunca renderices una escena vacía. Antes de validate/render crea siempre capa con contenido (draw, import_image o import_svg) y su exposición en el xsheet (set_exposure).
Al renderizar pasa siempre targetRelativePath con assets/<nodeId>/... para que el MP4 se adopte copiado al workspace (el MCP escribe en su propio renders/ y borra los frames en cada render), y cadence (ones/twos/threes) según el timing del plano: es obligatorio y un gate pre-render bloqueante lo verifica contra el xsheet real (personajes de primitivas, holds muertos >48 frames, desplazamiento de un dibujo estático y falta de integración BG/personaje/sombra bloquean el render con códigos NO_PRIMITIVE_CHARACTERS, DEAD_HOLD, CARDBOARD_SLIDING, CADENCE_MISMATCH y MISSING_BASE_LAYERS). El personaje final entra como import_image/import_svg de poses generadas o del sheet; build_character es solo para blocking. Preserva las escenas .tnz y los niveles .pli para edición manual posterior en OpenToonz.`,
  author: "ToonFlow LATAM",
  github: "https://github.com/konkomaji/opentoonz-mcp",
  configRules: [
    { type: "input", field: "uvxPath", title: "Ruta de uvx", value: "uvx" },
    { type: "input", field: "opentoonzHome", title: "OPENTOONZ_HOME (carpeta con tcomposer)", value: "~/.local/opt/opentoonz-1.8/squashfs-root/bin" },
    { type: "input", field: "opentoonzStuff", title: "OPENTOONZ_STUFF (vacío = autodetección)", value: "" },
    { type: "input", field: "otmcpWork", title: "OTMCP_WORK", value: "~/.local/share/opentoonz-mcp" },
  ],
}, import.meta.url);
