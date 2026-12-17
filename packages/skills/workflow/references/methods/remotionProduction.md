# Producción programática con Remotion por clips (ruta compatible S0–S7)

> La unidad fundamental es el clip independiente y adoptable; la producción completa es el ensamblado de clips aprobados + audio, nunca un único composition monolítico. Esto complementa (no sustituye) el flujo cinematográfico S0–S7.

## Cuándo usar cada vía

- **Remotion (programático)**: motion graphics, tipografía animada, diagramas técnicos, gráficos/datos, personajes 2D, transiciones y cualquier fragmento que deba ser reproducible por código y re-renderizable con parámetros.
- **Vídeo generativo (Omni/Veo)**: movimiento fotorrealista o físico no programable con fidelidad razonable.
- **Combinado**: ambos producen clips intercambiables en la misma secuencia; el nodo de generación existente no cambia y Remotion es opcional (los proyectos sin Remotion no lo requieren).

## Referencias técnicas (progressive disclosure)

Antes de construir un clip de familia nueva, lee solo la referencia de esa familia: composición/props/animación (`workflow/references/remotion/composicionPropsAnimacion.md`), SVG/diagramas/datos/partículas (`svgDiagramasDatosParticulas.md`), cámara/tipografía/subtítulos sincronizados (`camaraTipografiaSubtitulos.md`) y operación de render/Studio/revisión (`renderStudioRevision.md`). Son conocimiento original del estudio para el manager nativo; no se cargan skills externas de Remotion en runtime.

## Estructura

Un proyecto Remotion compartido por producción (`remotion/<id>/`, en el workspace): dependencias y lockfile únicos, `production.json` como registro (cada clip: composition ID estable, componente, resolución, fps, duración en fotogramas, props por defecto, historial de renders con revisión de código), `src/clips/` con componentes reutilizables compartidos (estilos, tipografía, paleta, cámara simulada, partículas), `renders/` versionado por revisión (nunca sobrescribir salidas adoptadas).

## Flujo por fases

- **S0 Briefing**: formato de entrega, duración objetivo y si habrá ruta programática.
- **S1 Dirección visual y de animación**: paleta, tipografía y sistemas de movimiento compartidos (en el proyecto Remotion, no por clip aislado).
- **S2 Guion y narración**: timestamps globales de narración/subtítulos planificados antes de segmentar. La locución autorizada puede adelantarse a S4–S5 (responsabilidad original de S6) cuando sincronizar contra ella sea necesario; el timing verificado resultante es la referencia de los disparos por palabra en los clips (ver `voiceAndDialogueProduction`).
- **S3 Activos y componentes reutilizables**: importar al workspace (narración, música Flow Music, imágenes, clips) y crear componentes compartidos.
- **S4 Storyboard y segmentación**: dividir en clips de ~5–6 s (valor creativo, no límite); registrar cada clip en `production.json` con su ID estable y su ventana temporal global.
- **S5 Generación/render individual**: cada clip se renderiza y se adopta por separado (Remotion vía `remotionRenderClip`, generativo vía su nodo). Cambiar un clip no invalida los demás; cambiar un componente compartido identifica los clips afectados y marca sus salidas como de revisión anterior.
- **S6 Ensamblado visual + Soundtrack**: `sequenceAssemble` con orden explícito (trims y transiciones declarados; reordenar/sustituir no regenera clips) y mezcla de audio con el Soundtrack Node (la narración continua cruza las fronteras de clip sin duplicar pistas).
- **S7 Verificación y entrega**: ffprobe del resultado, revisión de fotogramas y continuidad temporal (duración real = suma de clips ± solapes de transición declarados).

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
| Documental | Material real importado + gráficos programáticos | Reconstrucciones → generativo declarado como tal, nunca como material real |
| Audiolibro ilustrado | Narración continua (S6 adelantada) + clips visuales | Ilustraciones adoptadas en S3 mandan sobre el render |
| Motion graphics | Programática | — |
| Visualización de datos | Programática (datos = props del clip) | — |
| Previsualización cinematográfica | Programática ligera o generativa rápida | Es previz, no entrega: no se adopta como resultado final |
| Híbridas | Mezcla explícita por clip en S4 | Cada clip declara su vía en el storyboard |

Reglas: ningún clip tiene duración fija obligatoria (los ~5–6 s de S4 son un valor creativo de partida); toda producción puede ser completamente local, completamente generativa o híbrida; la selección se registra en S0/S4 y se respeta en S5 sin re-decidir por clip en silencio.
