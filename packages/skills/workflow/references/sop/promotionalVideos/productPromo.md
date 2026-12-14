# Promocional de producto

Resuelve una resistencia concreta de compra: no saber, no creer, temer el lío, temer equivocarse. Duración de 30–90 segundos, versiones horizontal y vertical; a menudo hace falta que se entienda en mudo.

## 1. Aplicable / No apliclicable

- Aplicable: lanzamiento de producto nuevo, vídeo principal de página de detalle de e-commerce, calentamiento de crowdfunding, demostración de feria, bucle de tienda.
- No apliclicable: hablar de la capacidad global de la empresa → `companyPromo.md`; persona en pantalla hablando → `ecommerceAds/salesPitch.md`; solo exhibición de producto → `ecommerceAds/productVideo.md`; sin prototipo, sin material de prueba y sin intención de completar pruebas → primero completa las pruebas; no hagas primero la pieza.
- **Criterio en una frase: al terminar, ¿al comprador le ha quitado una preocupación concreta?** Si lo que quita es «todavía no conozco esta empresa», ve a `companyPromo.md`; lo que quita debe ser uno de «temo que no sirva», «temo que no se instale», «temo equivocarme».

## 2. Preguntas obligatorias al empezar

Una a vez. La primera pregunta decide la estructura de toda la pieza.

1. ¿Por qué el comprador objetivo todavía no puede decidir: no conoce la categoría, no cree el rendimiento, teme que no se instale o le parece caro? — decide la tesis principal.
2. Si solo puede quedar una tesis principal, ¿cuál? — el resto de información solo sirve como prueba.
3. ¿Puede el prototipo reproducir este resultado de forma estable en condiciones reales? — decide si la tesis es «directamente filmable» o «hay que completar pruebas».
4. ¿Hay informes de prueba, datos de comparación o registros de pruebas reales? — si no hay, se degrada la formulación.
5. ¿Hay que emitir también una versión visible en mudo (bucle de feria, reproducción en mudo de página de detalle)? — decide versiones y densidad de subtítulos.

Si no se puede responder, valor conservador: 60 segundos, horizontal y vertical, una tesis principal + dos pruebas, visible en mudo; indicando que se puede descartar.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración | Tres niveles: 30 / 60 / 90 segundos | Lo habitual en el vídeo principal de detalle, 30–60 segundos |
| Versiones | Horizontal y vertical + versión visible en mudo | La vertical se recompone y conserva los subtítulos de condiciones |
| Proporción de pruebas | Una tesis principal + dos pruebas | Con más de dos pruebas no se recuerda ninguna |
| Subtítulos | Línea única ≤ 16 caracteres | No tapan el producto ni las manos; las condiciones de efectividad entran a la imagen |

## 4. Estructura

Versión de 60 segundos:

| Tramo | Duración | Proporción | Qué debe completar este tramo |
|---|---|---|---|
| Resultado o conflicto | 0–3 s | 0–5 % | El estado después de usarlo, o el lío antes de usarlo; sin logo |
| Categoría y uso | 3–10 s | 5–16.7 % | Qué es, para quién, qué sustituye |
| Tesis principal | 10–20 s | 16.7–33.3 % | Una acción continua observable; se ve el estado inicial y el resultado |
| Prueba uno | 20–30 s | 33.3–50 % | Otra forma de prueba (escena, comparación, animación, cita) |
| Prueba dos | 30–40 s | 50–66.7 % | La más dura, o la resistencia de tipo «temer el lío» |
| Condiciones y límites | 40–52 s | 66.7–86.7 % | Equipos compatibles, entorno, versión, ajustes; la condición entra a la imagen |
| Acción | 52–60 s | 86.7–100 % | Cómo se compra, cómo se prueba, dónde se ve; vuelve a enganchar la prueba más dura |

Versión de 30 segundos: resultado 0–3, categoría 3–8, tesis principal 8–20 (la condición va al subtítulo), prueba uno 20–26, acción 26–30 segundos. Versión de 90 segundos: 0–4 / 4–13 / 13–28 / 28–43 / 43–58 / 58–80 / 80–90 segundos.

Las tres resistencias corresponden a tres comienzos: no conoce la categoría → primero el escenario de uso; no cree el rendimiento → primero el resultado; teme el lío → primero el primer paso de puesta en marcha.

## 5. Lista de recursos

| Tipo | Cantidad | Hay que hacer lámina | Nota |
|---|---|---|---|
| Producto en sí | 1 | Sí (lámina 2×2) | Material, paleta, serigrafía coincidentes con el real |
| Interfaz / embalaje | Según necesidad | Sí | Contenido de pantalla y texto de embalaje literalmente exactos |
| Escenarios de uso | 3–5 | Sí (plantilla) | Mesa, interior de coche, exterior, cocina; un escenario por imagen |
| Manos / personas | Según necesidad | No | Si solo salen manos, no se hace recurso de personaje; solo si aparece cara |
| Muestras de comparación | Según necesidad | No | La competencia sin logo ni nombre; condiciones de comparación iguales |
| Material de prueba | Según necesidad | No | Informes, lecturas de instrumentos, grabación de pantalla; solo reales |

Los escenarios de uso y los planos de textura se pueden generar; los resultados de prueba, las lecturas y las certificaciones **nunca se generan**.

## 6. Invocación de metodología

Los siguientes archivos están en `references/methods/`.

| Fase | Leer | Cómo lo usa esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 2, 3, 6, 8 | Cada información primero se clasifica: directamente filmable / requiere explicar condiciones / requiere completar pruebas / borrar o degradar |
| S2–S3 | [Diseño de recursos](../../methods/assetDesign.md) 3 (utilería), 4 (lámina de utilería), 6; [Reglas de formato/Recursos](../../methods/formatRules/assets.md) 5 | El producto es la utilería: estructura, material y texto no pueden fallar; entre planos se referencia la misma lámina |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 1, 2; [Actuación y acción](../../methods/actingAndMovement.md) 10, 11; [Luz y color](../../methods/lightingAndColor.md) 4, 6; [Cómo se escriben los prompts](../../methods/promptWriting.md) 4 | El plano de demostración escribe «estado inicial → acción → respuesta observable → resultado»; el material se escribe como respuesta visible (el cepillado tiene dirección, el mate deja pasar la luz sin ser transparente) |
| S5 | [Generación y retrabajo](../../methods/generationAndRevision.md) | Primero la tesis que se puede reproducir; lo que no se puede filmar, vuelve a cambiar la formulación; no te apoyes en el salto de montaje |
| S6 | [Sonido](../../methods/sound.md); [Guion y voz en off](../../methods/scriptsAndNarration.md) 6 | La condición se hace subtítulo en pantalla o locución; se emite la versión en mudo |

Cada plano de demostración pasa primero seis preguntas: ¿cuál es el estado inicial?, ¿quién hizo qué?, ¿qué respuesta da el producto?, ¿qué cambió el resultado?, ¿qué condiciones determinan que valga?, ¿la imagen sostiene el proceso o la conclusión de rendimiento?

Los métodos que esta categoría no usa: Historia y dramaturgia, y la ficha maestra y escena de grupo de Actuación y acción.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Resultado |
|---|---|---|
| S0 | Primero la resistencia de compra; después duración y versiones | Hoja de especificaciones + tabla de versiones |
| S1 | Tabla de estado de las tesis → guion | Tabla de estado de tesis + guion |
| S2 | Según la tabla, inventaría prototipo, accesorios, escenarios y material de prueba | Tabla de recursos + huecos |
| S3 | Primero la lámina del producto; el texto de interfaz y embalaje se corrige letra por letra | Recursos adoptados |
| S4 | Para la tesis principal y cada prueba, un juego de fichas de plano: condiciones, acción, resultado, límites | Fichas de plano de prueba + prompts |
| S5 | Demostración en rodaje real + planos de escena generados, montados | Biblioteca de material + montaje bruto |
| S6 | Subtítulos, locución, efectos | Máster mezclado |
| S7 | Aceptación de la versión horizontal, la vertical y la en mudo por separado | Pieza final de cada versión |

## 8. Lista de aceptación

- [ ] En 3 segundos aparece el estado después de usar o el lío antes de usar
- [ ] Solo hay una tesis principal; las otras dos son pruebas
- [ ] Cada tesis y cada prueba tienen un plano observable; no se afirma con locución
- [ ] Las condiciones están en la imagen, no en la letra pequeña del final
- [ ] Todos los números, comparaciones y formulaciones de «líder» tienen fuente y alcance
- [ ] Reproducido en mudo, las conclusiones clave están en los subtítulos
- [ ] La versión vertical está recompuesta; producto y manos no se recortan; el subtítulo de condiciones sigue
- [ ] El prototipo reproduce en las condiciones de rodaje; no se han omitido pasos con el montaje
- [ ] No hay lecturas de prueba generadas; la competencia sin logo
- [ ] Al final hay una acción clara

## 9. Fallos frecuentes y arreglos

| Síntoma | Causa | Arreglo |
|---|---|---|
| 12 argumentos de venta metidos en 60 segundos | Se escribió por el orden de la página de información | Déjate solo una tesis principal; el resto baja a prueba o se borra |
| Salto de montaje que finge «instalado en un segundo» | El proceso no se puede filmar | Añade los pasos reales, o degrada la tesis a «en unos pasos» |
| Tesis en letra grande + letra pequeña de exención | La condición no entró en la narrativa | La condición se hace subtítulo en pantalla o locución |
| Imagen generada que falsifica una lectura de prueba | No hay material real | Usa una grabación de pantalla o un instrumento real, o cambia a formulación de experiencia |
| El producto girando 30 segundos | No hubo juicio de resistencia de compra | Primero responde «por qué todavía no compra» |
| La versión de 90 segundos está más dispersa que la de 60 | Solo se alargó la duración sin añadir pruebas | Según las proporciones de 90 segundos, añade tiempo a tesis, pruebas y condiciones |
| La demostración en un showroom, el usuario no lo cree | El entorno está demasiado limpio | Al menos un plano en la casa real del usuario o el entorno de uso real |
| El subtítulo de condiciones parpadea | La condición está en un plano de corte rápido | El subtítulo de condiciones sale con un plano de permanencia ≥ 2 segundos |

## 10. Ejemplo

El ejemplo solo demuestra el uso; no es una plantilla; el contenido del proyecto se escribe según lo real.

- Requisito: «hemos sacado un estante de baño sin taladrar; hay que hacer el vídeo de la página de detalle.»
- Valores fijados: 60 segundos; página de e-commerce (vertical, visible en mudo); la resistencia de compra es «temo que no se pegue bien y se caiga».
- Frase: al terminar se quita una preocupación — «de verdad se sostiene en azulejo liso».

Tabla de estado de las tesis:

| Información | Estado | Trato |
|---|---|---|
| Aguanta 5 kg tras 24 horas de adherencia | Requiere explicar condición | Prueba real + subtítulo de condición «azulejo liso, tras 24 horas de adherencia» |
| Instalación en tres pasos | Directamente filmable | Quitar la película, presionar 10 segundos, colgar; rodaje continuo |
| Al quitarlo no daña la pared | Requiere completar pruebas | Añadir un rodaje de la pared sin residuo de pegamento tras quitarlo; si no se puede, bórralo |
| Resistente a la corrosión | Borrar o degradar | Sin informe de prueba, no se dice |

| Tiempo | Tramo | Qué se pone |
|---|---|---|
| 0–3 s | Resultado o conflicto | Un estante viejo con sus frascos se cae de la pared a la bañera |
| 3–10 s | Categoría y uso | Estante de baño sin taladrar; también sirve para quien alquila |
| 10–20 s | Tesis principal | Se cuelga una mancuerna de 5 kg; rodaje en tiempo real de 24 horas de espera; el cronómetro en cuadro |
| 20–30 s | Prueba uno | Rodaje continuo de la instalación en tres pasos |
| 30–40 s | Prueba dos | El aspecto en casa de un usuario que alquila, después de tres meses |
| 40–52 s | Condiciones y límites | Subtítulo: «solo vale para azulejo liso y vidrio; con juntas o papel pintado no; nada pesado en las 24 horas siguientes» |
| 52–60 s | Acción | Al pedir, anota el tipo de pared; vuelve a enganchar ese cronómetro de 24 horas |

Lo más fácil de fallar: usar una imagen generada de «un estante lleno de cosas» para hacer pasar por una prueba de carga. La carga solo se prueba en real.
