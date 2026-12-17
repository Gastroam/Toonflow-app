# CTX-1.3a — Compaction Safety & Recovery Closure — Report

> Fase: **CTX-1.3a** (Gate D condicional). Estado: **detenido en Gate D.1 — Compaction Safety & Recovery Closure**. No se inició CTX-1.4.

## 1. Bases y estado

| Elemento | Valor |
|---|---|
| Baseline CTX-1.3 | `528ba9f6bcf1764509d0354df00baa180a5c2012` |
| Candidato revisado en Gate D | `c6c772ec8e38a9f709dddc1e6b6c5ea8c537046a` (HEAD al iniciar CTX-1.3a, working tree limpio) |
| Rama | `feature/ctx-1-agent-context-reliability` |
| Candidato CTX-1.3a | Sin commitear sobre `c6c772ec`: parche Pi regenerado (`patches/@earendil-works%2Fpi-coding-agent@0.85.1.patch`), `apps/server/src/agent/runtime/model.ts`, `apps/server/src/agent/runtime/requests.ts` y este informe |

## 2. Hardening implementado (H01–H08)

### H01 — Presupuesto global compartido y conteo de HTTP reales
`summarizeBounded()` recibe un objeto `requestBudget {remaining}` compartido por toda la operación: `compact()` crea uno solo para resumen principal + split-turn prefix. Cada invocación real al `streamFn` (incluidos los reintentos internos de `completeSummarization` vía `retryAssistantCall`, que re-invoca el productor por reintento) descuenta del presupuesto **antes** de enviar; al agotarse se aborta sin enviar nada. Para que el conteo sea exacto, `requests.ts` fija `maxRetries: 0` también durante la compactación en local (los reintentos HTTP internos de pi-ai quedarían invisibles al conteo; Pi sigue pudiendo reintentar a nivel de llamada lógica, ya contado). La política de reintentos del chat normal no cambia. Evidencia: H01a (500,500→ok = 3 HTTP contadas), H01b (`remaining=2` agota a las 2 HTTP reales), H01c (historia+prefix en una operación: 45 HTTP totales ≤64, sin duplicar el tope por subllamada).

### H02 — Validación uniforme
Toda invocación al resumidor pasa por `runCall()`, que ahora comprueba cancelación y `fits()` (tokens+bytes) **antes** de enviar, también en la ruta `segments.length === 0`. Resumen anterior extenso e instrucciones personalizadas sobredimensionadas quedan incluidos en el prompt validado en cada llamada. Evidencia: vacío+custom 20k con w=4096 → error explícito con **0 solicitudes**; vacío normal sigue en 1 llamada.

### H03 — Presupuesto de bytes efectivo
`createAgentModel` registra siempre el límite efectivo en el modelo (`provider.maxRequestBytes ?? 32*1024*1024`, el default del transporte). El planificador estima bytes sobre el **JSON escapado** de prompt+sistema + 512 B de overhead de protocolo (antes: bytes crudos ×1.05 con 2048 fijos, que hacía inviables límites ajustados). Las comprobaciones definitivas de `requests.ts` (guardia de fetch y de `onPayload`) no cambian. Evidencia HTTP real (servidor local + `completeSimple` de Pi, sin streamFn): 8 solicitudes, cuerpo máximo **7248 ≤ 8000** con texto de alto escapado, usage agregado 800/24.

### H04 — Clasificación segura de errores de tamaño
Sustituida la regex amplia por patrones estrictos (context_length_exceeded, maximum context length, rebases de contexto/prompt, payload too large, 413, límites locales de bytes) **y** condición de no-entrega: si la respuesta de error ya contiene texto/thinking/toolCall parcial, nunca se clasifica como reducible. En MT los errores van sanitizados por el transporte (`模型请求失败，请稍后重试`), que no casa ningún patrón → estado desconocido → sin reenvío ni reducción. Evidencia: genérico MT = 1 llamada sin reintentos; entrega parcial + error de tamaño = 1 llamada; 500 transitorio = solo reintentos Pi contados (3 con política del test), sin reducciones; rechazo confirmado por tamaño = sí reduce (K04/K05).

### H05 — Continuidad post-compactación (sesiones simuladas completas)
Con `AgentSession` real del SDK y proveedor simulado a nivel streamFunction (mide tokens del contexto y rechaza si excede la ventana):
- **Recuperable:** historial ~150k tokens → compact() → prompt «CONTINUED-OK»; reabrir el fichero → «CONTINUED-OK»; rama con resumen presente al reconstruir.
- **Overflow automático recuperable:** sin compactar manualmente, el prompt dispara la compactación por umbral (12 llamadas de resumen, todas ≤ ventana) y la respuesta final es válida.
- **No recuperable (limitación demostrada):** si el mensaje que cruza `keepRecentTokens` se retiene entero y por sí solo excede la ventana objetivo (cambio a ventana menor: 50540 est. > 8192; reciente sobredimensionado: 50519 > 32000), la conversación **no** continúa: queda error explícito de contexto sin respuesta válida. No se presenta como recuperada. Cambiar el punto de corte para partir también lo retenido queda fuera del diff mínimo (semántica de corte) y se documenta como riesgo pendiente.

### H06 — Integridad de segmentación
`halveSegmentText` ya no recorta (`trimStart` eliminado: la concatenación de piezas reproduce **exactamente** la representación serializada original, verificada con indentación, tabs, ñ/acentos, CJK, emoji y símbolos: 10088 = 10088 caracteres), con guarda de pares surrogate (sin caracteres aislados en ninguna pieza). El suelo fijo de 512 caracteres se sustituyó por progreso seguro hasta longitud 1 (un segmento de 300 chars cuyo hueco exige <300 ya no se rechaza evitadamente); si ni 1 carácter cabe por el andamiaje, error explícito. Mensajes e identificadores originales intactos (K24).

### H07 — Resúmenes previos sobredimensionados
Si el resumen acumulado impide cualquier bloque, se **recompacta una sola vez** como segmento derivado dentro del mismo presupuesto global (el original en JSONL no se toca hasta la persistencia final única). Verificado: previo de 30000 chars con w=8192 → recompactado en 2 solicitudes que caben y continuación del resto. Si tras recompactar sigue sin caber, error explícito con tokens necesarios/disponibles.

### H08 — Branch summary cualificado
Defecto demostrado antes del cambio: con `maxRequestBytes` ajustado o ventana pequeña, su única llamada podía exceder el presupuesto. Ahora reutiliza el mismo bucle acotado compartido **sin cambiar** su preparación por tokenBudget, su prompt cuando cabe (1 llamada, cap 4096 intacto) ni su contrato de retorno (`{summary, usage, readFiles, modifiedFiles}` / `{aborted}` / `{error}`). Con w=4096: acotado en 32 llamadas diminutas que sí caben (antes: petición condenada). Aborto → `{aborted:true}`.

## 3. Matriz reconciliada K01–K35 (H09)

Método: ejecución inline contra el SDK real instalado y proveedores simulados (streamFunction falso con enforcement de ventana/bytes, servidor HTTP local para H03, sesiones `AgentSession` reales para H05, billing real con SQLite temporal para K30/K31). Las pruebas adicionales de CTX-1.3 se conservan con su evidencia en el informe CTX-1.3 y aquí se reconcilian por criterio.

| K | Escenario | Esperado | Obtenido | Estado | Evidencia |
|---|---|---|---|---|---|
| K01 | Todo cabe (w=128k) | 1 llamada nativa | 1 llamada, `maxTokens=8192` | PASS | CTX-1.3 K1 |
| K02 | Historial multi-mensaje > ventana | Bloques ≤ ventana, usage agregado | 4 llamadas, usageIn=100 | PASS | CTX-1.3 K2/K19, re-verificado instalado |
| K03 | Mensaje único de 400k chars | Segmentación no destructiva | 8 llamadas instaladas, todas ≤ ventana | PASS | CTX-1.3 K3 |
| K04 | Proveedor más estricto que el estimador | Rescate por reducciones | 7 llamadas, éxito | PASS | CTX-1.3 corregido |
| K05 | Error de tamaño permanente | Agotamiento explícito acotado | 3 intentos (0+2/linaje), error del proveedor | PASS | CTX-1.3 corregido |
| K06 | Presupuesto global de solicitudes | Máx. 64 HTTP por operación | 64 exactas y error con restantes | PASS | CTX-1.3 K6 + H01 |
| K07 | Cancelación entre bloques | AbortError sin persistir | 1 llamada, aborto propagado | PASS | CTX-1.3 K7 |
| K08 | Resumen previo sobredimensionado | Recompactar o error explícito | Recompactado (2 llamadas, éxito) | PASS | H07 (mejora sobre CTX-1.3) |
| K09 | Bytes personalizados | Ningún cuerpo > límite | HTTP real: máx. 7248 ≤ 8000 (8 req.) | PASS | H03 |
| K10 | Instrucciones personalizadas | En todos los bloques | Presentes en cada prompt | PASS | CTX-1.3 K10 |
| K11 | Split-turn con prefix sobredimensionado | Acotado dentro del mismo presupuesto global | 5 llamadas (H01c: 45 totales compartidas) | PASS | CTX-1.3 K11 + H01c |
| K12 | Branch summary | Acotado sin cambiar semántica si cabe | Nativo 1 llamada/4096; acotado si no cabe | PASS | H08 |
| K13 | Conversación vacía | Ruta nativa validada | 1 llamada si cabe; 0 si el andamiaje no cabe (H02) | PASS | CTX-1.3 K13 + H02 |
| K14 | Ventana desconocida | Comportamiento nativo | 1 llamada, presupuesto Pi intacto | PASS | CTX-1.3 K14 |
| K15 | Sin presupuesto de salida (w=4) | Error explícito, 0 envíos | «no output budget», 0 llamadas | PASS | CTX-1.3 K15a |
| K16 | Sin hueco para andamiaje (w=64) | Error explícito, 0 envíos | «no room» con estimados | PASS | CTX-1.3 K15b |
| K17 | Error no-size (HTTP 500) | Propaga sin reducciones | 1 intento lógico (reintentos Pi contados aparte) | PASS | CTX-1.3 K16/H04d |
| K18 | Respuesta con toolCall | Rechazo | «attempted to call a tool» | PASS | CTX-1.3 K17 |
| K19 | Puntos de corte intactos | `prepareCompaction` sin cambios | `firstKeptEntryId=e2` idéntico | PASS | CTX-1.3 K18 |
| K20 | Merge encadenado | `<previous-summary>` en bloques siguientes | Verificado en K02 | PASS | CTX-1.3 K20 |
| K21 | Parche reproducible con Bun | `patch --commit` + reinstall aplica limpio | Instalado: bounded + CJK + colas/abort | PASS | §5 |
| K22 | Typecheck/build/diff-check | Sin errores nuevos | Build OK; diff-check OK; typecheck = solo error baseline de canal | PASS | §5 |
| K23 | Prompt nativo idéntico si cabe | Misma construcción de prompt | Prefijo nativo verificado | PASS | CTX-1.3 K23 |
| K24 | Originales intactos | Snapshot idéntico antes/después | Idéntico (K02) | PASS | CTX-1.3 K24/H06 |
| K25 | Tombstones (borrados) | Sin fuga del contenido borrado | Secreto ausente en 2 prompts y en contexto reconstruido | PASS | H09-tombstone |
| K26 | Ramas con compaction | Reconstrucción con resumen coherente | Rama reconstruida con resumen (H05-1) | PASS | H05 |
| K27 | Cancelación antes de empezar | 0 solicitudes | AbortError inmediato | PASS | CTX-1.3 K28 |
| K28 | Overflow automático recuperable | Compacta acotado y continúa | 12 resúmenes ≤ ventana + respuesta válida | PASS | H05 |
| K29 | Retenido sobredimensionado / ventana menor | Continuar o error explícito (nunca éxito falso) | **No continúa**: 50540>8192 y 50519>32000 rechazados, sin respuesta válida | **FAIL (limitación)** | H05 §2/H05 |
| K30 | Saldo insuficiente | Rechazo 402 sin envío | Inflado: 402 con 10 CNY; real: 402 con 1 CNY (billing real) | PASS | §4 |
| K31 | Estado económico desconocido | Reserva retenida, sin reenvío | Reserva real queda `reserved` (3,49952 CNY); mapeo gateway unknown→held por código | PASS | §4 |
| K32 | Branch con entradas sobredimensionadas | Acotado por preparación+presupuesto | 1 llamada ≤ ventana falsa (preparación intacta) | PASS | CTX-1.3 K12/H08 |
| K33 | `compact()` histórico > ventana | Una sola entrada definitiva | Completa acotado, usage agregado | PASS | CTX-1.3 K33 |
| K34 | Resumen previo válido encadena | Incluido en 1.er bloque | Verificado | PASS | CTX-1.3 K34 |
| K35 | Tokenizer real 1.6× estimador | Rescate por reducciones | 3 llamadas, éxito | PASS | CTX-1.3 K35 |

### Evidencia de continuidad (H05, resumen)
- Manual: historial ~150k tok → compact() → prompt «CONTINUED-OK» → reabrir fichero → «CONTINUED-OK» (2 asistentes válidos, resumen presente en ambas reconstrucciones).
- Automático por umbral/overflow: 12 llamadas de resumen acotadas + prompt final dentro de ventana → respuesta válida.
- Retenido sobredimensionado (K29): sin recuperación posible con la semántica de corte actual; el intento se rechaza por tamaño y no se presenta como éxito.

## 4. Saldo insuficiente y estado desconocido (billing real, SQLite temporal)

Con precios simulados (10/30/1/12.5 CNY por 1M) y crédito de 10 CNY: la reserva con ventana inflada pre-CTX-1.1 (1050000/128000) → **402 saldo insuficiente**; con la ventana real (128000/16384) → reserva creada por **3,49952 CNY**. Dejada sin settle (estado desconocido), persiste `reserved` con `reserved=3,49952` en wallet — el mapeo `unknown→held` del gateway (`finalize`: solo libera con evidencia de no-envío/fallo confirmado) y la clasificación del tracker (`unknown` si hubo envío sin uso fiable) se verificaron por código sin modificarlos. Ningún cuerpo de resumen en MT se reenvía tras un resultado desconocido: la clasificación H04 no casa el mensaje genérico sanitizado.

## 5. Verificación reproducible del parche y comandos

```
bun patch @earendil-works/pi-coding-agent@0.85.1   # editar copia
bun patch --commit '<carpeta>'                      # regenera patches/@earendil-works%2Fpi-coding-agent@0.85.1.patch
bun install --force                                 # reaplica sobre el paquete prístino
# Resultado instalado verificado: bounded + counting + branch acotado + CJK + colas/abort previos
bun run typecheck   # apps/server: solo el error preexistente de canal (getAdvertisements), idéntico al baseline c7e3d6d3 sin diff (Part A.5 de CTX-1.2)
bun run build       # apps/server: OK (79 módulos + workers)
git diff --check    # OK (exit 0)
```

## 6. Limitaciones y riesgos pendientes

1. **K29 (único FAIL de la matriz):** un mensaje retenido que por sí solo excede la ventana objetivo no puede resumirse alejándolo: la semántica de corte de Pi lo conserva entero. Continuar exigiría segmentar también lo retenido (cambio de semántica con prueba de compatibilidad propia) o recompactar con otro modelo. Hoy el fallo es explícito y sin persistencia parcial.
2. **Estimador:** chars/4 ×1.15 + margen 2%; desviaciones mayores se absorben con reducciones (probado 1.6×) pero agotan el presupuesto global y fallan explícitamente.
3. **Máximo global 64:** historial ingente con ventana pequeña puede agotarlo (error explícito con restantes). Es el límite autorizado; revisarlo exigiría telemetría de uso real.
4. **Branch summary** conserva su reserva propia de Pi (16384) ajena a D3; solo comparte el bucle acotado y el tope de transporte.
5. **Typecheck del server** sigue bloqueado por el error de canal preexistente (`getAdvertisements` en HEAD), fuera de CTX-1 por instrucción expresa.
6. **Overhead de bytes** estimado (JSON escapado + 512 B): el transporte mantiene la comprobación definitiva; una discrepancia residual la clasifica el transporte como pre-envío en local (reducible) y desconocida en MT (sin reenvío), siempre sin violar el límite en lo efectivamente enviado.

## 7. Estado final

- Diff CTX-1.3a: `patches/@earendil-works%2Fpi-coding-agent@0.85.1.patch` (regenerado), `apps/server/src/agent/runtime/model.ts`, `apps/server/src/agent/runtime/requests.ts`, este informe. Sin cambios en canal, TrumanMap, sesiones reales, facturación (salvo consumo), MCP/skills; subagentes intactos salvo el bucle compartido si habilitaran compactación.
- Working tree sobre `c6c772ec`, sin publicar/fusionar/desplegar, sin llamadas pagadas.
- Detenido en **Gate D.1**. No se inicia CTX-1.4 sin autorización explícita.

## Adenda de cierre (Gate D.1, Part A)

- **A1 — Consistencia de presupuesto en branch-summary:** el planificador ahora pide `min(4096, maxTokens, ⌊window/8⌋)`, idéntico al tope que aplica el transporte. Verificado por captura: w=4096→512, w=8192→1024, w=32000→4000, w=128000→4096 (nativo intacto en ventanas grandes). Sin cambios en selección de mensajes, semántica de ramas ni persistencia. En ventanas pequeñas el planificador ya no promete un hueco de entrada que el transporte recortaría.
- **A2 — Readiness post-compactación:** nuevo `isAgentContextReady(history, window, reserve)` en `sessions.ts`. Tras una compactación manual exitosa, `runtime/index.ts` comprueba el contexto reconstruido (resumen + retenido) contra `window − reserve`; si sigue excediendo, la operación termina con error explícito `409` («上下文已压缩，但恢复后的上下文仍超过模型窗口…») en vez de anunciar recuperación. La entrada de compaction ya persistida se conserva (la compactación sí ocurrió); lo que no se anuncia es continuidad. Verificado: caso listo `tokens=4 ≤ 24000 → ready`; caso retenido enorme `tokens=50002 > 24000 → not ready`. La limitación de un mensaje reciente retenido que excede la ventana se acepta como controlada; no se modificó la semántica de corte de Pi.
- **A3 — Seguridad multiinquilino integrada (gateway real + SQLite temporal + adaptador stub):** resultado `unknown` con valor devuelto → `execute` se invocó **exactamente 1 vez**, `billing:{status:"held"}`; resultado `unknown` con excepción → 1 invocación, `billing:{status:"held"}`, error propagado (sin reintentos del gateway); usuario sin saldo → `execute` **0 veces**, error 402 previo. Saldo final: 2 reservas retenidas (6,99904 CNY) sin liberar ni reenviar. Los errores sanitizados de MT no casan la clasificación segura de H04, así que tampoco producen reducciones/reintentos desde el resumidor; limitación aceptada y documentada, sin rediseñar el gateway ni la facturación.
- **A4 — Trazabilidad:** tipos de evidencia por grupo K — *integración* (sesión/SDK real con proveedor simulado): K09 (HTTP), K25–K29, K32; *integración billing/gateway*: K30–K31; *aisladas* (función SDK con streamFn simulado): K01–K08, K10–K20, K23–K24, K27, K33–K35; *inspección + ejecución*: K21 (instalación Bun real), K22 (comandos), K31 punto de persistencia. **K29 se reclasifica** de FAIL a *limitación controlada aceptada*: existe error explícito y, con A2, ya no se anuncia éxito falso; la continuidad en ese escenario sigue sin lograrse (no se declara PASS de continuidad). Ningún caso quedó NOT RUN tras esta fase salvo las evaluaciones cualitativas de resúmenes con modelos reales (CTX-1.4, Parte B).
- **A5 — Freeze:** `bun run build` OK, `git diff --check` OK, `bun run typecheck` con el mismo único error preexistente de canal y ninguno nuevo. Commit de cierre registrado en el informe de CTX-1.4 (§1); ese SHA es el baseline de CTX-1.4.
