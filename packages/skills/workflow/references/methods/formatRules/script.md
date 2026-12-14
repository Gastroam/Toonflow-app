# Formato de guion

El guion es para actores, dirección y producción; no es el storyboard. Solo escribe lo que se **ve y se oye**; no escribas posición de cámara, focal, movimiento ni puntos de corte — eso pertenece al diseño de planos. Este archivo solo se ocupa del formato y del autochequeo de entrega; no de si la escena está bien escrita.

## 1. Estructura general

```text
Episodio 1

1-1 Noche·Exterior Bajo el edificio
Personajes: Chen, Zhou
△Chen dobla el sobre por la mitad y lo vuelve a meter en el bolsillo.
Zhou: Llevas tres horas esperando solo para decirme que no hay.
△Chen se quita la mano del bolsillo y se gira a pulsar el ascensor.
Chen: Lo que dije es que este dinero no se puede darte delante de ti.

En escena: Chen, Zhou
```

| Nivel | Cómo se escribe | Función |
|---|---|---|
| Episodio | `Episodio 1` en una línea aparte | Divide los episodios |
| Escena | `1-1 Noche·Exterior Bajo el edificio` | Número de escena + hora + interior/exterior + lugar |
| Línea de personajes | `Personajes: Chen, Zhou` | Quién sale de verdad en esta escena |
| Línea de acción | `△…` | Acciones y reacciones visibles y útiles |
| Línea de diálogo | `Chen: …` | Nombre del personaje + dos puntos + diálogo |
| Final de escena | `En escena: Chen, Zhou` | Resumen para producción |

Si después del cuerpo del guion hay que poner notas, empieza una línea nueva con `<!-- Fin del guion -->`, para que un «Episodio 3» de las notas no se tome como un episodio nuevo.

## 2. Cabecera de escena

Formato: `n° hora·Interior/Exterior lugar`

| Elemento | Valor |
|---|---|
| Número de escena | `n°Episodio-n°Escena`, como `1-1`; correlativo dentro del mismo episodio, sin saltos ni repeticiones; cada episodio empieza de 1 |
| Hora | Día / Noche / Amanecer / Atardecer |
| Interior/Exterior | Int / Ext; se juzga por el espacio del plano: rellano, pasillo, ascensor, dentro de un coche, dentro de una tienda, cuentan como int; bajo el edificio, a pie de calle, azotea, cuentan como ext |
| Lugar | Puede llevar nombre propio, como «bajo el edificio» o «taquilla»; el mismo lugar se llama igual de principio a fin |

Al cambiar de escena se escribe una cabecera nueva; no sustituyas el cambio de escena con «más tarde» o «seguidamente». La cabecera lleva los cuatro elementos completos en una línea y en orden fijo, con `·` entre la hora y el interior/exterior, sin etiquetas como «primera escena» o «escena:».

El mismo lugar lleva el mismo nombre en el guion, la tabla de recursos y los prompts: si en el guion es «bajo el edificio 6», en la tabla de recursos no lo llames «puerta del 402 del edificio 6»; si son realmente dos lugares distintos, abre una escena y un recurso para cada uno.

## 3. Línea de personajes y resumen final

- `Personajes:` lista solo quien **sale de verdad** en la escena; no se listan los que solo se mencionan.
- El `En escena:` del final coincide con el `Personajes:` de la escena; si producción lo necesita, se añade una nota (como «un actor infantil»).
- La misma persona lleva un solo nombre en toda la obra; alias y cambios de trato se unifican en la tabla de recursos, no se mezclan en el guion. El nombre del personaje no supera los 12 caracteres.

## 4. Línea de acción

Empieza con `△`, una cosa por línea. **Debe cumplir**: ser visible; si se borra, el juicio o el siguiente paso del personaje cambian.

Se puede escribir: acciones y reacciones (empujar la puerta, soltar, retroceder un paso); objetos y espacio (la carta prensada bajo el vaso, la puerta entreabierta); transiciones (se apaga la luz, el coche sale de cuadro); detalles que sirven de conflicto (una pausa de un segundo antes de firmar).

No se escriba: actividad psicológica («se le cayó el ánimo» → cámbialo por una acción o por dejar de actuar); juicios que la cámara no capta («ella se da cuenta de que miente» → cámbialo por su reacción); lenguaje de cámara (primer plano, acercamiento, corte a); adjetivos de actuación (con enfado, con vergüenza). Las emociones abstractas se traducen siempre en cambios visibles de cuerpo y objetos: la «ira» se escribe como «los nudillos se le ponen blancos, el vaso golpea fuerte la mesa»; la «sorpresa», como «las pupilas se contraen, el expediente se le resbala de las manos». En el drama animado, la emisión de aura, la activación de poderes o las reacciones exageradas (solo si el estilo visual del proyecto lo admite) también se escriben con `△` como formas y efectos de luz visibles en la imagen; no se pegan etiquetas de postproducción como `【特效】` o `【Q版】`.

Si un `△` lleva cinco cosas, divídelo.

## 5. Diálogo y marcas de fuente de sonido

Formato: `Nombre: diálogo`

- Escribe frases que se puedan decir en voz alta; no uses frases escritas largas. Las frases individuales no son demasiado largas; deja espacio al doblaje, a la respiración y a la reacción del interlocutor; en el cortometraje vertical de ritmo rápido los enfrentamientos suelen usar frases de menos de 15 caracteres (el límite duro individual sigue siendo el de D01 en la sección 9, 38 caracteres); una frase de diálogo conviene que haga a la vez «ataque y defensa en el momento + de paso entregue información».
- El diálogo no explica acciones; las acciones van al `△`. Si después de una frase hace falta una reacción, empieza una línea nueva con `△`. Cada 3–5 frases conviene intercalar una acción visible o un cambio de reacción; no apiles más de diez frases de diálogo seco.
- El tono se expresa con acciones en lo posible; solo si de verdad no se puede, añade un paréntesis corto **después del nombre del personaje**: `Guardia (en voz baja): La ventanilla va a cerrarse.` No metas el paréntesis dentro del cuerpo del diálogo.
- **Mesura en monólogos y sonidos en directo**: en el cortometraje realista usa con prudencia `pensamiento` y `voz en off`; prioriza exteriorizar con acciones; en el drama animado puede usarse con moderación `pensamiento` o `voz en off` para acelerar la entrega de información (dentro de una quinta o sexta parte del episodio), pero nunca más de 2 frases seguidas. Los sonidos en directo que impulsan la trama (romper una copa, saltar el cerrojo) se escriben en el `△`; la música se queda para la postproducción; el cuerpo del guion no lleva etiquetas `【BGM】` ni `【音效】`.

**Las marcas de fuente de sonido** se escriben en la posición del nombre del personaje, con un solo juego en toda la obra:

| Marca | Uso |
|---|---|
| `voz en off` | Alguien habla sin estar en la imagen |
| `narrador` | El narrador |
| `pensamiento` | Monólogo interior del personaje |
| `voz leída` | Cartas o documentos que se leen en pantalla |
| `sonido de sistema` | Megafonía, tonos de aviso, avisos electrónicos |
| `texto en pantalla` | Texto que aparece en pantalla (subtítulos, rótulos, mensajes) |

El texto en pantalla se cita entre comillas dobles, sin traducir ni reescribir: `texto en pantalla: "Mañana se descansa"`.

| Caso | Cómo se escribe |
|---|---|
| Dos hablan a la vez | `Zhou, Chen (solapado): …` |
| Interrumpido | Añade `——` en el punto de interrupción; la frase cortada no lleva punto final |
| Silencio o pausa | Escribe la pausa visible con `△` («△Chen no contesta y da una vuelta al vaso»), no escribas «(silencio)» |
| Teléfono, walkie-talkie, megafonía | Según la marca de fuente (`voz en off` / `sonido de sistema`); la reacción del otro lado se escribe con `△` |

## 6. Cómo se escriben varios episodios

- Un episodio por bloque `Episodio N`; la numeración de escenas de cada episodio empieza de 1; no se continúa la numeración entre episodios.
- **Las 3 primeras líneas entran directamente en la acción**: el primer `△` y la primera frase continúan el gancho del episodio anterior o abren el conflicto del momento; no se escriben transiciones inválidas como saludar al entrar o conversar al sentarse. Una acción que continúa entre episodios se repite en el siguiente con su estado inicial; no se asume que el lector lo recuerde.
- El final del episodio es la última línea de la última escena: para en una acción que no cae, en una frase-bomba recién lanzada o en una reacción brusca, dejando el problema al que el personaje tendrá que enfrentarse en su siguiente paso; no escribas resúmenes ni exclamaciones, ni añadas `【切黑】`, `【卡点】` ni una «explicación del suspense».

## 7. Estimación de duración

Solo cuando hay sinopsis y aún no hay detalles, usa esta tabla para estimar el ritmo; con diálogo y acciones completos, suma punto por punto según el despliegue real. Ritmo visible = cada `△`, cada frase de diálogo y cada marca de fuente cuentan como un tiempo; en el recuento de caracteres de diálogo no se cuentan puntuación ni paréntesis.

| Duración | Tiempos visibles | Límite de caracteres de diálogo (aprox.) |
|---|---|---|
| 60 segundos | 12–24 | 300 |
| 90 segundos | 18–36 | 440 |
| 120 segundos | 24–48 | 580 |
| 180 segundos | 36–72 | 850 |
| 240 segundos | 48–96 | 1100 |

Si los tiempos están por debajo del rango, normalmente es que alguna escena se ha reducido a una frase; si están por encima, comprueba si se van de prisa. Contando los `△`, el texto completo de un episodio de cortometraje vertical de 60–120 segundos suele llevar entre 300 y 550 caracteres (el diálogo ocupa entre seis y siete décimas); el de un drama animado de 90–180 segundos, entre 400 y 750.

## 8. Errores de formato frecuentes

| Error | Corrección |
|---|---|
| Escribir el storyboard en el guion (número de plano, tamaño de plano, movimiento) | Bórralo y móvelo al diseño de planos; en el guion solo quedan las acciones visibles |
| Diálogos con trozos de acción dentro | Divídelos en líneas `△` |
| Un `△` con cinco cosas | Divídelo en varias líneas, una por cambio visible |
| Número de escena con saltos o repeticiones | Reordénalo en secuencia |
| `Personajes:` con quien no sale | Deja solo a quien sale de verdad |
| Sustituir el cambio de escena con «más tarde» o «seguidamente» | Escribe la cabecera de escena nueva |
| Paréntesis de dirección de actuación dentro del cuerpo del diálogo | Cámbialo por acción o muévelo al paréntesis corto tras el nombre |
| Texto en pantalla escrito parafraseado | Conserva el original entre comillas |
| Colar `【特写】【BGM】【音效】【卡点】` o `【OS】` | Tamaño de plano y movimiento al storyboard, música a la postproducción, sonidos en directo al `△`, fuentes unificadas con las seis marcas de la sección 5, y sin etiquetas al final del episodio |

## 9. Autochequeo de entrega

Antes de entregar, repasa punto por punto. Los umbrales son pistas, no una línea de aprobación: la trama puede necesitar más densidad o más calma, pero sabe qué umbral estás cruzando. Que pase todo no significa que la escena esté bien.

| Código | Comprobación | Umbral / tratamiento |
|---|---|---|
| S01 | Cada escena tiene cabecera | Si falta, complétala como `1-1 Día·Int lugar` |
| S02 | Escenas por episodio | Más de 6 escenas: revisa escena por escena si el valor ha cambiado; si no cambió, únelas; si cambió, consérvalas y asume el coste de producción |
| F01 | Cada escena tiene `Personajes:` | Complétalo |
| F02 | Cada escena tiene `En escena:`, y coincide con `Personajes:` | Complétalo y alinéalo |
| V01 | Hay líneas `△` | Si el episodio entero no tiene ninguna, añade justificación visible de actuación, espacio o transición |
| V02 | Un `△` individual | Si supera unos 80 caracteres, divídelo en actuación o prioridad de plano más claras |
| T01 | Tiempos visibles por debajo del mínimo de la sección 7 | El blanco intencional se puede ignorar; en caso contrario, añade escena |
| T02 | Tiempos visibles por encima del máximo de la sección 7 | Comprueba si se va de prisa |
| T03 | Total de caracteres de diálogo por encima del máximo de la sección 7 | Lee en voz alta para confirmar si el doblaje lo admite |
| D01 | Frase de diálogo individual | Si supera unos 38 caracteres, lee en voz alta para confirmar espacio de doblaje, respiración y reacción |
| D02 | Paréntesis de tono en el cuerpo del diálogo | Cámbialo por acción visible o muévelo tras el nombre |
| C01 | Quienes hablan en una escena | Más de 5: revisa la puesta en escena, los solapamientos y la inteligibilidad |

Además, comprueba cuatro cosas: la numeración de escenas empieza en 1 y es correlativa en cada episodio; el mismo personaje se llama igual en toda la obra; el mismo lugar se llama igual en el guion y en la tabla de recursos (carácter por carácter; «pasillo de la cuarta planta» y «pasillo de la cuarta planta del edificio 7» cuentan como dos nombres); los números como puertas o pedidos llevan la misma escritura en el guion y en la tabla de recursos (sin mezclar cifras en caracteres chinos con cifras arábigas).

**Los resultados del autochequeo se entregan.** Al entregar el guion, en una línea aparte después del cuerpo escribe el resultado; cada ítem con su número o justificación, por ejemplo: «autochequeo: S01 las cuatro escenas tienen cabecera; S02 4 escenas; T01/T02 tiempos visibles 34 (rango de 90 s: 18–36); T03 diálogo aprox. 190 caracteres; D01 frase más larga 22 caracteres; F01, F02, C01 sin verificar». En los ítems que no pasen, escribe el motivo o cómo se ha corregido; lo que no te cuadre escribe «sin verificar»; no lo dejes como «todo correcto»; los números se cuentan línea por línea; «aprox.» solo se usa en números contados línea por línea con un margen inferior al 10 %; si no los has contado, escribe «sin verificar» y no estimes una cifra presentable. Esta línea no entra en el cuerpo del guion.

## 10. Ejemplo

```text
Episodio 2

2-1 Día·Int Taquilla
Personajes: Chen, Zhou, Guardia
△Chen deja dos billetes en el mostrador y no los acerca.
Zhou: Anoche dijiste que no.
△Chen le echa un vistazo al guardia.
Chen: Ahora sí.
voz leída: "Para devolver el billete hay que presentar el DNI en persona"
△Zhou devuelve el billete presionando con los dedos la esquina.
Zhou: Entonces devuélvelo tú.
△El guardia levanta la cabeza y la vuelve a bajar.
Guardia (en voz baja): La ventanilla va a cerrarse.

En escena: Chen, Zhou, Guardia
```

Esta escena demuestra: la cabecera de escena, `Personajes:`, el `△` con reacciones visibles, la marca `voz leída`, el paréntesis corto tras el nombre del personaje y el uso de `△` para las pausas.
