# Documental de proceso

Se entrega **un objeto que pasa del estado A al estado B, con pasos visibles en medio**: fabricar, reparar, montar, desmontar, pintar, construir, montar exposición, entre bastidores. Único criterio: el espectador puede ver en pantalla "que cambió". Los pasos sin cambio visible se fusionan. Registra el proceso; no enseña a replicarlo.

## 1. Cuándo aplica / no aplica

- Aplica: procesos con dos estados A y B claros, cuyos pasos intermedios se pueden filmar y cuyo cambio se verifica en pantalla; versión rápida de 30–90 s o versión completa de 3–8 minutos.
- No aplica: hablar de una persona → `personalDocumentary.md`; solo puntos de venta → `ecommerceAds/productVideo.md`; concepto puro sin proceso filmable → `educationalVideos/scienceExplainer.md`; que alguien lo repita paso a paso → `educationalVideos/skillTutorial.md`; proceso de cocina → `foodAndLifestyle/cookingVideo.md`.
- **Premiso: del estado A y del estado B hace falta una foto del objeto real.** Sin foto de destino no se empieza — si el destino no está claro, los pasos no tienen criterio.

## 2. Preguntas de arranque

Una a la vez; a cada una, dos opciones concretas.

1. **¿Cómo es el punto de partida y cómo es el final?** Una foto o una frase para cada uno.
2. **¿Cuántos pasos hay? ¿Cuál es el más propenso a fallar?** — La dificultad decide el reparto de tiempo.
3. **¿Se pueden filmar "las manos" y "las herramientas" o solo el producto terminado?** — Si solo se puede filmar el producto, cambia a video de producto o no se filma.
4. **¿Hay condiciones para time-lapse?** "¿Cámara fija, luz estable y tiempo suficiente; las tres?"
5. **¿Hasta dónde llega la marca y el precio?** "¿Todo tapado, logotipo a la vista, o hay que decir el modelo?"

Si dicen "tú verás", se cierra así: filmar la versión completa de 3–8 min y cortar una rápida de 60 s, time-lapse de cámara fija + primeros planos en mano, marca totalmente tapada, tarjetas de protección y aviso en los pasos peligrosos; se puede revertir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Versión rápida | 30–90 s | Los primeros 3 s deben ser el destino; solo 3–5 cambios clave |
| Versión completa | 3–8 min | Si pasa de 8 min, se divide en dos entregas por etapas; no se aprieta con aceleraciones |
| Sonido | Sonido de campo primero (herramientas, materiales, ambiente); narración contenida | Herramientas y materiales en pistas separadas |
| Subtítulos | Una línea por paso: qué se hace + cuánto tardó | El tiempo es un valor medido en campo |
| Seguridad | EPP (mascarilla, gafas, guantes) y tarjeta de aviso para acciones peligrosas | Electricidad, corte, altura, polvo, químicos: cada uno con su protección; no sustituir el proceso real con imágenes generadas |

## 4. Estructura

Versión completa de 3 minutos:

| Segmento | Duración | Porcentaje | Qué debe mostrar la imagen |
|---|---|---|---|
| Resultado adelantado | 0–9 s | 0–5% | Primero el destino: el producto girando o un primer plano clave |
| Punto de partida | 9–27 s | 5–15% | Material prima, lugar vacío, caja sin abrir; el EPP puesto entra en cuadro |
| Pasos | 27–108 s | 15–60% | Un tramo por paso; cada paso con su "prueba del cambio": se cortó, se montó, se alisó |
| Dificultad | 108–135 s | 60–75% | El paso más propenso a fallar, con tiempo suficiente; se permite un fallo |
| Contraste | 135–171 s | 75–95% | A y B yuxtapuestos con misma cámara, misma luz, misma composición |
| Cierre | 171–180 s | 95–100% | Un "y entonces qué": para qué sirve ahora, o cuánto tardó en total |

Tres posiciones para el aviso de seguridad: en el punto de partida entran el EPP y el permiso de trabajo; 1,5–3 s antes de la primera acción peligrosa, tarjeta de aviso; si el tramo de dificultad incluye una acción peligrosa, se repite la marca en la esquina, sin tapar la zona de trabajo.

Tres restricciones duras: el grano de detalle lo decide "si se ve el cambio", no la lista de proceso; la dificultad siempre queda; el plano de contraste es de misma cámara, misma luz y misma composición.

## 5. Lista de activos

| Activo | ¿Necesario? | Placa | Descripción |
|---|---|---|---|
| El objeto en sí | Obligatorio | Estados antes/después (escritura de variante) | Dos estados del mismo objeto, no dos objetos |
| Mesa de trabajo y espacio | Obligatorio | Vista principal | Para decir dónde está la cámara fija y de dónde viene la luz |
| Herramientas | Obligatoria | Solo las recurrentes | |
| Manos | Si aparecen en pantalla | Las mismas manos, los mismos guantes | Que no haya desfase entre antes y después |
| Material de time-lapse | Si hay condiciones | — | Cámara fija, luz fija |
| EPP | Si hay pasos peligrosos | Placa de utilería | Se filma junto con el permiso de trabajo en el punto de partida |

El proceso real se filma siempre. La generación solo rellena ángulos que no se pueden filmar: macro, corte transversal, estructura interior, animación de principio; y se marca "esquema".

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 2, 5 | Ordenar por pasos, no por tiempo: una línea por paso con "qué cambió aquí"; los pasos peligrosos se marcan aparte; crear hoja de datos (tiempos medidos, modelos de material, parámetros) |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1, 7; [Reglas de formato/activos](../../methods/formatRules/assets.md) 5, 6 | Los estados antes/después se escriben como variante, con la referencia apuntando a la imagen base |
| S4 | [Segmentación y armado](../../methods/segmentationAndAssembly.md) 7; [Diseño de planos](../../methods/shotDesign.md) 7; [Actuación y movimiento](../../methods/actingAndMovement.md) 10, 11 | Solo prompts de planos de relleno; uno por microevento; el bloque de física escribe cómo responde el material a la herramienta; los cortes usan inserción y corte de coincidencia (mismo lugar en tiempos distintos) |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | Doble vía: time-lapse completo con cámara fija + primeros planos en mano para las acciones clave |
| S6 | [Sonido](../../methods/sound.md) 2, 3 | Sonido de herramientas y materiales pegado tramo a tramo; cortes, aprietes, adhesivos y encajes se graban aparte; la música no tapa el sonido de campo |

De esta categoría no se usan: historia y dramaturgia, y la parte de actuación de actuación y movimiento.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Pedir las dos fotos A y B del objeto real; hoja de datos en papel | Especificaciones + hoja de datos |
| S1 | Tabla de pasos | Tabla de pasos |
| S2 | Inventario de objeto, herramientas, manos, time-lapse y EPP | Tabla de material |
| S3 | Placa antes/después del objeto, vista principal de la mesa (solo si hay planos de relleno) | Activos adoptados |
| S4 | Prompts de planos de relleno (puede quedar vacío) | Lista de planos de relleno |
| S5 | Time-lapse filmado + primeros planos como eje; relleno superpuesto | Montaje inicial |
| S6 | Sonido de campo, subtítulos, aceleraciones y cámara lenta alternadas | Versión mezclada |
| S7 | Verificación por separado de rápida y completa; revisión de avisos de seguridad y tomas de protección | Las dos piezas finales |

## 8. Lista de verificación

- [ ] Los primeros 3 s muestran el destino (en ambas versiones)
- [ ] Cada paso tiene un cambio visible
- [ ] El contraste antes/después es de misma cámara, misma luz, misma composición
- [ ] Manos, herramientas y ropa coherentes entre antes y después
- [ ] Los subtítulos de paso sincronizados con la imagen; el tiempo es medido
- [ ] El tramo de dificultad conserva el fallo o la repetición
- [ ] El EPP entra en el punto de partida; hay tarjeta antes de la primera acción peligrosa
- [ ] No se sustituyó el proceso real con imágenes generadas

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Pasos planos, sin foco | Se montó según la lista de proceso | Dar tiempo completo al paso más propenso a fallar; comprimir el resto |
| Toda la pieza con cámara fija, como cámaras de seguridad | Solo hay time-lapse | Sumar un primer plano en mano por paso, con inserción |
| El contraste no coincide de cámara | No se fijó la cámara antes | Volver a filmar el contraste o usar "panorámica desde el mismo sitio" |
| Solo hay sonido de ambiente, sin herramientas | No se grabó aparte | Grabar los sonidos clave por separado |
| El final no tiene "y entonces qué" | Se queda girando el producto | Añadir una frase de uso o el tiempo total |
| La aceleración tapa los pasos | También se aceleraron los pasos clave | Los pasos clave a velocidad normal; solo se comprime espera y repetición |
| El time-lapse parpadea | La luz natural de la ventana cambia | Time-lapse con luz artificial fija y cortinas cerradas |
| El producto final no parece el mismo objeto | Se cambiaron ángulo y fondo | Punto de partida y destino: una foto cada uno, misma cámara y mismo fondo |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real; los tiempos son de muestra medido.

- Necesidad: "Estoy renovando una vieja mecedora de ratán que dejó mi abuela; quiero convertirlo en video."
- Valores: estado A con la tapa de ratán agujereada y el marco sin pintura; estado B con ratán nuevo y barniz bien dado; versión completa de 3 minutos + rápida de 60 s; time-lapse de cámara fija + primeros planos en mano; sin marca.
- Frase: en cada tramo se ve "que cambió" — se arrancó el ratán, el marco quedó brillante, el ratán volvió a tejido.

Tabla de pasos (producto del S1):

| Paso | ¿Qué cambió aquí? | Tiempo medido | Plano | Peligro |
|---|---|---|---|---|
| 1 Arrancar el ratán viejo | La tapa rota queda como marco desnudo | 40 min | Time-lapse a 6 s + tijera en primer plano | Tijeras |
| 2 Lijar y pintar | El marco gris queda como madera brillante | 3 h | Un lijado y corte; pintura con tiempo completo | Polvo: mascilla y gafas; pintura: ventilar abriendo ventanas |
| 3 Tejer el ratán | Los juncos uno a uno llenan todo el asiento | 6 h | Time-lapse + primer plano de manos | — |
| 4 Rematar el borde | La última vuelta aprieta, la tapa queda tensa | 30 min | Dificultad, tiempo completo, incluye una repetición por flojedad | — |

Estructura concreta: 0–9 s la mecedora nueva girando; 9–27 s la silla rota + mascilla y gafas puestas en cuadro, subtítulo "protección antes de lijar"; 27–108 s pasos 1–3; 108–135 s el remate, la primera vez quedó flojo y se repite; 135–171 s silla vieja y nueva con misma cámara; 171–180 s "10 horas en total; la silla que la abuela usó 30 años".

El error más fácil: poner las tres horas de lijado enteras. El lijado sin cambio visible se corta a una sola vez y se deja el destello para el momento de la pintura.
