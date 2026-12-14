# Cortometraje vertical

Serie vertical de 60–90 segundos por episodio y decenas de episodios seguidos, que se sostiene con un gancho en cada episodio para querer ver el siguiente. Un solo criterio: cada final de episodio deja una pregunta que el propio personaje se ha buscado y que debe responder.

## 1. Aplicable / No apliclicable

- Aplicable: vertical, episodios de 60–90 segundos, en serie (40–80 episodios), cortometraje real o de IA realista; en las manos hay una novela, un guion o una «premisa de punto de placer» que hay que trocear en una serie episodio a episodio.
- No apliclicable: series horizontales de 5 minutos o más por episodio → `landscapeDrama.md`; estilos no realistas como ACG, animación china o japonesa → `aiComicDrama.md` (se mira el estilo visual, no si es generado por IA); fotogramas fijos con desplazamiento → `motionComic.md`; si solo hay una pieza y el objetivo es que se sepan o compren → `promotionalVideos/`, `ecommerceAds/`.
- **Criterio en una frase: ¿se pueden intercambiar dos episodios contiguos?** Si se pueden, estás escribiendo una comedia por episodios; ve a `episodicSitcom.md`; si no se pueden, entonces sí se hace con ganchos encadenados según este archivo.

## 2. Preguntas obligatorias al empezar

Una a vez; respondida, la siguiente; las conocidas se saltan.

1. ¿Cuánto dura un episodio y cuántos en total? — decide el número de piezas y el volumen de producción.
2. ¿En qué situación está el protagonista ahora y qué teme perder más? — decide si el gancho de apertura se sostiene.
3. ¿Con qué aprieta el oponente y al final del primer episodio se quiere placer o suspense? — decide la dirección del conflicto del primer episodio.
4. ¿Cómo sale el doblaje: audio nativo del modelo, TTS externo o persona real? — decide la escritura de los planos de labios.

Si tras dos preguntas sigue con «lo que sea», anota el valor conservador: 90 segundos, 60 episodios, audio nativo, indicando que se puede descartar; si no se puede preguntar la situación del protagonista ni la dirección del conflicto, da dos versiones concretas para que elija.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración por episodio | 60–90 segundos | 90 segundos es el nivel habitual |
| Número de episodios | 40–80 | Los 3 primeros deciden la retención; haz primero los 3 primeros y después decide si despliegas el resto |
| Escenas por episodio | ≤ 3 escenas, ≤ 3 personas que salen | El espectador no tiene que recordar a una cuarta persona |
| Número de piezas | Duración del episodio ÷ límite por generación del modelo elegido, redondeado hacia arriba | El cálculo está en la metodología [Segmentación y montaje](../../methods/segmentationAndAssembly.md), apartado 2; primero se fija el número de piezas y después se escribe el guion |

## 4. Estructura

Episodio de 90 segundos:

| Tramo | Duración | Proporción | Qué debe completar este tramo |
|---|---|---|---|
| Apertura | 0–3 s | 0–3.3 % | Una frase o una acción empujan al personaje al conflicto; sin contexto, sin tarjeta de subtítulos |
| Triple gancho | 3–12 s | 3.3–13.3 % | Tres progresiones de información: identidad se voltea una vez, motivo se voltea una vez, relación se voltea una vez |
| Escalada | 12–45 s | 13.3–50 % | El oponente sube las apuestas; el protagonista usa por primera vez el método equivocado y paga un precio visible |
| Pico | 45–75 s | 50–83.3 % | Empujado al borde, hace una elección que cambiará el juego |
| Corte | 75–90 s | 83.3–100 % | Corta en el punto de impacto, no en el de respiro; deja una pregunta que hay que responder |

La versión de 60 segundos con las mismas proporciones: 0–2 / 2–8 / 8–30 / 30–50 / 50–60 segundos; las tareas de cada tramo no cambian.

A nivel de serie: los primeros 30 segundos del episodio 1 explican situación, reglas y precios; cada 5–10 episodios un balance mediano (ganar una ronda o perder algo); el último episodio responde la pregunta principal, sin abrir un misterio nuevo. Rotación de tipos de gancho al final: inversión de identidad, encrucijada, identidad oculta, cuenta atrás, revelación.

Tres restricciones duras: por episodio salen ≤ 3 personas; cada 15 segundos al menos un cambio de información (identidad, motivo, relación, fichas); la pregunta final la busca el propio personaje, no una llamada, un coma ni una casualidad.

## 5. Lista de recursos

| Tipo | Cantidad | Hay que hacer lámina | Nota |
|---|---|---|---|
| Protagonista | 1 | Sí | Cuatro vistas + primer plano sin expresión + primer plano sonriente |
| Oponente | 1 | Sí | Mirar de lado con el protagonista si contorno, volumen y luminosidad se pueden separar |
| Secundarios fijos | ≤ 2 | No; si hay imagen antigua, se reutiliza | Los que solo salen en el diálogo no se hacen |
| Escenario principal | 3–5 | Sí (plantilla) | Casa, empresa o tienda, calle, hospital o restaurante; los distintos momentos se registran como estados, no se rehacen |
| Utilería clave | 2–3 | Según la trama | Prueba, recuerdo, móvil; se hace si con ello se transmite información o se desencadena un evento |
| Variantes de ropa y heridas | Según episodio | No | Se cambian desde el estado anterior; estado nuevo, nombre nuevo |

Toda la imagen se genera; cuando aparezcan imágenes de tipo falso (documentos, partes, lecturas de análisis), se hacen con el estilo real; no se inventa información que pueda tomarse por verdadera.

## 6. Invocación de metodología

Los siguientes archivos están en `references/methods/`.

| Fase | Leer | Cómo lo usa esta categoría |
|---|---|---|
| S1 | [Historia y dramaturgia](../../methods/storyDevelopment.md) 1, 2 o 3 (idea → 2, novela → 3), 4, 5, 6, 8, 11, 12; [Reglas de formato/Guion](../../methods/formatRules/script.md) | Corta los episodios por unidades de cambio y bloques de pago; un episodio resuelve una sola cosa; el final rota las cinco preguntas del apartado 6 y los seis tipos de gancho; ≤ 3 escenas por episodio |
| S2–S3 | [Diseño de recursos](../../methods/assetDesign.md) 1 a 6 | Aplica estrictamente las tres condiciones de hacer recurso; quien sale nuevo en un solo episodio no entra a recursos; las tres láminas de protagonista, oponente y escenario principal pasan primero las diez pruebas |
| S4 | [Segmentación y montaje](../../methods/segmentationAndAssembly.md) 2, 4, 7, 8; [Diseño de planos](../../methods/shotDesign.md) 2, 6; [Actuación y acción](../../methods/actingAndMovement.md); [Sonido](../../methods/sound.md) 5 | Cada pieza lleva 3–5 planos de 4–8 segundos; una frase de diálogo por plano para cambiar labios fácil; por defecto planos medios y primeros planos; el sujeto dentro del 60 % central del ancho de imagen |
| S5 | [Segmentación y montaje](../../methods/segmentationAndAssembly.md) 9; [Generación y retrabajo](../../methods/generationAndRevision.md) | Primero pasa el flujo completo del episodio 1 y después produce en lote; el plano final del episodio va en una pieza aparte para reintentar fácil |
| S6 | [Sonido](../../methods/sound.md) 9; [Guion y voz en off](../../methods/scriptsAndNarration.md) 6 | El doblaje va antes que los labios; en los puntos de impacto, efectos; los subtítulos evitan la zona inferior y el borde derecho |

Los métodos que esta categoría no usa: la cadena de pruebas y la matriz de versiones de Guion y voz en off.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Resultado |
|---|---|---|
| S0 | Fija duración por episodio y número de episodios; calcula las piezas según la sección 3 | Una hoja de especificaciones |
| S1 | Primero la tabla de episodios, después el guion de los 3 primeros; no cortes por número de capítulo | Tabla de episodios + guion de los 3 primeros |
| S2 | Solo lista lo que se reutilizará; quien sale nuevo en un solo episodio no entra a la biblioteca; quien sale en más de dos piezas lleva una imagen de referencia de episodio | Tabla de recursos (con estado y procedencia) |
| S3 | Primero las tres láminas de protagonista, oponente y escenario; tras pasar las pruebas, se empieza | Recursos adoptados |
| S4 | El episodio se corta según el número de piezas; el plano final del episodio en una pieza aparte | Prompts por episodio |
| S5 | Primero el flujo completo del episodio 1 y después lote; entre piezas se reescribe dirección de luz, ropa y heridas según la metodología | Clips adoptados |
| S6 | Doblaje, efectos, subtítulos | Versión mezclada |
| S7 | Aceptación por episodio según la sección 8 | Pieza final |

## 8. Lista de aceptación

- [ ] Episodio de 60–90 segundos; el número de piezas coincide con el algoritmo de la sección 3
- [ ] En los primeros 3 segundos hay conflicto o una frase fuerte; sin paisajes, sin tarjeta de subtítulos
- [ ] Cada 15 segundos al menos un cambio de información
- [ ] Episodio ≤ 3 escenas, ≤ 3 personas que salen
- [ ] El final corta en el punto de impacto; la pregunta la busca el propio personaje
- [ ] Frase de diálogo ≤ 38 caracteres; el doblaje tiene espacio para respirar
- [ ] Cada pieza 3–5 planos de 4–8 segundos; los cortes con segundos absolutos
- [ ] Los subtítulos no tapan la cara ni aplastan la zona inferior ni el borde derecho
- [ ] Continuidad entre episodios: al menos tres de ropa, heridas, estado de utilería y dirección de luz verificados

## 9. Fallos frecuentes y arreglos

| Síntoma | Causa | Arreglo |
|---|---|---|
| Los primeros 3 segundos son un plano vacío de ciudad | Se abrió con mentalidad de promocional | Cámbialo por la acción que está haciendo el personaje; la primera frase es el conflicto |
| En 90 segundos se metió información de 3 minutos | Se escribió un episodio como una escena completa | Redúcelo a una cosa: un objetivo, una resistencia, un giro |
| El giro depende de casualidad o de una llamada | No se enterraron fichas con antelación | Completa las fichas del oponente y el método del protagonista (Historia y dramaturgia, apartado 3) |
| El gancho de cada episodio es el mismo | Solo se usó un tipo de gancho | Rota los cinco tipos de gancho |
| En vertical todo son planos generales | Se heredaron los tamaños de plano horizontales | Cambia a planos medios y usa la relación primer plano-fondo en lugar de la información horizontal |
| «Final satisfactorio» al final del episodio | Se cortó tarde | Corta en el punto de impacto; mejor 5 segundos de menos |
| Más de 3 personajes y no se les recuerda | El grupo no se clasificó | Fusiona personajes con la misma función o rebaja a uno a «solo mencionado» |
| La frase de apertura no cabe en 3 segundos | El diálogo es demasiado largo | Aprieta la frase de apertura a 12 caracteres; la acción va antes que la frase |
| Caída masiva alrededor del episodio 8 | Se siguió presionando sin cobrar | Cada 5–10 episodios deja que el protagonista gane una ronda o pierda algo |
| El protagonista siempre lo aprietan y no contraataca | Solo se escribió represión, no método | Dale al protagonista un método con recursos limitados en cada episodio, aunque esta vez falla |

## 10. Ejemplo

El ejemplo solo demuestra el uso; no es una plantilla; el contenido del proyecto se escribe según lo real.

- Requisito: «quiero hacer una serie de venganza; a la protagonista la echan de casa; después vuelve para darle una lección.»
- Valores fijados: 90 segundos, 60 episodios; el límite por generación del modelo elegido se calcula a 15 segundos → 6 piezas por episodio; el plano final del episodio en una pieza aparte.
- Frase: el problema del final del episodio 1 es «¿quién firmó esa firma en el testamento?»

| Tiempo | Tramo | Imagen y sonido |
|---|---|---|
| 0–3 s | Apertura | En la puerta del salón fúnebre, la madrastra patea la maleta de la protagonista fuera del umbral: «En esta casa no hay sitio para ti.» |
| 3–12 s | Triple gancho | Identidad se voltea: enseña su acreditación de despacho; es la abogada delegada del caso de herencia. Motivo se voltea: no viene a hacer escándalo, viene a investigar la muerte de su padre. Relación se voltea: junto a la madrastra está su exprometido |
| 12–45 s | Escalada | La madrastra lee el testamento en público; toda la fortuna para el hijastro. Ella impugna la letra en el momento (primer uso del método equivocado); la empujan fuera del salón fúnebre; la muñeca se le raspa contra el marco de la puerta |
| 45–75 s | Pico | Vuelve al salón y saca un viejo grabador ante el retrato del padre — ¿en público o en privado para chantajear a la madrastra? Pulsa reproducir |
| 75–90 s | Corte | En la grabación el padre dice «el testamento aún no lo he firmado»; corta en el instante en que el rostro de la madrastra cambia |

Cabecera del primer prompt (Seedance, extracto):

```text
【场景背景】傍晚灵堂门口，继母把女主的行李箱踢出门槛。这一条要交付：她被赶出门，却亮出律所工牌。
【拍摄模式】3 镜。0.0 秒开始，4.0 秒、9.5 秒处硬切，总长 15 秒。
【开场状态】镜头 1：女主站在门槛外，画面右三分之一，左手握着行李箱拉杆；继母站在门槛内，画面左三分之一，右脚已贴着箱子侧面。所有主体已就位，之后不再有人入画。
【动作时间轴】镜头 1 —（0.0–4.0 秒）机位与构图锁定。0.5 秒 继母右脚一蹬，箱子滑出门槛；0.8 秒 继母："这个家没你的位置。"；2.6 秒 箱子撞上女主小腿停住，她低头看了一眼，没有后退。4.0 秒硬切，切在她抬眼的那一帧。
```

Lo más fácil de fallar: que el inicio se escriba como plano general del salón fúnebre o como presentación del funeral. El primer segundo debe ser la acción de patear la maleta.
