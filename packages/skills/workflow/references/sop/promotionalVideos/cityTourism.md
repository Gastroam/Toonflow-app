# Turismo urbano

Que la gente venga: dale un motivo imposible de rechazar y deja claro «cómo se viene y qué se hace al llegar». Pieza principal de 2–4 minutos; además 3–5 cortes verticales.

## 1. Aplicable / No apliclicable

- Aplicable: vídeos de imagen de ciudad, distrito, atracción, oficina de turismo; de promoción estacional, de fiesta, de ruta.
- No apliclicable: atracción de inversión, promoción de parque industrial → `companyPromo.md` (el objeto son inversores); entrada de una sola atracción, producto de hotel → `productPromo.md`; recopilación pura de paisajes con plano aéreo o time-lapse sin personas ni información → el espectador no lo recuerda; primero reescribe el guion.
- **Criterio en una frase: ¿quien lo ve sabe «por qué ir ahora, qué hacer al llegar y cómo llegar»?** Si solo recuerda «qué paisaje más bonito», no es un vídeo de turismo.

## 2. Preguntas obligatorias al empezar

Una a vez.

1. ¿Para quién: círculo de tren de 3 horas alrededor, todo el país, turismo de entrada o ciudadanos locales? — decide la información de transporte y el idioma.
2. ¿Qué falta ahora: notoriedad, flujo en temporada baja, tasa de pernocta o consumo secundario? — decide la acción objetivo de la pieza.
3. ¿Qué cosa «solo hay aquí» (un plato, un oficio, una hora del día, una frase)? — decide la tesis creativa.
4. ¿Hay algo que recoge en el mundo real: evento, promoción, instalación, reserva, espectáculo? — si no hay nada que recoge, la pieza solo sube reproducciones, no flujo.

Si no se puede responder, valor conservador: pieza principal de 3 minutos + 3 cortes verticales; círculo de tren de 3 horas; acción objetivo «pasar una noche»; indicando que se puede descartar.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración de la pieza principal | 2–4 minutos | Lo habitual, unos 3 minutos y medio |
| Cortes | 3–5 de 30–60 segundos | Cada uno cuenta un solo punto: un plato, una hora, una calle |
| Algo para llevarse | 1 | Un cupón, un sello, una frase que se pueda repetir en los comentarios |
| Subtítulos | Nombres de lugar, de tienda, precios y horas van obligatoriamente a subtítulo | Dialecto y lenguas extranjeras se marcan |

## 4. Estructura

Pieza principal de 3 minutos:

| Tramo | Duración | Proporción | Qué debe completar este tramo |
|---|---|---|---|
| Una persona concreta | 0:00–0:05 | 0–2.8 % | Una persona concreta, un dialecto, una acción; sin empezar con plano aéreo |
| Por qué ir ahora | 0:05–0:30 | 2.8–16.7 % | Un motivo emocional (cansado, quiere que los hijos vean lo de verdad); sin «ciudad milenaria» |
| Experiencia uno: comer | 0:30–1:00 | 16.7–33.3 % | Un plato, desde hacerlo hasta comerlo; con nombre de tienda y rango de precio |
| Experiencia dos: ver | 1:00–1:30 | 33.3–50 % | Un espectáculo o un oficio que solo se ve aquí; con hora y lugar |
| Experiencia tres: hacer | 1:30–2:00 | 50–66.7 % | Algo que se puede probar con las manos (hacer, vestir, sentarse, caminar); con forma de reserva |
| Personalidad de la ciudad | 2:00–2:30 | 66.7–83.3 % | Una calle, una noche, un ritmo; que se crea que aquí vale la pena quedarse dos días |
| Cómo se viene | 2:30–3:00 | 83.3–100 % | Transporte, mejor temporada, promociones, algo para llevarse; con una acción |

Cortes: cada uno deja un punto de experiencia + una acción; en vertical, en 0–2 segundos debe aparecer una persona, comida u oficio concreto.

Tres restricciones duras: en 5 segundos aparece una persona concreta; al menos 3 lugares navegables (que se encuentren en el mapa; nombre igual que el subtítulo); debe haber 1 acción ejecutable (escanear cupón, recoger, reservar).

## 5. Lista de recursos

| Tipo | Cantidad | Hay que hacer lámina | Nota |
|---|---|---|---|
| Hitos / calles | 6–10 | 4–5 núcleos | Una imagen por lugar; declara «en este tramo solo aparece esta parte» |
| Patrimonio / oficio | 2–4 | Sí | El flujo de la acción debe poder filmarse completo; no solo el producto acabado |
| Tiendas / vendedores | 3–5 | No | Nombre real de tienda, personas reales |
| Comida | 3–6 | No | La acción completa desde hacerlo hasta comerlo |
| Transporte / material de evento | Según necesidad | No | Estación de tren, enlaces, sellos, cupones; la información debe poder verificarse |

Prioridad al material real. La generación solo hace ambiente, transiciones y esquemas; **no uses imagen generada en lugar de una atracción real** — quien llegue al sitio lo notará.

## 6. Invocación de metodología

Los siguientes archivos están en `references/methods/`.

| Fase | Leer | Cómo lo usa esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1 a 8 | Esa frase es «por qué deberías venir ahora»; usa una persona, un motivo y una acción concretos en lugar de «ciudad milenaria»; en la tabla de pruebas, cada lugar es navegable |
| S2–S3 | [Diseño de recursos](../../methods/assetDesign.md) 1, 2, 3 (escenario), 4 (lámina de lugar); [Luz y color](../../methods/lightingAndColor.md) 7 | Solo se hace lámina a las escenas de transición y ambiente que haya que generar; se fija el color visual principal |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 1, 2, 4; [Segmentación y montaje](../../methods/segmentationAndAssembly.md) 2 | Prompt solo para transiciones, ambiente y esquemas; el movimiento se escribe con inicio y fin claros; evita órbitas aleatorias |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | El rodaje es la línea principal |
| S6 | [Sonido](../../methods/sound.md) 2, 6, 9 | El dialecto, el pregón, el sartén y los pasos son contenido; creíbles más que la música; sonido sincrónico, ambiente y música en tres capas separadas |

Los métodos que esta categoría no usa: Historia y dramaturgia, y Actuación y acción.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Resultado |
|---|---|---|
| S0 | Primero origen de visitantes y acción objetivo; después duración | Hoja de especificaciones + acción objetivo |
| S1 | Tesis creativa + algo para llevarse → ordenar puntos → guion | Tarjeta de tesis + guion |
| S2 | Inventario de puntos y horarios; marca las franjas que se pueden filmar | Tabla de puntos |
| S3 | Lámina a las escenas que haya que generar | Recursos adoptados |
| S4 | Storyboard por puntos; prompts para transiciones y ambiente | Storyboard + prompts |
| S5 | Rodaje como línea principal; la generación rellena transiciones | Biblioteca de material + montaje bruto |
| S6 | Sonido sincrónico, ambiente, música, subtítulos | Máster mezclado |
| S7 | Aceptación de la pieza principal y los cortes por separado; verifica precios y estado de apertura | Pieza principal + cortes |

## 8. Lista de aceptación

- [ ] En 5 segundos aparece una persona, comida u oficio concreto; sin empezar con plano aéreo
- [ ] Hay un motivo emocional explicable
- [ ] Al menos 3 lugares navegables; el nombre del subtítulo coincide con el del mapa
- [ ] Hay 1 acción ejecutable
- [ ] Precios, horarios y sesiones verificados; texto de dialecto, tienda y lugar correcto
- [ ] No se ha usado imagen generada en lugar de una atracción real
- [ ] Hay algo que recoge en el mundo real

## 9. Fallos frecuentes y arreglos

| Síntoma | Causa | Arreglo |
|---|---|---|
| 30 segundos de plano aéreo al inicio | Se siguió el molde del vídeo de paisajes | Cámbialo por una persona haciendo algo; el plano aéreo, al medio como puntuación |
| Acumulación de eslogan | No hay tesis concreta | Un motivo, una acción; escrito en lenguaje llano |
| Solo hay paisaje, no hay gente | Miedo a que las personas sean difíciles de filmar | Busca vendedores, artesanos, turistas |
| El punto ya está cerrado | No se verificó la información más reciente | Verifica uno a uno el estado de apertura y el transporte; marca puntos de sustitución |
| La pieza principal dura 5 minutos | Se quiso meter todo | Redúcelo a 3 minutos; lo quitado se convierte en cortes |
| El patrimonio es fondo de escena | Solo se filmó el producto acabado | Filma el flujo completo de la acción y las manos de la persona |
| Los cortes usan lugares nuevos que la pieza principal no tiene | Los cortes buscaron material por separado | Los cortes brotan de los puntos de la pieza principal; uno por punto |
| El precio escrito es «asequible» | No se fue a preguntar | Escribe el rango de precio y anota la fecha de verificación |

## 10. Ejemplo

El ejemplo solo demuestra el uso; no es una plantilla; el contenido del proyecto se escribe según lo real; los nombres de lugar se sustituyen por «un condado».

- Requisito: «nuestro condado quiere traer turistas de las ciudades vecinas en la temporada baja de noviembre.»
- Valores fijados: pieza principal de 3 minutos + 4 cortes verticales; origen de visitantes: círculo de tren de 3 horas; acción objetivo: «pasar una noche»; algo que recoge en el mundo real: la tienda de fideos de la calle vieja regala un desayuno con el cupón.
- Frase: al terminar se sabe «si estás cansado, ven a comerse un plato de fideos a las cinco de la mañana; del tren, autobús 15 minutos».

Tabla de puntos (producto de S2):

| Punto | Nombre que se encuentra en el mapa | Horario | Cómo se filma |
|---|---|---|---|
| Tienda de fideos | Fideos «Ji» de la calle vieja del condado | 5:00–13:00 | Rodaje real: desde encender el hornillo de madrugada hasta el primer plato |
| Callejo del secado de carne | Callejo del condado | Alrededor del solsticio de invierno | Rodaje real |
| Taller de tejido de bambú | Taller de patrimonio de tejido de bambú del condado | Reserva un día antes | Rodaje del proceso completo de tejido |
| Paisaje nocturno junto al río | Paseo ribereño del condado | Todo el día | Rodaje real; para la transición, un plano vacío de niebla del río generado |

De 0:00–0:05, la abuela de la tienda de fideos destapa la olla de madrugada y el vapor da a la cámara; de 2:30–3:00, la línea de autobús de la estación de tren a la calle vieja y la forma de recoger el «cupón de fideos».

Lo más fácil de fallar: el taller de tejido de bambú no abre en temporada baja y se rellena con imagen generada. Las atracciones y los oficios solo se filman en real; si no se pueden filmar, cambia de punto.
