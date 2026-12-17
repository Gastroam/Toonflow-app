# Luz y color

Método de luz y color compartido entre recursos y planos: en cuántas capas se divide el color, de dónde viene la luz, cómo se escribe en el prompt y cómo no salta entre planos.

El texto de estilo visual congelado en el `AGENTS.md` del proyecto gobierna «cómo es esta película»; este archivo gobierna «cómo caen la luz y el color de este plano dentro del estilo visual»; no cambia el estilo visual.

## 1. Tres capas por separado: color propio, iluminación recibida, gradación final

| Capa | Decide | Dónde se escribe |
|---|---|---|
| Color propio y superficie del recurso | Color, textura, rugosidad o transparencia inherentes de ropa, pelo, paredes, utilería | Anclas y elementos a conservar del recurso |
| Luz de entorno y respuesta del material | De dónde viene la luz, dónde llega, relación de luz-sombra; cómo refleja o deja pasar la luz una misma superficie | Estado del escenario, espacio e iluminación del plano |
| Procesado final del color | Balance de blancos, desvío de color global, relación luz-sombra y saturación, contraste, textura | Texto de estilo visual en la imagen de recursos (lo aporta la imagen de referencia al vídeo) + bloque de estilo del plano |

**Primero se fija el color propio, después se lee la hora y la fuente de luz real, y solo al final se decide el color global.** Una camisa blanca puede verse cálida bajo una lámpara cálida, pero el recurso sigue siendo blanco; no escribas el azul de la referencia nocturna como color propio de la ropa. El procesado frío-cálido de postproducción no puede inventar una ventana ni cambiar un evento de encendido de luces; un cambio real de luz no obliga a teñir toda la ropa y el tono de piel del mismo color.

En un plano, las tres capas componen un juego de descripciones compatibles; no se entregan dos instrucciones de luz y gradación que compitan.

## 2. Primero la tarea de visualización, después el medio

«Tacto cinematográfico», «opresión», «calidez» son solo direcciones; hay que reescribirlas como tarea de visualización: «primero ver que ella aprieta el sobre, después darse cuenta de que hay alguien detrás de la puerta». Los hechos de la trama (hora, clima, evento de encendido de luces, color de identificación del personaje, estructura espacial) no pueden ser reescritos por palabras de estilo.

Primero decide qué relación tiene la luz y el color con la emoción de la trama: acompañar la emoción de base, usar una imagen cotidiana luminosa en contraste con la corriente oculta (por ejemplo, toda la familia comiendo en una cocina cálida y luminosa mientras alguien mete la notificación de expulsión en el bolso bajo la mesa), mantenerse contenido y neutro, o entrar en la percepción subjetiva del personaje. **No se aplican filtros por emoción** — no se ilumina en rojo porque haya una pelea, no se tiñe de azul porque haya tristeza, y mucho menos cambiar el tono con cada frase en la misma escena. Después, según el problema de imagen, elige el medio:

- **La información necesaria no se distingue** → primero trabaja la luz-sombra: ¿manos, cara y objetos se mezclan con el fondo en el mismo tono?; ajusta el contraste local, la densidad de las sombras o las transiciones de altas luces; no subas por igual el contraste de toda la imagen. Cuando la sombra lleva desvío de color, separa «oscuridad» y «desvío» (como «conserva la oscuridad bajo el armario, reduce el desvío verdoso frío sobre el latón»); subir demasiado el negro diluye los contornos; aplastar demasiado las altas luces se come el brillo propio de la lámpara.
- **Se ve bien pero el foco está mal** → trabaja la competencia de color: encuentra la mancha de color que roba la atención, baja la saturación del fondo, o aleja unos pocos colores existentes del color principal; también se puede resolver con la composición. Los colores principal y secundario gobiernan la proporción y el contraste en la imagen; no es cambiar de ropa al personaje de un momento a otro; si solo ajustas una zona, escribe su alcance y no te lleves el tono de piel ni el color de identificación.
- **Un plano normal, pero cambia de color entre planos** → busca una referencia común: el comportamiento de un mismo material bajo una luz parecida, para distinguir un cambio real de fuente de luz de una deriva del balance de blancos. Para lo frío-cálido, primero fija qué color muestra en la imagen un objeto gris neutro o blanco; después habla del desvío global; no tomes la temperatura de color de la lámpara como el balance de blancos de la pieza.

Cada elección se cierra con una frase verificable: «las herramientas en la oscuridad se distinguen, la zona cálida y luminosa del armario se conserva, el envoltorio rojo del fondo reduce su presencia». Cuando hay que añadir densidad de tonos medios, grano o suavizado, primero confirma que no tapa la acción, el texto de la imagen ni las diferencias de material.

## 3. Los seis pasos de la iluminación

1. **Busca las bases**: ventanas, puertas, lámparas, fuego, objetos luminosos y su estado de encendido ya existentes; cuando se pueda inferir razonablemente una fuente fuera de cuadro, márcala como propuesta.
2. **Fija el foco de visualización**: en este momento hay que reconocer la cara, las manos, el contorno de la acción, la salida u el objeto — no es que siempre la cara esté más luminosa.
3. **Organiza la luz-sombra**: zona luminosa principal, oscuridades necesarias, capas del fondo; los detalles sin relación pueden retroceder.
4. **Elige duro o suave**: proyección nítida o división fuerte de volumen → borde duro; transición suave → borde suave.
5. **Comprueba la coherencia espacial**: la dirección con anclas reales como lado de la ventana, detrás de la puerta, cerca de la lámpara de mesa; al cambiar de cámara no muevas la fuente de luz al otro lado.
6. **Comprueba el rango de acción**: la persona pasa de la luz a la oscuridad; la iluminación cambia con la posición; abrir la puerta, obstruir y apagar la luz tienen orden y estado final. Si después de apagar la luz hay que ver claramente una acción (como meter la llave en el cajón), primero mira si en el espacio ya hay base como luz por la rendija o farola de la ventana, o mueve la acción antes de apagar; no añadas de la nada una ventana o una luna en el prompt para salvarte.

La luz principal da forma; la luz de entorno o de rebote conserva la información de las sombras; si se añade luz separadora, lo decide la legibilidad; no se usa por defecto el esquema de tres luces. Un personaje oscuro no necesariamente necesita luz de contorno; se puede distinguir con luminosidad del fondo, postura o espacio en blanco. Poca luz no es igual que aplastar a negro por igual; poco contraste no es igual que toda la imagen igual de luminosa; la dureza o suavidad de la luz se mira en la transición del borde de la sombra, no se sustituye por frío-cálido ni por luz-sombra, y «luz suave» no es la receta obligatoria de una escena alegre.

## 4. Contrato de iluminación: los ocho ítems que entran al prompt

Los seis pasos son la idea; al escribir el bloque de iluminación del prompt de vídeo, escribe los ocho ítems completos:

| Ítem | Ejemplo de escritura |
|---|---|
| Fuente principal | Luz de día nublado desde la ventana / lámpara de mesa de filamento encima de la mesa |
| Dirección | Desde la trasera derecha de la imagen, elevación aprox. 8°, sombra hacia la delantera izquierda |
| En qué lado de la luz está la cámara | Cámara en el lado oscuro (contraluz) / cámara en el lado luminoso (luz frontal) |
| Caras iluminada y en sombra del sujeto | La mitad izquierda de la cara en luz, la derecha hundida en sombra |
| Luminosidad del fondo | El fondo una parada más luminoso que el sujeto / fondo oscurecido hasta dejar solo el contorno |
| Prioridad de exposición | Exponer según la ventana, permitir que la cara entre en sombra profunda / exponer según la cara |
| Altas luces permitidas | Lista: bordes de acera mojada, borde de tubo metálico, un destello en los ojos |
| Relación luz-sombra | La cara iluminada y la oscura en aprox. 2:1 (suave) o 4:1 (fuerte) |

- **La temperatura de color se escribe con números**: luz principal 3400K, luz de día de la sombra 6800K, lámpara de sodio aprox. 2000K (según la fuente real). Doble temperatura en la misma escena (luz cálida de interior más luz fría de día por la ventana) escribe qué lado ilumina cada una y dónde está la transición de frontera.
- **La luz-sombra se escribe como razón**: solo escribir «alto contraste» es no haber escrito nada.
- **Da grosor a los ocho ítems**: el bloque de iluminación de un prompt de vídeo suele ocupar un párrafo completo (si solo escribes «atardecer, contraluz, muy cálido», sale luz plana más una capa de filtro naranja).
- **La iluminación a prevenir** (luz plana, relleno de belleza, luz principal de estudio, altas luces de plástico) no cuenta entre los ocho y no entra en el cuerpo descriptivo de iluminación: primero se clava con estado positivo en el bloque de iluminación («la cara se queda en sombra profunda, solo la luz de contorno y el rebote del suelo muestran detalle; toda la luz viene de fuentes visibles en cuadro; las altas luces solo caen en superficies mojadas reales y bordes metálicos»); cuando haga falta un límite negativo, va en la posición de restricciones y nunca se contradice a sí misma (a la vez silueta y «todas las caras claramente visibles» en el bloqueo).
- **Una dirección de luz por escena**, también en los contrapicados: el criterio es si en el contrapicado la fuente de luz sigue en el mismo lado del espacio. El contrapicado cambia la dirección de observación; la luz no cambia respecto de los puntos de referencia de la habitación, pero respecto de la cámara y la izquierda/derecha de la imagen hay que recalcularla (en la toma frontal la luz de la ventana llega desde la izquierda de la imagen y le ilumina la cara izquierda; en el contrapicado mirando al otro, esa misma ventana está a la derecha de la imagen e ilumina la cara derecha del otro); no copies mecánicamente «cara izquierda iluminada» al contrapicado.
- **El activo estático y el vídeo dinámico van por carriles distintos**: en la imagen de recurso se puede anclar la textura con nombres de cuerpo, lente o película; el modelo de vídeo apenas responde a palabras de equipo; la iluminación y la textura se escriben siempre como resultados visibles en la imagen (luz-sombra, temperatura, caída y altas luces). El grano y la textura en una sola línea; apilar tres líneas peleará con la textura propia del modelo.

**El modelo tiene un fuerte a priori de relleno de luz**: si no escribes la prioridad de exposición, la cara se rellenará sí o sí. Si quieres contraluz, escríbelo a fuego:

> El sujeto está siempre entre la cámara y el fondo más luminoso; la cámara en el lado en sombra del sujeto. Exponer según el fondo; la cara se queda en sombra profunda, detallada solo por luz de contorno, brillos húmedos y un destello en los ojos. Lo que sostiene la imagen es la silueta y el contorno.

Si la versión anterior aún sale con luz plana y cara rellenada, en la versión siguiente añade en la prioridad de exposición un bloqueo duro: **«Todo el plano expone según el contraluz y la zona luminosa del fondo; sin relleno para la cara; se permite que la cara se hunda en sombra profunda apretada, sosteniendo la imagen con silueta y línea de contorno.»**

Si quieres luz natural de poca intensidad:

> Solo luz natural: [hora / fuente], oscura y fría, sombras profundas, caída real, contraste fuerte, conjunto en registro bajo levemente subexpuesto. Cada fuente es pequeña y se queda en su propio rango; la luz solo cae en la escena.

## 5. Proporción de color y paleta

- La paleta se escribe como **proporción + nombre real de color**: «seis décimas de ocre cálido, tres de carbón profundo, una de rojo óxido»; no se escribe «paleta de ambiente». Las proporciones se extraen del estilo visual confirmado, la plantilla del escenario o la imagen de referencia; no se inventa una proporción nueva en cada plano para pelear con el color propio del recurso.
- La habitual 60:30:10: color principal / secundario / de énfasis. El color de énfasis va solo a la mirada que el espectador debe echar.
- Al unificar la gradación entre láminas y planos, escribe una frase de relación, no una cadena de adjetivos: «baja saturación, dominado por grises fríos, [elemento cálido] es el único contraste cálido, sombras apretadas, gradación natural contenida, contraste suave bajo». Esta frase pertenece al ámbito del estilo visual y ya debería estar en el texto de estilo visual; en el plano solo se añade la proporción de ese plano.
- Cuando el usuario aún no ha fijado la tendencia de luz y color, puedes elegir dos o tres direcciones de las cuatro relaciones básicas para que las compare: **jerarquía natural contenida** (desvío de color contenido, la composición y la acción captan el foco), **altas luces y tonos medios suaves** (mantén a raya los brillos punzantes y el contraste duro sin perder contornos en blanco), **separación frío-cálido limitada** (la diferencia de color de las fuentes existentes saca al sujeto del fondo sin pintar todas las noches de cian-naranja), **pocas zonas luminosas con sombras densas** (cuenta la historia con fuerte contorno y orden de obstrucción sin comerse la acción imprescindible). Una vez elegida la relación principal, añade un poco de textura; no apiles a la vez desvanecido, grano fuerte, resplandor intenso y enfoque nítido.
- Evita que «una palabra empuje el tono al cómic»: acótala por los dos extremos y di qué es cada extremo («realista hasta poder ver los poros, pero sin el gris del documental frío»).

## 6. El objeto de control según el medio

| Medio | Control prioritario | Uso indebido frecuente |
|---|---|---|
| 2D pintado plano / celuloide | Color principal del personaje, línea de dibujo, forma y borde de las manchas de sombra, jerarquía de luminosidad sujeto-fondo | Añadir dispersión real de piel, reflejos complejos, degradados aleatorios; hacerlo plástico estereoscópico |
| 2D acuarela / pintura | Fusión de manchas de color, dureza de bordes, consistencia de papel o pincelada, contornos clave claros | Tomar la línea negra dura y la sombra de borde duro como requisito de todo 2D |
| 3D (estilizado o realista) | Volumen, relaciones de fuente de luz, color de rebote, rugosidad y brillos, transparencia necesaria | Un mismo brillo en todos los materiales; añadir niebla, profundidad de campo o luz de contorno sin base |
| Imagen real | Relaciones de exposición, fuentes creíbles, diferencias de tono de piel, reconocimiento de ropa, transiciones de altas luces | Alisar la piel, unificar el tono de piel, tapar contradicciones de iluminación con filtros pesados |

En 2D, primero mira si al reducir las manchas de color siguen separándose; la línea puede ser negra, de color o debilitada; el área y el borde de las manchas de sombra deben ser estables entre planos; cuando la luz ambiente tiñe el tono, debe seguir reconociéndose el color principal del personaje. En el drama animado no realista, ante estallidos de poder intensos, auras oscuras o impacto emocional fuerte, prioriza aumentar el contraste de área de manchas de luz-sombra, profundizar la sombra de borde duro o recortar un fondo monocromo de alto contraste, con un borde de contorno de color vivo o un punto de brillo local como ancla; no apliques la dispersión suave del 3D realista ni dejes que el brillo borre rasgos y línea de dibujo. En 3D, primero mira las diferencias de material: la tela mate y el metal no deberían tener el mismo brillo; lo transparente no es un opaco aclarado; la transparencia solo para pieles, cera y hojas finas. Niebla, profundidad de campo y resplandor solo cuando hayan base y no tapen información. En la dirección realista, conserva las diferencias de tono de piel de cada persona; no pintes todas las caras de la escena del mismo rosa-anaranjado.

## 7. Estable dentro de la escena, con base para cambiar entre escenas

Primero fija la base común: textura de medio, relaciones de color global, rango de luz-sombra, protección de recursos; después adapta según día-noche e interior-exterior. Un mismo lugar en el mismo estado de tiempo hereda la misma base; las subzonas y los contrapicados no abren un estilo nuevo.

Lo que se unifica entre escenas es la relación y el método de procesado, no que todas las escenas tengan la misma luminosidad. Cuando haga falta cambiar, escribe «detonante → estado inicial → proceso visible → estado final → alcance de impacto» y distingue el evento real de fuente de luz de la expresión subjetivada. Cuando un mismo espacio se divide en varios clips consecutivos, el estado inicial del clip siguiente debe heredar el estado de iluminación ya vigente al final del anterior (si en el primer clip el personaje entra bajo una luz roja de emergencia, el segundo clip debe conservar en su apertura la proyección roja y la posición de las sombras; no se reinicia a la luz neutra de la entrada del pasillo ni se reescribe el color propio de la puerta como puerta roja; si la luz se apaga a mitad de camino, escribe el momento del apagado y el origen de la luz residual).

Los clips adyacentes se verifican con **el resultado real adoptado**: luminosidad, frío-cálido, sombras y estado de las fuentes; no solo los parámetros planificados. Al combinar rodaje real o material existente con planos generados de relleno, el relleno copia directamente de lo existente la dirección de la luz principal, la temperatura, la densidad de sombras y el grano; no empieces de cero.

## 8. Si hay problema, primero localiza la capa

- El color propio se cambió mal → vuelve al diseño de recursos.
- La dirección no es correcta → revisa el espacio y la iluminación recibida.
- El desvío de color global no es correcto → ajusta el bloque de estilo.

No rehagas las tres capas enteras en cuanto aparezca un problema.

| Síntoma | Causa | Arreglo |
|---|---|---|
| Luz plana, cara rellenada | A priori de relleno, prioridad de exposición no escrita | Escribe a fuego la prioridad de exposición y permite que la cara entre en sombra profunda; si sigue plana, cambia a composición contraluz |
| Sin negro real | Prioridad de exposición y luminosidad del fondo ausentes | Escribe completos los ocho ítems del contrato de iluminación |
| Cuerpo entero aceitoso, altas luces por todas partes | Las altas luces no se enumeraron | Solo se permiten las altas luces listadas |
| La dirección de luz cambia entre planos y los contrapicados parecen dos platós | La luz no se trató como hecho físico continuo, o no se recalculó izquierda/derecha en el contrapicado | Una dirección de luz espacial por escena; en el contrapicado, según los puntos de referencia, recalcula en qué lado de la imagen está la luz y qué mitad de la cara ilumina |
| Diferencias de luz-sombra aleatorias | «alto contraste» es solo un adjetivo | Escribe la razón (como 2:1, 4:1) |
| Direcciones de sombra en conflicto, o una noche de lluvia con temperatura de mediodía o luz de fuego fría y blanca | Dirección y temperatura de la fuente sin atar a una fuente física concreta | Escribe para la única luz principal su lateral, elevación a la que cae la sombra y el valor de temperatura en K concreto |
| Persona y fondo pegados, sin profundidad | Sujeto y fondo con luminosidad parecida y tonos próximos | Separa los niveles de luminosidad (fondo luminoso, persona oscurecida como silueta; o fondo oscuro, lado iluminado aclarado) |
| La gradación y la imagen de referencia van por separado y el color principal salta en cada plano | La proporción 60:30:10 se inventó sin referencia | Extrae las proporciones de principal y secundario de las láminas adoptadas y del estilo visual; reutilízalas entre planos |
| Grano tan pesado como ruido | Textura apilada | Déjalo en una sola línea |
| Dos interiores lujosos parecen el mismo set | Se distinguió solo por «lujo» | Distingue por oficio y época: envejecido contra pulido |
| Cada plano lo arrastra a la actualidad | La época solo es escenario, no regla | La época se escribe como regla y entra al estilo visual y a cada lámina |

## 9. Cuándo se pueden escribir valores numéricos

Los valores numéricos llevan objeto de aplicación, unidad y referencia; «contraste 70» no está definido y no se puede reutilizar entre programas. Un valor de color debe indicar si es desvío de sombra, color propio del recurso o color de luz. La temperatura de color de la fuente, el balance de blancos de la cámara y el frío-cálido final de la imagen son tres conceptos; no se derivan unos de otros. Cuando el 2D pintado plano no tiene modelo de luz real, escribe directamente «tendencia fría / cálida»; no inventes una temperatura de color por cada mancha de color.

Los parámetros del prompt son descripciones objetivo; con ellos no se puede afirmar que la salida ya cumple; la aceptación se mira en la imagen real.

## Ampliación profesional REM-2b — identidad cromática y análisis de referencias

**Identidad cromática de producción (S1)**: paleta acotada con roles (base, acento, peligro/error, memoria), fijada una vez y reutilizada entre recursos y planos; el acento se reserva a lo narrativamente caliente (peligro, deseo, decisión) para que su aparición signifique. Cambiar la paleta a mitad de producción es cambiar el estilo visual: decisión de S1, no de un plano.

**Análisis de referencias sin copiar**: de una referencia se extrae sistema (de dónde viene la luz, qué contraste domina, qué temperatura ordena) y se descarta su firma reconocible. Prohibido reproducir el encuadre-imagen de una obra concreta; permitido —y útil— heredar su lógica de luz.

**Color como continuidad**: entre planos del mismo espacio, la temperatura y el contraste no saltan sin causa (hora, fuente, estado emocional declarado). El salto cromático es un corte narrativo: se decide, no ocurre por deriva entre generaciones.
