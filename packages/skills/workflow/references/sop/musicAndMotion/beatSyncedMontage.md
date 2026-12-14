# Montaje al ritmo

Dos criterios: **con el sonido apagado, los cortes siguen pareciendo caer sobre el tambor; con el sonido puesto, cada golpe coincide con la acción en pantalla.** Si solo pasa uno, es "un video con música". Esto es aritmética: compases, número de planos y cantidad de material — si los tres no cuadran, no se puede montar, y no se puede. Primero se calcula, después se monta.

## 1. Cuándo aplica / no aplica

- Aplica: ya se tiene un lote de material, o se va a generar un lote, con una pieza musical de ritmo marcado cortada al compás. Corta de 30 s, larga de 90 s; recopilaciones, viajes, ráfagas de producto y montajes de personaje entran.
- No aplica: hay línea narrativa y hay que presentar personas y causalidad → `trailer.md`; la canción completa con sincronía de labios → `musicVideo.md`; solo maquetación de texto → `lyricVideo.md`; re-creación con material de juego o anime → `gamingAndAnime/fanEdit.md`.
- **Primero la canción, después la pieza.** Al revés, el corte siempre cae entre pulsos. Quien solo necesita edición sin generación, según `sopRouting.md` 1 se declara el límite.

## 2. Preguntas de arranque

Una a la vez.

1. **¿La música está fijada?** — Si no, primero elegir tema y medir velocidad (BPM) y posición del primer pulso.
2. **¿De dónde sale el material**: cuántos minutos tienes, cuánto sirve, o hay que generarlo? — Decide qué tan denso se puede montar.
3. **¿"Un corte por pulso" o "un corte cada 4 pulsos"?**
4. **¿Corta de 30 s o larga de 90 s?**

Si no se puede responder, valores conservadores: corta de 30 s, en el tramo principal un corte cada 2 pulsos; se puede revertir.

## 3. Especificaciones

| Elemento | Corta | Larga |
|---|---|---|
| Duración | 30 s | 90 s |
| Precisión de corte | Error medido ≤ 1 fotograma | ≤ 1 fotograma |
| Plano por corte | Tramo débil, 4 pulsos; tramo fuerte, 1–2 pulsos; en aceleraciones, hasta medio pulso | Igual |
| Impacto a pantalla completa | Fundido a blanco, temblor de cámara, fotograma negativo: máximo 3 en toda la pieza, separación ≥ 16 pulsos | Igual |
| Volumen | Pico sin recorte | Igual |

## 4. Estructura

| Segmento | Corta | Larga | Porcentaje | Qué debe lograr |
|---|---|---|---|---|
| Primer golpe | 0–3 s | 0–9 s | 0–10% | El fotograma más fuerte de la pieza o un corte seco sin aviso; el golpe cae en los 2 primeros segundos |
| Construcción | 3–9 s | 9–27 s | 10–30% | Un corte cada 2 o cada 4 pulsos; dejar claro "qué hay" |
| Tramo principal | 9–21 s | 27–63 s | 30–70% | Un corte cada 1–2 pulsos; la emoción al máximo, la imagen más densa |
| Aceleración | 21–27 s | 63–81 s | 70–90% | Avance en escalera de medio pulso y un cuarto de pulso |
| Cierre | 27–30 s | 81–90 s | 90–100% | Último golpe + congelado de 0,5–1 s; sin fundido a negro |

**Primero se calcula el material**: número de planos = pulsos totales ÷ pulsos por plano (ejemplo: 32 compases × 4 pulsos ÷ 2 pulsos = 64 planos); material disponible ≥ planos × 3 (elegir entre tres es el mínimo para sacar buenos planos); si no alcanza, cambiar a "un corte cada 4 pulsos"; no rellenar acelerando o descartando fotogramas.

Tres restricciones duras: cada límite de plano cae en un pulso entero; después del tramo principal, 4–8 pulsos de tramo débil para dejar aire al siguiente golpe; la misma acción no aparece dos veces y el mismo fotograma no se repite.

## 5. Lista de activos

| Activo | ¿Necesario? | Criterio de calidad |
|---|---|---|
| Música | Obligatoria | Tabla de estructura: velocidad, momento del primer pulso, límites de tramo, en qué pulso está el golpe más fuerte |
| Biblioteca de material | Obligatoria | Etiquetada por acción, encuadre, luminosidad y color; para la misma acción, al menos tres candidatas |
| Tabla de pulsos | Obligatoria | El pulso de entrada de cada plano (no el segundo), una tabla que atraviesa toda la pieza — decide si se puede recortar de nuevo |
| Lista de efectos | Obligatoria | Transición, impacto, barrido; solo clavados en acciones exclusivas de la imagen |
| Tarjetas de texto | Según necesidad | Tamaño, posición y forma de aparición unificados en toda la pieza |
| Activos del sujeto | Solo si se genera material | Placa solo si el mismo sujeto aparece repetidas veces |

Cuando se genera material, cada clip genera una sola acción o una sola imagen; el montaje se hace en posproducción según la tabla de pulsos; los cortes de 1–4 pulsos son edición, no generación.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | — | No se escribe storyboard; se escribe la tabla de pulsos: en qué pulso se corta y a qué se corta |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1 | Lo que aparece una vez no lleva activo; solo el mismo sujeto repetido en material generado lleva placa |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 2, 4, 7; [Actuación y movimiento](../../methods/actingAndMovement.md) 10; [Luz y color](../../methods/lightingAndColor.md) 7; [Redacción de prompts](../../methods/promptWriting.md) 2 | Cada material con una acción clara de inicio y fin, para enganchar al compás; lo sumado copia temperatura, luminosidad y textura del material existente; "una acción por pulso" es el avance del contenido, no temblor de la pantalla entera |
| S5 | [Generación y revisión](../../methods/generationAndRevision.md) 1 | Sumar material por acción: una acción, tres versiones, encuadres distintos |
| S6 | [Sonido](../../methods/sound.md) 3 | Los efectos se clavan en la acción de la imagen, no en el tambor; en tramos de tambor denso, efectos a la mitad |

De esta categoría no se usan: historia y dramaturgia, y la continuidad entre piezas de segmentación y armado.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Fijar tema; medir velocidad y límites de tramo | Tabla de estructura musical |
| S1 | Tabla de pulsos | Tabla de pulsos |
| S2 | Inventariar y etiquetar la biblioteca; calcular si alcanza | Tabla de material + faltantes |
| S3 | Si hace falta generar, placa del sujeto | Activos adoptados |
| S4 | Prompts de planos de relleno o material generado | Prompts de material |
| S5 | Sumar material → montar según la tabla de pulsos | Montaje inicial |
| S6 | Efectos, tarjetas de texto, sonoridad | Pieza final |
| S7 | Lista del punto 8; los cortes se retroalimentan desde la pieza final | Corta + larga |

## 8. Lista de verificación

- [ ] Velocidad medida bien; no se confundió media velocidad ni el doble
- [ ] Cada límite de plano en pulso entero; la aceleración converge en escalera
- [ ] Cortes retroalimentados desde la pieza final; error ≤ 1 fotograma
- [ ] El primer golpe cae en los 2 primeros segundos
- [ ] Impactos a pantalla completa ≤ 3, separación ≥ 16 pulsos
- [ ] Sin 8 pulsos seguidos de la misma intensidad
- [ ] Sin fotogramas repetidos, sin acciones repetidas
- [ ] Duración y porcentajes de los cinco tramos según la tabla
- [ ] Lo sumado, misma temperatura y misma luminosidad que el material

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Todos los cortes caen entre pulsos | Primero se montó y después la música | Empezar de nuevo: medir pulsos y escribir los cortes como número de pulso |
| Se siente temblor | Cada golpe de tambor lleva impacto | Dejar solo 2–3 golpes fuertes; el resto, al corte |
| Se estira con velocidad | No alcanza el material | Cambiar a "un corte cada 4 pulsos" o borrar un tramo |
| Solo rapidez, sin respiración | No hay tramo débil | Después del tramo principal, 4–8 pulsos de tramo débil |
| Toda la pieza, un solo encuadre | Material monocorde | Rotar entre lejano, medio y cercano |
| Velocidad medida a la mitad | El software leyó 120 como 60 | Cubrir pulso por pulso con los tambores; mandan los tambores reales |
| En la aceleración no se ve qué hay | Planos de medio pulso en lejano | Bajo medio pulso, solo primeros planos y cerrados |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Tengo 40 minutos de material de viaje; quiero un corte de 30 s al ritmo."
- Valores: velocidad 120 (2 pulsos por segundo), 30 s = 60 pulsos; todo el material, filmado por mí.
- Frase: con el sonido apagado, los cortes siguen cayendo sobre el tambor.

Tabla de pulsos (producto del S1):

| Segmento | Tiempo | Pulsos | Corte | Planos |
|---|---|---|---|---|
| Primer golpe | 0–3 s | 1–6 | Corte seco en el pulso 1, en el fotograma del salto al agua | 1 |
| Construcción | 3–9 s | 7–18 | Un corte cada 4 pulsos: mar, calle, gente | 3 |
| Tramo principal | 9–21 s | 19–42 | Un corte cada 2 pulsos; en los pulsos fuertes, saltos y pelo al viento | 12 |
| Aceleración | 21–27 s | 43–54 | Primeros 4 pulsos, uno por pulso; últimos 8, uno por medio pulso | 4 + 16 |
| Cierre | 27–30 s | 55–60 | El último golpe en el pulso 55, congelado de 1 s | 1 |

Material: unos 37 planos; hacen falta al menos 111 piezas de material; 40 minutos alcanzan; etiquetar por acción y elegir.

El error más fácil: en la aceleración, planos de medio pulso en lejano; en medio segundo no se ve nada. Bajo medio pulso, solo primeros planos y cerrados.
