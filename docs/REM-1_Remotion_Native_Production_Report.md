# REM-1 — Remotion Native Production Integration (modular clip architecture)

> Rama `feature/rem-1-remotion-native-production` desde el candidato NEX-1 `997a96c8`, con la enmienda modular incorporada desde el diseño: la unidad fundamental es el **clip independiente** (~5–6 s como valor creativo habitual, no límite del motor); la producción completa es el ensamblado de clips aprobados + audio, no un composition monolítico. Sin créditos, sin ElevenLabs, sin empaquetado, sin tocar GF-MUS/CTX-2/sandbox. Cualificaciones persistentes en `/tmp/opencode/rem-residual/` (`rem1-qual.ts`, `rem2-qual.ts`, `rem1-asm-debug.ts`).

## A. Runtime y licencia

Remotion **4.0.550** (última estable verificada en el registro npm) con `remotion`, `@remotion/cli`, `@remotion/bundler`, `@remotion/renderer`, React 19.2 + TypeScript 5.9, versiones coherentes entre paquetes Remotion. El render corre con **Node.js** (no se asume compatibilidad Bun sin cualificar; Bun queda para el host ToonFlow). Dependencias **por proyecto** dentro del workspace (nada global; nada empaquetado en la distribución de ToonFlow): cada proyecto comparte una única instalación/lockfile para todos sus clips. Licencia Remotion: el uso local de un estudio unipersonal encaja en el nivel gratuito (empresas de más de 3 empleados requieren licencia de empresa); como las dependencias no se redistribuyen dentro de ToonFlow, la distribución pública no queda contaminada — si el .deb embebiera proyectos con node_modules, habría que revisar la licencia de empresa antes.

## B. Integración con NEX-1 (sin segundo gestor de procesos)

Todo render, still, instalación y Studio pasa por el **Native Execution Manager** existente (jobs persistentes, logs paginados, cancelación por scope systemd, outputs validados). Preferencia Native Workspace; **sin cambio automático a Trusted Host**. Chromium se descarga con `ensureBrowser()` de `@remotion/renderer` dentro del proyecto (red solo durante la instalación/first-render autorizada); las comunicaciones del renderer son locales (serveUrl por fichero/puerto efímero de render). No se desactivan protecciones del navegador: el render cualificado aquí corrió sin flags de sandbox manuales en modo Trusted (este entorno bloquea user namespaces, ver Limitaciones); en Native Workspace real Chromium dispone de su sandbox dentro del user namespace de bwrap. Si una dependencia exige red o binds adicionales, el error es accionable y la autorización la concede el propietario por las vías NEX-1 existentes.

## C–D. Contrato de proyecto y render (API oficial)

Estructura `remotion/<id>/` (package.json, tsconfig, remotion.config.ts, `src/` con `clips/` y componentes compartidos, `scripts/render.mjs`, `renders/`, `production.json`). No se impone a proyectos importados: cualquier proyecto válido con su `production.json` de registro funciona; los compositions se descubren desde el registro (sin ejecutar código en el host) y `Root.tsx` se regenera desde él (`syncRoot`).

El script de render usa las APIs oficiales v4: `bundle()` (con reutilización por revisión: `.remotion-bundle/<hash>` + marcador; la segunda render con la misma revisión lo reutiliza, verificado en logs `BUNDLE-REUSE`), `getCompositions()`, `selectComposition()`, `renderMedia()` (h264, rango de fotogramas, concurrencia, scale, quality, progreso `PROGRESS %` a los logs) y `renderStill()` — ojo: en 4.0.550 `renderStill` usa la opción `output`, no `outputLocation` (corregido tras cualificar). Cada render queda registrado en `production.json` con jobId, revisión de código (hash de src+config+package.json), ruta de salida y parámetros; las salidas se nombran por clip+revisión y **no sobrescriben** resultados adoptados (el re-render selectivo escribe fichero nuevo). Sin límites artificiales de duración/resolución/fps: los topes son los del runtime y los recursos.

## E+G. Remotion Clip Node y herramientas del agente

Nodo nativo `remote-remotionNode` (arquitectura existente, sin tipos de conexión nuevos): entrada múltiple STRING/IMAGE/AUDIO/VIDEO/FILE, salidas VIDEO/IMAGE(still)/FILE(manifiesto). Muestra proyecto, selector de clip (resolución/fps/frames), revisión, props JSON, modo de ejecución, controles Render/Still/Studio/Cancelar y progreso por sondeo. El código de las composiciones **nunca** se ejecuta en la UI privilegiada: el nodo solo llama rutas del servidor, que ejecutan vía NEX-1. Herramientas de nodo: `getClipConfig`, `setClipConfig`, `listClips` (vía getProject), `renderClip`, `renderStill`, `getRenderStatus`, `cancelRender`, `studioStart/Stop/Status`. Herramientas de agente (plugin `remotion`, misma puerta de sesión local positiva que NEX-1): `remotionDiscover`, `remotionCreateProject`, `remotionListProjects`, `remotionGetProject`, `remotionSyncRoot`, `remotionRenderClip`, `remotionJobStatus`, `remotionCancelRender`, `remotionStudioStart/Status/Stop`, `sequenceAssemble`.

## F. Studio

Studio como trabajo administrado NEX-1 (scope systemd): inicio con puerto libre elegido, URL `http://localhost:<puerto>` para el propietario, estado/stop/cancelación con limpieza del scope (cualificado: HTTP alcanzable, parada limpia, puerto cerrado, sin huérfanos). En Native Workspace el loopback exige compartir red del host solo para 127.0.0.1 (`allowNetwork` de la política; el error sin autorización es explícito). Preview interactiva ≠ render definitivo, y así se documenta en herramientas/UI.

## I. Interoperabilidad

Clips Remotion, Omni/Veo e importados son unidades equivalentes para el **Sequence Assembly Node** (`remote-sequenceAssemblyNode`, nuevo y aditivo tras evaluar lo existente: videoNode solo corta/concatena un único activo, no ensambla entradas múltiples ordenadas). Orden explícito en datos (nunca coordenadas), trim por clip, normalización de resolución/fps, cut o xfade con offsets declarados, salida versionada sin regenerar fuentes; el ensamblado es **solo visual** (`-an`) y el audio se añade con el Soundtrack Node — sin duplicar pistas, sin sustituir el mixer existente. Los activos se refieren por rutas reales de workspace verificadas tras cada render (`outputs` de NEX-1).

## J. Instrucciones

Skills actualizadas: sección de ruta programática por clips en `canvas/SKILL.md`, nuevo método `workflow/references/methods/remotionProduction.md` (cuándo Remotion vs generativo vs combinado; S0–S7 con la ruta programática; continuidad temporal global; recuperación de errores) y referencia cruzada en `videoProduction.md`. No se instalaron skills globales ni se tocaron preferencias personales. La evaluación de “skills oficiales de Remotion” queda como trabajo posterior (REM-2): la presente integración documenta el contrato propio versionado con el código.

## K. Compatibilidad

Aditivo y opcional: sin Remotion instalado los proyectos existentes no cambian; nodos/contratos previos intactos (solo se añaden dos tipos y rutas bajo `/api/remotion/*` y `/api/sequenceAssembly/*`, con las aserciones locales existentes). Sin migración de canvases.

## L/M. Cualificación ejecutada (resultados reales)

**REM-Q1/Q2/Q3** (script `rem1-qual.ts`): proyecto compartido creado; instalación autorizada en el proyecto; still programático (frame 45); render completo 1280×720@30 (5,0 s ffprobe); re-render con props distintas reutilizando bundle (`BUNDLE-REUSE`) y preservando el primer resultado; Studio arrancado/verificado HTTP/detenido sin huérfanos.

**Cualificación modular** (`rem2-qual.ts`): 8 clips independientes (7 con componente compartido `Ball` + 1 EndCard) renderizados por separado en un proyecto; modificación selectiva de Clip3 (nueva salida, **hashes de los otros 7 intactos**); clip vertical **1080×1920@60** verificado con ffprobe; cancelación de un render largo → estado `cancelled` con **0** procesos chrome-headless-shell residuales; reordenación y sustitución de un clip por un activo existente en el ensamblado **sin regenerar** (duración exacta 42,500 s = suma declarada); cama de narración continua sobre las fronteras + mezcla Soundtrack → final 42,5 s con streams video+audio; reapertura del proyecto con registro intacto (10 clips, 11 renders).

**HTTP**: rutas `discover/createProject/listProjects` verificadas contra servidor standalone (200 con cabecera local; 403 sin ella y fuera de la raíz de workspaces — frontera existente respetada).

**Limitaciones declaradas**: (1) el perfil bubblewrap completo sigue sin poder ejecutarse en este entorno (user namespaces bloqueados: la sonda falla cerrado); Chromium dentro de Native Workspace queda por demostrar en tu escritorio — los renders de esta cualificación corrieron en Trusted Host autorizado por la política de prueba. (2) La conexión GUI canvas→Soundtrack (pasos de clic) no es ejecutable headless aquí: los artefactos quedan listos en el workspace de cualificación y el flujo está cualificado por servicios/rutas/herramientas; la aceptación interactiva es tuya en el escritorio. (3) xfade: los offsets se calculan desde duraciones declaradas por trim; sin trim completo el filtro falla de forma accionable (cut es la vía por defecto). (4) El nodo usa `fetch` same-origin a `/api/remotion/*` (webview desktop/localhost), coherente con las aserciones de workstation ya existentes.

## Estado

- Commits REM-1: `85030573` (servicio, rutas, herramientas, nodos, skills) + correcciones de cualificación (still `output`, ensamblado) + este informe. SHA definitivo en el commit del informe.
- Detenido en **REM-1 — Native Programmatic Production Acceptance**: sin merge, sin empaquetado, sin ElevenLabs. Siguiente prueba en tu escritorio: la animación 1080p pedida al agente con este runtime (Native Workspace primero; si la sonda bwrap de tu Ubuntu confirma, Chromium también renderizará aislado).

## Adenda de cierre (Carta §8/§10, sobre `54676afb`)

- **Ciclo de vida de eliminación**: `removeProject` (servicio + ruta + herramienta `remotionRemoveProject` + botón con confirmación en el nodo) exige `confirm: true`; detiene Studio, cancela los trabajos del proyecto y borra solo su directorio (contención por ruta real verificada). Sin confirmación: rechazo sin tocar nada.
- **Cualificación rem3** (`/tmp/opencode/rem-residual/rem3-qual.ts`, sobre el proyecto modular): xfade con trims declarados → 5,5 s exactos (3+3−0,5); dos renders **concurrentes** correctos; fallo parcial (fuente de EndCard corrupta) → render `failed` limpio sin salida y con los outputs ajenos intactos (hash), recuperación al restaurar la fuente → render correcto; eliminación con Studio en marcha → rechazada sin confirmación, ejecutada con confirmación, puerto cerrado y proyecto modular intacto.
- **Carta adoptada**: `docs/ToonFlow_Latam_Production_Architecture_Charter.md` (`54676afb`) rige desde ahora toda integración nueva; la evaluación de cumplimiento §1–§12 quedó registrada en el propio documento.
