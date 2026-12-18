# Creative Studio + autonomía autorizada — diseño por pasos (versión mínima)

> Fase de diseño sobre master `fefea51a`, aprobada por el propietario. Estado: Paso 0 integrado en master (`1077d680`); Paso 1 implementado en `feature/production-authorization` (autorización de producción creada al aprobar un plan con campos estructurados editables; siguiente: enforcement del Paso 2). Sustituye al plan de seis fases inicial por una integración aditiva sobre raíles existentes: sin paquete de equipo nuevo, sin libro/servicio de presupuesto nuevo, sin sistema nuevo de modalidades. Todo lo nuevo es opt-in: sin autorización activa, el comportamiento actual no cambia.

## Intención

Que el propietario dirija creativamente (visión, storyboard, aprobación de alcance y presupuesto) y reciba la producción terminada, con especialistas configurables por modelo y tres niveles de autonomía sobre el workflow existente — no tres workflows nuevos.

## Lo que ya existe y se reutiliza (verificado en `fefea51a`)

| Pieza existente | Dónde | Papel en este diseño |
|---|---|---|
| Delegación con modelo propio por llamada | `runtime/delegation.ts` (`runDelegatedAgent` acepta provider/model/thinking), `runtime/index.ts:228` (spawn hereda del padre) | Los especialistas son subagentes con perfil; solo cambia la resolución al crear |
| Sesiones hijas persistentes + comunicación | `runtime/sessions.ts`, herramientas de equipo (`listAgents`/`sendAgentMessage`) | Coordinador ↔ especialistas sin mecanismo nuevo |
| Catálogo y configuración de modelos | Ajustes → languageModel; `createAgentModel`, `modelReasoning` | El selector por especialista lo reutiliza; sin gestor nuevo |
| Plan mode + aprobación | `runtime/plan.ts` (`exit_plan_mode` → `question.ask` con campos), `planReview.vue` | La aprobación del plan es el punto donde nace la autorización |
| Goal persistente | `runtime/goal.ts` (id+revision, estados, rondas, pause/resume), `goalBar.vue` | Goal ligado a autorización; texto de ronda cita el límite vigente |
| Medición por operación en cada pipeline | `elevenLabsMcp.ts` (estimate→`maxCredits`), `elevenLabs.ts` (`assertOperationBudget`, `operationAuthorized`), `googleFlow.ts` (dry-run, delta GF-MUS-4b), `generation.ts` (`generateMedia`), jobs NEX-1 | Puntos de conexión del enforcement; no se sustituye ninguno |
| Equipo de agentes | `runtime/agentTeam.ts` (`getAgentTeam`: miembros, estado, modelo) | Fuente de datos del panel de control |
| Settings unificados | `settings.json` vía `u.conf`, rutas una-interfaz-por-archivo | Los perfiles viven aquí |

**Explícitamente descartado** del plan anterior: paquete `creativeStudioTeam` en `packages/teams` (creaba una segunda vía de delegación — el framework de equipos es A2A sin generación/escritura); libro/servicio de presupuesto por producción con documento propio (doble contabilidad y recuperación nueva); las modalidades como sistema nuevo.

## Arquitectura de la solución

1. **Perfiles** (`creativeStudio` en settings): por rol → `{ enabled, providerId?, modelId?, thinkingLevel?, instructions?, skills[] }`, herencia del Main Agent por defecto. Pantalla propia en Ajustes reutilizando el catálogo existente.
2. **Resolución en el spawn**: en el cierre `runTask` de `runtime/index.ts`, si el nombre del subagente coincide con un perfil activo, se pasan su provider/modelo/thinking a `runDelegatedAgent`; si no, herencia actual. Perfil deshabilitado → error claro al coordinador.
3. **Autorización de producción**: al aprobar un plan con campos de autorización, se crea un objeto versionado (id+revision, patrón `goal.ts`) persistido como entrada custom de la sesión (`toonflowProductionAuth`): techos por recurso + contadores consumidos + alcance (formato/duración) + estado (activa/agotada/revocada).
4. **Enforcement**: los pipelines de gasto consultan la autorización activa de la conversación antes de enviar; sin autorización → consentimiento por operación actual, intacto. Los contadores se incrementan en los puntos de medición existentes, no en un servicio nuevo.
5. **Modalidades como campo**: sin autorización = Supervised; plan aprobado con autorización = Production; `/goal` ligado a autorización activa = Goal. No hay selector nuevo de workflow.
6. **Superficie**: panel de control en el chat alimentado por `getAgentTeam` + estado de goal + contadores de la autorización; pausa/detener reutilizan los comandos de goal existentes. Canvas-First intacto: la producción se materializa en nodos como hoy.

## Pasos de implementación

### Paso 0 — Creative Studio: perfiles y pantalla

**Entregable:** el propietario configura un modelo distinto por especialista y una delegación lo usa.

- Esquema Zod de `creativeStudio` en settings (roles iniciales: `scriptMaster`, `shotDirector`, `motionDesigner`, `audioEngineer`, `visualCritic`; `editorialDirector` queda fuera de la primera versión, añadible como perfil).
- Rutas `GET /api/settings/creativeStudio/get` y `PUT /api/settings/creativeStudio/save` (una interfaz por archivo; `bun run routes` tras crearlas), validación con `validateFields`, respuestas `success`/`error`.
- Panel `apps/web/src/components/settings/panels/creativeStudio/index.vue`: por rol, toggle + selector de modelo del catálogo existente + razonamiento + «heredar del principal» + instrucciones/skills opcionales. Los proveedores multimedia no se tocan.
- Resolución en el spawn (`runtime/index.ts` cierre `runTask`): perfil activo por nombre → modelo propio; deshabilitado → error explícito; sin perfil → comportamiento actual byte-idéntico.

**Verificación:** fixture de resolución (hereda/sustituye/deshabilita/inválido) con proveedor falso que cuenta llamadas; typecheck de servidor y web; la delegación sin perfiles configurados no cambia.

### Paso 1 — Autorización de producción en la aprobación del plan

**Entregable:** aprobar un plan con alcance y presupuesto crea una autorización consultable y revocable.

- `exit_plan_mode` acepta campos estructurados de autorización (opcionales; sin ellos el plan se comporta como hoy): techos por recurso — imágenes generativas, clips de vídeo, caracteres TTS, generaciones de música, intentos adicionales por clip, formato/duración — y créditos solo donde el proveedor los mide. Campos editables por el propietario en el diálogo antes de aprobar (D5).
- Objeto `toonflowProductionAuth` (id, revision, scope, caps, used, status) persistido como entrada custom de sesión, proyectado al cliente como el goal; comandos de revocación/lectura con el mismo patrón de conflicto por revisión que `goal.ts`.
- `planReview.vue` muestra los campos de autorización cuando existen; sin ellos, UI actual intacta.
- Preproducción (storyboard visual facturable) tiene su propio techo dentro de la misma autorización, separado del de realización (D6).

**Verificación:** fixture de aprobación crea/lee/revoca autorización y rechaza revisiones obsoletas; sin campos de autorización, el flujo de plan actual pasa sin cambios.

### Paso 2 — Enforcement en los pipelines de gasto

**Entregable:** dentro de una autorización activa, las operaciones autorizadas no vuelven a pedir confirmación; fuera de techo, el runtime bloquea antes del gasto.

- Predicado único (módulo pequeño, p. ej. `runtime/productionAuth.ts`) consultado por los pipelines antes de enviar: `elevenLabsMcp` (créditos MCP), `elevenLabs` nativo (caracteres/segundos), `googleFlow` vídeo y música (créditos por perfil, GF-MUS-4b intacto), imágenes vía `generateMedia`, renders Remotion (conteo de jobs locales).
- Incremento de contadores en los puntos de medición existentes, tras éxito confirmado; coste desconocido nunca se inventa: se cuenta la operación y se declara «coste no verificable» (D1). El límite por operación existente sigue aplicándose además del techo de producción.
- Bloqueo por techo agotado → error explícito al agente con el recurso agotado; el resto de la producción puede continuar. Cambio de proveedor no autorizado, nuevo permiso del sistema o borrado siguen requiriendo interrupción siempre.
- Goal ligado: `beginGoalRound` cita el estado de la autorización vigente en vez del genérico «no amplía permisos».

**Verificación:** fixture con proveedores falsos: operación dentro de techo pasa sin confirmación; sobre-techo bloquea antes de enviar (contador del fixture lo prueba); incrementos concurrentes no exceden el techo; sin autorización, cada pipeline exige exactamente lo que exige hoy; regresión GF-MUS-4b y ELV-1 intactas.

### Paso 3 — Superficie de control

**Entregable:** el propietario ve quién trabaja, el progreso y el presupuesto consumido, y puede pausar/detener sin supervisar operación por operación.

- Panel en el chat (junto a `goalBar.vue`) alimentado por `getAgentTeam` (miembros/estado/modelo), estado de goal y contadores de la autorización: rol activo, progreso visual si la producción lo expone, % de presupuesto, pausa/reanudar/detener vía comandos existentes.
- Sin nodos nuevos en el canvas; la producción sigue materializándose en nodos reales (Canvas-First).

**Verificación:** fixture de proyección (miembros + contadores → panel); typecheck/build web; aceptación manual en desktop.

## Decisiones cerradas en la revisión del plan (D1–D6)

| # | Decisión | Valor |
|---|---|---|
| D1 | Granularidad del presupuesto | Conteos por recurso siempre; créditos solo donde el proveedor los mide; nunca importes inventados |
| D2 | Persistencia de la autorización | Entrada custom versionada de la sesión (patrón goal), no documento/servicio nuevo |
| D3 | Roles | Audio Engineer único (sound-designer + mixing como skills); Editorial Director fuera de la v1 |
| D4 | Ámbito de los perfiles | Globales en Ajustes; la autorización es por producción/conversación |
| D5 | Diálogo de aprobación | Campos estructurados editables antes de aprobar, no texto libre parseado |
| D6 | Storyboard previo facturable | Mismo objeto de autorización, techo de preproducción separado del de realización |

## Límites y anti-objetivos

- No se crea otro workflow, gestor de modelos, gestor de equipos ni libro de presupuesto.
- No se amplían scopes OAuth, permisos del sistema ni autorizaciones de borrado: la autonomía de producción nunca los incluye.
- Sin autorización activa, cada operación conserva exactamente el consentimiento actual; Supervised es el comportamiento por defecto y no se degrada.
- La delegación tiene coste propio (tokens de especialistas): el diseño no promete ahorro ni velocidad, solo menos interrupciones dentro de lo autorizado.
- Cualificación con fixtures/temp fuera del repo (política vigente de pruebas); ninguna generación real ni gasto durante la implementación; aceptación de escritorio del propietario por paso.

## Orden y reversibilidad

Pasos 0→3 en ramas de feature, cada uno con candidato documentado y gate del propietario antes de integrar (`--no-ff`). Cada paso es aditivo y reversible por sí solo (`git revert` del merge); el paso 2 es el único que toca pipelines existentes y se cualifica con regresión explícita de GF-MUS-4b/ELV-1/MCP-MEDIA antes de integrar.
