# Recreación con material ajeno (fan edit)

Con las imágenes de otros cuentas lo tuyo. Un solo argumento; la pieza debe tener "lo que tú añadiste" — comentario, reestructuración, contrapunto o ritmo; solo pegar fragmentos originales no es recreación.

## 1. Cuándo aplica / no aplica

- Aplica: recortar una obra existente (PV de juego, CG, gameplay, anime, cine, material oficial): ritmo al compás, montajes temáticos o de personaje, reestructura de trama, memes, AMV; vertical de 15–90 s, horizontal de 1–3 min.
- No aplica: material oficial → `gamePromo.md`; tu propio proceso de juego → `gameplayEdit.md`; personajes propios como eje → `characterShort.md`; explicar bien una obra → `educationalVideos/filmCommentary.md`; reenvío puro o corte entero → no se hace.
- La línea principal es la edición; la generación solo rellena transiciones, esquemas y partes de expresión personal.

## 2. Preguntas de arranque

Una a la vez; lo conocido se salta.

1. **¿Cuál es el "argumento" de esta pieza**: un personaje, una relación o una emoción? — Una sola, por pieza.
2. **¿Qué fragmentos de obra original o material oficial tienes?** — Decide qué tan denso se puede cortar.
3. **¿Con qué tema y a qué velocidad aproximada?** — La música decide estructura y puntos de corte.
4. **¿Cuánto dura**: vertical 15–90 s o horizontal 1–3 min?

Si dos veces responde "lo que sea", valor conservador: vertical de 60 s; se puede revertir; si no sale el argumento, dar dos direcciones concretas a elegir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración | Vertical 15–90 s; horizontal 1–3 min | Una pieza, un solo argumento |
| Fragmento por material | 1–3 s sobre todo; tramo emocional 4–6 s; nada pasa de 6 s | |
| Total citado | ≤ 2/3 de la pieza; trama clave, desenlace y giros nunca completos | Conservar el ganas de ver la obra original |
| Música | Primero el tema; la velocidad decide segmentos y cortes | |

## 4. Estructura

Montaje al compás vertical de 60 s:

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Gancho | 0–6 s | 0–10% | El fotograma más duro + una frase temática de 3–7 caracteres; primero la emoción, después la información |
| Regla | 6–15 s | 10–25% | Un subtítulo que diga "de qué va esto"; a partir de ahí, sin desviarse |
| Apilado | 15–42 s | 25–70% | Corte en pulso fuerte, empuje en pulso débil; material rotando; la emoción, capa a capa |
| Explosión | 42–54 s | 70–90% | Estribillo o punto de impacto; el fragmento más largo para la emoción |
| Cierre | 54–60 s | 90–100% | Volver al inicio para cerrar bucle, o una contraargumentación |

En horizontal se convierte con los mismos porcentajes.

Tres restricciones duras: una pieza, un solo argumento; la música decide la estructura, no al revés; trama clave, desenlace y momento más brillante nunca completos — la meta es que al terminar "quieras ver la original".

## 5. Lista de activos

| Tipo | Descripción |
|---|---|
| Biblioteca de material | Nombrada por origen, personaje y emoción; en cada fragmento, procedencia y duración |
| Música | Velocidad y pulsos de segmentos anotados |
| Efectos | Acentos, sonidos de transición |
| Plantilla de subtítulos | De 4–7 palabras por entrada |

Cuando el relleno generado sirve de transición o esquema, se alinea con el tono y el ritmo del original.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1 | Primero el tema; después una frase de argumento; después la lista de material; si los tres no cuadran, cambiar de tema |
| S2–S3 | — | El material en cubetas por personaje y emoción; sin placas de activos |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 4; [Redacción de prompts](../../methods/promptWriting.md) 2 | Prompts solo para transiciones y planos de esquema añadidos; tabla de puntos de corte marcada según la velocidad, con la duración de cada fragmento |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | Orden inicial → puntos de corte → velocidad → transiciones; los planos débiles se cambian, sin rellenar a la fuerza |
| S6 | [Sonido](../../methods/sound.md) 3 | La música manda; los efectos puntúan |

De esta categoría no se usan: historia y dramaturgia, diseño de activos, actuación y movimiento, y segmentación y armado.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Fijar argumento y duración | Tabla de especificaciones |
| S1 | Tema + frase de argumento + lista de material | Las tres cosas |
| S2 | Inventario y cubetas de material | Tabla de material |
| S3 | No se hace | — |
| S4 | Tabla de puntos de corte (con duración de cada tramo); prompts de relleno (puede quedar vacío) | Tabla de puntos de corte |
| S5 | Orden inicial → puntos de corte → velocidad → transiciones | Montaje inicial |
| S6 | Música, efectos, subtítulos | Pieza final |
| S7 | Lista del punto 8 | Pieza final |

## 8. Lista de verificación

- [ ] Duración según el punto 3
- [ ] Total citado ≤ 2/3; fragmento ≤ 6 s; trama clave y momento más brillante nunca completos
- [ ] El argumento se dice en una frase; no hay un segundo en la pieza
- [ ] Los cortes caen en pulso fuerte; hay progresión a media pieza

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Material apilado, sin tema | Primero se eligió imagen, después qué decir | Primero el argumento; después elegir material según el argumento |
| Todo el mismo ritmo | Solo se sabe cortar por pulso | En media pieza, más denso; en el estribillo, planos largos; al final, aire |
| Parece tráiler oficial | Se copió el tono y el packaging oficial | Sumar perspectiva propia; cambiar las tarjetas oficiales |
| Al terminar no dan ganas de ver la original | Se completó el momento brillante | Montar hasta "quieras verla" |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real; el juego es de muestra.

- Necesidad: "Quiero un montaje de personaje secundario con las animaciones de trama de un juego."
- Valores: vertical 60 s.
- Argumento: "este secundario cada vez que sale, se interpone entre el protagonista y el golpe".

Tabla de puntos de corte: 0–6 s su primera interposición, 2 s; 6–15 s subtítulo "siempre se pone delante"; 15–42 s cinco interposiciones rotando, 1–3 s cada una; 42–54 s en el estribillo, la mirada que da de vuelta al protagonista, 4 s; 54–60 s, vuelta a la primera interposición.

El error más fácil: en el tramo de explosión, dejar completa la escena más brillante de la animación oficial. Montar hasta "quieras ver la original".
