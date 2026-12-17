# Narración, sincronización por palabra y subtítulos

La sincronía es el contrato central del género: la imagen cambia **cuando la voz nombra el cambio**. Esta referencia fija cómo se consigue con las herramientas nativas (sin motores de subtítulos externos ni alineación inventada).

## 1. Una narración continua, no una voz por clip

- La locución se genera como texto continuo del episodio (o por bloques de diálogo con sesión persistida, según `voiceAndDialogueProduction`), se adopta una revisión del audio, y los clips visuales se sincronizan **contra esa revisión**. Cambiar la voz invalida la sincronía y se rehace la asociación, no al revés.
- Generar narración independiente por clip visual rompe la prosodia y multiplica el gasto: prohibido salvo que el formato sea episódico por piezas autónomas declaradas.

## 2. Timing verificado como fuente de verdad

- La evidencia válida es el TimingDocument canónico derivado de la alineación real del proveedor (TTS con timestamps, STT o alineación forzada sobre una grabación aprobada), con hash del audio asociado. Sin evidencia, no hay sincronía por palabra: se sincroniza por frase/bloque y se declara el nivel alcanzado.
- **Nunca** presentar tiempos estimados (reparto proporcional, ritmo medio) como evidencia verificada. Si solo hay estimación, la animación se ancla a frases completas, no a palabras.

## 3. Disparos por palabra (word triggers)

Diseño en S4, por clip:

1. Cada clip declara sus disparos: palabra o intervalo → acción visual (aparece el elemento, cambia el estado, entra la etiqueta, se mueve la cámara).
2. En Remotion, el disparo se implementa comparando el frame actual con el tiempo de la palabra (`word.start` → frame = round(start × fps)); la acción usa easing/springs con el tiempo de palabra como origen, no el inicio del clip.
3. Localización global→local: el clip conoce su offset en la narración global; los tiempos del documento se convierten a tiempo local del clip (recorte por ventana cuando el clip cubre un tramo). La conversión se verifica en el render (la palabra cae en el frame esperado ±1 plano en la revisión de frames).

## 4. Fonemas y micro-sincronía

Solo cuando existe evidencia fonética real (caracteres con tiempos del proveedor): animación labial mínima, karaoke palabra a palabra o resaltado silábico. Sin esa evidencia no se fabrica micro-sincronía; el resaltado por palabra con tiempos verificados ya es el nivel por defecto suficiente para subtítulo animado.

## 5. Subtítulos

- Se exportan desde el TimingDocument (SRT/VTT) con la herramienta nativa; el subtítulo animado en Remotion consume la misma evidencia, no una segunda transcripción.
- Línea y ritmo de lectura: frases cortas por cue, cambios de hablante visibles cuando hay diálogo, y nada de subtítulo que duplique texto ya imprescindible en pantalla sin función de accesibilidad.
- La revisión S7 comprueba deriva: comparar el inicio de tres cues aleatorios contra el audio final (no solo contra el documento).

## 6. Ritmo de narración y edición

- La velocidad la manda la densidad causal: en pasos densos, frases cortas y pausas mínimas; en consecuencias, silencio breve deliberado (el silencio también es narración: úsalo, no lo rellenes).
- Si la narración llega tarde a un disparo ya animado, se ajusta el disparo al timing — nunca se acelera la voz para casar con la imagen preconcebida.

## 7. Errores frecuentes

Voz por clip con prosodia rota; palabra que aparece dos frases antes que su imagen; subtítulos generados de una transcripción distinta a la voz adoptada; timing de una revisión anterior aplicado a audio nuevo; karaoke sin evidencia. Todos se previenen con una regla: **un audio adoptado, un TimingDocument, y todo cuelga de él**.
