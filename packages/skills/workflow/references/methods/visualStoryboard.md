# Storyboard visual y previsualización — definición canónica (CREATIVE-1d)

> Única definición canónica del storyboard visual en ToonFlow. `workflow`, `canvas`, `script-master`, `shot-director`, `motion-designer`, `explicadores` y los métodos `shotDirection.md`, `shotDesign.md`, `remotionProduction.md`, `renderStudioRevision.md` y `videoProduction.md` apuntan aquí; ninguno redefine el término.

## 1. Qué es y qué no es

El **storyboard visual** es el entregable ordinario de **planificación** que presenta, antes de la realización definitiva del alcance, representaciones visuales revisables de las decisiones de imagen. Permite juzgar encuadre, composición, sujeto, acción, escala, dirección artística, iluminación, profundidad, continuidad espacial, tipografía, información narrativa y transiciones **antes** de que exista un clip definitivo que juzgar.

No se confunde con ninguno de estos entregables vecinos:

| Entregable | Qué es | Cuándo aparece |
|---|---|---|
| Guion literario | La historia en texto | Antes de dirigir |
| Guion audiovisual | Partitura escena a escena (imagen descrita + sonido + intención) | Antes de dirigir |
| Shot list / storyboard textual | Tabla de planos: propósito, acción, encuadre, movimiento, motor, criterio | S4, antes de previsualizar |
| Concept art / style frames | Dirección artística: paleta, luz, textura, lenguaje visual | S2–S4, alimenta la previsualización |
| **Storyboard visual** | **Viñetas o fotogramas clave que muestran la intención de cada escena/secuencia** | **Después de la shot list, antes de la realización definitiva del alcance** |
| Keyframes | Fotogramas inicial/final que un modelo concreto consume como entrada | Solo si el modo del modelo los admite |
| Animática | Storyboard visual ordenado en el tiempo (con o sin audio provisional) | Cuando el ritmo/transiciones necesitan verse en secuencia |
| Composición técnica | Implementación programática (p. ej. composición Remotion) | Realización |
| Fotogramas de revisión | Stills extraídos de una composición/clip **ya implementado** | Después de implementar; sirven para revisar, no sustituyen la previsualización previa |
| Clip definitivo | El fragmento adoptado para la pieza | Realización + adopción |

**Un storyboard textual no equivale a un storyboard visual.** Una tabla de planos impecable no ha presentado ninguna decisión visual al propietario. E inversamente: un still de revisión de una composición terminada no convierte retroactivamente esa composición en «previsualizada»; es evidencia de revisión posterior y se compara contra la intención, no la sustituye.

## 2. Cantidad proporcional

- El número de imágenes es proporcional al contenido y a lo que hay que decidir: una secuencia continua puede necesitar varias viñetas que muestren su evolución (inicio, cambio clave, cierre); una escena sencilla puede resolverse con una sola imagen de intención.
- **No se impone una imagen generada por plano.** Si una alternativa visual adecuada ya existe (referencia aprobada, material real, captura TrumanMap, esquema), se reutiliza en vez de generar.
- No se generan imágenes que después se ignoran sin justificación: cada viñeta del storyboard visual debe emplearse después como referencia de realización (entrada real del destino, activo del proyecto, o comparación declarada intención↔implementado) o retirarse declarando el motivo.

## 3. Técnicas por ruta (R1–R5)

- **R1 Remotion**: style frames, concept art, esquemas/diagramas SVG, bocetos locales, ilustraciones existentes, imágenes generadas con proveedor autorizado, o **composiciones estáticas de calibración** (un still o una composición mínima no definitiva que muestra encuadre/paleta/tipografía). Una composición estática experimental es previsualización mientras se declara como tal; no es la realización definitiva ni se adopta como clip.
- **R2 Google Flow**: referencias visuales y fotogramas clave compatibles con el modelo elegido. Se distingue siempre entre **imagen de referencia creativa** (informa la intención) e **entrada efectiva de generación** (lo que el modo real del modelo consume: `imageReference`, `singleImage`, inicial/final). Que una imagen esté en el storyboard no la convierte en entrada si el modelo no la admite en ese modo. La selección deliberada de técnica (T2V/I2V/First & Last Frame/R2V) y la definición de fotogramas inicial/final efectivos están en §7; los seis papeles posibles de una imagen en el storyboard, en §8; los traspasos entre motores, en §9.
- **R3 TrumanMap**: el escenario 3D, el blocking, las cámaras y sus capturas **son** el origen del storyboard visual; no se obliga a generar imágenes externas cuando TrumanMap valida la composición.
- **R4 Still-to-Film**: las imágenes originales, sus encuadres y los momentos clave del movimiento proyectado (inicio/recorrido/cierre seguros) cumplen la función de storyboard visual.
- **R5 Híbridas**: se combinan los métodos anteriores manteniendo coherencia visual y narrativa entre técnicas; cada escena declara qué técnica de previsualización usó.

Las referencias aprobadas del propietario (Charter §13) tienen prioridad sobre cualquier técnica anterior: si la referencia ya fija la imagen, el storyboard visual la cita y no la regenera.

## 4. Materialización Canvas-First

El storyboard visual es visible en el lienzo (skill `canvas`), con los nodos de imagen/material/planificación existentes — sin tipos ni gestores nuevos:

- Cada viñeta lleva una relación identificable con su escena, secuencia o composición (nombre/posición/identificador compartido con la shot list y con el clip destino, p. ej. `clip-13 · ignición`).
- Se conecta al nodo destino **solo cuando constituye una entrada real** de ese nodo (referencia admitida por el modelo, fotograma inicial/final, activo/props de la composición). Sin conexión decorativa: una viñeta de planificación que el destino no consume permanece visible junto a su escena, sin arista forzada, y esa ausencia se entiende.
- Los identificadores del storyboard se mantienen durante la realización: el propietario puede comparar, por escena, **intención visual → referencia aprobada → fotograma implementado → clip resultante**.
- En Remotion, las viñetas reutilizadas se referencian desde el proyecto/composición (activos del workspace o props declarados), no se copian a ciegas: la composición definitiva se construye contra la referencia aprobada.

## 5. Aceptación creativa (proporcional, separada del gasto)

- El storyboard visual del alcance se presenta **antes de iniciar la realización definitiva en lote** de ese alcance. La aprobación puede ser por escena, por secuencia o por lote, y puede reutilizar referencias previamente aprobadas; no se exige aprobación individual por imagen cuando el propietario autorizó un alcance común.
- Escenas de calibración y mini-fragmentos experimentales cuentan como previsualización del tramo que cubren.
- Los encargos expresamente sencillos o delegados pueden usar **previsualización abreviada** (p. ej. una imagen de intención por secuencia, o solo style frames), pero la simplificación se **declara** («previsualización abreviada: una viñeta por secuencia, sin fotogramas por plano») — nunca es una omisión silenciosa.
- **Aprobar el storyboard visual es una decisión creativa, no una autorización de consumo.** Generar viñetas con proveedores facturables sigue requiriendo su autorización de gasto por operación; aprobar viñetas ya generadas no autoriza la realización definitiva facturable, y viceversa.
- Si una producción continúa un alcance ya aprobado, el storyboard existente se reutiliza sin rehacerlo; solo se previsualiza lo nuevo o lo que cambió de forma relevante.

## 6. Cuándo puede omitirse

Solo en los casos declarados: (a) previsualización abreviada por encargo sencillo/delegado; (b) el material recibido ya es un storyboard visual aprobado (referencias del propietario que fijan la imagen); (c) alcance puramente documental de material real sin decisiones de imagen nuevas, donde la previsión es la selección/orden del material. Fuera de esos casos, pasar de la shot list textual a componer/generar en lote sin presentar el storyboard visual es una omisión, no una simplificación.

## 7. Selección de técnica de vídeo y dirección First & Last Frame (CREATIVE-1d)

Antes de escribir el prompt de un plano generativo se elige deliberadamente la técnica según la intención cinematográfica, la continuidad necesaria, las referencias disponibles y las capacidades **reales** del modelo elegido en el catálogo efectivo (modo del nodo, límites declarados vs cualificados en su ficha `formatRules/`; nunca se amplían por analogía):

| Técnica | Cuándo aporta | Entradas efectivas típicas |
|---|---|---|
| **Text-to-Video (T2V)** | La imagen está enteramente en el texto y no hay referencia que fijar | Solo prompt |
| **Image-to-Video (I2V)** | Un estado inicial aprobado debe ser el arranque visual | 1 imagen inicial (`singleImage`) |
| **First & Last Frame** | El plano trata de llegar de un estado visible a otro: aproximaciones/alejamientos, revelaciones, cambios de encuadre, movimiento de personaje, acción física con inicio y fin legibles, transformaciones, cambios temporales, transiciones entre estados o continuidad exacta entre clips | Imagen inicial + imagen final (`endFrameOptional`/`startEndRequired` según el modelo) |
| **Reference-to-Video (R2V)** | Deben conservarse identidades/elementos de varias referencias sin fijar estados inicial/final | 1–N referencias de contenido (`imageReference:*`) |

**First & Last Frame no se impone a todos los planos.** Es una técnica más, y a menudo la incorrecta: si no hay dos estados que definan el plano, o el modelo no la admite cualificada, se elige T2V/I2V/R2V según la tabla.

Cuando se elige, el plano se define **antes** de generar, en estos términos:

- **Estado visual inicial** y **estado visual final**: qué se ve exactamente en cada fotograma (sujeto, posición, encuadre, luz, elementos).
- **Acción que conecta ambos estados**: el cambio físico/narrativo que ocurre entre ellos, en una frase causal.
- **Movimiento del sujeto** y **movimiento de cámara**: un movimiento principal de cámara cuando favorece la coherencia; qué se sigue y qué permanece estable.
- **Continuidad espacial**: geografía, eje y referencias que no cambian entre ambos estados.
- **Duración**: dentro del límite real del modo (p. ej. con fotograma final, el máximo declarado/cualificado de la ficha del modelo).
- **Identidad visual** que debe conservarse y **elementos estables** (no cambian).
- **Transformaciones permitidas**: qué puede cambiar y qué no; toda transformación se declara (no aparece por sorpresa).
- **Criterio de aceptación**: cómo se juzgará el resultado (estados inicial/final reconocibles, acción completa, continuidad, sin saltos de identidad).

Reglas de dirección:

- **El prompt dirige la transición entre los fotogramas**, no se limita a describir dos imágenes estáticas: nombra la acción que conecta, su ritmo y qué permanece estable. Describir «primero X, luego Y» sin el cómo genera dos poses pegadas.
- **Estados compatibles**: si se pretende una acción física continua, inicial y final deben poder conectarse físicamente (posiciones, apoyos, trayectorias); dos estados incompatibles producen saltos, no una acción.
- Se distingue **movimiento cinematográfico** (la cámara/sujeto se desplaza en un espacio continuo), **transformación** (un elemento cambia de forma/estado conservando identidad narrativa), **timelapse** (el tiempo se acelera visiblemente) y **transición estilizada** (fundido/máscara): son intenciones distintas y se nombran como tales en el prompt, no se mezclan.
- **No se promete interpolación geométrica exacta ni trayectorias deterministas** mediante un modelo generativo: el proveedor genera una transición plausible entre estados, no una interpolación verificable fotograma a fotograma. Si el plano exige exactitud geométrica, la ruta correcta es programática (R1), no First & Last Frame.

En el canvas, los fotogramas efectivos son nodos/salidas reales de imagen conectados al Video Generation Node según sus puertos y su modo efectivo (§4): con `startEndRequired` se configuran ambos explícitamente y se verifica el orden real de entradas (primera imagen = inicio, segunda = final; ver `canvas/references/videoProduction.md` §3). El texto del prompt nunca establece por sí solo esas funciones, y no se mezclan entradas First & Last Frame con referencias R2V cuando el modelo no lo admite en el mismo modo.

## 8. Los seis papeles de una imagen en el storyboard

Una misma imagen puede cumplir papeles distintos; se declaran por plano para no confundirlos:

1. **Viñeta de storyboard**: muestra la intención; es planificación, no necesariamente entrada de generación.
2. **Referencia creativa**: fija paleta, identidad o lenguaje visual que la realización debe respetar.
3. **Fotograma inicial efectivo**: entrada real de inicio en el modo del modelo.
4. **Fotograma final efectivo**: entrada real de fin en el modo del modelo.
5. **Referencia de identidad**: conserva quién/cómo es un personaje u objeto recurrente (papel típico R2V).
6. **Fotograma extraído de un clip generado**: evidencia de un resultado ya producido (revisión o arranque del siguiente clip, §9); nunca una viñeta previa.

Una viñeta de storyboard puede convertirse en fotograma inicial o final **si cumple las necesidades técnicas y creativas del plano** (resolución/proporción del modo, estado correcto, acabado suficiente): primero se reutilizan las imágenes aprobadas existentes y solo se generan fotogramas nuevos cuando ninguno sirve. No se generan automáticamente dos imágenes para todos los planos: fotograma inicial/final nuevos solo cuando la técnica elegida (§7) los necesita.

## 9. Traspasos entre motores

- **TrumanMap → Google Flow**: las cámaras, el blocking y las capturas de TrumanMap son referencias **espaciales**. Cuando el plano generativo necesita fotogramas inicial/final, se preparan versiones **visualmente acabadas** a partir de esa previsión (luz, materiales, paleta, detalle). El whitebox/screenshot de previsión no es el acabado artístico definitivo y no se presenta como tal.
- **Remotion → Google Flow**: los fotogramas programáticos (stills de una composición o de calibración) se reutilizan como entradas cuando permiten controlar geometría, composición, estados o continuidad que el texto no fija. Son entradas efectivas solo si el modo destino las admite en ese papel (§8).
- **Google Flow → Google Flow**: cuando la continuidad entre clips lo exige, el **último fotograma real** de un clip adoptado se extrae con las herramientas multimedia existentes y sirve de fotograma inicial efectivo del siguiente. No se sustituye por una referencia aproximada (otra imagen «parecida») si la continuidad exige el fotograma real. Tras encadenar se verifican los saltos de identidad, iluminación, movimiento y exposición en la unión, y en el montaje se evita duplicar fotogramas innecesariamente (el fotograma compartido no se repite como dos tiempos en la secuencia).

## 10. Decisiones de movimiento integradas en la viñeta (MOTION-1)

Cuando el movimiento es una decisión de diseño (responsabilidad de la skill `motion-designer`, dirección artística independiente del motor), la viñeta o secuencia de viñetas declara —en el propio storyboard existente, sin documento nuevo— estas siete respuestas por escena/plano cuando apliquen:

1. **Qué se mueve**: sujeto, cámara, luz, texto o datos; con su capa (primario, secundario o ambiental).
2. **Por qué se mueve**: la causa narrativa o física del gesto (qué revela, causa o cambia).
3. **Cómo evoluciona**: inicio, desarrollo y asentamiento (arranque, ritmo, freno u overshoot, hold final), en el vocabulario de `motion-designer/references/motionPrinciples.md`.
4. **Qué permanece estable**: identidad, anclas espaciales, elementos que no deben moverse.
5. **Qué guía la atención**: el foco único por momento y los secundarios retardados que lo apoyan.
6. **Cómo se relaciona con la cámara**: quién manda entre sujeto y cámara, destinos motivados y qué nunca tapa el viaje (ver `shotDirection.md` §«Coreografía cinematográfica y movimiento»).
7. **Cómo conecta con el siguiente estado o plano**: hold final estable, corte editorial, transformación continua o fundido declarado.

Varias viñetas de una secuencia continua muestran la evolución (inicio → cambio clave → cierre) en vez de un solo estado: el movimiento se previsualiza como trayectoria de estados, no como dos poses sueltas. La declaración es proporcional: en encargos sencillos basta intención y foco; el detalle completo aplica cuando el gesto es el riesgo creativo del plano. En proveedores generativos (Google Flow, First & Last Frame) estas decisiones alimentan el prompt como intención de transición —sin prometer control determinista—; en Remotion se traducen a funciones puras del frame.
