# CTX-1.7a — Final Release Closure — Report

> Fase: **CTX-1.7a** (Gate H.1). Estado: **detenido en Gate H.1 — Final Owner Release Authorization**. Release no autorizado ni realizado.

## 1. Trazabilidad (Parte A)

- Baseline de código: `d34357a95c7a222a3343d6a889bb1a7169baa21d` (ADS-1.1).
- Candidato documental CTX-1.7: `dbd1e3d672eb7d1569d340f2ceccc3723ed4f8af` — verificada su relación: la baseline es ancestro directo (`HEAD~1`) y su diff son solo docs/capturas.
- Correcciones CTX-1.7a en commits separados: `d4c1d2f5` (Parte B) y `10ee4412` (Parte C).

### Reconciliación R01–R35 (conteo exacto por filas)

El resumen comunicado en CTX-1.7 («32 PASS, incl. 3 limitaciones controladas, y 1 NOT RUN») sumaba 33 de 35 por un error aritmético de conteo. Recuento fila a fila del informe CTX-1.7:

| Clase | Cantidad | Ítems |
|---|---|---|
| PASS pleno | 30 | R01–R04, R06–R13, R15–R29, R31, R32, R34 |
| PASS mixto (determinista PASS, sub-escenario NOT RUN) | 1 | R35 (Q1–Q4 NOT RUN) |
| PASS — limitación controlada | 3 | R05 (builds), R14 (salida ventana pequeña → corregido en esta fase), R30 (K29) |
| NOT RUN | 1 | R33 (home/UX en vivo) |
| **Total** | **35** | |

Los dos escenarios pendientes no explicitados en la aritmética anterior son **R33** y **Q1–Q4** (sub-escenario de R35). En CTX-1.7a: **R33 pasa a PASS parcial-ejecutado** con evidencia desktop real (§4; quedan sub-ítems NOT RUN declarados) y **R14 queda corregido** (PASS pleno). Q1–Q4 permanecen NOT RUN por falta de autorización de modelos reales. Las matrices históricas se conservan con sus identificadores originales (sin renumerar): A (CTX-1.1), C/P (CTX-1.2), K (CTX-1.3/3a), S (CTX-1.4), I (CTX-1.5), U (CTX-1.6), ADS (ADS-1.1), todas resumidas en CTX-1.7 §3 y sin cambios.

Distinción de evidencia en esta fase: **ejecutadas** (capturas HTTP de payload, GUI desktop real con Xvfb, typechecks/builds por comandos), **inspección estática** (razonamiento/thinking, superficies no tocadas), **NOT RUN** declarado por ítem.

## 2. Parte B — D-CTX17-1 corregido (commit `d4c1d2f5`)

**Causa raíz:** pi-ai re-acota `maxTokens` en `streamSimple` (`available = contextWindow − estimate(prompt) − CONTEXT_SAFETY_TOKENS(4096)`, mínimo 1). Aunque el planificador acotado de CTX-1.3 ya dimensiona cada bloque con `fits()` incluyendo el presupuesto de salida, en ventanas pequeñas el clamp de pi-ai colapsaba el payload del resumidor a `max_completion_tokens=1`.

**Corrección mínima (6 líneas, solo transporte de compactación):** en `configureAgentRequests` (`requests.ts`), únicamente si `session.isCompacting`, se restaura en el payload el presupuesto efectivo ya calculado por `effectiveRequestMaxTokens` (que ya aplica tope de ruta MT y tope del resumidor). No se toca la generación normal, ni pi-ai, ni los presupuestos CTX-1.2, ni el cap global de 64, ni las restricciones de bytes. No se aceptan respuestas truncadas como válidas: el payload ahora lleva el presupuesto completo y la validación existente del resumidor trata salidas vacías como fallo.

**Evidencia en payload HTTP efectivo** (proveedor simulado local, campo `max_completion_tokens` capturado):

| Ventana | Presupuesto esperado | Antes (payload) | Después (payload) | Resultado |
|---|---|---|---|---|
| 8192 | 1024 | 1 (8/8) | **1024 (8/8)** | PASS |
| 32768 | 4096 | ~3,2K por clamp | **4096 (8/8)** | PASS |
| 262144 | 8192 | 8192 | **8192** | PASS |
| 524288 | 8192 | 8192 | **8192** | PASS |
| 1048576 | 8192 | 8192 | **8192** | PASS |
| MT 262144 (gateway real, upstream simulado) | 8192 | — | **8192 y compactación persistida** | PASS |

Notas: en 32768 con retenido grande se observó además el 409 de readiness propio de K29 (compactación persistida, no anunciada como lista), coherente con R30. Un turno normal en 8192 sigue mostrando el clamp general de pi-ai (sin cambios por diseño: fuera del alcance de D-CTX17-1). Modos de razonamiento: verificado por inspección que la restauración solo toca campos de presupuesto de salida y solo en compactación; los modelos simulados no declaran niveles de razonamiento, por lo que el comportamiento con thinking activo queda **inspeccionado, no ejecutado**.

## 3. Parte C — D-CTX17-2 corregido (commit `10ee4412`)

**Causa raíz:** `bun run --filter ...` devuelve `FileNotFound` en Bun 1.4.5 incluso con nombres de paquete correctos (verificado con `@toonflow/tool-canvas` y `@toonflow/web`), y el filtro de typecheck además abarcaba paquetes sin script.

**Corrección mínima:** nuevo `scripts/runWorkspaceScript.ts` (sin dependencias) que ejecuta el script en los workspaces indicados, en orden, propagando fallos (sin tolerancia indiscriminada: con `--require` la ausencia del script es error). Scripts raíz actualizados solo en lo necesario: `typecheck` (apps/*, packages/*, packages/*/*; omite paquetes sin script, que no tienen TS que comprobar), `build`, `build:tools`, `build:ext`. Sin tocar los demás scripts (dev) ni añadir dependencias.

**Verificación ejecutada:** `bun run typecheck` → **exit 0** (52 paquetes) · `bun run build` → **exit 0** (tools, ext, web, server) · `bun run build:desktop` → **exit 0**.

## 4. Parte D — Aceptación desktop en instancia aislada

Ejecutado con la app real construida (`build:desktop`), HOME/XDG/datos temporales fuera del repo, bajo Xvfb, sin tocar la instalación activa ni datos reales. Capturas en `docs/ctx17aDesktopShots/`:

- **Arranque real** de la app aislada (servicio desktop local, login de canal con CAPTCHA visible).
- **Entrada local** («Set up later», sin cuenta real) → **home real en tema oscuro, sin banner ni promo lateral ni espacios reservados** (captura `desktop-setup.png`): la home de ADS-1.1 verificada en la aplicación real. Esto cierra el fondo de R33.
- **Selección de carpeta nativa y creación/apertura de proyecto** en carpeta temporal (`画布1.json` creado; captura `desktop-workspace.png`).
- **Configuración GUI de proveedor simulado local** (Custom provider, modelo 262144/16384) en Ajustes → Text models (capturas del flujo); error inicial sin API key reproducido y corregido añadiendo la clave en la propia GUI.
- **Turno real por la GUI** con respuesta del proveedor simulado (`GUI-REPLY escena 13 lista.`).
- **Popover de contexto real (EN):** identidad `cine-262k`, umbral 229376, restante, acumulado separado (incluye el historial sembrado: input acumulado 350100).
- **Compactación manual `/compact` desde la GUI:** entrada `compaction` persistida en la sesión del proyecto aislado; popover posterior con ocupación estimada 50034/262144 y estado «Well below threshold». La fila de reducción antes/después no aparece (no comparable: el ancla simulada 53 → 50034), coherente con la lógica de Gate G A1.

**NOT RUN en desktop (declarado):** compactación automática en vivo por GUI (el proveedor simulado reporta `prompt_tokens=50`, no dispara el umbral; la automática está probada a nivel servidor en CTX-1.6/1.7), cancelación con botón stop en GUI (probada a nivel servidor), y tema claro en la app desktop (probado en fixture CTX-1.6/1.7; la desktop sigue el tema del SO). Protocolo para el propietario si desea completarlos: en la instancia aislada, Ajustes → Text models → añadir proveedor simulado 262144 como arriba; con un historial largo, enviar un mensaje (automática) o `/compact` (manual); detener con el botón de stop durante la generación; alternar tema claro/oscuro del sistema.

## 5. Parte E — Regresión final

- Parche Pi 0.85.1, presupuestos CTX-1.2 (`resources.ts`) y resolución de límites (`utils/ai`): **sin cambios** desde la baseline (diff vacío).
- Typecheck raíz y builds: §3, todo exit 0. Instalación reproducible del parche: sin cambios en el parche (verificada en CTX-1.7 R03; el mecanismo no se tocó).
- Integridad de sesiones: secuencia C/D de CTX-1.7 re-ejecutable sin cambios de comportamiento; sesión desktop aislada con 1 entrada de compactación y resto integro.
- Publicidad: grep runtime = 0. Facturación/transporte MT: sin cambios salvo la restauración acotada al resumidor (§2, verificada también vía gateway).

## 6. Limitaciones restantes

1. **Q1–Q4 NOT RUN** — requieren autorización de modelos reales (protocolo en CTX-1.7 §5).
2. **K29 aceptada** — retenido sobredimensionado: compactación persistida + 409 explícito.
3. **Desktop**: sub-ítems NOT RUN de §4 (automática/cancelación en GUI, tema claro en desktop); home y manual sí ejecutados.
4. **Generación normal en ventanas diminutas**: el clamp general de pi-ai puede emitir `max_completion_tokens=1` en turnos normales con ventana 8192 y prompt del sistema grande (preexistente, fuera del alcance; no modificado).
5. **Scripts raíz `dev:*`** siguen usando `--filter` (mismo fallo en este entorno); solo se corrigieron typecheck/build según el alcance autorizado.
6. **Razonamiento (thinking) en el resumidor**: inspeccionado, no ejecutado con modelo de razonamiento real.

## 7. Estado final

- Commits CTX-1.7a: `d4c1d2f5` (D-CTX17-1) y `10ee4412` (D-CTX17-2), más este informe y el plan.
- Detenido en **Gate H.1**. No se realiza release sin autorización explícita del propietario.
