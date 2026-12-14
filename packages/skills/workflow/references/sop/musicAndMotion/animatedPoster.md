# Póster animado

**Poner en movimiento un póster**: 3–5 segundos, un solo movimiento, un punto de bucle. Tiene la información de un solo fotograma, con un poco de movimiento encima. Criterio: pausado en cualquier fotograma, se ve un póster listo para publicar; al terminar una vez, se pueden decir el título principal, la fecha y el siguiente paso.

## 1. Cuándo aplica / no aplica

- Aplica: avance de evento, lanzamiento de producto, recordatorio de apertura de venta y de transmisión, gif único para redes y pantalla de inicio, animación del primer fotograma en feed, derivados multi-proporción de un solo key visual.
- No aplica: cabecera de marca permanente → `titleSequence.md`; necesita narrativa → `trailer.md`; material al ritmo de la música → `beatSyncedMontage.md`.
- **Límite: sin un key visual que se sostenga solo, no se anima** — lo que se mueve será ruido.

## 2. Preguntas de arranque

Una a la vez.

1. **¿En qué fotograma termina? ¿Cuál es el key visual?** — El fotograma congelado es la portada; primero se fija ese.
2. **¿Qué proporciones hacen falta** (vertical, cuadrada, horizontal)? — Cada una se reordena, sin recortar directo.
3. **¿El texto está cerrado?** ¿Están los cuatro: título principal, fecha, lugar y siguiente paso?
4. **¿Hace falta sonido?** — Por defecto se entregan versión muda y con sonido.

Si dicen "tú verás", se cierra así: 5 segundos, vertical, un movimiento, versión muda y con sonido una cada una; se puede revertir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración | 3–5 s (base 5 s) | Pasar de 10 s, la atención cae notablemente |
| Proporciones | Juego de vertical, cuadrada y horizontal; cada una reordenada | |
| Zona segura | La información clave evita el 15 % superior e inferior | Para que la información al borde no quede tapada |
| Sonido | Efecto ≤ 3 s; el bucle sin cola de sonido; versión muda aparte | |
| Realismo | Foto de producto con recorte real (color, logo y parámetros idénticos al objeto); fecha y lugar idénticos al texto, letra por letra | |

## 4. Estructura

Base de 5 segundos:

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Disparo | 0–0,75 s | 0–15% | Un movimiento o una exposición que agarre la mirada |
| Construcción de información | 0,75–3 s | 15–60% | Se despliega el key visual; título y datos clave en su lugar |
| Congelado | 3–4,25 s | 60–85% | Un fotograma totalmente legible, quieto al menos 0,5 s |
| Cierre de bucle | 4,25–5 s | 85–100% | Vuelve al estado del primer fotograma; el bucle encaja, sin parpadeos |

La versión de 3 s escala en la misma proporción; el congelado sigue con al menos 0,5 s.

Cuatro restricciones duras: un solo movimiento (zoom, desplazamiento y rotación a la vez es plantilla); el movimiento nace del centro o del sujeto; el punto de bucle sin fotogramas saltados; el fotograma congelado es el primer fotograma de portada — si el primero es pantalla negra, es trabajo perdido.

## 5. Lista de activos

| Activo | ¿Necesario? | Descripción |
|---|---|---|
| Tabla de jerarquía de texto | Obligatoria | Título principal, subtítulo, fecha, lugar, siguiente paso; máximo cinco niveles |
| Tipografía | Obligatoria | Una sola familia |
| Paleta | Obligatoria | Tres valores: color principal, fondo y color de énfasis |
| Logotipo | Si lo hay | Vectorial + versión monocromo |
| Foto de producto | Si es e-commerce | Recorte real; el color según el objeto |
| Plantilla de zona segura | Obligatoria | Una por proporción |
| Efecto de sonido | Opcional | Audio aparte |

**Título, fecha, precio y código QR siempre se montan en posproducción**; no entran a generación. La generación solo hace texturas de fondo y efectos de luz (grano de papel, cepillado metálico, destellos); una entrada por elemento; no se genera "el póster terminado".

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 3 | Escribir tabla de jerarquía + guion de movimiento: un movimiento, un congelado, un punto de bucle |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1, 4 (reglas de texto de la placa de utilería) | El key visual como activo: sin cambios entre proporciones; primero el fotograma congelado; solo si la estática se sostiene sola se permite mover |
| S4 | [Luz y color](../../methods/lightingAndColor.md) 4, 5; [Redacción de prompts](../../methods/promptWriting.md) 2 | Prompts solo para elementos de fondo; una sola capa de luz, que el brillo no se coma el texto; todas las proporciones comparten la misma descripción de fondo |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | Primero el máster vertical y después derivar las demás proporciones |
| S6 | [Sonido](../../methods/sound.md) 3 | El efecto de sonido se clava al fotograma |

De esta categoría no se usan: historia y dramaturgia, actuación y movimiento, y segmentación y armado.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Conseguir key visual, texto cerrado y lista de proporciones | Especificaciones |
| S1 | Tabla de jerarquía + guion de movimiento | Dos tablas |
| S2 | Inventario de tipografía, banco de imágenes, foto de producto, logo y efecto de sonido | Tabla de material |
| S3 | Fotograma congelado | Fotograma congelado |
| S4 | Prompts de textura y luz de fondo | Prompts de fondo |
| S5 | Fondo generado + maquetación; máster vertical → demás proporciones | Pieza final por proporción |
| S6 | Efecto de sonido; versión con sonido y versión muda | Dos versiones |
| S7 | Verificación por proporción; portada con la estática | Paquete de entrega |

## 8. Lista de verificación

- [ ] Pausado en cualquier fotograma se ve un póster publicable
- [ ] En 3–5 s se dicen título principal, fecha y siguiente paso
- [ ] Un solo movimiento
- [ ] El bucle encaja de principio a fin, sin saltos ni parpadeos blancos
- [ ] Cada proporción reordenada, sin escalar; la información clave dentro de la zona segura
- [ ] Foto de producto, precio, fecha y lugar idénticos al objeto y al texto cerrado

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Parece animación de presentación | Muchos elementos, muchos movimientos | Reducir a un movimiento; el resto estático |
| El bucle parpadea | Estado inicial y final no coinciden | El último fotograma con el estado del primero; o2 fotogramas de transición |
| La portada es pantalla negra | El congelado no está en el primer fotograma | El primer fotograma es el congelado |
| El texto queda tapado por la interfaz | Sin zona segura | Reordenar con la plantilla |
| El texto quedó desactualizado | No se fijó la versión del texto | Antes de entregar, cotejar con el texto final |
| La estática sola no se sostiene | Primero el movimiento, después la maquetación | Primero hacer del congelado un póster publicable y después añadir movimiento |
| La fecha dice "este sábado" | El texto no llevaba fecha concreta | Escribir fecha y hora concretas |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Una librería hace club de lectura; quiere un póster animado para redes."
- Valores: bucle de 5 s; vertical + cuadrada; muda y con sonido (un sonido de pasar página); texto cerrado.

Tabla de jerarquía (producto del S1):

| Nivel | Contenido |
|---|---|
| Título principal | Club de lectura nocturna · sesión 12 |
| Subtítulo | Leemos juntos un relato corto |
| Fecha | 14 de diciembre, 19:30 |
| Lugar | Librería ×, segundo piso |
| Siguiente paso | Escanea para inscribirte |

Guion de movimiento: un solo movimiento — una lámpara de escritorio pasa de apagada a encendida en el centro del cuadro. De 0 a 0,75 s se enciende el filamento; de 0,75 a 3 s la luz se extiende y título y fecha caen en su lugar; de 3 a 4,25 s, congelado; de 4,25 a 5 s la luz vuelve al brillo del primer fotograma y cierra el bucle.

La textura de papel de fondo la genera; título, fecha, lugar y código QR van todos montados en posproducción.

El error más fácil: que mientras la lámpara se enciende, el texto entre volando desde los cuatro lados. Un solo movimiento; el texto aparece con la luz basta.
