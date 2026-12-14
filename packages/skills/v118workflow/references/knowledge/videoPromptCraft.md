# Modos de video, plantillas de modelo y conocimiento de sonido

Para la preparación y validación de video. Primero lee el storyboard confirmado, las unidades de producción y las referencias reales; después lee solo la plantilla aplicable de esta vez; del estilo usa las entradas confirmadas de [Estilos visuales](visualStyles.md); para planos, tiempos y continuidad, [Conocimiento de planos](shotCraft.md). Este archivo absorbe los cuatro prompts de modelo de v1.1.8; no introduce el enrutado de Seedance ni el modelo por defecto de otros workflows.

## Primero elige el modo de entrada real

| Capacidad y ruta confirmadas | Plantilla antigua aplicable | Unidad de producción |
|---|---|---|
| Seedance 2.0, entrada de texto multiparámetro realmente disponible | El chino de tres segmentos de abajo | Un fragmento confirmado con todas sus sub-tomas originales |
| Wan 2.6, admite de verdad primer fotograma de imagen única | El narrativo en inglés de fotograma único de abajo | Una toma confirmada y una imagen de primer fotograma |
| Primer fotograma/primero-y-último confirmado, con plano continuo | Visual/Motion/Camera/Audio/Narrative de abajo | Una unidad de acción continua confirmada; en la ruta de primer fotograma de este flujo, por defecto una unidad por toma |
| Otro modo multiparámetro realmente disponible | References/Instruction de abajo | Un fragmento confirmado; la imagen de storyboard real es opcional |

Esta tabla es de selección de plantilla de contenido; no es una lista blanca de compatibilidad de modelos. Primero consulta tipos/cantidad de medios que admite el modelo, modo, duración, resolución, sonido y la configuración actual del nodo. Sin modelo especificado, confirma primero; no elijas Seedance porque aparezca "drama corto";2.5 u otras versiones no pueden hacerse pasar por validadas con la plantilla de v1.1.8.

La prioridad real de la ruta antigua `generateVideoPrompt` era: prompt de modelo personalizado ligado y legible en la base de datos → el nombre contiene wan y 2.6 → el nombre coincide con Seedance 2.0/2-0 → modo relacionado con primero-y-último → modo multiparámetro en forma de arreglo de strings → configuración de prompt general de respaldo. La rama Wan anotaba "primero-y-último" en el comentario, pero el archivo y el cuerpo cargados eran primer fotograma de imagen única; no exijas último fotograma por el comentario. Estos son hechos de la ruta antigua; el actual no accede a la base de datos vieja ni compone strings de modo antiguos; la plantilla elegida explícitamente por el usuario y el schema actual mandan.

La plantilla común antigua asumía12 campos de `videoDesc`, marcas de imagen de storyboard, etc.; la ruta real solo inyectaba `videoDesc` y `duration`. En la migración, lee directamente el storyboard completo guardado en este episodio, las salidas del nodo y el registro de adopción; no asumas que un campo existe porque la plantilla vieja lo mencionaba.

## Restricciones de contenido compartidas por todas las plantillas

1. Primero lista origen de la unidad, orden de números de toma original, diálogo completo, sonido, estados inicial/final de la acción, referencias reales y duración total; sin reagrupar ni fusionar tomas confirmadas.
2. Un prompt sirve solo a la unidad de producción actual. Las instrucciones de apertura o cuerpo deben coincidir con las entradas reales; las imágenes de activo se ocupan de identidad/apariencia y las de storyboard de la composición de esa toma; no digas que las tres vistas del personaje son el fotograma inicial.
3. Imagen, video y audio deben ser entradas reales de medio; no strings de URL, nombres de archivo ni números ficticios. El mapeo entre la secuencia unificada de entradas y las peticiones por tipo del proveedor se coteja con [Ejecución en lienzo](../canvasOperations.md); sin poder probar el mapeo, detente en pendiente de confirmación; no cambies números por tu cuenta.
4. Cuando la plantilla trae `{{ref N}}` es solo un marcador de referencia de ejecución del anfitrión; el número se rellena tras la relectura. El viejo @图N / @图片N no se copia directamente; en especial, no sigas la plantilla vieja llamando "imagen" al audio.
5. Hablante y pertenencia del sonido claros. El diálogo normal tiene su labio correspondiente; OS/VO no hace que el personaje en cuadro abra la boca; el plano de reacción del oyente tampoco traslada al hablante. Todos los diálogos conservan idioma y palabras originales.
6. La acción escribe proceso visible, velocidad y estado final; la emoción se refleja en postura/línea de mirada/respiración; sin añadir diálogos, motivaciones, lugares, personajes o eventos decorativos.
7. Hereda la iluminación de escena adoptada y el estilo visual; sin crear atardecer, tono frío, vestuario o dirección del viento por ejemplos en inglés antiguos. El segmento de luz-sombra de la plantilla vieja solo se conserva si la entrada confirmada trae esa información.
8. Por defecto, solo sonidos reales de entorno y de acción; sin música propia. El texto en cuadro y el subtítulo fuera de cuadro se separan; no borres por un "sin texto" por defecto cartas, carteles, información de pantalla del guion o el requisito explícito de subtítulos del usuario.
9. La duración debe estar explícita en la configuración del lienzo y en la capacidad del diálogo; aunque la plantilla elegida no escriba segundos en el cuerpo del prompt, no la dejes inferir a voluntad. El techo de la unidad es el menor entre los15 s de este flujo y la capacidad real del modelo; con incompatibilidad, vuelve al storyboard a confirmar.

## Texto multiparámetro en chino de Seedance 2.0

Reutiliza el "tres segmentos" de la plantilla antigua: primero definir sujeto/escena/utilería, después escribir todas las tomas según el número de toma original, al final una restricción corta de estilo y estabilidad. Solo aplica cuando en esta vez se confirmó adoptar ese modelo y ese modo de entrada; no fuerces a otros modelos a esta sintaxis.

### Método de relleno

- En el primer segmento, vincula cada referencia real con dos o tres rasgos estables verificados; en personaje `<主体1>`, en escenario `<场景1>`, en utilería `<道具1>`; las tres clases de etiquetas se numeran por separado. Las etiquetas son referencias internas del prompt; no son IDs de nodo.
- Si la escena ya tiene nota de continuidad confirmada, se coloca tal cual después de la definición como estado inicial de la primera toma. El primer fragmento de escena nueva no fuerza continuidad; cuando la salida del tramo anterior aún no está adoptada, solo se registra estado de planificación.
- Una toma corresponde a una entrada del storyboard original; sin saltar ni reordenar. Cada toma se organiza por "encuadre y movimiento principal → acción/expresión → posición y orientación → diálogo/efectos".
- Una toma usa un movimiento principal; el cuerpo usa el número de toma original; sin línea de tiempo en segundos absolutos. La plantilla antigua consideraba inestable la expresión en segundos exactos y usaba esta forma; la duración real sigue configurada en el nodo y en la nota de unidad.
- Los diálogos van entre llaves `{}`, los efectos entre ángulos `<>`; sin meter IDs de activos internos, llamadas a herramientas ni notas de revisión en el prompt de ejecución.

~~~text
将 {{ref 1}} 中的[已核实的稳定身份特征]定义为 <主体1>（角色A）；
将 {{ref 2}} 中的[已确认空间锚点]定义为 <场景1>（场景名）；
将 {{ref 3}} 中的[已确认结构特征]定义为 <道具1>（道具名）。

[有则逐字保留：承接上镜的确认说明]

镜头1：[景别 + 一个主要运镜]。<主体1> 在 <场景1> 的[位置]面朝[方向]，
[确认动作及表情的可见演进]，与 <道具1> [真实互动]。
<主体1> 说 {原台词}，音色：[已确认声音特征或真实音频引用]。<[具体声源]>。
镜头2：[原分镜的下一镜，沿用身份、道具归属与前镜结束状态]。
[无台词镜只写无台词及实际音效；OS/VO使用对应标注并保持人物不对口型]

[当前已确认风格的必要短标签]；主体身份与脸部稳定，动作连贯，
保持明确的角色差异和空间关系，无无依据分身、水印或画外覆盖文字。
~~~

El timbre solo se organiza si hay voz. Con muestra de audio confirmada y si el modelo admite esa entrada, se vincula el audio real de ese personaje; sin muestra, no se fuerza al usuario. Se puede proponer un plan de voz conciso por "sensación de edad, tono, cualidad clara/rasposa, grosor, pronunciación, respiración, velocidad, características emocionales"; sin confirmación, no tomes por hecho los timbres por defecto de la tabla antigua por sexo/rol de villano. No hay que llenar los nueve dimensiones; tampoco prometer control de timbre a un modelo sin capacidad de voz.

~~~text
普通对白：<主体1> 说 {原台词}，音色：[确认描述]；只有该说话者口型对应。
内心独白：<主体1> 内心OS {原台词}，音色：[确认描述]；嘴部不随声音开合。
画外音：画外音VO {原台词}，[明确声音来源]；在画人物不跟随旁白对口型。
无台词：无台词，<[需要的环境声或动作声]>。
~~~

El paquete de restricciones solo añade los ítems que esta unidad necesita. En escenas normales con varios sujetos se puede explicitar número y rasgos de reconocimiento para evitar clones; si la trama tiene de verdad gemelos, no apliques la vieja "prohibir personajes de mismo aspecto" y borres al personaje. No cubras el seguimiento confirmado por el usuario con "cámara fija" solo porque un ejemplo multi-persona de la plantilla vieja lo diga.

## Primer fotograma de imagen única de Wan 2.6

La entrada es una imagen de primer fotograma adoptada y una toma confirmada. Se usa un párrafo narrativo en inglés: tono de estilo → acción del sujeto y entorno → cierre de cámara. No hay último fotograma; sin usar números de referencia; el primer fotograma aún pasa por una entrada real de imagen.

En la persona se escriben solo unos pocos rasgos de identificación verificados por el primer fotograma; el foco está en cómo se mueve después. La emoción se sugiere con la acción; por ejemplo, "la mirada cae, los hombros se hunden despacio" debe ser actuación confirmada; no la añadas de la nada con la plantilla. Sin apilar 4K, cinematic, high quality; sin cambiar por traducción al inglés el idioma de los diálogos.

~~~text
[A concise sentence expressing the approved visual style.]
[Character name and a few verified identity features] begins in [the exact adopted first-frame state],
then [the confirmed action, pace and emotional progression], ending in [the confirmed end state].
[The verified setting, relevant object and spatial relationship; no invented scenery.]
[Only an already approved and consistent lighting constraint, if necessary.]
"[原语言完整台词]" — [Speaker] (dialogue / inner monologue, OS / voiceover, VO).
[Specific environmental and action sounds, or No dialogue where applicable.]
Captured in [starting shot size and angle], [the confirmed camera movement and endpoint],
as one continuous shot.
~~~

Sin diálogo se borra la línea y se escribe `No dialogue`; con OS/VO se explicita `silent lips` del personaje. La plantilla no escribe segundos en el cuerpo; el `duration` del nodo sigue usando el valor confirmado. La ruta antigua que acertaba solo por nombre no prueba que el nodo Wan de hoy admita el mismo audio o duración; ante conflicto de capacidad, ajusta primero el plan y confirma.

## General de primer fotograma/primero-y-último en cinco segmentos

Para planos continuos ya confirmados por el usuario: el primer fotograma da el estado inicial; el último solo si el modo actual lo admite y hace falta de verdad. En texto puro se describe al sujeto; sin numerar referencias a fotogramas en el cuerpo; la posición de primero/último la fija el modo/entrada real.

~~~text
[Visual]
[Character A]: [verified identity anchors], [starting position and posture], [speaking/silent].
[Character B, if present]: [verified identity anchors], [position], [speaking/silent].
[Confirmed setting, relevant prop and approved style.]

[Motion]
0s-[t1]s: [The first confirmed action and state change].
[t1]s-[total]s: [The subsequent confirmed action ending in the adopted end-frame state if supplied].

[Camera]
[Starting size and angle], [one continuous camera path and final framing],
single continuous take, no cuts.

[Audio]
[Actual planned interval]: "[原语言完整台词]" — [speaker] (dialogue, lip-sync active).
[OS/VO, if present, with silent lips; other characters remain silent].
[Specific environmental and action sounds].

[Narrative]
[The existing dramatic beat and its relation to this confirmed unit; no added event].
~~~

La línea de tiempo solo se usa en esta plantilla y cuando el modo real encaja; cada segmento al menos1 s y cubre de forma continua la duración total confirmada; los segundos se reparten según capacidad de diálogo y acción; sin cortar en bloques iguales ni inventar garantías de control exacto. El estado de habla puede cambiar por intervalo; con diálogos de personajes distintos, explicita quién está `speaking` y cuándo; el resto `silent`; sin marcar al personaje como `silent` permanente.

Primero y último no deben mostrar desplazamientos/deformaciones imposibles en la duración dada; tampoco con "sin cortes" pegar de golpe dos escenas distintas en un solo espacio. La plantilla antigua traía varios storyboard pero su cuerpo pedía un plano continuo; si la unidad confirmada actual tiene cortes reales, vuelve a confirmar modo/storyboard; sin borrar tomas por tu cuenta para encajar.

## Multiparámetro general References/Instruction

Aplica a otros modos multiparámetro realmente disponibles. Conserva "lista de usos de referencia + instrucción de ejecución en inglés"; la identidad de imagen la asumen las referencias reales; los diálogos conservan el original; la duración se explicita en la configuración del nodo.

~~~text
[References]
{{ref 1}}: [Character A identity reference].
{{ref 2}}: [Confirmed scene reference].
[Only list other real inputs; describe their actual type and purpose.]

[Instruction]
[Approved visual style in a short phrase].
Shot [original number]: [Shot size and camera move].
The character from {{ref 1}} [confirmed action and expression],
[explicit screen position, facing direction and interaction],
in the environment of {{ref 2}}.
"[原语言完整台词]" — [speaker] (dialogue / inner monologue, OS / voiceover, VO).
[Specific physical sounds; other characters' lip-sync state when needed].
Shot [next original number]: [Next confirmed shot with matching continuity].
[Retain the confirmed ending state and exclude only unrequested overlays or duplicates].
~~~

Si de verdad se conectó la imagen de storyboard adoptada de esa toma, puede añadirse `Use {{ref N}} as the composition reference for shot K`; sin imagen de storyboard, no se escribe esa frase ni se asigna número ficticio; la referencia de activo sigue vigente. Si la unidad no tiene ninguna entrada de medio y el modelo lo permite, usa la ruta de texto puro confirmada y nombres de sujetos legibles; sin fingir que existen referencias multiparámetro.

El archivo general antiguo decía "un solo storyboard sin saltos entre tomas" pero usaba ejemplos entre storyboards, y con imagen de storyboard prohibía toda referencia; la migración conserva su estilo de separar referencias y cuerpo, guiándose por la unidad confirmada y las entradas reales de este episodio. Los planos múltiples solo se usan si el modelo/modo actual y la agrupación confirmada lo permiten; de esta plantilla no se deduce que todos los modelos multiparámetro admitan cambios de toma.

## Vocabulario de acción, sonido y planos

Los términos de plano deben expresar la imagen con precisión; sin aplicar a ciegas el mapeo antiguo. Gran lejano: `extreme wide shot`; lejano: `wide shot`; plano general: `full shot`; medio: `medium shot`; primer plano corto: `medium close-up`; primer plano: `close-up`; gran primer plano: `extreme close-up`. El primer plano corto no se traduce siempre por primer plano facial; con ambigüedad en la parte compuesta, aclara el recorte.

Fijo: `static camera`; acercamiento: `push in/dolly in`; alejamiento: `pull back/dolly out`; seguimiento: `tracking shot`; panorámica: explicita `pan left/right` o `tilt`; ascenso/descenso: `crane up/down`; orbital: `orbit around` con dirección. Verbos espaciales como `holding`, `standing beside`, `following behind`, `sitting in` deben coincidir con la imagen y la pertenencia de utilería. `handheld`, `slow motion`, `Dutch angle` solo si el storyboard confirmado lo necesita.

En las plantillas en inglés, las frases descriptivas pueden ir en inglés; el texto de los diálogos no se traduce. El tiempo de diálogo puede cruzar planos de reacción del oyente; el sonido sigue siendo del hablante; en OS/VO, la información sonora y la relación de labios sin hablar se explicitan a la vez. La verbalización de información puramente textual, el encendido línea a línea o los tonos de aviso son planes de presentación que requieren confirmación; no se añaden por defecto por la plantilla antigua.

## Registro de este episodio, verificación previa y validación

En las notas de producción/registro de fase existentes de este episodio, guarda:

- Plantilla adoptada y motivo, modelo/modo actual real, alcance de fragmento o toma, duración y especificación objetivo.
- Correspondencia entre todos los números de toma original y los párrafos del prompt, diálogo completo y hablante/OS/VO, fuente de sonido y requisitos de labios.
- Tipo, orden y uso reales de las referencias, versión del activo origen y nodo actual; en primero/último, indica su función inicial/final; los ítems no listados no se borren y se renumeren.
- Estado inicial de la primera toma, resultado adoptado o base de planificación del fragmento anterior, estado final y forma de enlace con el siguiente.
- Prompt de ejecución completo y alcance de confirmación del usuario; el cuerpo de la plantilla no mezcla reportes de revisión; las observaciones de revisión van en una nota legible.

Tras escribir, releé con las funciones de nodo el `prompt`, la configuración, las conexiones y la línea base de salidas; confirma que lo aprobado por el usuario es este plan real. El estado de generación obedece [Ejecución en lienzo](../canvasOperations.md); `generando`, `idle` tras recargar o salidas viejas no prueban el éxito de esta vez.

En la validación, revisa del medio real la identidad, acción/contacto de utilería, izquierda/derecha y mirada de los personajes, orden de planos, integridad del diálogo, fuente de sonido y labios, si el final queda cortado y el estado real de cruce entre fragmentos previos y posteriores. Escribe ítem por ítem la evidencia vista y la ubicación del problema. Sin capacidad actual de reproducir/entender video ni leer pista de audio, el usuario previsualiza y reporta; se registra "pendiente de verificación del usuario"; ruta de archivo y estado de éxito no hacen de ya visto/escuchado. Antes de la adopción del usuario, el video exitoso sigue siendo candidato.

Según v1.1.8 (cd3e7c4), `data/modelPrompt/video/seedance2Multi-parameterMode.md`, `wan2.6Single-imageFirstFrameMode.md`, `universalFirstAndLastFrameMode.md`, `universalMulti-parameterMode.md` y `src/routes/production/workbench/generateVideoPrompt.ts`. La sintaxis y los efectos que describen las plantillas antiguas no son una promesa medida del modelo actual.
