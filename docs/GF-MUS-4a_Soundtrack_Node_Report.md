# GF-MUS-4a — Native Soundtrack Cue Sheet Canvas Node

> Rama `feature/gf-mus-4-cinematic-soundtrack` sobre GF-MUS-4 (`dbef7382`/`854df915`). Nodo `remote-soundtrackNode` en `packages/nodes/soundtrackNode/` (`@toonflow/node-soundtrack`), siguiendo nodeScaffold/nodeShared/nodeTools sin sistema paralelo. Sin gasto de créditos, sin tocar GF-MUS-3 ni CTX-2.

## A. Contratos de arquitectura establecidos (antes de implementar)

Registro/descubrimiento (plugins construidos a `build/nodes/*.umd.js` vía `createNodeConfig`; menú resuelto por `resolveNodeMenu` añadiendo tipos nuevos sin tocar los guardados), serialización (`node.data` + `outputs`, VueFlow), puertos tipados (`connection.ts`: AUDIO/VIDEO/FILE/STRING…), validación de conexión, lifecycle (`nodeEvent`: save/delete/copy/canConnect/input:/output:), referencias de activos por ruta de workspace, herramientas de agente registradas desde el componente (`nodeTools.register`), persistencia de lienzo en el workspace, undo/redo y copy/paste del host, y recuperación de tareas existente (sin cambios).

## B. Integración aditiva y justificación de cambios fuera del nodo

- **Nuevo**: `packages/nodes/soundtrackNode/` (componente, timeline, lógica de cues, i18n en/zhCn/es) y `packages/nodeShared/src/soundtrackGraph.ts` (+ export en su `package.json`): el grafo de mezcla pasa a UNA implementación compartida.
- **Refactor justificado** (`a2429e11`): `apps/server/src/utils/media/soundtrack.ts` usa el builder compartido; comportamiento idéntico, re-cualificado con la mezcla GF-MUS-4 (mismos streams/duración/loudness). Justificación: una sola fuente para el motor de mezcla del servidor y del nodo.
- **Aditivos menores**: icono del nodo en ajustes de menú (`nodeMenuSettings.vue`), tipo en la lista de telemetría (`anonymousData.ts`), skills (workflow/canvas). Ningún identificador de nodo/puerto/contrato existente cambia; ninguna estructura guardada requiere migración; el nodo es opcional y extraíble (borrarlo no borra documento ni activos: su handler `delete` solo cancela y detiene).

## C. Implementación

- **Documento canónico único**: `music/musicCueSheet.json` del proyecto, referenciado por `sheetPath` en `node.data`. Lectura/escritura con snapshot del host (`readTextSnapshot`/`writeTextSnapshot`: revisión = hash del contenido, conflicto detectado al guardar, escritura atómica del host). Recarga tras cambios externos (botón y chequeo al abrir el editor; conflicto visible si hay cambios locales). Duplicar el nodo comparte la misma referencia al documento (comportamiento verificado por diseño: `copy` conserva `sheetPath`).
- **Puertos existentes**: entrada `in` AUDIO/VIDEO múltiple (todo nodo de audio/vídeo/generación y biblioteca, vía `useNodeInputs`); salidas `audio` AUDIO, `video` VIDEO (si hay vídeo base) y `document` FILE (la propia Cue Sheet). Desconectar una arista no altera ningún cue: los cues guardan su ruta de activo.
- **Editor**: vista compacta en el nodo (ruta, revisión, estado, toggles de capa, transporte, render) y editor ampliado (`el-dialog`) con timeline multipista: capas Narración/Diálogo/Ambiente/Foley-efectos/Música diegética/Banda sonora + capas personalizadas sin límite; bloque por cue con arrastre temporal (snap configurable), trims por bordes (entrada/salida del activo), inspector con volumen, fundidos, crossfade vía fundidos solapados declarados en la hoja, mute/solo por capa y por cue, zoom, playhead, tiempos previstos vs verificados visibles, silencio intencionado como bloque válido, y waveform perezosa del cue seleccionado (decodificada localmente; si no está disponible, la edición no se bloquea). Sin límite de cues (render virtual por posición absoluta; la lista DOM crece con la producción).
- **Preview vs render**: la previsualización es transport interactivo por cue (play/pause/seek con volumen por cue, mute/solo aplicados); el render definitivo usa el builder compartido en dos pasadas (mezcla de audio + remux de vídeo en copia), con progreso, cancelación por AbortController y verificación ffprobe del resultado antes de declararlo. El render guarda primero la hoja y fija su revisión; salidas anteriores se identifican como de revisión previa. Sin generación musical en preview/render/edición.
- **Agente** (`nodeTools`, misma validación/persistencia que la UI): `getCueSheet`, `createCueSheet`, `addCue`, `updateCue`, `deleteCue`, `linkCueAsset`, `validateCueSheet`, `saveCueSheet`, `reloadCueSheet`, `renderMix`, `cancelRender`, `getRenderStatus`. Ninguna implica autorización de gasto.

## D. Cualificación de compatibilidad (offline, determinista, sin créditos)

- Menú/proyecto previo: `resolveNodeMenu` conserva orden y tipos guardados (textNode→imageGeneration→videoGeneration→audioGeneration→audioNode) y añade `remote-soundtrackNode`; `filterNodeMenu` lo incluye; un lienzo previo representativo (texto→Flow Music, vídeo) parsea sin migración.
- Lógica de cues: capas por defecto + personalizadas, reutilización mismo activo en dos cues, exclusión de silencios/rechazados en la mezcla, mute/solo por capa, ducking por defecto en score — verificados ejecutando el módulo del nodo.
- Artefacto: `build/nodes/soundtrackNode.umd.js` construido; 12 herramientas y 4 puertos registrados en la fuente; imports del builder compartido presentes.
- Regresión de vecinos: builds individuales de `audioGenerationNode`, `audioNode`, `videoGenerationNode`, `textNode` ✔ tras los cambios compartidos; mezcla del servidor re-cualificada tras el refactor (streams/duración/loudness idénticos); cualificación del delta GF-MUS-3 en verde.
- Raíz: `typecheck` ✔ (incluye `@toonflow/node-soundtrack`), `build` ✔, `git diff --check` ✔. (`build:nodes` con `--filter` de Bun falla en este entorno por limitación preexistente ajena; los paquetes se compilaron individualmente.)

**Limitación declarada**: este entorno no ejecuta la GUI de escritorio headless; la interacción visual (crear desde el menú con un clic, arrastrar bloques, preview audible, cancelación desde la UI) está verificada a nivel de contratos, tipos, build del artefacto y lógica ejecutable, pero su aceptación interactiva corresponde al uso productivo del propietario en el Gate MUS-4A. Undo/redo y copy/paste son mecanismos del host sin cambios (el nodo no retiene ficheros propios al borrarse; la copia conserva la referencia documental).

## Estado

- SHA de implementación: `53fdf61b` (+ refactor `a2429e11`) sobre GF-MUS-4 `854df915`.
- Detenido en Gate MUS-4A — Native Soundtrack Canvas Acceptance. Sin publicar ni empaquetar; instalaciones activas intactas.
