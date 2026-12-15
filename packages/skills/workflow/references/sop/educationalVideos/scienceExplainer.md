# Explicación divulgativa

Se entrega **una cadena de explicación que se puede repetir**: fenómeno → por qué → por qué de ese por qué → en qué caso no se cumple. Criterio: ¿puede el espectador contar la causalidad de este video a un tercero con una frase suya? Si no, solo leíste la enciclopedia en voz alta. La divulgación responde "¿por qué es así?"; el tutorial responde "¿cómo lo hago?".

## 1. Cuándo aplica / no aplica

- Aplica: explicar un fenómeno, principio, mecanismo o idea falsa; desmentir; conceptos; temas del tipo "¿por qué X hace Y?".
- No aplica: enseñar a hacer una cosa concreta → `skillTutorial.md`; curso sistemático con clases, capítulos y evaluación → `courseVideo.md`; hablar de una obra audiovisual → `filmCommentary.md`; muestra de puntos de venta de producto → `ecommerceAds/productVideo.md`.
- **Criterio en una frase: quitando las imágenes y dejando solo la voz, ¿el espectador repite la causalidad?** Si sí, es divulgación; si hay que mirar la operación para seguir, es tutorial.
- Premiso: la idea falsa que hay que desmontar debe decirse primero con claridad — si el espectador no sabe en qué se equivoca, la explicación no tiene dónde caer.

## 2. Preguntas de arranque

Pregunta solo lo pendiente y agrupa lo relacionado; reutiliza decisiones del proyecto y delegaciones explícitas.

1. **¿Qué malentendido concreto se corrige?** "«El caldo de huesos aporta calcio» o «el agua del día siguiente causa cáncer»" — un malentendido, un video.
2. **¿Para quién?** "¿Alguien sin bases o alguien con algo de conocimiento pero que lo recuerda mal?" — Decide si la primera frase entra por el sentido común o por el contraejemplo.
3. **¿Hay evidencia visible a simple vista?** "¿Experimento, microscopio, corte, cámara lenta, comparación — cuál se puede hacer?" — Si no hay ninguna, cambia a entrevista.
4. **¿En qué frase cae la conclusión?** — Si no se puede escribir esa frase, no se entra a S1.
5. **¿Cuánto dura?** "¿Corta de 60–180 s o media larga de 5–10 min?" — Decide en cuántos eslabones se desmonta, no cuán profundo se explica.

Si dicen "tú verás", se cierra así: desmontar un malentendido, para cero bases, un juego de experimentos comparativos, 90 segundos; se puede revertir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración corta | 60–180 s | Pasar de 180 s, versión media larga o pieza aparte |
| Duración media larga | 5–10 min | Pasar de 8 min, un subtítulo cada 3–4 min |
| Cambio de imagen | Cada 7–10 s | Cuenta cambiar de plano, de gráfico o de toma de experimento |
| Proporción de puntos | 1 núcleo + 2–3 de apoyo | Cada punto ≤ 30 s |
| Locución | 4–5 palabras por segundo | La primera vez que aparece un término, nota en lenguaje llano |
| Rigurosidad | No decir causalidad donde solo hay correlación; no citar "investigaciones demuestran" sin fuente rastreable; la conclusión con sus condiciones de validez | Materiales y datos con fuente visible |

## 4. Estructura

Base de 90 segundos; la versión media larga amplía anillos ("un anillo de mecanismo, 45–90 s") sin sumar puntos de apoyo:

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Conclusión contraintuitiva | 0–9 s | 0–10% | Una frase contraria al sentido común o una imagen anómala; sin "hola, hoy hablamos de…" |
| Anclaje del fenómeno | 9–18 s | 10–20% | Un escenario concreto que haga decir "esto me pasa a mí" |
| Primer anillo del mecanismo | 18–45 s | 20–50% | La causa directa; una frase de causalidad por frase |
| Segundo anillo del mecanismo | 45–63 s | 50–70% | Una capa más de "¿y por qué eso?" — la frontera entre explicar a fondo y leer la enciclopedia |
| Ancla de analogía | 63–72 s | 70–80% | Un objeto cotidiano de comparación, indicando dónde deja de ser equivalente |
| Límites y contraejemplos | 72–81 s | 80–90% | En qué casos no se cumple; sin este tramo, la conclusión es una superstición nueva |
| Conclusión repetible | 81–90 s | 90–100% | Una frase que se pueda transmitir; sin resumir la pieza entera |

Versión media larga: los siete segmentos se conservan; los dos anillos de mecanismo se expanden a 2–3 anillos cada uno; el resto no se expande.

Tres restricciones duras: los conectores entre tramos de mecanismo deben ser de causalidad (por lo tanto, entonces, así que); al menos tres causalidades caen en imagen a lo largo de la pieza; hay tramo de límites.

## 5. Lista de activos

| Activo | ¿Necesario? | ¿Placa obligatoria? | Descripción |
|---|---|---|---|
| Esquemas / diagramas de principio | Obligatorios (≥ 2) | Especificación gráfica | La misma gráfica se reutiliza entre planos; la paleta no cambia con la luz de la escena |
| Divulgador | Si aparece en pantalla | Recomendado (placa de personaje) | Misma imagen en toda la cuenta |
| Material de experimento / demostración | Si hay tramo de evidencia | Placa de utilería clave | Debe producir de verdad un cambio visible |
| Gráficos de datos | Si hay datos | Especificación gráfica | Unidades, escalas y fuente en la gráfica |
| Tarjetas de subtítulo | Obligatorias | Especificación gráfica | Plantillas para tarjeta de término, de cifra y de conclusión |

Los activos gráficos no entran al canal de generación; se hacen en posproducción. La generación sirve para animación de principio, esquemas microscópicos y escenas de analogía; los resultados de experimentos reales se filman primero; los planos esquemáticos generados deben poder reconocerse como esquemas.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 2, 3, 4, 8 | Producir la tabla de cadena: conclusión / fenómeno / primer anillo / segundo anillo / analogía / límites / frase de conclusión; si no se llenan las siete casillas, aún no está pensado |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1, 3 (utilería); [Luz y color](../../methods/lightingAndColor.md) 6 | La paleta de los esquemas es propuesta; se fija una vez; estilo de gráficas, lenguaje de flechas y tipografía congelados |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 1, 7, 8; [Actuación y movimiento](../../methods/actingAndMovement.md) 11; [Redacción de prompts](../../methods/promptWriting.md) 1 | Los planos de demostración se escriben en tres tiempos "antes → durante → después"; los microscópicos y de corte llevan encuadre y distancia fijos ("5 cm de la superficie, cenital perpendicular"); burbujas, disolución y hinchazón escriben la respuesta real del material |
| S5 | [Generación y revisión](../../methods/generationAndRevision.md) 1 | Primero los planos de demostración; confirmar que se ve el cambio y después sumar los de explicación |
| S6 | [Sonido](../../methods/sound.md) 9; [Guion y voz en off](../../methods/scriptsAndNarration.md) 4, 6 | Locución de4–5 palabras por segundo; la frase de conclusión en una pantalla sola, con ≥2 s de pausa; subtítulos durante toda la pieza |

De esta categoría no se usan: historia y dramaturgia, y los grupos de actuación y movimiento.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Conseguir las dos frases: "el malentendido a desmontar" y "la conclusión a la que se cae"; fijar versión de duración | Especificaciones |
| S1 | Tabla de cadena → guion de locución | Tabla de cadena + guion |
| S2 | Inventario de activos gráficos, material de demostración y divulgador | Tabla de activos |
| S3 | Primero los activos gráficos (esquemas ≥2, gráficas, plantillas de tarjetas) | Activos adoptados |
| S4 | Un plano, una información; planos de esquema y de rodaje alternados; una imagen no pasa de10 s | Prompts de storyboard |
| S5 | Planos de demostración → planos de explicación → ensamblaje | Montaje inicial |
| S6 | Mezcla de locución, subtítulos, tarjeta de conclusión; la voz autorizada puede prepararse antes de S4–S5 como reloj maestro | Versión mezclada |
| S7 | Lista del punto8 + prueba de transmisión (que alguien la vea y la cuente con sus palabras; anotar qué eslabón faltó) | Pieza final |

## 8. Lista de verificación

- [ ] En los primeros3 s hay conclusión contraintuitiva o imagen anómala, sin presentación
- [ ] Un solo malentendido; puntos de apoyo ≤3, cada uno ≤30 s
- [ ] El mecanismo se persigue al menos dos capas de "¿por qué?"
- [ ] Hay una analogía con objeto cotidiano, indicando dónde deja de ser equivalente
- [ ] Hay tramo de límites o contraejemplo
- [ ] Prueba de transmisión superada
- [ ] Cambio de imagen cada7–10 s; los conectores entre tramos de mecanismo son todos de causalidad
- [ ] Datos e investigaciones con fuente visible; términos con nota en llano al aparecer
- [ ] No se confundió correlación con causalidad; la conclusión lleva condiciones de validez

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Al terminar no se sabe qué explicó | Hay puntos, no cadena de causalidad | Reescribir la cadena; cada tramo conectado con "porque… por lo tanto…" |
| Se cae en los3 primeros s | El inicio construía contexto | Subir la conclusión al segundo0 |
| Abandono a mitad | La imagen no cambia en10 s | Insertar gráficas, cortes, cámara lenta, animación de analogía |
| El espectador aprende una versión más equivocada | No hay tramo de límites | Sumar límites: bajo qué condiciones no se cumple |
| La analogía confunde más | El objeto de comparación no es equivalente | Cambiar a un objeto equivalente; añadir "lo que no es igual es…" |
| El argumento no se sostiene | Citas vacías y correlación tomada por causalidad | Sumar fuentes; "provoca" → "se asocia con"; borrar cifras sin fuente |
| La animación microscópica se toma por microscopio real | No se marcó | En la esquina de lo micro y lo de corte, marca "esquema" |
| El segundo anillo es el primero dicho de otra manera | No se persiguió de verdad | El segundo anillo debe responder "¿y por qué eso?" con una causa más profunda |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real; las cifras se rellenan con datos proporcionados o medidos y con su fuente.

- Necesidad: "Quiero desmentir «el caldo de huesos aporta calcio»."
- Valores: desmontar un malentendido, para cero bases, un juego de experimentos comparativos (calcio del mismo caldo vs. un vaso de leche, con datos de análisis públicos), 90 segundos.
- Frase: el espectador puede transmitir "que el caldo se ponga blanco no es que tenga más calcio; el calcio queda en el hueso y no sale".

Tabla de cadena (producto del S1):

| Casilla | Contenido |
|---|---|
| Conclusión | Un caldo de huesos hervido tres horas tiene mucho menos calcio que un vaso de leche |
| Fenómeno | En casa, los mayores le dan caldo a los niños "para el calcio"; cuanto más blanco, más nutritivo parece |
| Primer anillo | Porque el calcio del hueso es un cristal insoluble en agua; por mucho que hierva, se disuelve muy poco |
| Segundo anillo | ¿Y por qué no se disuelve? Porque solo se descompone en condiciones ácidas, y el caldo es neutro |
| Analogía | Como intentar disolver piedra caliza con agua caliente — pero lo que no es igual: el colágeno y la grasa del hueso sí se disuelven |
| Límites | Con vinagre y cocción larga se disuelve un poco más, pero aún muy por debajo de un vaso de leche; la proteína y la grasa del caldo tampoco son cero |
| Frase de conclusión | El caldo blanco es grasa, no calcio |

Imagen de0–9 s: una olla de caldo lechoso junto a un vaso de leche, subtítulo "¿cuál tiene más calcio?"; de45–63 s el esquema del cristal lo hace la generación, con la marca "esquema" en la esquina.

El error más fácil: escribir "las investigaciones demuestran que el caldo casi no tiene calcio" sin fuente. Cada cifra debe señalar un dato de análisis verificable.
