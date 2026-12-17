# CTX-1.2 — Adaptive Compaction Policy & Transport Integrity — Report

> Fase: **CTX-1.2** (autorizada tras el cierre de CTX-1.1 en Gate B). Estado: **detenido en Gate C — Adaptive Compaction & Transport Qualification**. No se inició CTX-1.3.

## 1. Bases y estado

| Elemento | Valor |
|---|---|
| Baseline original | `a6c344abc14eb316ab02e17f226c14f7c1fa3a60` |
| Baseline actualizado (cierre CTX-1.1) | `5ed0706993a98408a9b10f5407accf67a92bc9bb` (implementación CTX-1.1 + informe, commit del propietario) |
| **SHA de cierre de CTX-1.1 (Part A)** | **`0d3e59779a3e4ba1c0ee1dd70b33927e7e3c1777`** (`fix(ai): respect explicit model context and output limits`): alinea el orden de prioridades al aceptado en Gate B (Pi consenso antes que fuzzy), adenda de cierre en el informe CTX-1.1 y plan actualizado con las decisiones de Gates A/B. Es el baseline de CTX-1.2. |
| Rama | `feature/ctx-1-agent-context-reliability` |
| Estado del candidato CTX-1.2 | Sin commitear sobre `0d3e5977`: 4 archivos modificados + este informe |
| Part A.5 (error preexistente reproducido sin el diff) | Confirmado: con `provider.ts`/`modelContextLimits.ts` revertidos a `c7e3d6d3`, `bun run typecheck` reproduce exactamente el mismo único error (`getAdvertisements`); árbol restaurado tras la comprobación. Part A.3/A.4 verificados por campo sobre el catálogo Pi real (detalle en la adenda §8 del informe CTX-1.1). |

## 2. Cambios implementados (CTX-1.2)

| Archivo | Cambio |
|---|---|
| `apps/server/src/agent/runtime/resources.ts` | Nuevo helper `agentCompactionSettings(contextWindow, maxTokens)` con la fórmula exacta del propietario (D3). Valida enteros seguros positivos y rechaza con error controlado `400` lo que no permita una operación válida (`summaryMaxTokens < 16`, el mínimo más estricto entre los protocolos soportados — Responses). Devuelve `{ reserveTokens, keepRecentTokens, summaryMaxTokens }`. |
| `apps/server/src/agent/runtime/index.ts` | El chat principal construye `SettingsManager.inMemory({ compaction: { enabled: true, ...budgets } })` desde las capacidades efectivas de `createAgentModel` y lo pasa a `createAgentResources` (infraestructura existente, sin tocar su firma). |
| `apps/server/src/utils/singleAgent/index.ts` | Misma derivación de presupuestos; se conserva `enabled: options.compaction === true` (SingleAgent sigue sin compactar salvo petición explícita, p. ej. TrumanMap). |
| `apps/server/src/agent/runtime/requests.ts` | Nuevo helper exportado `effectiveRequestMaxTokens(optionsMaxTokens, routeMaxTokens, compacting, contextWindow)`: en MT aplica `min(options?.maxTokens ?? configuredMaxTokens, configuredMaxTokens)` (nunca eleva el presupuesto pedido); durante cualquier compactación aplica además el tope independiente `min(8192, floor(contextWindow/8))`. Se mantiene `maxRetries: 0` en rutas MT. Sin límite global nuevo para respuestas normales en local. |

Sin tocar: subagentes (`compaction:{enabled:false}` intacto), SDK Pi (sin parche, ver §4), formato de sesiones, reservas/liquidación/retenciones MT, TrumanMap, canal, preferencias/skills/MCP.

## 3. Confirmación de Pi 0.85.1 (código instalado)

| Modalidad | Punto de convergencia | `maxTokens` que Pi pide al resumidor |
|---|---|---|
| Manual | `AgentSession.compact()` → `compact()` → `generateSummaryWithUsage` (`compaction.js:496`) | `min(floor(0.8·reserveTokens), model.maxTokens)` |
| Umbral automático | `_compactBeforeNextAssistantResponse` → `_runAutoCompaction("threshold")` (`agent-session.js:284,1764`) → mismo `compact()` | idem |
| Overflow / length | `_checkCompaction` → `_runAutoCompaction("overflow", …)` (`agent-session.js:1704,1734`) → mismo `compact()` | idem |
| Split-turn prefix | `generateTurnPrefixSummary` (`compaction.js:658`) | `min(floor(0.5·reserveTokens), model.maxTokens)` |
| Branch summary | `generateBranchSummary` (`branch-summarization.js:219`) | `min(4096, model.maxTokens)`, con entrada acotada por `tokenBudget = window − reserve` |

Con la fórmula D3, el presupuesto de Pi ya queda dentro del tope del propietario para split-turn (`0.5·reserve ≤ window/8` porque `reserve ≤ window/4`) y el resumen general solo necesita los topes `8192` y `window/8` que Pi no aplica.

## 4. Justificación: sin parche al SDK (mecanismo elegido)

No se modificó `patches/piCodingAgent.patch`. Todas las llamadas de resumen (manual, umbral, overflow, split-turn y branch-summary) atraviesan `agent.streamFunction`, que ToonFlow ya envuelve en `configureAgentRequests` en los tres puntos de creación de sesiones del server (principal, SingleAgent y subagentes). El getter `session.isCompacting` de Pi 0.85.1 es verdadero durante los tres controladores (auto, manual y branch-summary), así que el tope independiente se aplica en un único punto del transporte compartido, con el `maxTokens` ya calculado por Pi como entrada:

`efectivo = min(pedidoPi, routeMax si MT, 8192 si compactando, floor(window/8) si compactando)`

Esto comparte la protección con `generateBranchSummary` (D6) sin modificar su preparación ni su semántica de ramas: en branch el valor de Pi (`min(4096, maxTokens)`) solo se reduce adicionalmente cuando `floor(window/8) < 4096` (ventanas <32768), que es exactamente el caso en que un resumen de 4096 tokens podría comerse una fracción excesiva de la ventana. Un parche al SDK solo sería necesario si apareciera un camino de resumido que no pasara por `configureAgentRequests`, y hoy no existe ninguno en el server.

## 5. Matriz ejecutada P01–P22 (proveedores simulados, resultados exactos)

| Caso | Simulación | Resultado obtenido |
|---|---|---|
| P01 | Helper, fallback CTX-1.1 `32768/8192` | `{reserve:8192, keep:8192, summary:4096}` ✅ |
| P02 | Helper `128000/16384` | `{reserve:16000, keep:16000, summary:8192}` ✅ |
| P03 | Helper `262144/32768` | `{reserve:32768, keep:32768, summary:8192}` ✅ |
| P04 | Helper `1048576/128000` | `{reserve:65536, keep:32768, summary:8192}` ✅ |
| P05 | Helper `4096/3072` (modelo de tabla diminuto) | `{reserve:1024, keep:1024, summary:512}` ✅ |
| P06 | Helper ventana `64` | THROW 400 «上下文窗口过小…» (`summary=8 <16`) ✅ |
| P07 | Helper `maxTokens=8` (bajo mínimo Responses) | THROW 400 ✅ |
| P08 | Helper entradas `0`, `NaN`, `32768.5` | THROW 400 en los tres ✅ |
| P09 | `SettingsManager` efectivo (chat principal) vía `createAgentResources` en workspace temporal | `{enabled:true, reserveTokens:16000, keepRecentTokens:16000}` para `128000/16384` ✅ |
| P10 | `SettingsManager` SingleAgent | `enabled:false` respetado con presupuestos presentes `{reserve:16000, keep:16000}` ✅ |
| P11 | Subagentes (sin cambios en `subAgent.ts`) | `{enabled:false, reserveTokens:16384, keepRecentTokens:20000}` (defaults Pi, intactos) ✅ |
| P12 | Umbrales `shouldCompact` con reservas nuevas (SDK real) | Dispara sobre `24576` (w=32768, r=8192), `112000` (w=128000, r=16000), `983040` (w=1048576, r=65536); verificación `>` estricta en los tres ✅ |
| P13 | Pi pide resumen (función compartida manual/umbral/overflow, `streamFn` simulado) | `maxTokens=12800` = `min(0.8·16000, 16384)` ✅ |
| P14 | Pi split-turn (`compact()` con preparación real) | 1 llamada (solo prefix), `maxTokens=8000` = `min(0.5·16000, 16384)` ✅ |
| P15 | Convergencia overflow/umbral/manual | Inspección del SDK instalado: los tres caminos llaman `_runAutoCompaction`/`compact()` → `generateSummaryWithUsage` (§3, líneas citadas) ✅ |
| P16 | Transporte MT normal | `undefined→16384`, pedido `99999→16384`, pedido `4000→4000` (fórmula del propietario, nunca eleva) ✅ |
| P17 | Transporte local normal | `undefined→undefined` (sin límite global nuevo), pedido `50000→50000` ✅ |
| P18 | Transporte compactando en local | `12800@128k→8192`; `52428@1048576→8192`; sin pedido `@32768→4096` (= `window/8`) ✅ |
| P19 | Transporte compactando en MT | pedido `12800`, ruta `16384`, w=1048576 → `8192`; ruta `4096` → `4096` ✅ |
| P20 | Branch summary (D6): Pi pide y tope compartido | Pi: `min(4096,3072)=3072` con w=4096; con el tope de compactación `min(3072,8192,512)=512` ✅ |
| P21 | Compatibilidad SingleAgent/TrumanMap | Sin cambios en `packages/nodes/trumanMap/**`; SingleAgent conserva `enabled` solo con `options.compaction===true` (P10); build del server OK ✅ |
| P22 | Typecheck / build / diff-check vs baseline | Typecheck: mismo único error preexistente de canal que en el baseline `c7e3d6d3` sin diff (demostrado en Part A.5), ninguno nuevo en los 4 archivos. Build: OK (*Bundled 79 modules* + workers). `git diff --check`: OK (exit 0). ✅ |

Presupuestos efectivos resultantes por modalidad (ejemplo w=128000, max=16384): Pi pide `12800` (resumen) u `8000` (prefix) → transporte entrega `8192` (resumen, = `summaryMaxTokens` del helper) u `8000` (prefix). En MT el valor nunca supera `16384` ni el pedido por Pi.

## 6. Limitaciones y riesgos pendientes

1. **Sin segmentación todavía:** un historial que no quepa en una sola petición de resumen sigue fallando al resumir (ahora con error controlado y sin persistir nada). La segmentación no destructiva con presupuesto sobre la petición completa es CTX-1.3 (B.4): presupuesto incluyendo resumen acumulado + instrucciones + bloque nuevo + salida, prohibición de mínimos de bloque que excedan lo disponible, límites de tokens **y** bytes simultáneos, reintentos de reducción acotados, máximo global de solicitudes por compactación, agregación de `usage`, persistencia de una única compactación definitiva y conservación del historial ante fallos.
2. **Estimador chars/4 de Pi** sigue gobernando umbral y corte; el margen del presupuesto (tope `window/8` para la salida) absorbe parte del error, pero un tokenizer exacto queda fuera de CTX-1.
3. **Branch summary** usa su propia reserva por defecto (16384) en `SettingsManager`, no la política D3; solo comparte el tope de salida vía transporte (D6). Unificar su reserva sería otro cambio de semántica, no incluido.
4. **Typecheck del server** sigue bloqueado por el error preexistente de canal (`getAdvertisements` en HEAD `c7e3d6d3`, reproducido sin diff en Part A.5); decisión del propietario, fuera de CTX-1.
5. **Helper rechaza en creación de sesión:** configuraciones con ventana diminuta o `maxTokens < 16` (p. ej. un modelo explícito mal configurado) harán fallar la creación de sesión del chat con error 400 controlado en lugar de degradar a defaults — comportamiento buscado por D3 («rechazar explícitamente»), documentado aquí por si el propietario prefiere degradación en una fase posterior.

## 7. Estado final

- Diff CTX-1.2: 4 archivos (`resources.ts` +15, `index.ts` +10/−3, `requests.ts` +15/−1, `singleAgent/index.ts` +6/−2 aprox.) + este informe. Sin cambios en canal del propietario (0 líneas), TrumanMap, sesiones, SDK ni parches.
- Working tree: sobre `0d3e5977`, solo esos 4 archivos modificados y este informe sin commitear; nada publicado/fusionado/desplegado; sin llamadas pagadas; sin tocar sesiones reales.
- Detenido en **Gate C**. No se inicia CTX-1.3 sin autorización explícita.

## Adenda de cierre (Gate C, Part A)

1. **SingleAgent con compactación deshabilitada:** se detectó que los presupuestos se calculaban incondicionalmente y una configuración diminuta habría impedido ejecutar SingleAgent aunque `options.compaction` fuese falso. Corregido: los presupuestos solo se exigen/calulan cuando la compactación está habilitada; deshabilitada, el manager recibe `{enabled:false}` sin presupuestos. Verificado: modelo `64/64` con compactación deshabilitada construye settings sin error (`{enabled:false, reserveTokens:16384, keepRecentTokens:20000}` por defecto de Pi); habilitada, el helper rechaza con 400.
2. **Consistencia helper ↔ Pi ↔ transporte:** para ventanas `32768/128000/262144/1048576/4096` (con el `maxTokens` resuelto de cada caso) se cumple `efectivo = summaryMaxTokens` del helper (4096/8192/8192/8192/512) partiendo de lo que Pi pide (`6553/12800/26214/52428/819`). En split-turn el efectivo nunca supera lo pedido por Pi (`4096/8000/8192/8192/512` frente a pedidos `4096/8000/16384/32768/512`): el transporte solo aplica `Math.min`, nunca eleva un presupuesto inferior solicitado por Pi.
3. **Requisitos de salida por protocolo:** el mínimo más estricto de los protocolos soportados es `openai-responses` (≥16, ya exigido en `modelAdapters.ts`); `openai-completions` y `anthropic-messages` admiten desde 1 token. El suelo de 16 del helper satisface los tres.
4. **Modalidades:** recapturado tras CTX-1.2 — manual/umbral/overflow (función compartida) Pi pide `12800` → efectivo `8192`; split-turn Pi pide `8000` → efectivo `8000`; branch-summary Pi pide `3072` (modelo 4096/3072) → efectivo `512` por el tope compartido. Todos dentro de la política D3 sin elevar peticiones.
