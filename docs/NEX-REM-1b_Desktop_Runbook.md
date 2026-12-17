# NEX-REM-1b — Desktop Runbook (creator qualification session)

Guía corta para la sesión de aceptación en escritorio. No requiere recrear la app ni el proyecto: se usa la app en desarrollo actual y la producción existente `~/Videos/vid-galaxias` (12 composiciones).

## 0. Incidencia conocida del host (ya resuelta por el propietario)

En Ubuntu 24.04+, `kernel.apparmor_restrict_unprivileged_userns=1` bloquea los user namespaces no privilegiados sin un perfil AppArmor adecuado: bubblewrap 0.9.0 falla con `RTM_NEWADDR: Operation not permitted` (exit 1) y ToonFlow reporta el aislamiento como no disponible. **Resolución aplicada por el propietario:** instalar el perfil AppArmor de bubblewrap que distribuye la distro (sin relajar el sysctl global). Tras eso, la prueba completa de aislamiento sale con exit 0. ToonFlow no modifica ajustes del SO: si el problema reaparece, el diagnóstico (paso 2) lo dirá y la salida es ese perfil, nunca `sysctl=0` ni Trusted Host.

## 1. Verifica qué app está corriendo

```bash
cat data/desktopRuntime.json   # pid + puerto del candidato en ejecución
ps -p <pid> -o cmd             # debe ser el proceso de escritorio esperado
```

Si el proceso no corresponde a esta rama/build, recompila y relanza antes de seguir.

## 2. Verifica el aislamiento real de ToonFlow (no solo el terminal)

```bash
bwrap --ro-bind /usr /usr --proc /proc --dev /dev /usr/bin/true; echo $?
```

Debe dar `0`. Luego, en la app: abre el agente en el workspace `vid-galaxias` y pide `nativeEnvironment` con `recheck: true` (o `remotionDiscover` con `recheck: true`): la respuesta debe mostrar aislamiento utilizable. El recheck ignora la caché que guardó el fallo antiguo, sin cambiar la política.

## 3. Autorización acotada de Node (mínima)

En Ajustes > Ejecución nativa, para el proyecto `~/Videos/vid-galaxias`:

- Bind del directorio de Node: `/home/aleks/.nvm/versions/node/v24.15.0/bin` (solo ese `bin`, nunca todo HOME).
- Grant del proyecto: ejecutable con la ruta exacta `.../bin/node`; red solo mientras dure la instalación (paso 5), y retírala después si quieres.

`remotionDiscover` debe mostrar Node visible **y** autorizado. Si solo está visible, falta la ruta exacta en el grant.

## 4. Actualiza los scripts gestionados del proyecto existente

Pide `remotionManageScripts` con `action: "update"` para `at2026lck`. Es idempotente: detecta el `render.mjs` anterior, guarda una copia `render.mjs.toonflow-backup-<fecha>` y escribe el actual (el que ya no descarga navegadores al renderizar). Si alguna vez lo editaste a mano, lo reportará como modificado y **no** lo tocará; revísalo antes de borrarlo para regenerarlo. `action: "rollback"` restaura la copia.

## 5. Instala dependencias y aprovisiona Chromium (operaciones separadas, con red autorizada)

1. Native Run en el proyecto: `bun install` (autorizando también `~/.bun/bin` igual que Node si hace falta: bind de su `bin` + ruta exacta) — o instálalo desde tu terminal.
2. `remotionProvisionBrowser` para `at2026lck` (descarga el Chromium del proyecto; es la única operación que descarga un navegador).
3. `remotionDiscover`: `readyToInstallDependencies`, `readyToRender` y `projectReadiness.at2026lck` deben quedar en verde (dependencias utilizables: paquetes presentes, no solo `.bin`; Chromium: **lanzado dentro del sandbox** y verificado, no solo presente en disco).

## 6. Render deliberadamente denegado (recuperación)

Sin tocar nada más, intenta renderizar un clip antes de completar el paso 5 (o pide un render con una composición inventada): debe fallar al instante con un mensaje claro, **sin** tocar `production.json` ni el Root, sin crear trabajos huérfanos y sin reiniciar la app. El canvas debe seguir respondiendo; continúa con operaciones de canvas unos minutos (esto es también el escenario del freeze: observa si la UI responde).

## 7. Renders reales

1. Still de un clip (`remotionRenderClip` still) y verificación visual.
2. Clip corto de vídeo (~5 s) y reproducción.
3. Durante el render, interactúa con el canvas (mover nodos, abrir el agente).
4. Cancela un render en curso y confirma que no quedan procesos Chromium (sin huérfanos).
5. Reinicia la app, reabre `vid-galaxias` y confirma que las **12 composiciones** y los assets siguen ahí; renderiza selectivamente otro clip.

Ningún paso usa Trusted Host. Si algo falla, el error debe decir qué autorizar exactamente.

## 8. Si reaparece el freeze: evidencia, no suposiciones

- Servidor vivo pero UI congelada ⇒ apunta a la WebView. Comprueba la telemetría local acotada: `data/diagnostics.jsonl` (deriva del event-loop, long-tasks y guardados cada 5 s; solo números).
- Comprobación independiente del servidor (desde terminal, con la app abierta):

```bash
curl -s -H "Origin: http://127.0.0.1:<puerto>" -H "x-toonflow-workspace: 1" http://127.0.0.1:<puerto>/api/diagnostics/status
```

(`<puerto>` = el de `data/desktopRuntime.json`.) Devuelve muestras registradas, última muestra y uptime. Ojo: que no haya muestras por sí solo **no** prueba qué falló; correlaciona hora exacta, este estado y el journal.

## 9. Qué registrar al terminar

Qué pasos pasaron, mensajes de error exactos si alguno, y la hora exacta si el freeze reaparece. Con eso se cierra la aceptación o se abre la corrección mínima siguiente.
