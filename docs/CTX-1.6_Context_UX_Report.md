# CTX-1.6 — Context UX & Compaction Transparency — Report

> Fase: **CTX-1.6** (Parte B de Gate F, tras el cierre de CTX-1.5). Estado: **detenido en Gate G — Context UX & Operational Transparency Qualification**. No se inició ADS-1 ni CTX-1.7.

## 1. Bases

| Elemento | Valor |
|---|---|
| Baseline CTX-1.6 | `ff2eed158a08b8ec978edb5a01280b12f25027ec` (cierre CTX-1.5 Gate F) |
| Baseline original | `a6c344abc14eb316ab02e17f226c14f7c1fa3a60` |
| Rama | `feature/ctx-1-agent-context-reliability` |
| Candidato CTX-1.5 revisado | `9a7901ee6c432ba9bdb1ff8fd8e7dbcaa1192530` |
| Diff CTX-1.6 | 7 archivos (+73/−8): `sessions.ts`, `types.ts`, `conversation.vue`, `contextUsage.vue`, `messageInput.vue`, locales `en.json`/`es.json`; sin commitear |

Sin recalibrar presupuestos CTX-1.2 (se reutiliza `agentCompactionSettings`), sin cambiar semántica de corte, sin dependencias nuevas, sin llamadas pagadas, sin tocar facturación, canal, TrumanMap, skills/MCP ni sesiones reales.

## 2. Cambios (B1–B6)

**Backend (fuente autorizada).** `getAgentContext` ahora también devuelve, calculados en el servidor desde la misma fórmula adaptativa de CTX-1.2: `remainingTokens` = ventana − ocupación (mínimo 0), `compactionThresholdTokens` = ventana − `reserveTokens`, y `ready` = ocupación ≤ umbral. Campos aditivos y opcionales en `AgentContext`.

**B1 Indicador.** El panel existente (`contextUsage.vue`, reutilizado sin rediseño) ahora muestra: identidad del modelo de las estadísticas, ventana efectiva, ocupación y % (existente), capacidad restante (con «estimada» cuando la ocupación lo es), umbral estimado de compactación automática, consumo acumulado separado (existente) e indicaciones de estimación/indisponibilidad (existentes). Sin constantes de ventana/reserva en el frontend (verificado por grep, U16).

**B2 Identidad.** El panel distingue el modelo de las estadísticas (`usage.modelId`) del seleccionado para la siguiente operación (`selectedModelId`, fila «下一操作模型» solo cuando difiere). Si la ventana del modelo seleccionado es menor que la ocupación estimada, muestra un aviso informativo («所选模型窗口小于当前占用…») o, en su defecto, que la ocupación supera el umbral. Ningún aviso inicia operaciones; la identidad persistida no se toca (queda garantizado por CTX-1.5).

**B3 Ciclo de vida.** Se reutilizan los eventos Pi `compaction_start/end` → evento `compaction` existente: el banner «正在压缩上下文…» (con `role="status"`) cubre la actividad; el éxito manual conserva su mensaje; el fallo y la limitación llegan como error visible (mensaje del servidor, p. ej. el 409 de readiness); la cancelación aborta sin persistir ni reintentar. No se inventan porcentajes, tiempos, bloques ni costes; no se añadió ningún contador nuevo.

**B4 Finalización y recuperación.** Tras compactar, las estadísticas se actualizan por los eventos `stats` existentes. El panel muestra «上次压缩: antes → después tok» **solo cuando ambas cifras son comparables** (misma identidad de modelo y reducción real); si no son comparables, no se muestra nada. Compactación persistida ≠ contexto listo: `ready:false` se refleja en el aviso de umbral y el servidor mantiene el 409 explícito de CTX-1.3a para el caso aceptado de mensaje retenido sobredimensionado. Nada se reintenta automáticamente.

**B5 Resiliencia.** Cancelación/desconexión/cambio de sesión/eventos atrasados: se conservan las guardas existentes por `runId` (15 comprobaciones en `conversation.vue`, U19); las instrucciones personalizadas de compactación solo se limpian tras éxito (`clearCommandText` en el camino de éxito), por lo que una operación fallida/cancelada las conserva para reintentar manualmente. Colas, subagentes y tareas programadas no se tocaron (diff acotado a 7 archivos, U22).

**B6 Integración visual.** Mismo lenguaje visual (filas existentes del popover, variables CSS del tema claro/oscuro, sin colores nuevos salvo `var(--el-color-warning)` para avisos). Accesibilidad básica conservada: `role="status"` en el banner, `aria-label` dinámico en el botón de contexto, aviso textual además del color. Traducciones: 7 literales nuevos añadidos a `locales/en.json` y `locales/es.json` (patrón i18n del repo, U20). **Capturas antes/después: NOT RUN** — no hay harness de navegador cableado a la vista de conversación (exigiría flujo completo de workspace autenticado); no se declara ninguna captura como ejecutada.

## 3. Matriz U01–U22

Métodos: **I**ntegrada (`run()`/sesiones/gateway reales, proveedores simulados), **U**nitaria (función real con sesiones en memoria), **E**stática (inspección/grep del diff — no declarada como ejecutada).

| U | Escenario | Método | Obtenido | Estado |
|---|---|---|---|---|
| U01 | 262144: restante/umbral/ready | U | Umbral 229376, restante y `ready:true` coherentes | PASS |
| U02 | 524288: restante/umbral | U | Reserva 65536 → umbral 458752 | PASS |
| U03 | 1048576 sobre umbral | U | Umbral 983040, `ready:false`, restante ≥0 | PASS |
| U04 | Ventana pequeña 8192 (compatibilidad) | U | Umbral 6144 presente | PASS |
| U05 | Turno normal 262144: identidad y campos nuevos en stats | I | `cine-262k/262144`, umbral 229376, restante correcto | PASS |
| U06 | Ocupación > ventana del modelo seleccionado menor | U + E | Datos: 100001 tok > 32768 (305%); aviso en panel inspeccionado | PASS |
| U07 | Compactación manual 524288 con historial cinematográfico (2,4M chars) | I | Entrada `compaction` persistida; `ready:true` tras ella | PASS |
| U08 | Compactación automática por umbral (262144) | I | Secuencia `normal → summary`; compactación persistida | PASS |
| U09 | Cancelación durante compactación | I | 1 sola petición de resumen, nada persistido, sin reintento | PASS |
| U10 | Recarga/reconexión post-compactación | I | `getAgentSession` consistente (524288, umbral 458752, mensajes intactos) | PASS |
| U11 | Fallo de compactación (upstream 500) | I | Error propagado («Context compression failed…»), nada persistido | PASS |
| U12 | Limitación aceptada: retenido sobredimensionado | I | 409 explícito tras persistir (275019/262144); no se anuncia recuperación | PASS |
| U13 | Ocupación vs acumulado separados (524288) | U | Ocupación 5 tok vs acumulado 205000 tok de entrada | PASS |
| U14 | Estimado con cola tras ancla (262144) | U | `estimated:true`, restante coherente | PASS |
| U15 | MT 1M: identidad pública y umbral | I (gateway) | `multiTenant/cine-1m`, umbral 983040; upstream oculto | PASS |
| U16 | Sin constantes independientes en frontend | E (grep) | Sin `262144/524288/1048576/reserveTokens/65536` en `components/agent/` | PASS |
| U17 | Ciclo de vida de compactación en eventos | I | `compaction active:true → false` capturado | PASS |
| U18 | Cancelación de turno normal (1M) | I | Exactamente 1 petición; sin reintento | PASS |
| U19 | Eventos atrasados/cambio de sesión | E | Guardas `runId` existentes conservadas (15); diff no las altera | PASS (inspeccionada) |
| U20 | Traducciones EN/ES de literales nuevos | E + parseo | 7 claves presentes en ambos locales | PASS |
| U21 | Temas claro/oscuro, accesibilidad, capturas | E | Solo variables CSS del tema y patrones a11y existentes; capturas NOT RUN (sin harness de la vista) | PASS (inspeccionada) / capturas NOT RUN |
| U22 | Colas/subagentes/programadas intactos | E | Diff acotado a 7 archivos; módulos ajenos sin tocar | PASS (inspeccionada) |

### Nota de honestidad sobre U07

La ocupación «antes» anclada al último usage (300016) y la de «después» (300028, con el mensaje grande retenido por la semántica de corte) no son comparables como reducción; por eso el panel solo muestra antes/después cuando la identidad coincide **y** hay reducción real, y en este caso no afirmaría reducción alguna. La compactación quedó persistida y `ready:true`.

## 4. Limitaciones pendientes

1. **K29 heredada (aceptada):** mensaje retenido que excede la ventana objetivo → la compactación persiste pero el contexto no queda listo; el servidor responde 409 explícito y el panel lo refleja vía `ready:false`. Resolverlo exigiría cambiar la semántica de corte (fuera de alcance).
2. **Estimación:** ocupación/restante/umbral derivan del estimador chars/4 de Pi salvo el ancla de usage; el flag `estimated` y las etiquetas «（估算）» lo declaran.
3. **Capturas de interfaz NOT RUN:** sin harness de navegador para la vista de conversación en esta verificación; la evidencia visual es estática (U21).
4. **Typecheck server/web** bloqueados únicamente por errores preexistentes del baseline de canal (`getAdvertisements`/`HomeAdvertisements` en `c7e3d6d3`); ninguno nuevo en los archivos de CTX-1.6.
5. **Contador de progreso de compactación:** no incorporado (ningún evento real lo expone sin inventar datos; cualquier contador exigiría tocar el protocolo de eventos, fuera del diff mínimo).

## 5. Verificación

```
bun run typecheck   # apps/server: solo error preexistente de canal; ninguno nuevo
bun run typecheck   # apps/web (vue-tsc): solo error preexistente de canal (home); ninguno en agent/conversation
bun run build       # apps/server: OK
bun run build       # apps/web: OK
git diff --check    # OK (exit 0)
# Sin llamadas pagadas; proveedores simulados locales/en memoria; gateway MT temporal fuera del repo.
```

## 6. Estado final

- Diff CTX-1.6: 7 archivos (+73/−8) y este informe, sin commitear sobre la baseline `ff2eed15`.
- Sin cambios en presupuestos CTX-1.2, semántica de corte, facturación, canal, TrumanMap, skills/MCP, formato JSONL ni persistencia nueva; sin publicar/fusionar/desplegar.
- Detenido en **Gate G**. No se inicia ADS-1 ni CTX-1.7 sin autorización explícita.

## 7. Cierre Gate G (Parte A) — observaciones del propietario

Candidato revisado: `07fc1c00fc046abede90e1431722bbf5951dacd4`. Correcciones:

- **A1 Ciclo de vida de estadísticas**: la reducción antes/después ya no se calcula en `compaction_end` ni en `finally`, sino únicamente al recibir el siguiente evento `stats` con las estadísticas definitivas (`compactionAwaitingStats`). Al comenzar cada compactación se descarta la reducción anterior; en fallo, cancelación (`done`/`error`, `catch`/`finally` manual) o cambio de sesión se descarta el seguimiento sin afirmar recuperación; con `ready:false` (limitación de readiness) no se muestra reducción. Casos verificados: manual y automática a nivel backend (U07/U08/U17 de §3: persistencia, secuencia de eventos y 409); alterna (identidad de la operación distinta ⇒ no comparable, sin reducción); limitación (409 + `ready:false` ⇒ suprimida).
- **A2 Indicador adaptativo**: el color del anillo/barra y la fila «压缩状态» derivan del umbral efectivo del backend (`compactionThresholdTokens`): sin proximidad (primario), ≥75 % del umbral (aproximación, warning), ≥100 % del umbral (alcanzado, danger) y >100 % de la ventana (excedida, danger con texto propio). Sin tocar reservas ni fórmulas.
- **A3 Identidad completa**: la comparación entre modelo de estadísticas y seleccionado usa `providerId` + `modelId` (`selectedProviderId` propagado `conversation.vue → messageInput.vue → contextUsage.vue`); el mismo `modelId` en otro proveedor ahora cuenta como modelo distinto (verificado en fixture `diffprovider`). Se mantiene la distinción establecido/seleccionado/compactación de CTX-1.5.
- **A4 Cualificación frontend**: fixture reproducible temporal sobre el dev server de Vite existente (sin dependencias nuevas; ficheros retirados tras la captura) con Chrome headless: 6 estados renderizados y capturados en `docs/ctx16FixtureShots/` (`ok`, `approaching`, `reached`, `exceeded`, `diffprovider`, `reduction`). Reconciliación U01–U22: U06 pasa a evidencia de datos + fixture; U21 pasa de «capturas NOT RUN» a capturas de fixture ejecutadas (tema claro), quedando **NOT RUN**: tema oscuro, popover en la app real y transiciones de eventos en vivo (la secuencia de eventos backend sí está verificada en U07/U08/U17); U19 sigue inspeccionada (guardas `runId` + descarte añadido); U22 sigue inspeccionada. **Requisito registrado para CTX-1.7**: cualificación visual completa (app real, tema oscuro, transiciones en vivo manual/automática/alterna/limitación).
- **A5 Congelación**: este informe y el plan actualizados; build server/web, typecheck (solo errores preexistentes de canal) y `git diff --check` (§5, re-ejecutados tras los cambios web: build web OK, typecheck web solo baseline). Commit independiente de cierre; su SHA es el definitivo de CTX-1.6.
