# Anuncio de flujo (feed ads)

Un solo objetivo: **que se detenga antes de que el dedo deslice y que al detenerse no se sienta engañado.** Es una unidad de prueba lanzada en pauta, así que se escribe de forma modular: al inicio se hacen 3–5 variantes para testear; el cuerpo y la llamada a la acción no cambian. Criterio: ¿esta pieza puede destilar 5 versiones de inicio en un día?

## 1. Cuándo aplica / no aplica

- Aplica: creatividades de conversión en video corto con meta de clic, pedido o captación de datos; versiones multi-inicio para testeo masivo e iteración rápida.
- No aplica: contenido de tráfico orgánico → `salesPitch.md`; video permanente en la página de detalle del producto → `productVideo.md`; exposición de marca sin evaluación de conversión → `brandAds.md`.
- **Premiso: la página de destino (landing, página de detalle, sala de live) y la creatividad deben ser lo mismo.** La creatividad promete A y la landing vende B es la forma más común de quemar presupuesto.

## 2. Preguntas de arranque

Una a la vez; a cada una, dos opciones concretas.

1. **¿Qué acción se evalúa?** "Para venta mira el pedido; para captación mira el formulario" — decide si el cierre es "comprar" o "consultar".
2. **¿A quién apunta esta pieza?** "¿A un propietario nuevo estafado por un test de formaldehído, o a un padre que quiere cambiar el escritorio de estudio de su hijo?" — una pieza apunta a un solo público.
3. **¿Qué beneficio inmediato puede ofrecer?** "Precio directo, regalo, prueba gratis, código con descuento — ¿cuál es real?" — sin beneficio se escriben pruebas; no se inventa.
4. **¿Hay un conflicto visual que se entienda en un segundo?** "Sucio y limpio, antes y después, lento y rápido — ¿cuál se puede filmar?" — los primeros 0.5 s dependen de esto, no del texto.
5. **¿Cuántas versiones de inicio salen a la vez?** — por defecto varias; la pregunta es si 3 o 5.

Si dicen "tú verás", se cierra así: evaluación por pedido, un solo público, descuento real o regalo, un contraste antes/después, 3 versiones de inicio; se puede revertir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración | Frecuente 15–30 s; conversión rápida 10–30 s; un solo impacto 4–10 s | Elegir tramo según el punto de venta y la complejidad del contraste |
| Variantes de inicio | 3–5 | Cada inicio cambia el tipo de entrada, no solo la redacción |
| Primer fotograma | Debe tener sujeto, contraste y ser legible | El primer fotograma es la portada |
| Subtítulos | Fijos durante toda la pieza, palabras clave resaltadas; texto desde el 1.er segundo | Alto porcentaje de reproducción en silencio |

## 4. Estructura

Base de 20 segundos; las demás duraciones reordenan la misma estructura, sin estirar en proporción:

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Impacto de acción | 0–0.5 s | 0–2.5% | Debe haber desplazamiento o cambio (golpe de entrada, empujón rápido, levantada de cabeza, salpicadura); empezar estático es no tener inicio |
| Pregunta en letras grandes | 0.5–1.5 s | 2,5–7.5% | Una línea grande en el centro lanza la duda central; la palabra clave cambia de color |
| Dolor + solución | 1.5–3 s | 7,5–15% | Una frase toca el dolor, otra introduce "este producto"; debe cerrar el círculo con el punto de venta |
| Desarrollo del punto de venta | 3–8 s | 15–40% | Solo 1–2 puntos de venta, cada uno con una prueba visible |
| Confianza / contraste | 8–15 s | 40–75% | Contraste antes/después, lecturas de prueba real, reutilización de escenas; resuelve "¿es un robo?" |
| Precio / promoción | 15–17.5 s | 75–87.5% | Cifra concreta + plazo + condiciones, dicho en una frase |
| Llamada a la acción | 17.5–20 s | 87.5–100% | Una acción + un beneficio visible; en pantalla, además, un elemento direccional |

**Modular**: los tres primeros segmentos son el módulo de inicio reemplazable; los cuatro últimos son el cuerpo fijo. Un cuerpo + 5 inicios = 5 piezas.

## 5. Lista de activos

| Activo | ¿Necesario? | ¿Placa obligatoria? | Descripción |
|---|---|---|---|
| Producto | Obligatorio | Sí (placa de utilería 2×2) | El antes/después son dos estados del mismo objeto; cada estado es una variante aparte |
| Estados antes/después de uso | Si hay segmento de contraste | Una placa por estado | Deben ser distinguibles y no se pueden falsear |
| Persona en pantalla | Si hay segmento de voz en off | Recomendado | La textura depende del movimiento de cámara y la luz, no de cambiar la cara |
| Escena | Al menos 1 | Recomendada | Luz real, evitar aspecto de estudio |
| Utilería de prueba | Si hay segmento de test real | No | Las lecturas se filman, no se generan |
| Stickers de promoción / marca de esquina | Si hay segmento de promoción | Activo gráfico | Tamaño, posición y color fijos, reutilizables en versiones; se superponen en posproducción |

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 2, 3, 7, 8 | Produce la matriz de inicios: 3–5 inicios × el mismo cuerpo; cada inicio escribe "qué público + qué conflicto + qué fotograma inicial"; en un A/B solo cambia una variable |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1, 4, 7; [Luz y color](../../methods/lightingAndColor.md) 1 | "Sucio" es un estado del activo, no una corrección de color; no se oscurece la imagen para fingir suciedad |
| S4 | [Segmentación y armado](../../methods/segmentationAndAssembly.md) 7; [Diseño de planos](../../methods/shotDesign.md) 2; [Redacción de prompts](../../methods/promptWriting.md) 2 | Los primeros 3 s se escriben con cortes en grano de 0.5 s; el plano de impacto es primer plano cerrado; las variantes de inicio comparten el mismo grupo de imágenes de referencia y las mismas constantes, cambiando solo el contenido; si no, no se mide la diferencia entre inicios |
| S5 | [Generación y revisión](../../methods/generationAndRevision.md) 1 | Primero sacar versiones de 4 s de los 3 inicios y compararlas en paralelo; elegir una y completar el cuerpo |
| S6 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 6; [Sonido](../../methods/sound.md) 9 | Tamaño de subtítulo legible en pantalla pequeña; la locución no pasa de 5 palabras por segundo |

De esta categoría no se usan: historia y dramaturgia, y las escenas principales y de grupo de actuación y movimiento.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Preguntar la métrica de evaluación y pedir la página de destino; fijar duración y número de versiones de inicio según el punto 3 | Orden de trabajo (duración, versiones de inicio, tamaño de subtítulo) |
| S1 | Matriz de inicios + guion del cuerpo | Matriz de inicios + guion |
| S2 | Inventario de producto y estados antes/después, persona en pantalla y escena según lo que pida cada inicio | Tabla de activos |
| S3 | La placa de producto es obligatoria; el resto según necesidad | Activos adoptados |
| S4 | Primeros 3 s en grano de 0.5 s; una información por plano en el cuerpo | Prompts de storyboard |
| S5 | Versiones de 4 s de los inicios en paralelo → completar cuerpo → ensamblar cada versión | Montaje inicial por versión |
| S6 | Subtítulos, palabras clave con cambio de color, locución | Versión mezclada |
| S7 | Prueba en silencio + prueba en pantalla pequeña a un brazo de distancia + lista del punto 8 | Piezas finales por versión de inicio |

## 8. Lista de verificación

- [ ] En 0–0.5 s hay desplazamiento o cambio
- [ ] Antes de 1.5 s hay letras grandes legibles en pantalla
- [ ] La promesa de los primeros 3 s cierra el círculo con el punto de venta real del producto
- [ ] La pieza tiene solo 1–2 puntos de venta
- [ ] Hay al menos un plano de prueba real con lectura visible
- [ ] El precio promocional es cifra real + plazo real + condiciones reales
- [ ] El cierre tiene una sola acción y coincide con la página de destino
- [ ] Se entiende en silencio; con el teléfono a un brazo de distancia todavía se reconocen las letras
- [ ] La información clave no pisa el borde inferior ni el derecho de la imagen

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Buen retención, baja conversión | El inicio no conecta con el punto de venta; el espectador se siente engañado | El tercer segmento debe recibir el segundo; en 3 s hay que decir qué es "este producto" |
| Se cae en los primeros 3 s | El inicio es logo, plano vacío o presentación propia | Empezar con el impacto de acción |
| Las 5 versiones no arrancan | Los 5 inicios dicen en realidad lo mismo | Cambiar el tipo de entrada, no la redacción |
| La pieza decae en un día | Una sola versión en pauta dura | Sumar 3–5 inicios nuevos por semana, sin tocar el cuerpo |
| Rebote alto en la página de destino | La creatividad y la landing no son lo mismo | Creatividad y landing con el mismo texto y las mismas imágenes |
| En el contraste los dos zapatos no son el mismo par | Por ahorrar esfuerzo | Mismo par: izquierdo vs. derecho, misma cámara, misma luz |
| El segmento de precio no convence | Precio de lista y plazo vagos | Escribir "precio de campaña + fecha de cierre + condiciones"; solo con respaldo real |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Espuma limpiadora de zapatos; se va a pauta en feed, evaluación por pedido."
- Valores: evaluación por pedido; cuerpo de 20 s; beneficio inmediato "precio de campaña + cierre hoy a las 24 h" (real); conflicto visual "un zapato sucio frotado y otro sin frotar"; 3 versiones de inicio.
- Frase: en los primeros 3 s prometer "las zapatillas amarilleadas se salvan en 30 segundos"; el contraste posterior debe cumplirlo.

Matriz de inicios (compartida por las tres versiones del cuerpo de 3–20 s):

| Versión | Público | Conflicto | Fotograma inicial | Pregunta en letras grandes |
|---|---|---|---|---|
| A | Estudiantes | Descubre el zapato amarillado antes de educación física | La espuma "pum" cubre un zapato sucio | "¿Zapatillas amarilleadas, se salvan en 30 segundos?" |
| B | Trabajadores | El zapato se ensucia el lunes por la mañana | Un zapato limpiando el barro de la escalera del metro | "A las 7 de la mañana, ¿zapato sucio, qué hago?" |
| C | Padres | El zapato del niño se ensucia todos los días | Un niño pisa un charco | "¿Todavía hay que cepillar los zapatos todos los días?" |

Cuerpo: 3–8 s sin agua, un solo frotado; 8–15 s contraste del mismo par izquierdo vs. derecho (misma cámara); 15–17.5 s "precio de campaña × euros, cierre hoy a las 24 h"; 17.5–20 s "toca el enlace de abajo" con sticker de flecha.

El error más fácil: los tres inicios solo cambian la redacción, no el público ni el fotograma inicial, y el test no muestra diferencias.
