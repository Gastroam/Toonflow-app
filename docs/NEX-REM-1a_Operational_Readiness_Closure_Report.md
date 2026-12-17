# NEX-REM-1a — Operational Readiness Closure and Desktop Qualification

> Rama `feature/native-remotion-desktop-correction`, baseline aceptado `37b1e3d0`. Sin arquitectura nueva, sin Trusted Host, sin tocar settings reales del propietario, sin skills creativas, sin gasto, sin merge ni empaquetado. Detenido en **NEX-REM-1a — Owner Desktop Operational Acceptance Gate**.

## A. Producción del creador preservada

Respaldo durable fuera de `/tmp` y del repo: `~/Desktop/ToonFlow-LATAM/incident-backups/native-remotion-2026-12-17/` (proyecto `at2026lck` completo + canvas `画布1.json`, 10 ficheros) con índice `BACKUP-INDEX-native-remotion-2026-12-17.json` (sha256 por fichero). `production.json` verificado por hash antes y después de toda la cualificación: `ff6035b6…0eeb`, 12 clips intactos. Toda la cualificación en vivo se hizo sobre copias/fixture; los únicos cambios «esperados» en una producción real serían renders nuevos registrados en `production.json` — ninguno ocurrió.

## B–D. Readiness alineada con la ruta autoritativa

El discovery anterior no reflejaba las puertas de `prepare()` (habilitado, autorización positiva local, modo efectivo y por proyecto, aislamiento real). Ahora `NativeExecutionManager.discover()` calcula `executionBlockers` con **exactamente esas mismas comprobaciones** (reutilizando la validación existente; la autorización en invocación y la revalidación por snapshot quedan intactas — el discovery es advisory y nunca sustituye a `prepare()`).

Semántica de tres niveles en `remotionDiscover` (aditiva, compatible):

- `readyToCreateProject`: ejecución habilitada + propietario autorizado (el andamiaje es escritura de ficheros del workspace).
- `readyToInstallDependencies`: estación completa para ejecutar (incl. Node visible+autorizado y aislamiento) **y** red permitida por política/grant. No exige dependencias ni Chromium: sin circularidad para un proyecto nuevo.
- `readyToRender`: estación lista **y** existe un proyecto listo según `projectReadiness[]` (por proyecto: `dependenciesInstalled`, `chromiumReady`, blockers propios). Un proyecto incompleto ya no bloquea a uno cualificado; los blockers de estación ya no mezclan estado por proyecto.

El preflight de `render()` falla **antes** de `syncRoot`, de crear job y de mutar el manifiesto, con los blockers de estación o los del proyecto concreto (dependencias/Chromium). Denegado ⇒ sin huérfanos, sin cambios, recuperable.

**Chromium (C):** `node_modules/.bin/remotion` ya no basta: se distingue declarado → instalado → binario presente en `node_modules/.remotion/chrome-headless-shell/**` → librerías resolubles (`ldd` sin `not found`, binario del sistema). El template `render.mjs` ya **no** llama a `ensureBrowser()` a secas: busca el binario local y lo pasa explícito; sin él, un render normal falla con mensaje de aprovisionamiento en vez de descargar. La descarga queda confinada a `remotionProvisionBrowser` (nueva operación: job nativo con `TOONFLOW_PROVISION_BROWSER=1` y `allowNetwork` sometido a la política/grant del propietario) — nunca automática, nunca en un render. Sin tocar flags de seguridad de Chromium.

## E. Cachés e invalidación

- La sonda bwrap se cachea por `workspace + hash canónico de la política` (antes solo workspace): cualquier cambio de política re-sondea.
- La caché global de discovery (60 s) incorpora el mismo hash de política: cambios de binds/autorizaciones se reflejan sin reiniciar la app.
- Selección nvm: alias `default` primero y resto por semver descendente real (antes orden léxico).
- Seguridad de sondas de versión: ya no se ejecuta todo binario descubierto en el host; solo sistema/proyecto, visible bajo bind o con autorización exacta vigente, y ejecutando la ruta **real** con `PATH` de sistema fijo. Un binario bajo HOME sin autorizar se reporta sin ejecutar.
- Verificado en la suite (s9): denegado→corregido, concedido→revocado, bind añadido/quitado y descubrimientos repetidos, todo en el mismo proceso sin reinicio. La caché no debilita la invocación: `prepare()` sigue revalidando autorización y snapshot de política en cada lanzamiento.

## F. Suite de regresión persistente

Conflicto normativo resuelto explícitamente: `AGENTS.md` prohíbe módulos de prueba **en el código del proyecto**; por tanto la suite vive durable fuera del árbol en `/tmp/opencode/native-remotion-residual/regression/` (`prep.py` fixtures, `scenarios.ts`, `run.sh`), reutilizando la cobertura previa (fases de discovery ya archivadas en el mismo directorio). Si el propietario levanta esa restricción, la suite se mueve tal cual a un script del repo.

Resultado: **48/48 aserciones PASS, 11/11 escenarios** (subproceso fresco por escenario, datos y workspace temporales): ejecución deshabilitada, modo no autorizado (global y por proyecto), Node instalado-pero-invisible (incl. «versión no ejecutada sin confianza»), visible-pero-no-autorizado, visible-y-autorizado, dependencias y Chromium por proyecto con proyectos mixtos, proyecto nuevo (crear → instalar sin circularidad), invalidación de caché en sus cuatro transiciones, render denegado sin tocar `production.json`/`Root.tsx` y sin `jobs.json`, y recuperación tras corregir la política (pasa los gates de proyecto y solo lo frena el aislamiento del entorno del agente). El escenario «política cambia durante la preparación» queda cubierto por la revalidación por snapshot existente en `prepare()` (sin cambios) más la invalidación de discovery de s9; no se inyectó un cambio a mitad de un `prepare()` en curso.

## G. Instrumentación del freeze (mínima)

Sin tocar la arquitectura del canvas. Dos piezas acotadas:

- Frontend (canvas): cada 5 s mide deriva del event-loop (saturación del hilo principal), cuenta `longtask` (PerformanceObserver si existe) y guardados; envía solo números.
- Servidor: `POST /api/diagnostics/heartbeat` (gate local existente, validación estricta) persiste muestras en `data/diagnostics.jsonl` rotado a 1000 líneas, 0600, sin contenido ni credenciales. Verificado en vivo: 200 + línea escrita; payload inválido ⇒ 400.

Con esto, la reproducción del propietario (§I.3) dejará evidencia distinguible: deriva/long-tasks altas con el servidor respondiendo ⇒ WebView; heartbeat sin escribir y servidor sin responder ⇒ servidor/host. **El freeze sigue sin causa probada ni corrección afirmada.**

## H. Autorización del entorno y configuración mínima propuesta (sin aplicar)

No modifiqué tus settings reales, AppArmor ni la política del SO. Propuesta mínima, preferentemente acotada por proyecto donde la política lo permite:

```jsonc
// global (imprescindible para VISIBILIDAD del binario: no existe bind por proyecto)
"additionalBinds": ["/home/aleks/.nvm/versions/node/v24.15.0/bin"],
// por proyecto (preferido para la AUTORIZACIÓN) — grant de ~/Videos/vid-galaxias:
"projectGrants": { "~/Videos/vid-galaxias": {
  "executables": ["/home/aleks/.nvm/versions/node/v24.15.0/bin/node"],
  "allowNetwork": true   // solo durante instalación/aprovisionamiento; quitar después si se desea
}}
```

(La ruta del grant debe ser exactamente la cadena de workspace que usa la app al ejecutar; si prefiere global, `trustedExecutables` con la ruta exacta de Node + `ffmpeg`/`ffprobe` por nombre de sistema.) Dependencias y Chromium se aprovisionan con tu autorización de red (`readyToInstallDependencies` + `remotionProvisionBrowser`), nunca en un render normal. Bubblewrap debe verificarse desde tu sesión de escritorio: en el sandbox del agente la sonda falla (`RTM_NEWADDR: Operation not permitted`); el comando exacto va en §I. Si también falla en tu terminal, falta el perfil de user namespaces a nivel de sistema (AppArmor) — decisión del SO, fuera de la app; Trusted Host no es fallback.

## I. Cualificación de escritorio (pendiente de tu sesión, guión exacto)

No ejecutable desde el agente (requiere GUI real y tus autorizaciones). Orden sugerido:

1. Terminal: `bwrap --ro-bind /usr /usr --proc /proc --dev /dev /usr/bin/true` → debe salir sin error.
2. Ajustes > Ejecución nativa: aplicar la configuración de §H.
3. `remotionDiscover`: comprobar los tres niveles y `projectReadiness.at2026lck`.
4. Render deliberadamente denegado (p. ej. sin dependencias aún): debe fallar en preflight, canvas responsive, sin reiniciar; seguir con operaciones de canvas (la instrumentación §G registrará deriva/long-tasks en `data/diagnostics.jsonl`).
5. Instalar dependencias (red autorizada) y aprovisionar Chromium (`remotionProvisionBrowser`); re-descubrir hasta `readyToRender`.
6. Still de un clip y clip corto; interacción con el canvas durante el render; cancelar un render y comprobar limpieza (sin procesos Chromium huérfanos); reiniciar la app y reabrir la producción (12 composiciones y assets intactos); renders selectivos.
7. Sesión completa con operaciones de canvas tras un render denegado, observando la UI; anotar la hora exacta si reaparece el freeze para correlacionar con `diagnostics.jsonl` y journal.

Si el freeze no se reproduce en estos escenarios, se reportará como «no reproducido en N sesiones concretas» con la incertidumbre residual — no como causa probada.

## Rollback

Revertir el commit de esta rama: sin migraciones ni cambios de datos obligados. Los campos de discovery son aditivos; `render.mjs` se regenera al crear proyectos (los existentes conservan su copia hasta recrearlos — el nuevo preflight los cubre igualmente). `diagnostics.jsonl` es borrable. Tu producción y tus settings quedaron intactos (verificado por hash).

## Detenido en

**NEX-REM-1a — Owner Desktop Operational Acceptance Gate.** Readiness completa y alineada, Chromium/deps por proyecto con aprovisionamiento separado, cachés invalidadas por política, suite de regresión 48/48 persistente fuera del repo, instrumentación del freeze instalada y verificada — y la cualificación real de escritorio (§I) y la causa del freeze pendientes de tu sesión. Sin Trusted Host, sin gasto, sin merge ni empaquetado.
