# Tráiler

Dos criterios: **al terminar puedes repetir "qué va a pasar", pero no puedes decir "cuál es el resultado".** Si dices el resultado, es un spoiler; si no puedes decir qué va a pasar, es un clip de ambiente. Esta categoría tiene una sola acción: controlar la información — qué se da, qué se esconde, qué se induce a creer; primero se fija, después se monta.

## 1. Cuándo aplica / no aplica

- Aplica: estrenos de pieza, serie, cortometraje, evento, curso o juego; tráiler previo, tráiler oficial, versión corta para redes. Larga de 90–150 s; corta de 15–60 s.
- No aplica: la pieza en sí → `shortDrama/`, `promotionalVideos/`; backstage → `documentariesAndEvents/processDocumentary.md`; solo material al ritmo → `beatSyncedMontage.md`; previa de evento deportivo → `sportsAndEvents/eventPreview.md`; promoción de juego → `gamingAndAnime/gamePromo.md`.
- **Los tres actos son el esqueleto de todas las versiones**; la corta también se comprime en tres: el arranque frío da ambiente, no eventos; la escalada pregunta cada vez más concreto; tras el silencio, caen título y fecha.

## 2. Preguntas de arranque

Una a la vez. La2 importa más que la1: el tráiler vende la pregunta, no la respuesta.

1. **¿Qué tres cosas debe saber el espectador al terminar?** — Escritas en tres frases.
2. **¿Qué cosa no se puede dar en absoluto**: el desenlace, el asesino, el giro, o quién es esa persona?
3. **¿Alcanza el material de la pieza para montar 90 s?** — Si la pieza se generó en este proyecto, elegir de los clips adoptados.
4. **¿Título y fecha de estreno fijados?**

Si no se puede responder, valores conservadores: larga de 120 s + corta de 30 s; solo las tres cosas; desenlace y giros nunca; se puede revertir.

## 3. Especificaciones

| Elemento | Larga (tráiler oficial) | Corta (previa / video corto) |
|---|---|---|
| Duración | 90–150 s | 15–60 s |
| Voz en off | 3–6 frases cortas, entre planos | 0–2; si se puede evitar, mejor |
| Tarjeta de título | Una vez, con un pulso de silencio antes | Una vez |
| Tarjeta de texto | 3–4 palabras, menos de 1 s | 3–4 palabras, menos de 0,5 s |

## 4. Estructura

Larga base de 120 segundos:

| Segmento | Acto | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|---|
| Arranque frío | I | 0–36 s | 0–30% | Planos amplios, cortes lentos; presenta el mundo y el protagonista; da ambiente, no eventos |
| Escalada | II | 36–90 s | 30–75% | Conflicto claro; cortes más rápidos; información capa a capa; la pregunta cada vez más concreta |
| Silencio | III | 90–102 s | 75–85% | Un pulso de pausa: la música se corta, la imagen se detiene |
| Tarjeta de título | III | 102–108 s | 85–90% | El título cae en el golpe más fuerte; el texto debe quedarse |
| Cierre | III | 108–120 s | 90–100% | Una línea de fecha o un plano de cierre; después negro |

Corta de 30 s: arranque frío 0–6, escalada 6–18, silencio 18–21, tarjeta de título 21–24, cierre 24–30. La de 60 s: los segundos × 2; la de 15 s: sin silencio, orden 0–3 / 3–9 / 9–11 / 11–15.

Tres restricciones duras: cada acto se escribe en una frase de intención, en la primera fila del storyboard; el ritmo sigue a la música — primero elegir música y clavar los giros de los tres actos en la entrada y la explosión; el pulso de silencio siempre se conserva.

## 5. Lista de activos

| Activo | ¿Necesario? | Criterio de calidad |
|---|---|---|
| Material de la pieza | Obligatorio | En dos montones: "lo que se puede dar" y "lo que jamás se da"; carpetas físicas separadas |
| Logotipo del título | Obligatorio | Vectorial, con zona segura; se hace en posproducción; no se le entrega al modelo para dibujar |
| Información de estreno | Obligatoria | Fecha y título con la grafía cerrada |
| Voz en off | Si la hay | 3–6 frases, escritas antes |
| Música | Obligatoria | Elegida primero; marcar los puntos de entrada, explosión y silencio |
| Activos de personaje | Solo si hay planos de relleno | Reutilizar las placas de personaje de la pieza; no hacerlas de nuevo |

Los planos en su mayoría salen de la pieza; la generación solo rellena "el que la pieza no tiene" y sigue el texto de estilo y los activos de la pieza.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Historia y dramaturgia](../../methods/storyDevelopment.md) 7 (suspense) | Primero la tabla de líneas rojas de información (dar / esconder / inducir a creer); después una frase de intención por acto; el tráiler vende una pregunta concreta |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 6 | Reutilizar los activos adoptados de la pieza; que el protagonista parezca otra persona en el acto II es el fallo más grave |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 2, 7; [Segmentación y armado](../../methods/segmentationAndAssembly.md) 7; [Sonido](../../methods/sound.md) 5 | Solo prompts de relleno; de la pieza, elegir "el más amplio" para el acto I y "el más en movimiento" para el II; una frase de diálogo cortada como punto de corte |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | Primero elegir tema; después montar según el tema |
| S6 | [Sonido](../../methods/sound.md) 6, 9 | El punto de la tarjeta de título alineado al golpe más fuerte; voz en off y música en pistas separadas |

De esta categoría no se usan: la cadena de evidencias de guion y voz en off.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Tabla de líneas rojas + intención de los tres actos | Especificaciones + tabla de líneas rojas |
| S1 | Primero elegir música; después ordenar planos; cada punto de corte con su pulso | Tabla de música + tabla de planos |
| S2 | Material de la pieza en dos montones, físicamente separados | Tabla de material |
| S3 | Logotipo del título y tabla de música listos | Gráficos + música |
| S4 | Prompts de relleno (puede quedar vacío) | Lista de planos de relleno |
| S5 | Montar los tres actos según el tema | Montaje inicial |
| S6 | Voz en off, efectos, tarjeta de título | Versión mezclada |
| S7 | Larga + vertical + corta; título y fecha cotejados letra por letra | Tres piezas finales |

## 8. Lista de verificación

- [ ] Larga de 90–150 s; corta de 15–60 s
- [ ] Los tres actos completos; cada acto con su frase de intención
- [ ] Desenlace, verdugo y giros: ni uno dado
- [ ] Voz en off máximo 6 frases; ninguna explica la imagen
- [ ] La tarjeta de título cae en el golpe más fuerte; antes, un pulso de silencio; se queda ≥ 1 s
- [ ] El personaje principal es la misma persona entre planos
- [ ] La vertical se remontó, no se recortó
- [ ] Título y fecha cotejados letra por letra

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Se coló el desenlace | El material no estaba separado | Crear la carpeta "lo que no se puede dar" y no verla al montar |
| Montado, no encaja con la música | Primero la imagen, después la música | Elegir tema; clavar los tres actos en la entrada y la explosión |
| Cada vez sale más largo | Demasiados planos repetidos | Borrar repetidos en el acto I y en la escalada |
| Solo ambiente; no se dice qué va a pasar | La escalada no tiene conflicto concreto | En la escalada, tres conflictos que apunten a una persona o una decisión |
| Los diálogos del tráiler no están en la pieza | Se escribieron diálogos nuevos para el tráiler | El tráiler solo usa diálogos de la pieza; los planos de relleno sin diálogo nuevo |
| La tarjeta de título en vertical se recortó | Se escaló la horizontal | Maquetar la tarjeta en vertical por separado |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Terminamos la primera temporada de nuestro cómic animado en IA; queremos un tráiler de estreno."
- Valores: el material son los clips adoptados de la pieza; larga de 120 s + corta de 30 s; fecha de estreno fijada.

Tabla de líneas rojas (producto del S0):

| Dar | Esconder | Inducir a creer |
|---|---|---|
| Ella puede oír la última frase de los objetos | El costo es olvidar recuerdos (solo un plano en el que no reconoce a un conocido) | Hacer creer que el dueño de la casa de empeños es el villano |
| La casa de empeños va a hipotecarse al banco | El joven del banco también tiene un candado de cobre igual | — |

Intención de los actos: acto I "que se vea esta casa de empeños y sus manos"; acto II "cada vez que usa la capacidad, pierde algo"; acto III "¿sigue usándola?".

| Tiempo | Segmento | Qué se pone |
|---|---|---|
| 0–36 s | Arranque frío | General de la casa de empeños, ella tocando el candado de cobre, esa frase "no abras la puerta" |
| 36–90 s | Escalada | Desenmascarar la falsificación, la escritura, ella reconociendo a la persona equivocada; los cortes cada vez más rápidos |
| 90–102 s | Silencio | La música se corta; ella mira sus propias manos |
| 102–108 s | Tarjeta de título | El título cae en el golpe más fuerte |
| 108–120 s | Cierre | Fecha de estreno + plataforma; después negro |

El error más fácil: montar en la escalada el plano en que el joven del banco saca el candado de cobre — es el giro de la primera temporada y entra en "lo que jamás se da".
