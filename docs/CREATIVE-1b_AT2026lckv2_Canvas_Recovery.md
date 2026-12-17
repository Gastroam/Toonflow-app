# CREATIVE-1b — Recuperación en canvas de AT2026lck v2 (sin regenerar)

> Caso real de la incidencia: 22 composiciones registradas en `remotion/at2026lckv2/production.json`, renders ejecutados por vía nativa, y **cero nodos Remotion en el canvas** (`画布1.json`: 21 nodos —texto/storyboard/audio—, 0 edges, 0 Remotion Clip). Nada se regenera ni se copia: cada composición se materializa en su nodo y cada still existente se asocia a su nodo.

## Estado verificado (solo lectura, 2026-12-17)

- `production.json` de `at2026lckv2`: 22 clips con IDs estables `at2026lck-v2-clip-01…22` (orden de montaje = orden del arreglo `clips`).
- Registro de renders del manager: **3 stills** succeeded (clip-03 f120, clip-15 f150, clip-22 f150).
- Ficheros en `remotion/at2026lckv2/renders/`: **9 stills PNG** — los 3 registrados más 6 creados por ejecución nativa directa sin registro (clip-01 f0; clip-11 f120 ×2 revisiones; clip-12 f105; clip-13 f120 ×2 revisiones).
- Canvas: existen nodos de planificación v2 (S0/S1/S2+S4), storyboard y audio (locución Leda, música Flow); no existe ningún Remotion Clip ni Sequence Assembly para v2.

## Recuperación (en el escritorio, con las herramientas del agente)

1. Por cada clip `at2026lck-v2-clip-NN` (01→22, en ese orden): crear Remotion Clip Node, renombrar al clip, y `setClipConfig({ projectId: "at2026lckv2", clipId: … })`.
2. Asociar el still existente, sin renderizar:
   - clip-03, clip-15, clip-22: la carga del nodo restaura automáticamente la salida `still` desde el registro del proyecto (verificar con `getClipConfig`/`getRenderStatus`).
   - clip-01 (`…-b7e126424dcd-f0.png`), clip-11 (dos revisiones en disco: adoptar la más reciente y declarar la otra histórica), clip-12 (`…-114db2308ad2-f105.png`), clip-13 (dos revisiones: idem): `adoptRender({ path: "remotion/at2026lckv2/renders/<fichero>", kind: "still" })`.
   - Resto de clips: nodo *configurado* sin salida todavía (planificado/configurado hasta su render).
3. Secuencia: Sequence Assembly Node con `setSequence` en el orden explícito 01→22 usando las salidas `video` de los nodos cuando existan (los stills no se ensamblan como vídeo; se declara el hueco y se renderiza solo lo que falte tras revisión).
4. Audio: conectar las salidas existentes de los nodos de audio (locución/música) al Soundtrack Node según la Cue Sheet vigente de la producción; no duplicar pistas embebidas.
5. Cierre: `fitCanvas` sobre los nodos creados y verificación §Entrega verificable de la skill `canvas` (nodos, configuración, salidas, conexiones, orden, sonido). Reportar por separado: archivo generado ≠ adoptado ≠ materializado en canvas.

## Qué demuestra la cualificación automática

`getProject` del manager sobre el workspace real devuelve las 22 composiciones y el registro de renders (la fuente que `loadProject` usa para restaurar salidas), los 9 PNG existen y mapean a clips por nombre, y las skills cargadas contienen el disparador Canvas-First sin lenguaje que haga el lienzo opcional en una producción. La materialización visible en el escritorio se confirma en la conversación de aceptación del propietario (el JSON del canvas no se edita directamente por diseño, §7 del Charter).
