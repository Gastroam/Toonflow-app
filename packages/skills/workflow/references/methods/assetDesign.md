# Diseño de recursos

El techo de consistencia de un vídeo lo deciden los recursos, no los prompts. Este archivo gestiona: **qué merece convertirse en recurso, cómo se deriva el diseño de la trama, cómo se diseña la lámina, cómo se reparten las referencias, cómo se prueba y cómo se cambia**.

Los recursos solo gestionan color propio y superficie: el color y la textura inherentes de ropa, pelo, paredes y utilería; la iluminación y la gradación en el plano no son del recurso.

Cuando no hace falta leer este archivo: los recursos existentes bastan y se reutilizan directamente; plano único, sin referencias, sin consistencia entre planos; texto puro a vídeo. Este método no exige añadir biografías de personaje ni libros de conceptos, ni dibuja vistas que no se usan.

## 1. Identificación: qué se convierte en recurso

**Se hacen solo si se cumplen tres a la vez**: entra de verdad en cuadro, participa en una acción visible, necesita reutilización o referencia individual.

No se convierten en recurso por separado: las personas u objetos solo mencionados en el diálogo; decoración ocasional y transeúntes de fondo; personajes de solo sonido (solo se conserva la identidad de voz, no se hace retrato); expresiones instantáneas, giros, primeros planos de detalle.

- **La utilería clave la determina el uso, no la acción.** Un vaso al que se le coge no se convierte automáticamente en recurso; se hace cuando la trama transmite información con él, desencadena un evento o completa una interacción clave, y además se reutiliza después.
- **Cuándo se crean variantes**: cambio de ropa, herida persistente, desgaste evidente, cambio corporal, objeto fijo perdido — solo lo que afecte al reconocimiento posterior. Se anota en la trama como «estado original → evento detonante → nuevo estado → intervalo persistente». Las emociones instantáneas no crean variante.
- **Cuándo se separa un lugar**: un mismo lugar usado varias veces, planos más cerrados o personajes que se mueven por zonas distintas solo necesitan una plantilla espacial más subzonas; cuando ocurre daño real, muebles movidos o cambio de clima, se registran los estados aparte. No se fusiona porque estén en el mismo edificio; no se rehace porque cambie la posición de cámara.
- **Los grupos primero se clasifican**: una persona sin nombre, un grupo pequeño de número conocido, o un grupo grande. El número de la trama y el número de muestras de diseño se registran por separado.
- **Personaje de un solo episodio**: quien aparece en un solo episodio, con cara y papel, no entra a la biblioteca de recursos. Si sale en más de dos piezas, se hace una imagen de referencia de episodio (nombre con el número de episodio, como «cliente-Episodio 1») para asegurar que esas piezas llevan la misma cara; si solo sale en una, no se hace imagen y el aspecto se escribe con texto en el prompt. Cuántas piezas sale se cuenta cuando el reparto esté fijo: la tabla de recursos se escribe antes del reparto, el personaje de un solo episodio se marca «pendiente de número de piezas» y después se cambia según el número real; no se deja «pendiente». Si saldrá en episodios posteriores, no cuenta como personaje de un solo episodio; se hace como personaje fijo.
- **Los números en la imagen**: teléfonos, matrículas, números de puerta, de edificio y de pedido que entran en cuadro llevan la misma escritura en guion, tabla de recursos y prompts en toda la pieza; los caracteres chinos y las cifras arábigas también cuentan como dos escrituras («cuatro cero tres» y «403»); elige una.
- **Personaje de sonido**: quien solo aparece como voz en off o narrador conserva la identidad de voz, la procedencia de sus frases y la descripción de su voz (edad y acento, tono y timbre, velocidad y forma de hablar, cómo cambia la emoción). Tener diálogo no equivale a necesitar una muestra de voz externa: cuando el modelo admite voz nativa, basta con la descripción de voz confirmada por texto.

## 2. Inventario y tabla de recursos

Al inventariar, haz de paso cuatro cosas: fusiona los alias de una misma identidad; anota la procedencia (escena, evento, clip) y el alcance de aplicación; marca cuáles vienen del original y cuáles son propuesta; marca cuáles ya tienen una imagen antigua utilizable. Si la imagen antigua es real, legible y suficiente, se reutiliza directamente; no se rehace por uniformizar el formato. No se puede decir que la pieza está completa solo porque el primer clip esté preparado.

La tabla de recursos se puede integrar en el documento de producción existente; cada ítem deja al menos:

| Campo | Contenido |
|---|---|
| Identificador y nombre | ID estable, nombre |
| Tipo y estado | Personaje / escenario / utilería; maestra o variante |
| Procedencia y alcance | Escena, evento, clip, o uso de diseño indicado |
| Anclas y elementos a conservar | Ancla de apariencia o estructura; lo que debe conservarse, lo que puede variar |
| Archivos existentes | Ubicación real; si falta, se escribe «falta» |
| Trato en esta ocasión | Reutilizar / añadir imagen / hacer variante |
| Estado | Por diseñar / por generar / por aceptar / adoptado |

Cada diseño se comprime en una frase: **identidad del sujeto, anclas de reconocimiento, relaciones de estructura, estado actual, variaciones permitidas**. El proceso de derivación se queda en la entrada del recurso; no se mete entero en el prompt de generación.

## 3. Diseño: se deriva de los hechos de la trama

La entrada no es «rellenar todos los campos de apariencia de cada persona»; es **qué debe reconocer el espectador y qué hará de verdad el personaje**. Se avanza en tres capas:

| Capa | Se busca en el material | Cómo se usa |
|---|---|---|
| Hecho | Edad, apariencia, ropa, objetos, heridas, espacio, eventos ya escritos | Se hereda directamente; se conserva la procedencia |
| Restricción | Época, región, medio, relaciones de identidad, formas de acción, límites de capacidad | Excluye propuestas incompatibles; no se amplía en experiencias nuevas |
| Propuesta | Contorno, estructura, paleta, material que hay que completar para reconocer, acción o producción | Se marca como propuesta con motivo; no añade capacidades, secretos ni pistas de trama |

Cada diseño deja una frase de justificación («falda corta: facilita la escalada ya escrita, propuesta»).

### Personaje

Primero, en una frase, deja clara su función en la escena actual («debe guiar, pero no entrega la llave»); no decidas el aspecto por bueno o malo. Después deriva en orden; cada paso debe poder explicar el anterior:

1. **Necesidad de conducta**: hay que correr, escalar, esconderse, estar sentado mucho tiempo o manipular con precisión; si la falda, los puños, los zapatos o la posición de carga lo aguantan.
2. **Reconocimiento a distancia**: proporción, contorno, peinado o rasgos de cabeza reconocibles bajo los tamaños de plano habituales.
3. **Reconocimiento de cerca**: pocos rasgos estables de cara, piel o pelo; la identidad no se construye apilando joyas y cicatrices.
4. **Identidad y entorno**: capas de ropa, oficio y marcas de uso acordes a la época, el modo de vida y el entorno local.
5. **Relación en la misma escena**: quienes suelen salir juntos se miran de lado; si contorno, volumen, luminosidad y manchas de color se confundirán.
6. **Adaptación al medio**: el 2D conserva contorno y manchas de color; el 3D enfatiza volumen y diferencias de material; en el realista se mira si el corte y el calce son creíbles.

Normalmente se mejora primero lo que más afecta al reconocimiento; no hace falta ampliar el contorno, subir la saturación y añadir adornos a la vez. Que la personalidad restrinja la elección no es una característica corporal: la prudencia no implica delgadez, la dureza no implica cara cuadrada. La tensión del momento, la mirada de enfado y la postura encorvada van a la actuación del plano, no al recurso.

- **Identidad legible en 3 segundos de aparición**: los personajes principales de cortometraje y drama animado en cadena deben, en los 3 segundos de su primera aparición, hacer reconocible su situación e identidad por silueta, sensación de clase de la ropa, marcas de oficio o un accesorio distintivo; sin barra de subtítulos que lo explique.
- **El contraste interior-exterior se estratifica por estado**: cuando el personaje tiene «identidad pública vs carta oculta» o contraste entre apariencia y fondo, la lámina normal solo dibuja la apariencia de la identidad pública; como mucho deja un detalle de pista que no se coma la escena (callos viejos en los nudillos, marca en el puño, objeto viejo fuera de su clase); el estilo tras revelar la carta se hace en otra variante; no se apilan las dos capas de identidad en la misma lámina normal.
- **En el drama animado, los colores principales se separan y los efectos no entran en la lámina normal**: en el no realista se reconoce a las personas mucho por color de pelo, manchas de color principales y secundarias y silueta; los colores principales de los personajes fijos no chocan entre sí; los brillos, auras y efectos al activar poderes se dejan para el plano concreto o el estado de variante; no se dibujan en la lámina normal del personaje.

**Cuando dos personas se parecen**, primero haz el «quién es quién»: separa a los dos con diferencias visibles como volumen, ropa y posición, y declara en recurso y prompt que no se mezclan ni se cambian. Es el sitio donde más se cambian caras.

**Los animales** se adaptan a la estructura corporal y la postura natural establecidas; no crecen órganos extra por aplicar una plantilla.

### Escenario

Primero la **plantilla espacial**, después el encuadre. La plantilla fija los límites completos, la estructura y las relaciones del lugar; las subzonas solo toman una parte de la plantilla.

1. Lista las entradas, permanencias, interacciones y salidas que deben ocurrir en esta escena; encuentra las tareas que el espacio debe asumir.
2. Fija el espacio con anclas estables: entrada, ventana, mostrador, escalera, límites del terreno; a varias puertas y ventanas dales nombres distinguibles.
3. Escribe las adyacencias, relaciones, conexiones y desniveles de las anclas; después los muebles comunes, conservando la cantidad y el tamaño necesarios.
4. Revisa la ruta principal de acción: los muebles no pueden bloquear el paso obligatorio; tampoco se pueden inventar puertas por comodidad de cámara.
5. Los lugares con nombre propio de la plantilla se convierten en subzonas; registra límites, padre y mobiliario heredado.
6. Cuando haya daño real, muebles movidos o efectos del clima, registra los estados aparte; los objetos fuera de encuadre siguen existiendo.

Las relaciones se escriben con anclas («la entrada da al mostrador, bajo la ventana lateral hay una mesa larga, entre la mesa y el mostrador caben dos personas cruzándose»); usa poco la izquierda/derecha sin referencia. Al cambiar de encuadre no sustituyas la mesa larga por una redonda más fotogénica. **Una imagen, un solo lugar**; si el lugar es muy amplio, declara «en este tramo solo aparece esta parte».

### Utilería

1. Extrae las funciones ya fijadas: qué debe reconocer el espectador, cómo debe usarlo el personaje, qué cambio de estado impulsa el evento.
2. A partir de la acción de uso, deduce la estructura: dónde se agarra, relaciones de apertura y cierre, forma de unión, zona visible de información, tamaño necesario.
3. Elige materiales y oficios compatibles con la época, el entorno y la manipulación.
4. Las marcas de uso van en sitios con motivo: el botón que se pulsa mucho, el borde que se agarra mucho; no se esparcen rayones por igual.
5. Deja claros el estado completo y los estados de cambio necesarios; el resto, consistente.

Primero comprueba si ya ha aparecido en el estilo del personaje o en el mobiliario del escenario; reutiliza el mismo diseño. Solo escribes contraseña, inscripción o sello cuando la trama ya lo ha dado; el interior de una carta desconocida no puede completarlo el arte con la respuesta. La vistosidad del objeto obedece al momento de la revelación; no expongas antes la prueba que debería ocultarse.

### Grupo

Primero fija los elementos comunes: identidad, época de la ropa, oficio y materiales, rango de paleta, relación con el sujeto principal; después elige muestras que cubran las diferencias reales (edad, complexión, ropa de función). En un grupo pequeño, cada quien se reutiliza con marca estable y recurso propio; en un grupo grande solo se define el rango de apariencias permitido; no conviertas tres muestras en el número total de la trama.

## 4. Cómo se diseña la lámina

Tres tipos de lámina, cada uno con una cosa: **la lámina de personaje solo entrega identidad, la de lugar solo entrega espacio, la de utilería solo entrega objeto.** La imagen de recursos es una referencia de referencia a largo plazo entre planos; no es el fotograma inicial de un plano; un juego de recursos tiene una versión fija y toda la pieza referencia la misma imagen en cada plano.

### Lámina de personaje

Maquetación predeterminada: una lámina en fila, primer plano de cabeza, cuerpo completo de frente, cuerpo completo de perfil derecho 90°, cuerpo completo de espaldas. Puntos de diseño:

- Los múltiples paneles son la misma identidad y el mismo estado; al cambiar de ángulo sigue siendo la misma persona.
- El primer plano se da en dos: uno sin expresión y otro sonriente, **con los mismos dientes y mandíbula**; si no, al sonreír cambia de persona.
- El realista y el 3D usan fondo gris neutro sin costuras y luz difusa suave y uniforme; el 2D usa fondo pintado plano según el estilo visual. No escribas «estudio», para que no se dibujen el equipo ni la luz principal.
- **Sin luz de borde en la lámina.** Ese aro de luz se lleva a cada plano y el personaje deja de reaccionar a la fuente de luz real.
- **Manos vacías.** La utilería que nace en la lámina nunca se puede colocar; cada utilería es un recurso por separado.
- Truco del caso en que ya se cambió la cara: quita la cabeza del panel de cuerpo completo y haz que el primer plano sea la única fuente de la cara. Por defecto no se hace; si se usa, se anota la excepción en la descripción de la maquetación.

### Lámina de lugar

- Usa vista amplia de 3/4, no frontal; la frontal no lee volumen; al cambiar de cámara cambias de habitación.
- Deja un ancla agarrable (pilar, lámpara, silla torcida) donde se pueda colgar el movimiento de actores.
- **Una lógica de luz**: una fuente principal, una dirección de sombra.
- Sin personas ni armas; superficies reales (óxido, grietas, cinta, manchas de aceite, marcas de agua).

### Lámina de utilería

- Usa el lenguaje de la foto de producto: fondo gris neutro, luz suave y uniforme, materiales reales.
- El texto solo tiene dos tratamientos legítimos: dar el contenido exacto con tipografía, peso y color; o escribirlo en blanco y sin marca. Un «añadir texto» ambiguo se borra; si se escribe el nombre de marca, se dibujará.

### La lámina no posee la luz ni la gradación del plano

La lámina entrega identidad, estructura, color propio y superficie. El patrón de luz, el desvío de color y la profundidad de campo de la lámina no deberían heredarse por el plano — la luz de producto de la lámina de utilería no sirve como luz de escenario. La luz y la gradación se quedan para el plano concreto.

### Imagen corta, vídeo largo

La imagen de recursos es «una cirugía»; un prompt resuelve un solo objetivo; solo el prompt de vídeo escribe espacio, luz y actuación por completo. Escribir la imagen de recursos con la técnica del vídeo diluye las instrucciones. El formato lo decide «qué hay que mostrar entero»: la lámina de personaje contiene el cuerpo completo, la de lugar el volumen, la de utilería se lee la estructura. La elección de modelo según el `AGENTS.md` del proyecto; si hace falta texto dentro del cuadro, edición con varias referencias o formato amplio, comprueba antes si el modelo actual lo admite.

## 5. Responsabilidades y prioridad de las referencias

| Referencia | Posee | No posee |
|---|---|---|
| Personaje | cara, cuerpo, edad, proporciones, ropa, anclas únicas | posición de cámara, composición |
| Lugar | edificios, materiales, geografía, puntos de referencia, dirección de la luz | ángulo de cámara, encuadre, recorte |
| Utilería | forma, tamaño, material, estado | dónde se coloca en la imagen, quién la sostiene |
| Vehículo | modelo, pintura, matrícula, puertas, daños | cámara y movimiento |
| Estilo | textura, tono, grano, gradación | identidad, posición de actores, acción, óptica, luz |

Prioridad fijada a fuego: **identidad > espacio y acción > óptica y luz > estilo**. La referencia de lugar no sobrescribe la cámara de este plano; la referencia de estilo no sobrescribe la identidad, la posición de actores ni la luz.

**La imagen de referencia es la verdad de la identidad; el texto solo añade las anclas que este plano necesite.** Una descripción larga de apariencia competirá con la imagen de referencia y al final se promediará; cuanto más escribas, menos se parecerá. Una cara tiene una sola fuente.

## 6. Diez pruebas, adopción y aceptación

Una lámina bonita no demuestra nada; el recurso cuenta si sobrevive en movimiento.

**Diez pruebas**: acciones distintas, tamaños de plano distintos, lugares distintos; genera diez veces y en las diez se reconoce la misma persona. Prueba al personaje junto con su lugar. Para el personaje, cuatro pruebas de presión más: **llorar, reír, hablar, llamar por teléfono** — el primer plano calmado es el que más se parece y el que más engaña. La prueba es generación; sin `productionAuth` activa que la cubra, cada lote se pregunta antes al usuario; se pueden probar 3 primero y completar al pasar.

Si se rompe, primero cambia palabras; **solo se reconstruye el recurso si el mismo problema aparece por segunda vez**.

Aceptación punto por punto:

- [ ] Identidad y estructura correctas
- [ ] Cuerpo completo: sin cortar cabeza, truncar cuerpo ni cortar pies
- [ ] El orden y el estado de los paneles o vistas son coherentes
- [ ] La distribución espacial se puede recorrer
- [ ] No se cuela el sujeto (en la lámina de personaje no hay habitación; en la de lugar no hay personas)
- [ ] Contraste con la trama: el personaje puede hacer las acciones del guion, el escenario se puede recorrer, la utilería se puede usar

Las pruebas dejan registro: acción, tamaño de plano, lugar, aciertos; conclusión de tres: **pasar / cambiar palabras / reconstruir**.

**Después de adoptar**: lo adoptado y lo candidato se guardan por separado; el vídeo solo referencia la identidad, el espacio, la estructura y el color propio del recurso; no reproduce el fondo, la luz, la cuadrícula ni el número de vistas de la lámina; se registran versión y alcance de impacto; al revisar, sabrás qué clips hay que rehacer.

## 7. Cambiar recursos y variantes

**Cambia solo la parte que varía.** Re-renderizar la lámina entera hace que la identidad pase otra vez por el modelo y se degrade; la segunda versión sigue pareciéndose, la quinta ya cambia de persona.

**Las variantes se cambian desde el estado anterior, no se recrean desde la maestra.** La maestra solo sirve de contraste de identidad; cambio de ropa, heridas y manchas se cambian desde la imagen del estado más reciente. La degradación solo se acumula, no retrocede: las heridas, la suciedad y el daño de la escena anterior se traen.

**Relativo a qué imagen de referencia se escribe la variante**: primero determina en qué estado está la imagen referenciada y después escribe la diferencia completa con ella; las heridas y daños que siguen vigentes hay que escribirlos, si no el modelo los restaura por defecto. Ejemplo: escena 2 manga izquierda rasgada, escena 4 emblema caído, escena 6 cambio de ropa. En las escenas 4–5, al referenciar la imagen base, escribe «la rasgadura de la manga izquierda se conserva; el emblema del pecho ya falta»; si solo escribes «quita el emblema», la manga se restaurará de paso. El cambio de ropa de la escena 6 puede levantar la rotura de la ropa, no cura la herida del dorso de la mano que coexiste. Una misma imagen representa un solo estado; si los estados adyacentes son idénticos en apariencia, se fusionan y reutilizan.

**Hasta dónde deja de ser retoque**: solo cambia una cosa y el resto igual → retoque; hay que cambiar dos o más, o tocar composición, identidad o tamaño de plano → vuelve a la generación y reconstruye la lámina entera. El retoque se escribe en cuatro líneas:

1. Objetivo en una frase.
2. Solo cambia: esta parte, descripción exacta.
3. Conserva estrictamente: cara e identidad, pelo, posición de lunares y joyas, postura, composición, ropa y utilería, fondo, dirección de la luz, gradación, grano.
4. Vuelve a escribir la parte que solo cambia, y cierra con «el resto idéntico».

Un tema por vez. **La cara es zona intocable**: no se remodela, no se embellece, no se alisa, no se adelgaza, no se cambia la edad, no se vuelve a iluminar — cambiar una chaqueta y acabar con la cara alisada es el accidente más frecuente.

**Estado nuevo, nombre nuevo; no se sobrescribe el archivo antiguo.** El nombrado según el `AGENTS.md` del proyecto (por defecto `personaje-estado-versión`); el día, la noche y la lluvia de un mismo lugar son cada uno un recurso.

## Ampliación profesional REM-2b — identidad de personaje y entorno

**Identidad por silueta primero**: cada personaje recurrente se reconoce por silueta y tres rasgos (forma, paleta propia, marca de utilería), antes que por detalle fino. Si tapando la cara no se distingue quién es, el diseño no está cerrado. Esta identidad es la que sobrevive a cambios de plano, modelo y sesión.

**Entorno como sistema reutilizable**: el lugar recurrente se diseña como conjunto coherente (geometría, luz propia, objetos ancla, desgaste) con estados declarados (día/noche/dañado) como variantes nombradas, no como imágenes sueltas parecidas. El ancla visual del lugar (una puerta, una máquina, una ventana) permite reorientar al espectador en un plano.

**Diseño para la reutilización**: un activo que se usará en tres episodios se prueba en tres condiciones (luz, escala, estado) antes de adoptarlo; el coste de esa prueba en S3 ahorra derivas en S5.

**Referencias honestas**: toda referencia visual externa se analiza por sistema (ver lightingAndColor) y se registra su procedencia en la ficha del activo; nunca se calca una obra protegida ni se presenta material generado como fotografía documental.

## Soberanía de referencias del usuario (política canónica REM-2b)

Esta sección es la **regla canónica** de referencias creativas del estudio; el Charter (§13) la fundamenta y los demás métodos la citan brevemente sin duplicarla. Resumen normativo: las referencias de skills, SOPs, plantillas y ejemplos nunca sustituyen a las referencias que el usuario indicó en el canvas; dentro del ámbito creativo mandan, en orden: instrucciones explícitas vigentes → referencias seleccionadas/asignadas/conectadas por el usuario para ese alcance → activos y decisiones aprobados → preferencias confirmadas del proyecto → metodologías de las skills → ejemplos/plantillas/defaults → criterio del agente solo en lo no definido. Nada de esto otorga autoridad operativa ni modifica seguridad, permisos, límites técnicos, autorizaciones de gasto o contratos de ejecución.

**Procedimiento obligatorio antes de crear, modificar o generar contenido que dependa de referencias** (con las herramientas nativas, sin editar el JSON del canvas):

1. Identifica el canvas y el alcance pertinente (producción, episodio, escena, plano, clip u operación).
2. Descubre los nodos relevantes y sus conexiones existentes (quién alimenta a quién, con qué puerto).
3. Lee el material y los parámetros necesarios de esos nodos.
4. Clasifica cada referencia: **activa** (conectada/asignada para este alcance), **alternativa** (disponible pero no asignada aquí), **candidata** (generada, aún no adoptada) o **histórica** (versión anterior; no manda salvo adopción explícita).
5. Determina la responsabilidad creativa de cada referencia activa (identidad, anatomía, estructura, espacio, estilo, iluminación, composición, movimiento, cámara, ritmo, narrativa, voz, música, sonido, datos o parámetros técnicos — una referencia puede controlar varias, pero solo las suyas).
6. Recupera las decisiones previamente aprobadas que afecten (adopciones, Cue Sheet, perfiles, production.json).
7. Consulta las skills pertinentes y **adapta** sus recomendaciones al material real del usuario (la skill propone; la referencia del usuario dispone).
8. Verifica el resultado preparado frente a esas referencias antes de producirlo: puertos y modos que el modelo soporta, conexiones conservadas, orden real de referencias, identificadores correctos en el prompt (`{{ref N}}` = la referencia N real, en su orden), y parámetros efectivos.

**Reglas de alcance y conflicto**: una referencia de estilo no altera automáticamente una identidad aprobada; no todo lo que existe en el canvas es referencia global; cuando el propósito de una referencia es inequívoco se continúa sin reconfirmaciones innecesarias; si existe una contradicción material no resoluble se pide únicamente la decisión creativa pendiente. Seleccionar un nodo no autoriza operaciones facturables.

**Materialización efectiva** (la referencia debe participar de verdad, no solo citarse): en imagen/vídeo se conservan conexiones, orden e identificadores, y nunca se afirma un uso que el proveedor no recibió; en Remotion se usan bindings/props reales y componentes adoptados; en audio se reutilizan grabaciones, perfiles y música indicados sin regenerar lo adoptado. Si el motor no soporta las referencias necesarias se informa de la limitación y solo se usa alternativa compatible dentro del alcance autorizado — jamás se descartan ni sustituyen referencias en silencio.
