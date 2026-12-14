# Avance de evento deportivo

Criterio: **en silencio, solo leyendo lo que hay en pantalla, ¿se puede decir "quién contra quién, cuándo y dónde verlo"?** Si falta una de las tres, la pieza no sirve. El avance de cine esconde el resultado; el deportivo esconde lo que todavía no pasó y puede cambiar — alineación, lesiones, rachas, resultado. Por eso hay un paso más: qué se da, qué se esconde y cómo se marca "esto es una predicción".

## 1. Cuándo aplica / no aplica

- Aplica: previa de partido con 1–7 días de antelación, previas de serie y jornada, venta de entradas e inscripciones, semanario de previas; corta de30 s, larga de60 s.
- No aplica: repaso de post-partido → `eventHighlights.md`; emoción de la afición → `fanSupport.md`; apertura en sitio → `documentariesAndEvents/eventOpening.md`; avance de cine o serie → `musicAndMotion/trailer.md`.
- **El calendario cambia a diario**: la tarjeta de enfrentamiento, el gráfico de calendario y la pantalla final se hacen en capas reemplazables; si hay cambio de fecha, solo se cambia el texto; no se rehace.

## 2. Preguntas de arranque

Una a la vez. La3 decide el límite — lo que no esté confirmado no se da; si se da y se desmiente, hace más daño que no darlo.

1. **¿Fecha, sede y forma de ver ya están fijas? ¿Habrá cambio de fecha?** — Si puede cambiar, primero solo la versión "por confirmar".
2. **¿Qué tres cosas debe saber el espectador al terminar?** — Escritas en tres frases.
3. **¿Qué información no se puede dar**: alineación inicial, lesiones, información interna, rumores de traspaso?
4. **¿Qué material de jornadas anteriores, escudos e imágenes de jugador tienes?** — Decide qué va filmado y qué, gráfico neutro.

Si no se puede responder, valor conservador: corta de30 s, solo información confirmada, escudos con gráficos neutros propios; se puede revertir.

## 3. Especificaciones

| Elemento | Corta | Larga |
|---|---|---|
| Duración | 30 s | 60 s |
| Primer fotograma | En0 s aparece el enfrentamiento o la hora; sin animación de marca | Igual |
| Duración de fragmento | 1,5–3 s | 2–5 s |
| Pantalla final | ≥2 s | ≥3 s |
| Límite de expresión | Las predicciones llevan "predicción" y "panorama actual"; solo preguntas, sin conclusiones firmes | |

## 4. Estructura

| Segmento | Corta | Larga | Porcentaje | Qué debe lograr |
|---|---|---|---|---|
| Gancho | 0–3 s | 0–6 s | 0–10% | Una acción o un enfrentamiento + una pregunta; sin salir la marca |
| Fondo del enfrentamiento | 3–9 s | 6–18 s | 10–30% | Quién contra quién, qué torneo, qué fase |
| Puntos de interés | 9–21 s | 18–42 s | 30–70% | Corta 2, larga 3; cada uno con 1–2 fragmentos de prueba |
| Calendario y ruta | 21–27 s | 42–54 s | 70–90% | Hora, sede, forma de ver, camino de clasificación; este tramo debe ser reemplazable |
| Cierre con una pregunta | 27–30 s | 54–60 s | 90–100% | Lanza una pregunta concreta; sin respuesta |

Tres restricciones duras: la información en tres capas — obligatoria (hora, enfrentamiento, entrada), suma (estado, cara a cara, lesiones confirmadas) y prohibida (pila de datos, citas largas, rumores sin confirmar); solo preguntas sin concluir ("¿sobrevivirá esta defensa en playoffs?" vale; "van a perder" no); las rachas de anotación con cortes rápidos; el gráfico de enfrentamiento y la comparación de datos, con tiempo suficiente para leerlos.

## 5. Lista de activos

| Activo | ¿Necesario? | Criterio de calidad |
|---|---|---|
| Tarjeta de enfrentamiento y gráfico de calendario | Obligatorios | En capas reemplazables; en la esquina, fecha de actualización; activo central |
| Escudos y colores de equipo | Si los hay | Vectorial o gráfico neutro propio |
| Imágenes de jugador y material histórico | Si los hay | Correspondientes a los bandos del enfrentamiento |
| Tabla de datos | Obligatoria | Récords, tabla, cara a cara; cada dato con fecha de cotejo |
| Hora, sede y entrada | Obligatorios | Cotejados letra por letra |
| Plantilla de pantalla final | Obligatoria | Tres líneas: fecha, sede, entrada |

Lo obligatorio es la **lista de información**, no la placa de ambiente. La generación solo rellena ambiente, transiciones y fondo de barra de datos; sin generar imágenes de partido, caras de jugador ni escudos.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Historia y dramaturgia](../../methods/storyDevelopment.md) 7 (suspense); [Guion y voz en off](../../methods/scriptsAndNarration.md) 2, 3 | Una pregunta + puntos de interés; cada punto con 1–2 fragmentos de prueba; cuanto más concreta la pregunta, más sabe el espectador de qué espera |
| S2–S3 | — | Inventariar "lo que puede cambiar": calendario, tabla, lesiones, entrada; cada punto con fecha de cotejo; tarjeta, gráfico y pantalla final en capas reemplazables |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 4; [Redacción de prompts](../../methods/promptWriting.md) 2 | Solo prompts de relleno; una frase de objetivo por entrada |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | Primero el esqueleto; después los fragmentos; si faltan fragmentos, se recortan puntos de interés; no se alarga |
| S6 | [Sonido](../../methods/sound.md) 3; [Guion y voz en off](../../methods/scriptsAndNarration.md) 6 | Los efectos para segmentar, no uno por corte; una tarjeta de texto, un concepto |

De esta categoría no se usan: diseño de activos, actuación y movimiento, y segmentación y armado.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Tabla de tres capas de información + versión de duración | Especificaciones |
| S1 | Una pregunta + puntos de interés + fragmentos de prueba | Guion |
| S2 | Lo que puede cambiar, con fecha de cotejo y responsable por línea | Tabla de información |
| S3 | Tarjeta de enfrentamiento, gráfico de calendario, pantalla final (capas reemplazables) | Activos gráficos |
| S4 | Prompts de relleno (puede quedar vacío) | Lista de planos de relleno |
| S5 | Esqueleto → fragmentos | Montaje inicial |
| S6 | Efectos, música, tarjetas de texto | Versión mezclada |
| S7 | Maquetación por proporción; hora, sede y entrada cotejadas letra por letra; plan de cambio de fecha | Pieza final + proyecto de capas |

## 8. Lista de verificación

- [ ] Duración según el punto 3
- [ ] Hora, sede, enfrentamiento y forma de ver cotejados letra por letra
- [ ] El inicio es acción o enfrentamiento, y ya aparece el enfrentamiento o la hora
- [ ] Las tres cosas obligatorias dichas; sin pila de datos
- [ ] Las predicciones con calificativo; sin juicios conclusivos; sin rumores como hechos
- [ ] El gráfico de enfrentamiento con fecha de actualización; en capas reemplazables
- [ ] Se lee en silencio; la pantalla final, el tiempo suficiente

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Se coló el resultado | Querían dar certeza | Cambiar a pregunta |
| Fecha u hora de inicio mal | Copiado de captura vieja | Revisar en el canal oficial |
| Quedó como un resumen | Se usaron highlights como eje | Borrar los planos que no sostienen los puntos de interés |
| La información quedó vieja al publicar | Se guardó días sin publicar | Fecha de actualización en la pantalla final; cambio de fecha = solo capa |
| La corta de 30 s con tres puntos de interés | Miedo a borrar | En 30 s, solo 2 |
| El equipo en la tarjeta, con nombre corto | Por ahorrar espacio | Nombre oficial completo; el corto, solo en locución |
| Cambió el calendario y nadie lo tocó | Sin responsable | En la tabla de información, responsable por línea; el día del cambio, cambiar la capa |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Semifinal de nuestra liga amateur de baloncesto; se juega el sábado por la noche; queremos una previa."
- Valores: corta de 30 s; material filmado de partidos anteriores de ambos equipos; escudos con bloques de color numerados propios.

Tabla de tres capas (producto del S0):

| Capa | Contenido |
|---|---|
| Obligatoria | 13 de diciembre, 19:00, polideportivo ×, equipo A contra el equipo B; entrada libre, transmisión en vivo |
| Suma | Los dos, 1–1 en la fase regular; el 3 del equipo A promedia 25 puntos |
| Prohibida | Rumor de lesión del titular del equipo B (sin confirmar); cualquier predicción de marcador |

| Tiempo | Segmento | Qué se pone |
|---|---|---|
| 0–3 s | Gancho | Un choque de las últimas veces entre ambos; subtítulo "la última vez se fue a la prórroga" |
| 3–9 s | Fondo del enfrentamiento | A contra B, semifinal, el que gana va a la final |
| 9–21 s | Puntos de interés | Dos: el 3 del equipo A; la zona del equipo B |
| 21–27 s | Calendario y ruta | Hora, sede, entrada en vivo (capa reemplazable, fecha de actualización en la esquina) |
| 27–30 s | Una pregunta | "¿Esta vez aguantan la prórroga?" |

El error más fácil: tomar el rumor de lesión como punto de interés. Lo que no esté confirmado no se dice; la pregunta se la dejas al partido.
