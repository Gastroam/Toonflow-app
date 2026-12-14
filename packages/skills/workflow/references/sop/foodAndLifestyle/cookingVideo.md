# Receta en video

Responde una sola cosa: **¿se puede hacer este plato ahora mismo y cuánto apetece?** Los pasos son el esqueleto; el apetito es la prueba. Cada paso debe mostrar "que cambió el estado"; cada "qué apetece" necesita una prueba filmable — el hilo de queso, el centro líquido, el jugo que estalla, el vapor, el temblor al levantarlo.

## 1. Cuándo aplica / no aplica

- Aplica: un plato, una bebida o un plato principal de crudo a cocinado, con pasos visibles en medio; versión rápida de 15–60 s, versión tutorial de 60–180 s.
- No aplica: hablar de un local → `venueVisit.md`; una utensilio de cocina → `productUnboxing.md`; solo principios → `educationalVideos/scienceExplainer.md`; el producto ya está hecho y solo se filma bonito → `ecommerceAds/productVideo.md`.
- **Criterio en una frase: ¿se filmaron al menos dos cambios visibles entre el ingrediente crudo y el plato terminado?** Si solo hay producto final y emplatado, es video de producto.

## 2. Preguntas de arranque

Una a la vez. La3 decide la forma; la5 decide si el espectador lo intentará.

1. **¿Cuál es el momento más goloso de este plato?** "Al cortar sale el centro, el chasquido al echarlo a la sartén o el hilo al salir" — Decide el inicio.
2. **¿Cuántos pasos hay y cuál es el más propenso a fallar?** — Decide cuánto tiempo lleva el tramo difícil.
3. **¿Se puede filmar "mano + sartén + fuego" o solo producto terminado e ingredientes crudos?** — Solo producto terminado, solo se puede hacer pieza de apetito; no tutorial.
4. **¿Hay fuego directo, mucho humo, aceite caliente o cuchillas?** ¿El sitio tiene campana y extintor? — La seguridad va antes que lo bonito.
5. **¿Hasta dónde se da la receta**: solo las proporciones que deciden el éxito, o gramos, fuego y tiempo completos?

Si no se puede responder, valor conservador: rápida de 60 s, proporciones clave en gramos, una nota de seguridad con fuego directo y calor; se puede revertir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Rápida | 15–60 s | Una pieza, un solo plato |
| Tutorial | 60–180 s | Se conservan pasos y criterios de verificación |
| Sonido | Sonido de campo primero: aceite, agua, cuchilla, sartén; narración contenida; música al fondo | Viendo en silencio, también se entiende |
| Seguridad | Crudo y cocinado separados; conservación y sobras en pantalla; una nota para fuego directo y aceite caliente | |

## 4. Estructura

La rápida de 60 s y el tutorial de 180 s comparten la misma proporción:

| Segmento | Rápida | Tutorial | Porcentaje | Qué debe lograr |
|---|---|---|---|---|
| El momento de salir | 0–3 s | 0–9 s | 0–5% | La prueba de apetito más fuerte: hilo de queso, centro líquido, cáscara que cruja, vapor; sin empezar lavando verduras |
| Qué es y qué hace falta | 3–9 s | 9–27 s | 5–15% | Nombre del plato + ración + una decisión clave (qué salsa de soja, si hay que escaldar) |
| Pasos | 9–42 s | 27–126 s | 15–70% | 2–4 pasos; cada uno con su prueba de "cambió el estado" + un subtítulo con fuego o tiempo |
| Criterio | 42–51 s | 126–153 s | 70–85% | Cómo saber que está: el sonido se apaga, los bordes burbujean, la salsa cubre la cuchara, los palillos perforan |
| A la boca y cierre | 51–60 s | 153–180 s | 85–100% | Morder, levantar, verter salsa; la última frase da el punto de fallo o el ingrediente sustituto |

Tres restricciones duras: el grano de los pasos lo decide "si se ve el cambio" (marinar dos horas sin imagen se comprime a un momento; al echar a la sartén, tres segundos de aceite salpicando, se dan completos); el tramo difícil siempre queda; producto final y proceso son el mismo plato.

## 5. Lista de activos

| Activo | ¿Necesario? | ¿Placa obligatoria? | Descripción |
|---|---|---|---|
| Ingredientes (crudos) | Obligatorios | Si hay reforzamiento | Corte, tamaño y color; deciden si el espectador puede repetirlo |
| Producto final (cocido) | Obligatorio | Si hay reforzamiento | El mismo plato que el proceso; sin cambiar color ni ración |
| Utensilios y mesa | Obligatorios | Placa de locación si hay reforzamiento | Dónde está la cámara fija, de qué lado el fuego, por dónde entran las manos |
| Manos | Obligatorio | Fijas | La misma persona, los mismos puños |
| Condimentos y medidor | Obligatorio en tutorial | No | La cuchara con marca es más creíble que "al gusto" |

El proceso real de cocina se filma siempre. La generación solo rellena ángulos no filmables: corte transversal, cambios microscópicos, momentos irrepetibles. Las lecturas de temperatura, tiempo y peso se filman siempre; la pantalla del instrumento o la balanza en cuadro.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 2, 5, 8 | No por receta; por "cambio de estado": una línea por paso, qué cambió y con qué plano |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1, 7; [Reglas de formato/activos](../../methods/formatRules/assets.md) 5, 6 | Los dos estados crudo/cocido como variante; sin crear dos objetos |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 2, 7; [Actuación y movimiento](../../methods/actingAndMovement.md) 11; [Luz y color](../../methods/lightingAndColor.md) 1, 6 | Solo prompts de reforzamiento; líquidos, vapor y salpicaduras escribiendo el comportamiento por material; balance de blanco del alimento por separado; el ambiente frío no pinta el color real de la comida |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | Doble vía: cámara fija para todo el proceso + mano suelta para primeros planos; al menos un primer plano por paso |
| S6 | [Sonido](../../methods/sound.md) 2, 3 | Los sonidos de echar, remover, reducir y emplatar, pegado tramo a tramo; la música solo de base |

De esta categoría no se usan: historia y dramaturgia, y la parte de actuación de actuación y movimiento.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Aclarar si se puede filmar el momento de echar; revisar seguridad del sitio | Tabla de especificaciones |
| S1 | Tabla de cambios de estado + tabla de tiempos | Dos tablas |
| S2 | Ingrediente en dos estados, utensilios y mesa, manos, medidor | Tabla de activos |
| S3 | Si hay reforzamiento, placa de producto y vista principal de la mesa | Activos adoptados |
| S4 | Prompts de reforzamiento (puede quedar vacío) | Lista de planos de relleno |
| S5 | Filmado real como línea principal; reforzamiento superpuesto | Montaje inicial |
| S6 | Sonido de campo, subtítulos de proporción y fuego, música | Versión mezclada |
| S7 | Lista del punto 8 | Pieza final |

## 8. Lista de verificación

- [ ] Duración según la versión
- [ ] En los primeros 3 s se ve el momento más goloso del producto final
- [ ] Cada paso tiene un cambio de estado visible
- [ ] Proporciones clave, fuego y tiempo en pantalla y coincidentes con el objeto; lo dudoso, en rango
- [ ] Producto final y proceso son el mismo plato
- [ ] Sonido de campo presente; en silencio también se entiende
- [ ] Crudo y cocinado separados, conservación y aviso de fuego directo/calor
- [ ] Todas las lecturas filmadas

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Parece presentación de receta, no comida | Solo pasos, sin prueba de apetito | Sumar morder, hilo de verter salsa; el inicio, el momento de echar |
| El plato sale grisáceo | Balance de blanco según el ambiente | Balance de blanco del alimento por separado |
| Al repetir, sale mal | Solo "al gusto" | Gramos y tiempo en los puntos clave |
| Cambian las manos | Se cambió de persona a mitad de camino | Un par de manos fijo |
| Falta el sonido de sartén | Todo depende de la música | Grabar aparte los sonidos clave |
| El paso clave no se ve en la sartén | Cámara muy alta o vapor tapando | Para el paso clave, una lateral baja; si hay mucho vapor, filmar un poco después |
| Subtítulo dice "fuego suave" y en imagen es fuego fuerte | El subtítulo no coincide con lo filmado | El subtítulo según el fuego filmado, o volver a filmar |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Enseñar huevo frito con tomate para una ración; el huevo, tierno."
- Valores: rápida de 60 s; se puede filmar mano, sartén y fuego; cocina doméstica con campana; proporciones clave en gramos.
- Frase: al terminar se sabe hacerlo y se sabe cómo es un "huevo tierno".

Tabla de cambios de estado (producto del S1):

| Paso | ¿Qué cambió aquí? | Subtítulo | Plano |
|---|---|---|---|
| 1 | Al tomate se le marca una cruz y se escaldan 10 s; la piel se riza | "Primero se pela; así el jugo se funde con el huevo" | Primer plano de la mano pelando |
| 2 | Dos huevos + 10 g de agua; la mezcla con burbujas finas | "2 huevos + 10 g de agua" | Batir en el cuenco; la balanza en cuadro |
| 3 | A la sartén con aceite caliente; el huevo cuaja al 70 % y se saca | "Al 70 % se saca" | Primer plano de los pliegues en el borde |
| 4 | El tomate se derrumba y el jugo se pone rojo; el huevo vuelve y se remueve dos veces | "Primero el jugo del tomate, después el huevo" | Lateral baja |

Estructura concreta: 0–3 s los palillos levantan un trozo de huevo con salsa roja y tiembla; 3–9 s "huevo con tomate para una ración; lo clave es pelarlo primero"; 9–42 s los cuatro pasos; 42–51 s el criterio: la salsa cubre la cuchara y el trozo de huevo rebota al presionarlo; 51–60 s se vierte sobre el arroz y se muerde; la última frase "si el tomate no está maduro, aún no pongas el huevo".

El error más fácil: la luz blanca fría de la cocina deja el huevo gris. Balance de blanco del alimento por separado; que el amarillo sea amarillo y el rojo, rojo.
