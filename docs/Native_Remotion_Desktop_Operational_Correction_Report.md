# Native Execution and Remotion — Desktop Operational Correction

> Baseline master `38ff450e`. Rama `feature/native-remotion-desktop-correction`. Incidente real del creador: (1) render Remotion rechazado porque Node.js quedaba fuera del boundary del Native Workspace; (2) la aplicación dejó de responder mientras el agente seguía operando el canvas. Se tratan como problemas separados hasta que la evidencia pruebe causalidad. **El freeze NO se declara resuelto**: no ha sido reproducido ni verificado en la aplicación de escritorio. Proyecto, conversación, assets y las 12 composiciones del creador quedan intactos (verificado por hash).

## A. Evidencia del incidente preservada

- Proyecto de producción localizado: `~/Videos/vid-galaxias` (canvas `画布1.json`: 4 nodos de texto + 12 `remote-imageGenerationNode` de storyboard; proyecto Remotion `remotion/at2026lck` con **12 clips registrados** en `production.json`, `renders: []`).
- Snapshot íntegro copiado a `/tmp/opencode/incident-native-remotion/` (árchivo externo, fuera del repo). Hash de `production.json` idéntico antes/después de esta tarea: `ff6035b6…0eeb`.
- Política efectiva en el runtime real (`data/settings.json` → `nativeExecution`): `enabled: true`, `defaultMode: nativeWorkspace`, `trustedHostEnabled: false`, `allowShell/allowNetwork: true`, `trustedExecutables: []`, `additionalBinds: []`, `projectGrants: {}`.
- **No existe `jobs.json`** en `data/nativeExecution/` (solo el directorio `logs/`, vacío): el render denegado nunca llegó a crear job — coherente con un rechazo en la preparación (antes de `start`), no con un job huérfano.
- Sin evidencia de OOM ni de procesos asesinados en el journal del usuario para la ventana del incidente (solo los scopes efímeros habituales de trabajos). La app de escritorio no persiste consola de WebView a disco en esta instalación: no hay registro directo del instante del freeze. La app no estaba en ejecución al inspeccionar (el `desktopRuntime.json` apuntaba a un pid ya terminado).
- Memoria del sistema sin presión anómala al inspeccionar (48 GiB totales, ~18 GiB disponibles). Nada indica indisponibilidad de recursos como causa.

## B. Causa raíz del problema 1 (probada)

El toolchain del host vive bajo `$HOME`, fuera del boundary por defecto del Native Workspace (que solo ve sistema + workspace + binds explícitos):

| Herramienta | Ruta real en este host | Clasificación | ¿Visible en Native Workspace? |
|---|---|---|---|
| Node.js | `/home/aleks/.nvm/versions/node/v24.15.0/bin/node` (v24.15.0) | `userHome` | **No** (sin bind) |
| Bun | `/home/aleks/.bun/bin/bun` | `userHome` | No (sin bind) |
| ffmpeg / ffprobe | `/usr/bin/ffmpeg`, `/usr/bin/ffprobe` | `system` | Sí |
| bubblewrap | `/usr/bin/bwrap` | `system` | Sí (pero ver §F) |
| Chrome | `/usr/bin/google-chrome` | `system` | Sí (Remotion usa su Chromium propio, ver abajo) |

El camino del incidente en código: el agente construyó el proyecto (12 clips registrados correctamente en `production.json`) y al renderizar, `RemotionManager.render` resolvía el Node del host vía discovery y lo pasaba como `command` al manager nativo; `resolveExecutable` lo clasificaba `userHome`, no estaba en ningún bind y **rechazaba por visibilidad** («ubicado fuera de la frontera de aislamiento… añade su directorio a additionalBinds») antes de crear job o mutar el manifiesto. Es decir: **visibilidad ≠ autorización**, y ambas faltaban. El error era recuperable y el trabajo quedó intacto (renders vacíos, 12 clips), pero llegó tarde: el descubrimiento previo (`remotionDiscover`) no producía un veredicto de readiness accionable (ver §C).

Observaciones adicionales del host:

- El proyecto del creador declara las dependencias (`remotion 4.0.550` y satélites) pero **no tiene `node_modules` instalado**: aun con Node autorizado, el primer render necesita instalar dependencias (y con ellas, el Chromium headless que Remotion descarga en el propio proyecto). Instalar desde la app requiere `nativeRun` con red autorizada por el propietario; Bun también vive bajo HOME (misma necesita bind+autorización si se instala vía `nativeRun`), o el propietario puede instalar desde su terminal.
- En **este** entorno de agente, la sonda de bubblewrap falla (`bwrap: loopback: Failed RTM_NEWADDR: Operation not permitted`; `unshare --user --map-root-user` también denegado; `kernel.apparmor_restrict_unprivileged_userns=1` y sin perfil AppArmor de userns para bwrap en `/etc/apparmor.d`). Esto bloquea el aislamiento real aquí; debe reverificarse en la sesión de escritorio del propietario (misma máquina, fuera del sandbox del agente) antes de atribuirlo al sistema. Comando de comprobación incluido en §F.

**Configuración mínima que debe autorizar el propietario** (propuesta; NO aplicada a sus settings reales en esta tarea):

```jsonc
"additionalBinds": ["/home/aleks/.nvm/versions/node/v24.15.0/bin"],
"trustedExecutables": ["/home/aleks/.nvm/versions/node/v24.15.0/bin/node", "ffmpeg", "ffprobe"]
```

Bind acotado al directorio `bin` de esa versión de Node (verificado suficiente en la fase 2 de cualificación) — nunca el HOME completo; ruta exacta de Node (no basename: es `userHome`, el basename solo autoriza toolchain de sistema); `ffmpeg`/`ffprobe` por nombre bastan por ser de sistema y hacen falta para Sequence Assembly. Si se instalan dependencias vía `nativeRun` con Bun: añadir igualmente `~/.bun/bin` a binds y su ruta exacta a `trustedExecutables`. Sin Trusted Host.

## C. Readiness antes de producción (corrección de código)

El discovery anterior mezclaba conceptos: reportaba `usableInNativeWorkspace` como pura visibilidad, sin autorización, sin veredicto agregado y sin mirar las dependencias del proyecto; y sus candidatos de Node no incluían las rutas nvm (el Node solo aparecía si el `PATH` del proceso lo traía). Corrección mínima aplicada, reutilizando `discover()` y el manager existentes (sin gestores nuevos):

- `NativeExecutionManager.discover()`: cada herramienta expone ahora tres cosas distintas — `visibleInNativeWorkspace` (system/project/bind), `authorized` (la misma comprobación exacta realpath/basename-sistema/proyecto que exige `executableAuthorized` al lanzar) y el alias previo `usableInNativeWorkspace` (= visible, compatibilidad). Devuelve además `isolationUsable` de la sonda bwrap. Los candidatos de Node incluyen ahora las versiones instaladas vía nvm (`~/.nvm/versions/node/*/bin/node`) para poder reportar «instalado pero no visible» en vez de «no encontrado».
- `remotionDiscover` devuelve ahora `readyToRender: boolean`, `blockers: string[]` accionables en español (Node no instalado / no visible con el directorio y la ruta exactas a enlazar / visible pero sin autorizar / aislamiento no disponible / proyectos concretos sin dependencias instaladas) y `projectsWithoutDependencies`. Nada de construcción de producción a ciegas: los blockers se conocen antes de registrar un solo clip.
- La guideline del tool Remotion añade la regla operativa: con `readyToRender=false` se detiene y se reporta al propietario antes de crear el proyecto.

## D–E. Freeze: investigación y garantías de recuperación

**Lo que la evidencia excluye:**

- El render denegado **no** crea job (no hay `jobs.json`), **no** muta `production.json` (hash idéntico, `renders: []`, 12 clips intactos) y no deja procesos: scopes de systemd del día consumidos sin restos. En el código, el rechazo por visibilidad/autorización ocurre en `prepare→buildCommand`, antes de registrar el job y antes de tocar el manifiesto.
- El ciclo de vida del agente libera el turno tras el error de herramienta (el propio incidente lo confirma: el agente continuó operaciones de canvas después del rechazo). No se encontró bucle de reintento automático en el runtime del agente para errores de herramienta; los reintentos por nuevo mensaje del modelo siguen siendo posibles, y por eso el preflight nuevo (abajo) es barato y sin efectos.
- El guardado del canvas está serializado y con debounce (500 ms, cola ordenada); el historial está acotado (101 snapshots estructurales, sin datos binarios). Por inspección no hay fuga de watchers ni crecimiento sin límite al crear nodos en lote.
- Sin OOM en journal, sin presión de memoria anómala, sin restos de procesos.

**Hipótesis que quedan (sin reproducir en GUI, no se afirma causa):**

1. Saturación del hilo principal de la WebView de Electrobun/WebKit al actualizar en ráfaga nodos con imágenes (decodificación/render de 12 storyboard + streaming del agente): el servidor y el agente seguirían vivos mientras la UI deja de pintar — compatible con «la aplicación dejó de responder mientras el agente continuaba».
2. Una interacción transitoria del host de escritorio (WebView2/WebKit) no registrada en disco, indetectable a posteriori con los logs disponibles.

**Garantías de recuperación aplicadas (código):** `render()` ahora ejecuta un **preflight de readiness antes de sincronizar el Root, crear job o mutar el manifiesto**: si Node no es visible/autorizado, el aislamiento no está disponible o faltan las dependencias del proyecto concreto, falla con un único error accionable y recuperable (`Render no iniciado: …`), sin efectos laterales. Esto convierte el escenario del incidente en un fallo temprano, repetible sin daño y sin trabajo previo perdido; el error ya no puede dejar el canvas esperando un resultado de render (no hay job en curso del que depender), y no requiere reiniciar la aplicación.

**No se afirma que el freeze esté resuelto.** Queda como defecto abierto pendiente de reproducción en la aplicación de escritorio (§F): si se reproduce con el preflight ya activo y el agente sigue trabajando mientras la UI se congela, la evidencia apuntará a la WebView y no al servidor; si no se reproduce en varias sesiones completas (render real + cancelación + operaciones de canvas), se cerrará con esa evidencia.

## F. Cualificación ejecutada y pendiente

Ejecutado en esta sesión (copia del proyecto + datos temporales; proyecto y settings reales intactos):

- **Fase 1 (política real):** discovery reporta Node `v24.15.0` instalado, `visible: false`, `authorized: false`; ffmpeg `visible: true, authorized: false` (la distinción que faltaba); `readyToRender: false` con los tres blockers accionables (visibilidad de Node, aislamiento, dependencias de `at2026lck`); `render()` denegado en preflight sin crear job y con `production.json` bit a bit intacto (12 clips, 0 renders).
- **Fase 2 (configuración mínima propuesta, solo en datos temporales):** con el bind de `…/node/v24.15.0/bin` y la ruta exacta de Node en `trustedExecutables`, Node pasa a `visible: true, authorized: true`; los blockers restantes son el aislamiento (la sonda bwrap falla **en este entorno de agente**) y las dependencias no instaladas. El render sigue denegado en preflight, sin job ni mutación. La configuración propuesta es suficiente en cuanto a visibilidad/autorización.
- Typecheck verde: `apps/server`, `packages/toolScaffold`, `packages/tools/remotion`.

**Pendiente de la sesión de escritorio del propietario (no ejecutable desde aquí):**

1. Comprobar la sonda bwrap fuera del sandbox del agente: `bwrap --ro-bind /usr /usr --proc /proc --dev /dev /usr/bin/true`. Si falla también ahí, el host necesita el perfil de user namespaces correspondiente (AppArmor) a nivel de sistema; la app no lo suplanta con Trusted Host.
2. Autorizar en Ajustes > Ejecución nativa la configuración mínima de §B (ajustar el bind si usa otra versión de Node).
3. Instalar dependencias del proyecto `at2026lck` (con `nativeRun` + red autorizada, o desde su terminal) — incluye el Chromium de Remotion.
4. Renderizar un still y un clip corto por el manager nativo; verificar canvas responsive durante el render; cancelar un render y comprobar limpieza de procesos (scopes); reabrir la producción y confirmar assets y las 12 composiciones; renders selectivos por clip.
5. Reproducir el freeze (crear proyecto compartido, registrar varios clips, sincronizar Root, intentar render denegado, continuar operaciones de canvas, cancelar/terminar el turno) observando si la UI responde en cada paso; adjuntar hora exacta para correlacionar con journal si vuelve a ocurrir. Trusted Host no es fallback automático en ningún paso.

## Rollback

- Código: revertir el commit de esta rama (`git revert <commit>`); sin migraciones ni cambios de datos. Los campos nuevos del discovery son aditivos.
- Configuración: esta tarea **no** modificó los settings reales del propietario (la configuración de §B se cualificó solo en datos temporales); si el propietario la aplica y quiere revertirla, basta retirar esas entradas de `additionalBinds`/`trustedExecutables`.
- Proyecto del creador: intacto y verificado por hash; snapshot externo en `/tmp/opencode/incident-native-remotion/`.

## Detenido en

Corrección de readiness y de recuperación implementada y cualificada headless (fases 1–2); causa raíz del problema 1 establecida y configuración mínima propuesta sin aplicar; **freeze sin resolver a la espera de reproducción en escritorio** — no se afirma lo contrario. Sin Trusted Host, sin tocar skills ni metodología, sin gasto, sin merge ni empaquetado.
