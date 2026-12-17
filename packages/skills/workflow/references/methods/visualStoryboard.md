# Storyboard visual y previsualización — definición canónica (CREATIVE-1d)

> Única definición canónica del storyboard visual en ToonFlow. `workflow`, `canvas`, `script-master`, `shot-director`, `explicadores` y los métodos `shotDirection.md`, `shotDesign.md`, `remotionProduction.md`, `renderStudioRevision.md` y `videoProduction.md` apuntan aquí; ninguno redefine el término.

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
- **R2 Google Flow**: referencias visuales y fotogramas clave compatibles con el modelo elegido. Se distingue siempre entre **imagen de referencia creativa** (informa la intención) e **entrada efectiva de generación** (lo que el modo real del modelo consume: `imageReference`, `singleImage`, inicial/final). Que una imagen esté en el storyboard no la convierte en entrada si el modelo no la admite en ese modo.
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
