# CTX-1.1 — Effective Model Limits & Capability Integrity — Report

> Fase: **CTX-1.1** (Gate A aprobado con condiciones). Estado: **detenido en Gate B — Effective Model Limits Qualification**. No se inició CTX-1.2.

## 1. Base y estado del candidato

| Elemento | Valor |
|---|---|
| SHA base del milestone | `a6c344abc14eb316ab02e17f226c14f7c1fa3a60` |
| HEAD al implementar | `c7e3d6d3aa032ef0bcf19c56f431e4347691a915` — commit del propietario en esta rama que incluye sus cambios en `apps/server/src/utils/channel/toonflow.ts`/`types.ts` y los documentos CTX-1.0; el working tree estaba limpio al empezar CTX-1.1 |
| Rama | `feature/ctx-1-agent-context-reliability` |
| Estado del candidato | Cambios de CTX-1.1 **sin commitear** (HEAD sigue en `c7e3d6d3`); working tree: `M apps/server/src/utils/ai/modelContextLimits.ts`, `M apps/server/src/utils/ai/provider.ts`, `?? docs/CTX-1.1_Effective_Model_Limits_Report.md` |
| Cambios preexistentes del propietario en canal | Preservados exactamente; no forman parte de este diff ni de futuros commits de este milestone (`git diff --stat` de CTX-1.1: solo los 2 archivos de abajo, 45 inserciones / 14 borrados) |
| Sin publicar/fusionar/desplegar; sin llamadas pagadas; sin tocar sesiones reales | Cumplido |

## 2. Decisiones del propietario aplicadas

- **D1 (aprobada):** resolución independiente por campo. Prioridad: configuración explícita → tabla exacta → Pi exacto → fuzzy → fallback.
- **D2 (limitación de alcance):** no se introducen campos de límites por ruta multiinquilino. Limitación documentada en §9.
- **D3 (condicionada):** la política adaptativa de compaction (reserva / historial reciente / salida del resumen) queda **pendiente de cualificación en CTX-1.2**; CTX-1.1 no toca presupuestos de compaction ni `SettingsManager`.
- **D4 (modificada):** segmentación **no destructiva** en CTX-1.2 — prohibido truncar silenciosamente mensajes originales sobredimensionados. Registrado para CTX-1.2/1.3.
- **D5:** TrumanMap fuera de alcance. Sin cambios.
- **D6 (condicionada):** compartir la protección acotada con `generateBranchSummary()` se evalúa en CTX-1.2 sin modificar la semántica de ramas.

**Corrección obligatoria registrada para CTX-1.2** (no implementada en esta fase): el transporte MT debe preservar el presupuesto solicitado por el llamador (p. ej. el del resumidor de Pi) con una lógica equivalente a:

```
Math.min(options.maxTokens ?? configuredMaxTokens, configuredMaxTokens)
```

Hoy `apps/server/src/agent/runtime/requests.ts:248` sobrescribe incondicionalmente con `configured.model.maxOutputTokens` en rutas MT (auditoría §7). Queda para la fase de política de compactación.

## 3. Cambios implementados

### 3.1 `apps/server/src/utils/ai/modelContextLimits.ts`

- Nueva `findExactModelContextLimits(modelId)`: solo `item.id === modelId` (sin normalización ni sufijos).
- Nueva `findFuzzyModelContextLimits(modelId)`: el comportamiento fuzzy anterior (normalización, prefijo de proveedor, sufijos extraíbles, exclusión distill/fine-tuned, alias con fecha GPT/Claude, regex legado).
- `findModelContextLimits` se conserva como envolture `exacto ?? fuzzy` por compatibilidad de importaciones.
- Sin cambios en los valores de la tabla.

### 3.2 `apps/server/src/utils/ai/provider.ts` (`getModelLimits`)

- Resolución **campo a campo** (`contextWindow` y `maxTokens` por separado) con la prioridad D1: `explicit → tableExact → piExact → tableFuzzy → piConsensus → fallback`.
  - `piExact`: modelo del catálogo Pi integrado con mismo `id` y mismo `provider` (semántica previa conservada).
  - `piConsensus`: valor único compartido por todos los candidatos Pi con ese `id` (semántica previa conservada); forma parte del nivel «Pi» cuando no hay exacto por proveedor.
- **Fallback conservador nuevo:** `contextWindow = 32768`, `maxTokens = 8192` (antes `262144/32768`).
- **Procedencia identificable sin infraestructura nueva:** el retorno añade `contextWindowSource` y `maxTokensSource` (`"explicit" | "tableExact" | "piExact" | "tableFuzzy" | "piConsensus" | "fallback"`; tipo exportado `ModelLimitSource`). Los consumidores actuales desestructuran campos concretos, así que el DTO público de catálogo/gateway no cambia.
- **Validación controlada:** un valor explícito presente pero inválido (no entero seguro o ≤ 0: `0`, negativos, decimales, `NaN`, strings) se rechaza con error `status:400` («modelo配置无效：contextWindow/maxOutputTokens 必须是正整数»). Los valores ya llegaban validados por `providerSchema` en los flujos normales; la guarda cubre llamadas directas y datos históricos no saneados.
- **Coherencia del par resuelto:** si `maxTokens > contextWindow` tras resolver (configuración explícita incompatible o mezcla de fuentes), `maxTokens` se **topa a `contextWindow`**. Una salida mayor que la ventana no es ejecutable en ningún protocolo; el tope evita enviarla y hace coherente la reserva. La restricción de protocolo existente para `openai-responses` (`maxTokens ≥ 16`, `modelAdapters.ts:73`) se mantiene intacta y se aplica tras la resolución.

Justificación del diff mínimo: solo cambian la función de resolución y el split exacto/fuzzy; ninguna firma pública cambia salvo campos aditivos de procedencia en el retorno.

## 4. Resultados exactos de la verificación (proveedores simulados, inline)

Ejecución de la función real (`getModelLimits`) con `TOONFLOW_DATA_DIR` temporal. Antes = matriz A de CTX-1.0; Después = CTX-1.1.

| Caso | Antes | Después |
|---|---|---|
| `gpt-5.5` explícito `128000/16384` (relé) | `1050000/128000` | **`128000/16384`** (`explicit/explicit`) ✅ |
| `gpt-5.5` solo `contextWindow=128000` | `1050000/128000` | **`128000/128000`** (`explicit/tableExact`) ✅ |
| `gpt-5.5` solo `maxOutputTokens=8192` | `1050000/128000` | **`1050000/8192`** (`tableExact/explicit`) ✅ |
| Sin tabla, solo `contextWindow=64000` | `64000/32768` | **`64000/8192`** (`explicit/fallback`) ✅ |
| Desconocido sin config | `262144/32768` | **`32768/8192`** (`fallback/fallback`, identificable) ✅ |
| `openai/gpt-5.5` + explícito `128000/16384` | `1050000/128000` | **`128000/16384`** ✅ |
| `gpt-5.5-latest` sin explícito | `1050000/128000` | `1050000/128000` (`tableFuzzy/tableFuzzy`) ✅ |
| `deepseek-v4-flash-distill` | `262144/32768` | `32768/8192` (`fallback`, exclusión conservada) ✅ |
| `claude-sonnet-4-5-20250929` explícito `999999/999999` | `200000/64000` | **`999999/999999`** (`explicit/explicit`) ✅ |
| `gpt-5.4-mini-20990101` | `400000/128000` | `400000/128000` (`tableFuzzy`) ✅ |
| `qwen3.5-plus-thinking` | `1000000/65536` | `1000000/65536` (`tableFuzzy`) ✅ |
| Incompatible: explícito `32000/128000` (sin tabla) | `32000/128000` (par incoherente devuelto tal cual) | **`32000/32000`** (tope coherente) ✅ |
| Incompatible mixto: contexto explícito `32000`, max de tabla `128000` | `1050000/128000` | **`32000/32000`** ✅ |
| Inválidos: `0`, `-5`, `1.5`, `NaN`, string | ignorados/tabla | **THROW 400 controlado** en los 5 casos ✅ |

### Consistencia catálogo / runtime / MT (proveedor simulado en `settings.json` temporal)

Configuración simulada: proveedor `relay-sim` con `gpt-5.5` explícito `128000/16384` y `unknown-sim` sin límites.

| Consumidor | `gpt-5.5` | `unknown-sim` |
|---|---|---|
| `getConfiguredModel()` (runtime) | `128000 / 16384` | `32768 / 8192` |
| `listAiModels()` (catálogo) | `128000 / 16384` | `32768 / 8192` |
| `textAdapter.publicModel()` (MT) | `128000 / 16384` | `32768 / 8192` |
| `maximumUsage()` → base de reserva MT | `{input:128000, output:16384, cacheRead:128000, cacheWrite:128000}` | `{input:32768, output:8192, cacheRead:32768, cacheWrite:32768}` |

`createAgentModel` registra el modelo Pi con estos mismos valores (`agent/runtime/model.ts:44`): catálogo, runtime y gateway quedan consistentes por construcción (una única función). Antes, la reserva MT del caso `gpt-5.5` era `input/cache*: 1050000, output: 128000` — el cambio corrige la sobre-reserva sin tocar `packages/multiTenant/**` ni el esquema de rutas.

### Comandos y resultados

| Comando | Resultado exacto |
|---|---|
| Matriz simulada A + inválidos (inline) | 18/18 casos conforme a la tabla anterior |
| Consistencia simulada (inline, proveedor temporal) | Coherente en los 4 consumidores (§4) |
| `bun run typecheck` (`apps/server`) | **Falla con 1 error preexistente en HEAD**, ajeno a CTX-1.1: `src/routes/channel/community/getAdvertisements.ts(5,31): TS2339 Property 'getAdvertisements' does not exist on type 'Channel'` (el commit del propietario `c7e3d6d3` retiró el método del tipo y dejó la ruta). Ningún error en los archivos de este diff. No corregido: fuera de alcance e implicaría tocar archivos del propietario. |
| `bun run build` (`apps/server`) | OK — *Bundled 79 modules*, workers generados |
| `git diff --check` | OK (exit 0, sin avisos) |

## 5. Impacto en consumidores y facturación

- **Runtime Pi** (`createAgentModel`): ventana/salida reales del modelo; umbrales de `shouldCompact`, `%` de UI y cortes usan por fin la ventana configurada. Modelos desconocidos pasan de `262144` a `32768` de ventana: la auto-compactación disparará mucho antes (conservador, decisión del propietario; la política de presupuestos se cualifica en CTX-1.2).
- **Catálogo web**: muestra los mismos valores resueltos; modelos descubiertos vía API (`utils/ai/models.ts` guarda `inputTokenLimit/outputTokenLimit` como explícitos) ahora prevalecen, incluidos los servidos por relés/gateways con `id` de modelo conocido.
- **Multiinquilino**: `publicModel`, validación Responses ≥16 y `maximumUsage` consumen la misma resolución. Reservas proporcionales a la ventana real (ej. §4: de `3×1050000+128000` a `3×128000+16384` tokens de reserva en el caso simulado). Sin cambios de esquema ni de liquidación (held/unknown/capped intactos).
- **Compatibilidad histórica:** configuraciones existentes (con/sin campos) siguen resolviendo; la tabla y el fuzzy solo aplican a campos no explícitos. El wrapper `findModelContextLimits` se conserva. La procedencia es aditiva en el retorno interno; ningún DTO público cambia.
- **Sesiones reales:** no se leyó ni modificó ninguna sesión; solo se usaron datos temporales fuera del repo.

## 6. Limitaciones pendientes (fuera de CTX-1.1)

1. **D2:** no existe límite por ruta MT; la fuente explícita es la config del modelo upstream del proveedor. Una ruta hacia un upstream con límite efectivo distinto sin reflejarlo en su modelo seguirá resolviéndose desde esa config/tabla.
2. **Fallback en bordes de lectura:** `sessions.ts:645` (recarga de sesión sin proveedor local, típico MT) y los fallbacks `262144` de `conversation.vue:157` / `packages/nodeScaffold/src/nodeAi.ts:480` solo actúan cuando el catálogo no trae el modelo; el catálogo ya devuelve el valor resuelto (incl. fallback `32768`). Unificar esos bordes es la Task 5 del plan (fase posterior).
3. **Procedencia no expuesta en DTO públicos:** `listAiModels`/gateway proyectan solo valores (correcto para no filtrar internos); la procedencia queda en el retorno interno de `getModelLimits` para diagnóstico.
4. **Política de compaction y SDK:** intactos por alcance (D3/D4/D6 y corrección `maxTokens` en `requests.ts:248`, §2).
5. **Typecheck del server:** bloqueado por el error preexistente de `getAdvertisements` en HEAD (§4); requiere decisión del propietario por ser su cambio en curso.

## 7. Archivos del milestone

| Archivo | Justificación |
|---|---|
| `apps/server/src/utils/ai/modelContextLimits.ts` | Separar match exacto de fuzzy (D1) |
| `apps/server/src/utils/ai/provider.ts` | Resolución por campo, fallback `32768/8192`, procedencia, validación y tope coherente |
| `docs/CTX-1.1_Effective_Model_Limits_Report.md` | Este informe |

Diff total: 2 archivos de código (+45/−14) y este documento. Sin dependencias, sin SDK, sin esquema MT, sin sesiones, sin canal del propietario.

## 8. Adenda de cierre (Gate B, Part A)

- **A.1/A.2 — Prioridad aceptada:** explícito → tabla exacta → Pi exacto → Pi consenso por ID → fuzzy → fallback `32768/8192`. En la implementación inicial el fuzzy precedía al consenso; se alineó el orden de candidatos al aceptado (sin cambios de valores en la matriz A: los casos fuzzy seguían sin consenso aplicable y viceversa).
- **A.3 — Consenso Pi por campo solo sobre IDs exactos:** `matches` filtra `item.id === model.id` y el consenso se evalúa por campo (`every` sobre ese campo). Verificado con casos reales del catálogo Pi 0.85.1 (961 ids):
  - `gpt-5.3-codex-spark` (proveedor no coincidente): contexto con consenso → `128000` (`piConsensus`); salida sin consenso → `8192` (`fallback`). Independencia por campo demostrada.
  - `deepseek-ai/DeepSeek-V4-Flash-0731`: contexto sin consenso → `32768` (`fallback`); salida con consenso `384000` (`piConsensus`) topada a `32768` — ver A.4.
  - `claude-fable-5` / `claude-opus-4-5` (sin tabla): `piConsensus/piConsensus` puros.
- **A.4 — Ajuste por incoherencia numérica conservando procedencia:** cuando `maxTokens > contextWindow` resuelto, el valor se topa a la ventana, pero `maxTokensSource` conserva la fuente original del campo (evidencia: caso `deepseek-ai/...` anterior, `maxTokensSource:"piConsensus"` con valor topado `32768`).
- **A.5 — Error preexistente reproducido sobre el baseline actualizado:** con los dos archivos de CTX-1.1 revertidos temporalmente a `c7e3d6d3` (sin el diff del milestone), `bun run typecheck` en `apps/server` reproduce exactamente el mismo único error: `src/routes/channel/community/getAdvertisements.ts(5,31): TS2339 Property 'getAdvertisements' does not exist on type 'Channel'`. Árbol restaurado tras la comprobación. No se modificó la integración de canal ni sus rutas (A.6).
- **A.7 — Plan actualizado:** `docs/CTX-1_Implementation_Plan.md` incorpora las decisiones de Gates A y B (prioridad aceptada, fallback `32768/8192`, fórmula CTX-1.2 de D3, D4 no destructiva para CTX-1.3, requisitos B.4) y elimina las instrucciones obsoletas (fallback `262144`, truncado de mensajes, fórmula anterior de Task 2).
- **A.8 — Sin cambios ajenos:** el diff del milestone contiene solo `provider.ts`, `modelContextLimits.ts` y documentación; los archivos de canal del propietario no se incluyeron.
- **A.9 — Commit de cierre:** ver SHA registrado en el informe de CTX-1.2; ese SHA es el baseline de CTX-1.2.
