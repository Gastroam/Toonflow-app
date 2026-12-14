# Prompts de imagen de storyboard y conocimiento de primer fotograma

Para unidades de producción de la ruta de primer fotograma o que el usuario confirme que necesita imagen de storyboard. La entrada es el storyboard confirmado y la imagen de activo adoptada; esto convierte el mismo fotograma en una descripción ejecutable por el modelo; no es una segunda creación de trama. Lee primero este archivo; cuando implique estilo, lee solo las entradas confirmadas de [Estilos visuales](visualStyles.md); si faltan datos de diseño de activo de personaje/escenario, vuelve a [Diseño de activos](assetDesign.md) y a la fase de activos.

## Entradas y límites del modelo

Las técnicas de prompt comunes de v1.1.8 ofrecen dos plantillas de imagen de referencia: párrafo en chino de Seedream y JSON en inglés de Nanobanana/Gemini, siempre que ya exista una imagen de referencia real. Son plantillas de escritura antiguas; no garantizan que hoy los modelos homónimos admitan las mismas entradas, el campo de prompt negativo o los mismos parámetros.

Elige según el modelo del nodo actual y el schema completo: Seedream puede adoptar la plantilla china de abajo; Nanobanana/Gemini la plantilla estructurada; otros modelos de imagen confirmados conservan el mismo fotograma y las restricciones de coherencia y se ajustan a la expresión de prompt que admitan. Sin modelo especificado, primero coteja las opciones disponibles; no reutilices el "Seedream por defecto" del texto viejo; no conviertas en secreto una producción de coherencia por referencia en texto-a-imagen por falta de imagen.

Las imágenes de referencia deben pasar de verdad por el nodo de material y las conexiones de [Ejecución en lienzo](../canvasOperations.md). El viejo @图N, `reference_images` y ControlNet son solo notas de adaptación del texto antiguo; no añadas a mano esos parámetros en la solicitud del lienzo actual. Los ejemplos siguientes usan el `{{ref N}}` habitual del anfitrión; la numeración oficial debe venir de la conexión y el orden reales; con otra sintaxis de adaptación real, verifica antes el mapeo.

## Del storyboard al fotograma único

Conserva por completo el sujeto, los objetos clave, los niveles espaciales, las relaciones y la emoción del cuadro; de la temporalidad toma solo el estado que este fotograma puede expresar; las acciones posteriores siguen en la nota de video. Con el texto justo, primero recorta modificador; sin borrar información narrativa como cartas, señales o relaciones de contacto.

| Naturaleza de la entrada | Tratamiento del fotograma único | Qué conserva la nota de video |
|---|---|---|
| Instante estático: detenerse a mirar arriba, estar de pie mirando fijamente, sonrisa fría, escribir inclinado sobre la mesa | Conserva ese estado directamente; sin convertirlo en "a punto de" | Solo se escribe evolución de acción cuando hay cambio después |
| Proceso continuo: atravesar el pasillo, blandir la espada y cortar, darse la vuelta e irse | Toma el estado congelado real de inicio de la acción confirmada; sin dibujar el estado final ni una pose abstracta de preparación | Trayectoria completa, velocidad, estado final y temporalidad |
| Cambio de encuadre: lejano→medio, cercano→primer plano | Toma con precisión el encuadre inicial de la izquierda; el lejano no se promueve por cuenta propia a gran lejano | Todo el trayecto del movimiento y el encuadre final |
| Fundido desde negro, disolvencia | Distingue la transición del primer contenido usable; cuando el modelo necesita una referencia identificable, no tomes una imagen totalmente negra por referencia estable de identidad | Posición de la transición ya confirmada; ante conflicto de capacidad, pregunta el manejo |
| Último fotograma ya fijado | Usa el estado final confirmado de esa unidad; coherencia de identidad/espacio con el primer fotograma | El cambio real que ocurre entre primero y último |

Solo si el storyboard describe de verdad "la espada ya está sobre la cabeza y después baja", el primer fotograma elige el estado de espada levantada; no inventes por "blandir la espada" un agarre, la punta o el objetivo equivocados. La conversión no es devolver todos los verbos a "todavía no empezado".

### Mapeo de campos

| Información del storyboard | Dónde cae en el prompt de imagen |
|---|---|
| Escenario, sujeto, objetos y descripción de imagen | Cuerpo principal de la imagen / `scene_and_framing` + `subject_and_action`, conservando cada ítem |
| Encuadre, ángulo | Composición, rango de recorte y dirección de observación; el vocabulario está en [Conocimiento de planos](shotCraft.md) |
| Acción, postura, orientación, espacio | Según el juicio del primer fotograma, conserva ese estado del instante y escribe quién está a izquierda/derecha, a quién mira, qué sostiene |
| Emoción | Expresión, línea de ojos, músculos o postura ya confirmados; sin cambiar a otra emoción |
| Iluminación y estilo de escena adoptados | Se heredan de la referencia real; sin crear un plan de texto en conflicto |
| Movimiento de cámara, diálogo, efectos | Se quedan en la nota de video de este episodio; sin escribirlos como subtítulo sobre la imagen, collage de movimiento ni texto de sonido |
| Origen del activo | Entrada real de medio con su uso correspondiente; el texto del lienzo registra nodo origen/versión/nodo de referencia de este episodio |

La técnica común antigua pedía tres segmentos "imagen→luz-sombra→estilo", pero el documento final del panel excluía el diseño independiente de luz-sombra. Aquí se conserva lo primero: imagen primero y restricción corta de estilo; la luz-sombra por defecto la asume la imagen de escena adoptada; solo cuando el usuario/Storyboard confirmado pida explícitamente una restricción de texto y sea coherente con la referencia, se suma; sin añadir de la nada campos de luz-sombra de la plantilla vieja.

## Posición e identidad

Del storyboard confirmado lee la base y los puntos de cambio de la escena; hereda izquierda/derecha, delante/detrás, orientación y pertenencia de utilería. Sin dirección explícita, puedes proponer un plan según el objeto de interacción; sin decidir aleatoriamente en cada imagen; los ítems que afectan la continuidad se vuelven primero al storyboard a confirmar.

Un diálogo de dos personajes puede escribir "{{ref 1}} está al izquierda-delante,3/4 frontal hacia la derecha mirando a {{ref 2}}; {{ref 2}} está al derecha-atrás, de cara a la izquierda"; no basta con "diálogo de dos personas" para que el modelo intercambie identidades por su cuenta. En plano sobre el hombro, indica cuál es el hombro/espaldón en primer plano y cuál en el punto de foco. El giro del personaje solo puede ocurrir en los puntos de cambio ya existentes en el storyboard; después se reutiliza el estado nuevo.

Para cada personaje conserva su origen y sus rasgos de reconocimiento estables; evita gemelos del mismo modelo, pero no borres personajes parecidos que la trama pide de verdad. La imagen en espejo o superficie de agua sigue siendo el personaje original; respeta [Espacial y continuidad](shotCraft.md#espacial-y-continuidad); sin añadir una persona real por "imagen de espejo" ni voltear mecánicamente todos los reflejos.

## Plantilla de referencia en chino de Seedream

Se rellena una versión por toma actual; todos los números, sujetos y contenidos deben reemplazarse por entradas verificadas. Lo siguiente es una plantilla de cuerpo de prompt, no parámetros de API:

~~~text
{{ref 1}} 为角色A参考，{{ref 2}} 为角色B参考，{{ref 3}} 为本场景参考。

【画面】在 {{ref 3}} 的已确认空间内，[起始景别及角度]。
{{ref 1}} 位于[明确位置]，面朝[方向/对象]，[该瞬间动作与表情]；
{{ref 2}} 位于[明确位置]，[状态与互动关系]。
[分镜中其他关键物件、空间层次和可见信息，不删不添]。

【风格与一致性】[当前确认风格的必要短锚点]。
保持各参考角色的面部、发型、服饰与既定状态；沿用场景参考的空间和既定光照。
主体清晰，[符合当前画风的线条/材质质量要求]；无额外画外字幕、水印或界面覆盖文字。
~~~

Los sujetos del cuerpo deben corresponder de forma clara con la marca y el nombre de referencia reales; sin listar las referencias solo al inicio y escribir "él/ella" vago en el cuerpo. No se añade una segunda reescritura en inglés que produzca otra imagen. La plantilla antigua no tenía segmento independiente de negativos; si hoy solo se expone un string `prompt`, escribe las exclusiones necesarias en el cuerpo; sin inventar el parámetro `negativePrompt`.

## Plantilla estructurada de referencia de Nanobanana/Gemini

Es un texto estructurado que se pasa al `prompt`; los campos JSON son la organización de escritura; no representan que el modelo actual tenga esos parámetros de API. La imagen de referencia sigue requiriendo conexión real; no basta con escribir la URL en el JSON.

~~~json
{
  "role": "Create the confirmed storyboard frame while preserving the identities and spatial continuity of the supplied references.",
  "character_reference": [
    {
      "image": 1,
      "ref": "{{ref 1}}",
      "description": "Two or three verified identity and wardrobe features of character A."
    }
  ],
  "continuity_rules": [
    "Preserve the confirmed face, hairstyle, wardrobe and prop ownership.",
    "Keep the adopted environment and its established lighting.",
    "Change only the framing, pose and expression specified by this shot.",
    "Do not introduce additional characters."
  ],
  "shot": {
    "scene_and_framing": "Verified scene reference, starting shot size, camera angle and visible spatial layers.",
    "subject_and_action": "Every confirmed visible subject and object; exact starting or static state, screen position, facing direction, eye line and expression.",
    "style": "Only the approved style anchors and appropriate image quality description."
  },
  "negative": "Unrequested subtitles, watermark, UI overlays, identity drift, extra characters, incorrect prop ownership."
}
~~~

La referencia de personaje puede tener varios ítems; la numeración conserva la secuencia real de todas las entradas; no renumerces la tercera entrada global como "personaje1". Las referencias de escenario/utilería en `shot` apuntan al número real; sin hacerse pasar por personajes. Si se necesita de verdad una restricción de texto de iluminación ya confirmada, puede añadirse el campo `lighting`; sin esa necesidad, no diseñes de más para llenar la plantilla vieja. El `negative` son solo exclusiones en el texto del prompt; si se admite un parámetro negativo independiente, manda el schema del nodo.

## Ejemplo de conversión a fotograma único

El storyboard confirmado es: "vestíbulo de la estación, señal a la derecha; el PersonajeA con mochila se detiene a mirar arriba, apretando el boleto con la mano, posición izquierda-delante, 3/4 frontal hacia la derecha; plano general fijo; tenso pero ya decidido." Las entradas reales son cuatro referencias: personaje, mochila, boleto y vestíbulo.

Se puede escribir:

~~~text
{{ref 1}} 为角色A，{{ref 2}} 为背包，{{ref 3}} 为车票，{{ref 4}} 为站厅。
【画面】{{ref 4}} 出口的全景构图，右侧保留确认的指示牌。{{ref 1}} 在左前位置停步，身体3/4正面朝右，仰望右侧指示牌，背着 {{ref 2}}，手中攥着 {{ref 3}}；眼神紧张但稳定。保留站厅前后空间关系。
【风格与一致性】沿用已确认风格及参考形象、场景状态；主体清晰，无额外字幕、水印和界面覆盖。
~~~

No conviertas "detenerse a mirar arriba" en "está a punto de levantar la cabeza"; no olvides el boleto; no añadas pétalos porque quede más bonito; no escribas como hechos multitudes o colores de luz no confirmados. Los diálogos del video y el ambiente sonoro de la estación quedan en la nota de video; no aparecen en el prompt del fotograma único.

## Verificación de calidad y fidelidad

- Rastrea el storyboard ítem por ítem: ¿sujetos/objetos clave completos? ¿la escena es el mismo lugar? ¿el encuadre/ángulo inicial correcto? ¿semántica de la acción y emoción coherentes? ¿la orientación sigue la base?
- Las palabras de estilo y calidad son auxiliares; evita apilar palabras que tapen el sujeto. La técnica antigua listaba grano de película, foco suave y desenfoque como riesgos de degradación; si el usuario confirma grano de película, perspectiva aérea o suavizado estilístico, conserva la intención e indica que el sujeto/detalles clave deben estar nítidos; no juzgues el estilo en sí como error.
- La profundidad de campo puede escribirse `background bokeh, subject in sharp focus`; sin extender el desenfoque del fondo a toda la imagen; niebla, humo y distorsión por reflejo aparecen solo si el storyboard lo pide de verdad.
- Por defecto se excluyen subtítulos fuera de cuadro, marcas de agua y UI; en el mundo de la historia, placas, cartas, pantallas de mensajes y texto de utilería si son información confirmada, el texto y su forma de existencia se conservan; no lo borres todo con "no text". Con generación de texto poco fiable, registra el contenido que el usuario debe verificar.
- Procesa el lote de la misma escena toma por toma; sin saltar filas ni fusionar; los anclas de identidad/escena se mantienen consistentes; expresión, acción y composición cambian según cada toma; con cambio de modelo/modo, revisa si la confirmación original sigue cubriendo.

## Escritura en el lienzo de este episodio

Cada unidad que de verdad necesita imagen conserva: origen y versión del storyboard, motivo de elección de primer/último fotograma, encuadre y estado inicial, plantilla/modelo actual, prompt de ejecución completo, mapeo real de referencias. El prompt se escribe con la función de nodo; las notas estructuradas van al nodo de texto existente de este episodio; los campos del nodo según el schema.

En el registro de "verificación de conversión de imagen", guarda los resultados ítem por ítem y los pendientes; releé el `prompt` y las referencias del nodo de generación. Tras el éxito de la generación, ve además la imagen de verdad y confirma identidad, manos, relaciones de contacto, posición/orientación y textos clave; la verificación del prompt no sustituye la validación de la imagen. Sin capacidad de ver imágenes, conserva el estado de previsualización pendiente del usuario.

Según v1.1.8 (cd3e7c4), `production_skills/storyboard_prompt_techniques.md` y `production_execution_storyboard_panel.md`. Los términos de encuadre y las relaciones de reflejo se corrigen con la composición real; los conflictos de plantilla de modelo antiguo, textos de referencia viejos y campos de luz-sombra se migran con los límites anteriores.
