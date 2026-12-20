# Sonido

El sonido que en S4 se escribe en el prompt de vídeo, y en S6 el doblaje, los efectos, la música y los subtítulos. Cómo se actúa, «cómo se dice», no entra en este archivo.

> Capas relacionadas (CREATIVE-1 ampliación de sonido): la **dirección sonora creativa** (identidad, spotting, paleta, motivos, silencios) vive en la skill `sound-designer`; la **mezcla/máster técnica** (medición, niveles, verificación) en `audio-mixing-mastering` — con el grafo de mezcla ya corregido (estéreo preservado, silencios por capa, ventanas forzadas, audio nativo conservar/sustituir) que este método presupone. Este archivo conserva lo suyo: escribir el sonido *dentro* del prompt de generación y la disciplina de diálogo en S6. No mantener tres descripciones contradictorias del mismo mezclado: en caso de conflicto sobre capacidades del runtime, manda `audio-mixing-mastering` §7.

## 1. El audio generado está activado por defecto

Las preferencias de producción del `AGENTS.md` del proyecto activan por defecto el audio en la misma pasada del vídeo. Activarlo no significa que no haya que escribir: en el prompt se sigue escribiendo el ruido de fondo, los eventos sonoros con segundos y la indicación de «sin música»; no se omite el bloque de sonido solo porque esté activado por defecto.

Solo en los planos de canto se apaga temporalmente, y es una medida por fallo, no la predeterminada: el modelo no canta bien, los labios no cuadran o se niega a representar. Primero se graba la pista de la canción → en ese plano se apaga el audio generado → los labios se escriben según la pista → en la postproducción se coloca la pista.

Antes de apagar, deja claro en cuáles planos se apaga, por qué, y de qué manera sale el sonido de ese tramo después de apagarlo.

## 2. Cuatro capas: ruido de fondo, eventos, cercanía y lejanía, cierre

Un tramo de sonido debe escribirse de forma que se pueda marcar punto por punto:

- **El ruido de fondo es una lista de fuentes**: corriente de fluorescente, graves de la habitación, lluvia en el tejado. Si puedes nombrar la fuente, el modelo puede rellenarla; si escribes solo «silencio», obtendrás una capa vacía.
- **Al menos tres eventos sonoros con segundos**, cada uno en un momento concreto; un evento audible por evento, separados por punto y coma; el orden es el orden temporal.
- **Tres capas de cercanía y lejanía**: pasos en el pasillo lejano, el chirrido suave de una silla en el medio, la respiración pegada. Si solo escribes una capa, el sonido queda pegado a la cara.
- **Una sola vez en toda la pieza el «golpe más fuerte»**, en el segundo en que hay acción.
- **El cierre escribe cómo se retira el sonido**: «todos los sonidos retroceden hasta quedar solo la lluvia y la respiración».

## 3. Sonido e imagen comparten un mismo reloj

Los segundos del sonido y la línea de tiempo de acciones tienen el mismo origen: si la gota se escribe en el segundo 15.7, la imagen cae en el segundo 15.7. Si ambos no cuadran, lo que el espectador oye y lo que ve no es lo mismo.

Cada silencio debe encajar en una de tres funciones: **evaluación, decisión, negativa a responder** («este silencio es una evaluación: se traga la respuesta y luego habla»). Un silencio que no encaje en ninguna función se recorta directamente; si no, parece un fotograma perdido.

## 4. Identidad del sonido: un bloque de timbre, sin cambiar entre planos

Cada personaje con diálogo **tiene exactamente un bloque de timbre**, de una o dos frases, idéntico carácter por carácter en cada plano. El tono, el acento y la velocidad no se cambian entre planos — un mismo personaje que cambia de voz en tres escenas hace que el espectador perciba inmediatamente que cambia de actor. Los cuatro elementos completos:

```text
［年龄］岁的［出身 / 口音］。［音高与音色］；［语速与说话方式］；［情绪特点，以及压力下怎么变］。
```

> 三十多岁的本地口音男声。声音偏低、略沙；说话慢，句尾常常收住不说完；平时压着情绪，被逼急了反而更轻、更慢。

Reparto: el bloque de actuación escribe «cómo se comporta el hablar en la escena» (cambio de ritmo, susurro, dejar la frase a medias); el bloque de timbre clava «el sonido en sí»; los dos no se pisan. Añadir «diciendo con enfado» a una frase entrará en conflicto con el bloque de timbre — la emoción va en el bloque de actuación, no se toca el bloque de timbre. Los personajes que salen pero no hablan no llevan bloque de timbre.

## 5. Disciplina del diálogo

El bloque de diálogo escribe cuatro hechos: **quién habla, en qué ventana de tiempo, quién calla, cómo cede el mezclado**.

- Hablante y ventana de tiempo: «A (0,5–2,0 s, mitad izquierda de la imagen)».
- **Solo se dice la frase entre comillas**: literal del guion; fuera del diálogo solo hay respiración y sonido del espacio. No escribas cosas como «hola» o «espera» que no están en el guion.
- **Quien no habla tiene los labios quietos**, solo respiración y parpadeos, cerrados entre frases de diálogo.
- Quien empieza a hablar desde el inicio del plano, inicia la frase en 0,3 segundos desde el inicio de la acción (el margen de montaje de 0,5 segundos en cada extremo del clip no cuenta; así que la primera frase de un clip cae como pronto entre 0,5 y 0,8 segundos); si hace falta cola, deja más de un segundo antes y después de la frase. Si los dos primeros segundos son acción pura, el diálogo se verá empujado al final y se cortará.
- **Un plano, una frase**, un punto de división por hablante; la respuesta va en el siguiente plano. Se puede solapar, pero la palabra clave se mantiene limpia.
- El mezclado escribe una frase ejecutable: «el sonido ambiente cede por debajo del diálogo; la voz está cerca y limpia»; y elige una de tres acústicas: llega a través de la puerta / pegada al micrófono casi sin sala / con una breve reverberación de espacio grande.
- El diálogo conserva su idioma y su texto original; no se traduce, no se muestra como subtítulo, se alinean los labios.
- Si hace falta llevar el diálogo del plano anterior como enlace, solo como contexto sonoro; no se nombran personas ni objetos — si se nombran, se dibujarán.

## 6. Música

- **Por defecto, en los prompts de planos no se escribe música**; solo sonido en directo y voces en cuadro; la música se coloca de una vez en S6, escribiendo «música añadida en postproducción».
- Cuando hay una fuente en cuadro (radio, músico callejero), separa «sonido con fuente» y «música»: el sonido con fuente entra en los eventos sonoros; la música sigue sin escribirse.
- Cuando la música es narrativa de ese plano (al ritmo, videoclip, versión con letra), se define a nivel de proyecto la pista y los puntos de compás; en el plano solo se escribe la correspondencia entre acciones y compás; no se deja que el modelo componga.
- El origen de la música y el timbre de TTS se definen en las preferencias de producción del `AGENTS.md` del proyecto; si no están definidos, pregúntalos.
- **Capas que no se confunden** al planificar S6: narración (voz en off), diálogo (voz en cuadro), efectos sonoros (eventos e impactos), música ambiental (atmósfera bajo la escena) y banda sonora cinematográfica (tema musical de la pieza). Cada capa tiene su propio origen; que una exista no sustituye a otra.
- **Flow Music como fuente de postproducción**: la banda sonora y la música ambiental de S6 se generan con el modelo `flow-music` del proveedor Google Flow Local cuando su configuración efectiva lo permite (ejecutable/perfil/home musicales propios y consentimiento de clips públicos del propietario) y una autorización de generación vigente (aprobación del lote o `productionAuth` activa con tope `creditsMusic` / `musicGenerations`); su estado `authUnknown` es elegibilidad local, no autorización de gasto ni bloqueo definitivo (ver `SKILL.md`). La dirección musical completa — Musical Bible, Music Cue Sheet, reutilización de composiciones adoptadas y mezcla — sigue el procedimiento de `musicalDirection.md`; el prompt de cada cue sigue la ficha `formatRules/flowMusic.md`. El contrato del proveedor es solo prompt de texto y duración objetivo, con presupuesto musical propio por canción: no declara stems, edición avanzada ni referencias musicales; no se prometan en el plan. Si el modelo no está disponible o el usuario no autoriza, se pide solo la planificación (Bible y Cue Sheet) sin generar.

## 7. Cómo se traducen en sonido las marcas de fuente del guion

| Marca del guion | Cómo se escribe en el prompt |
|---|---|
| Diálogo de personaje | Bloque de diálogo: hablante, ventana de tiempo, texto original; los demás con labios quietos |
| `voz en off` | Se declara que el hablante no está en la imagen; el personaje visible en cuadro tiene los labios cerrados |
| `narrador` / `pensamiento` | Por defecto no entra a la generación de vídeo; se dobla en S6; en la imagen, los labios del personaje cerrados |
| `voz leída` | La imagen muestra el documento o la carta; el sonido se dobla en postproducción; no se deja que el modelo lo lea en voz alta |
| `sonido de sistema` | Se escribe como evento sonoro en la línea de tiempo (en el segundo 3.2 suena el tono de megafonía) |
| `texto en pantalla` | Entra en la descripción de la imagen; entre comillas se conserva el original |

## 8. Formas listas para usar

**Bloque de audio** (extiende material por material; los momentos según el plano real):

```text
底噪：屋顶的雨，木屋结构的低频，日光灯电流，远处狗叫两声又停。
0.8 秒 风把窗纸推响一下；3.2 秒 远处有车碾过湿石；7.6 秒 屋檐的水线断开；
12.0 秒 湿外套在椅背上摩擦；15.7 秒 一滴水砸进桌面水洼正中；
21.4 秒 全片最响的一下：门被撞开。
远近：远处街上的雨与人声，中景衣料与椅木，贴身的呼吸。
收尾：所有声音退到只剩雨和呼吸。只有现场声与画内人声，音乐后期添加。
```

**Constantes de cierre** (elige una según el plano y pégala literal):

- 无对白、无音乐、仅现场环境声。
- 除写好的台词外全部为现场同期声，音乐后期添加。
- 台词之外没有人声。

## 9. S6: doblaje, efectos y subtítulos

- **El doblaje va antes que los labios**: con doblaje externo o TTS, primero se fija la duración del doblaje y luego se escribe la línea de tiempo de acciones al ritmo de las sílabas; si los labios no cuadran, solo se reintenta ese clip; no se rehace el tramo entero.
- Con audio nativo, en S6 solo se añade lo que no tiene la generación: narración, pensamiento, voz leída, música y efectos reforzados.
- Los efectos van en los puntos de impacto y los disparadores de regla; la loudness de la pieza es uniforme; el diálogo siempre por encima de la música y el sonido ambiente. El cortometraje realista se apoya en sonido sincrónico y en el cruce de diálogos; los efectos y la música se guardan para giros, picos de conflicto o cortes al final del episodio; el drama animado depende más de la tensión del doblaje, la entrada de música en los giros emocionales y los efectos de reacción de acción de alta frecuencia (paro cardíaco, funda de espada, golpe de congelación) que sostienen el impacto visual; al mezclar `pensamiento` y `narrador` se puede abrir un poco la cercanía al micrófono o el espacio para distinguir de un oído qué es voz en cuadro y qué es monólogo interior.
- Los subtítulos evitan la zona inferior y el borde derecho de la imagen; no tapan la cara; en piezas narrativas los subtítulos llevan solo diálogo, no explicación de la trama.

## 10. Fallos frecuentes

| Síntoma | Causa | Arreglo |
|---|---|---|
| Deriva de timbre entre planos | El bloque de timbre se parafraseó | Congela el bloque de timbre carácter por carácter; cambiar una sola palabra ya es fallo |
| El sonido ambiente no encaja entre planos | Cada plano escribió su propia atmósfera | Una sola atmósfera compartida, apoyada en un ruido de fondo continuo |
| Una sola capa de ruido de fondo en toda la pieza, silencio donde debía sonar | No se escribieron las cuatro capas | Añade eventos sonoros y las tres capas de cercanía |
| Se mueve la boca de quien no debe hablar | No se escribió que los demás tienen los labios quietos | En cada bloque de diálogo escribe quién calla |
| Aparece una frase que nadie escribió | Se dejó que el modelo improvisara | «solo se dice la frase entre comillas» |
| El diálogo se corta | Se acumuló acción al principio | Empieza la frase en 0,3 s o divide el plano |
| Querías un radio y salió música | No se separó el sonido con fuente de la música | El sonido con fuente va a los eventos; la música se escribe como «añadida en postproducción» |
| Boca al vacío, se niega a cantar | El modelo no sabe cantar | Primero la pista, apaga el audio generado, clava los labios, coloca la pista en post |

## Ampliación profesional REM-2b — ambientes, foley y jerarquía de mezcla

**Jerarquía de mezcla por género**: voz (documental/diálogo) > sonido con fuente > ambientes > música. En ficción sin voz en un pasaje, el ambiente y la música reordenan la jerarquía por decisión escrita, no por deriva.

**Ambientes con geografía**: cada ambiente es un lugar (capas: fondo continuo + eventos locales + silencio relativo del lugar). Cambiar de ambiente = cambiar de lugar: se anuncia por la imagen o por el sonido, nunca a medias.

**Foley mínimo viable**: pasos, roces, objetos que la imagen toca. El foley que no corresponde a nada visible se corta: el oído castiga más el exceso que la ausencia.

**Transición sonora entre escenas**: ver musicalDirection (ambiente que entra antes del corte). El sonido continuado sobre el corte crea continuidad emocional aunque la imagen cambie de lugar.
