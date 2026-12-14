# Estructura de los prompts de Seedance

Formato de los prompts de vídeo de Seedance: orden de bloques, etiquetas, vinculación de referencias, marcado de planos, frases de bloqueo, capacidad y empalme por segmentos. Solo se ocupa del formato; no de cómo se decide la imagen de cada plano.

## 1. Convenciones de escritura

| Parte | Regla |
|---|---|
| Idioma del cuerpo | Chino |
| Etiquetas de bloque | En chino, dentro de 【】: `【场景背景】`; coherente en todo el texto. Si el proyecto ya tiene una plantilla en inglés, pueden usarse etiquetas en inglés, pero una pieza usa un solo idioma |
| Estilo visual | No se escribe. El estilo de la imagen lo aporta las imágenes de referencia (los recursos ya se han generado según el estilo visual y están fijados); solo cuando esta pieza no tiene ninguna imagen de referencia se añade al principio un bloque `【画风】` con el texto de estilo visual del `AGENTS.md` literal; no cuenta para los 13 bloques de abajo |
| Diálogos, letras y texto en pantalla | Se conservan en su idioma original, sin traducir |
| Números, tiempos, relaciones | Se escriben tal cual: `47°`, `0:00–0:03`, `2.39:1` |
| Parámetros de generación | Resolución y modelo se configuran en la plataforma; no entran al cuerpo |

## 2. Orden de bloques (13 bloques)

Los 13 bloques se escriben en orden; el que no aplique se borra entero, sin título vacío. Detrás del orden hay cuatro capas: primero se establece la identidad (quién, dónde, cómo se rueda), luego óptica y cuerpo (cómo se ve, cómo se mueve, cómo se ilumina), después simulación (física y sonido) y por último lo forzado (bloqueos y restricciones).

| # | Bloqué | Qué se escribe | Cuándo se puede omitir |
|---|---|---|---|
| 1 | 场景背景 (fondo de escena) | Dos frases: qué ocurre + qué entrega esta pieza | No se omite |
| 2 | 激活参考 (activar referencias) | Resumen de referencias + responsabilidad de cada una (ver sección 4) | Se omite si no hay referencias |
| 3 | 拍摄模式 (modo de rodaje) | Cuántos planos, en qué segundo se corta, duración total; el formato, ver abajo | No se omite |
| 4 | 空间地理 (geografía espacial) | El mapa de nueve elementos: posición de cámara, orientación, primer/medio/fondo, punto de referencia, posición de personajes, recorridos, dirección de luz | En un espacio cerrado único sin movimientos puede acortarse |
| 5 | 开场状态 (estado de apertura) | Un párrafo por plano: posición de cada uno, orientación (cara y torso hacia dónde de la imagen; objetos con dirección como coches o puertas hacia dónde), qué lleva en las manos, centro de gravedad; al terminar, bloqueo «todos los sujetos están colocados; a partir de aquí nadie más entra en cuadro» | No se omite |
| 6 | 光学镜头 (óptica y lente) | Perspectiva + distancia de cámara por plano + resultado visible + bloqueo de lente | Se omite si no hay requisitos de lenguaje de cámara |
| 7 | 风格 (estilo) | Valores propios de esta pieza: proporción de color, textura de esta escena; no se repite el estilo visual, lo que ya aportan las referencias no se escribe | Se omite si las referencias ya lo cubren |
| 8 | 运镜 (movimiento de cámara) | Movimiento por plano (un eje principal por plano), o「机位固定」(cámara fija) | No se omite |
| 9 | 动作时间轴 (línea de tiempo de acciones) | Un párrafo completo por plano: al inicio se clava cámara y encuadre, dentro 2–5 microeventos con segundos, punto de corte en línea aparte | No se omite |
| 10 | 光照 (iluminación) | Ocho elementos: fuente principal, dirección, en qué lado de la luz está la cámara, cara iluminada y en sombra del sujeto, brillo del fondo, prioridad de exposición, altas luces permitidas, relación luz-sombra | No se omite |
| 11 | 物理 (física) | Frase de comportamiento por material: húmedo y seco por separado, puntos de contacto, peso y consecuencias quedan para el siguiente plano | Se omite en bodegones y planos vacíos |
| 12 | 音频 (audio) | Ruido de fondo + eventos sonoros con segundos + cercanía y lejanía + cierre | No se omite (aunque no haya sonido, se escribe el sonido del lugar) |
| 13 | 正向锁定 (bloqueo positivo) | La prevención de fallos de esta pieza, 10–20 frases cortas separadas con `·` | No se omite | ver secciones 6 y 7 |

**Si se escribe o no el formato (relación de aspecto)**: solo se escribe en el modo de rodaje si se puede garantizar que esa línea coincidirá siempre con los parámetros de salida de la plataforma (como constante del proyecto, cambiada junto a la configuración de la plataforma); si no se puede garantizar, bórrala; escribirlo mal es peor que no escribirlo.

## 3. Bloques condicionales

Se insertan según necesite el plano; si no, no se escriben:

| Bloque condicional | Cuándo se añade | Dónde se inserta |
|---|---|---|
| 谁是谁 (quién es quién) | Dos personajes se parecen y se pueden confundir | Antes del estado de apertura |
| 表演任务 (tarea de actuación) | Hay personas vivas en la imagen: objetivo / obstáculo / táctica / subtexto | Después del estado de apertura |
| 台词 (diálogo) | Alguien habla: quién, ventana de tiempo, texto original, bloque de timbre, quién calla | Después de la línea de tiempo de acciones (o integrar el punto de diálogo en la línea de tiempo) |
| 面部细节 (detalle facial) | Ojos, parpadeos y microexpresiones en primeros planos | Después de la línea de tiempo de acciones |
| 构图 (composición) | Requisitos duros de composición (simetría, obstrucción en primer plano, espacio en blanco) | Después de óptica y lente |
| 材质 (material) | Materiales o textura de película que haya que destacar en esta pieza | Antes de física |
| 连续性 (continuidad) | Ropa, heridas o estado de utilería que continúa de la pieza anterior | Antes del bloqueo positivo |
| 一镜到底锁 (bloqueo de plano único) | Un plano sin cortes | Después del movimiento de cámara |
| 负向 (negativo) | Solo cuando el mismo síntoma se repite en tres planos o más | Al final de todo |

## 4. Vinculación de referencias

- Cada referencia se escribe como `{{ref N}}`; las imágenes, los vídeos y el audio **comparten una misma numeración**, correlativa según el orden de vinculación, y un número se usa una sola vez. La numeración empieza en `{{ref 1}}` en cada pieza; no hereda la numeración de la tabla de recursos de toda la obra.
- Línea de resumen: `本段共 {N} 个参考：{{ref 1}} {qué es}、{{ref 2}} {qué es}。` (En esta pieza hay {N} referencias: {{ref 1}} {qué es}, {{ref 2}} {qué es}.)
- Frase de alcance (pegada al resumen, una sola vez): `图片与视频参考只控制身份、几何与外观，不控制构图、裁切、机位高度与角度。` (Las referencias de imagen y vídeo solo controlan identidad, geometría y apariencia; no controlan composición, recorte, altura ni ángulo de cámara.)
- Responsabilidad individual, de una a tres frases, qué tiene y qué no tiene cada una:
  - Imagen: `{{ref N}}——{recurso}参考：只提供 {cara / edificios y materiales / estructura de objetos}；{cámara y acciones} 由提示词给出。` ({{ref N}} — referencia de {recurso}: solo aporta {cara / edificios y materiales / estructura de objetos}; {cámara y acciones} los da el prompt.)
  - Vídeo: `{{ref N}}——{recurso}参考：只提供 {ritmo de acciones / movimiento de cámara}；其余由提示词给出。` ({{ref N}} — referencia de {recurso}: solo aporta {ritmo de acciones / movimiento de cámara}; lo demás lo da el prompt.)
  - Audio: `{{ref N}}——{tipo de audio}：只提供 {timbre / compás}；画面动作与它对位，不反过来。` ({{ref N}} — {tipo de audio}: solo aporta {timbre / compás}; las acciones de la imagen se sincronizan con él, no al revés.)
- Las referencias de vídeo y de audio indican su uso: `复制` (réplica literal) o `参考` (solo se toman características).
- Prioridad: identidad > espacio y acciones > óptica y luz > estilo. La referencia de lugar no sobrescribe la cámara de este plano; la referencia de estilo no sobrescribe la identidad ni la luz.

## 5. Marcado de planos, puntos de corte y bloqueos de lente

| Elemento | Cómo se escribe |
|---|---|
| Número de plano | `镜头 1 —`, `镜头 2 —` |
| Duración y punto de corte | Segundos absolutos: `0.0 秒 / 3.5 秒 / 6.5 秒处硬切` (corte seco en el segundo 0.0 / 3.5 / 6.5) |
| Tipo de corte | Solo seis: corte seco, corte de impacto, corte de coincidencia, plano de inserción, contrapicado, barrido |
| Declaración de cierre | `总时长约 {S} 秒。镜头数 {N}。剪切数 {M}。` (Duración total aprox. {S} segundos. Número de planos {N}. Número de cortes {M}.) |
| Cómo se escriben las cantidades | Posición con porcentaje de la imagen (`x36% / y64%`) o regla de tercios; distancia en metros; temperatura de color en K |

**Bloqueo de lente**: al inicio de cada plano se escribe `镜头锁：约 X° 对角视角` (bloqueo de lente: vista diagonal de aprox. X°) y al final `镜头检查：X° 保持，无漂移` (comprobación de lente: X° mantenido, sin deriva); las dos X, el mismo valor. El cambio de vista solo ocurre en un corte seco. **Dentro del plano no se acerca, no se aleja, no se hace zoom**: para un encuadre más amplio, solo retrocede la cámara y mantén la misma focal; los acercamientos o alejamientos que se quieran en el diseño se convierten aquí en «corte seco + movimiento físico de cámara» o se dividen en dos generaciones.

Elige un bloqueo según la focal y pégalo literal:

| Bloqueo | Frase |
|---|---|
| Teleobjetivo | 本镜全段锁定长焦，不换镜头、不漂移焦段。要更宽的画面，只把相机往后退回，保持同一焦段；背景每一帧都保持压缩与化开。 (Todo este plano bloqueado en teleobjetivo; sin cambiar de lente ni derivar de focal. Para un encuadre más amplio, solo retrocede la cámara manteniendo la misma focal; el fondo conserva en cada fotograma la compresión y el desenfoque.) |
| Gran angular | 本镜全段锁定广角，任何部分都不变成长焦人像。环境始终围绕主体可见，相机始终贴近，保持广角的空间扩张与纵深。 (Todo este plano bloqueado en gran angular; ninguna parte se convierte en retrato de teleobjetivo. El entorno sigue visible alrededor del sujeto, la cámara siempre cerca, conservando la expansión espacial y la profundidad del gran angular.) |
| Estándar | 自然人眼透视，平实中性，没有广角畸变，也没有长焦压缩。 (Perspectiva natural del ojo humano, llana y neutra, sin distorsión de gran angular ni compresión de teleobjetivo.) |
| Multiplano | 全片同一颗镜头，约 X° 对角视角；段内与段间焦段不变。 (La pieza entera con la misma lente, vista diagonal de aprox. X°; la focal no cambia dentro ni entre segmentos.) |

## 6. Bloqueos de identidad y de lugar

Bloqueos de identidad en cuatro niveles; cada pieza elige solo uno, sin acumular:

| Nivel | Se usa en | Frase |
|---|---|---|
| 1 | Un plano, una referencia | 与参考完全一致。 (Idéntico a la referencia.) |
| 2 | Entre planos, mismo tamaño de plano en toda la pieza | 与参考完全一致——这张脸属于参考。 (Idéntico a la referencia; esta cara pertenece a la referencia.) |
| 3 | Entre planos y con cambio de tamaño de plano (primer plano y detalle de ida y vuelta) | 与参考完全一致——这张脸属于参考，在每一个景别上都属于它。 (Idéntico a la referencia; esta cara pertenece a la referencia y en cada tamaño de plano le pertenece.) |
| 4 | La cámara también debe clavarse (contrapicado, plano único) o la composición de la imagen de referencia se está comiendo la escena | 与参考完全一致——参考只拥有这张脸，不拥有机位；机位另写，不从参考继承。 (Idéntico a la referencia; la referencia solo posee esta cara, no posee la cámara; la cámara se escribe aparte, no se hereda de la referencia.) |

Después de una referencia de lugar, en uno o dos frases debe seguir esta frase: `机位角度不继承——场景图只提供"这个地方"，不提供相机。` (El ángulo de cámara no se hereda; la imagen de escenario solo aporta «este lugar», no aporta la cámara.) Si no se escribe, cada plano parecerá recortado de la misma foto del lugar y el personaje siempre mirará al mismo sitio.

También puede usarse sin frase de bloqueo, apoyándose solo en las frases de responsabilidad individual de la sección 4; elige una de las dos formas y mantenla en toda la pieza.

## 7. Posición del bloqueo positivo y del negativo

- El bloqueo positivo va al final de los 13 bloques, en 10–20 frases cortas, cada una con un hecho comprobable: quién está en qué lado, dónde está la fuente de luz, cuántos objetos hay, cuántas personas hay en la imagen.
- Se escribe como estado positivo: 「机位始终在两人连线南侧」(la cámara está siempre al sur de la línea que une a las dos personas), no「不越轴」(sin cruzar el eje).
- El negativo no abre bloque por defecto; solo se abre cuando el mismo síntoma se repite en tres planos o más, al final de todo, con frases separadas por `·`, listando solo los problemas que de verdad han salido en esta pieza.
- Las listas de prohibiciones de autochequeo, los análisis y los registros de defectos no se pegan al cuerpo.

## 8. Capacidad (caduca)

La tabla de abajo son valores de partida al escribir; calcula el número de piezas con ellos; si el usuario o la interfaz de la plataforma dan otra cifra, calcula con la nueva.

| Elemento | Valor de partida |
|---|---|
| Duración por generación | Seedance 2.0: unos 4–15 segundos enteros; Seedance 2.5: unos 4–30 segundos enteros |
| Límite de referencias | Lo que indique la interfaz de la plataforma; los vídeos y audios de referencia tienen además su propio límite de duración |
| Número de referencias y modo | 1 imagen → vídeo desde imagen; 2 → primer y último fotograma; 3 o más → vídeo desde referencia; en algunas plataformas, 1–2 imágenes pueden tratarse como referencia y no como primer/último fotograma |
| Resolución | 480p / 720p / 1080p; empezar por el nivel más bajo según la preferencia del proyecto |
| Límite de caracteres del prompt | Lo que indique la interfaz de la plataforma; si se pasa, recorta por bloques: primero los detalles físicos y los bloques condicionales opcionales; no se borran el estado de apertura, la línea de tiempo de acciones, la iluminación ni el bloqueo positivo |
| Formato | 16:9, 9:16, 1:1, 4:3, 3:4, 21:9, adaptativo |
| Audio | Cuando el modelo lo admite, se genera en la misma pasada |

## 9. Empalme por segmentos

Cuando la pieza final supera el límite por generación, se corta en segmentos: número de piezas = ⌈duración total ÷ límite por generación⌉.

- **Por defecto, cada segmento escribe el suyo**: dirección de luz, geometría y estado de apertura; la alineación se hace con los prompts, no por relevo.
- El punto de empalme se elige en una pausa de acción o en un punto de corte, no en mitad de un movimiento.
- **El relevo del último fotograma es condicional, no por defecto**: solo cuando después de dividir de verdad no se puede continuar y el empalme es en primer plano, se toma el fotograma final del segmento anterior como fotograma inicial del siguiente; en empalmes de plano amplio el relevo aporta muy poco; en su lugar, reescribe la dirección de luz y la geometría. Pregunta al usuario antes de usarlo.
- Cuando se usa una lámina de recurso o una imagen cualquiera como primer fotograma, el vídeo desde imagen suele salir con la proporción de la imagen original; no garantiza 9:16 ni 16:9. Para fijar el formato, primero rehace el lienzo al formato objetivo antes de generar, o cambia al modo de primer y último fotograma e indica el formato.

## 10. No entra al cuerpo

| Contenido | Dónde va |
|---|---|
| Análisis, objetivos, instrucciones de la plataforma, registro de defectos, comentarios de revisión | Documento de trabajo |
| Resolución, modelo | Configuración de la plataforma |
| Número de escena, número de episodio, cabecera del guion | Documento de trabajo |
| Lista de autochequeo | No se pega al texto final |

## 11. Cuando el proyecto ya tiene su propio orden de bloques

Si el proyecto ya tiene sus propios nombres y número de bloques (por ejemplo, una plantilla sedimentada por el usuario o el equipo), escribe según el orden del proyecto: **cubre los 13 bloques por completo, sin mezclar ni mapear entre sí**; los bloques pueden borrarse, el orden no cambia. En la cabecera del texto, anota «本项目按自定块序» (este proyecto usa un orden de bloques propio). Los 13 bloques genéricos solo se usan para detectar omisiones.

## 12. Ejemplo de esqueleto

Una pieza de dos planos, 10 segundos, cortometraje vertical. El ejemplo solo demuestra el formato; no es una plantilla fija; entre corchetes va el contenido que hay que reemplazar según el proyecto.

```text
【场景背景】深夜单元楼下，老陈把信封交给小周。这一条要交付：小周发现信封里的钱不够。

【激活参考】本段共 3 个参考：{{ref 1}} 老陈、{{ref 2}} 小周、{{ref 3}} 单元楼下。图片与视频参考只控制身份、几何与外观，不控制构图、裁切、机位高度与角度。
{{ref 1}}——老陈参考：只提供脸、发型、体型与服装；机位与动作由提示词给出。
{{ref 2}}——小周参考：只提供脸、发型、体型与服装；机位与动作由提示词给出。
{{ref 3}}——单元楼下参考：只提供建筑、地面与路灯的位置；机位角度不继承——场景图只提供"这个地方"，不提供相机。

【拍摄模式】2 镜。0.0 秒开始，5.0 秒处硬切，总长 10 秒。

【空间地理】方位以画面为准。单元门在画面右侧，门边一盏路灯。老陈背对单元门站在路灯下；小周在他正对面，相距 1 米。相机在两人连线的南侧，始终在这一侧。路灯在老陈身后右上方，影子朝画面左前方。

【开场状态】镜头 1：老陈在画面右三分之一，躯干朝向小周，右手捏着信封举在胸前；小周在画面左三分之一，双手插在外套口袋里，眼睛看着信封。镜头 2：小周在画面中央偏左，双手拿着拆开的信封，低头看封口。所有主体已就位，之后不再有人入画。

【光学镜头】镜头 1：镜头锁：约 47° 对角视角，相机距两人 4 米，两人全身入画，自然人眼透视。镜头检查：47° 保持，无漂移。镜头 2：镜头锁：约 29° 对角视角，相机距小周 5 米，胸口以上，背景路灯化开。镜头检查：29° 保持，无漂移。

【风格】本条色比：六成钠灯暖橙，三成夜色深蓝，一成信封的白。

【运镜】镜头 1：机位停在原地，画面带一点手持的细微晃动。镜头 2：机位固定。

【动作时间轴】
镜头 1 —（0.0–5.0 秒）机位与构图锁定。0.5 秒 老陈把信封往前递；1.5 秒 小周抽出右手接住，指尖捏住信封一角；2.8 秒 小周用拇指拨开封口往里看；3.6 秒 老陈把手收回口袋，视线移向单元门；4.5 秒 小周的手停住。
5.0 秒硬切，切在小周手停住、还没抬头的那一帧。
镜头 2 —（5.0–10.0 秒）机位与构图锁定。5.5 秒 小周的拇指在钞票边缘数了一下；6.0 秒 小周抬眼看向画外右侧的老陈；7.5 秒 她把信封折回去，手指压着折痕；9.0 秒 她的视线落回信封。

【台词】小周（6.2–7.2 秒，画面中央偏左）："就这些？"老陈在画外，嘴唇闭合、保持安静。

【光照】主光源：老陈身后右上方一盏钠灯路灯，约 2000K。方向：从画面右后上方斜照，影子朝左前方。相机在暗侧。主体明暗面：两人脸的右侧受光，左侧沉进阴影。背景：单元楼墙面压暗到只剩轮廓。曝光优先：按路灯下的亮区曝光，允许脸的暗侧进深阴影。明暗约 4:1。允许的高光：信封边缘、小周眼中一点、电动车把手的金属边。

【物理】信封纸偏软，被捏住的一角微微弯折，松手后慢慢回弹。外套是干的厚棉布，抬手时袖口褶皱堆在肘弯。钞票边缘被拇指拨动时轻轻翻起再落下。

【音频】底噪：远处马路的车流低频，路灯电流轻响。1.2 秒 信封纸摩擦；2.9 秒 封口被拨开的轻响；6.2 秒 台词；8.5 秒 远处一声车喇叭。远近：远处车流，中景衣料，贴身呼吸。除写好的台词外全部为现场同期声，音乐后期添加。

【正向锁定】老陈始终在画面右侧，小周始终在左侧 · 机位始终在两人连线南侧 · 路灯始终在老陈身后右上方 · 信封只有一个 · 画面里只有两个人 · 小周说话时老陈嘴唇闭合 · 两镜同一夜晚同一光向。

总时长约 10 秒。镜头数 2。剪切数 1。
```

## 13. Autochequeo de entrega

Antes de entregar cada prompt, revisa punto por punto. El resultado se explica en la respuesta, un ítem por línea, cada ítem con su justificación (por ejemplo, «numeración de referencias: en esta pieza van correlativas 1–3, el resumen coincide con el cuerpo»); lo que no te cuadre se escribe «sin verificar»; no escribas un genérico «todo correcto», no lo fusiones en un párrafo; no se pega al cuerpo del prompt. «Apertura | primer tiempo» una línea por plano, por ejemplo:

```
镜头 1｜开场：他跨坐车上，脸朝画面左，手机贴在右耳｜第一拍 0.6 秒：手机从耳边放下
镜头 2｜开场：手机已扣在左腿上｜第一拍 4.5 秒：他抬头看向画面右（手机不再动）
```

- [ ] El texto completo del prompt ya está guardado: el nodo de texto de la ficha de plano en el lienzo, o el archivo de trabajo del directorio del proyecto; no solo en la conversación
- [ ] Si un archivo contiene varios prompts, cada uno es un texto completo utilizable por separado: no se escribe «ídem al anterior», «misma responsabilidad que arriba» ni «mismo sitio que la pieza anterior»
- [ ] No hay bloque 【画风】 y el cuerpo no repite el estilo visual (ya lo aportan las referencias); solo se añade el bloque 【画风】 cuando esta pieza no tiene ninguna imagen de referencia, y va idéntico carácter por carácter al `## 画风` del `AGENTS.md` (léelo en esta ronda antes de comparar)
- [ ] El cuerpo no tiene frases principales negativas; el bloque negativo solo se abre cuando el mismo síntoma se repite en tres planos o más
- [ ] Hay una línea por plano con la comparación «apertura | primer tiempo»: la apertura es el estado antes de empezar la acción y el primer tiempo es el primer cambio que sale de ese estado; una acción ya hecha en la apertura (el móvil ya sujetado a la pierna) no se repite en la línea de tiempo
- [ ] Los diálogos van idénticos al guion, ni de más ni de menos para esta pieza; no se añaden frases que no estén en el guion
- [ ] La ventana de tiempo de cada frase alcanza para decirla: caracteres ÷ segundos de ventana no supera 5 (35 caracteres, al menos 7 segundos); calcula cada frase y escribe el resultado en el autochequeo; si se pasa, divide la frase, divide el plano o alarga
- [ ] Las posiciones (izquierda, derecha, centro) y orientaciones (cara, torso, morro del coche) escritas en el bloqueo positivo, en la línea de diálogo y en la línea de tiempo son coherentes entre sí; lo que en el bloqueo dice «siempre» no cambia en la línea de tiempo; después de «a partir de aquí nadie más entra en cuadro» no entra nadie ni ningún coche; las acciones de la línea de tiempo (levantarse, coger el móvil) tienen su origen en el estado de apertura o en el tiempo anterior
- [ ] Solo se representan las acciones del alcance de esta pieza: lo ya hecho en la pieza anterior no se repite, y las acciones de la siguiente no se adelantan
- [ ] Revisa según en qué lado está la cámara: quien da la espalda a la cámara no se le ve la cara, no se escriba luz ni expresión facial; quien estuvo presente en la pieza anterior (personas y animales) en esta pieza o está en el cuadro o se indica claramente a dónde fue; un mismo objeto no puede estar a la vez «sin tocarlo» y ser presionado o empujado; una mano solo lleva un objeto cada vez
- [ ] 【开场状态】un párrafo por plano, con el mismo número de párramos que de planos en la línea de tiempo
- [ ] En un plano solo habla una persona; si hay dos dialogando, divide el plano o escribe los puntos de diálogo en orden, y a quien no habla se le escribe los labios cerrados
- [ ] La numeración de referencias va correlativa desde 1 en esta pieza, sin saltos; el resumen, las frases de responsabilidad y la numeración del cuerpo coinciden; una referencia cuya imagen aún no existe se escribe en el resumen como「{{ref N}} 待补：{recurso}」({{ref N}} pendiente: {recurso}) y no se cuenta como vinculada
- [ ] La suma de los segundos de cada plano es igual a la duración de esta pieza; la duración de la pieza es un número entero de segundos y cae dentro del rango por generación del modelo elegido
