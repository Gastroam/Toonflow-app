# Fijar el estilo

**El estilo no es una palabra; es un conjunto de valores sobre ejes.** Fijar el estilo solo hace una cosa: traducir lo que da el usuario a un punto, escribirlo como un texto fijo y congelarlo.

Todas las reglas de abajo se deducen de esa frase; no están añadidas una a una.

## 1. Modelo: el estilo es un espacio de ejes

Cualquier imagen tiene una posición en estos catorce ejes:

Medio y técnica / sensación de época / formas y línea / grado de realismo / paleta / luz y sombra / materiales y texturas / proporciones corporales / espacio y composición / densidad de información / lenguaje de cámara / tono / acabado / límites

El eje **límites** rige «hacia qué lado se corre más fácil», pero se escribe en positivo: di cómo debe ser este lado, no escribas «sin 3D». Este texto se pega tal cual al principio de cada prompt de imágenes de recursos; frases como «sin 3D» o «sin colores vivos» meterían el 3D y los colores vivos en la imagen de referencia, y de ahí a cada vídeo.

El eje **lenguaje de cámara** solo describe la perspectiva y los tamaños de plano habituales de la pieza (a la altura de los ojos como base, muchos planos cortos, cámara a la altura del ojo humano); no describe movimientos dentro del plano: acercamiento, alejamiento, barrido y traslación se fijan en cada prompt, y además deben obedecer las reglas del modelo elegido.

**Una pieza concreta es un punto en ese espacio.** Una palabra de estilo es una zona grande del espacio. Una frase como «que se sienta premium» es una zona de dirección incierta.

Cualquier cosa que dé el usuario — una palabra, el nombre de una obra, una imagen, un adjetivo, un «esa sensación» — **solo es un puntero, no un valor.**

La tarea queda fijada: **siguiendo el puntero, estrecha la zona hasta un punto y escribe ese punto como texto.**

Este paso no necesita reglas distintas para «el usuario da una imagen» o «el usuario da el nombre de un director». Los punteros tienen distinta precisión; la lectura es la misma.

## 2. Tres invariantes

**Ley de valor único.** Cada eje solo puede recibir un valor. Si recibe dos, no está fijado. Una aproximación también son dos valores: «entre siete y ocho cabezas» debe fijarse en «7 cabezas».

**Ley de observabilidad.** Cada valor debe poder verificarse en la imagen — hay que saber decir cómo se ve. Si no se sabe decir, aún no está fijado. «El tacto cinematográfico», «se ve cómodo» o «aire de animación china» no dicen cómo se ven; hay que cambiarlos por de dónde viene la luz, cuántos colores tiene la paleta y cómo se dibujan las caras.

**Ley de quitar el puntero.** El texto final debe seguir en pie cuando se retire el puntero original. Si al quitarlo se deshace, significa que se escribió el puntero y no el valor.

Los tres invariantes gobiernan todo lo demás. Si aparece una entrada nunca vista, aplicar estas tres es más rápido que pasar la lista.

## 3. Los cuatro pasos de la traducción

**Uno, lectura.** Siguiendo el puntero, sácalo todo lo que se pueda leer de los catorce ejes. Cuanto más específico el puntero, más se lee: una imagen se lee más que el nombre de una obra, el nombre de una obra más que una palabra, un adjetivo casi no se lee.

**Dos, relleno.** Los ejes que no se pueden leer se rellenan con el valor más conservador y ejecutable según criterio profesional, o se preguntan (el criterio de preguntar está en la sección siguiente).

**Tres, convergencia.** Fusiona los punteros vivos, los valores leídos y los rellenos en un punto. Después de fusionar, vuelve a leer: ¿estos catorce valores juntos pueden valer a la vez?

**Cuatro, quitar el puntero.** Borra del texto la palabra, el nombre de la obra, la imagen y el nombre del director, y léelo otra vez. Si sigue en pie, la traducción está terminada.

La lectura es copiar, el relleno es juzgar, la convergencia es fusionar y el quitado es la aceptación. Si falta uno de los cuatro, lo que sale es una media o un guiso.

## 4. Qué preguntar

**Solo se pregunta una clase de pregunta: la que no se puede leer y cuya respuesta equivocada convertiría la pieza en otra.**

El criterio es uno solo: **si este eje se responde mal, ¿es «otra película» o «otro detalle»?**

- Es otra película → preguntar
- Es solo un detalle → decidir tú

Así que «para quién es» sí se pregunta — para niños y para clientes son dos películas. «¿El tercer color de la paleta es ocre o rojo ladrillo» no hace falta preguntarlo — eso es un detalle.

Este criterio no depende de los nombres de los ejes. Si mañana se añaden o cambian, el criterio sigue valiendo.

**Realismo o no realismo casi siempre convierte la pieza en otra.** Si el usuario no lo ha dicho, da en ese eje dos versiones (una realista y otra no realista); no se lo adivines antes del estilo visual.

El ritmo de las preguntas y las excepciones (una por defecto; en tres casos se pueden listar tres de una vez; si la misma pregunta se hace dos veces, se anota un valor) están en `references/responseStyle.md`.

**Si tras dos preguntas sigue con «lo que sea» en el mismo eje:** si es un eje de detalle, anota el valor más conservador viable, explica el motivo y dile que se puede descartar; si es un eje que convertiría la pieza en otra, escribe dos versiones de texto distintas, di en una frase cómo se ve cada una, deja que elija un párrafo y solo después sácale esa 1 imagen de confirmación. No preguntes una tercera vez: preguntar por tercera vez no es pedir información, es complicarle la vida.

## 5. Dos fallos, dos remedios

Cuando el estilo sale mal, solo hay dos formas:

**Temblores.** El mismo texto, varias ejecuciones, resultados distintos. Es un fallo de estabilidad.

**Error.** Varias ejecuciones idénticas, pero no se parece a lo que el usuario quiere. Es un fallo de fidelidad.

Hay que revisar los dos; revisar solo uno siempre deja pasar algo.

**Las causas del temblor también son dos:**

- Algún eje sigue vacío → **rellena el valor**
- Algún eje tiene dos valores → **borra uno**

¿Cómo distinguir? **Mira la magnitud del cambio.** Si cambian detalles (un matiz de tono, la cantidad de grano) es una falta de información; si cambia el patrón (esta realista, aquella dibujada) es un conflicto.

La receta del conflicto es la resta. Rellenar solo haría más duros los dos valores y aumentaría el temblor.

## 6. Conflicto y fusión son lo mismo

Como el estilo es un espacio de ejes:

**Conflicto** = dos valores en el mismo eje. El tratamiento por defecto es elegir uno; si no se puede elegir, se usan las tres vías de división de abajo.

**Fusión** = valores distintos por ejes distintos, y luego se define el eje principal y las proporciones. No es «pegar» dos estilos; es **asignar un origen a cada eje**.

Ninguna de las dos necesita una metodología propia; son consecuencia directa del modelo del «espacio de ejes».

**La fusión debe escribir las proporciones.** Con el mismo conjunto de ejes, «neón en la mitad» y «neón solo en los carteles» son dos películas. Las proporciones se escriben en frases observables, no con símbolos de peso.

**La asignación eje por eje se guarda en disco.** Qué eje sale de qué origen, escrito en el mismo archivo y versionado junto con el texto de estilo. Si no se guarda en disco, el siguiente plano depende de la memoria, y la memoria se desvía.

**Si es irreconciliable, división.** Tres caminos, de barato a caro:

- División: por tiempo (tramo A / tramo B) o por elemento (personajes / entorno), cada uno en su párrafo
- Capas: un párrafo de estilo principal, y para los planos indicados se pega aparte el párrafo de excepción; el párrafo de excepción nunca se mezcla con el principal
- Dos versiones: si la diferencia es demasiado grande, saca dos versiones para que elija el usuario; no lo fuerces a un tercer híbrido

## 7. Cómo se ve escrito

Traducido «Disney», sale más o menos un párrafo así. Cada elemento cae en un valor, sin punteros ni frases negativas (tono, sensación de época, realismo y densidad de información no aparecen aquí; en la entrega real hay que añadirlos según la pieza):

**Siempre en chino.** El texto final del estilo se escribe solo en chino: sin términos en inglés mezclados, sin prompts en inglés, sin nombres de modelo ni de plataforma. El nombre de la obra ya se borró en la traducción; los requisitos de imagen se dicen siempre en chino. (Las reglas de formato confirman el idioma del cuerpo de los prompts: ver `references/methods/formatRules/seedance.md`.)

Ejemplo — así se ve el párrafo final en chino (así es como se pega en los prompts):

```
经典二维手绘动画，赛璐璐上色。闭合的黑色描边，粗细均匀，转角圆润，线条连续。
单主光从左后上方 45 度来；阴影柔和的渐变，最暗处停在中灰，边缘带暖色轮廓光。
色板：暖琥珀与奶油色作底（约占画面 70%），青绿色作点缀，控制在 5% 以内；肤色浅而均匀。
角色：眼睛约占脸的三分之一，每只虹膜两个高光，鼻子小而圆，四肢线条平顺简化，
表情幅度约为真人的两倍；动物拟人、直立、手为人的手。身体 6.5 头身。
背景用柔和的水彩画法，两个景深层次（前景清晰、远景朦胧），舞台式的平面调度。
镜头：平视、正面，机位与人眼齐平，中景和近景为主。
完成度：干净，线条单一清晰，色块平整，边缘整齐。
边界：始终是平面的二维绘制；皮肤是平涂色块；色彩饱和而明亮；脸部五官简化、卡通比例；
笔触平滑；明暗反差温和，暗部透亮。
```

En todo el párrafo no aparece la palabra «Disney», ni palabras como «clásico» o «premium»: la ley de quitar el puntero ha pasado. Lo que se quería escribir como «sin 3D, sin saturación baja» se convirtió en「始终是平面的二维绘制」(siempre dibujo plano 2D) y「色彩饱和而明亮」(colores saturados y luminosos).

Este párrafo corresponde solo a la vía del dibujo a mano. Si se quiere 3D, se cambia el párrafo entero; no se cambian unas cuantas palabras.

## 8. Verificación

**Estabilidad (opcional).** Ejecuta el mismo texto dos o tres veces y mira si cae en el mismo punto; si no es estable, vuelve a cambiar el texto; no saques más muestras a ver qué sale.

**Una imagen de confirmación.** Cuando esté finalizado, sácale solo 1 para que la vea. Si no le gusta, cambia el texto y vuelve a sacar esa misma imagen hasta que diga que vale; no le saques varias de una vez para que elija, ni cambies la imagen de referencia.

**Cómo se saca.** El mismo texto, el mismo sujeto, 1 imagen. En cada ronda de cambios solo se cambia el texto, no la imagen.

**Él ve esa imagen.** Si la aprueba, se congela; si señala algo que no se parece, **cambia el texto y vuelve a sacar esa misma imagen, sin cambiar la imagen**; si no sabe explicarlo, pídele que señale una cosa mal y cambia una frase más.

**Se puede saltar.** Si dice que no hace falta verla, que tiene prisa o que confía en ti, sigue con la versión de texto; deja claro que «si al ver la imagen algo no cuadra, dilo en cualquier momento»; anota en `## 生产偏好` del AGENTS.md o en el documento de trabajo del proyecto la frase «Estilo visual: confirmado por texto sin ver la imagen»; no lo escribas en `## 画风`, que esa sección se pega tal cual en cada prompt.

**Antes de juzgar, quita interferencias.** Primero unifica la complejidad y la aleatoriedad de la escena; después decide si el problema es del prompt.

## 9. Congelar

Después de fijarlo, este texto es una constante de toda la pieza. En cada imagen de recursos se pega tal cual al principio, sin cambiar ni un carácter; en los prompts de vídeo no se pega, el estilo lo aporta la imagen de referencia ya fijada.

Parafrasear haría derivar las restricciones; no vale la pena apostar una pieza entera por eso.

**«El mismo texto» obliga a no cambiarlo; no garantiza que ese texto tenga valor único.**
Dos respuestas dentro de un párrafo, pegado igual, tiembla igual — y a nivel de plano completo. El valor único lo garantiza la ley de valor único, no la congelación.

Dos idiomas se ejecutan solo uno. Pegarlos uno al lado del otro es reescribir cada plano.

## 10. Guardado en disco: escribir en el AGENTS.md del directorio del proyecto

Después de fijarlo, el texto del estilo visual se escribe fijo en el **AGENTS.md del directorio del proyecto** (al mismo nivel que el lienzo); no se dispersa por prompts ni por fichas de planos.

- En el AGENTS.md abre una sección `## 画风`; el cuerpo lleva solo este texto final; no escribas la historia, los diálogos, el storyboard, los recursos, explicaciones, ni fechas de confirmación, palabras textuales del usuario ni notas como «confirmado por texto».
- El estilo visual solo guarda texto: la imagen de confirmación no se escribe en el AGENTS.md, no se cuelga del lienzo, no se usa como imagen de referencia ni entra a la biblioteca de recursos.
- Un sitio por proyecto. Si ya existe `## 画风`, reemplaza esa sección; no abras otra.
- Lo que se guarda en disco es exactamente el párrafo que él vio y aprobó, sin cambiar ni un carácter. Si antes de guardar quieres cambiar una frase, muéstrale primero el texto completo cambiado; cuando asienta, escríbelo. Después de escribir, lee `## 画风` y compáralo letra por letra con el párrafo aprobado; si difiere en un carácter, reescríbelo.
- En las piezas que no generan imagen, esta sección describe el estilo de rótulos, subtítulos y presentación (tipografía, tamaño, color, posición) y no se saca imagen de confirmación.
- En las piezas de rodaje real donde la generación solo rellena planos vacíos, este texto se escribe según los materiales reales existentes (luz, tono, grano, textura de cámara); en la confirmación se compara la imagen generada con una captura real, lado a lado.
- Conserva el resto del contenido del AGENTS.md (modelo, formato, preferencias de producción y lo que el usuario haya escrito); toca solo la sección del estilo visual.
- Es la única fuente de toda la pieza: cada prompt de imágenes de recursos se copia tal cual de esta sección; no se guarda en otro sitio ni se reescribe. Los prompts de vídeo no llevan el estilo visual; el estilo lo aporta la imagen de referencia ya fijada; solo si un vídeo no tiene ninguna imagen de referencia, se pega el texto del estilo visual al principio.
- Para cambiar el estilo, cambia solo esta sección y luego rehaz lo que alcance el impacto; no te pongas a cambiar palabras decenas de prompts uno por uno.
- Antes de guardar, revisa seis cosas: ¿es la versión final?; ¿quedan punteros residuales (nombre de obra, nombre de director, imagen de referencia, palabras como «aire de animación china»)?; ¿se coló algo de storyboard o de diálogos?; ¿hay frases negativas (las que empiezan por «sin, no, evitar, no llevar» — cámbialas a positivas)?; ¿hay valores ambiguos o palabras sin forma definida («entre siete y ocho cabezas», «aire cinematográfico»)?; ¿nombra lugares, utilería o personajes concretos de esta pieza («persiana metálica», «moto eléctrica», «pelo de gato»)? — el estilo visual dice cómo se dibuja, no qué se dibuja; los materiales se escriben de forma genérica como «metal con óxido y rayones»; el tiempo (lluvia, nieve), el tipo de lugar (calle, tiendas a pie de calle) y los objetos concretos (cajas de cartón, pantallas de móvil, cajas de luz) también cuentan como «qué se dibuja» y van en el escenario y los prompts, no en el estilo visual.

## 11. Qué no se hace

- No se escriben punteros tal cual en los prompts (palabras, nombres de obra, nombres de director, nombres de plataforma, nombres de archivo)
- No se deja un eje con dos valores
- No se escriben frases negativas en el texto de estilo visual (se pega tal cual en cada prompt de imágenes de recursos)
- No se escriben movimientos de cámara en el estilo visual (acercamientos, alejamientos, barridos y traslaciones se fijan en cada prompt)
- No se arregla un conflicto rellenando valores
- No se sustituye el texto por una imagen (la imagen es para pruebas y aceptación, no el soporte)
- No se sustituye «el mismo texto» por «valor único»
- No se ejecutan dos idiomas a la vez
- No se confía en sacar más muestras a ver qué sale
- No se dispersa el estilo visual por cada ficha de planos (en el lienzo se guarda una copia; al sacar imágenes de recursos se copia desde el nodo de estilo visual)
- No se escriben palabras de estilo en inglés ni prompts en inglés (debe poder decirse en chino); la sintaxis fija que exige el modelo (como nombres de claves, etiquetas y vocabulario de MiniMax H3) no cuenta como palabra de estilo y se escribe según pide el modelo
- No se promete un 100 % de consistencia
