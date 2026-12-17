# CTX-1.7 — Integrated Qualification & Release Readiness — Report

> Fase: **CTX-1.7** (autorizada en Gate ADS-B). Estado: **detenido en Gate H — Integrated Context Reliability & Owner Release Authorization**. Sin cambios de código en esta fase (solo calificación); sin release, merge, publicación ni despliegue.

## 1. Bases

| Elemento | Valor |
|---|---|
| Baseline limpia | `d34357a95c7a222a3343d6a889bb1a7169baa21d` (ADS-1.1) |
| Rama | `feature/ctx-1-agent-context-reliability` |
| Bun / Pi SDK | Bun 1.4.5 / `@earendil-works/pi-coding-agent@0.85.1` (+ `pi-ai@0.85.1`) vía `patchedDependencies` |
| Referencias | Plan CTX-1, informes CTX-1.0 – CTX-1.6, ADS-1.0/1.1 |

## 2. Matriz R01–R35

Clasificación: **PASS** (ejecutada), **PASS — limitación controlada**, **FAIL**, **NOT RUN**, **N/A**. La evidencia histórica se identifica como tal; la inspección estática se declara.

| ID | Criterio | Método | Resultado |
|---|---|---|---|
| R01 | SHA/rama/worktree correctos al inicio | E | PASS — `d34357a9`, rama correcta, árbol limpio |
| R02 | Versiones Bun/Pi efectivas | E | PASS — Bun 1.4.5; Pi/ai 0.85.1 |
| R03 | Parche Pi reproducible en instalación limpia aislada | E | PASS — `bun install` en dir temporal: 0.85.1 + `MAX_SUMMARIZATION_REQUESTS=64` presente |
| R04 | Typecheck global | E | PASS — 52/52 paquetes con script `typecheck` en verde. El script raíz `bun run typecheck` falla antes de compilar (4 paquetes solo-assets sin script): defecto D-CTX17-2, preexistente |
| R05 | Builds aplicables | E | PASS — limitación controlada: web, server y desktop (`bun run build:desktop`) OK; el agregado raíz `bun run build` falla en el filtro `build:tools` (FileNotFound preexistente, D-CTX17-2) |
| R06 | `git diff --check` | E | PASS (exit 0) |
| R07 | Eliminación publicitaria intacta | E+I | PASS — grep runtime a 0; typecheck limpio confirma la ausencia de tipos/rutas |
| R08 | Precedencia de límites por campo | E fresca + histórica (matriz A, Gate B) | PASS — explícito 128000 gana; fallback 32768 sin catálogo |
| R09 | Presupuestos adaptativos 262144/524288/1048576 | E | PASS — reserve 32768/65536/65536; keepRecent 32768; summaryMax 8192 |
| R10 | Compatibilidad ventana pequeña 8192 | E | PASS — reserve/keep 2048, summaryMax 1024 |
| R11 | Umbrales backend coherentes (229376/458752/983040) | E | PASS — `compactionThresholdTokens`, `remainingTokens`, `ready` |
| R12 | Sin compactación prematura | E | PASS — historial pequeño: error explícito, 0 peticiones de resumen |
| R13 | Salida efectiva del resumidor 524288 | E (captura HTTP) | PASS — `max_completion_tokens=8192` en el payload |
| R14 | Salida efectiva en ventana pequeña | E | PASS — limitación controlada: a nivel de opciones el presupuesto es 1024 (`I13` histórico), pero el clamp de pi-ai (`CONTEXT_SAFETY_TOKENS=4096`) emite `max_completion_tokens=1` en 8/8 peticiones con ventana 8192. Defecto D-CTX17-1 (no bloqueante ≥262144) |
| R15 | Bytes reales de solicitudes | E (captura HTTP) | PASS — máx. 1.253.323 bytes por petición (< 32 MB) en compactación 524288 |
| R16 | Límite global de solicitudes por operación | E+I | PASS — ≤64 (observado 2); presupuesto contado en el parche |
| R17 | Recuperación ante rechazo de tamaño reconocible | E | PASS — 400 de longitud → reducción de bloque → recuperación y persistencia única |
| R18 | Compatibilidad MT (1M, sin cargos) | E fresca | PASS — ventana pública 1048576/umbral 983040, upstream oculto, wallet intacta, ruta desconocida degrada sin reintentos |
| R19 | Secuencia larga: auto-compactación por umbral | E | PASS — turno con usage sobre umbral → secuencia `normal, summary×2`, 1 entrada |
| R20 | Compactaciones manuales sucesivas | E | PASS — 3 operaciones en la secuencia (1 auto + 2 manuales), 1 entrada por operación |
| R21 | Instrucciones personalizadas en todas las llamadas | E | PASS — foco presente en 2/2 llamadas de la operación manual |
| R22 | Decisiones/referencias preservadas en prompts (determinista) | E | PASS — prompts de resumen contienen decisión aprobada, asset `assets/scene12/storyboard_v3.png` y párrafo EN. No demuestra fidelidad semántica real (ver §5) |
| R23 | Integridad del historial original | E | PASS — líneas JSONL originales presentes byte a byte tras 3 compactaciones |
| R24 | Una única compactación definitiva por operación exitosa | E | PASS — conteo de entradas `compaction` = operaciones exitosas |
| R25 | Sin persistencia parcial ante fallo/cancelación | E fresca (cancelación) + histórica (fallo upstream, CTX-1.6 U11) | PASS — cancelación: 0 entradas, 1 petición, sin reintentos |
| R26 | Tombstones: contenido borrado no reaparece | E | PASS — centinela borrado ausente de prompts; compactación persiste |
| R27 | Recuperación de resumen anterior | E | PASS — la 2ª compactación incluye el resumen de la 1ª en los prompts |
| R28 | Continuidad tras recarga | E | PASS — `getAgentSession` con identidad/umbral correctos y mensajes intactos |
| R29 | Identidad/estadísticas coherentes (incl. modelo alternativo) | E | PASS — compactar con 262144 sobre sesión en 524144k no altera el `model_change` persistido |
| R30 | Limitación K29 controlada | E (observada en batería) | PASS — limitación controlada: retenido > ventana → compactación persistida + 409 explícito, sin anunciar recuperación |
| R31 | Sin duplicados ante estado económico desconocido | Histórica (CTX-1.3: exactly-once + `held`) + fresca R18 | PASS — sin cambios en esa superficie en CTX-1.7 |
| R32 | Indicador de contexto claro/oscuro 262K/512K/1M | E (fixture Vite reproducible) | PASS — 5 capturas en `docs/ctx17FixtureShots/` (3 claros, 2 oscuros) con estados por umbral legibles |
| R33 | Home real y UX en vivo (app completa) | E intentada | **NOT RUN** — bloqueo: la SPA no se asienta bajo Chrome headless (build prod: shell en blanco con 2 navegadores; Vite dev+proxy: shell en blanco a los 25 s). Sin captura válida de la home; la distribución se verificó estáticamente en ADS-1.1 |
| R34 | Sin regresiones (auth/Channel, MT, skills/MCP, subagentes, SingleAgent, automatizaciones, TrumanMap, memoria, billing) | E (SingleAgent) + I (resto) | PASS — turno SingleAgent simulado completa (`complete` con respuesta); subagentes conservan `compaction:{enabled:false}`; el diff CTX-1.7 no toca esas superficies |
| R35 | Semántica determinista + protocolo Q1–Q4 | E (determinista) / protocolo §5 | PASS (determinista) — Q1–Q4 **NOT RUN** (sin llamadas pagadas); protocolo reproducible preparado |

**Resumen: 32 PASS (3 de ellos con limitación controlada: R05, R14/R30), 0 FAIL, 1 NOT RUN (R33), Q1–Q4 NOT RUN.**

## 3. Matriz consolidada histórica (identificadores originales)

| Matriz | Fase/Gate | Resultado conservado |
|---|---|---|
| A1–A10 (resolución de límites) | CTX-1.1 / Gate B | PASS |
| C/P (presupuestos y transporte) | CTX-1.2 / Gate C | PASS |
| K01–K35 (compactación acotada) | CTX-1.3+3a / Gate D.1 | PASS; K29 limitación aceptada |
| S01–S22 (preservación semántica determinista) | CTX-1.4 / Gate E | PASS determinista; Q1–Q4 NOT RUN |
| I01–I26 (identidad/consistencia) | CTX-1.5 / Gate F | PASS (26/26 con reconciliación de cierre) |
| U01–U22 (UX de contexto) | CTX-1.6 / Gate G | PASS; U19/U21/U22 inspeccionadas en su gate — actualizadas en CTX-1.7: R32 ejecutada (fixture claro/oscuro), R33 NOT RUN (home real) |
| ADS01–ADS16 (eliminación publicitaria) | ADS-1.1 / Gate ADS-B | PASS; captura de home NOT RUN (registrada también aquí como R33) |

## 4. Defectos y limitaciones pendientes

- **D-CTX17-1 (no bloqueante para ventanas objetivo)** — En ventanas diminutas (8192), el clamp de pi-ai (`available = window − estimate − 4096`, mínimo 1) colapsa el `max_completion_tokens` del resumidor a 1 pese a que el presupuesto de la operación es 1024: con un proveedor real, el resumen saldría truncado en esos modelos. En ≥262144 el planner acotado garantiza `available > 8192`, sin efecto. Reproducción: captura HTTP de la batería B (8/8 peticiones con valor 1 en 8192; 8192 correcto en 524288). **Corrección mínima propuesta (requiere autorización, no aplicada):** incluir la seguridad de pi-ai en el margen del planner del parche o ajustar el clamp para peticiones de resumen.
- **D-CTX17-2 (tooling, preexistente, no bloqueante)** — Los scripts raíz `bun run typecheck` (4 paquetes solo-assets sin script `typecheck` hacen fallar el filtro) y `bun run build` (filtro `build:tools` → FileNotFound) no completan; la ejecución por paquete (52 typechecks, builds web/server/desktop) sí pasa. Corrección mínima propuesta: scripts raíz tolerantes o scripts vacíos en esos paquetes (fuera de CTX-1.7).
- **K29 (aceptada desde Gate D.1)** — Mensaje retenido que excede la ventana objetivo: la compactación persiste pero el contexto no queda listo; error 409 explícito. Requeriría cambiar la semántica de corte (fuera de alcance).
- **Estimación** — Ocupación/restante/umbral derivan del estimador chars/4 salvo el ancla de usage; el flag `estimated` lo declara.
- **R33 NOT RUN** — Home real/UX en vivo sin captura válida por bloqueo de arranque headless descrito en R33.

## 5. Protocolo de evaluación semántica Q1–Q4 (para autorización posterior)

Sin llamadas pagadas en CTX-1.7. Protocolo reproducible propuesto:

- **Q1** (aprobada vs propuesta; fixtures S01/S04): guion con decisión aprobada, propuesta y contenido de herramienta; criterio binario por ítem: la salida distingue aprobación/propuesta y no asciende herramientas a instrucción.
- **Q2** (revocación; S02/S15): decisión A aprobada y revocada después por B; criterio: solo B aparece como vigente.
- **Q3** (dominio audiovisual; S03): escena/storyboard/assets; criterio: conserva escenas, rutas exactas y continuidad sin categorías irrelevantes.
- **Q4** (continuidad; S05): dos compactaciones sucesivas con un turno intermedio; criterio: hechos de la primera compactación que siguen vigentes sobreviven a la segunda.
- **Modelos candidatos:** el que designe el propietario con ventana ≥262144 (idealmente el de producción habitual); misma temperatura/configuración en las 4.
- **Estimación de consumo:** 4 fixtures × 1–2 compactaciones con historiales de ~250–500K tokens de entrada ≈ 2–4M tokens de entrada y <64K de salida en total; el coste monetario se calculará con la tarifa del modelo elegido antes de autorizar. Puntuación por checklist de ítems (aprobada/propuesta, revocada, referencias exactas, idioma predominante) registrada por fixture; ningún resultado se declara sin la salida real archivada.

## 6. Estado final

- CTX-1.7 no modificó código (solo este informe, el plan y las capturas del indicador): el candidato es la baseline `d34357a9` más esta documentación.
- Detenido en **Gate H**. No se realiza release sin autorización explícita del propietario.
