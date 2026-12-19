# Producción programática con Remotion por clips (ruta compatible S0–S7)

> La unidad fundamental es el clip independiente y adoptable; la producción completa es el ensamblado de clips aprobados + audio, nunca un único composition monolítico. Esto complementa (no sustituye) el flujo cinematográfico S0–S7.

## Cuándo usar cada vía

- **Remotion (programático)**: motion graphics, tipografía animada, diagramas técnicos, gráficos/datos, personajes 2D, transiciones y cualquier fragmento que deba ser reproducible por código y re-renderizable con parámetros.
- **Vídeo generativo (Omni/Veo)**: movimiento fotorrealista o físico no programable con fidelidad razonable.
- **Previsualización espacial (TrumanMap)**: geografía, blocking y cámaras en 3D como origen de storyboard y referencias (para vídeo generativo o como animática); la previsión no es acabado definitivo y nunca se adopta como entrega.
- **Basado en imágenes (Still-to-Film)**: ilustraciones/platos animados con cámara virtual y capas (`methods/stillToFilm.md`); prohibido reducirlo a presentación con zoom.
- **Animación 2D tradicional por capas (OpenToonz)**: planos anime con `BG`/poses importadas/`xsheet`/cámara multiplano/look vía `opentoonzNode` y la skill `animeOpenToonz` (especialista `toonzAnimator` en Creative Studio para preparación/blocking/`shotSheet`, separado de `motionDesigner`).
- **Combinado**: todas las vías producen piezas intercambiables en la misma secuencia, elegibles por plano; el nodo de generación existente no cambia y Remotion es opcional (los proyectos sin Remotion no lo requieren).
- **Dirección**: los planos se describen con el contrato de `methods/shotDirection.md` y, cuando la complejidad lo justifica, con la skill `shot-director` (dirección transversal, independiente del motor). El carácter del movimiento (timing, peso, anticipación, asentamiento, capas — también en Google Flow, First & Last Frame, TrumanMap y Still-to-Film, con el control real de cada motor) es de la skill `motion-designer` y se integra en el storyboard existente (`visualStoryboard.md` §10), sin documento ni cadena de especialistas nueva.

## Referencias técnicas (progressive disclosure)

Antes de construir un clip de familia nueva, lee solo la referencia de esa familia: composición/props/animación (`workflow/references/remotion/composicionPropsAnimacion.md`), SVG/diagramas/datos/partículas (`svgDiagramasDatosParticulas.md`), cámara/tipografía/subtítulos sincronizados (`camaraTipografiaSubtitulos.md`) y operación de render/Studio/revisión (`renderStudioRevision.md`). Son conocimiento original del estudio para el manager nativo; no se cargan skills externas de Remotion en runtime.

## Estructura

Un proyecto Remotion compartido por producción (`remotion/<id>/`, en el workspace): dependencias y lockfile únicos, `production.json` como registro (cada clip: composition ID estable, componente, resolución, fps, duración en fotogramas, props por defecto, historial de renders con revisión de código), `src/clips/` con componentes reutilizables compartidos (estilos, tipografía, paleta, cámara simulada, partículas), `renders/` versionado por revisión (nunca sobrescribir salidas adoptadas).

**Vocabulario**: *plano* (unidad de dirección), *secuencia narrativa* (cadena de planos con una idea), *composición Remotion* (registro técnico que puede contener uno o varios planos) y *clip de montaje* (fichero adoptado) son cosas distintas y no se mezclan. Una **composición continua** que abarque varios planos o una secuencia completa está permitida —y es preferible— cuando la continuidad espacial, el movimiento del héroe o el fenómeno explicado cruzan lo que serían cortes técnicos; sus fases internas se declaran con `<Sequence>`. Ninguna regla impone duración uniforme de composición ni cortes entre planos por sistema.

## Flujo por fases

Mapeo reconciliado con las responsabilidades originales de workflow (sin segunda secuencia obligatoria):

- **S0 Especificaciones**: formato de entrega, duración objetivo, destino y si habrá ruta programática/mixta.
- **S1 Contenido y guion**: estructura narrativa, dirección visual/de animación (paleta, tipografía, sistemas de movimiento compartidos en el proyecto, no por clip aislado) y texto de narración; los timestamps globales de narración/subtítulos se planifican antes de segmentar.
- **S2 Inventario de activos**: qué se reutiliza, qué se crea y qué es material real; componentes compartidos a construir.
- **S3 Creación, revisión y adopción de activos**: importar/crear narración, música, imágenes y componentes, y **adoptar** los que quedan (las referencias del usuario en el canvas mandan sobre los defaults de las skills: ver `assetDesign` §Soberanía).
- **S4 Storyboard y planificación**: segmentar en clips (los ~5–6 s son valor creativo de partida, no límite ni obligación); registrar cada clip en `production.json` con ID estable y ventana temporal global; declarar disparos por palabra contra el timing. **Antes de implementar definitivamente las composiciones del alcance**, preparar su previsualización visual según la definición canónica (`methods/visualStoryboard.md` §3 R1): style frames, concept art, esquemas/SVG, bocetos, ilustraciones existentes o imágenes de proveedores autorizados, o composiciones estáticas de calibración declaradas como previsualización (no como realización definitiva). Las referencias aprobadas del propietario se reutilizan durante la programación; no se generan imágenes que luego se ignoran sin justificación. La aceptación creativa del alcance (escena/secuencia/lote o abreviada declarada) precede al lote definitivo; los stills de revisión posteriores no sustituyen esta fase.
- **S5 Producción de fragmentos, continuidad y montaje**: cada clip se renderiza/genera, se adopta y se materializa en su Remotion Clip Node **en la misma ronda** (un lote nativo eficiente es válido solo reconciliando cada salida con su nodo vía `adoptRender`/registro); el ensamblado también es de S5 y, dentro de un canvas, su ruta preferente es el **Sequence Assembly Node** (`setSequence`/`assemble`/`getAssembleStatus`: orden y trims explícitos, reordenar/sustituir sin regenerar clips). La herramienta genérica `sequenceAssemble` solo se usa sin contexto de canvas/nodo. Si el ensamblaje se bloquea por autorización de `ffmpeg`/`ffprobe`, la salida es el diálogo asistido desde el nodo (una sola confirmación cubre `node`+`ffmpeg`+`ffprobe`), nunca rodear el bloqueo con la herramienta genérica `ffmpeg` (MEDIA-OPS-1). Cambiar un clip no invalida los demás; cambiar un componente compartido identifica los clips afectados y marca sus salidas como de revisión anterior.
- **S6 Sonido y subtítulos**: mezcla con el Soundtrack Node (la narración continua cruza fronteras de clip sin duplicar pistas; la Cue Sheet manda) y subtítulos desde el TimingDocument. La locución autorizada puede adelantarse desde S6 para sincronizar S4–S5 cuando sea necesaria; el adelanto no redefine la fase.
- **S7 Aceptación y entrega**: ffprobe del resultado, revisión de fotogramas, continuidad temporal (duración real = suma de clips ± solapes declarados), aceptación por destino **y verificación Canvas-First**: nodos del alcance producido con configuración efectiva, salidas y conexiones operativas, orden de montaje y Soundtrack/mezcla localizables en el canvas visible (skill `canvas`, §Entrega verificable).

## Continuidad

El tiempo global vive fuera del clip: cada clip conoce su offset global (props/frame offset al componer) y el ensamblado registra trims y solapes. Nunca derives el orden de la secuencia de coordenadas del canvas ni del orden en que terminaron los renders.

## Errores y recuperación

Un render interrumpido queda `interrupted` y no se relanza automáticamente: primero se comprueba si el artefacto existe y es válido. Logs paginados (`remotionJobStatus` + logs NEX-1); cancelar confirma el vaciado del grupo antes de declarar la cancelación efectiva.

## Selección de ruta de producción (REM-2 §G)

El agente elige la vía por necesidad creativa y capacidad real disponible — nunca por defecto único, y nunca Remotion para todo ni vídeo generativo para todo:

| Producción | Ruta primaria | Cuándo cambiar |
|---|---|---|
| Explicador científico/técnico | Programática (diagramas, mecanismos, datos) | Piezas fotorrealistas concretas → generativo como clip más |
| Cinematografía narrativa | Generativa por clips (Omni/Veo) | Interfaces, títulos, gráficos → Remotion en la misma secuencia |
| Series animadas | Híbrida: personajes/componentes reutilizables + clips generativos | Escenas de diálogo con identidad recurrente: perfiles y referencias compartidos (S2/S3) |
| Anime 2D tradicional por capas | OpenToonz (`opentoonzNode` + skill `animeOpenToonz`, especialista `toonzAnimator`) | Planos con acting/locomoción por poses importadas y `shotSheet`; combinar con generativo o Remotion por plano cuando convenga |
| Documental | Material real importado + gráficos programáticos | Reconstrucciones → generativo declarado como tal, nunca como material real |
| Audiolibro ilustrado | Narración continua (S6 adelantada) + clips visuales | Ilustraciones adoptadas en S3 mandan sobre el render |
| Motion graphics | Programática | — |
| Visualización de datos | Programática (datos = props del clip) | — |
| Previsualización cinematográfica | TrumanMap (geografía/blocking/cámaras) | Es previz, no entrega: no se adopta como resultado final; sus encuadres alimentan storyboards y referencias generativas |
| Ilustración animada / narrativa con imágenes | Basada en imágenes (Still-to-Film) o programática por capas | Movimiento interno cuando la intención lo justifique, o cámara exclusiva / quietud intencional declaradas; nunca zoom como sustituto encubierto |
| Híbridas | Mezcla explícita por clip en S4 | Cada clip declara su vía en el storyboard |

Reglas: ningún clip tiene duración fija obligatoria (los ~5–6 s de S4 son un valor creativo de partida); toda producción puede ser completamente local, completamente generativa o híbrida; la selección se registra en S0/S4 y se respeta en S5 sin re-decidir por clip en silencio.
