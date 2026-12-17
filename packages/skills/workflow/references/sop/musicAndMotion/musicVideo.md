# Videoclip

Una canción completa con un juego de imágenes. Criterio: **apagando la imagen y solo escuchando la canción, sigue siendo una canción completa; apagando el sonido y solo mirando, sigue siendo un video.** Si solo se cumple uno, es ilustración o pista musical.

## 1. Cuándo aplica / no aplica

- Aplica: videoclip de 3–5 minutos de la canción entera; línea de actuación y línea narrativa en paralelo, o solo una; además, corte de estribillo de 30 s.
- No aplica: montaje rápido al ritmo de 30–90 s → `beatSyncedMontage.md`; predomina la letra y la maquetación de texto → `lyricVideo.md`; registro en vivo de escenario → edición multicámara de directo.
- **Criterio en una frase: ¿la imagen sigue la estructura de segmentos de la canción (estrofa, estribillo, interludio)?**

## 2. Preguntas de arranque

Una a la vez.

1. **¿El cantante sale o no?** ¿Hay una imagen fija que deba mantenerse? — Decide si se hace placa del cantante.
2. **¿Se cuenta una historia o predomina la actuación y el ambiente?** ¿En qué proporción van las dos líneas?
3. **¿Cuántos escenarios y cuántos vestuarios?**
4. **¿Cuál es el único símbolo visual que atraviesa toda la pieza?**

Si no se puede responder, valores conservadores: versión larga de la canción entera + corte de estribillo de 30 s; un símbolo visual; para "¿historia o actuación?", dar dos versiones a elegir; se puede revertir.

## 3. Especificaciones

| Elemento | Larga (canción entera) | Corta (corte de estribillo) |
|---|---|---|
| Duración | Sigue la canción; normalmente 3–5 min | 30 s |
| Plano por corte | Actuación, 8–15 s; narrativa, 4–8 s | 4–8 s |
| Planos de labios | Un verso por plano; cortar por versos de la letra | Solo la frase más fuerte del estribillo |
| Subtítulos de letra | Se añaden en posproducción; posición fija en toda la pieza | Igual |
| Número de piezas | Cortado según el límite por uso del modelo elegido; los cortes caen en frases musicales | Igual |

## 4. Estructura

La larga sigue la canción; seis segmentos para seis segmentos musicales; base de 240 s, convertida en proporción a la duración real:

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Intro | 0–12 s | 0–5% | Construir el mundo; sembrar un símbolo visual (solo uno) |
| Estrofa uno | 12–60 s | 5–25% | Personaje y situación; la narrativa empieza a avanzar |
| Estribillo uno | 60–108 s | 25–45% | Pico de emoción; la primera imagen memorable de la pieza |
| Estrofa dos / interludio | 108–156 s | 45–65% | Giro, espacio en blanco o cambio de escenario; una capa más de información |
| Estribillo dos | 156–204 s | 65–85% | Más fuerte que la primera: encuadre, luz, acción o escala, al menos uno sube |
| Cierre | 204–240 s | 85–100% | Volver al símbolo del inicio; cerrar |

La corta de 30 s en cuatro segmentos: intro 0–3 (un símbolo o un subtítulo), estrofa 3–9 (presentar persona y lugar), estribillo 9–24 (la frase más fuerte, repetida dos veces, la imagen sube una vez), cierre 24–30 (congelado en el símbolo; sin fundido).

Tres restricciones duras: el estribillo sube la imagen al menos una vez; el mismo símbolo aparece al menos dos veces (una es decoración, dos es estructura); la proporción entre línea de actuación y narrativa se fija antes y va en la primera fila del storyboard.

## 5. Lista de activos

| Activo | ¿Necesario? | Placa | Criterio de calidad |
|---|---|---|---|
| Cantante | Si aparece en pantalla | Sí | Una prenda, una placa; el maquillaje en una frase aparte |
| Escenarios | Obligatorios | Sí | 3–5, correspondidos con los segmentos de emoción; sin apilar por "quedar bonito" |
| Utilería de símbolo | Obligatoria | Sí | La única pieza; atraviesa la pieza; misma forma y color entre escenarios |
| Banda / bailarines | Según necesidad | Sí | Las personas en el mismo cuadro se distinguen de un vistazo |
| Texto de la letra | Obligatorio | No | Original; sin traducir, sin reescribir, sin cambiar puntuación |

Si la cara del cantante se mueve, la pieza entera se deshace; si el símbolo luce distinto en cada escenario, se pierde la estructura. Letra, título y subtítulos van todos montados en posproducción; no entran a generación.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Historia y dramaturgia](../../methods/storyDevelopment.md) 2, 5 (cuando la narrativa tiene conflicto) | Cortar el contenido por segmentos de la canción, no por trama; en cada segmento: código de tiempo, valor de emoción y pertenencia a actuación o narrativa |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1 a 7 | Primero placa del cantante (una prenda por placa) + placa de símbolo; los cambios de vestuario se definen por segmento en la tabla de ropa |
| S4 | [Segmentación y armado](../../methods/segmentationAndAssembly.md) 2, 7, 9; [Sonido](../../methods/sound.md) 1, 6; [Actuación y movimiento](../../methods/actingAndMovement.md) 6; [Reglas de formato del modelo de vídeo elegido](../../methods/formatRules/omni.md) | Un verso, un plano; los de labios en plano propio; en el prompt solo la línea que se canta en ese plano, sin meter la canción entera; en planos sin voz, "labios cerrados durante toda la pieza" |
| S5 | [Generación y revisión](../../methods/generationAndRevision.md); [Sonido](../../methods/sound.md) 1 | Si el modelo no canta bien: primero grabar la pista; en los planos de labios, generar sin audio; la boca según la pista; la pista en posproducción |
| S6 | [Sonido](../../methods/sound.md) 6, 9 | Estricto contra la canción; mejor imagen corta antes que arrastrarla más allá de la frase |

¿Seedance o MiniMax H3? Con muchos planos de labios y sincronía audio-imagen, prioriza H3; con planos largos y exigencias de espacio y luz, Seedance. Una pieza, un solo formato.

De esta categoría no se usan: guion y voz en off.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Fijar proporción actuación/narrativa, duración y versiones | Tabla de especificaciones |
| S1 | Tabla de segmentos musicales: código de tiempo, emoción, actuación/narrativa, puntos de aparición del símbolo | Tabla de segmentos musicales |
| S2 | Prioridad a vestuario del cantante y utilería de símbolo; después escenarios | Tabla de activos + tabla de ropa |
| S3 | Placa del cantante + placa de símbolo + placa de escenario | Activos adoptados |
| S4 | Prompts de un verso por plano; labios y narrativa por separado | Prompts de storyboard |
| S5 | Primero la línea de actuación (labios a sync); después completar la narrativa; el mismo vestuario, de una vez | Clips adoptados |
| S6 | Alineación con la canción, subtítulos de letra | Pieza final |
| S7 | Verificación de larga + corte de estribillo + vertical | Paquete de entrega |

## 8. Lista de verificación

- [ ] En la larga, los seis segmentos de imagen corresponden a los seis segmentos musicales; el primer corte de cada segmento cae en el primer pulso de ese segmento
- [ ] La corta de 30 s en cuatro segmentos; el estribillo ocupa 15 s
- [ ] El segundo estribillo sube visiblemente respecto al primero
- [ ] El símbolo visual aparece al menos dos veces; responde al inicio
- [ ] Los planos con canto tienen labios sincronizados; los sin voz, labios cerrados
- [ ] Una prenda solo aparece en un segmento
- [ ] Los subtítulos de letra sin cambios; posición fija en toda la pieza

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| La imagen no tiene nada que ver con la canción; solo es bonita | No se ordenó por segmentos musicales | A la estrofa, hechos; al estribillo, emoción; al interludio, el giro |
| El estribillo no tiene pico | Los dos estribillos iguales | Encuadre, luz, acción o escala: al menos uno sube |
| Los cambios de vestuario, un desastre | Sin tabla de ropa | Definir la tabla de ropa por segmento |
| Los labios no cuadran | Un plano con varios versos | Cortar por versos, un verso por plano; para cantar, primero grabar la pista |
| La vertical es un recorte de la horizontal | No se reencuadró | Reencuadrar en vertical |
| El símbolo luce distinto en cada escenario | Se re describió en cada escenario | Una placa del símbolo; cada plano solo la referencia, sin reescribir la apariencia |
| El sonido directo generado pelea con la canción | No se procesó el audio generado en la pieza final | En la pieza final, la pista manda; el sonido directo generado solo en interludios o espacios en blanco |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Escribí una canción «Último autobús», la canto yo; quiero un videoclip; no salgo en pantalla."
- Valores: sin cantante en pantalla; protagonista, un personaje original; narrativa 70 %, ambiente 30 %; 4 minutos de canción entera + corte de estribillo de 30 s; símbolo visual: "un boleto doblado".
- Frase: apagando el sonido, se ve que alguien por fin se baja; apagando la imagen, la canción sigue completa.

Tabla de segmentos musicales (producto del S1):

| Segmento | Tiempo | Emoción | Pertenencia | Imagen |
|---|---|---|---|---|
| Intro | 0–12 s | Frío | Ambiente | Parada de autobús en noche de lluvia; un boleto doblado encajado en la rendija del cartel (símbolo, primera vez) |
| Estrofa uno | 12–60 s | Contenido | Narrativa | Ella toma el último autobús cada noche; el boleto se dobla y desdobla en la mano |
| Estribillo uno | 60–108 s | Explosión | Narrativa | El autobús se detiene en su parada; ella no se baja |
| Estrofa dos | 108–156 s | Giro | Narrativa | Terminal final; el chofer apaga el motor; en el coche solo queda ella |
| Estribillo dos | 156–204 s | Más explosión | Narrativa | Amanece; ella baja del autobús; la misma parada — el encuadre sube de primer plano a gran plano general; la luz de noche a día |
| Cierre | 204–240 s | Cierre | Ambiente | Ella mete el boleto en un libro (símbolo, segunda vez) |

El protagonista no canta: no hay ni un plano de labios; en cada prompt, "sin diálogo, labios cerrados durante toda la pieza"; la pista de la pieza final es el master; los subtítulos de letra van en posproducción.

El error más fácil: el segundo estribillo igual que el primero, en primer plano del interior. En el estribillo dos, sube al menos uno: encuadre, luz o escala del escenario.
