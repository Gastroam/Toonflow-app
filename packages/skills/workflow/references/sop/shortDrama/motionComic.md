# Manga dinámico

Vídeos de cómic hechos con **fotograma fijo + movimiento de capas determinista**: avance por viñetas, acercamientos y barridos, efectos locales (parpadeos, mechones, labios), doblaje y subtítulos. El coste está en «dibujar» y «componer», no en «generar».

## 1. Aplicable / No apliclicable

- Aplicable: ya hay cómic, tira de cómic o ilustración de IP que hay que convertir en vídeo; o el presupuesto o el ciclo no alcanzan para generación continua. Episodios de 60–90 segundos, serie vertical en cadena.
- No apliclicable: hace falta actuación continua, movimiento grande, peleas en planos largos → `aiComicDrama.md`; rodaje real → no según este archivo; pieza única de marca, producto o ciudad → `promotionalVideos/`.
- **Criterio en una frase: ¿hay en la imagen un proceso continuo «de A se mueve hasta B»?** Solo hay zoom, desplazamiento y paralaje de capas → este archivo; hay un personaje que completa una acción continua → `aiComicDrama.md`.

## 2. Preguntas obligatorias al empezar

Una a vez.

1. ¿De dónde sale el material visual: ya hay cómic o ilustración, o hay que dibujar nuevo? — decide el volumen de trabajo y la línea base de consistencia.
2. ¿Cuánto dura un episodio y cuántos? — decide la densidad de viñetas y la capacidad.
3. ¿Hasta qué nivel llegan los efectos: micro (respiración, mechones), medio (acercamiento + local), o casi animación? — decide el coste y la tasa de fallo.
4. ¿Cómo sale el doblaje: TTS, persona real, o primero ver el ritmo sin sonido? — decide los labios y las pausas.

Si no se puede responder, valor conservador: dibujo nuevo, 60 segundos, medio, TTS, indicando que se puede descartar.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración por episodio | 60–90 segundos | 60 segundos es el mínimo |
| Viñetas | Una viñeta de 3–5 s; en 60 s, 12–20 viñetas; en 90 s, 18–30 | Número de viñetas = duración ÷ longitud de viñeta; cualquier viñeta de más de 6 s debe sostenerse con cámara o diálogo |
| Diálogo | ≤ 12 frases por episodio; una frase por viñeta | |

## 4. Estructura

Episodio de 60 segundos:

| Tramo | Duración | Proporción | Qué debe completar este tramo |
|---|---|---|---|
| Gancho fijo | 0–2 s | 0–3.3 % | Una imagen con más información: el personaje en el sitio del conflicto; no paisaje |
| Tres viñetas de avance | 2–10 s | 3.3–16.7 % | Tres viñetas, tres frases; cada viñeta cambia una información (quién, qué quiere, qué lo frena) |
| Diálogo y efectos | 10–40 s | 16.7–66.7 % | Un cambio de imagen cada 3–5 s (cambio de viñeta, acercamiento, movimiento local); el diálogo empuja el conflicto |
| Giro fijo | 40–52 s | 66.7–86.7 % | Una viñeta grande que voltea la comprensión anterior |
| Final | 52–60 s | 86.7–100 % | Una frase o una acción deja una pregunta que hay que responder |

La versión de 90 segundos con las mismas proporciones: 0–3 / 3–15 / 15–60 / 60–78 / 78–90 segundos.

A nivel de serie: el episodio 1 deja entender en 10 segundos «qué regla es esta, qué relación hay»; cada 5 episodios un pequeño balance; el último episodio responde la pregunta principal.

Tres restricciones duras: cada 3–5 segundos debe haber un cambio de imagen; ≤ 12 frases por episodio, una frase por viñeta; el final para en una frase sin terminar o en una acción.

## 5. Lista de recursos

| Tipo | Cantidad | Hay que hacer lámina | Nota |
|---|---|---|---|
| Ficha del protagonista | 1 juego | Sí | Tres vistas + 6–9 expresiones (alegría, ira, tristeza, sorpresa, vergüenza, frío, risa, llanto) |
| Fichas de secundarios | 2–3 | Sí | Se distinguen por color de pelo, contorno y manchas de color de la ropa |
| Escenarios | 3–5 | Sí (en capas) | Cada uno se parte en primer, medio y fondo para el paralaje y el acercamiento; vista 3/4 fija |
| Utilería | 2–4 | Según la trama | Prueba, recuerdo, interfaz de móvil; debe poder moverse sola |
| Material de efectos | Según viñeta | No | Parpadeo, labios, mechones, lluvia y nieve, destellos; 2–3 fotogramas en bucle cada uno |

**La segmentación en capas es requisito duro**: sin capas solo se puede acercar la imagen entera; no hay paralaje y el espectador sentirá que es un PPT. La generación solo se usa en imágenes de recursos y en unos pocos planos de efecto local (lluvia, humo, luz); el movimiento de la imagen va por parámetros de composición, no por generación de vídeo.

## 6. Invocación de metodología

Los siguientes archivos están en `references/methods/`.

| Fase | Leer | Cómo lo usa esta categoría |
|---|---|---|
| S1 | [Historia y dramaturgia](../../methods/storyDevelopment.md) 5, 6, 8, 10; [Reglas de formato/Guion](../../methods/formatRules/script.md) 5 | Escribe un «guion de viñetas» en lugar de un storyboard: una frase y una tarea de imagen por viñeta; frase ≤ 38 caracteres |
| S2–S3 | [Diseño de recursos](../../methods/assetDesign.md) 1 a 7; [Reglas de formato/Recursos](../../methods/formatRules/assets.md) | Primero completa las expresiones antes de empezar; al exportar por capas se conserva el mismo encuadre y dirección de luz; las variantes se cambian desde el estado anterior |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 2, 3; [Luz y color](../../methods/lightingAndColor.md) 6 (objetos de control del 2D) | En cada viñeta se escriben los parámetros de efecto (zoom inicio-fin, desplazamiento, duración, suavizado, si buclea); solo los planos de efecto local llevan prompt de vídeo, un solo plano |
| S5 | [Generación y retrabajo](../../methods/generationAndRevision.md) | Solo para planos de efecto local |
| S6 | [Sonido](../../methods/sound.md) 9 | Primero se fija el doblaje; después se ordenan las viñetas y se ajustan los labios |

Los métodos que esta categoría no usa: Segmentación y montaje (no hay generación continua) y la mecánica del movimiento de Actuación y acción.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Resultado |
|---|---|---|
| S0 | Fija el nivel de efectos y el número de viñetas del episodio | Hoja de especificaciones + tabla de viñetas |
| S1 | Guion de viñetas | Tabla de viñetas (número, duración, diálogo, efecto) |
| S2 | Primero inventaría el material existente; si se puede reutilizar, no se dibuja nuevo; si faltan expresiones, complétalas | Tabla de recursos + lista de huecos |
| S3 | Tres vistas del protagonista, expresiones, 3–5 escenarios en capas | Recursos adoptados |
| S4 | Parámetros de efecto por viñeta; prompt solo en unos pocos planos de efecto local | Tabla de parámetros de efecto |
| S5 | Se compone según los parámetros; los planos de efecto local se generan y se superponen | Pieza compuesta |
| S6 | Doblaje, labios, subtítulos, efectos | Versión mezclada |
| S7 | Aceptación según la sección 8 | Pieza final |

## 8. Lista de aceptación

- [ ] Episodio de 60–90 segundos; 60 s → 12–20 viñetas, 90 s → 18–30
- [ ] Cada viñeta de 3–5 segundos, ninguna de más de 6; un cambio de imagen cada 3–5 segundos
- [ ] ≤ 12 frases por episodio, una frase por viñeta; frase ≤ 38 caracteres
- [ ] Las capas de primer, medio y fondo correctas; al acercar, sin desfases ni bordes cortados
- [ ] El personaje es coherente entre viñetas: color de pelo, color de iris, ropa, posición de cicatrices y lunares
- [ ] El diálogo tiene prioridad; la música por debajo del diálogo; los labios y las pausas cuadran con el doblaje
- [ ] Los subtítulos no tapan la cara ni aplastan la zona inferior ni el borde derecho

## 9. Fallos frecuentes y arreglos

| Síntoma | Causa | Arreglo |
|---|---|---|
| Parece PPT; una imagen parada 10 segundos | Pocas viñetas, sin efectos | Completa hasta el número de viñetas de la especificación; en cada viñeta, acercamiento o movimiento local |
| El efecto es demasiado grande; parece transición de diapositivas | Desplazamiento o zoom excesivos | Desplazamiento por viñeta ≤ 8 % de la imagen, zoom de 1,00 a 1,15 como máximo; usa suavizado, no lineal |
| Las capas se cortan o desalinean | Al segmentar no se alinearon | Exporta las tres capas con el mismo encuadre; deja un margen del 5 % en cada borde |
| El doblaje va más rápido que la imagen | Primero la imagen y después el doblaje | Primero fija la duración del doblaje; después ordena las viñetas |
| No hay suficientes expresiones; todo depende del diálogo | No se completaron las expresiones | Primero completa 6–9 expresiones; después divide en viñetas |
| La perspectiva del fondo no encaja con el personaje | El escenario no es de la misma vista | Escenario con vista 3/4 fija; el personaje se coloca según esa vista |
| La versión de 90 segundos arrastra en la segunda mitad | Se copiaron las viñetas de la de 60 | Reordena a 18–30 viñetas; las viñetas de más van al giro y al final |
| Los efectos de lluvia o nieve tapan la cara | La capa de partículas va sobre la capa del personaje | La capa de partículas va detrás de la del personaje, o evita la zona de la cara |
| El mismo personaje cambia de tamaño en cada viñeta | No se fijó la escala del personaje en la imagen | Fija una altura relativa del personaje por tamaño de plano y reutilízala en todo el episodio |

## 10. Ejemplo

El ejemplo solo demuestra el uso; no es una plantilla; el contenido del proyecto se escribe según lo real.

- Requisito: «tengo una tira de cómic dibujada por mí y quiero hacerla manga dinámico vertical.»
- Valores fijados: tira existente, 60 segundos, efecto medio, TTS; 60 segundos ordenados en 15 viñetas de 3–5 segundos.
- Frase: la pregunta al final del episodio 1 es «¿por qué esa persona detrás de la puerta reconoce a este gato?»

Tabla de viñetas (extracto):

| N.º | Tiempo | Diálogo | Tarea de imagen | Parámetro de efecto |
|---|---|---|---|---|
| 01 | 0–2 s | — | Gancho fijo: noche de lluvia, un repartidor con un gato empapado ante la puerta de una casa desconocida | Zoom 1,00→1,06, salida suave, capa de lluvia en bucle |
| 02 | 2–5 s | «¿Es este gato de tu casa?» | La puerta se abre una rendija | Capa de la puerta se desplaza 3 %, entrada y salida suaves |
| 03 | 5–8 s | «Se llama Doudou.» | Por la rendija asoma media cara | Capa del personaje sube 2 %, parpadeo de 2 fotogramas |
| 04 | 8–10 s | «Pero se perdió hace tres años.» | Primer plano de los ojos del gato | Zoom 1,10→1,15, capa de las pupilas se amplía levemente |
| … | | | | |
| 11 | 40–52 s | «La persona que lo mandó ese día fuiste tú.» | Giro fijo: una viñeta grande; en la pared hay una foto del repartidor de hace tres años | Paralaje: marco de la puerta 4 %, pared 1 % |
| 15 | 57–60 s | «Tú…» | Final: el repartidor retrocede un paso; el paraguas cae al suelo | Capa del paraguas cae 6 %, se para sin bucle |

Lo más fácil de fallar: meter dos frases en la viñeta del giro. Una frase por viñeta; la segunda frase se mueve a la viñeta siguiente.
