# CTX-2 — Full-Capacity Model Architecture & Production Runtime

> Rama `feature/ctx-2-full-capacity-models` desde `8493589d`. CTX-1 RC1 (tag `ctx-1-context-reliability-rc1` → `2cdbddb8`) y la integración musical offline quedan intactos. GF-MUS-2 suspendido; sin generaciones reales.

## A. Reproducción del incidente `muse-ember-1.1`

Configuración local del propietario (sin exponer credenciales), modelos afectados:

| Proveedor | Protocolo | ID configurado | Límites explícitos | Antes | Después |
|---|---|---|---|---|---|
| opencode | openai-responses | `muse-ember-1.1` | ninguno | **fallback 32768/8192** | **1048576 / 524288 (tableExact)** |
| openrouter | openai-responses | `meta/muse-ember-1.1` (+`:free`) | ninguno | fallback 32768/8192 | **1048576 / 524288 (tableFuzzy)** |
| opencode | openai-responses | `Muse Ember` (id-nombre duplicado) | ninguno | fallback | fallback (pendiente de perfil/anunciado o retirar el duplicado) |

Cadena causal demostrada:

1. Las entradas del propietario no fijan límites y el descubrimiento previo solo reconocía `inputTokenLimit`/`outputTokenLimit`, ausentes en OpenRouter/OpenCode: nada quedó almacenado.
2. El registro Pi del servidor (copia parcheada instalada) no contiene `muse-ember-1.1` estático (solo el catálogo completo en otra resolución lo enumeraba: meta 1048576/524288).
3. La tabla ToonFlow no tenía entradas Muse.
4. Resultado: fallback silencioso 32768/8192 como fuente de verdad del runtime, aunque el proveedor anuncia ~1M.

Con ventana efectiva 32768 y ~36K de entrada inicial, el clamp de Pi (`contextWindow − estimación − 4096`) deja ~0 para la salida: el truncamiento a 103 tokens con 35859 de entrada es coherente con una ventana efectiva errónea, aunque **la captura por sí sola no prueba** el campo HTTP exacto enviado (por eso la cualificación F captura payloads reales, §F).

## B. Contrato unificado de capacidades

- **Descubrimiento** (`fetchProviderModels`): variantes de campo de los proveedores reales — `contextWindow`, `context_length`/`context_window`, `max_input_tokens`, `max_output_tokens`, `max_completion_tokens`, `inputTokenLimit`/`outputTokenLimit`, anidados `top_provider.*` y `limits.{input,output}` — almacenadas como `advertised*` separadas de los overrides explícitos.
- **Resolución por campo e identidad exacta**: `explicit → advertised → tableExact → piExact → piConsensus → profile → tableFuzzy → fallback`, con procedencia por campo devuelta (`contextWindowSource`, `maxTokensSource`) y nunca sobreescribiendo overrides al refrescar (la fusión en el diálogo solo rellena campos `advertised*`).
- **Semántica de ventana**: `windowKind: "shared" | "independent"` + `maxInputTokens` cuando existe tope de entrada independiente. La salida solo se acota por la ventana en catálogos compartidos; capacidades explícitas/anunciadas/perfil independientes **no** reciben ese clamp en la resolución.
- **Perfiles Studio** por proveedor (`256k`/`512k`/`1m`/`2m`/`custom` con valores editables, salida provisional `min(524288, ctx/2)`): subordinados a toda capacidad verificada, con procedencia `profile` — nunca presentados como verificados. El fallback 32768/8192 deja de ser silencioso: queda marcado como `fallback` en catálogo, runtime e indicador.
- **Tabla**: entradas exactas `muse-ember-1.1`/`1.0` (1048576/524288, catálogo Pi) verificadas contra la configuración real.
- **Gateway**: los límites de ruta MT siguen mandando en `effectiveRequestMaxTokens` (nunca al alza); la resolución de límites del upstream conserva su procedencia.

## C. Planificación a capacidad completa

- Con límites correctos, la generación normal solicita **toda** la salida admitida: payloads HTTP reales capturados tras los transforms de Pi con ~47K tokens estimados de entrada:

| Protocolo | Campo efectivo | Valor |
|---|---|---|
| OpenAI Responses (1M/524288, reasoning low) | `max_output_tokens`, `reasoning.effort` | **524288**, `low` |
| OpenAI Completions | `max_completion_tokens` | **524288** |
| Anthropic Messages | `max_tokens`, `thinking` | **524288**, enabled (budget Pi por nivel) |
| Responses independiente (salida anunciada 2M, ventana 1M) | `max_output_tokens` | 996178 = clamp coherente de ventana compartida de Pi (ctx − estimación − 4096) |

- El clamp de Pi no se desactiva: con la ventana correcta deja de colapsar presupuestos legítimos; cuando la salida pedida excede el espacio restante real, acota al espacio disponible (planificación coherente, no estimación errónea). Los presupuestos de compactación no afectan a la generación normal (tope solo con `session.isCompacting`, igual que CTX-1).
- Razonamiento: niveles y valores de cable existentes (`reasoningEfforts`, `thinkingLevelMap`) sin cambios; Anthropic conserva su semántica de budget tokens vía SDK.

## D. Compactación de gran contexto

`agentCompactionSettings` por tiers (antes saturaba en 32K/8K):

| Ventana | Reserva | Conservar reciente | Presupuesto resumen |
|---|---|---|---|
| 8K | 2048 | 2048 | 1024 |
| 32K | 8192 | 8192 | 4096 |
| 256K | 32768 | 32768 | 26214 |
| 512K | 65536 | 65536 | 32768 |
| 1M | 131072 | 131072 | 32768 |
| 2M | 131072 | 262144 | 32768 |

El cap del resumidor sube de 8192 a 32768 de forma coordinada en `resources.ts`, `requests.ts` y el parche de Pi (`summarizationOutputBudget`, reinstalado y verificado en el paquete instalado). Sin truncamiento silencioso: la segmentación acotada de CTX-1 y las garantías transaccionales se conservan; el historial original no se modifica.

## E. Observabilidad y configuración

- El contexto del agente expone `limits` (ventana, salida máxima, entrada máxima si existe, tipo de ventana, procedencia por campo y perfil) y el indicador muestra salida máxima, entrada máxima y ventana/una procedencia; uso medido vs estimado (`estimated`) ya distinguido desde CTX-1.
- El catálogo (`listAiModels`) comparte el mismo contrato; corregir capacidades se aplica a conversaciones existentes sin borrar historial (la resolución se recalcula por sesión/modelo).
- Ajustes: selector de perfil Studio por proveedor (256K/512K/1M/2M/Custom editable) subordinado a lo verificado; el refresco de modelos rellena `advertised*` sin tocar overrides.

## F. Cualificación ejecutada (simulada, sin consumo)

| # | Escenario | Resultado |
|---|---|---|
| 1 | Modelo custom 1M con nombre desconocido + advertised | 1048576/524288 `advertised` ✔ |
| 2 | `muse-ember-1.1` configuración real | 1048576/524288 ✔ (antes fallback) |
| 3 | Descubrimiento (variantes simuladas) | campos `advertised*` poblados ✔ |
| 4 | Refresh sin pérdida de overrides | fusión solo-`advertised` (inspección + lógica) ✔ |
| 5 | Primer turno ~36K entrada | payloads §C con ventana 1M sin colapso ✔ |
| 6 | Salidas largas sin clamp artificial | 524288 en los 3 protocolos ✔ |
| 7 | 256K/512K/1M/2M (perfiles/tiers) | resolución + compactación por tier ✔ |
| 8 | Salida independiente vs compartida | sin clamp de resolución en independiente; clamp coherente de Pi documentado ✔ |
| 9 | Razonamiento activo | `reasoning.effort=low` en Responses ✔ |
| 10 | Herramientas/skills/memoria | sin cambios en esa ruta (inspección); no se redujo el contexto inicial ✔ |
| 11 | Compactación manual/automática/sucesiva | tiers §D; garantías CTX-1 intactas (inspección) |
| 12 | Reapertura y cambio de modelo | recálculo por modelo en `getAgentSession` (inspección) |
| 13 | Gateway/facturación | tope de ruta inalterado (`effectiveRequestMaxTokens`) |
| 14 | Imagen/vídeo/música/TTS | sin cambios en esas rutas; build completo ✔ |

`bun run typecheck` (raíz) ✔ · `bun run build` (raíz) ✔ · parche Pi reinstalado con cap 32768 ✔.

**Pendiente de aceptación real (no sustituida por simulación):** primer turno con el `muse-ember-1.1` real del propietario en su flujo desktop habitual (~36K entrada, salida larga), contextos 256K–2M reales, razonamiento y compactación en vivo. Requiere autorización expresa de generación (coste) — no ejecutada.

## G. Addendum de compleción arquitectónica (`87d84ba2`)

- **Contrato íntegro (A)**: `getConfiguredModel` propaga `maxInputTokens`, `windowKind`, procedencias, perfil y `compactionPolicy` al modelo configurado que consume el runtime/planner; el catálogo expone lo mismo. La semántica de ventana es **explícita por modelo** (`windowSemantics`), nunca inferida solo por la presencia de campos de límite — verificado: un modelo con campos de entrada/salida anunciados pero sin semántica declarada permanece `shared` (salida acotada por ventana en resolución).
- **Planner (B)**: para ventanas independientes el transporte restaura el presupuesto resuelto en el payload tras los transforms del SDK (misma mecánica D-CTX17-1, ahora también en generación normal solo en ese caso); el cap de ruta gateway MT sigue mandando. Evidencia: payload Responses independiente 2000000 anunciado → clamp Pi 996178 → **2000000 restaurado** por el planner. Compartidas: planificación coherente sin cambios.
- **Descubrimiento (C)**: el diálogo rellena `advertised*` de modelos existentes al refrescar sin tocar overrides, permite editar entrada máxima y semántica por modelo, y personalizar perfiles Studio (Custom con valores). Alias real `Muse Ember` (id duplicado del propietario) resuelto vía entrada de catálogo `muse-ember` (1.0/1.1 coinciden en el catálogo Pi: 1048576/524288): las cinco entradas Muse del propietario resuelven ahora 1M/524288.
- **Compactación (D)**: política configurable por proveedor (`compactionPolicy`: reserva/reciente/resumen) aplicada en runtime, single-agent y umbral de observabilidad; **sin techo fijo de 32768** — el presupuesto del resumidor deriva de capacidad+política (a 2M: 104857). Parche Pi actualizado y reinstalado (verificado en el paquete). Integridad CTX-1 intacta.
- **Observabilidad (E)**: contexto inicial estimado (sistema, instrucciones, AGENTS.md global/workspace, memoria, skills y herramientas) antes del primer uso anclado, `lastStopReason`, presupuesto solicitado (límite efectivo de salida) y procedencia visibles durante la conversación; recálculo por sesión sin borrar historial. Localización ES/EN de los controles nuevos en `packages/i18n` (resto de locales con fallback existente).

**Cualificación (F)** ejecutada sobre `87d84ba2`: matriz de resolución (advertised/explicit/profile/independent/shared/fallback), tiers 256K–2M con y sin política, payloads Pi en Responses/Completions/Anthropic, restore independiente, cap de ruta, y las cinco entradas reales del propietario a 1M. `typecheck` raíz ✔, `build` raíz ✔, `git diff --check` ✔. La aceptación de producción (G) sigue siendo el uso real acotado y autorizado en desktop; no se ejecutaron llamadas reales.

## Estado

- SHA de implementación: `07df9ec1` (base) + `87d84ba2` (compleción) sobre `8493589d` (rama `feature/ctx-2-full-capacity-models`).
- Sin publicar, sin empaquetar, sin sustituir instalaciones; CTX-1 RC1 y música offline intactos. Detenido para tu revisión.
