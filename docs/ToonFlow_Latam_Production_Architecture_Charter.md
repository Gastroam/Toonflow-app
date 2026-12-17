# ToonFlow LATAM — Production Architecture and Integration Charter

> Documento rector del fork. Toda integración futura (REM-2, ELV-1, MEM-1, proveedores, nodos, skills) se evalúa contra esta Carta antes de diseñarse. Adoptada sobre el candidato REM-1 (`5fdea1d1`).

## Product identity

ToonFlow is an extensible audiovisual production platform based on a modular canvas, reusable assets, AI agents, specialized plugins and production workflows.

Our fork extends the established platform. It does not replace its architectural philosophy.

## 1. Upstream-first architectural assessment

Before designing an integration, inspect the applicable upstream implementation, developer documentation, plugin contracts, existing creative capabilities and production workflows.

Establish which capabilities already exist.

Do not introduce parallel functionality merely because a new technology offers its own implementation.

Distinguish verified capabilities from assumptions and proposed enhancements.

## 2. Correct extension classification

Every proposed integration must identify its appropriate architectural category:

- Media provider.
- Canvas node.
- Agent tool.
- Skill.
- File extension.
- Agent or team.
- Local processing engine.
- Shared host service.

A new provider does not automatically require a new node.

A new processing engine does not automatically require a new workflow.

A new creative methodology does not automatically require a new runtime.

## 3. Preserve upstream architectural boundaries

Follow the established NodeScaffold, ToolScaffold, ExtScaffold, TeamScaffold and provider contracts.

Keep plugin-specific functionality inside its corresponding plugin.

Place genuinely shared functionality in the established shared packages.

Keep generic scaffolds free from specialized production logic.

Use existing filesystem, asset, lifecycle, localization and persistence infrastructure.

## 4. Modular audiovisual production

Preserve the hierarchy of production, episode, sequence, scene, clip, shot and reusable asset.

Allow individual production elements to be created, revised, approved, replaced and reused independently.

Do not collapse complete productions into opaque generation operations.

Do not introduce arbitrary segmentation when narrative or technical continuity requires longer production units.

## 5. Engine interoperability

Different creative engines must operate through compatible production contracts.

Generated video, imported video and programmatic animation must participate in the same audiovisual workflows.

Audio providers must interoperate with the existing audio assets and soundtrack infrastructure.

New engines must not require unrelated projects to install or initialize their dependencies.

## 6. Non-destructive production

Preserve approved assets, source files, previous results and creative decisions.

Record dependencies and revisions.

Identify affected outputs when shared resources change.

Do not regenerate unrelated or approved production elements automatically.

Maintain traceability between source, parameters, execution and delivered media.

## 7. Operational equivalence

Capabilities exposed to the creator through the interface must be accessible to the agent where appropriate through real, typed operations.

Do not bypass the canvas contracts by directly manipulating internal documents.

User and agent operations must share the same validation, authorization and persistence rules.

## 8. Production reliability

Implement complete lifecycle behavior:

- Initialization.
- Configuration.
- Readiness.
- Execution.
- Progress.
- Cancellation.
- Failure.
- Recovery.
- Persistence.
- Reopening.
- Revision.
- Removal.

A successful demonstration does not establish production readiness.

## 9. Preserve existing workflows

All new functionality must be additive unless an explicitly authorized architectural change is necessary.

Existing canvases, nodes, connections, providers, assets, skills and projects must remain functional.

Changes to shared contracts require justification and backward compatibility qualification.

Preserve the established S0–S7 production workflow as a conceptual responsibility map. (CREATIVE-1 amendment, owner-authorized 2026-12-17: S0–S7 is no longer a mandatory sequence for every production. The agent may enter at the phase matching the available material, skip unnecessary activities, reuse confirmed decisions, work in parallel where dependencies allow, make visual samples before completing extensive planning, continue existing productions without restarting their planning, and group related decisions. Spend authorization, security, asset integrity and relevant creative decisions remain firm; workflow flexibility never implies implicit authorization for billable operations.)

## 10. Production-scale qualification

Validate representative multi-scene and multi-asset projects.

Demonstrate independent revision, shared resource reuse, concurrent operations where supported, partial failure recovery and final assembly.

Exercise actual user and agent workflows.

Distinguish build success, technical qualification, creative acceptance and release acceptance.

Do not describe a feature as production-ready when essential operations remain unimplemented or unverified.

## 11. Maintainability

Preserve identifiable integration boundaries and compatibility with future upstream changes.

Avoid unnecessary dependencies, duplicate execution managers, parallel asset systems and competing workflow definitions.

Professional scope does not require architectural bloat.

## 12. Owner control

Respect provider authorizations, spending limits, local execution permissions, credentials, licensing and existing project data.

No external integration may silently widen permissions or alter approved production decisions.

## 13. User reference sovereignty

Knowledge references included in skills, SOPs, templates, examples and methodological documents never replace creative references expressly indicated by the user in canvas nodes.

Within the creative scope, priority order is:

1. Current explicit user instructions.
2. References selected, assigned or connected by the user for the corresponding scope.
3. Previously approved assets, decisions and production documents.
4. Confirmed project creative preferences.
5. Skill methodologies and knowledge.
6. Examples, templates and default values.
7. General agent judgement for undefined aspects only.

This hierarchy operates only within creative scope. It does not modify safety restrictions, host permissions, technical limits, spending authorizations or execution contracts. Content references never grant operational authority: selecting or connecting a node does not authorize billable operations.

Skill recommendations must be adapted to the user's actual references and verified against them before content is created, modified or generated. Materials present in a canvas are not automatically global references; each reference governs only the dimensions and scope (production, episode, scene, shot, clip or operation) it was connected or assigned for, and its creative responsibility must be identified before use.

## Acceptance principle

Every integration must increase the capabilities of the existing ToonFlow production platform without diminishing its modularity, reliability, extensibility or creative control.

## Evaluación de cumplimiento al adoptar la Carta (estado real, `5fdea1d1`)

- **§1/§3** Cumple en REM-1/NEX-1: evaluación previa de capacidades existentes (ensamblado: videoNode insuficiente → nodo nuevo justificado), contratos de scaffold respetados, específico en plugins, compartido solo donde hay dos consumidores reales (grafo de mezcla en `nodeShared`). Nada paralelo: un solo gestor de procesos (NEX-1).
- **§2** Clasificación aplicada en cada milestone: Flow Music = proveedor multimedia (sin nodo nuevo); Soundtrack = nodo + documento de proyecto; NEX-1 = servicio host compartido + herramientas; Remotion = motor local por proyecto + nodo de clip + herramientas (no workflow nuevo).
- **§4/§5** Clips independientes e intercambiables (generativo/programático/importado) con jerarquía preservada y ensamblado no destructivo; dependencias solo en proyectos que las usan.
- **§6** Revisiones por hash, salidas versionadas que no sobrescriben adoptadas, salidas obsoletas identificadas al cambiar recursos compartidos.
- **§7** Paridad UI/agente vía las mismas rutas y validación (nodo y herramientas comparten servicio host); prohibido editar JSON del canvas.
- **§8** Ciclos de vida completos implementados en NEX-1/Remotion/Soundtrack (init→readiness→progreso→cancelación confirmada→persistencia→reapertura→revisión); la **aceptación de liberación** sigue pendiente por diseño (gates del propietario), y así se declara en cada informe.
- **§9** Todo aditivo: sandbox, CTX-2, proveedores, nodos y proyectos previos intactos; S0–S7 preservado con rutas programáticas compatibles.
- **§10** Cualificaciones representativas ejecutadas (producción modular de 8 clips, continuación de narración, recuperación/interrupción, ensamblado final); lo no verificado (bwrap completo, gestos GUI) se declara explícitamente, nunca como listo.
- **§11** Sin gestores duplicados ni sistemas de activos paralelos; dependencias solo donde el motor las exige (por proyecto).
- **§12** Autorizaciones positivas del propietario en gasto (Flow Music), ejecución local (sesión local identificada) y licencias (Remotion no redistribuido); ningún mecanismo ensancha permisos en silencio.

## Canvas-First Production (CREATIVE-1b)

Every audiovisual production inside a project with an available canvas must be represented through the existing nodes and their operative relations. Creative skills decide what to produce and how to direct it; the canvas materializes, organizes, connects and allows editing. Workspace files and native executions are part of execution, never substitutes for the canvas. Strictly requested out-of-canvas work, independent documentary work, or a real absence of canvas tools are the only exceptions, and the limitation must be declared. Materialization is progressive: each work unit becomes a configured node as it advances, and pre-existing valid results are associated to their nodes (adoption/restoration) without regeneration, duplication or direct canvas JSON editing. A production is not complete until its scope is verifiable in the visible canvas (nodes, effective configuration, resources, media outputs, operative connections, assembly order, and soundtrack/mix where applicable).
