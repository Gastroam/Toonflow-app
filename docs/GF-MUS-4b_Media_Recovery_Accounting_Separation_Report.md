# GF-MUS-4b — Media Recovery and Accounting Separation

> Rama `feature/gf-mus-4b-media-recovery-accounting` desde master `375d438c`. Sin generaciones reales ni gasto durante el desarrollo, sin borrar staging, sin dependencias nuevas, sin cambios en skills. Detenido en **GF-MUS-4b — Owner Manual Acceptance**.
>
> Criterio aplicado sin compatibilidad legada: saldo previo obtenido **y persistido** → se permite generar; saldo previo no disponible → se bloquea antes de generar; audio válido con cargo desconocido → se conserva y puede adoptarse con autorización explícita; cargo confirmado → se reconcilia; resultado incierto → se recupera, nunca se regenera automáticamente.

## A. Composición histórica recuperable

- Nodo «Música Flow — cama AT 2026lck» (`b050ed9b…`), tarea `85ed0747…`, staging `59b68604…`, MP3 de 80,04 s con SHA-256 `74244188…` coincidente en manifest, checkpoint y fichero (evidencia preservada en GF-MUS-4).
- La adopción usa el pipeline de tareas existente: la nueva acción `adoptPendingMusic` marca `ownerAdoptedPending` en el checkpoint, relanza la **misma** tarea en modo resume y `resumeTask` devuelve el asset ya staged. El pipeline escribe `assets/b050ed9b-8a75-4333-9a89-faa67a790160/audio85ed0747fd984beaa6a441e7b8e3d67d0.mp3` en el workspace (nombre determinista por taskId) — en la cualificación quedó probado sobre un clon completo de la tarea/staging reales.
- Estado contable tras adoptar: `stage:"adopted-pending-reconciliation"`, `musicProvenance:{costKnown:false, spent:null, estimatedCost:5, accountingStatus:"pending-reconciliation"}`. Nunca coste cero. El staging **no** se limpia en esta vía (la limpieza post-adopción normal no se registra para adopciones pendientes) y la evidencia durable de GF-MUS-4 permanece.
- Idempotencia: adoptar dos veces devuelve el mismo fichero (un solo MP3 en el directorio de salida); si la tarea ya succeeded, no se relanza nada.
- **La adopción real en la producción se ejecuta con tu clic** en el nodo tras reconstruir la app con esta rama: la app en ejecución es un build anterior sin estas rutas y no se ha interrumpido tu sesión. La ruta destino está verificada en el clon.

## B/C. Evidencia persistente y preflight obligatorio (sin fallback)

En `generateAudio` (Flow Music), tras el dry-run y antes de enviar:

1. Debe existir canal de persistencia (`saveTaskData`); sin él, bloqueo.
2. `readMusicBalanceTokens` debe devolver saldo; si no, bloqueo **antes** de cualquier gasto con mensaje localizado.
3. Se persiste `accountingEvidence` en el checkpoint: `operationId` (stagingId), `billingProfile` (perfil musical), `costUnit:"credits"`, `tokensPerCredit:12`, `authorizedCredits`, `estimatedCost`, `balanceBeforeTokens`, `balanceBeforeAt`. Si esa persistencia falla, la operación no se envía.
4. Tras el envío, los guardados contables (`unknown-cost`, `pending-reconciliation`, `over-cap`, `charged-error`, `staged`) ya no se silencian: si fallan, el error es visible e incluye el stagingId para recuperación manual.

No queda ningún camino para ejecutables antiguos: sin saldo previo legible no hay generación.

## D. Reconciliación

- Ventana de observación ampliada y acotada: lecturas a 0/5/15/30/60/120 s, **cada lectura conservada** (`at`, `tokens`, `deltaTokens`) en `accountingEvidence.afterReadings`, con `deltaStopReason`.
- Solo se confirma el cargo con delta **exacto** (60 tokens = 5 créditos en esta ruta). Delta cero sostenido sigue siendo desconocido; delta fuera de rango (posible consumo concurrente) tampoco se atribuye.
- `reconcileFlowMusicAccounting` + acción `reconcileMusic`: lee el saldo actual, lo compara con la línea base persistida y registra la lectura. Sin línea base (caso histórico) el cargo permanece desconocido con nota explícita; con delta exacto marca `stage:"reconciled"`, `spent:5`, `accountingStatus:"reconciled"`. Nunca regenera.

## E/F. Separación de estados, interfaz y agente

- `MusicProvenance.accountingStatus`: `reconciled | pending-reconciliation | over-cap`, separado de la disponibilidad del asset. Discrepancia y sobrepresupuesto **no** son adoptables por la vía pendiente: siguen bloqueados para revisión específica.
- Nodo de audio: barra de recuperación para tareas Flow Music en `unknown-cost`/`adopted-pending` con las cuatro acciones — **Adoptar audio — cargo pendiente**, **Reconciliar cargo**, **Consultar evidencia** (stagingId, SHA, estimado, real desconocido, saldo previo, estado contable) y **Conservar para después** — textos en ES/EN vía i18n. Mientras la recuperación está pendiente y no hay salida adoptada, el botón principal de generación queda deshabilitado: regenerar no es la solución primaria.
- Nuevas rutas `POST /api/ai/media/tasks/adoptPending` y `POST /api/ai/media/tasks/reconcile` (un interfaz por archivo, `router.ts` regenerado), reutilizando `mediaTasks` sin segundo gestor.
- El readme del proveedor documenta la semántica para el agente: una composición adoptada con cargo pendiente es utilizable sin regenerar; los créditos de vídeo de Google Flow y los de Flow Music son saldos distintos y jamás se confunden (la causa del «428» del informe original).
- Misma semántica de estados que MCP-MEDIA-2 (`pending-reconciliation`, `spent:null`, procedencia por hash) sin compartir unidades: Flow Music = créditos propios de la canción; MCP-MEDIA-2 = créditos ElevenLabs MCP; ELV-1 = caracteres. Cada ruta conserva la suya.

## H. Cualificación (fake gflow MCP local + clon histórico; cero gasto)

Suite durable en `~/Desktop/ToonFlow-LATAM/incident-backups/gfmus4b-evidence-2026-12-17/` (`qual-gfmus4b.ts`, **26 comprobaciones PASS**):

- Preflight: con saldo no legible se bloquea tras el dry-run, con **cero** generaciones en el log del fake y sin evidencia falsa persistida.
- Delta diferido: evidencia previa completa persistida antes del envío (perfil, unidad, presupuesto, estimado, saldo, timestamp); lecturas posteriores ≥3 conservadas; reconciliado por delta exacto (`spent=5`).
- Coste desconocido: mensaje «cargo pendiente», `spent=null` (sin falso cero); resume sin flag bloqueado; con flag explícito adopta sin segunda generación; staging preservado; cero llamadas al saldo de vídeo.
- Clon histórico real (staging + checkpoint de producción copiados a temporal): adopción por `adoptPendingMusic` con hash idéntico al original, tarea `succeeded` + `adopted-pending-reconciliation`, staging intacto, cero llamadas de generación, segunda adopción idempotente (un solo MP3).
- Reconciliación histórica: sigue pendiente (sin línea base), lectura conservada, `spent` sigue null.
- Reapertura en subproceso fresco: estado persistido exacto tras reinicio.
- Regresión ELV-1 (`elv-qual`) en verde; typecheck `apps/server` en verde; build del nodo de audio en verde; `git diff --check` limpio.

No verificado (es la aceptación): el clic real de adopción en tu producción tras reconstruir la app.

## Aceptación manual

1. Reconstruye/reinicia la app con esta rama (tu sesión actual no se ha tocado).
2. En el nodo «Música Flow — cama AT 2026lck»: **Adoptar audio — cargo pendiente** → el MP3 aparecerá como salida del nodo en `assets/b050ed9b…/` sin ninguna generación nueva.
3. **Reconciliar cargo** cuando quieras: sin línea base histórica permanecerá pendiente (nunca se marcará 0); las generaciones nuevas sí persistirán su línea base y podrán reconciliarse por delta exacto.
4. **Consultar evidencia** muestra stagingId, SHA y el estado contable completo.

Rollback: revert del commit; la ruta es aditiva excepto el preflight obligatorio (intencionado) y la adopción pendiente acotada a `unknown-cost` con flag explícito.

## Correcciones previas al merge (condiciones residuales del propietario)

1. **Sin reconciliación automática por delta sin identidad ni descarte de interferencias.** `reconcileFlowMusicAccounting` solo reconcilia por delta exacto si (a) la identidad del perfil de facturación persistida coincide con el perfil musical actualmente configurado y (b) el llamador aporta `interveningOperations === 0` verificado. En `tasks.reconcileMusic` esa verificación escanea los registros locales de tareas del workspace buscando operaciones musicales enviadas tras la línea base (`createdAt >= balanceBeforeAt` con stagingId); registro corrupto o directorio ilegible ⇒ `null` ⇒ no reconcilia. En la ruta de generación, un registro en proceso de envíos musicales concurrentes (`activeMusicSubmissions`) invalida la confirmación por delta del mismo modo. Notas localizadas específicas para perfil no verificable e interferencia no descartable.
2. **Un cargo ya reconciliado nunca se degrada.** Si la procedencia ya es `costKnown:true` con `accountingStatus:"reconciled"`, toda consulta posterior conserva `spent` y estado (solo se añade la lectura a la evidencia) aunque el saldo se haya movido después.

Cualificación ampliada (misma suite durable, 35 comprobaciones PASS): delta exacto con perfil verificado y cero interferencias reconcilia; con interferencia declarada, no verificable (`null`), ausente o perfil distinto, no reconcilia; a nivel de tareas, una tarea musical interviniente local bloquea y su retirada permite reconciliar; un cargo reconciliado se conserva tras mover el saldo. La adopción real del audio histórico **no** se ha ejecutado en nombre del propietario: sigue pendiente de su clic en la interfaz tras reconstruir con `bun run dev:desktop`.
