# NEX-1 — Native Workspace Execution & Production Runtime

> Rama `feature/nex-1-native-workspace-execution` desde `db9ac245` (GF-MUS-4a; el SHA de master citado en la orden, `83ce865d…`, no existe en este clon — reconciliar antes del merge). Sin gasto, sin tocar instalaciones activas, CTX-2 ni proveedores multimedia.

## A. Auditoría de contratos (punto de partida)

- **Herramientas del agente**: plugins ToolScaffold (`createTools(context)`) registrados en `createAgentTools`; el contexto host (`ToolContext`) expone `sandbox`, `ffmpeg`, `media`, `canvas`, `skills`, etc. El patrón reutilizable es el del sandbox: contexto host en el servidor + plugin fino en `packages/tools/*` que solo declara esquemas y delega.
- **Sandbox**: QuickJS + CPython WASM en proceso hijo, FS en memoria, sin red, timeout ≤60 s, exports explícitos al workspace. Se preserva intacto.
- **Workspace FS**: `resolveWorkspacePath`/`isWithin` + locks por ruta + snapshots con revisión (base de la interoperabilidad I).
- **Subprocesos existentes**: ffmpeg nativo (worker), proveedores MCP stdio, `Bun.spawn` en preview/googleFlow (con `taskkill /T` en Windows). No había manager de ejecución genérico, jobs persistentes de producción ni descubrimiento de toolchain.
- **Modos de runtime**: escritorio/local vs multi-tenant web (`modelGateway.enabled()`); la ruta de generación ya bifurca por ese flag — NEX-1 lo reutiliza como frontera dura.

## B–F. Manager, modos, jobs y herramientas

- **Manager** (`apps/server/src/utils/nativeExecution/manager.ts`): `spawn` estructurado (ejecutable + args) o shell explícito (`/bin/bash -lc`, nunca interpolación implícita), cwd validado dentro del workspace, env depurado por construcción, stdin opcional, timeout opcional por job (sin el tope del sandbox), cancelación por grupo de procesos (SIGTERM→SIGKILL a los 3 s), streaming a log persistente (tope 32 MiB, resto sigue sin registrarse), exit code/señal/duración registrados.
- **Modos** (C): `nativeWorkspace` real con **bubblewrap**: solo `/usr` ro + binds mínimos del loader, workspace bind, `--unshare-user/ipc/pid/uts`, `--unshare-net` salvo autorización expresa, tmpfs `/tmp`, `/proc`+`/dev` mínimos, HOME del proyecto (`.toonflow/nativeHome`), hostname propio. No es una validación de cwd: si bwrap no existe o el sondeo real falla (p. ej. user namespaces deshabilitados), el modo **falla cerrado** con mensaje accionable — nunca degrada en silencio a ejecución sin aislamiento. `trustedHost`: permisos reales del usuario (nunca root ni elevación automática), igualmente con env mínimo por construcción.
- **Autorización** (host, revocable, no escribible por el agente): `settings.nativeExecution` — `enabled`, `trustedHostEnabled`, `defaultMode`, `allowShell`, `allowNetwork`, `trustedExecutables[]`, `envPassthrough[]` (Trusted Host; claves con pinta de secreto ignoradas siempre), `additionalBinds[]` (paths absolutos ro en Native Workspace) y `projectGrants{workspacePath→{mode, executables, allowAllExecutables, allowShell, allowNetwork}}`. Solo se escribe vía rutas con aserciones locales (`assertAppRequest` + `assertLocalWorkstation`) y 403 en multi-tenant. Sin grant del ejecutable/shell, la ejecución se rechaza **antes** de crear proceso.
- **Jobs persistentes** (E): estados `queued|running|succeeded|failed|cancelled|interrupted`; metadatos en `<data>/nativeExecution/jobs.json` (máx. 200) y logs en `logs/<id>.log`. Al arrancar, todo `running/queued` persistido sin proceso en memoria pasa a `interrupted` y **nunca se relanza** (resultado desconocido). SIGTERM/SIGINT del servidor terminan los grupos activos. Las salidas declaradas (`outputs`) se validan tras acabar: existen, son fichero, tamaño — dentro del workspace.
- **Herramientas** (F, plugin `packages/tools/nativeExecution/`): `nativeEnvironment` (descubre bun/node/npm/npx/python3/uv/uvx/ffmpeg/ffprobe/git con ruta y versión reales, más estado de aislamiento), `nativeRun`, `nativeJobStart`, `nativeJobStatus`, `nativeJobLogs` (offset/tail paginado, máx. 256 KiB por lectura), `nativeJobCancel`, `nativeJobList`. Resultados estructurados JSON; colas acotadas (32 KiB) y reconstruidas desde el log persistido para jobs terminados. Sin contexto (remoto/multi-tenant o sin workspace) el plugin no registra ninguna herramienta.
- **Red/credenciales** (H): `nativeWorkspace` nunca hereda `process.env` (PATH fijo, HOME del proyecto, LANG, TMPDIR); claves con patrón secret* rechazadas también si el agente intenta inyectarlas vía `env`. `trustedHost` parte de un mínimo (PATH/HOME/LANG/TZ) + solo las claves que el propietario liste en `envPassthrough`. Los subprocesos heredan el mismo entorno ya depurado; ninguna concesión se puede auto-otorgar un proceso hijo.

## G. UX

Panel «原生执行 Native Execution» en Ajustes > General (ES/EN vía locales; resto de locales con fallback): interruptor maestro, modo por defecto, switches Trusted Host (con aviso de permisos reales)/Shell/Red, listas de ejecutables/env/binds, CRUD de autorizaciones por proyecto, toolchain descubierta en vivo con estado de aislamiento, y lista de jobs con estado, duración, cancelación y visor de log (cola). Cada job conserva comando, workspace, modo y alcance usado. Rutas: `GET/PUT /api/nativeExecution/{get,save}`, `GET /api/nativeExecution/{jobs,jobLogs,environment}`, `POST /api/nativeExecution/jobCancel`.

## I–J. Interoperabilidad y preservación

Los outputs validados se conectan con las herramientas de nodos/activos existentes (p. ej. un vídeo renderizado → entrada del Soundtrack Node); no se edita el JSON del canvas. Skills actualizadas (`canvas/SKILL.md`, `musicalDirection.md`) con el enrutado sandbox / herramienta especializada / nativo / MCP. Sandbox, FFmpeg/Media, Google Flow, Flow Music, Soundtrack, CTX-2 y la recuperación de tareas multimedia quedan intactos; NEX-1 es opt-in (deshabilitado por defecto) y los proyectos existentes abren sin migración.

## Cualificación (offline + HTTP local, sin créditos)

- **Manager** (workspace temporal fuera del repo): descubrimiento real (bun 1.4.5, node v24.15.0, ffmpeg 6.1.1…); rechazos correctos sin ejecutar (deshabilitado, ejecutable no autorizado, shell sin `allowShell`, Trusted Host sin habilitar); shell Trusted Host escribe y verifica el fichero real en el workspace; la variable secreta de prueba **no** aparece en el entorno del hijo; job en background con cancelación SIGTERM efectiva y estado persistido; paginación de logs por offset/tail; `outputs` verificados (existe/tamaño).
- **HTTP** (servidor standalone, data dir temporal): `environment` devuelve el descubrimiento real; `save` persiste la política y `get` la relee; `jobs` lista; errores accionables para job inexistente; save inválido → 400; sin cabecera de workstation local → 403. La batería cazó y corrigió un bug de montaje de rutas (`0563e7a3`: handlers en `/`).
- **Raíz**: `typecheck` ✔ (incluye el nuevo paquete de herramientas), `build` ✔, `git diff --check` ✔.

**Limitación declarada**: el entorno de este agente bloquea los user namespaces (`unshare -Umr` y bwrap fallan al crear el uid map), así que el camino bubblewrap queda cualificado por construcción/sonda/fallo-cerrado, no por ejecución aislada con éxito en esta máquina; en un Ubuntu de escritorio normal la sonda lo habilita automáticamente. La interacción visual del panel sigue la misma limitación de GUI headless de fases anteriores.

## Estado

- Commits: núcleo `7f32c4b9`, UI/skills `98dbbf19`, fix de rutas `0563e7a3` (+ este informe).
- Pendiente de tu orden: merge a master (reconciliando el SHA base) y aceptación en tu escritorio (activar en Ajustes, autorizar un ejecutable y lanzar un primer `nativeRun`/`nativeJobStart`).
