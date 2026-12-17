# NEX-1a — Execution Boundary & Production Qualification

> Rama `feature/nex-1-native-workspace-execution`. Sin merge, sin empaquetado, sin tocar instalaciones ni configuración personal del propietario. Cualificaciones reproducibles fuera del repo en `/tmp/opencode/nex1a-qual.ts` y `/tmp/opencode/nex1a-prod.ts` (las normas del repo prohíben módulos de pruebas en el código; los scripts quedan referenciados, no commiteados).

## A. Reconciliación de baseline

`git fetch origin master` trajo `83ce865d` (merge de GF-MUS-4/4a). Merge local en la rama (`d9b0847f`), sin force push: el candidato NEX-1 `8e60b82b` queda preservado en la historia y `83ce865d` es ancestro verificado.

## B. Aislamiento del lanzador host

El spawn de bwrap usa **solo** entorno host mínimo (`PATH=/usr/bin:/bin`, `LANG`); las variables de aplicación entran exclusivamente por `--setenv` tras establecer binds/unshare. Las claves que controlan loader/resolución (`PATH`, `HOME`, `TMPDIR`, `SHELL`, `LD_*`, `DYLD_*`, `BUBBLEWRAP_*`) se **rechazan** si el agente intenta fijarlas, y las críticas se re-fijan desde valores del host tras aplicar el resto. cwd/HOME se validan por **ruta real** (`realpath`): un cwd symlink que sale del workspace se rechaza. La preparación aislada no escribe fuera del workspace (el HOME nativo vive en `.toonflow/nativeHome` del proyecto); el registro de jobs del host escribe solo en el directorio de datos propio.

## C. Identidad efectiva de ejecutables

Se resuelve la ruta real (symlinks incluidos) **antes** de autorizar y se clasifica: `system` (dirs de toolchain), `userHome`, `project`, `external`. El basename solo autoriza `system`; un binario del proyecto llamado como una herramienta del sistema **no** queda autorizado por basename (cualificado), y los grants de proyecto pueden autorizarlo por ruta relativa/absoluta explícita. En Native Workspace, un ejecutable fuera de la frontera visible (p. ej. `bun` en `~/.bun/bin` sin binds) se rechaza con el motivo exacto. Documentado en herramientas/skills/UI: autorizar un intérprete (node/bun/python/bash) equivale a autorizar código arbitrario dentro de la frontera del modo — el aislamiento de Native Workspace no depende del nombre.

## D. Autorización de runtime

El contexto nativo solo se crea si se cumplen **todas**: workspace disponible, `modelGateway` deshabilitado, `multiTenantEnabled !== true`, euid ≠ 0 y plataforma ≠ ohos. En cada ejecución se re-lee la política y se re-verifica (habilitado, Trusted Host, ejecutable, shell, no-root) **inmediatamente antes** del spawn, incluyendo cambios ocurridos durante las sondas. Cierre de vía indirecta: el guardado genérico de ajustes (`routes/settings/save.ts`) ahora preserva forzosamente `nativeExecution` — solo la ruta dedicada modifica la política.

## E. Semántica honesta de Trusted Host

Trusted Host se presenta como acceso total del usuario: red y filesystem sin restricción (los jobs lo marcan `networkUnrestricted: true`), y la UI/herramientas declaran que el scrubbing de entorno **no** protege archivos de credenciales legibles por el usuario. `allowNetwork=false` no se presenta como protección en este modo; rige solo en Native Workspace (unshare de red real).

## F. Ownership de trabajos por workspace

Cada contexto de agente solo puede consultar/leer logs/cancelar jobs de **su** workspace (cualificado: status/logs/cancel cruzados rechazados; el propietario sí los ve). La administración local (rutas) conserva visibilidad total. Outputs validados por ruta real, tipo fichero y contención (un symlink de salida al exterior no cuenta como artefacto producido).

## G. Integridad de procesos y persistencia

Persistencia serializada con cola (sin escrituras concurrentes; verificada con 6 ejecuciones en paralelo: registro JSON íntegro), errores de persistencia registrados en el job y por consola (nunca silenciados), abort pre-lanzamiento sin crear job, retención que conserva siempre los trabajos activos, errores de stdin/log manejados. Terminación: scope de **systemd** (`systemd-run --user --scope`, cgroup completo) como frontera primaria — mata incluso descendientes `setsid` huérfanos (cualificado: hijo escapado muerto en ~250 ms, job `cancelled`) — más grupo de procesos y árbol `/proc` como respaldo. Cierre ordenado: el shutdown del servidor standalone espera a `shutdownNativeExecution()`. Nada se relanza automáticamente tras `interrupted`.

## H. Cualificación de Native Workspace sobre este Ubuntu

- La sonda ejecuta ahora el **perfil completo** (binds + unshare-user/ipc/pid/uts/net + /proc+/dev) sobre un `true` real por workspace.
- `discover()` distingue ejecutable descubierto vs **utilizable en Native Workspace** (`usableInNativeWorkspace`): ffmpeg del sistema → sí; bun en `~/.bun` → no, hasta que el propietario añade `additionalBinds: ["/home/aleks/.bun"]` (entonces sí, sin exponer todo el HOME). Node vía nvm: mismo mecanismo con su directorio de versión.
- **Limitación real de este entorno**: los user namespaces están bloqueados a nivel de contenedor (`bwrap: setting up uid map: Permission denied` incluso en la sonda mínima), así que el perfil aislado completo no puede ejecutarse con éxito desde este agente; el sistema **falla cerrado** con el motivo exacto, tal como exige la especificación. En un Ubuntu de escritorio normal la sonda lo habilita automáticamente; queda como verificación pendiente en tu máquina (Ajustes muestra el estado de aislamiento en vivo).

## I. Aceptación audiovisual programática (`/tmp/opencode/nex1a-prod.ts`)

1. Proyecto temporal creado fuera del repo. 2. Código nativo real: job en background con scope systemd que genera `assets/clip.mp4` (lavfi testsrc2+sine vía ffmpeg). 3. Vídeo breve producido (611 504 bytes). 4. Progreso consultado por polling de estado y logs paginados. 5. Verificado con ffprobe estructurado (6,0 s, streams video+audio). 9. Composición final renderizada con el mixer cualificado de Soundtrack (`exports/final.mp4`, 656 890 bytes, 6,1 s con bed musical y loudnorm −16 LUFS) y Cue Sheet del proyecto escrita.

**Pendiente exacto en tu escritorio** (requiere GUI interactiva, no ejecutable headless aquí): 6. importar `assets/clip.mp4`/`exports/final.mp4` a un canvas (nodo de vídeo/biblioteca), 7. conectar la salida al puerto `in` del Soundtrack Node, 8. vincular el cue-001 a `music/bed.wav` desde el editor y pulsar Renderizar mezcla (el render ya está cualificado vía servidor; falta el gesto en canvas). Los artefactos de `/tmp/opencode/nex1a-prod/` quedan listos para esa importación.

## J. Regresión y entrega

Sandbox, CTX-2, Google Flow, Flow Music, Soundtrack Node, TTS, contratos de nodos y MCP sin cambios de comportamiento (diff limitado a ejecución nativa, settings-save guard, gating de contexto y shutdown). `typecheck` raíz ✔, `build` raíz ✔ (incluye el artefacto de la herramienta), `git diff --check` ✔. Cualificación NEX-1a en verde salvo el perfil bwrap completo, bloqueado por el entorno del agente (fallo cerrado correcto, ver H).

## Estado

- Commits NEX-1a: merge `d9b0847f` + endurecimiento `44b3b7ad` + este informe. SHA definitivo en el commit del informe.
- Detenido en **NEX-1 — Native Execution Production Acceptance**: sin merge ni publicación. Pendiente tuyo: verificación bwrap en tu escritorio y los pasos GUI 6–8 de la aceptación.

## Adenda NEX-1b — correcciones residuales (sobre `a0a69035`)

Scripts persistentes de cualificación en `/tmp/opencode/nex1-residual/` (`nex1a-qual.ts`, `nex1a-prod.ts`, `nex1b-qual.ts`): ubicación persistente y reproducible del entorno; no se commitean porque las normas del repo prohíben módulos de pruebas en el código del proyecto (se ejecutan copiándolos temporalmente a `apps/server/` y retirándolos).

1. **Autorización local positiva** (`hasPositiveLocalOwnerAuthorization`): se exige señal afirmativa no falsificable por el agente — host de escritorio registrado por la propia app (`setRuntimeHost("desktop")`) **o** `TOONFLOW_NATIVE_EXECUTION_OWNER=1` fijado por el propietario al lanzar el servidor (mismo precedente que el gate de Flow Music) — y se deniega si la sesión es de rol `user` multi-tenant o si multi-tenancy está activo. Aplicada al registro de herramientas en `createAgentToolContext` y re-verificada en cada `prepare()` antes de lanzar. Cualificado: con la política habilitada pero sin señal positiva, la ejecución se rechaza sin crear proceso; con la señal, procede.
2. **`executableAuthorized()` sin vías nominales**: eliminada toda coincidencia por nombre de comando. Autoriza solo (a) ruta real exacta tras `realpath` de la entrada, (b) basename únicamente si la ruta real ya clasificó como `system`, (c) ruta de proyecto resuelta contra el workspace del grant (relativa o absoluta), (d) `allowAllExecutables` explícito. Cualificado: binario de proyecto llamado `ffmpeg` y script `echo` en `$HOME` rechazados por nombre; autorizados por ruta real absoluta; la toolchain del sistema sigue funcionando por basename.
3. **Revalidación completa pre-lanzamiento**: snapshot canónico de la política al inicio de `prepare()`; antes del spawn se re-lee y se compara campo a campo (red, binds, modo, ejecutables, env, grants) — cualquier cambio durante las sondas rechaza el lanzamiento en vez de usar un perfil obsoleto. Contención real del HOME del proyecto validada (incluido `.toonflow` symlink) **antes** de crear directorios. Cualificado: cambio de política durante la preparación (ventana ensanchada vía resolución PATH) rechazado; HOME symlink al exterior rechazado sin crear nada fuera.
4. **Terminación unificada**: una sola rutina (`terminateJob`) para cancelación, timeout y shutdown. Con scope systemd: para la unidad y **confirma el cgroup vacío** (`cgroup.procs`) antes de concluir; si no vacía en 3 s, escala a SIGKILL de unidad y re-confirma. Sin scope: grupo + árbol `/proc`. Guarda de membresía: si el job ya salió, no se señala ningún pid (anti-reutilización). Cualificado: timeout mata la cadena completa; cancelación mata al huérfano `setsid` vía cgroup; segundo cancel es rechazo limpio.
5. **Variables de comunicación del lanzador fuera de la app aislada**: `DBUS_SESSION_BUS_ADDRESS/XDG_RUNTIME_DIR/WAYLAND_DISPLAY/XAUTHORITY` se rechazan en el env de aplicación Native Workspace (y se borran en profundidad del env construido); solo viven en el proceso lanzador systemd/bwrap del host. En Trusted Host el propietario puede pasar DBUS explícitamente por `envPassthrough` (no es secreto pese a contener "session"). Cualificado en ambos modos.

Regresión: la batería NEX-1a completa sigue en verde sobre el nuevo gate. `typecheck`/`build` raíz y `git diff --check` ✔. Commit de la adenda: `a1409d39` (+ este informe). Se mantiene el mismo Gate de Production Acceptance: sin merge, sin Remotion/ElevenLabs, verificaciones GUI/bwrap pendientes del escritorio del propietario.

## Adenda NEX-1b — cierre de las tres observaciones de revisión (sobre `7f83cb84`)

1. **Desktop ≠ sesión local.** Nueva identificación de sesión local por petición en `workspace/index.ts` (`runWithLocalSession`/`isInLocalSession`, ALS), reutilizando `isLocalHostRequest` — que ya excluye Mobile Link (`isMobileLinkRequest`), multi-tenancy rol `user` y cabeceras reenviadas — más el chequeo anti-forwarding del precedente MCP. La autorización positiva del manager exige ahora sesión local identificada (`getStore() === true`) **y** señal de host (desktop registrado o env del propietario): sin contexto de petición no hay autorización (automatizaciones/A2A quedan fuera por defecto). Envolturas aplicadas: ruta de chat (`routes/agent.ts`), single-agent (`routes/singleAgent/run.ts`) y camino MCP (`runInMcpRequest`, anidando el mismo valor local). Cualificado: sin contexto → rechazado; sesión no-local tipo Mobile Link con host desktop → rechazado; sesión local sin señal de host → rechazado; ambas → funciona.
2. **Entorno bubblewrap.** `bwrap --clearenv` antes de cualquier `--setenv` de aplicación: el sandbox ya no hereda ninguna variable del proceso lanzador (incluidas las de comunicación systemd que el padre sí necesita fuera). Verificado sobre los argumentos generados (`--clearenv` precede a `--setenv`; el env de aplicación nativo no contiene ninguna variable de comunicación).
3. **Estado terminal = resultado efectivo de la terminación.** Una sola promesa de terminación por trabajo (`beginTermination`, compartida por cancelación/timeout/shutdown); el evento `close` ya no fija el estado por sí solo: la finalización ocurre en `exit` **o** `close` (una sola vez — un nieto escapado que hereda el pipe de stdout ya no retiene el estado terminal hasta morir), espera la confirmación de terminación en curso o confirma el cgroup vacío (`waitScopeEmpty`, ruta cgroup de scope `--user` con `app.slice/`, escaneo como respaldo) y solo entonces fija `succeeded/cancelled/failed`: sin confirmación → `failed` con error explícito. Cualificado: salida natural con proceso escapado que ignora SIGTERM → `failed` «Terminación no confirmada» a los ~2,5 s con el escapado aún vivo en el cgroup; cancelación del mismo escenario → `cancelled` con cgroup vacío.

Regresión completa: `nex1a-qual.ts`, `nex1a-prod.ts` y `nex1b-qual.ts` (todos en `/tmp/opencode/nex1-residual/`, con la envoltura de sesión local) en verde; `typecheck`/`build` raíz y `git diff --check` ✔. Commit: `6ab16e69` (+ este informe). Sin NEX-1c: el siguiente paso es la aceptación en el escritorio del propietario (activar Native Workspace, comprobar la sonda bwrap real y ejecutar la animación 1080p de prueba sin créditos ni Trusted Host automático).
