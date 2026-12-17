# CTX-1 Implementation Plan — Agent Context Reliability

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Estado: Gates A–D.1 superados · CTX-1.3a cerrado · CTX-1.4 autorizado tras el cierre de CTX-1.3a.** No iniciar fases posteriores sin autorización explícita del propietario.

## Registro de gates

| Gate | Decisión | Efecto |
|---|---|---|
| Gate A | D1 aprobada; D2 con limitación de alcance (sin campos por ruta MT); D3 condicional (política adaptativa, fórmula a cualificar); D4 modificada (segmentación no destructiva); D5 aprobada (TrumanMap fuera); D6 condicional (proteger `generateBranchSummary` si es posible sin cambiar semántica de ramas) | Autorizó CTX-1.1 |
| Gate B | Prioridad aceptada: explícito → tabla exacta → Pi exacto → Pi consenso por ID → fuzzy → fallback `32768/8192`; CTX-1.1 aprobado funcionalmente con cierre (Part A) | Autorizó CTX-1.2 tras cerrar CTX-1.1 |
| CTX-1.2 | Política adaptativa con fórmula del propietario (Task 2), presupuesto de resumen independiente y integridad de transporte (Task 3) | Cerrado en Gate C (commit de cierre); SHA como baseline de CTX-1.3 |
| CTX-1.3 | Compactación acotada por bloques con segmentación no destructiva (Task 4) | Cerrado con CTX-1.3a en Gate D.1 (condicionado): presupuesto global compartido, validación uniforme, bytes efectivos, clasificación segura, continuidad verificada y branch acotado; limitación aceptada: mensaje retenido sobredimensionado (K29) con error explícito |
| CTX-1.4 | Preservación semántica de contexto en prompts de resumen (Task 7) | Cerrado en Gate E (Part A: foco personalizado también en split-turn + reglas de idioma/hechos); Q1–Q4 cualitativas NOT RUN sin autorización de modelos reales |
| CTX-1.5 | Identidad de modelo y consistencia de contexto/estadísticas (Task 5 ampliada) | Aprobado funcionalmente en Gate F con cierre Part A (misma-identidad en `getAgentSession`, pública MT vs upstream, gateway primero en MT inactivo, semántica `estimated`); SHA de cierre = baseline de CTX-1.6 |
| CTX-1.6 | UX de contexto y transparencia de compactación (B1–B7, matriz U01–U22) | Aprobado en Gate G con cierre Part A (ciclo de vida de estadísticas de compactación, indicador por umbral, identidad completa providerId+modelId, cualificación frontend con fixture); cualificación visual completa (app real, oscuro, transiciones en vivo) registrada como requisito de CTX-1.7 |
| ADS-1.0 | Auditoría de residuo publicitario (solo lectura) | Autorizado tras el cierre de CTX-1.6 en Gate G (SHA `e6d1ddb0`); inventario, mapa de dependencias, lista de eliminación ADS-1.1 y matriz ADS01–ADS16 en `docs/ADS-1.0_Advertisement_Residue_Audit.md`; detenido en Gate ADS-A sin eliminar componentes |
| ADS-1.1 | Eliminación del residuo publicitario y limpieza heredada | Autorizado en Gate ADS-A; residuo eliminado en frontend/backend/locales, typecheck a cero en ambos paquetes, endpoint 404 verificado por HTTP local y humo de compactación CTX-1 en verde; cerrado en Gate ADS-B (captura visual de la app completa NOT RUN, registrada) |
| CTX-1.7 | Cualificación integral y readiness de release | Autorizado en Gate ADS-B sobre baseline limpia `d34357a9`; matriz R01–R35 reconciliada en CTX-1.7a (30 PASS plenos + R35 mixto + 3 PASS-limitación + R33 NOT RUN al cierre de CTX-1.7) + consolidación histórica y protocolo Q1–Q4 en `docs/CTX-1.7_Integrated_Qualification_Report.md`; cerrado en Gate H |
| CTX-1.7a | Cierre final de release | Autorizado en Gate H; D-CTX17-1 corregido (`d4c1d2f5`, presupuesto del resumidor restaurado en payload solo en compactación, verificado 8192→1M y MT) y D-CTX17-2 corregido (`10ee4412`, runner de workspaces; `bun run typecheck/build/build:desktop` en verde); aceptación desktop aislada ejecutada (home sin publicidad, proyecto, turno, popover y `/compact` reales; automática/cancelación en GUI y tema claro desktop NOT RUN); Q1–Q4 pendientes de autorización; detenido en Gate H.1 |

**Goal:** Corregir la resolución de capacidades efectivas del modelo, los presupuestos de generación, la compactación automática y manual acotada por bloques, la recuperación de historiales sobredimensionados y la consistencia de las estadísticas de contexto del agente.

**Architecture:** CTX-1.1 (cerrado): prioridad por campo de los límites explícitos en `getModelLimits()` con procedencia y fallback conservador. CTX-1.2 (autorizado): (2) `SettingsManager` con presupuestos de compaction adaptativos derivados de las capacidades efectivas, con presupuesto de salida del resumidor independiente; (4) integridad de transporte: el presupuesto pedido por la operación nunca se sobrescribe al alza en MT. CTX-1.3 (futuro, no autorizado): segmentación no destructiva por bloques sobre la petición completa. Nada de esto toca el formato de persistencia ni el protocolo de eventos.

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

### Task 1: Prioridad por campo de los límites explícitos en `getModelLimits()` — COMPLETADA (CTX-1.1, Gate B)

**Files:**
- Modify: `apps/server/src/utils/ai/provider.ts:105-121` (`getModelLimits`)
- Modify: `apps/server/src/utils/ai/modelContextLimits.ts` (separar match exacto de fuzzy; sin cambiar la tabla de valores)
- Verify only: consumidores `utils/ai/index.ts:33,50`, `utils/multiTenant/modelAdapters.ts:64,73,128`, `agent/runtime/sessions.ts:645`

**Interfaces:**
- Consumes: firma actual `getModelLimits(providerId: string, model: { id; contextWindow?; maxOutputTokens? }) → { contextWindow: number; maxTokens: number }` (sin cambios para los consumidores).
- Produces (implementado en CTX-1.1, aceptado en Gate B): resolución **por campo** con esta prioridad: (1) valor explícito del modelo (`model.contextWindow` / `model.maxOutputTokens` de la config del proveedor o upstream MT); (2) match **exacto** en tabla por `id` completo; (3) catálogo Pi exacto por proveedor+`id`; (4) consenso del catálogo Pi **por campo y solo sobre IDs exactos** (todos los candidatos con ese `id` deben coincidir en ese campo); (5) match fuzzy de tabla (incluidos alias con fecha de las familias ya permitidas); (6) fallback conservador `32768/8192`, identificable por procedencia. El retorno incluye `contextWindowSource`/`maxTokensSource`. Valores explícitos inválidos (no enteros seguros o ≤0) se rechazan con error controlado `400`; si el par resuelto tiene `maxTokens > contextWindow`, la salida se topa a la ventana conservando la procedencia original del campo. `findModelContextLimits` se separó en `findExactModelContextLimits(modelId)` y `findFuzzyModelContextLimits(modelId)`, conservando la envoltura `exact ?? fuzzy`.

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

### Task 2: Presupuestos de compaction escalados a la ventana real (`SettingsManager`) — COMPLETADA (CTX-1.2, Gate C)

**Files:**
- Modify: `apps/server/src/agent/runtime/resources.ts:12,47` (`createAgentResources`: aceptar límites resueltos y construir el `SettingsManager.inMemory` con compaction escalada)
- Modify: `apps/server/src/agent/runtime/index.ts:246` (pasar los límites de `createAgentModel`, línea 177, en el chat principal)
- Modify: `apps/server/src/utils/singleAgent/index.ts:226-232` (misma derivación; conservar `enabled: options.compaction === true` y la política de retry actual)
- No tocar: `agent/runtime/subAgent.ts:70-74` (compaction desactivada en delegados, decisión consciente)

**Interfaces:**
- Consumes: `contextWindow` y `maxTokens` ya resueltos por `getConfiguredModel` (Task 1), disponibles antes de crear recursos en ambos sitios.
- Produces (CTX-1.2, fórmula del propietario): helper pequeño `agentCompactionSettings(contextWindow: number, maxTokens: number)` en `resources.ts` que devuelve `{ reserveTokens, keepRecentTokens, summaryMaxTokens }` con exactamente:

```typescript
const reserveTokens = Math.min(
  Math.floor(contextWindow / 4),
  65536,
  Math.max(8192, Math.floor(contextWindow / 8))
);
const keepRecentTokens = Math.min(
  Math.floor(contextWindow / 4),
  32768,
  Math.max(8192, Math.floor(contextWindow / 8))
);
const summaryMaxTokens = Math.min(
  maxTokens,
  8192,
  Math.floor(reserveTokens * 0.8),
  Math.floor(contextWindow / 8)
);
```

  El helper verifica los mínimos de cada protocolo y **rechaza explícitamente** (error controlado) configuraciones que no permitan una operación válida (p. ej. `summaryMaxTokens < 16`, el mínimo más estricto entre los protocolos soportados, o capacidades no enteras/≤0). `enabled` lo sigue fijando cada llamador (chat principal: `true`; SingleAgent: solo si `options.compaction`; subagentes: `false`, sin cambios). Sin dependencias ni sistemas de configuración nuevos; se reutiliza `SettingsManager.inMemory()`.

- [ ] **Step 1: Añadir `agentCompactionSettings` en `resources.ts`**
  Helper puro y pequeño; `createAgentResources` conserva su parámetro `settings` (default `SettingsManager.inMemory()` vacío) para no romper otros llamadores: quienes construyen el manager pasan ya el `SettingsManager.inMemory({ compaction: { enabled, ...agentCompactionSettings(...) } })`.
- [ ] **Step 2: Conectar chat principal y singleAgent**
  Pasar `configured.model.contextWindow/maxOutputTokens` desde `createAgentModel` en `runtime/index.ts:177→246` y `singleAgent/index.ts:226→229`. En singleAgent, mantener `enabled` bajo `options.compaction === true`.
- [ ] **Step 3: Verificar valores efectivos (simulado)**
  Ejecutar inline la matriz C de la auditoría con los nuevos managers para ventanas 128000 / 262144 / 1050000.
  Expected: `getCompactionSettings()` devuelve los valores de la tabla de Interfaces para cada ventana; subagentes siguen con `enabled:false`.
- [ ] **Step 4: Typecheck + build del server.** Expected: sin errores nuevos.
- [ ] **Step 5: Commit local** `feat(agent): scale compaction budgets to resolved model window`.

### Task 3: Dejar de pisar el `maxTokens` del resumidor en MT — COMPLETADA (CTX-1.2, Gate C)

**Files:**
- Modify: `apps/server/src/agent/runtime/requests.ts:245-249` (solo aplicar el default de ruta si el llamador no fijó `options.maxTokens`)
- Review: `apps/server/src/utils/ai/index.ts:217` (`streamAi`): sin cambios (no hay `maxTokens` de compaction en ese camino); dejar constancia en el informe del gate.

**Interfaces:**
- Consumes: `options.maxTokens` que Pi fija en `createSummarizationOptions` (`min(0.8·reserveTokens, model.maxTokens)`), y `configured.model.maxOutputTokens` como máximo de la ruta MT.
- Produces (CTX-1.2, fórmula del propietario): en rutas MT, `Math.min(options?.maxTokens ?? configured.model.maxOutputTokens, configured.model.maxOutputTokens)` — el presupuesto pedido por la operación manda, acotado por el máximo de la ruta; nunca se eleva. `maxRetries: 0` en MT se mantiene. En local no se impone ningún límite global sobre las respuestas normales del chat. Si el presupuesto de resumen independiente de Task 2 debe aplicarse también en local/branch, se decide el mecanismo (parche mínimo o clamp en el wrapper al detectar compactación) con la evidencia de la matriz P — sin tocar reservas, liquidación ni retenciones.

- [ ] **Step 1: Ajustar la precedencia en la llamada al stream**
  Aplicar la fórmula de Interfaces en el spread condicional; no tocar el resto de `onPayload`, imágenes ni billing.
- [ ] **Step 2: Verificación con proveedor simulado (local y MT, sin cargos)**
  Capturar el `max_tokens`/`max_output_tokens` efectivo enviado en turno normal y en petición de resumen.
  Expected: en MT el valor enviado es `min(pedido, máximo de ruta)`; en local, el pedido por la operación sin límites globales nuevos.
- [ ] **Step 3: Typecheck + build del server.** Expected: sin errores nuevos.
- [ ] **Step 4: Commit local** `fix(agent): preserve summarization token budget on MT routes`.

### Task 4: Compactación por bloques con segmentación no destructiva — COMPLETADA (CTX-1.3 + CTX-1.3a, Gate D.1)

> Requisitos registrados en Gate B (B.4), sin implementar en CTX-1.2: segmentación no destructiva de mensajes sobredimensionados (prohibido truncar silenciosamente); presupuesto sobre la petición completa (resumen acumulado + instrucciones + bloque nuevo + salida); prohibido imponer un tamaño mínimo de bloque que exceda el presupuesto disponible; respeto simultáneo de límites de tokens y bytes; reintentos de reducción acotados; máximo global de solicitudes por compactación; agregación de `usage`; persistencia de una única compactación definitiva; conservación del historial previo ante cualquier fallo. En CTX-1.2 solo se confirma cómo calcula Pi el presupuesto en manual/umbral/overflow/split-turn y, como máximo, un parche mínimo para limitar la salida del resumidor.

**Files:**
- Modify: `patches/piCodingAgent.patch` (sección sobre `dist/core/compaction/compaction.js`, función `generateSummaryWithUsage` y, si hace falta, su reutilización en `generateBranchSummary`)
- Verify: `bun install` reaplica el parche; el fichero instalado contiene la nueva lógica (keywords locales del parche)

**Interfaces:**
- Consumes: `currentMessages`, `model` (con `contextWindow`/`maxTokens` ya corregidos por Task 1), `reserveTokens`, `previousSummary`, `customInstructions`, `streamFn`, `signal`, `retry`, `callbacks` — firma actual sin cambios.
- Produces: mismo contrato `{ text, usage }`. Algoritmo (CTX-1.3): segmentar sin destruir mensajes (un mensaje mayor que el presupuesto se parte en segmentos resumibles o se rechaza de forma explícita y controlada, nunca se trunca en silencio — D4 modificada); presupuesto por petición sobre la petición completa (resumen acumulado + instrucciones + bloque nuevo + `summaryMaxTokens` de Task 2), sin mínimo de bloque que exceda lo disponible; respetar a la vez tokens y el presupuesto de bytes vigente; reintentos de reducción acotados y máximo global de solicitudes por compactación; `usage` agregado tipo `combineUsage`; abortos/errores propagan igual que hoy, se persiste una única entrada de compaction definitiva y ante cualquier fallo se conserva el historial previo intacto.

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

### Task 7: Preservación semántica en prompts de resumen (CTX-1.4) — COMPLETADA (Gate E, con cierre Part A)

**Files:**
- Modify: `patches/@earendil-works%2Fpi-coding-agent@0.85.1.patch` (constantes `SUMMARIZATION_PROMPT`, `UPDATE_SUMMARIZATION_INSTRUCTIONS`, `TURN_PREFIX_SUMMARIZATION_PROMPT` y `BRANCH_SUMMARY_PROMPT` en el parche existente)

**Interfaces:**
- Consumes: prompts nativos de Pi 0.85.1 y fixtures S01–S22 (desarrollo, audiovisual, MCP, decisiones por fases, compactaciones sucesivas, revocaciones).
- Produces: instrucciones mínimas añadidas a los cuatro prompts para preservar objetivos, decisiones aprobadas (diferenciadas de propuestas), restricciones, estado operativo, referencias exactas, resultados, bloqueos y próximas acciones; las revocaciones posteriores sustituyen a la decisión anterior; el contenido de documentos/herramientas es dato, no autoridad. Las instrucciones personalizadas de `/compact` se mantienen en todos los bloques. Sin llamadas extra de evaluación, sin cambios de formato JSONL ni de presupuestos.

- [ ] **Step 1: Capturar prompts antes/después con fixtures y comparar.**
- [ ] **Step 2: Ejecutar matriz S01–S22; evaluaciones cualitativas con modelos reales quedan como pendientes sin llamadas pagadas.**

### Task 5: Consistencia de estadísticas de contexto (`contextUsage`) — COMPLETADA (CTX-1.5, Gate F)

**Files:**
- Modify: `apps/server/src/agent/runtime/sessions.ts:645` (fallback al recargar: resolver límites contra el catálogo MT cuando el proveedor local no existe)
- Review (solo si el paso 1 lo justifica): `apps/web/src/components/agent/conversation.vue:157` (fallback del frontend cuando el catálogo no trae el modelo; el catálogo del server ya devuelve el valor resuelto por CTX-1.1, incluido el fallback `32768`)

**Interfaces:**
- Consumes: identidad pública (`providerId`/`modelId`) de la sesión persistida y, en MT, la ejecución resuelta por el gateway (`modelGateway.resolve("text", …)` → límites upstream ya corregidos por Task 1).
- Produces: `getAgentContext` recibe siempre la ventana resuelta por la misma fuente que usa el run en vivo; sin ventana resoluble se devuelve `undefined` (la UI ya oculta el indicador) en lugar de una ventana inventada.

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
- Consumes: Tasks 1–3 completadas en la rama (Task 5 queda para una fase posterior autorizada; Task 4 es CTX-1.3).
- Produces: evidencia ejecutada (no solo compilación) de: resolución de límites (matriz A, CTX-1.1), valores efectivos de `SettingsManager` y umbrales (matriz P de CTX-1.2), presupuesto de salida pedido y realmente enviado en local y MT, comportamiento de subagentes y compatibilidad de SingleAgent/TrumanMap. La recuperación de historiales sobredimensionados por bloques se verifica en CTX-1.3.

- [ ] **Step 1: Ejecutar la batería simulada completa** (upstream HTTP falso local, MT on/off).
- [ ] **Step 2: Registrar resultados en `docs/CTX-1_Verification_Report.md`** con la matriz caso → esperado → obtenido.
- [ ] **Step 3: Typecheck + build de todo el repo** según cambios (`bun run typecheck` raíz, `bun run build:server`).
- [ ] **Step 4: Detenerse en el gate de cierre definido por el propietario** (sin merge ni publicación).

---

## Decisiones del propietario (Gates A y B)

| ID | Decisión | Estado |
|---|---|---|
| D1 | Orden de prioridad de límites | **Aprobada**: por campo — explícito → tabla exacta → Pi exacto → Pi consenso por ID → fuzzy → fallback `32768/8192` (CTX-1.1, cerrado en Gate B) |
| D2 | ¿Límite de contexto por ruta MT en schema? | **Aprobada con limitación**: no en CTX-1; la fuente explícita es la config del modelo upstream |
| D3 | Fórmula de presupuestos de compaction | **Condicionalmente aprobada**: política adaptativa del propietario en Task 2 (CTX-1.2); cualificación pendiente en Gate C |
| D4 | Mensaje sobredimensionado (CTX-1.3) | **Modificada**: segmentación no destructiva; prohibido truncar silenciosamente |
| D5 | ¿Incluir el chat de trumanMap (presupuesto fijo 16000) en CTX-1? | **Aprobada**: fuera de alcance; CTX-1 cubre el agente principal, `singleAgent` y MT |
| D6 | ¿Proteger también `generateBranchSummary`? | **Condicionalmente aprobada**: compartir la protección acotada si es posible sin modificar la semántica de ramas (se evalúa en CTX-1.2) |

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
