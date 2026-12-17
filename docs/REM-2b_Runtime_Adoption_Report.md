# REM-2b — Controlled Runtime Adoption and Creator Acceptance

> Baseline `0cd740c5`. Decisión arquitectónica del propietario (mandato expreso): la candidata REM-2b de `packages/skills/explicadores` es la **única versión efectiva canónica**; la intención de preservar la instalada era proteger el trabajo histórico, no reincorporar mecanismos que la arquitectura actual ya superó. Mismo gate **REM-2b — Professional Creative Knowledge Acceptance**. Sin gasto, sin merge ni empaquetado.

## A. Evidencia preservada

Archivo durable externo `/tmp/opencode/rem2b-evidence-archive-2026-12-17/` (fuera del repo por AGENTS.md): scripts de cualificación REM-1/2/2b (`scripts-*`), manifiestos y staging de sincronización, workspaces de producción cualificados y clones externos someros de referencia, con `ARCHIVE-INDEX.json` (6852 ficheros, sha256 por fichero). Sin credenciales ni medios privados en el árbol. Respaldo pre-sync del runtime completo en `backup-runtime-pre-sync-2026-12-17/` (118 ficheros con índice de hashes), que conserva íntegra la versión anterior de `explicadores` del propietario (8 ficheros, derived del kit videos-explicativos-claude v2.0).

## B. Sincronización controlada aplicada

- Reverificación de hashes del runtime contra el análisis three-way antes de aplicar: **0 divergencias**.
- Aplicado: `workflow` (92 ficheros) y `canvas` (2) := candidato vigente, verificado fichero a fichero por hash contra `packages/skills`. La evidencia three-way mostró lo instalado **atrasado** respecto al baseline (sin personalización textual: faltaban métodos y texto nuevos enteros).
- Intactos y verificados: `v118workflow`, `storyboardTeam`, skills externas (`~/.agents`), skills de workspace, preferencias (`disabledSkills` sigue vacío, sin cambios), credenciales, configuración de proveedores, proyectos y activos.

## C. `explicadores`: reconciliación operativa descartada por mandato

El diff de reconciliación (grafo único, Whisper local, plantillas paralelas, FFmpeg operativo, perfiles de duración) se presentó en una primera versión de este informe y quedó **descartado** por decisión expresa del propietario: esos mecanismos duplican o quedan por debajo de lo nativo (workflow coordina S0–S7; canvas materializa referencias; proveedores nativos generan; Remotion/NEX-1 ejecutan; TimingDocument es la evidencia; Sequence Assembly monta; Soundtrack/Cue Sheet postproducen). El staging de reconciliación se eliminó; ninguna incorporación heredada se trasladó a otros documentos.

**Aplicado**: `data/skills/explicadores` := candidata REM-2b publicada (`packages/skills/explicadores`, 4 ficheros), verificada por hash completo. Única skill efectiva con ese nombre y propósito. La versión anterior del propietario permanece solo en el respaldo histórico (no habilitada, no duplicada). Ningún principio creativo exclusivamente presente en la anterior quedó sin registrar: su disciplina de grafo/prompt/presupuesto ya vive en workflow/canvas y en la jerarquía de soberanía; si en el uso real aparece un hueco creativo concreto, se tratará como mejora futura sin bloquear esta adopción.

## D. Verificación efectiva (loader real, post-sync)

Script durable `/tmp/opencode/rem2b-residual/runtime-verify.ts` contra el runtime real (solo lectura):

- Descubiertas: `workflow, v118workflow, explicadores, canvas`; **0 errores de carga**.
- **Una sola** `explicadores` efectiva (ruta `data/skills/explicadores/SKILL.md`, hash == repo); **0 nombres duplicados**.
- Referencias REM-2b accesibles vía SkillContext real (`direccionVisual.md`, `sincronizacionYVoz.md` con `startSeconds` y sin Whisper como motor, política de soberanía en `assetDesign.md`).
- `disabledSkills` sin cambios (`[]`); `v118workflow` y `canvas` presentes e intactos en estructura.
- Reversión disponible: respaldo pre-sync completo verificado por hash + staging de sincronización.

## E. Aceptación del creador (contexto real del agente; GUI pendiente declarada)

Workspace `/tmp/opencode/rem2b-accept-ws` (canvas en formato real: brief con restricciones, estilo, diagrama, referencia audiovisual, narración importada, música adoptada; estilo conectado primero y diagrama segundo al destino). Ejecución con el SkillContext real del servidor sobre el runtime ya sincronizado (script `acceptance-run.ts`): descubrimiento de skills, lectura de `explicadores` y de la política canónica, lectura del canvas y sus conexiones, resolución por soberanía —**el brief del creador impuso corte en sección y desactivó pull-out/héroe de la skill**— y prompt efectivo preparado con `{{ref 1}}` estilo (paleta) y `{{ref 2}}` diagrama (estructura), máx. 2 rótulos y sin cifras inventadas. Música adoptada reutilizada con hash intacto; **0 llamadas facturables**. Evidencia completa en `acceptance-agent-context-evidence.json` del workspace.

**Distinción honesta**: esto NO es la conversación LLM en la GUI. La ruta `singleAgent/run` exige origen de app desktop, modelo configurado y consumo de tokens con autonomía de herramientas; no se disparó en esta sesión. La conversación interactiva del propietario sobre este mismo workspace (con la skill ya instalada) queda como paso de aceptación manual, con el prompt y los criterios ya preparados. Sin generación de imagen en esta aceptación (sin autorización de gasto para ella): el prompt quedó verificado, no ejecutado.

## F. Chequeos operativos restantes (separados, sin confundir bloqueos)

- **Native Workspace / Chromium bajo aislamiento**: en este entorno de agente, bubblewrap falla al crear el user-namespace (`Permission denied`) y el manager falla cerrado. Es un bloqueo ambiental, no de las skills. La verificación en el Ubuntu de escritorio del propietario sigue pendiente.
- **Trusted Host**: sin cambios; solo con habilitación expresa del propietario en Ajustes (no solicitada como atajo).
- **Interoperabilidad de escritorio**: loader y contexto verificados por API interna; la sesión GUI (canvas → agente → generación) queda interactiva del propietario.
- **ElevenLabs**: sigue sin configurar en el host (sin clave en `mediaProviderConfigs`); la operación real de REM-2 §C continúa bloqueada hasta que el propietario fije su clave y apruebe la voz. Sin gasto en esta adopción.
- **Calidad creativa**: verificada en la composición §J de REM-2b (HeroJourney) y en el prompt efectivo de aceptación; la valoración estética de una producción real en GUI es del creador.

## Problemas observados durante la utilización (sin abrir otra fase)

1. La primera pasada de sincronización comparaba contra el respaldo y no detectaba personalizaciones; corregido a three-way contra recibo baseline (la batería de §K lo cazó).
2. Las copias instaladas estaban atrasadas respecto al baseline empaquetado (el runtime no se auto-sincroniza desde `packages/skills` en modo fuente): la adopción manual controlada era necesaria y quedó respaldada.
3. Colisión rótulo/caption en la primera versión de HeroJourney (corregida y re-renderizada como identidad nueva en §J).
4. La ruta de agente por HTTP no es invocable desde scripts sin origen de app desktop: la aceptación LLM queda en sesión interactiva.

## Detenido en

**REM-2b — Professional Creative Knowledge Acceptance**. Una sola `explicadores` efectiva (candidata REM-2b), workflow/canvas sincronizados con respaldo reversible, versión histórica del propietario preservada solo en respaldo, y aceptación de contexto real ejecutada con la conversación GUI declarada pendiente de la sesión del propio creador.
