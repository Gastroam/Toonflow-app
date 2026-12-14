# Ánimo de afición

Criterio: **un lema, unos instantes de la afición, una explosión colectiva; al terminar, la emoción se sostiene.** Sin imágenes de partido también se puede: ilustración original, gradas dibujadas a mano, selfies de la afición, recuerdos contados, lemas y coros originales, visualización de datos.

## 1. Cuándo aplica / no aplica

- Aplica: ánimo previo, agradecimiento posterior, cumpleaños y despedidas de jugador, cultura de gradas, reclutamiento de peñas, crónicas de expedición; corta de30 s, larga de90–180 s.
- No aplica: repaso de resultados → `eventHighlights.md`; información previa → `eventPreview.md`.
- **Criterio en una frase: ¿el protagonista es la gente de la grada y ese lema?** Si el eje son las jugadas del partido, ve a `eventHighlights.md`.

## 2. Preguntas de arranque

Una a la vez.

1. **¿A quién se anima**: al equipo, a un jugador o a la propia peña? — Decide el key visual y el trato.
2. **¿Qué material tienes**: selfies de grada, crónicas de expedición o todo por generar con ilustración o ambiente? — Decide la proporción de filmado y generado.
3. **¿Dónde cae la emoción**: euforia, calidez o despedida? — Decide la velocidad y el ritmo de la música.
4. **¿Corta de30 s o larga de90–180 s?** — Decide cuántos puntos de memoria.

Si no se puede responder, valor conservador: corta de30 s, destino "euforia"; se puede revertir.

## 3. Especificaciones

| Elemento | Corta | Larga |
|---|---|---|
| Duración | 30 s | 90 / 120 / 180 s (base120) |
| Lema | Uno en toda la pieza | Uno en toda la pieza |
| Subtítulos | Evitan borde inferior y derecho; el lema sin tapar | Igual |

## 4. Estructura

| Segmento | Corta | Larga 120 s | Porcentaje | Qué debe lograr |
|---|---|---|---|---|
| La emoción primero | 0–3 s | 0–12 s | 0–10% | Un plano fija el tono: grada, lluvia, bufanda, estadio vacío; sin cabecera |
| Quiénes somos | 3–9 s | 12–36 s | 10–30% | Qué ciudad, qué equipo, qué gente; un lema o un nombre de lugar |
| Puntos de memoria | 9–21 s | 36–84 s | 30–70% | Corta3, larga5 instantes: el abrazo tras el gol, la expedición, el viejo socio, el niño |
| Plano colectivo | 21–27 s | 84–108 s | 70–90% | Coro, tambores, banderas al mismo tiempo; el pico emocional de la pieza |
| Caída en una frase | 27–30 s | 108–120 s | 90–100% | El lema, la fecha o "hasta el próximo partido"; quieto, sin fundido |

Las de90 y180 s se convierten con los mismos porcentajes.

Tres restricciones duras: una pieza, un solo lema; el pico es el plano colectivo, con un pulso de silencio antes y después; sin atacar al rival, sin provocar.

## 5. Lista de activos

| Activo | ¿Necesario? | Criterio de calidad |
|---|---|---|
| Material de gradas y expediciones | Obligatorio | Clasificado por grada, calle, expedición, familia |
| Lema y textos | Obligatorios | Un solo tamaño y peso; montado en posproducción; no se le entrega al modelo para dibujar |
| Identificación de la peña | Si la hay | Gráfico vectorial; compuesto en posproducción |
| Música y cántico | Obligatorios | Ritmo claro; segmentos de coro claros |

La generación solo rellena planos de ambiente (estadio vacío, luces, banderas, gradas estilo ilustración); sin caras reales de jugador generadas; sin insertar entre primeros planos reales.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 5 | Sin guion; un lema + 3–5 puntos de memoria; cada punto con su origen de material |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1 | Sin placas de personaje; solo tarjeta de lema, pantalla final de fecha y plantilla de subtítulos |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 7; [Luz y color](../../methods/lightingAndColor.md) 7; [Redacción de prompts](../../methods/promptWriting.md) 2 | Solo prompts de relleno de ambiente; una frase de objetivo por entrada; la misma corrección de color que el material filmado |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | Primero ordenar los puntos de memoria; después ver qué relleno de ambiente falta |
| S6 | [Sonido](../../methods/sound.md) 2, 6 | Sonido directo primero; la música cede; en el tramo de coro, sin subtítulos que lo tapen |

De esta categoría no se usan: historia y dramaturgia, actuación y movimiento, y segmentación y armado.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Fijar duración, destino emocional y un lema | Tabla de especificaciones |
| S1 | Un lema + puntos de memoria | Guion |
| S2 | Inventario de gradas, expediciones, música e identificación | Tabla de material |
| S3 | Tarjeta de lema, pantalla final de fecha, plantilla de subtítulos | Plantillas |
| S4 | Prompts de relleno de ambiente (puede quedar vacío) | Lista de planos de relleno |
| S5 | Ordenar puntos de memoria → relleno | Montaje inicial |
| S6 | Sonido directo, música, subtítulo del lema | Versión mezclada |
| S7 | Verificación con la lista del punto 8 | Pieza final |

## 8. Lista de verificación

- [ ] Sin caras reales de jugador generadas
- [ ] Lema y fecha cotejados letra por letra; un solo lema en toda la pieza
- [ ] El pico es el plano colectivo, con silencio antes y después
- [ ] Duración y cinco porcentajes según la tabla

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| La cara del jugador "se parece pero no es" | Se generó en vez de usar al real | Borrar; usar espalda, silueta, plano lejano |
| La emoción siempre al tope; al terminar, nada | Sin destino ni respiración | Pico en el plano colectivo; silencio alrededor |
| El coro tapado por la música | Música demasiado alta | Bajar la música en el coro; sonido directo como pista principal |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Nuestra peña quiere un vídeo de ánimo para el último partido en casa."
- Valores: corta de30 s; destino "euforia"; material: fotos de gradas y expediciones de los socios.

Lista de puntos de memoria (producto del S1):
- Punto1: el coro en el autobús de la expedición
- Punto2: un socio de pelo blanco en la grada
- Punto3: la espalda de un niño entrando al estadio por primera vez

Estructura concreta:0–3 s una bufanda levantada bajo la lluvia;3–9 s "grada norte, diez años";9–21 s los tres instantes entrando en orden;21–27 s todo el estadio levanta las bufandas a la vez;27–30 s el lema "siempre aquí", quieto.

El error más fácil: música a tope de principio a fin. Deja medio segundo de silencio antes de que arranque el coro colectivo en el segundo21; así sale la explosión.
