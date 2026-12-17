# Segmentación y montaje

Se usa en S0 para estimar duraciones y en S4 al desglosar el storyboard: cuántas piezas hay que generar de una historia, cuántos planos lleva cada pieza, en qué segundo se corta y cómo se enlazan entre piezas. Cómo se decide la imagen de cada plano y cómo se ordenan los bloques no entra en este archivo.

## 1. Primero juzga la forma

Cuántos acciones da el usuario: una = **plano único**; hay ida y vuelta de diálogo = **escena**; hay inicio, desarrollo, nudo y desenlace = **segmento**. Si la forma se juzga mal, todo lo demás es retrabajo.

## 2. Estimar duración y número de piezas

**Duración = suma de elementos + máximo de los paralelos + enganches en serie**; no es número de caracteres por un coeficiente. Estima cinco elementos: decir el diálogo, completar la acción, reconocer la información en cuadro, pausa de reacción, transición. Los tramos que se hacen mientras se habla toman el máximo; los que exigen ver antes de reaccionar se suman en serie.

> Ejemplo de cálculo: el diálogo necesita 12 segundos, el sellar de caja mientras se habla ocupa 8 segundos, el tramo paralelo cuenta 12; después leer el sello 4 segundos, reacción 2, transición 2, unos 20 segundos en total. Si el sellar debe esperar a que termine el diálogo, se suma en serie.

Cuando solo hay sinopsis sin detalles, estima el intervalo por tiempos visibles (cada `△` y cada frase de diálogo cuentan como un tiempo): 60 segundos, unos 12–24 tiempos; 90 segundos, 18–36; 120 segundos, 24–48; indica los supuestos.

Cuatro duraciones se registran por separado y no se derivan una de otra: el tiempo que necesita la trama, el límite por generación del modelo, la duración total del material generado y la duración del montaje final.

**Primero el storyboard completo de la episodio, luego el reparto en piezas.** Estima los segundos de cada plano escena por escena y escríbelo como storyboard completo; después reparte en piezas según el límite por generación; no fijes primero «6 piezas × 15 segundos» y luego rellenes el contenido por igual.

**Cuando el storyboard esté escrito, suma plano por plano y comprueba la duración total una vez.** Si difiere en más de un diez por cuento de la duración del episodio fijada, borra o fusiona planos en el momento; no lo dejes para corregir al escribir los prompts. Cuando el reparto esté fijo, vuelve a la tabla de recursos y cambia los ítems que estaban «pendientes de número de piezas».

**Número de piezas = ⌈duración total ÷ límite por generación⌉.** El límite por generación según la capacidad del modelo usado (lo que indique la interfaz de la plataforma o la documentación del modelo); al cambiar de modelo solo cambia el límite, la fórmula no. Esta es la fórmula del presupuesto, no de la calidad: solo responde «cuántas veces hay que generar», no «en cuántos trozos cortar».

- Las primeras n−1 piezas se llenan hasta el límite; la última se lleva el resto; si el resto es más corto que el mínimo por generación del modelo (normalmente 4 segundos), cámbialo a reparto por igual.
- Solo se divide en el límite: 70 segundos con límite de 30 es 30 + 30 + 10; no se parte en 25 + 25 + 20 — un corte de más es una reconstrucción de mundo de más.
- Cuando no se llena el límite, rellena con contenido real: contrapicado, inserción de detalles, cobertura de ambiente, breves pausas de ritmo; no acelerando o ralentizando la acción.
- La duración de generación se pone a la longitud que esta pieza necesita de verdad; los cambios de plano se escriben en el cuerpo; no se apoya en el interruptor automático de multiplano de la plataforma.

| Duración total | Límite por generación | Piezas | Cada una |
|---|---|---|---|
| 15 segundos (tres planos de 4 + 5 + 6) | 15 segundos | 1 | 15 segundos, tres planos con dos cortes secos |
| 70 segundos | 30 segundos | 3 | 30 + 30 + 10 |
| 90 segundos | 15 segundos | 6 | 6 × 15 |

Trocear los tres planos de una misma escena en tres cortos independientes cuesta tres reinicios, tres reajustes de luz y tres cambios de cara.

## 3. El clip es la unidad de generación; el plano es la unidad de visualización

La escena sostiene la acción continua; el clip es una generación; el plano es la unidad de visualización dentro del clip. Un clip puede llevar varios planos, con un solo prompt, un nodo de vídeo y una generación; no se crea un nodo por cada fila de la tabla de storyboard.

**Los límites del clip se eligen en estos cuatro sitios**: resultado de la acción, reacción a la turno de habla, revelación de información, cambio de objetivo de fase. No rellenes mecánicamente el límite del modelo; los intercambios completos, los contactos o las reacciones decisivas se mantienen en una generación en lo posible.

> Ejemplo: A deja la carta sobre la mesa, B la lee y levanta la mirada — el primer clip termina después de que B termine de leer y levante la mirada; el segundo empieza desde ese estado ya alcanzado. Cortar en «la mano acaba de tocar la carta» y que el siguiente clip aparezca de la nada ya leído es el ejemplo contrario.

**El storyboard textual baja a texto y número de plano; el storyboard visual es un entregable distinto** (definición canónica en `visualStoryboard.md`): viñetas/fotogramas clave de planificación que se presentan antes de la realización definitiva del alcance y se materializan en el canvas. No confundir ambos planos: la entrada de la generación directa con varias referencias son imágenes de recursos más texto, y producir una imagen de **fotograma inicial** por clip como entrada de generación solo procede cuando el modo del modelo lo requiere (`singleImage`, inicial/final) — eso es una entrada técnica, no la previsualización. Que el modelo no necesite fotograma inicial no elimina el storyboard visual de planificación, ni una viñeta de planificación se convierte en fotograma inicial si el destino no la consume como tal.

## 4. Ficha de plano: qué debe poder responder cada plano

Un plano rellena cuatro columnas:

| Columna | Contenido |
|---|---|
| Material | Lugar, interior/exterior, hora, todas las personas en cuadro y su estado, utilería, acción en 1–3 frases, texto original del diálogo, segundos |
| Puesta en escena | El objetivo de este plano (una frase); la tarea (qué hizo el personaje para conseguir lo que quiere, un verbo: interrogar, desenmascarar, humillar); el cambio (qué cambió del principio al fin); el movimiento de actores; la actuación |
| Cámara | Tamaño de plano, focal, posición, movimiento |
| Edición | Segundos del punto de corte, relación con los planos anterior y siguiente |

Material y cámara se rellenan con el material a mano; **que la puesta en escena no se rellene es el problema de verdad** — si falta el objetivo o la tarea, ese prompt no se podrá escribir de seguro.

- **Cada plano debe poder responder «qué cambió»**: una frase al inicio y una al final; si las dos son iguales, bórralo.
- **Un hablante, un punto de división**: un plano, una persona, una frase de diálogo; la respuesta va en el siguiente plano. Dos que dialogan van en contrapicado: las dos posiciones de cámara se escriben en la tabla de cortes de la misma pieza, no dos frases de diálogo metidas en el mismo plano.

## 5. Hay contenidos que se cambian en el contenido, no en el prompt

Si el modelo no puede filmarlo, no es que la redacción sea mala. Cuatro tipos se cambian ya en el storyboard:

- **La acción de transición se convierte en estado**: «en pleno lanzamiento, el brazo ya extendido, el peso transferido a la pierna delantera» funciona; «meter la mano en el bolso, sacar, levantar» se derrumba.
- **Dos acciones grandes en un plano se dividen**: forzar la puerta va en un plano aparte, al principio de la cadena de acciones; el acercamiento abre otro plano; si no, la persona llega a la puerta y se queda atascada.
- **El total de acciones no supera la duración disponible**: meter 20 segundos de acción en 8 se comprimirá inevitablemente a garabato.
- **Más de 15 personas en cuadro cambia de redacción**: la multitud se convierte en un recurso, con unos cuantos secundarios en primer plano; escribe «bordes de la imagen llenos de cuerpos», no el número de personas.

## 6. Plano único o multiplano

Primero pregunta «¿se puede rodar con una sola posición de cámara?». Si se puede, y no hay ninguna de las razones de abajo, es plano único.

Razones para pasar a multiplano: el usuario pide cortes o montaje; planos de inserción y contrapicado; una posición de cámara no cabe esta acción; un detalle clave necesita primer plano; dos reacciones simultáneas deben verse desde ángulos distintos; una escena necesita a la vez geografía, reacción y detalle; montaje de avance, fragmentado, recuerdo, sueño, impacto, al ritmo. «Quiero que quede bonito al cortar» no cuenta; «impacto» y «al ritmo» también deben apuntar a segundos y acciones concretos.

El multiplano se escribe en la misma pieza, con cortes internos; no se divide en varias generaciones — dividirlo es un mundo nuevo cada vez.

## 7. Disciplina de los puntos de corte

- **Todos los puntos de corte se listan completos, con segundos absolutos**: «corte seco en el segundo 0.0 / 3.5 / 6.5». Cada segundo fuera de la tabla lo inventará el modelo. Añade al final una frase de bloqueo: «cada cambio de cámara está en esta tabla de cortes y se materializa por segundos».
- **Córtese en mitad de la acción, en el fotograma en que la acción no ha terminado**; si se corta en un punto estático, el espectador ve un «salto». En episodios de cadena, el plano de corte final del episodio se detiene en el estado de pico del suspense (como la mano suspendida en el aire a punto de caer, la verdad asomando a medias, las pupilas contraídas y congeladas, manteniendo esa postura 0,5 segundos antes del final para dejar margen de montaje); no se escribe un remate que desinfla; el plano de corte final clave conviene separarlo de las transiciones anteriores al repartir en piezas, para poder retocar por separado la fuerza del gancho.
- **En cada pieza se dejan 0,5 segundos al principio y al final**: la acción empieza 0,5 segundos después y termina 0,5 segundos antes; para el montaje.
- En el cuerpo no se describen los cortes con «y luego / a continuación / después»; fundidos, disolvencias y efectos de transición no se escriben ninguno; solo cortes secos.

## 8. Estado inicial: en el segundo 0 todo el mundo debe estar

Si no clavas el estado inicial, el modelo primero gastará presupuesto en un bonito plano vacío y luego hará que los personajes lleguen tarde y aparezcan en posiciones aleatorias. Cada pieza lleva un párrafo de **estado de apertura**: todas las personas ya presentes y colocadas, quién está dónde, hacia dónde mira, qué llevan en las manos, qué ya se está moviendo; y cierra con una frase de bloqueo: «todos los sujetos están colocados; a partir de aquí nadie más entra en cuadro.» (Cuando la trama pide que alguien entre en cuadro, escribe el segundo y la dirección de entrada.)

- El primer plano del multiplano puede hacer 0,5–1 segundo de colocación: un encuadre más amplio, todo el mundo en posición, sin diálogo y sin acción. En ese segundo no va diálogo.
- Cuando continúa de la escena anterior, escribe el final de la frase anterior de la escena al principio de este párrafo; así los labios y el tono enlazan.
- Con una sola persona y sin colaboración basta el texto; con varias personas colaborando o cuando haya que reproducir el movimiento de actores, puede sacarse una plantilla de posiciones sobre fondo blanco (solo personajes y leyenda, sin cuadrícula de fondo). Es un esquema, no un fotograma inicial; no sirve como referencia de escena.

## 9. Continuidad entre piezas

**Cada pieza es un archivo sellado**: el modelo no recuerda la pieza anterior. Al dividir en varias, en cada pieza se reescriben dirección de luz, cámara, ropa, heridas, utilería y orientación; nunca se escriben palabras que apunten al contexto como «siguiendo la pieza anterior», «ídem» o «continúa».

El estado inicial de la pieza siguiente se verifica con **el final real del clip adoptado** en siete puntos: posición, orientación, objetos en las manos, progreso de la acción, cambios de estado, información conocida, sonido persistente. Cuando aún no hay vídeo real, puedes escribir el estado inicial y final previsto según el guion, indicando que es un plan.

**Cada corte rinde cuentas una vez**, rellenando según el grupo afectado:

| Grupo | Comprobación |
|---|---|
| Personas | Quién está presente, objetivo de la mirada, relación izquierda-derecha, progreso emocional |
| Lugar | Geografía de la escena, dirección en pantalla, dirección de la luz |
| Objetos y estado | Ropa, heridas, utilería, estado de las manos, sangre/nieve/barro/sudor/fuego/humo, estado de los objetos |
| Prohibiciones | Reinicio de la acción, teletransporte, cambio de distancias a puntos de referencia sin motivo, personas u objetos de más tras el corte |

Cada plano pasa además cinco frases de bloqueo: ocupación del primer fotograma (qué hay ya en el primer fotograma tras el corte), quién está a qué lado y a qué distancia de quién, mirada y orientación del cuerpo, distancia a puntos de referencia fijos, qué debe seguir sin cambios después del corte. **La proximidad a puntos de referencia se escribe aparte**: atar a la persona al marco de la puerta, al pilar o al borde de la mesa sirve para sujetar a toda la persona junto con el espacio cuando se desplaza.

Usar el último fotograma de la pieza anterior como el primero de la siguiente (relevo de fotograma final) es una práctica condicional, no por defecto: solo cuando después de dividir de verdad no se puede continuar y el empalme es en primer plano; en empalmes de plano amplio, en su lugar reescribe la dirección de luz y la geometría.

## 10. Las constantes van primero

Lo que en dos o más prompts debe ser idéntico, se escribe como constante literal en el nivel del proyecto antes de empezar: descripción de apariencia, mapa espacial, contrato de iluminación, timbre, frases de bloqueo habituales (el estilo visual no entra en los prompts de vídeo; lo aportan las imágenes de referencia). El criterio es solo uno: debe ser idéntico en dos planos o más. Lo que no puedas responder no entra como constante.

La constante se escribe en una posición fija — el nodo de texto de constantes en el lienzo o el archivo de estado del proyecto; no en el AGENTS.md (ahí solo van estilo y preferencias); en cada plano solo se cambian la acción, la línea de tiempo, la cámara, la vista y los bloqueos propios de ese plano; lo demás se pega literal. Cambiar la redacción es hacer que el modelo muestree de nuevo: si la ropa, el color de pelo o el acento del mismo personaje en dos planos adyacentes difieren sutilmente, el espectador no sabrá decir qué le raya, solo sentirá «no es la misma película».

## 11. Continuidad musical entre piezas

El tema asociado a una secuencia (ver `musicalDirection.md`) se anota en la ficha de plano como constante cuando debe repetirse idéntico: descripción literal del motivo, no una paráfrasis por plano. Un corte no reinicia la música por defecto: si el cue cruza el empalme, la Cue Sheet lo declara con el mismo `themeId` y las entradas/salidas correspondientes; si el corte debe cortar también la música, se escribe como decisión (silencio intencionado o corte seco), no como accidente del montaje. Cambiar el orden de piezas en montaje actualiza los tiempos previstos de la Cue Sheet; no regenera ninguna composición.

## Ampliación profesional REM-2b — selección, ritmo y contraste en montaje

**Seleccionar es cortar con criterio**: ante alternativas de un mismo plano/clip, se elige por (1) claridad de la acción, (2) continuidad con vecinos, (3) emoción legible, (4) coste ya incurrido — nunca por coste solo (lo caro no se queda por haber costado: se queda si funciona; lo adoptado en S3 no se regenera por capricho).

**Ritmo por acción, no por metrónomo**: el corte llega cuando la acción completa su gesto o cuando la información cambia; duraciones de plano uniformes delatan montaje mecánico. Alterna densidad y respiro: tras el plano más informativo, uno de consecuencias.

**Contraste deliberado**: tamaño de plano, luz, sonido y velocidad varían por contraste cuando el contenido cambia de fase; la uniformidad sostenida solo sirve a la monotonía contemplativa declarada.

**Transiciones justificadas**: corte seco (decisión, impacto), fundido (tiempo, memoria), xfade corto (viaje continuo entre clips programáticos). Cada transición declara su motivo en el storyboard; la que no lo tiene, es corte.

**Control de calidad de montaje (S7)**: duración real medida contra declarada, sincronía narración-imagen en muestreo, continuidad de posiciones entre clips vecinos, y audio (original conservado o separado según política). Todo defecto se corrige en su capa: remontar no regenera clips, remezclar no remonta.
