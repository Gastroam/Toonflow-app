# CTX-1.0 — Context Audit (Agent Context Management & Compaction Reliability)

> Fase: **CTX-1.0 Baseline, Context Audit & Implementation Qualification**.  
> Este documento es evidencia de auditoría. No contiene cambios de código de producción.  
> Repositorio: `Gastroam/Toonflow-app` · Rama de trabajo: `feature/ctx-1-agent-context-reliability` (local, sin publicar).

## 0. Base verificada

| Elemento | Valor |
|---|---|
| SHA base (HEAD) | `a6c344abc14eb316ab02e17f226c14f7c1fa3a60` (`docs: translate multi-tenant development documentation to Spanish`, 2026-12-15) |
| Rama al iniciar | `master` → creada `feature/ctx-1-agent-context-reliability` sin tocar el working tree |
| Working tree preexistente (del propietario, preservado intacto) | `M apps/server/src/utils/channel/toonflow.ts`, `M apps/server/src/utils/channel/types.ts` (6 inserciones, 40 borrados) |
| Pi Coding Agent / Pi AI instalados | `0.85.1` / `0.85.1` (`apps/server/node_modules/@earendil-works/...`), fijados en `apps/server/package.json` |
| Mecanismo de parches Pi | `patchedDependencies` en `package.json` raíz → `patches/piCodingAgent.patch`, `patches/piAgentCore.patch` (ambos para `0.85.1`) |
| Gestor de paquetes | `bun@1.4.5` (`packageManager`) |
| Docs multiinquilino consultadas | `.agent/multiTenantContext.md`, `.agent/multiTenant.md` (regla línea 168: reservar según ventana/max salida/caché) |

Restricciones respetadas en esta fase: sin cambios en producción, sin actualizar Pi SDK, sin dependencias nuevas, sin extensiones externas, sin aumentar límites de petición, sin tocar historiales/preferencias/MCP, sin llamadas pagadas, sin publicar/fusionar/desplegar. La reproducción se hizo con ejecución inline y proveedores simulados; **no se añadieron archivos de pruebas al repo** (norma del repositorio: las pruebas son del personal de QA; aquí solo se ejecutaron verificaciones manuales).

## 1. Flujo actual (chat principal de agente)

```
apps/web/src/components/agent/conversation.vue (compactContext / "stats")
  → POST /api/agent { operation:"compact", providerId, modelId, thinkingLevel }   (apps/server/src/routes/agent.ts)
  → run() en apps/server/src/agent/runtime/index.ts
      → createAgentModel()  → getConfiguredModel() → getModelLimits()               (utils/ai)
      → createAgentResources() → SettingsManager.inMemory() vacío                   (agent/runtime/resources.ts)
      → createAgentSession({ model: runtimeModel, ...resources })                   (Pi SDK)
      → session.compact() manual  |  prompt() con auto-compaction interna de Pi
  → Pi: shouldCompact / prepareCompaction / generateSummaryWithUsage → streamFunction (envuelto por configureAgentRequests)
```

Hechos clave del flujo:

- El modelo que resume en un `/compact` manual es el **seleccionado en la UI en ese momento** (`conversation.vue:332-338` envía `selectedModelChoice`), no necesariamente el que generó el historial. Además, en operación `compact` el server **no** anexa `model_change` (`runtime/index.ts:257-263`, el bloque está bajo `if (!operation)`).
- La operación de compactación exige sesión existente, chat principal e idle (`routes/agent.ts:41-44`, `runtime/index.ts:122,173-176`); errores `Already compacted` / `Nothing to compact (session too small)` se traducen a «暂无可压缩的上下文».
- Existe un guard propio: si el resumen viene vacío, se rechaza y se conserva el contexto (`runtime/index.ts:298-304`).

## 2. `getModelLimits()` y consumidores

`apps/server/src/utils/ai/provider.ts:105-121`. Consumidores encontrados (búsqueda completa):

| Consumidor | Uso |
|---|---|
| `utils/ai/index.ts:33` (`getConfiguredModel`) | Fija `model.contextWindow/maxOutputTokens` que luego usa `createAgentModel` para registrar el modelo Pi |
| `utils/ai/index.ts:50` (`listAiModels`) | Catálogo mostrado en la UI (local) |
| `utils/multiTenant/modelAdapters.ts:64` (`textCapabilities`) | Capacidades públicas MT (`publicModel`) |
| `utils/multiTenant/modelAdapters.ts:73,128-133` | Validación Responses ≥16 y `maximumUsage` de facturación |
| `agent/runtime/sessions.ts:645` | Fallback de `contextWindow` para estadísticas al recargar una sesión |

El frontend no recalcula límites: usa los del catálogo del server (`apps/web/src/stores/settings.ts:197`, `conversation.vue:157` con fallback propio `262144`).

## 3. Resolución de límites: exacto vs fuzzy (hallazgo principal)

Orden actual en `getModelLimits()`:

1. **Tabla hardcodeada primero**: si `findModelContextLimits(model.id)` (`utils/ai/modelContextLimits.ts:159`) devuelve algo, se retorna tal cual y se ignora la configuración explícita del modelo, aunque el usuario haya fijado `contextWindow`/`maxOutputTokens` en el proveedor. El comentario del archivo lo declara intencional («优先于用户配置» = prioritaria sobre la config del usuario).
2. Config explícita del modelo (solo atajo si existen **ambos** campos, línea 108; si falta uno, mezcla campo a campo en líneas 118-119).
3. Catálogo Pi integrado (`getBuiltinModels`): solo si todos los candidatos con ese `id` coinciden en el valor.
4. Fallback `262144 / 32768`.

Comportamiento del matcher fuzzy (`modelContextLimits.ts:141-186`): normaliza la `id` (NFKC, minúsculas, guiones letra↔dígito, reordena `claude-{n}-{familia}`, compacta fechas), acepta **prefijo de proveedor arbitrario** (`(?:^|-){nombre}$`), elimina sufijos en bucle (`-latest`, `-free`, `-thinking`, `-reasoning`, `-low/-medium/-high/-xhigh`, `-max`, `-off`, `-v{*}`, `-nitro`, `-online`…), excluye `distill/fine-tuned`, y permite alias con fecha solo para familias GPT-5/6, GPT-4.1 y Claude.

### Matriz de reproducción A (proveedor simulado, ejecución inline de la función real)

| # | Caso simulado | Resultado real | Esperado si mandara lo explícito |
|---|---|---|---|
| A1 | `gpt-5.5` con config usuario `128000/16384` (relé) | **`1050000/128000`** (tabla) | `128000/16384` ❌ |
| A2 | `gpt-5.5` con solo `contextWindow=128000` | **`1050000/128000`** ❌ | `128000/...` |
| A3 | Modelo sin tabla, solo `contextWindow=64000` | `64000/32768` ✅ | `64000/...` |
| A4 | Modelo desconocido sin config | `262144/32768` (fallback silencioso) | — (aceptable si se señalara) |
| A5 | `openai/gpt-5.5` (prefijo) + config `128000` | **`1050000/128000`** ❌ | `128000/...` |
| A6 | `gpt-5.5-latest` | `1050000/128000` (fuzzy por sufijo) | — |
| A7 | `deepseek-v4-flash-distill` | `262144/32768` (excluido correctamente) | — |
| A8 | `claude-sonnet-4-5-20250929` con config `999999` | **`200000/64000`** (tabla) ❌ | `999999` |
| A9 | `gpt-5.4-mini-20990101` (fecha inventada) | `400000/128000` (alias GPT) | — |
| A10 | `qwen3.5-plus-thinking` | `1000000/65536` (fuzzy) | — |

**Conclusión**: la ventana «real» configurada se pierde siempre que la `id` casa con la tabla (exacta o fuzzy). Una ventana inflada retrasa la auto-compactación hasta `window-16384` y el overflow lo devuelve el proveedor real; una ventana desinflada compacta prematuramente y recorta el historial útil. El descubrimiento de modelos (`utils/ai/models.ts:38` guarda `inputTokenLimit/outputTokenLimit` como config explícita) tampoco surte efecto si hay match en tabla.

## 4. Resolución local vs multiinquilino y facturación

- **Local**: `getConfiguredModel` (`utils/ai/index.ts:20-39`) lee el proveedor desde `settings.json` (`customProviders` / cuenta Toonflow) y aplica `getModelLimits(upstreamProviderId, model)`.
- **Multiinquilino**: no existe un límite de contexto por ruta en el schema de ruta (`providerId`, `upstreamModelId`, precios, `revision`). La única fuente es la config del modelo upstream del proveedor, pero pasa por el mismo `getModelLimits` → la tabla manda igual (caso A1). El catálogo público MT se construye de `textCapabilities()` (`gateway/index.ts:315-332`).
- **Reserva/liquidación**: `maximumUsage` (`modelAdapters.ts:128-133`) reserva conservadoramente `{ input: contextWindow, output: maxTokens, cacheRead: contextWindow, cacheWrite: contextWindow }` por cada llamada lógica (la regla `.agent/multiTenant.md:168` exige reservar según ventana). Con una ventana inflada x8, la reserva se multiplica ~x8: una cuenta ordinaria puede ser rechazada por saldo insuficiente **antes** de la primera llamada, y la liquidación real queda topada a la reserva (`billing/index.ts:223-224`, la plataforma absorbe la diferencia). Cada llamada de resumen de una compactación pasa por `modelGateway.run` con su propia reserva (`requests.ts:375-391`), así que compactar por bloques multiplica reservas secuenciales (cada una se liquida/libera al terminar esa llamada).
- **Uso para liquidar**: el tracker de uso por cable (`utils/ai/billingUsage.ts`) solo acepta exactamente un éxito upstream por llamada lógica; si no hay evidencia fiable, la reserva queda retenida (held), nunca se liquida a cero. Esto ya está bien diseñado y **no debe tocarse**; CTX-1 solo debe corregir el tamaño de la reserva vía la ventana correcta.

## 5. `SettingsManager` y puntos de creación de sesiones

| Punto | SettingsManager | Compactación resultante |
|---|---|---|
| Chat principal (`runtime/index.ts:264` + `resources.ts:12,47`) | `SettingsManager.inMemory()` **vacío** (default de `createAgentResources`) | Defaults Pi: `enabled:true, reserveTokens:16384, keepRecentTokens:20000` |
| `singleAgent` (`utils/singleAgent/index.ts:229-246`) | `inMemory({ compaction:{enabled: options.compaction===true}, retry… })` | Defaults Pi de tokens; auto-compactación solo si el llamador la pide (p. ej. trumanMap) |
| Subagentes (`runtime/subAgent.ts:70-81`) | `inMemory({ compaction:{enabled:false}, retry… })` | Desactivada (correcto para tareas delegadas cortas) |

Reproducción C (SDK real, inline): los tres casos devuelven `keepRecentTokens:20000` y el umbral de disparo es `tokens > window − 16384` (128k→111616; 262144→245760; 1050000→1033616). **ToonFlow no escala ningún presupuesto con la ventana del modelo** y no existe UI para estos valores. Nota: `createAgentResources` se llama en `runtime/index.ts:246` **después** de `createAgentModel` (línea 177), y en `singleAgent/index.ts:226` antes del manager (229): en ambos sitios los límites resueltos ya están disponibles para derivar los settings.

## 6. Pi Coding Agent 0.85.1 inspeccionado (código instalado + parches)

- `DEFAULT_COMPACTION_SETTINGS = { enabled:true, reserveTokens:16384, keepRecentTokens:20000 }` (`dist/core/compaction/compaction.js:74-78`); `shouldCompact(tokens, window, settings) = tokens > window − reserveTokens`.
- Estimación: `estimateTokens` = chars/4 con el parche local CJK (cuenta cada carácter CJK como 4), imágenes = 4800 chars. `estimateContextTokens` usa el último `usage` válido + estimación del trailing. Sin tokenizer real: la estimación manda en umbral, corte y `%` mostrado (`sessions.ts:698-718` replica la misma lógica).
- `prepareCompaction` **no acota** `messagesToSummarize` respecto a `model.contextWindow`: corta dejando ~`keepRecentTokens` y devuelve todo lo anterior como un único bloque.
- `generateSummaryWithUsage` serializa **todo** el bloque en un solo prompt (`serializeConversation`) y llama al modelo **una vez**, con `maxTokens = min(0.8·reserveTokens, model.maxTokens)`. Sin chunking ni map-reduce. `serializeConversation` trunca cada tool result a 2000 caracteres, pero texto de usuario/asistente, *thinking* y argumentos de tool calls van íntegros; las imágenes desaparecen del texto serializado (el resumidor no las ve).
- Manual, umbral automático y overflow comparten `prepareCompaction` + `compact()`; el *split-turn prefix* usa el mismo camino con `0.5·reserveTokens`. `generateBranchSummary` sí acota por `tokenBudget = window − reserveTokens` al preparar entradas.
- Existe hook de extensión `session_before_compact` (6 referencias en `agent-session.js`) que puede devolver un resultado de compactación propio, usado tanto en manual como en auto. ToonFlow crea los loaders con `noExtensions:true` (`resources.ts:30`, `singleAgent/index.ts:237`): usarlo exigiría habilitar maquinaria de extensiones (aunque fuera interna).
- `SessionManager.appendCompaction(summary, firstKeptEntryId, tokensBefore, details, fromHook, usage)` existe y persiste la entrada estándar; ToonFlow hoy no la llama directamente.
- Parches locales ya aplicados y verificables en lo instalado: estimador CJK en `compaction.js` y cambios de cola/abort en `agent-session.js` (del `patches/piCodingAgent.patch`).

### Matriz de reproducción B (proveedor simulado sobre el SDK real)

| # | Simulación | Resultado |
|---|---|---|
| B1 | `generateSummaryWithUsage` con historial ~100k tokens estimados, ventana simulada 32000, `streamFn` falso que rechaza prompts que exceden la ventana (`context_length_exceeded`) | **Falla en la 1.ª y única llamada**: prompt de 400937 caracteres enviado de golpe; `maxTokens` pedido = 4096 |
| B2 | `prepareCompaction` (defaults) sobre rama con 2 mensajes grandes + recientes | Devuelve un bloque a resumir de **~100001 tokens estimados** sin ninguna relación con la ventana; `keepRecentTokens:20000` fijo |
| B3 | `tokensBefore` con `usage` del último asistente pequeño | Devuelve 13 (usa usage + trailing estimado): evidencia de que la estimación depende del último usage disponible, no del tamaño real acumulado |

**Conclusión**: un historial sobredimensionado (el caso que motiva CTX-1) no se puede recuperar con el mecanismo actual: el propio resumen no cabe en la ventana real, o rebota contra el presupuesto de bytes de ToonFlow.

## 7. Sobrescritura de `maxTokens` en el transporte multiinquilino (confirmada)

`apps/server/src/agent/runtime/requests.ts:248`:

```ts
...(configured?.route ? { maxRetries: 0, maxTokens: configured.model.maxOutputTokens } : {})
```

al inicio de `configureAgentRequests` (línea 22-23) y también en la llamada al stream principal. Efectos:

1. **Anula el `maxTokens` calculado por Pi para resumir** (`min(0.8·reserveTokens, model.maxTokens)`, hoy ≈13107 con defaults). En MT el resumen se pide con el máximo de salida completo del modelo: la petición puede exceder la ventana real (entrada serializada + salida máxima), o —si el máximo configurado es pequeño— truncar el resumen a `stopReason:"length"` y hacer fracasar la compactación (`getSummarizationFailure`).
2. `maxRetries: 0` anula también la política de reintentos que Pi pasa en opciones de resumir (deliberado en MT para no duplicar cargo, según `.agent/multiTenant.md:168`; debe mantenerse para reintentos *del proveedor*, pero no debe pisar el presupuesto de salida elegido por el llamador).
3. En local (sin ruta) no hay sobrescritura: manda el `options.maxTokens` de Pi.

En `utils/ai/index.ts:217` (`streamAi`, camino sin agente) ocurre la misma sobrescritura, pero ahí no hay compaction de Pi: el llamador no fija `maxTokens` de resumen. El arreglo mínimo es en `requests.ts`: aplicar el default de ruta **solo si** `options.maxTokens` no viene fijado por el llamador.

## 8. Persistencia, ramas, multimedia, borrados, cancelación y colas

- **Formato**: sesiones JSONL de Pi en `.agent/sessions/`; las entradas de compaction son `{ type:"compaction", summary, firstKeptEntryId, tokensBefore, details, usage }`. Nada de esto necesita cambio; CTX-1 no toca el formato.
- **Borrado de mensajes** (`sessions.ts:338-355`): reescribe entradas afectadas a tombstones `toonflowDeletedUser/toonflowDeletedEntry` conservando ids y árbol; las compaction/branch_summary descendientes también se tumban para que un resumen no resucite contenido borrado. Interacción con CTX-1: `prepareCompaction` camina la rama incluyendo tombstones (aportan 0 tokens y se omiten del resumen). Al compactar por bloques hay que mantener esta propiedad: ningún bloque puede resumir contenido ya tombstoneado en el momento de resumir.
- **Ramas** (`sessions.ts:361-426`): copiar una rama copia entradas de compaction remapeando `firstKeptEntryId` cuando hace falta; reanudar desde un mensaje (`runtime/index.ts:520-529`) ramifica el puntero sin borrar JSONL. La compactación por bloques debe producir **una sola** entrada de compaction final (igual que hoy) para no romper ramas ni contadores.
- **Multimedia**: las referencias de imagen viven en entradas custom (`toonflowImageAttachment`, `toonflowImageOffload`) y `requests.ts` reescanea la rama en cada petición; al resumir, Pi serializa solo texto: las imágenes históricas quedan fuera del resumen salvo por las notas de texto `{{ref}}`/offload que ya genera ToonFlow. CTX-1 no debe empeorar esto; el resumidor seguirá sin ver píxeles (riesgo aceptado y ya actual).
- **Cancelación**: abortar a mitad de una compactación manual llega por `session.abort()` (Pi) y por el `AbortSignal` compuesto de ToonFlow; Pi solo persiste la entrada de compaction al terminar con éxito, así que abortar una cadena por bloques debe seguir descartando el trabajo parcial (no persistir resúmenes intermedios como compaction).
- **Colas**: durante compactación el chat principal no admite prompts (`runtime/index.ts:134-135`); steer/followUp solo existen durante un run. Una compactación por bloques más larga aumenta la ventana de «chat ocupado»: el frontend ya muestra estado `compaction` y bloquea el envío; no requiere cambio de protocolo.

## 9. Mecanismo menos invasivo para compactación acotada por bloques

| Opción | ¿Manual y automática? | Invasividad | Veredicto |
|---|---|---|---|
| A. Extensión interna `session_before_compact` | Sí (ambos caminos pasan por el hook) | Alta: habilitar extensiones (hoy `noExtensions:true`), registrar handler programático en cada `createAgentSession`, mantenerlo en main y singleAgent | Descartada por restricción «no habilitar extensiones externas» y por superficie nueva |
| B. **Parche local sobre `generateSummaryWithUsage`** (chunking secuencial con merge por *update-summary* encadenado) | **Sí**: manual, umbral y overflow convergen en `compact()` → `generateSummaryWithUsage` | Media y acotada: un solo fichero del SDK, vía el mecanismo `patchedDependencies` ya en uso (§6: estimador CJK). Sin tocar protocolo ni persistencia | **Elegida** |
| C. Envolver solo `session.compact()` en ToonFlow | No: `_runAutoCompaction` no pasa por `session.compact()` | Baja pero incompleta: la auto-compactación seguiría de una sola llamada | Descartada como mecanismo único |
| D. Solo escalar `SettingsManager` (reserve/keepRecent) | Sí | Mínima | Necesaria pero **insuficiente** por sí sola: un historial > ventana sigue mandando un resumen único imposible |

**Recomendación (puente a CTX-1.1)**: **B + D**. (1) Settings escalados a la ventana real resuelta en cada creación de sesión. (2) Parche en `generateSummaryWithUsage`: dividir `currentMessages` en bloques cuyo tamaño estimado serializado quepa en `presupuesto = contextWindow − reserveTokens − maxTokensResumen`, resumir bloque a bloque encadenando `previousSummary`, sumar los `usage` con la misma lógica `combineUsage` de Pi, y devolver un único `{ text, usage }`. El *split-turn prefix* reutiliza la misma función. (3) Arreglar la sobrescritura de `maxTokens` (§7) para que el presupuesto de resumen de Pi sobreviva en MT. (4) Corregir la prioridad de `getModelLimits` (§3) para que todo lo demás (umbral, reservas de facturación, `%` de UI) reciba la ventana real.

## 10. Sistema adyacente fuera de CTX-1 (declarado, no oculto)

El chat del nodo trumanMap (`packages/nodes/trumanMap/src/agentSessions.ts`) tiene su propio sistema de compactación en cliente (presupuesto fijo `contextBudgetTokens = 16000`, resumen ≤30000 caracteres, detalle en `sceneStudio.vue`), también desacoplado de la ventana del modelo elegido. Es la misma clase de defecto, pero es otro subsistema con persistencia y transporte propios (vía `singleAgent` con `compaction:true` en algunos turnos). Se propone dejarlo **fuera de CTX-1** salvo decisión expresa en Gate A (ver D5 en el plan).

## 11. Riesgos y decisiones abiertas

- **Presupuesto de bytes de ToonFlow (32 MB por defecto, `requests.ts:118-119`)**: una petición de resumen por bloques debe respetar también este límite; el presupuesto por bloque debe calcularse en tokens **y** verificar bytes serializados, sin aumentar el límite (restricción de la fase).
- **Calidad del resumen encadenado**: resumir N bloques con update-summary acumulativo pierda menos que un resumen único truncado, pero la pérdida crece con N; el cap de salida por bloque debe ser generoso (≥4096) y el merge final debe conservar paths/errores exactos (los prompts de Pi ya lo exigen).
- **Deriva del estimador chars/4**: con la ventana real corregida, el error de estimación sigue existiendo; el presupuesto por bloque debe dejar margen (p. ej. usar el 80% de la ventana disponible) para absorberlo.
- **Facturación MT por bloque**: cada bloque es una llamada lógica con reserva propia; con la ventana corregida la reserva es la correcta, pero una compactación de muchos bloques retiene reservas secuenciales (nunca simultáneas). Sin cargo si se cancela antes de enviar (§8).
- **Migración de sesiones ya compactadas**: las entradas existentes se conservan; solo cambia cómo se calculan las siguientes. Sin migración de datos.

Decisiones concretas para Gate A: ver `docs/CTX-1_Implementation_Plan.md` (D1–D6).
