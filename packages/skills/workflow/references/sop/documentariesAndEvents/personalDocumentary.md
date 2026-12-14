# Documental de persona

Se entrega **una persona real, un hecho real ocurrido o en curso**; se sostiene con entrevista, seguimiento con cámara y material antiguo, no con un narrador que la adula. Único criterio duro: cada cosa que aparece en la pieza se puede señalar con una persona, una fecha y un lugar; si no se puede señalar, es reconstrucción o rumor, y hay que marcarlo o borrarlo.

## 1. Cuándo aplica / no aplica

- Aplica: la situación, la acción y el costo de una persona real; temas que entrevista + seguimiento + material antiguo pueden filmar y verificar; versión de3–5 minutos para redes o versión completa de8–15 minutos.
- No aplica: personajes de ficción → `shortDrama/`; pieza de imagen corporativa → `promotionalVideos/companyPromo.md`; solo el cambio de un objeto → `processDocumentary.md`; el eje es una conversación de dos → `educationalVideos/interviewPodcast.md`.
- **Premiso: ¿ese hecho todavía se puede filmar?** Si se puede, es documental; si no, es historia oral con reconstrucción. Son dos formas completamente distintas.

## 2. Preguntas de arranque

Una a la vez; a cada una, dos opciones concretas.

1. **¿Quién es esta persona y por qué quieres filmarla?** No "es muy inspirador"; un hecho concreto.
2. **¿Qué la tiene atascada ahora?** "¿No consigue, no retiene o no llega a tiempo, cuál de las tres?" — Decide qué se filma en el segmento de "situación".
3. **¿Ese hecho todavía se puede filmar o solo queda que lo cuente? ¿Qué material antiguo tienes** (fotos, videos, documentos)? — Decide si es documental o historia oral.

Si dicen "tú verás", se cierra así: versión corta de5 minutos, entrevista con dos cámaras + seguimiento; se puede revertir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Versión de redes | 3–5 min | Si se pasa, se recortan miradas atrás y material antiguo; nunca la situación ni el costo |
| Versión completa | 8–15 min | Si se pasa, se divide en dos entregas por fases del hecho |
| Proporción de entrevista | Entrevista en pantalla ≤ 1/3 de la pieza | Si pasa, las imágenes no siguieron; volver a S2 a sumar seguimiento |
| Sonido | Sonido directo primero; la voz en off solo añade hechos | La voz en off no evalúa ni resume por él |
| Subtítulos | Todo el diálogo textual; a los dialectos, nota | No se reescribe el sentido original |
| Reconstrucción | Solo lo pasado que no se pudo filmar; cada caso marcado "reconstrucción" | No se generan carnés, imágenes de noticiero ni chats; no se maqueta ningún hecho clave |

## 4. Estructura

Versión de redes de5 minutos; la completa se amplía con la misma proporción y el mismo orden:

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Arranque frío | 0–24 s | 0–8% | Una acción o una frase textual; primero verlo trabajando, sin presentar quién es |
| Situación | 24–75 s | 8–25% | Qué la ata: plazo, dinero, cuerpo, relaciones; el costo concreto hasta lo que se ve |
| Acción | 75–165 s | 25–55% | Qué hizo, cómo lo intentó, en qué paso falló la primera vez |
| Costo | 165–240 s | 55–80% | La cosa no salió como pensaba; qué cambió, o qué no cambió |
| Mirada atrás | 240–285 s | 80–95% | Cómo lo entiende él; no lo resumimos por él |
| Pantalla final | 285–300 s | 95–100% | Una frase suya + contexto fáctico: fecha, lugar, cómo está ahora |

Dos reglas de montaje: la entrevista no narra, solo aporta "cómo lo dice él" — lo que la voz en off aclara no necesita entrevista y lo que la imagen muestra no necesita voz en off; detrás de cada tramo de entrevista debe venir un plano de algo que acaba de decir; si no hay plano, se borra ese tramo.

La fecha, el lugar y el estado actual de la pantalla final deben coincidir palabra por palabra con la tabla de hechos.

## 5. Lista de activos

| Activo | ¿Necesario? | ¿Placa obligatoria? | Descripción |
|---|---|---|---|
| La persona en sí | Obligatoria | **Sin placa de personaje** | Las personas reales solo con material real; no se generan |
| Vista principal del lugar | Solo si hay reconstrucción | Sí | Casa, trabajo, la esquina habitual; misma locación reutilizada entre escenas |
| Objeto clave | Solo si hay reconstrucción | Sí (placa de utilería) | Objetos directamente relacionados con el hecho |
| Material antiguo | Según necesidad | No | Registrar origen y fecha de filmación de cada pieza |
| Terceros | Si aparecen en pantalla | No | Quien no quiere aparecer: espalda, manos o voz |
| Tabla de hechos | Obligatoria | — | Hecho, fecha, lugar, cifra, apodo, cargo, fuente; uno por línea |

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 2, 4, 5 | No se escribe guion; se escribe "tabla de hechos + lista de tomas + lista de preguntas"; las preguntas se ordenan por "qué hizo", no por "cómo lo ve" |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1, 3 (escenarios, utilería), 4 | Solo placas de lugar y objeto clave para la reconstrucción; a la persona no se le hace placa — con placa se desliza hacia "actuación" |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 1, 5, 7; [Luz y color](../../methods/lightingAndColor.md) 3; [Redacción de prompts](../../methods/promptWriting.md) 1 | La reconstrucción solo escribe espacio, estado inicial, encuadre, acción, luz y sonido; cuanto más detallado el personaje y la actuación, más a maquetado se ve; no se escriben frases sin imagen como "que se vea real" |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | El cuerpo es material filmado; la generación solo rellena lo pasado que no se pudo filmar |
| S6 | [Sonido](../../methods/sound.md) 2, 9 | Sonido original sin doblar; dialecto con subtítulos completos y nota; pista aparte para el ruido de fondo |

De esta categoría no se usan: las partes de adaptación y cómic de historia y dramaturgia, y actuación y movimiento.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Definir forma (documental u historia oral) y versión de duración | Especificaciones |
| S1 | Tabla de hechos + lista de tomas + lista de preguntas | Tres tablas |
| S2 | Inventario de personas, lugares, material antiguo y terceros | Tabla de material |
| S3 | Solo placas de lugar y objeto que pida la reconstrucción | Activos adoptados |
| S4 | Prompts de reconstrucción y planos vacíos; cada plano marcado "este plano es reconstrucción" | Lista de planos de relleno |
| S5 | Entrevista con dos cámaras + seguimiento + material antiguo como eje; reconstrucción superpuesta | Montaje inicial |
| S6 | Sonido original, subtítulos, ruido de fondo | Versión mezclada |
| S7 | Verificación fáctica | Pieza final (principal + vertical) |

## 8. Lista de verificación

- [ ] En el arranque frío se ve a una persona concreta haciendo algo concreto en un lugar concreto
- [ ] El hecho central tiene fecha, lugar y costo; la pantalla final coincide palabra por palabra con la tabla de hechos
- [ ] La entrevista en pantalla ≤ 1/3; ningún tramo es "se elogia a sí mismo"
- [ ] Cada reconstrucción está marcada
- [ ] Las cifras y los apodos tienen fuente; el entrevistado revisó los hechos clave
- [ ] Los subtítulos de dialecto los pasó un hablante nativo

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Toda la pieza es voz en off adulando | La voz en off evalúa | Borrar la evaluación; dejar solo lo que dijo y lo que hizo |
| Demasiada entrevista, parece historia oral | Las imágenes no siguieron | Tras cada entrevista, plano; si no hay plano, borrar |
| Solo se filma el éxito, no el costo | Miedo a quedar mal | Sumar fracasos, dudas y pérdidas |
| Hechos clave maquetados | No alcanzó el seguimiento | Pasar a seguimiento o marcar claramente "reconstrucción" |
| Línea de tiempo revuelta | Se ordenó por lo bonito | Reordenar por la fecha de la tabla de hechos |
| En la reconstrucción aparecen caras | Quería más identificación | La reconstrucción solo filma objetos, manos y espaldas; no se generan caras que puedan tomarse por personas reales |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "El maestro que lleva 30 años reparando zapatos a la entrada de un mercado; van a demoler el puesto y quiero filmarlo."
- Valores: forma documental (todavía se puede seguir filmando); versión de redes de 5 minutos; entrevista con dos cámaras + seguimiento.
- Frase: cada cosa se señala con persona, fecha y lugar — "en septiembre de 2026 se pegó el aviso de demolición; en su último mes terminó todos los zapatos que tenía en manos".

Tabla de hechos (producto del S1, extracto):

| Hecho | Fecha | Lugar | Fuente |
|---|---|---|---|
| Se pega el aviso de demolición | Septiembre de 2026 | Puerta este del mercado × | Original del aviso, filmado |
| Primer puesto | 1996 | Mismo lugar | Relato de la persona + una foto antigua (aportada por la familia) |
| El último par de zapatos | La víspera de la demolición | Puesto | Seguimiento |

Lista de preguntas (ordenadas por "qué hizo"): el día que pegaron el aviso, ¿qué hiciste primero? ¿a quién fuiste a buscar? ¿a quién le entregaste el último par?

| Tiempo | Segmento | Qué se pone |
|---|---|---|
| 0–24 s | Arranque frío | Clava el último clavo, entrega el zapato a un cliente de toda la vida, sin hablar |
| 24–75 s | Situación | El aviso de demolición; todavía le quedan 40 zapatos por terminar |
| 75–165 s | Acción | Llama uno por uno a los clientes para que vengan; va a la alcaldía a preguntar si puede mudarse a otro sitio |
| 165–240 s | Costo | La nueva ubicación está en la boca del metro; nadie lo conoce; el primer día vino una sola persona |
| 240–285 s | Mirada atrás | "Reparé 30 años; reparé caminos que otros iban a caminar." |
| 285–300 s | Pantalla final | Ahora está en la boca B del metro; todos los días a las 7 monta el puesto |

El primer puesto de 1996 no se puede filmar: se hace una reconstrucción — una madrugada, en la esquina, un taburete pequeño y una caja de madera para zapatos, sin personas; en la esquina, la marca "reconstrucción".

El error más fácil: que la voz en off le ponga la etiqueta de "espíritu artesano". Borrar la evaluación; dejar solo lo que dijo y lo que hizo.
