# CTX-1.3 — Bounded Compaction & Overflow Recovery — Report

> Fase: **CTX-1.3** (autorizada tras el cierre de CTX-1.2 en Gate C). Estado: **detenido en Gate D — Bounded Compaction & Overflow Recovery Qualification**. No se inició CTX-1.4.

## 1. Bases y estado

| Elemento | Valor |
|---|---|
| Baseline original | `a6c344abc14eb316ab02e17f226c14f7c1fa3a60` |
| Baseline CTX-1.2 | `0d3e59779a3e4ba1c0ee1dd70b33927e7e3c1777` |
| **SHA de cierre CTX-1.2 (Part A)** | **`528ba9f6bcf1764509d0354df00baa180a5c2012`** — incluye la implementación CTX-1.2 (`c347d37c`, commit del propietario) más la corrección de cierre en SingleAgent (sin presupuestos exigidos si la compactación está deshabilitada), la adenda del informe CTX-1.2 y el plan actualizado. Es el baseline de CTX-1.3. |
| Part A.1–A.4 | Verificados y registrados en la adenda del informe CTX-1.2 (SingleAgent deshabilitado no bloquea; helper/Pi/transporte consistentes sin elevar presupuestos; mínimos por protocolo: Responses ≥16 es el más estricto y el suelo del helper es 16; manual/umbral/overflow/split-turn/branch recapturados: 12800→8192, 8000→8000, 3072→512@w=4096) |
| Rama | `feature/ctx-1-agent-context-reliability` |
| Candidato CTX-1.3 | Sin commitear sobre `528ba9f6`: parche Pi regenerado, `package.json`/`bun.lock` (apuntan al nuevo fichero de parche), `apps/server/src/agent/runtime/model.ts` (+2 líneas) y este informe |

## 2. Implementación (parche mínimo, vía mecanismo existente de Bun)

Todo el cambio de comportamiento vive en `dist/core/compaction/compaction.js` de Pi 0.85.1, aplicado con `bun patch` / `bun patch --commit` (mecanismo `patchedDependencies` ya existente; sin actualizar el SDK):

- **`summarizeBounded()`** (nuevo, compartido): conserva la **ruta nativa de una sola llamada** cuando todo el historial serializado cabe (prompt byte-idéntico al nativo en ese caso, K23). Si no cabe, procesa segmentos derivados en orden, **recalculando en cada iteración** el presupuesto completo: prompt de instrucciones del resumidor + instrucciones personalizadas + resumen acumulado/anterior + bloque + presupuesto efectivo de salida (fórmula CTX-1.2 con topes `8192` y `⌊window/8⌋`) + margen (×1.15 sobre la estimación chars/4 + 2% de la ventana), simultáneamente en tokens y en bytes (`TextEncoder`, contra `model.maxRequestBytes` cuando está presente). Sin mínimos de bloque que excedan lo disponible: si ni siquiera el andamiaje + resumen acumulado deja hueco, error explícito con estimados/consumo restante y **0 solicitudes**.
- **Segmentación no destructiva:** los mensajes originales jamás se modifican; solo se segmenta su representación serializada. Un segmento que no cabe se parte por límites de párrafo/línea/espacio (con fallback al punto medio) en piezas derivadas; el linaje conserva la profundidad de reducciones. Verificado por snapshot profundo antes/después (K24) y por que `prepareCompaction` no se tocó (K18, mismo punto de corte `firstKeptEntryId=e2` que en la auditoría).
- **Consolidación encadenada:** primer bloque con el prompt inicial/actualización de Pi; siguientes con el prompt *update* de Pi llevando el resumen acumulado en `<previous-summary>` (mismo formato nativo). Las instrucciones personalizadas se añaden en **todos** los bloques. Sin herramientas: una respuesta con toolCall se rechaza como hoy (K17). Respuesta vacía por bloque = error explícito.
- **Recuperación acotada:** ante errores de tamaño inequívocos (`context_length`, `too many tokens`, `too large`, `413`…) se parte el bloque por la mitad y se reintenta, **máximo 2 reducciones por linaje de segmento**, con empaquetado de profundidad homogénea y bloque único forzado tras reducir. **Máximo global: 64 solicitudes por compactación** (bloques + reducciones incluidos; no hay llamadas extra de consolidación porque el merge va encadenado). Al agotarlo: error explícito con segmentos restantes, sin persistir nada. Errores no-size propagan en el primer intento. `AbortSignal` se propaga a cada llamada y se comprueba entre bloques. En MT se mantiene `maxRetries: 0` en el transporte (CTX-1.2), así que una reducción nunca reenvía una solicitud con resultado económico desconocido ya cobrado: el rechazo por tamaño en el transporte ocurre antes del envío o como error HTTP sin entrega; la política de liquidación no se tocó.
- **`generateSummaryWithUsage()`** y **`generateTurnPrefixSummary()`** (split-turn) reutilizan el mismo bucle acotado con sus prompts y factores (0.8 / 0.5 de reserva) originales. `compact()` no cambia: sigue devolviendo un único resultado y el `AgentSession` persiste **una sola** entrada de compaction tras el éxito (verificado en el SDK: `appendCompaction` solo tras `compact()` resuelto y no cancelado). Ante fallo/cancelación/agotamiento no hay resultado que persistir y el contexto previo queda intacto (K07/K31).
- **Branch summary (D6, evaluado):** no se modificó. Su preparación ya acota la entrada por `tokenBudget = window − reserve` y su salida por `min(4096, maxTokens)`; con el tope de transporte de CTX-1.2 (`isCompacting` incluye su controlador) queda además acotada por `⌊window/8⌋` en ventanas pequeñas. Cambiar su reserva semántica de ramas no era necesario (K12/K32).

Integración mínima en ToonFlow: `model.ts` propaga `provider.maxRequestBytes` al modelo registrado (`Object.assign` acotado) solo cuando está configurado, para que la planificación por bytes del parche respete el límite personalizado. Sin este campo, la planificación por tokens implica <≈4 MB para cualquier ventana ≤1.05M tokens (≤4 bytes/token estimado), muy por debajo del presupuesto por defecto de 32 MB del transporte, que sigue haciendo de red de seguridad.

**Defectos encontrados por la batería y corregidos antes del cierre:** (1) `halveSegmentText` aceptaba un corte en el primer espacio (`[User]:`) generando piezas diminutas — corregido con fallback al punto medio si el límite queda <25%; (2) las reducciones se reiniciaban al re-seleccionar bloque — corregido con profundidad por linaje heredada; (3) empaquetar profundidades mezcladas recreaba el bloque sobredimensionado — corregido con empaquetado homogéneo + bloque único forzado tras reducir.

## 3. Matriz K01–K35 (resultados exactos, proveedor simulado inline)

| K | Caso | Resultado exacto |
|---|---|---|
| K01 | Todo cabe (w=128k) | 1 solicitud, ruta nativa, `maxTokens=8192` |
| K02 | Multi-mensaje sobredimensionado (w=32k) | 4 solicitudes, todas ≤ ventana, `usage.input=100` agregado |
| K03 | Un mensaje de 400k chars (w=32k) | Segmentado: 8 solicitudes instaladas, todas ≤ ventana |
| K04 | Proveedor más estricto que el estimador (ventana falsa 6000, salida 1000) | Rescatado por reducciones: 7 solicitudes, éxito |
| K05 | Error de tamaño permanente | Exactamente 3 intentos (inicial + 2 reducciones por linaje), error explícito del proveedor |
| K06 | 400 segmentos, w=4096 | Error explícito al llegar a 64 solicitudes (80 segmentos restantes), nada a medias |
| K07 | Abort tras el 1.er bloque | `AbortError`, 1 solicitud, sin resultado persistible |
| K08 | Resumen anterior de 100k chars con w=4096 | Error «no room» con estimados, 0 solicitudes |
| K09 | `maxRequestBytes=8000` personalizado | 8 solicitudes, máx. 6342 bytes/prompt ≤ 8000 |
| K10 | Instrucciones personalizadas | Presentes (`Additional focus`) en los 4 bloques |
| K11 | Split-turn con prefix sobredimensionado (w=32k) | `compact()` acotado: 5 solicitudes, resumen con **Turn Context (split turn)** |
| K12 | Branch summary (D6) | Sin cambios: 1 solicitud, `maxTokens=4096` de Pi |
| K13 | Conversación vacía | Ruta nativa de 1 solicitud |
| K14 | Ventana desconocida (`contextWindow=0`) | Ruta nativa, Pi pide `12800` (sin topes CTX) |
| K15 | w=4 (sin presupuesto de salida) | Error explícito «no output budget», 0 solicitudes |
| K16 | w=64 (sin hueco) | Error explícito «no room», 0 solicitudes |
| K17 | Error no-size (HTTP 500) | Propaga en el 1.er intento, sin reducciones |
| K18 | Respuesta con toolCall | Rechazada («attempted to call a tool») |
| K19 | Agregación de usage | Suma exacta de las 4 llamadas (input=100) |
| K20 | Merge encadenado | 2.º bloque lleva `<previous-summary>SUMMARY_1</previous-summary>` |
| K21 | Parche reproducible | `bun patch --commit` + `bun install --force`: instalado contiene bounded + CJK + colas/abort previos |
| K22 | Typecheck/build/diff-check | Build OK; diff-check OK; typecheck = único error baseline de canal (sin el diff, Part A.5; sin errores nuevos) |
| K23 | Prompt nativo idéntico si cabe | Prefijo y estructura exactos al prompt nativo en K01 |
| K24 | Originales intactos | Snapshot JSON de mensajes idéntico antes/después (K02) |
| K25 | Tipos custom/toolResult | Incluidos en los segmentos serializados sin error |
| K26 | Imagen en el historial | Sin fuga base64 en prompts (serialización textual de Pi) |
| K27 | Profundidad homogénea + bloque único tras reducir | Evidencia K04/K05 (7 y 3 llamadas acotadas) |
| K28 | Señal ya abortada | Error inmediato, 0 solicitudes |
| K29 | Interacción transporte CTX-1.2 | Para 4 ventanas: helper = lo que Pi pide con parche = lo que el transporte entrega (4096/8192/8192/512) |
| K30 | Presupuesto de salida @ w=262144 | Pi pide `8192` = `min(26214, 32768, 8192, 32768)` |
| K31 | Persistencia única | `appendCompaction` solo tras éxito en ambos caminos manual/auto; ante throw no hay persistencia intermedia |
| K32 | Branch con entradas sobredimensionadas | Preparación acota por tokenBudget: 1 solicitud que cabe en la ventana falsa |
| K33 | `compact()` con historial > ventana | Completa acotado, una única entrada resultante, usage agregado |
| K34 | Resumen anterior válido + mensajes nuevos | 1.er bloque incluye el resumen previo; encadena después |
| K35 | Tokenizer real 1.6× el estimador | Rescatado por reducciones: 3 solicitudes, éxito |

Registros por compactación (ventana / bytes / tokens estimados / salida pedida / bloques / solicitudes / reducciones / usage / persistencia): K02 → w=32000, sin límite de bytes propio, entrada ~60000 tok est., salida 4000, 4 bloques, 0 reducciones, usage=100/10, persiste 1 al completar. K03 → w=32000, salida 4000, 8 solicitudes por segmentación. K06 → w=4096, 64 solicitudes, error explícito, 0 persistido. K11 → w=32000, prefix segmentado, 5 solicitudes, usage agregado en la única entrada. Sin contenido sensible en ningún registro (solo métricas).

## 4. Limitaciones y riesgos pendientes

1. **Máximo global de 64 solicitudes:** un historial enorme compactado con un modelo de ventana pequeña puede agotar el máximo y fallar con error explícito — es el comportamiento pedido (límite documentado), pero el propietario podría querer revisarlo con telemetría real en el futuro.
2. **Estimador chars/4 ×1.15:** el margen + las reducciones acotadas absorben desviaciones moderadas (K35 probó 1.6×); un tokenizer patológicamente distinto agota reducciones y falla explícitamente sin persistir.
3. **Bytes por defecto:** sin `maxRequestBytes` personalizado, el planificador manda por tokens; el transporte (32 MB) sigue siendo la red final — su rechazo cuenta como error de tamaño reducible.
4. **Branch summary** conserva su reserva propia por defecto de Pi (16384) ajena a la política D3; solo comparte el tope de salida vía transporte (evaluado en K12/K32, sin cambio semántico).
5. **Typecheck del server** sigue bloqueado por el error preexistente de canal en HEAD (fuera de CTX-1, decisión del propietario).
6. El coste económico de una compactación por bloques en MT es una reserva por solicitud (secuencial, cada una liquidada/liberada al terminar); la ventana corregida en CTX-1.1 mantiene esas reservas proporcionales.

## 5. Estado final

- Diff CTX-1.3: `patches/@earendil-works%2Fpi-coding-agent@0.85.1.patch` (nuevo, regenerado por Bun; contiene los parches previos CJK + colas/abort), borrado `patches/piCodingAgent.patch` (reemplazado), `package.json` + `bun.lock` (apuntan al nuevo fichero), `apps/server/src/agent/runtime/model.ts` (+2), este informe. Sin cambios en canal, TrumanMap, sesiones, facturación ni MCP/skills; subagentes intactos salvo el beneficio acotado si un día habilitaran compactación.
- Working tree sobre `528ba9f6`, sin publicar/fusionar/desplegar, sin llamadas pagadas, sin tocar sesiones reales.
- Detenido en **Gate D**. No se inicia CTX-1.4 sin autorización explícita.
