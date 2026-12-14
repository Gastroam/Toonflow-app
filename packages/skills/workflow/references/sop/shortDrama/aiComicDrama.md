# Drama animado IA

Serie animada de **imágenes continuas** generadas con modelo de vídeo: los personajes se mueven de verdad, hay actuación, y entre planos es la misma cara. El esqueleto es una regla que puede obligar repetidamente al personaje a elegir.

## 1. Aplicable / No apliclicable

- Aplicable: estilos no realistas como ACG, animación china o japonesa, generando imágenes en continuo con el modelo de vídeo; episodios de 60–120 segundos, series de 60 o más episodios; también se hacen avances y cortes. En la historia hay una regla que obliga repetidamente al personaje a elegir (reglas de mundo, desplazamiento de identidad, mecanismo de profesión, mecanismo de relación).
- No apliclicable: cortometraje real o de IA realista → `portraitDrama.md` (episodios de 5 minutos o más → `landscapeDrama.md`); rodaje real o cambio de cara real → no según este archivo; fotogramas fijos con acercamientos o efectos parciales → `motionComic.md`; pieza de marca única, promocional → `promotionalVideos/`.
- **Criterio en una frase: ¿el estilo visual es no realista ACG, animación china o japonesa?** Si sí, según este archivo; real o realista, vuelve a `portraitDrama.md`.
- Autocomprobación extra de la historia en una frase: si borras esa regla, ¿cuánto le queda a la historia? Si al borrarla se deshace, el esqueleto se sostiene; si se puede borrar, primero completa una regla que pueda obligar repetidamente a elegir; no cambies de categoría.

## 2. Preguntas obligatorias al empezar

Una a vez.

1. ¿Qué línea de estilo visual: animación japonesa, china o 3D estilizado2D? — decide la vía de recursos (el propio estilo visual se fija con un texto en el paso 2 del flujo; si es realista o realista de IA, cambia a `portraitDrama.md`).
2. ¿Cuánto dura un episodio y cuántos? — decide el número de piezas y el volumen de producción.
3. ¿Cuál es la regla central de la historia y cuánto cuesta usarla una vez? — decide si el primer episodio se sostiene.
4. ¿Cómo sale el doblaje: audio nativo del modelo, TTS externo o persona real? — decide la escritura de los planos de labios.

Si no se puede responder, valor conservador: 90 segundos, primero 12 episodios de prueba, audio nativo (el estilo visual se fija en el paso 2 del flujo, no aquí), indicando que se puede descartar; si no se puede preguntar la regla central, da dos mecanismos distintos para que elija.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración por episodio | 60–120 segundos | El cortometraje IA ya se ha fijado básicamente en 1–2 minutos |
| Episodios | 60–100 | La primera temporada, primero 12–20 de prueba; después decide si despliega el resto |
| Número de piezas | Duración del episodio ÷ límite por generación del modelo, redondeado hacia arriba | El número de piezas decide las veces que hay deriva entre piezas; no es solo presupuesto |

## 4. Estructura

Episodio de 90 segundos:

| Tramo | Duración | Proporción | Qué debe completar este tramo |
|---|---|---|---|
| La regla asoma | 0–3 s | 0–3.3 % | Una anomalía: la regla actúa por primera vez; sin explicar términos |
| Situación y precio | 3–15 s | 3.3–16.7 % | Por qué el protagonista no puede vivir de la manera común; qué paga por no usar la regla |
| Primera pequeña victoria | 15–45 s | 16.7–50 % | La regla da oportunidad con una mano y problemas con la otra; el protagonista consigue algo con ella |
| La regla muerde | 45–70 s | 50–77.8 % | El precio aterriza: gana esta ronda, pierde otra |
| El oponente devuelve | 70–90 s | 77.8–100 % | Contraataque razonable del oponente; deja una pregunta que hay que responder |

Versión de 60 segundos: 0–2 / 2–10 / 10–30 / 30–47 / 47–60 segundos; versión de 120 segundos: 0–4 / 4–20 / 20–60 / 60–93 / 93–120 segundos.

Curva de la regla: episodios 1–3 novedad (da oportunidad) → 4–10 verificación (se puede repetir) → 11–20 mala lectura (se cree que es ventaja) → 21–40 precio (empieza a cobrar) → a partir del 40 límite (se reescribe o se paga el precio definitivo). Cuando la misma regla vuelve por segunda vez, debe hacer reinterpretar la primera.

Tres restricciones duras: cada episodio al menos un cambio nuevo de la regla (nuevo uso, nuevo precio, nuevo límite), visto en la imagen, no explicado en subtítulos; cada plano de 4–8 segundos con inicio y fin de acción dentro del plano, no «respiración de imagen»; las peleas y los efectos deben tener reacción física.

## 5. Lista de recursos

| Tipo | Cantidad | Hay que hacer lámina | Nota |
|---|---|---|---|
| Protagonista | 1 | Sí | Cuatro vistas + dos primeros planos (sin expresión / sonriente) |
| Oponente | 1 | Sí | Mirar de lado con el protagonista: contorno, paleta, volumen |
| Secundarios fijos | 2–3 | Sí | El público del drama animado reconoce a las personas por manchas de color; las paletas no pueden chocar |
| Plantillas de escenario | 4–6 | Sí | Una imagen por lugar |
| Utilería de regla | 2–4 | Sí | Emblema, vaso, interfaz, credencial; la regla debe verse con ello |
| Variantes de ropa / heridas | Según episodio | No | Se cambian desde el estado anterior; estado nuevo, nombre nuevo |

Toda la imagen se genera; una cara tiene una sola fuente de identidad.

## 6. Invocación de metodología

Los siguientes archivos están en `references/methods/`.

| Fase | Leer | Cómo lo usa esta categoría |
|---|---|---|
| S1 | [Historia y dramaturgia](../../methods/storyDevelopment.md) 1, 2 o 3 (idea → 2, novela → 3), 4, 8, 10, 11, 12; [Reglas de formato/Guion](../../methods/formatRules/script.md) | Primero escribe la regla como una frase ejecutable; después ordena el esquema por tarjeta 1 / 2; el primer episodio se escribe con las «cuatro cosas» del apartado 10; cada episodio solo cambia una cosa de la regla |
| S2–S3 | [Diseño de recursos](../../methods/assetDesign.md) 1 a 7 | Filtra personajes por separabilidad de paleta; escenarios por número de reutilizaciones; las cuatro láminas núcleo (protagonista, oponente, escenario principal, utilería de regla) pasan primero las pruebas |
| S4 | [Segmentación y montaje](../../methods/segmentationAndAssembly.md) 2 a 10; [Diseño de planos](../../methods/shotDesign.md); [Actuación y acción](../../methods/actingAndMovement.md) 10, 11; [Luz y color](../../methods/lightingAndColor.md) 4; [Sonido](../../methods/sound.md) 5 | Cada pieza lleva 3–5 planos; los planos de diálogo, de pelea y los vacíos se escriben por separado; en la pelea se escriben los cinco tramos del contacto y la sensación de impacto |
| S5 | [Segmentación y montaje](../../methods/segmentationAndAssembly.md) 9; [Generación y retrabajo](../../methods/generationAndRevision.md) | Primero el episodio 1 completo; ante un fallo, primero cambia palabras |
| S6 | [Sonido](../../methods/sound.md) 9 | Con doblaje externo, el doblaje va antes que los labios; en los disparadores de la regla, efectos |

Los métodos que esta categoría no usa: Guion y voz en off.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Resultado |
|---|---|---|
| S0 | Fija duración por episodio, número de episodios y piezas | Hoja de especificaciones |
| S1 | Tarjeta de regla → esquema de 12 episodios → guion del primer episodio | Tarjeta de regla + esquema + guion del primero |
| S2 | Inventario de personajes, escenarios y utilería de regla | Tabla de recursos |
| S3 | Primero las cuatro láminas núcleo, con pruebas | Recursos adoptados |
| S4 | Primero el storyboard completo del episodio (segundos por plano, 4–8 s cada uno), verifica la duración total y reparte en piezas escribiendo los prompts por pieza; los planos de diálogo van en pieza aparte; no se fija primero el número de piezas para partirlo por igual; tras repartir, vuelve a la tabla de recursos y cambia el «pendiente de número de piezas» de los personajes de un solo episodio según el número real | Storyboard completo + prompts por episodio |
| S5 | Primero el episodio 1 completo y después lote | Clips adoptados |
| S6 | Doblaje, efectos, subtítulos | Versión mezclada |
| S7 | Aceptación según la sección 8 | Pieza final + lista de recursos, lista de episodios, prompts y clips |

## 8. Lista de aceptación

- [ ] Episodio de 60–120 segundos; el número de piezas coincide con la sección 3; cada pieza 3–5 planos de 4–8 segundos
- [ ] El protagonista se reconoce como la misma persona bajo distintas acciones, tamaños de plano y lugares (con registro de pruebas)
- [ ] Cada episodio tiene al menos un cambio nuevo de la regla, visto en la imagen
- [ ] Las peleas y los efectos tienen reacción física; no se disuelven en cámara lenta
- [ ] En los planos de diálogo los labios cuadran
- [ ] Continuidad entre episodios: al menos tres de ropa, heridas, estado de utilería y precio de la regla cuadrados

## 9. Fallos frecuentes y arreglos

| Síntoma | Causa | Arreglo |
|---|---|---|
| La imagen respira un poco y se hace pasar por drama animado | Se hizo drama animado con técnica de manga dinámico | El plano necesita inicio y fin de acción con resultado; o cambia a `motionComic.md` |
| La premisa va en subtítulos | La regla no se hizo evento visible | Haz que la regla impida entrar, impedir esconderse, poner del lado equivocado o perder recursos |
| Cada episodio repite el mismo punto de placer | La regla no escala | Cambia de fase según la curva de la regla |
| 12 planos en 30 segundos | Se escribió el prompt con mentalidad de montaje | Redúcelo a 3–5 planos; cortes con segundos absolutos |
| Sonido e imagen desincronizados | Primero se hizo la imagen y después el doblaje | Primero fija la duración del doblaje; después escribe la línea de tiempo de acciones al ritmo de las sílabas |
| Expectativa de éxito viral demasiado alta | Mucha oferta, baja tasa de éxito | Primero 12–20 episodio de prueba; deja que los datos decidan si se despliega el resto |
| El precio de la regla solo se dice y no se actúa | El precio no tiene imagen | Haz que el precio caiga en una conducta visible: no recuerda el nombre de un conocido, confunde a una persona |
| El color de pelo del mismo personaje cambia entre episodios | Las variantes se recrearon desde la maestra | Se cambian desde el estado adoptado del episodio anterior |
| La pelea parece cámara lenta | No se escribieron contacto y reacción | Escribe los cinco tramos del contacto y la sensación de impacto; tiempo real en todo, lento solo en el instante del impacto |

## 10. Ejemplo

El ejemplo solo demuestra el uso; no es una plantilla; el contenido del proyecto se escribe según lo real.

- Requisito: «quiero hacer un drama animado de estilo nacional con una protagonista con una habilidad especial, pero usarla tiene un precio.»
- Valores fijados: animación china, 90 segundos, primero 12 episodios de prueba, audio nativo; límite por generación a 15 segundos → 6 piezas por episodio.
- Tarjeta de regla: al tocar un objeto, se oye la última frase que dijo su dueño anterior; el precio es que cada vez que la oyes, olvidas un recuerdo propio; el límite se revela a partir del episodio 40.

| Tiempo | Tramo | Imagen y sonido |
|---|---|---|
| 0–3 s | La regla asoma | En la casa de empeños, la aprendiz He toca un candado de cobre; a su oído suena la voz de una mujer: «no abras la puerta»; sus dedos se quedan rígidos |
| 3–15 s | Situación y precio | El dueño le pide que en tres días evalúe un lote de antigüedades de procedencia desconocida o la casa de empeños pasa al banco; sin la habilidad no distingue lo falso; usarla una vez cuesta un recuerdo — ya no recuerda la cara de su madre |
| 15–45 s | Primera pequeña victoria | Saca una falsificación, desenmascara en público al hombre del banco y recupera la escritura de la casa de empeños |
| 45–70 s | La regla muerde | Ha olvidado a qué se parece el dueño y entrega la escritura al matón del banco que se hace pasar por el dueño |
| 70–90 s | El oponente devuelve | El heredero del banco entra con la escritura en mano; en la otra mano lleva un candado de cobre igual — ¿él también oye? |

Línea de tiempo de acción y física del plano en que la regla asoma (extracto):

```text
【动作时间轴】镜头 1 —（0.0–4.0 秒）机位与构图锁定，特写小禾的右手与铜锁。0.5 秒 她的指尖碰到锁面；1.0 秒 画外一个女人低声说："别开门。"；1.6 秒 她的手指停住，指节发白；2.8 秒 她把手缓缓收回半寸，铜锁仍在原位。4.0 秒硬切。
【物理】铜锁表面有一层薄绿锈，指尖压过的地方留下一道亮痕；锁身沉，她收手时锁没有晃动。
【台词】画外女声（1.0–1.6 秒）："别开门。"画面里没有人说话，小禾嘴唇闭合。
```

Lo más fácil de fallar: usar subtítulos para explicar términos como «lectura de objetos». Que el espectador la vea tocar el candado, oiga la voz y vea la mano detenerse es más claro que cualquier subtítulo.
