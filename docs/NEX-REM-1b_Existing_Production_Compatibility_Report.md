# NEX-REM-1b — Existing Production Compatibility and Final Operational Qualification

> Rama `feature/native-remotion-desktop-correction`, baseline `747f948a`. Evidencia del propietario aceptada como prueba del terminal: bubblewrap 0.9.0 + perfil AppArmor de la distro ⇒ aislamiento exit 0, sin relajar el sysctl global y sin Trusted Host. Sin tocar el SO, sin tocar la producción real (hash verificado al final), sin gasto, sin merge ni empaquetado. Detenido en **NEX-REM-1b — Owner Desktop Operational Acceptance Gate**.

## A. Scripts gestionados en proyectos existentes

Mecanismo mínimo e idempotente sobre el manifiesto existente (`managedScripts`: hash por fichero, aditivo):

- Detección por contenido: `current` (hash del template vigente), `outdated` (hash registrado en el manifiesto o hash conocido de la versión anterior — para `render.mjs`, `69107d65…`, verificado byte a byte contra el script real del creador), `modified` (hash desconocido ⇒ edición del usuario), `missing`.
- `updateManagedScripts(projectId)`: solo `outdated`/`missing`; antes de sobrescribir guarda `scripts/<fichero>.toonflow-backup-<fecha>` (exclusivo) y registra el nuevo hash. `modified` se reporta y **jamás** se sobrescribe. Segunda pasada: sin cambios (`alreadyCurrent`).
- `rollbackManagedScripts(projectId)`: restaura la última copia por fichero y limpia el registro de esa ruta.
- El preflight de render bloquea con mensaje claro si el script está desactualizado o modificado, antes de tocar estado del proyecto.
- Cualificado sobre copia: detección del legado del creador, denegación previa sin tocar `production.json`/`Root.tsx`, actualización con respaldo, idempotencia, rollback y respeto a una modificación manual posterior. **La producción real no se actualizó** (sigue en `69107d65…`): la actualización es del paso 4 del runbook, con tu autorización en la sesión.

## B. Chromium: de «presente» a «lanzable»

- Corregido el fallo de la sonda anterior (salida de proceso no cero o vacía ya nunca produce `chromiumReady=true`; el antiguo `ldd` en el host aceptaba cualquier cierre sin «not found», incluidos procesos muertos sin salida).
- Retirada la inspección en el host de binarios controlados por el proyecto: la verificación de lanzamiento corre **dentro** del Native Workspace como job (`Node → chromium --version` como hijo, exactamente el camino del render real), con resultado cacheado por ruta+mtime+tamaño. Instalado ≠ presente ≠ lanzable quedan distinguidos en `projectReadiness` (`dependenciesInstalled` ahora exige paquetes clave `remotion`/`@remotion/renderer`/`@remotion/bundler` además del `.bin`; `chromiumReady` = lanzamiento verificado en sandbox).
- El mismo navegador aprovisionado lo usan descubrimiento de composiciones y render: ambos pasan por `render.mjs` tras `ensureBrowser({browserExecutable})` con la ruta local encontrada; el render normal nunca descarga (sin binario ⇒ error de aprovisionamiento; solo el job explícito con red autorizada descarga).

## C. Frontera de confianza del discovery en el host

La sonda de versión en el host ahora solo ejecuta binarios de **sistema** (toolchain confiable del SO). Proyectos, binds y rutas bajo HOME —aunque visibles o autorizados para ejecutar *dentro* del sandbox— ya no se ejecutan sin restricciones en el host: se reportan con `version: undefined` y su verificación real ocurre dentro del aislamiento al usarlos. La autorización en invocación no cambia.

## D. Recheck efectivo y modo evaluado

- `discover({recheck, mode})` en manager, contexto, scaffold y herramientas (`nativeEnvironment`, `remotionDiscover`): el recheck ignora la caché de sonda bwrap **y** la de herramientas aunque la política no haya cambiado (recupera el fallo cacheado anterior a la reparación de AppArmor sin reiniciar ni tocar ajustes). La caché de sonda además está acotada (purga a 32 entradas).
- El `mode` solicitado es el evaluado en los blockers (mismo modo que pedirá el render, con su restricción por proyecto): desaparece la discrepancia advisory vs. ejecución. La revalidación por snapshot de `prepare()` sigue intacta.

## E. Diagnósticos distinguibles

El heartbeat responde ahora `{persisted: boolean}` y deja constancia en el log del servidor si la persistencia falla (antes el fallo era silencioso e indistinguible de «no hubo muestras»). Nueva ruta independiente `GET /api/diagnostics/status` (solo lectura: muestras, última marca, legibilidad, uptime) para separar «servidor no responde» de «la WebView no late». Verificado en vivo: 200 con `persisted:true`, fichero escrito, y 400 ante payload inválido. La ausencia de muestras, por sí sola, no prueba fallo alguno: así queda documentado en el runbook.

## F. Regresión y conflicto de política de tests

La suite de 48 aserciones se preservó y amplió (scripts gestionados, recheck/modo, nueva semántica de sondas) a **64/64 PASS** en 13 escenarios, con la evidencia archivada de forma durable fuera de `/tmp` en `~/Desktop/ToonFlow-LATAM/incident-backups/native-remotion-2026-12-17/regression-nex-rem-1a/` (suite + log de ejecución). Nota de integridad: en este entorno la sonda de Chromium **también pasó de verdad** dentro del sandbox (bubblewrap operativo en la máquina tras tu arreglo de AppArmor; el binario stub es `/bin/true`, cuyo `--version` imprime versión: valida el camino de lanzamiento, no el Chromium real, que se cualifica en escritorio).

**Conflicto para resolución del propietario (sin cambio silencioso de reglas):** `AGENTS.md` prohíbe añadir módulos de prueba o frameworks al proyecto, mientras que la asignación pedía promoción a regresión del repo «usando la infraestructura existente» — que en este repo no existe para estos paquetes. Resolución aplicada: suite persistente fuera del árbol (patrón de fases anteriores), lista para vendorizar tal cual si se levanta la restricción. Ningún fichero de test entró en el repo.

Tipos verificados en verde: `apps/server`, `packages/toolScaffold`, `packages/tools/remotion`, `packages/tools/nativeExecution`. Verificación funcional: suite de regresión + heartbeat/status en vivo. Inspección de fuente: el resto (p. ej. la rama de snapshot de `prepare()` no se alteró).

## G. Runbook de aceptación

`docs/NEX-REM-1b_Desktop_Runbook.md`: pasos 1–9 con la incidencia AppArmor documentada (síntoma: `RTM_NEWADDR` con `apparmor_restrict_unprivileged_userns=1`; resolución: perfil de la distro, sin relajar el sysctl), verificación del candidato en ejecución, autorización acotada de Node por proyecto, instalación con el ejecutable real de bun, aprovisionamiento separado, actualización de scripts, render denegado y recuperación, still/vídeo, cancelación y limpieza, reapertura con las 12 composiciones, y chequeo independiente de responsividad durante la reproducción del freeze.

## Bloqueos restantes (todos de sesión de escritorio)

1. Aislamiento dentro de la app de escritorio con el candidato actual (tu terminal ya da exit 0; falta «recheck» en la app).
2. Autorización de Node/bun en tus ajustes (propuesta acotada en el runbook; no aplicada por mí).
3. Instalación de dependencias y aprovisionamiento de Chromium reales (red: tu autorización expresa).
4. Lanzamiento del Chromium real y renders still/vídeo; cancelación y limpieza de procesos.
5. Freeze: sin reproducción todavía; instrumentación lista para capturar evidencia distinguible.

## Rollback

Revert del commit: sin migraciones; `managedScripts` en el manifiesto es aditivo y los scripts actualizados conservan su `.toonflow-backup-*` (rollback por la propia herramienta). `diagnostics.jsonl` es borrable. Producción y settings reales intactos (hashes verificados).

## Detenido en

**NEX-REM-1b — Owner Desktop Operational Acceptance Gate.** Compatibilidad con la producción existente (actualización segura de scripts sin recrearla), Chromium verificado por lanzamiento en sandbox, sondas del host solo sobre binarios de sistema, recheck que recupera fallos cacheados, diagnósticos distinguibles y runbook listo. La cualificación real de escritorio (aislamiento en la app, instalación, aprovisionamiento, renders y freeze) espera tu sesión con el runbook. Sin Trusted Host, sin gasto, sin merge ni empaquetado.
