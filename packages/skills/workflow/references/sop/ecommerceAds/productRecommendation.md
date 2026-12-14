# Video de recomendación

Que la gente **guarde, busque y entre a ver la tienda**, no que cierre en el momento. El producto es "una cosa que estoy usando últimamente" y la persona es "alguien que lo usó de verdad". El material suele ser muy fino — unas fotos del producto, un clip casero y una escena de uso también bastan; una pieza habla de un solo cambio.

## 1. Cuándo aplica / no aplica

- Aplica: contenido de compartir sobre cuidado de la piel, hogar, estilo, organización, artículos de escritorio, herramientas y limpieza.
- No aplica: presentador ante cámara que persuade punto por punto y necesita conversión inmediata → `salesPitch.md`; muestra de producto sin explicación → `productVideo.md`; creatividades para pauta → `feedAds.md`; tono de marca → `brandAds.md`; unboxing como eje → `foodAndLifestyle/productUnboxing.md`.
- **Criterio en una frase: ¿suena como "un amigo contando algo que él usó" o como "la página de detalle leyendo"?** Si suena a página de detalle, vuelve a S1 a reescribir; no se salva añadiendo transiciones.

**Dos direcciones**: sensación de compartir (primero el problema propio; sirve para cuidado de la piel, hogar, estilo, organización); sensación de punto de venta (primero el resultado claro; sirve para herramientas, limpieza, productos funcionales). La recomendación en la mayoría de casos va por la sensación de compartir.

## 2. Preguntas de arranque

Una a la vez; si en un tema responden dos veces "lo que sea", se aplica el valor conservador: 20 segundos, sensación de compartir, una pieza que hable de un solo cambio; se puede revertir.

1. **¿Esta pieza habla del problema, del cambio o de la sensación de uso?** — Elegir uno de tres; los tres son tres videos.
2. **¿Quién al verlo dirá "esto soy yo"?** — Cuanto más concreto el público, más engancha la primera pantalla.
3. **¿Hay un cambio visible al momento (no un adjetivo)?** — Si no hay, solo se puede hacer muestra, no recomendación.
4. **¿Qué quieres que haga al terminar: guardar, buscar una palabra o entrar a la tienda?** — Solo puede ser uno.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración | 15–25 s | Pasar de 30 s exige información más dura |
| Mínimo de material | 6–8 fotos alcanzan para una pieza | Principal 1 + detalle 2 + escena 1–2 + antes/después 1 + cierre 1 |
| Ritmo | Los planos clave se quedan 2–3 s | Cambiar de foto cada segundo da prisa y se ve poco real |
| Locución | 4–5 palabras por segundo; versión de 20 s: 80–100 palabras | Una frase, un tema; dejar pausas |
| Primera pantalla | Se diseña aparte | No se recorta del video |

Primero el guion y luego las fotos: si se apilan las fotos en la línea de tiempo y después se piensa el texto, quedan muchas fotos sin hilo. El orden es **guion → elegir 6–8 fotos → ordenar el ritmo**.

## 4. Estructura

Base de 20 segundos:

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Primera pantalla: problema o resultado | 0–2 s | 0–10% | Entender de un vistazo "habla de mi problema"; no empezar con la foto frontal del producto |
| Escena de uso | 2–8 s | 10–40% | Concreto en hora, lugar e identidad ("a las diez de la noche todavía cambiando la propuesta") |
| Un cambio real | 8–16 s | 40–80% | Detalles verificables: el escritorio antes y después, hasta qué día llega la batería, si se deforma al lavar |
| Frase de juicio | 16–20 s | 80–100% | "Para quién sirve / para quién no" + una acción ligera |

La versión de 15 s recorta segmentos, no planos: 0–2 / 2–6 / 6–12 / 12–15; los cuatro segmentos siguen ahí.

Esqueleto de locución en tres partes: **problema** (por qué lo noté) → **sensación de uso** (qué resolvió para mí) → **juicio** (para qué tipo de persona sirve).

Tres restricciones duras: una pieza habla de un solo cambio; decir "para quién no sirve" es más creíble que decir "para quién sirve"; menos juicios exagerados, más sensaciones concretas.

## 5. Lista de activos

| Tipo | Cantidad | ¿Placa obligatoria? | Descripción |
|---|---|---|---|
| Fotos del producto | 6–8 | No (fotos reales) | El texto del empaque debe ser texto real |
| Persona en pantalla (manos, medio cuerpo, locución) | 0–1 | Recomendado | Misma cara reutilizada entre piezas; si solo salen manos, unificar uñas, puños y tono de piel |
| Escenas de vida | 1–2 | Recomendadas | Escritorio, encimera de cocina, bolso de trabajo; desorden real, sin habitación de muestra |
| Material de contraste | 1 juego | No | Antes/después filmado de verdad, **no generado** |
| Material de respaldo | Según necesidad | No | Tabla de composición, informes de análisis, capturas de pedido: filmados |

Lo que se genera solo puede ser ambiente y escena, no pruebas; no se generan imágenes con lecturas (temperatura, peso, duración, porcentajes).

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 2, 4, 8 | Locución en tres partes, leerla una vez cronometrando; si se pasa, se cortan frases, no información; convertir a narración "yo al principio… luego…" |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 3 (utilería), 4; [Luz y color](../../methods/lightingAndColor.md) 1 | El color propio del producto no se toca; solo se ajusta la luz del ambiente |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 1; [Actuación y movimiento](../../methods/actingAndMovement.md) 11; [Redacción de prompts](../../methods/promptWriting.md) 1 | Un plano, una información; en la línea de tiempo bastan 2–3 microeventos (la mano llega, lo levanta, lo devuelve); la materia se escribe concreta (caída de la tela, grosor del cartón, viscosidad del líquido); el aspecto en mano viene del movimiento de cámara |
| S5 | [Generación y revisión](../../methods/generationAndRevision.md) 1 | Primero un avance de 10 s para ver primera pantalla y ritmo |
| S6 | [Sonido](../../methods/sound.md) 9; [Guion y voz en off](../../methods/scriptsAndNarration.md) 6 | La locución suena a persona: frases cortas, pausas; subtítulos alineados palabra por palabra |

De esta categoría no se usan: historia y dramaturgia, y la división en múltiples piezas de segmentación y armado.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Definir dirección y duración | Una página de especificaciones |
| S1 | Locución en tres partes + código de tiempo por frase | Guion |
| S2 | Contar fotos: ¿alcanzan 6–8? ¿hay alguna para primera pantalla?; lo que falte entra a la lista de retoques | Tabla de material + lista de fotos a añadir |
| S3 | Fotos de producto y escena completas; si hay persona en pantalla, una placa de personaje | Material adoptado |
| S4 | Un plano, una información; la primera pantalla es una entrada aparte | Prompts de storyboard |
| S5 | Avance de 10 s → versión completa; el contraste se filma | Avance + master |
| S6 | Locución, subtítulos, mezcla | Mezcla + subtítulos |
| S7 | Verificar según el punto 8 | Pieza final |

## 8. Lista de verificación

- [ ] La primera pantalla se entiende de un vistazo: "habla de mi problema"
- [ ] Un solo hilo; un solo cambio visible
- [ ] Duración 15–25 s; versión de 20 s con 80–100 palabras de locución; planos clave 2–3 s
- [ ] Dice "para quién no sirve"; la locución son frases cortas orales
- [ ] Producto y texto del empaque coinciden con lo real
- [ ] Contrastes, lecturas e informes: todo filmado

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| A primera vista es anuncio y se desliza | Primera pantalla con puntos de venta, frases demasiado completas | Primera pantalla con problema o resultado; frases largas partidas |
| Reproducciones pero sin guardados | El cierre no deja nada para llevarse | Añadir una frase de juicio + una palabra de búsqueda |
| Ocho fotos sin hilo | Primero se eligieron fotos y después el texto | Volver a S1: escribir el guion y elegir las fotos según el guion |
| Suena a página de detalle leyendo | El texto copia los puntos de venta | Borrar palabras como "mejora notable" |
| El color del producto cambió | Se ajustó el color propio para que quedara bonito | Color propio intacto; solo ajustar la luz del ambiente |
| La frase de juicio es "sirve para todos" | No se atreven a desaconsejar | Hay que escribir un tipo de persona para el que no sirve |
| El antes/después usa fotos del vendedor | No filmaron el "antes" | Antes de empezar, filmar el "antes"; el contraste solo con material propio |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Compré una caja organizadora de cables de escritorio, es muy buena, quiero hacer una recomendación."
- Valores: 20 segundos; sensación de compartir; un cambio: los cables desordenados bajo el escritorio quedaron recogidos; al terminar, que la guarde.
- Frase: como un amigo diciendo "ese montón de cables por fin no me tira el computador".

Locución en tres partes (unas 90 palabras):

| Tiempo | Segmento | Locución | Imagen |
|---|---|---|---|
| 0–2 s | Primera pantalla | "Este montón de cables bajo mi escritorio la semana pasada me tiró el computador de la corriente." | Regleta y cargadores enredados bajo las patas del escritorio |
| 2–8 s | Escena de uso | "A las diez de la noche cambiando la propuesta, con un pie enganchas el cable y el enchufe sale." | Un pie engancha el cable, el enchufe sale despedido |
| 8–16 s | Un cambio | "Luego lo metí en esta caja: la regleta dentro, los cables salen por los dos lados y abajo solo queda uno." | Contraste antes/después con misma cámara, material propio |
| 16–20 s | Juicio | "Si tienes muchos enchufes, pruébalo; con uno o dos, no lo compres." | Vista completa de la caja; la mano la devuelve a la esquina del escritorio |

El error más fácil: poner en la primera pantalla la foto frontal del producto. La primera pantalla es ese montón de cables: el espectador primero reconoce su propio problema, y entonces sigue mirando.
