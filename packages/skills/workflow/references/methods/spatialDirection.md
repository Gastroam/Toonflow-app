# Dirección espacial opcional con TrumanMap (Spatial Direction)

Guía metodológica **opcional** para producciones que se benefician de planificación espacial explícita en 3D (geografía continua, bloqueo de varios personajes, continuidad de eje o previsualización de cámara). **TrumanMap nunca es obligatorio**: las producciones que no requieren previsualización espacial 3D siguen su ruta normal sin paso adicional ni nuevo runtime de agente.

> **Frontera con Holodeck:** las instrucciones técnicas internas del agente Holodeck dentro del nodo TrumanMap no se modifican ni se duplican aquí.

## 1. Capacidades establecidas vs. técnicas experimentales

| Categoría | Estado | Mecanismo verificado |
| :--- | :--- | :--- |
| Escena 3D, cámaras, animación esquelética y exportación (`白模视频.mp4`, `四视图.jpg`, `分镜图.jpg`, `剪辑表.edl`, `动作单.md`) | **Establecida** | Nodo `remote-trumanMap` (`editorExport`, `exportCanvas.deliver`) |
| Captura por timestamp en tiempo de escena | **Establecida** | `editorPlayback({ action: "seek", seconds })` + `editorCapture({ camera })` |
| Extracción de secuencia de frames en CFR verificado | **Establecida (calificada experimentalmente para correspondencia exacta por frame)** | `ffmpeg.extractFrames` (`-fps_mode passthrough`, sin duplicación artificial de frames; conserva frames idénticos legítimos del origen y mapea `sourceFrameIndex` base 0 a `outputIndex` `%04d.png` base 1) |
| Matte exterior preservando regiones interiores cerradas | **Establecida** | `imageNode` `removeBackground(mode: "exteriorFlood")` / `exteriorMatte` (no equivale a precisión universal de segmentación: los huecos de fondo cerrados —p. ej. entre brazo y torso— permanecen opacos) |
| Montaje determinista 3D estilizado + audio + gráficos | **Establecida** | `sequenceAssemblyNode` + `soundtrackNode` + `audioNode` + `remotionNode` |
| **Ruta A:** Transformación estilística de fotogramas inicial/final + Veo 3.1 Lite (`First & Last Frame`) | **Experimental** | Requiere composición `16:9` o `9:16` separada si la escena original es `2.39:1` |
| **Ruta B:** Rotoscopia anime *frame-by-frame* guiada por poses TrumanMap | **Experimental** | `imageGenerationNode` (`{{ref N}}`) → `exteriorFlood` → `opentoonzNode` + `gate.ts` |

## 2. Tres rutas híbridas desde un mismo escenario TrumanMap

1. **Ruta A — Vídeo generativo dirigido espacialmente:** extraer fotograma inicial y final (`editorPlayback` + `editorCapture`, o `extractFrames`), transformar estilo en `imageGenerationNode` (anclando turnaround + `四视图.jpg`), y generar vídeo en `videoGenerationNode` (`startEndRequired`, `16:9`/`9:16`, respetando duraciones admitidas por el modelo).
2. **Ruta B — Anime *frame-by-frame* guiado por TrumanMap:** extraer referencias de pose deterministas con `extractFrames` (p. ej. `step: 2` para *on-twos*), generar dibujos individuales en `imageGenerationNode` combinando `{{ref 1}}` diseño canónico + `{{ref 2}}` pose TrumanMap + dibujos vecinos aprobados, limpiar fondo con `exteriorFlood`, y ensamblar en `opentoonzNode`. **El maniquí 3D guía posición, perspectiva, articulación y timing; nunca es la autoridad artística final** (la identidad, expresión facial, exageración y movimiento secundario de ropa/pelo pertenecen al diseño 2D).
3. **Ruta C — Producción 3D estilizada nativa:** usar `白模视频.mp4` directamente como vídeo base en `sequenceAssemblyNode`, mezclar diálogos/música en `soundtrackNode` y superponer gráficos deterministas en `remotionNode`.

## 3. Ubicaciones virtuales persistentes y reparto canónico (sin nuevo registro)

Para reutilizar un entorno aprobado entre planos o producciones sin crear bases de datos paralelas:
- Mantén un nodo maestro `remote-trumanMap` (su `assets/<nodeId>/scene.json` almacena objetos, GLBs deduplicados, cámaras nombradas y atmósfera).
- Duplica el nodo (`copy`/`paste`) para crear variaciones de iluminación (`editorWorld`) o nuevas escenas preservando el original intacto.
- **Personajes canónicos vs. maniquíes de previsualización:** antes de generar cualquier diseño en rutas híbridas (A/B/V2V), inspecciona el guion aprobado y la Biblioteca (`data/assets/`). Un actor introducido durante la previsualización en TrumanMap no es automáticamente canónico; reutiliza personajes aprobados de la Biblioteca o designa un figurante no canónico cuando corresponda (ver `opentoonzCharacterCrafting/references/characterSetteiAndTurnaround.md`).
