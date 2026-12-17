# CTX-1 Implementation Plan — Agent Context Reliability

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Estado: PROPUESTA para Gate A. No implementar hasta autorización explícita del propietario.** Este plan se detiene en Gate A; CTX-1.1 no comienza sin ella.

**Goal:** Corregir la resolución de capacidades efectivas del modelo, los presupuestos de generación, la compactación automática y manual acotada por bloques, la recuperación de historiales sobredimensionados y la consistencia de las estadísticas de contexto del agente.

**Architecture:** Cuatro cambios acotados y complementarios, sin tocar el formato de persistencia ni el protocolo de eventos: (1) prioridad por campo de los límites explícitos sobre la tabla fuzzy en `getModelLimits()`; (2) `SettingsManager` con presupuestos de compaction escalados a la ventana real en cada creación de sesión; (3) parche local de Pi (vía `patchedDependencies`, fijado en 0.85.1) que trocea el resumen en bloques que quepan en la ventana, compartido por compactación manual, por umbral y por overflow; (4) dejar de pisar el `maxTokens` del resumidor en el transporte multiinquilino.

**Tech Stack:** TypeScript (ESM), Bun 1.4.5, Express, `@earendil-works/pi-coding-agent@0.85.1` + `@earendil-works/pi-ai@0.85.1` parcheados, gateway multiinquilino propio.

**Spec:** `docs/CTX-1.0_Context_Audit.md` (auditoría, matrices de reproducción A/B/C y registro de riesgos).

## Global Constraints

- No actualizar Pi SDK: todo cambio de SDK va como parche local en `patches/` para `0.85.1` y se aplica con el mecanismo `patchedDependencies` ya existente.
- Sin dependencias nuevas. Sin habilitar extensiones externas de Pi (`noExtensions:true` se mantiene).
- No aumentar los límites de petición (32 MB / imágenes) para ocultar errores: los bloques deben respetar el presupuesto vigente.
- No eliminar ni modificar historiales reales, preferencias, skills, configuraciones personales ni integraciones MCP.
- Sin llamadas pagadas en verificación: proveedores simulados locales.
- No publicar, fusionar ni desplegar. Trabajo solo en la rama `feature/ctx-1-agent-context-reliability`, con los cambios preexistentes del propietario intactos.
- Nombres de archivo/funciones/variables nuevos en `lowerCamelCase` (norma del repo). Textos visibles nuevos, en el patrón i18n existente.
- Sin archivos de pruebas en el repo (norma: las pruebas son del personal de QA). La verificación de cada tarea se ejecuta con proveedores simulados de forma efímera y se registra su resultado en el informe de gate; no se commitea código de prueba.
- Español como idioma de informes y documentación de esta iniciativa.

## Review Focus

1. **Historial que no cabe ni en un bloque con el margen del estimador (chars/4)**: un bloque calculado como «cabe» debe caber también con el tokenizer real; el presupuesto por bloque lleva margen de seguridad y, si el proveedor aun así rechaza por longitud, el error debe propagarse como error de compactación sin persistir resumen parcial.
2. **Cancelación a mitad de la cadena de bloques**: abortar debe descartar todo el trabajo (Pi solo persiste al final); ningún resumen intermedio puede quedar como entrada de compaction ni liberarse como cargo en MT sin evidencia (§8 de la auditoría).
3. **Contenido tombstoneado (mensajes borrados)**: ningún bloque resumido después del borrado puede reintroducir contenido eliminado; la cadena opera sobre la rama viva en el momento de cada resumen, igual que `prepareCompaction` hoy.
4. **Imágenes y thinking en el historial**: el resumidor serializado no ve píxeles; el merge entre bloques no debe inventar referencias multimedia ni romper las notas `{{ref}}`/offload que ToonFlow ya genera.
5. **Reserva MT desproporcionada tras el cambio de prioridad**: al bajar ventanas infladas, las reservas bajan; al subir modelos cuyo límite real era mayor que la tabla, la reserva sube a lo correcto. Ningún cambio debe permitir liquidar a cero un uso desconocido ni reenviar tras un resultado `unknown`.

---

### Task 1: Prioridad por campo de los límites explícitos en `getModelLimits()`

**Files:**
- Modify: `apps/server/src/utils/ai/provider.ts:105-121` (`getModelLimits`)
- Modify: `apps/server/src/utils/ai/modelContextLimits.ts` (separar match exacto de fuzzy; sin cambiar la tabla de valores)
- Verify only: consumidores `utils/ai/index.ts:33,50`, `utils/multiTenant/modelAdapters.ts:64,73,128`, `agent/runtime/sessions.ts:645`

**Interfaces:**
- Consumes: firma actual `getModelLimits(providerId: string, model: { id; contextWindow?; maxOutputTokens? }) → { contextWindow: number; maxTokens: number }` (sin cambios para los consumidores).
- Produces: resolución **por campo** con esta prioridad: (1) valor explícito del modelo (`model.contextWindow` / `model.maxOutputTokens` de la config del proveedor o upstream MT); (2) match **exacto** en tabla por `id` completo; (3) catálogo Pi exacto por proveedor+`id`; (4) match fuzzy de tabla (incluidos alias con fecha de las familias ya permitidas); (5) consenso del catálogo Pi por `id`; (6) fallback `262144/32768`. `findModelContextLimits` se separa en `findExactModelContextLimits(modelId)` y `findFuzzyModelContextLimits(modelId)`; la exportación actual puede mantenerse como envoltura `exact ?? fuzzy` si algún consumidor externo la usa (hoy solo la usa `provider.ts`).

- [ ] **Step 1: Registrar la matriz de reproducción actual (simulada)**
  Ejecutar inline la matriz A1–A10 de la auditoría contra la función real y guardar la salida como línea base (no commitear el script).
  Expected: A1, A2, A5, A8 muestran el valor de tabla ganando a la config explícita.
- [ ] **Step 2: Reescribir la resolución por campo**
  En `getModelLimits`, resolver `contextWindow` y `maxTokens` de forma independiente siguiendo la prioridad de Interfaces; eliminar la condición «solo si existen ambos campos» (línea 108) y la prioridad de tabla sobre config (línea 107). En `modelContextLimits.ts`, extraer el camino exacto (líneas 160-161 actuales) a `findExactModelContextLimits` y dejar el resto como fuzzy.
- [ ] **Step 3: Re-ejecutar la matriz A**
  Expected: A1 → `128000/16384`; A2 → `contextWindow=128000`, `maxTokens` de tabla; A3/A4/A7 sin cambio; A5 → config explícita; A6/A9/A10 siguen por fuzzy solo en los campos no explícitos.
- [ ] **Step 4: Verificar tipos y build del server**
  Run: `bun run typecheck` en `apps/server`; `bun run build` en `apps/server`.
  Expected: sin errores nuevos (línea base: los que ya existan antes del cambio, registrados en Gate A).
- [ ] **Step 5: Commit local en la rama**
  `git add apps/server/src/utils/ai/provider.ts apps/server/src/utils/ai/modelContextLimits.ts` + commit `fix(ai): explicit model limits win over legacy table`.

### Task 2: Presupuestos de compaction escalados a la ventana real (`SettingsManager`)

**Files:**
- Modify: `apps/server/src/agent/runtime/resources.ts:12,47` (`createAgentResources`: aceptar límites resueltos y construir el `SettingsManager.inMemory` con compaction escalada)
- Modify: `apps/server/src/agent/runtime/index.ts:246` (pasar los límites de `createAgentModel`, línea 177, en el chat principal)
- Modify: `apps/server/src/utils/singleAgent/index.ts:226-232` (misma derivación; conservar `enabled: options.compaction === true` y la política de retry actual)
- No tocar: `agent/runtime/subAgent.ts:70-74` (compaction desactivada en delegados, decisión consciente)

**Interfaces:**
- Consumes: `contextWindow` y `maxTokens` ya resueltos por `getConfiguredModel` (Task 1), disponibles antes de crear recursos en ambos sitios.
- Produces: helper `agentCompactionSettings(contextWindow: number, maxTokens: number) → { enabled: boolean; reserveTokens: number; keepRecentTokens: number }` en `resources.ts` (o módulo hermano si conviene), con la fórmula aprobada en **D3 (Gate A)**. Recomendación de la auditoría, con invariantes obligatorias (`reserveTokens ≤ window/4`, `keepRecentTokens ≤ window/2`, salida de resumen `0.8·reserveTokens ≥ 4096` cuando la ventana lo permite):
  `reserveTokens = clamp(floor(window/16), 4096, 65536)` (ventana <16384 → `floor(window/4)`); `keepRecentTokens = clamp(floor(window/8), 8192, 131072)` (ventana <32768 → `floor(window/2)`).
  Ej.: 128k → reserve 8192 / keep 16384 · 262144 → 16384 / 32768 · 1048576 → 65536 / 131072.

- [ ] **Step 1: Añadir `agentCompactionSettings` y conectarlo en `createAgentResources`**
  El parámetro `settings` actual de `createAgentResources` se sustituye por los límites resueltos; el default sin límites conserva el comportamiento actual (defaults Pi) para no romper otros llamadores.
- [ ] **Step 2: Conectar chat principal y singleAgent**
  Pasar `configured.model.contextWindow/maxOutputTokens` desde `createAgentModel` en `runtime/index.ts:177→246` y `singleAgent/index.ts:226→229`. En singleAgent, mantener `enabled` bajo `options.compaction === true`.
- [ ] **Step 3: Verificar valores efectivos (simulado)**
  Ejecutar inline la matriz C de la auditoría con los nuevos managers para ventanas 128000 / 262144 / 1050000.
  Expected: `getCompactionSettings()` devuelve los valores de la tabla de Interfaces para cada ventana; subagentes siguen con `enabled:false`.
- [ ] **Step 4: Typecheck + build del server.** Expected: sin errores nuevos.
- [ ] **Step 5: Commit local** `feat(agent): scale compaction budgets to resolved model window`.

### Task 3: Dejar de pisar el `maxTokens` del resumidor en MT

**Files:**
- Modify: `apps/server/src/agent/runtime/requests.ts:245-249` (solo aplicar el default de ruta si el llamador no fijó `options.maxTokens`)
- Review: `apps/server/src/utils/ai/index.ts:217` (`streamAi`): sin cambios (no hay `maxTokens` de compaction en ese camino); dejar constancia en el informe del gate.

**Interfaces:**
- Consumes: `options.maxTokens` que Pi fija en `createSummarizationOptions` (`min(0.8·reserveTokens, model.maxTokens)`), y `configured.model.maxOutputTokens` como default de ruta cuando el llamador no fija ninguno.
- Produces: precedencia `options.maxTokens ?? configured.model.maxOutputTokens` para rutas MT; `maxRetries: 0` en MT se mantiene (no reintentos del proveedor: regla de facturación vigente).

- [ ] **Step 1: Ajustar la precedencia en la llamada al stream**
  Cambiar el spread condicional por la precedencia de Interfaces; no tocar el resto de `onPayload`, imágenes ni billing.
- [ ] **Step 2: Verificación con proveedor simulado (MT activado, sin cargos)**
  Contra un upstream simulado local, ejecutar un turno que fuerce compactación y capturar el `max_tokens`/`max_output_tokens` de la petición de resumen.
  Expected: el valor es el calculado por Pi (`0.8·reserveTokens` acotado por el máximo del modelo), no el máximo de salida completo; un turno normal sigue usando el default de ruta.
- [ ] **Step 3: Typecheck + build del server.** Expected: sin errores nuevos.
- [ ] **Step 4: Commit local** `fix(agent): preserve summarization token budget on MT routes`.

### Task 4: Compactación acotada por bloques en el parche local de Pi

**Files:**
- Modify: `patches/piCodingAgent.patch` (sección sobre `dist/core/compaction/compaction.js`, función `generateSummaryWithUsage` y, si hace falta, su reutilización en `generateBranchSummary`)
- Verify: `bun install` reaplica el parche; el fichero instalado contiene la nueva lógica (keywords locales del parche)

**Interfaces:**
- Consumes: `currentMessages`, `model` (con `contextWindow`/`maxTokens` ya corregidos por Task 1), `reserveTokens`, `previousSummary`, `customInstructions`, `streamFn`, `signal`, `retry`, `callbacks` — firma actual sin cambios.
- Produces: mismo contrato `{ text, usage }`. Algoritmo: serializar por mensaje con `serializeConversation` (truncado de tool results intacto), acumular mensajes en bloques cuyo coste estimado ≤ `blockBudget`, donde `blockBudget = max(4096, floor((model.contextWindow − reserveTokens − summaryMaxTokens) · 0.8))` con `summaryMaxTokens = min(floor(0.8·reserveTokens), model.maxTokens)`; resumir cada bloque con el prompt inicial para el primero y el prompt *update* encadenando el resumen acumulado para el resto; `usage` total = suma tipo `combineUsage`; abortos y errores (`stopReason:"error"`/`"length"`, tool calls en la respuesta) propagan igual que hoy y no se persiste nada. Un mensaje individual mayor que `blockBudget` se serializa truncando por la cola (**decisión D4** cierra el detalle: truncar manteniendo principio con marcador, patrón ya usado en `truncateForSummary`).

- [ ] **Step 1: Reproducir hoy el fallo B1/B2 con el proveedor falso**
  Mismo escenario de la auditoría (ventana simulada 32000, historial ~100k).
  Expected: falla con prompt único de ~400937 caracteres.
- [ ] **Step 2: Implementar el troceo en el parche**
  Editar `generateSummaryWithUsage` en el fichero instalado, regenerar/reparar `patches/piCodingAgent.patch` (mismo procedimiento que los parches existentes del repo) y reinstalar.
- [ ] **Step 3: Re-ejecutar B1/B2**
  Expected: B1 completa el resumen con N llamadas cuyo prompt estimado ≤ ventana simulada (registrar N y tamaños); B2 produce resumen final único y `usage` sumado; abortar a mitad devuelve error y no persiste entrada (comprobar con `SessionManager` en memoria: cero entradas `compaction` tras abort).
- [ ] **Step 4: Comprobar que manual, umbral y overflow comparten el camino**
  Revisión del parche: la única función modificada es el punto de convergencia identificado en la auditoría §6; *split-turn prefix* no requiere cambio (reutiliza la función).
- [ ] **Step 5: Typecheck + build del server** (el parche es JS del SDK; verificar que `bun install` lo aplica limpiamente desde cero en un directorio temporal de `node_modules` efímero o con `--dry-run` equivalente disponible).
- [ ] **Step 6: Commit local** `fix(agent): chunk oversized compaction summaries by token budget` (incluye `patches/piCodingAgent.patch`).

### Task 5: Consistencia de estadísticas de contexto (`contextUsage`)

**Files:**
- Modify: `apps/server/src/agent/runtime/sessions.ts:645` (fallback al recargar: resolver límites contra el catálogo MT cuando el proveedor local no existe)
- Review (solo si el paso 1 lo justifica): `apps/web/src/components/agent/conversation.vue:157` (fallback `262144` del frontend)

**Interfaces:**
- Consumes: identidad pública (`providerId`/`modelId`) de la sesión persistida y, en MT, la ejecución resuelta por el gateway (`modelGateway.resolve("text", …)` → límites upstream ya corregidos por Task 1).
- Produces: `getAgentContext` recibe siempre la ventana resuelta por la misma fuente que usa el run en vivo; sin ventana resoluble se devuelve `undefined` (la UI ya oculta el indicador) en lugar de un `262144` inventado.

- [ ] **Step 1: Confirmar el caso roto**
  Con MT activado y una sesión reabierta tras login, registrar `contextUsage` (hoy: `undefined` o ventana local incorrecta si el alias MT no está en `customProviders`).
- [ ] **Step 2: Corregir el fallback en `getAgentSession`**
  Si no hay sesión activa ni modelo local, resolver vía gateway en modo MT; mantener intacta la estimación de tokens (`getAgentContext`) y su lógica de borrados.
- [ ] **Step 3: Verificación manual con sesión simulada**
  Expected: recargar la sesión muestra la misma ventana que durante el run; el `%` no cambia al recargar.
- [ ] **Step 4: Typecheck + build.** Expected: sin errores nuevos.
- [ ] **Step 5: Commit local** `fix(agent): consistent context window stats after reload`.

### Task 6: Verificación integral con proveedor simulado (sin cargos) y cierre CTX-1

**Files:**
- Create (solo informe, no código): `docs/CTX-1_Verification_Report.md` al finalizar CTX-1.1/1.2

**Interfaces:**
- Consumes: Tasks 1–5 completadas en la rama.
- Produces: evidencia ejecutada (no solo compilación) de: resolución de límites (matriz A), settings escalados (matriz C), presupuesto de resumen en MT, compactación bloqueada de un historial > ventana, compactación manual `/compact`, cancelación a mitad, sesión con mensajes borrados compactada sin resucitarlos, sesión ramificada con entrada de compaction, historial con imágenes (sin referencias inventadas) y reservas MT con la ventana corregida.

- [ ] **Step 1: Ejecutar la batería simulada completa** (upstream HTTP falso local, MT on/off).
- [ ] **Step 2: Registrar resultados en `docs/CTX-1_Verification_Report.md`** con la matriz caso → esperado → obtenido.
- [ ] **Step 3: Typecheck + build de todo el repo** según cambios (`bun run typecheck` raíz, `bun run build:server`).
- [ ] **Step 4: Detenerse en el gate de cierre definido por el propietario** (sin merge ni publicación).

---

## Decisiones para Gate A (arquitectura y autorización)

| ID | Decisión | Recomendación de la auditoría |
|---|---|---|
| D1 | Orden de prioridad de límites | Por campo: explícito → exacto tabla → Pi exacto → fuzzy tabla → Pi consenso → fallback (Task 1) |
| D2 | ¿Límite de contexto por ruta MT en schema? | **No en CTX-1**: la fuente explícita es la config del modelo upstream; añadir campo a la ruta es un cambio de schema de gateway mayor, se evalúa aparte |
| D3 | Fórmula de `reserveTokens`/`keepRecentTokens` | La de Task 2 (con sus invariantes y ejemplos numéricos) |
| D4 | Mensaje individual > `blockBudget` | Truncar serialización manteniendo el principio con marcador `[… N more characters truncated]`, patrón ya existente en `truncateForSummary`; nunca descartar el mensaje en silencio |
| D5 | ¿Incluir el chat de trumanMap (presupuesto fijo 16000) en CTX-1? | **No**: subsistema separado (§10 auditoría); CTX-1 cubre el agente principal, `singleAgent` y MT |
| D6 | ¿Trocear también `generateBranchSummary`? | Revisar en Task 4: ya acota por `tokenBudget` al preparar; solo trocear si la verificación muestra un caso que lo supere |

## Archivos afectados (propuesta completa)

| Archivo | Cambio |
|---|---|
| `apps/server/src/utils/ai/provider.ts` | Prioridad por campo en `getModelLimits` (Task 1) |
| `apps/server/src/utils/ai/modelContextLimits.ts` | Separar match exacto / fuzzy (Task 1) |
| `apps/server/src/agent/runtime/resources.ts` | `agentCompactionSettings` + settings escalados (Task 2) |
| `apps/server/src/agent/runtime/index.ts` | Pasar límites resueltos a recursos (Task 2) |
| `apps/server/src/utils/singleAgent/index.ts` | Misma derivación conservando `enabled:false` por defecto (Task 2) |
| `apps/server/src/agent/runtime/requests.ts` | Precedencia de `maxTokens` (Task 3) |
| `patches/piCodingAgent.patch` | Troceo por bloques de `generateSummaryWithUsage` (Task 4) |
| `apps/server/src/agent/runtime/sessions.ts` | Fallback de `contextUsage` en MT (Task 5) |
| `apps/web/src/components/agent/conversation.vue` | Solo si Task 5 lo justifica (revisión) |
| `docs/CTX-1_Verification_Report.md` | Evidencia de cierre (Task 6; no existe aún) |

**Explícitamente no afectados:** formato JSONL y `SessionManager`, gateway/facturación (`packages/multiTenant/**` solo consume los límites corregidos), billing tracker, colas, multimedia/offload, trumanMap, preferencias/skills/MCP, versiones de Pi.

## Fuera de alcance CTX-1

- Actualizar Pi SDK o añadir dependencias. Extensiones de Pi. Tokenizer real por modelo (se deja margen en el presupuesto; un tokenizer exacto es una iniciativa distinta). Límite por ruta MT en schema (D2). Chat de trumanMap (D5). Cambios de UI más allá de la consistencia de estadísticas.
