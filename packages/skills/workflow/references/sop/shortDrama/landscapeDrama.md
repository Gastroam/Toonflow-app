# Cortometraje horizontal

Serie horizontal de 5–20 minutos por episodio con un inicio-desarrollo-nudo-desenlace completo dentro del episodio. La diferencia con el cortometraje vertical no está en el formato, está en si un episodio es una unidad de historia completa.

## 1. Aplicable / No apliclicable

- Aplicable: horizontal, episodios de 5–20 minutos, en serie (12–24 episodios de media serie, o 30–80 de cortometraje horizontal); cada episodio tiene su propio inicio-desarrollo-nudo-desenlace; no es un collage de ganchos de 90 segundos.
- No apliclicable: series de ganchos de 60–90 segundos por episodio → `portraitDrama.md`; estilos no realistas como ACG, animación china o japonesa con episodios de 60–120 segundos → `aiComicDrama.md`; estilo no realista pero episodios de 5 minutos o más, con la estructura del episodio según este archivo y los recursos e imágenes según `aiComicDrama.md`; vídeos de imagen de empresa, ciudad o producto → `promotionalVideos/`.
- **Criterio en una frase: ¿puestas en la televisión a ver dos episodios seguidos, hay que rebobinar el segundo?** Si hay que rebobinar, es una versión alargada de la serie de ganchos vertical; vuelve a `portraitDrama.md`; si no hace falta, entonces es el cortometraje horizontal de episodio completo.

## 2. Preguntas obligatorias al empezar

Una a vez; las conocidas se saltan.

1. ¿Cuánto dura un episodio: 5–10 minutos o 10–20? — decide estructura y coste.
2. ¿Qué género: suspense, época, traje histórico, realismo? — decide el ritmo narrativo y la vía de recursos.
3. ¿Cuántos episodios se preparan para la temporada entera; primero los tres primeros como muestra o se despliega la temporada completa? — decide volumen y calendario.
4. ¿Cómo sale el doblaje: audio nativo del modelo o doblaje externo? — decide el diálogo y el mezclado.

Si no se puede responder, valor conservador: 10 minutos, 12 episodios, primero los tres primeros, audio nativo; si no se puede preguntar el género, da dos temas concretos para que elija, indicando que se puede descartar.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración por episodio | 5–20 minutos; 5–10 lo más estable | Lo habitual, ≤ 20 minutos |
| Episodios | 12–24, o 30–80 | La primera temporada suele empezar en 12 |
| Escenas por episodio | ≤ 6 escenas; por escena ≤ 5 hablantes | |
| Número de piezas | Duración del episodio ÷ límite por generación del modelo, redondeado hacia arriba | 10 minutos con límite de 30 s ≈ 20 piezas; con límite de 15 s ≈ 40; se parte por escena, no por plano |

## 4. Estructura

Episodio de 10 minutos:

| Tramo | Duración | Proporción | Qué debe completar este tramo |
|---|---|---|---|
| Frío | 0:00–0:40 | 0–6.7 % | Primero las consecuencias de algo ya ocurrido; el personaje recoge los restos; sin explicar lo anterior |
| Planteamiento | 0:40–2:30 | 6.7–25 % | Quién quiere qué, quién lo frena, cómo piensa conseguirlo; aterriza el objetivo del episodio |
| Primer giro | 2:30–4:30 | 25–45 % | El método falla o el oponente lo usa al revés; el objetivo se ve obligado a cambiar |
| Escalada del enfrentamiento | 4:30–7:30 | 45–75 % | Contraataque del oponente, subida de precios; la relación se voltea una vez |
| Final | 7:30–10:00 | 75–100 % | Balance pequeño aterrizado (ganar o perder algo) + una pregunta que hay que responder |

Versión de 5 minutos: frío 0:00–0:20, planteamiento 0:20–1:10, un giro 1:10–3:20, final 3:20–5:00. Versión de 20 minutos: frío 0:00–1:00, planteamiento 1:00–5:00, primer giro 5:00–9:00, escalada 9:00–17:00 (dos tramos de 4 minutos), final 17:00–20:00.

Temporada entera: episodios 1–3 plantean el mundo y la pregunta principal, cada episodio con su pequeño caso independiente; episodios 4–9 enfrentamiento e inversión, la relación o las fichas cambian cada 2–3 episodios; episodios 10–12 cierran la pregunta principal y dejan gancho de renovación, sin abrir un grupo nuevo de fuerzas.

Tres restricciones duras: por episodio ≤ 6 escenas y por escena ≤ 5 hablantes; en el frío debe aparecer una persona en 40 segundos; la pregunta final nace de la elección de este episodio; no de «avance del siguiente».

## 5. Lista de recursos

| Tipo | Cantidad | Hay que hacer lámina | Nota |
|---|---|---|---|
| Personajes principales | 5–8 | Sí | Doble protagonista + oponente clave obligatorio; mirar de lado contorno y luminosidad |
| Grupo / secundarios | Según escenas | Clasificar | Grupo pequeño con marca estable; grupo grande solo define el rango de apariencias permitido |
| Escenarios | 8–12 (plantilla + subzonas) | 4–5 núcleos | Una calle, un edificio primero la plantilla; las subzonas salen de la plantilla |
| Utilería clave | 5–8 | Según la trama | Prueba, arma, carta, acreditación; con ello se transmite información o se voltea el juego |
| Variantes de época / heridas | Según episodio | No | Solo cambio de ropa, herida persistente o salto temporal |

Vehículos y animales se hacen con las reglas de utilería; se les da lámina de estructura, no «imagen de ambiente».

## 6. Invocación de metodología

Los siguientes archivos están en `references/methods/`.

| Fase | Leer | Cómo lo usa esta categoría |
|---|---|---|
| S1 | [Historia y dramaturgia](../../methods/storyDevelopment.md) 1, 2 o 3 (idea → 2, novela → 3), 4 a 9, 11, 12; [Reglas de formato/Guion](../../methods/formatRules/script.md) | Primero los tres actos de la temporada entera, después los 3 primeros episodios; cada episodio con su pequeño balance independiente; en cadena hay que crear notas por episodio y notas de continuidad |
| S2–S3 | [Diseño de recursos](../../methods/assetDesign.md) 1 a 6 | Los personajes se filtran por «¿se pueden separar en cuadro?»; se hace el «quién es quién»; escenarios primero plantilla y después subzonas |
| S4 | [Segmentación y montaje](../../methods/segmentationAndAssembly.md) 2, 3, 6 a 9; [Diseño de planos](../../methods/shotDesign.md) 2 a 7; [Actuación y acción](../../methods/actingAndMovement.md) | Se parte por escena; en cada escena primero se fija el eje (quién junto a la puerta, quién junto a la ventana); el contrapicado no cruza el eje; las posiciones del grupo se reescriben en cada pieza |
| S5 | [Segmentación y montaje](../../methods/segmentationAndAssembly.md) 9; [Generación y retrabajo](../../methods/generationAndRevision.md) | Primero el episodio 1 completo; confirmado el ritmo, produce en lote |
| S6 | [Sonido](../../methods/sound.md) | Primero se mezcla el diálogo, después se pone la música; se hacen dos versiones de sonido, con y sin diálogo |

Los métodos que esta categoría no usa: Guion y voz en off.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Resultado |
|---|---|---|
| S0 | Primero decide 5–10 o 10–20 minutos; después episodios y piezas | Hoja de especificaciones |
| S1 | Tres actos de la temporada → guion completo de los 3 primeros episodios | Esquema de temporada + guion de los tres primeros |
| S2 | Inventario de personajes, plantillas de escenario y utilería clave | Tabla de recursos + mapa de relaciones de escenario |
| S3 | Primero las láminas de los 4–5 escenarios núcleo y los personajes principales, con pruebas | Recursos adoptados |
| S4 | Se parte por escena; los planos largos se marcan aparte | Prompts por escena |
| S5 | Primero el episodio 1 completo y después lote | Clips adoptados |
| S6 | Diálogo, efectos, música, subtítulos | Máster mezclado |
| S7 | Aceptación por episodio según la sección 8 | Pieza final |

## 8. Lista de aceptación

- [ ] Episodio de 5–20 minutos; 12–24 o 30–80 episodios
- [ ] El número de piezas coincide con la sección 3; cada pieza 3–5 planos
- [ ] El frío presenta una persona en 40 segundos, y es una consecuencia, no una explicación
- [ ] Cada episodio tiene un pequeño balance independiente: ganar o perder algo concreto
- [ ] Episodio ≤ 6 escenas, por escena ≤ 5 hablantes; cada escena tiene objetivo de escena; sin escenas de puro trámite
- [ ] Con más de 5 personas en cuadro, al menos 3 se pueden separar por contorno, ropa y posición
- [ ] La pregunta final nace de la elección de este episodio; el inicio del siguiente responde a la pregunta del anterior

## 9. Fallos frecuentes y arreglos

| Síntoma | Causa | Arreglo |
|---|---|---|
| El ritmo es como un vertical alargado, información demasiado densa | Se escribió 10 minutos con mentalidad de 90 segundos | Deja en cada escena un tiempo de reacción o de cola; permite que el personaje se pare un momento |
| Episodio de 18 minutos con contenido de 6 | Se rellenó duración con planos vacíos y caminatas | Redúcelo a 8–9 minutos, o añade un enfrentamiento de verdad |
| El final depende del «avance del siguiente» | Este episodio no tiene balance | Adelanta el balance al 90 %; en el último 10 % deja solo la pregunta |
| La versión de 20 minutos se desploma en el minuto 12 | Falta un giro en el medio | En el punto medio añade «el método falla»; el balance final se pospone al 90 % |
| Los escenarios cada vez parecen menos el mismo sitio | No se fijó la plantilla; se rehace cada vez | Primero la plantilla de escenario; las subzonas solo toman una parte |
| Cada escena es una reunión hablando | El conflicto solo va en el diálogo | Dale a cada escena un objeto o posición por disputar: paquete cebo, llave, asiento |
| El inicio del episodio 2 vuelve a explicar todo desde cero | Miedo a que el espectador nuevo no entienda | Repite solo una vez el estado inicial; lo anterior se salta con un objeto |
| Las posiciones del grupo saltan en cada pieza | La posición no se escribió como constante | Escribe una vez el mapa espacial y el eje por escena; pega literal en cada pieza de esa escena |

## 10. Ejemplo

El ejemplo solo demuestra el uso; no es una plantilla; el contenido del proyecto se escribe según lo real.

- Requisito: «hacer una serie de suspense en una urbanización antigua; el tipo de policía jubilado que investiga.»
- Valores fijados: 10 minutos, 12 episodios, suspense; límite por generación a 15 segundos → unas 40 piezas por episodio, cortadas por escena.
- Frase: el balance del episodio 1 es «recuperó el reloj de bolsillo»; la pregunta final es «¿quién sabe el nombre de su difunta esposa?»

| Tiempo | Tramo | Qué lleva este episodio |
|---|---|---|
| 0:00–0:40 | Frío | De madrugada, el policía jubilado Gu agachado en el rellano, dándole la vuelta a los paquetes de reparto abiertos del suelo para mirar la etiqueta — ya es la séptima vez |
| 0:40–2:30 | Planteamiento | Quiere encontrar al que abre los paquetes antes del viernes en la reunión de la asociación de vecinos; si no, la administración instalará casillas de reparto de pago y desaparece el punto de recarga para los mayores del edificio; el gerente se lo impide; su método: un paquete cebo con un viejo reloj de bolsillo en el tercero |
| 2:30–4:30 | Primer giro | El paquete no se abre, pero al día siguiente aparece ante su puerta, con el nombre de su difunta esposa en la etiqueta — el método se ha usado en su contra |
| 4:30–7:30 | Escalada | El gerente dice en la reunión que está senil; la vecina sola Lin reconoce que fue ella quien abrió los paquetes; busca una carta enviada a la equivocada — la relación de los dos se voltea |
| 7:30–10:00 | Final | Recupera el reloj de bolsillo (gana algo); en el dorso del reloj hay una línea más de grabado; ¿quién sabe el nombre de su difunta esposa? |

Tabla de escenas (≤ 6): 1-1 Noche·Int rellano / 1-2 Día·Int oficina de la administración / 1-3 Noche·Int rellano del tercero / 1-4 Día·Ext puerta de casa de Gu / 1-5 Día·Int sala de la asociación de vecinos / 1-6 Noche·Int casa de Lin.

Constante espacial de la 1-5 (pegada literal en cada pieza de esta escena):

```text
业委会活动室：长桌东西向摆在房间中央，门在画面右侧墙上，两扇窗在左侧墙。老顾始终坐在长桌靠窗一侧，物业经理坐在靠门一侧，两人隔桌相距 1.5 米。相机始终在长桌南侧。日光从左侧窗户照进来，影子朝画面右方。
```

Lo más fácil de fallar: escribir el frío como «un día cualquiera de Gu». El frío necesita las consecuencias de algo que ya ha ocurrido.
