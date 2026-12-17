# CTX-1.5 — Session Context & Model Identity Consistency — Report

> Fase: **CTX-1.5** (autorizada tras el cierre de CTX-1.4 en Gate E). Estado: **detenido en Gate F — Session Context & Model Identity Qualification**. No se inició CTX-1.6.

## 1. Bases y estado

| Elemento | Valor |
|---|---|
| Baseline original | `a6c344abc14eb316ab02e17f226c14f7c1fa3a60` |
| Baseline CTX-1.5 | `10b6205908aa863894da4934b652981193f4924b` (cierre CTX-1.4) |
| **SHA definitivo CTX-1.4** | **`bac21d138fd78fd90e4e91beacdcdf3d539b27df`** (incluye implementación `a8f9b9f1` del propietario + cierre Part A: foco en split-turn y reglas de idioma/hechos) |
| Rama | `feature/ctx-1-agent-context-reliability` |
| Part A CTX-1.4 | A1 foco verificado en las 5 llamadas del prefix; A2 reglas de idioma predominante y hechos/estimaciones en los 4 prompts; A3/A4 trazabilidad S↔criterios y Q1–Q4 NOT RUN; A5 freeze con build/typecheck/diff-check registrados (§6) |
| Candidato CTX-1.5 | Sin commitear sobre `bac21d13`: 5 archivos (+33/−13) y este informe |

## 2. Auditoría breve de identidades (antes)

| Concepto | Fuente antes de CTX-1.5 | Problema |
|---|---|---|
| Modelo persistido | Último `model_change` / último asistente en JSONL (`getAgentSession`) | Correcto, pero las estadísticas al recargar no decían de qué modelo eran |
| Modelo seleccionado (próxima operación) | Selector del frontend → `providerId/modelId` de la petición | La compactación manual ya no lo persistía (guarda `if (!operation)`), pero nada lo explicitaba |
| Modelo de compactación | `session.model` creado desde la selección de esa operación | Correcto en presupuestos; las stats emitidas no llevaban identidad |
| Resolución al recargar (local) | Proveedores locales de `conf` | Correcto |
| Resolución al recargar (MT) | **Ninguna**: el fallback local no encuentra rutas publicadas → `contextUsage=undefined` | El frontend caía a **262144 inventado**, discrepante con runtime/gateway |
| Ocupación vs acumulado | `getAgentContext` (ocupación) y `getAgentStats` (acumulado) ya separados en backend | Sin identidad ni marca de estimado; el frontend mezclaba con fallback propio |

## 3. Cambios CTX-1.5 (diff mínimo, 5 archivos)

- **`types.ts`**: `AgentContext` gana `providerId?`, `modelId?`, `estimated?` (aditivo; ningún DTO público pierde campos).
- **`sessions.ts`**: `getAgentContext(history, window, identity?)` incluye identidad cuando se pasa y `estimated` (true solo en la ruta de estimación pura; false cuando hay usage anclado). `getAgentSession` resuelve la ventana al recargar con la cadena: sesión activa → modelo local configurado → **gateway MT** (`modelGateway.resolve("text", provider, modelId)` + `getModelLimits(route.providerId, upstream.model)`), capturando cualquier fallo a `0` (sin datos) sin romper la carga. La resolución es solo lectura de routing: sin inferencia, sin reservas, sin llamadas pagadas, y solo se usa el número de contexto (nunca credenciales/endpoints). Las comprobaciones de identidad/autorización/revisión del gateway se conservan intactas (un modelo público inexistente falla y degrada a sin datos).
- **`runtime/index.ts`**: las estadísticas emitidas durante la operación (3 sitios: microtask post-mensaje, inicial y finally) usan un helper local que pasa la identidad del modelo **de esta sesión/operación** (`session.model`). La selección para compactar sigue sin persistirse (`if (!operation)` intacto; el mecanismo nativo `appendModelChange` en turnos normales no se tocó).
- **`conversation.vue`**: eliminado el fallback independiente `262144` (`?? 0`); la ventana visible sale solo de capacidades resueltas por backend (stats o catálogo).
- **`contextUsage.vue`**: guarda `window > 0` (sin %), distintivo «estimado» solo cuando `usage.estimated`, y modelo de las estadísticas cuando el backend lo aporta. El acumulado ya estaba rotulado («对话累计用量»); la ocupación es el número principal del popover.

Sin nuevos registros persistentes (las stats son efímeras; la resolución MT es de solo lectura), sin cambios de formato JSONL, ramas, tombstones, adjuntos, planes, objetivos ni automatizaciones (I17–I19/I26).

## 4. Matriz I01–I26 (ejecutada)

Métodos: **I**ntegrada = `run()`/sesión/gateway reales con proveedores simulados; **A**islada = función SDK/servidor con stream simulado; **E**stática = inspección/grep del diff.

| I | Escenario | Método | Obtenido | Estado |
|---|---|---|---|---|
| I01 | Compactar con modelo distinto no cambia el persistido | I (`run()`+HTTP simulado) | `model_change` antes/después `["gpt-5.5","small-sim"]` idénticos; compaction creada | PASS |
| I02 | Cambio de modelo en turno normal | I | `model_change` nuevo `small-sim` registrado | PASS |
| I03 | Compactación usa presupuestos del modelo de la operación | A (captura SDK) | small→1024, big→8192, sin selección alterna | PASS |
| I04 | Recarga MT resuelve ventana real | I (gateway real) | `128000`, identidad `multiTenant/gpt-sim` | PASS |
| I05 | Recarga MT ruta desconocida | I | `contextUsage=undefined`, mensajes intactos | PASS |
| I06 | Recarga local sin regresión | I (sesiones) | `128000` explícito | PASS |
| I07 | Stats sin inferencia/reservas | I (upstream inalcanzable + billing) | Resuelve sin HTTP; wallet sin cambios | PASS |
| I08 | Payload sin secretos | I | Sin `sk-` ni endpoints en `contextUsage` | PASS |
| I09 | Ocupación vs acumulado | I (sesiones) | Ocupación 7 tok vs acumulado 26200 tok | PASS |
| I10 | Identidad durante el run | I (`run()`) | Stats con `gpt-5.5/128000` | PASS |
| I11 | Estimado tras compactar sin respuesta | I | `estimated=true` | PASS |
| I12 | Sin fallback 262144 en frontend | E (grep) | Ausente en `components/agent/` | PASS |
| I13 | Transición a ventana menor (presupuestos) | A | `maxTokens=1024` capturado | PASS |
| I14 | Transición a ventana mayor | A | `maxTokens=8192` capturado | PASS |
| I15 | Readiness falsa tras compactar | I (`run()`) | Error explícito 409 (`约 50003 / 8192`), compaction persistida | PASS |
| I16 | Sesión legada sin `model_change` | I | Modelo desde último asistente (`unknown-sim`, 32768) | PASS |
| I17 | Rama con compaction | I | Resumen presente al reconstruir | PASS |
| I18 | Tombstone tras respuesta | I | `estimated=true` (ruta pura) | PASS |
| I19 | Planes/objetivos/colas intactos | I + diff | Campos presentes; diff sin tocar esos módulos | PASS |
| I20 | Identidad MT errónea | I | `resolve` falla controlado → sin datos | PASS |
| I21 | Revisión de ruta cambia límites | I | Recarga pasa 128000→64000 vigente | PASS |
| I22 | Estado no disponible en frontend | E | `window=0` → % guardado en 0; sin uso → «尚无用量数据» | PASS |
| I23 | Acumulado incluye compaction | I | `stats.tokens.input=25000` (20000+5000) | PASS |
| I24 | Tras respuesta, anclado a usage | I | `estimated=false` | PASS |
| I25 | Stats de compactación = modelo seleccionado | I (`run()`) | `gpt-5.5/128000`, `estimated=true` | PASS |
| I26 | Stats sin escrituras persistentes | I | Bytes del fichero idénticos tras `getAgentSession` | PASS |

### Comparación antes/después de estadísticas (muestras ejecutadas)
- Recarga MT: antes `undefined` → frontend mostraba ventana **262144** inventada. Después: `128000` real del upstream resuelto, con `providerId:"multiTenant"`, `modelId:"gpt-sim"`.
- Recarga local: antes `{tokens, contextWindow, percent}` anónimo. Después: mismos valores **+ identidad + `estimated`** (p. ej. `estimated:false` con usage, `true` solo-estimación).
- Durante compactación con otro modelo seleccionado: antes ventana del modelo de sesión sin identidad declarada. Después: identidad del modelo de la operación y, si lo reconstruido no cabe, **error 409 explícito** en lugar de éxito anunciado.

## 5. Limitaciones pendientes

1. **K29 heredada (aceptada en D.1):** un mensaje retenido que excede la ventana objetivo sigue sin poder continuar; ahora además el servidor lo dice explícitamente (409) tras persistir la compactación. Resolverlo exigiría cambiar la semántica de corte (fuera de alcance).
2. **Estimación:** la ocupación sigue siendo estimada (chars/4 de Pi) salvo el ancla de usage; el flag `estimated` lo declara, pero el número no es un conteo exacto del proveedor.
3. **Resolución MT al recargar** depende de la revisión vigente de la ruta/el proveedor: si la ruta se elimina, las stats quedan no disponibles (correcto por diseño, sin valor obsoleto).
4. **Fallback residual en scaffold de nodos** (`packages/nodeScaffold/src/nodeAi.ts:480`, `262144`): fuera del frontend de agente; el catálogo del servidor siempre aporta el valor resuelto, así que solo actuaría si un modelo careciera del campo en el DTO.
5. **Typecheck del server y web** bloqueados únicamente por errores preexistentes del baseline de canal (`getAdvertisements` eliminado del tipo `Channel` en HEAD `c7e3d6d3` con rutas/consumidores residuales en server y web); ninguno introducido por CTX-1.5 (ver §6).

## 6. Verificación

```
bun run typecheck   # apps/server: solo error preexistente de canal (HEAD), ninguno nuevo en los 5 archivos
bun run typecheck   # apps/web (vue-tsc): solo error preexistente del mismo refactor de canal (home/index.vue HomeAdvertisements), ninguno en agent/conversation
bun run build       # apps/server: OK
git diff --check    # OK (exit 0)
# Sin llamadas pagadas; proveedores simulados locales/en memoria; sesiones temporales fuera del repo.
```

## 7. Estado final

- Diff CTX-1.5: `types.ts`, `sessions.ts`, `runtime/index.ts`, `conversation.vue`, `contextUsage.vue` (+33/−13) y este informe, sin commitear sobre `bac21d13`.
- Sin cambios en canal, TrumanMap, skills/MCP, facturación, formato JSONL ni persistencia nueva; sin publicar/fusionar/desplegar.
- Detenido en **Gate F**. No se inicia CTX-1.6 sin autorización explícita.

## 8. Cierre Gate F (Parte A) — condiciones del propietario

Candidato revisado: `9a7901ee6c432ba9bdb1ff8fd8e7dbcaa1192530`. Correcciones y evidencia adicional:

1. **Misma-modelo en `getAgentSession`**: se calcula una única identidad de uso — la del modelo de la sesión activa si la hay (operación en curso), o el persistido en reposo — y ventana e identidad de `contextUsage` salen siempre de ella. El `providerId/modelId` de nivel superior sigue siendo el modelo establecido persistido (no cambia por compactar con otro modelo). Evidencia integrada (A1): durante una compactación en vuelo con `gpt-5.5` sobre sesión persistida `small-sim`, `contextUsage={gpt-5.5,128000,estimated:true}` y nivel superior `small-sim`; tras terminar, las stats vuelven a `small-sim/8192` y no hay `model_change` nuevo.
2. **Identidad pública MT vs upstream**: en rutas MT la identidad reportada es siempre la pública (`multiTenant` + modelo público persistido); la identidad upstream (`route.providerId`/`upstream.model`) se usa solo internamente para resolver la ventana vía `getModelLimits` y nunca se expone. Evidencia: payload sin `relay-sim`/`gpt-5.5` ni secretos.
3. **MT inactivo por gateway primero**: si el proveedor persistido es el virtual `multiTenant` y MT está activado, se resuelve por `modelGateway.resolve` antes que cualquier configuración local; un fallo degrada a sin datos. Evidencia: con un proveedor local señuelo de igual ID y ventana 999999, el resultado es la ventana real del gateway (128000), sin reservas ni cargos (wallet intacta).
4. **Semántica de `estimated`**: ahora es `true` cuando (a) no hay ancla de usage, (b) el ancla pertenece a otro modelo que la identidad objetivo, (c) hay mensajes posteriores al ancla estimados por caracteres, o (d) hay borrado posterior a la respuesta. Solo es `false` con ancla compatible y sin cola. Evidencia: A4 (misma identidad → false), A4b (ancla + cola → true, 1059 tok), A4d (identidad distinta → true).
5. **Reconciliación I01–I26**: la matriz §4 se mantiene con estas precisiones — I03 queda reforzado por A1 (integración real, no solo captura); I09 se corrige el umbral aritmético inicial (ocupación real 7 vs acumulado 26200, comportamiento correcto); I24 se acota al caso ancla compatible sin cola (A4b/A4d cubren los casos mixtos); I11/I15/I18 sin cambio. Ningún criterio autorizado queda sin evidencia ejecutada o inspección declarada como tal.
6. **Pruebas adicionales ejecutadas**: 7 checks MT/gateway (decoy local, identidad pública, estimated mixto, sin cargos) y 5 checks de integración `run()`+HTTP simulado en vuelo (A1). Sin llamadas pagadas; sesiones y datos temporales fuera del repo.

**Congelación:** commit independiente de cierre sobre `9a7901ee`; su SHA es la baseline registrada de CTX-1.6.
