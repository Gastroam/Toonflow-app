# Resumen de evento deportivo

Solo se hace **el orden de lo ya ocurrido**. Criterio: en silencio, en los primeros 3 s, ¿se ve quién ganó? Si no, reordena la barra de resultado; si se ve pero entre jugadas no se entiende la causalidad, vuelve a montar el grupo de jugadas.

## 1. Cuándo aplica / no aplica

- Aplica: highlights de un partido, repaso de jornada y temporada, resumen individual de jugador, semanario de evento; corte vertical de 60–90 s, highlight horizontal de 3–8 min.
- No aplica: repetición completa y piezas largas de táctica; previa → `eventPreview.md`; emoción de la afición → `fanSupport.md`; desglose de gestos → `sportsTutorial.md`.
- La línea principal es la edición; quien solo necesita edición sin generación, según `sopRouting.md` 1 se declara el límite.

## 2. Preguntas de arranque

Una a la vez.

1. **¿Cuál es el resultado**: marcador, remontada o récord personal? Escrito en una frase. — Decide qué va en los primeros 3 s.
2. **¿Para quién**: afición del equipo, espectador neutral o quien no vio el partido? — El "resultado" de esos tres se define distinto.
3. **¿Cuántas cámaras tienes y hay sonido directo o pista de comentarista?** — Decide el montaje y la mezcla.
4. **¿Una pieza o "pieza principal + grupo de cortes"?** — Decide los tramos de duración.

Si no se puede responder, valor conservador: vertical de 60 s, para espectador neutral; se puede revertir.

## 3. Especificaciones

| Elemento | Corta (corte vertical) | Larga (horizontal completa) |
|---|---|---|
| Duración | 60–90 s | 3–8 min |
| Resultado | En los primeros 3 s | En los primeros 15 s |
| Número de jugadas | 3–6, cada una 8–12 s | 9–24, cada una 8–12 s |
| Ritmo de corte | Dentro de la jugada, un corte cada 2–3 s; en anotaciones, 8–10 s | Igual |

## 4. Estructura

Dos bases: corta de 60 s y larga de 5 min:

| Segmento | Corta | Larga | Porcentaje | Qué debe lograr |
|---|---|---|---|---|
| Barra de resultado | 0–3 s | 0–15 s | 0–5% | Marcador, ganador o la jugada más explosiva; una tarjeta de texto clara de quién ganó |
| Contexto inverso | 3–9 s | 15–45 s | 5–15% | Por qué merece la pena ver: expectativa previa, brecha de tabla, rencores |
| Grupo de jugadas | 9–45 s | 45–225 s | 15–75% | Corta 4 jugadas, larga 15, ordenadas por causalidad |
| Definición | 45–54 s | 225–270 s | 75–90% | El gesto que decidió; una jugada completa, sin trocear |
| Congelado de cierre | 54–60 s | 270–300 s | 90–100% | Resultado, datos clave, próximo partido |

Cuando la corta llega a 90 s, la barra de resultado, el contexto, la definición y el cierre mantienen sus segundos; lo que sobre va todo al grupo de jugadas. Con menos de 3 highlights no se hace resumen; se hace un corte suelto. Con más de 24, se divide en "pieza principal + grupo de cortes". Entre jugadas debe haber causalidad: por qué se dio ese gol, qué cambió — apilar goles es flujo de material, no resumen.

## 5. Lista de activos

| Activo | ¿Necesario? | Criterio de calidad |
|---|---|---|
| Lista de resultados | Obligatoria | Código de tiempo, marcador, jugador, tipo de evento; cada línea alineada — decide a la vez el orden de montaje y los subtítulos |
| Tabla de prioridad de cámaras | Obligatoria con multicámara | Las anotaciones con la cámara principal; las reacciones, al público y al banquillo |
| Pista de comentarista | Si la hay | En capa separada del sonido directo |
| Plantilla de barra de marcador y de datos | Obligatorias | Tamaño, posición y zona segura fijos |
| Primer fotograma de portada | Obligatorio | Con el plano del resultado |

**No se generan imágenes de partido, escudos, camisetas ni caras de jugadores**; los lentos se hacen con velocidad del propio material; sin generación para inventar instantes. La generación solo rellena transiciones, planos vacíos y fondos de barra de datos.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 3 | Sin guion; lista de resultados + orden de jugadas; cada jugada marcada con "qué cambió" |
| S2–S3 | — | Sin placas de personaje; solo barra de marcador, barra de datos y primer fotograma de portada |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 4; [Redacción de prompts](../../methods/promptWriting.md) 2 | Solo prompts de relleno (transición, plano vacío, fondo de barra de datos); una frase de objetivo por entrada |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | Primero montar las jugadas; después relleno; el relleno se inserta entre jugadas, nunca dentro de la acción |
| S6 | [Sonido](../../methods/sound.md) 2, 6 | Sonido directo de base, comentarista elevando picos, música cediendo; marcador y nombres de jugador cotejados letra por letra |

De esta categoría no se usan: historia y dramaturgia, diseño de activos, actuación y movimiento, y segmentación y armado.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Primero la frase de resultado y la versión de duración | Especificaciones |
| S1 | Lista de resultados + orden de jugadas | Lista de resultados |
| S2 | Material multicámara, pista de comentarista, datos de marcador | Tabla de material |
| S3 | Barra de marcador, barra de datos, primer fotograma de portada | Activos gráficos |
| S4 | Prompts de relleno (puede quedar vacío) | Lista de planos de relleno |
| S5 | Montar jugadas → relleno | Montaje inicial |
| S6 | Sonido directo, comentarista, música, subtítulos | Versión mezclada |
| S7 | Verificación con la lista del punto 8 | Corta + larga |

## 8. Lista de verificación

- [ ] Duración y número de jugadas según el punto 3
- [ ] En los primeros 3 s, el marcador o la jugada más fuerte (en la larga, dentro de 15 s)
- [ ] Cada jugada explica "qué cambió"
- [ ] La jugada definitoria con al menos 8 s completos
- [ ] Marcador, tiempo, nombres y dorsales cotejados letra por letra
- [ ] Sin imágenes de partido, escudos, camisetas ni caras generadas
- [ ] Impactos a pantalla completa (fundido a blanco, temblor) ≤ 3
- [ ] Vertical y horizontal se sostienen solas; no es un recorte

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Solo goles apilados; al terminar no se sabe quién ganó | El resultado no se adelantó | Barra de resultado al inicio; jugadas reordenadas por causalidad |
| El neutral no entiende el contexto | Se dio por hecho que vio el partido | Sumar una tarjeta en el tramo de contexto inverso |
| En vertical, el protagonista sale del cuadro | Recorte duro al centro | Seguir al sujeto con giro de horizontal a vertical |
| La música tapa al comentarista | Música de punta a punta | Bajar la música en los tramos de comentarista |
| La barra de marcador no cuadra | Montar sin cotejar | La barra de cada jugada sale de la lista de resultados; sin memoria |
| El neutral no sabe quién es quién | Solo dorsales | Barra de nombre la primera vez de los jugadores clave |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "La final de nuestra liga amateur de fútbol; filmé con dos cámaras; quiero un resumen."
- Valores: material filmado con dos cámaras; vertical 60 s.
- Resultado en una frase: "El equipo azul remonta 1–2 en el minuto 88 y se corona".

Lista de resultados (producto del S1):

| Código | Marcador | Jugador | Evento | Qué cambió |
|---|---|---|---|---|
| 23' | 1:0 | Rojo 9 | Gol | El rojo va arriba |
| 61' | 1:1 | Azul 7 | Gol | Empate; el azul sube líneas |
| 79' | 1:1 | Portero azul | Ataja el penalti | Se conserva el empate |
| 88' | 1:2 | Azul 10 | Gol | Remontada |

Estructura concreta: 0–3 s la patada del minuto 88 + barra de marcador "1:2"; 3–9 s tarjeta "perdían en la primera parte; el azul perdió la final el año pasado"; 9–45 s las tres primeras jugadas por causalidad; 45–54 s la jugada del minuto 88 completa, sin trocear; 54–60 s el trofeo + "hasta la próxima temporada".

El error más fácil: empezar con la foto grupal previa. La barra de resultado debe salir primero; en silencio, se ve quién ganó.
