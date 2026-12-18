# Operaciones FFmpeg/FFprobe — referencia breve verificada (MEDIA-OPS-1)

> Regla previa: **ensamblar una secuencia dentro de un proyecto con canvas se hace desde el Sequence Assembly Node** (`setSequence → assemble → getAssembleStatus`), que corre por Native Execution con orden/trims explícitos y mapa de tiempos verificado. La herramienta genérica `ffmpeg`/`ffprobe` es para operaciones sueltas (medir, extraer, recortar, mezclar un fichero), **nunca para rodear una autorización denegada**: si el nodo se bloquea por entorno no autorizado, aparece el diálogo asistido (una sola confirmación para `node`+`ffmpeg`+`ffprobe`) y se resuelve ahí. Nunca Trusted Host como atajo.

Contrato de la herramienta genérica: `steps` = métodos fluent-ffmpeg encadenados en orden (`method`+`args` por paso, opciones como tokens separados — nunca agrupes `"−map 0:v"` como un solo token ni anides arrays), `operation` = método final (`run` por defecto). Cada `inputOptions` va **después** de su `input` (fluent aplica las opciones a la entrada ya declarada; antes de ella la orden falla), y toda ejecución necesita paso `output` explícito (también para medir a null: `output:["-"]`). Ejemplos validados ejecutando las mismas formas JSON contra el adaptador fluent real del host (@renmu/fluent-ffmpeg), no solo contra la CLI. Índices de entrada: el orden de los `input()` (0, 1, 2…); las etiquetas de filtro (`[v]`, `[a]`) no son índices. Directorio de salida: debe existir. Selección de pistas: **explícita con `-map`** cuando el resultado importa; quitar un `-map` «para que funcione» cambia la selección automáticamente (puede colar pistas no deseadas o perder la pista elegida) y no es una corrección válida.

## Ejemplos verificados (formas validadas contra ffmpeg real)

**1. Concatenación sin recodificación** (solo si los clips comparten codec, resolución, fps y base de tiempo; lista en fichero del workspace):

```json
{"steps":[
 {"method":"input","args":["concat-lista.txt"]},
 {"method":"inputOptions","args":["-f","concat","-safe","0"]},
 {"method":"outputOptions","args":["-c","copy"]},
 {"method":"output","args":["produccion/secuencia.mp4"]}],
 "operation":{"method":"run","args":[]}}
```

**2. Concatenación con normalización** (re-codifica; válida con clips heterogéneos):

```json
{"steps":[
 {"method":"input","args":["clips/a.mp4"]},
 {"method":"input","args":["clips/b.mp4"]},
 {"method":"complexFilter","args":["[0:v][0:a][1:v][1:a]concat=n=2:v=1:a=1[v][a]"]},
 {"method":"outputOptions","args":["-map","[v]","-map","[a]","-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac"]},
 {"method":"output","args":["produccion/secuencia.mp4"]}],
 "operation":{"method":"run","args":[]}}
```

**3. Selección explícita de pistas / incorporar audio** (vídeo de la entrada 0 + audio de la 1; sin `-shortest` salvo que se quiera recortar a la pista corta):

```json
{"steps":[
 {"method":"input","args":["produccion/secuencia.mp4"]},
 {"method":"input","args":["assets/narracion.wav"]},
 {"method":"outputOptions","args":["-map","0:v:0","-map","1:a:0","-c:v","copy","-c:a","aac"]},
 {"method":"output","args":["produccion/con-voz.mp4"]}],
 "operation":{"method":"run","args":[]}}
```

**4. Extracción de fotograma** (`seekInput` = `-ss` antes del input; primer fotograma = omitir el seek):

```json
{"steps":[
 {"method":"input","args":["produccion/secuencia.mp4"]},
 {"method":"seekInput","args":[1.5]},
 {"method":"frames","args":[1]},
 {"method":"output","args":["assets/fotograma.png"]}],
 "operation":{"method":"run","args":[]}}
```

**5. Recorte** (recodificando: con `-c copy` un corte fuera de keyframe puede perder el vídeo):

```json
{"steps":[
 {"method":"input","args":["clips/a.mp4"]},
 {"method":"seekInput","args":[0.2]},
 {"method":"outputOptions","args":["-t","0.5","-c:v","libx264","-pix_fmt","yuv420p","-c:a","aac"]},
 {"method":"output","args":["clips/recorte.mp4"]}],
 "operation":{"method":"run","args":[]}}
```

**6. Consulta de streams y duración** (herramienta `ffprobe`; opciones crudas, el resultado es JSON):

```json
{"path":"produccion/secuencia.mp4","options":["-show_streams","-show_format"]}
```

**7. Medición de sonoridad y true peak** (medir sobre el fichero ya codificado, nunca anunciar el objetivo como medido):

```json
{"steps":[
 {"method":"input","args":["produccion/mezcla.mp3"]},
 {"method":"outputOptions","args":["-vn","-af","loudnorm=print_format=json","-f","null"]},
 {"method":"output","args":["-"]}],
 "operation":{"method":"run","args":[]}}
```

Errores típicos que estos ejemplos evitan: índice de entrada inexistente en el filtro (`Invalid file index`), opciones de salida antes del output mal ubicadas, tokens agrupados (`"-map 0:v"`), directorio de salida inexistente, y asumir compatibilidad entre clips de revisiones distintas (si difieren, normaliza — ejemplo 2 — o remapea cada clip declarando por qué).
