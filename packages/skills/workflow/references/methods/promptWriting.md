# Cómo se escriben los prompts

Reglas de nivel de frase aplicables a cualquier prompt de generación (vídeo, imágenes de recursos) en S4. Cómo se ordenan los bloques y cómo se escriben las etiquetas está en las reglas de formato del modelo usado; no en este archivo.

## 1. Dos materiales: verbos ejecutables y hechos medibles

En las frases solo caben dos materiales. Los adjetivos y las subordinadas anidadas el modelo los promedia.

- **Verbos** visibles: estar de pie, mirar de frente, mirar, sostener, caminar, levantar, tocar, inclinarse, respirar, gotear, caer, deslizar, presionar, girar, abrir, cerrar, entrar, apoyarse.
- **Posición y cantidad** con unidades comprobables: menos de 1 metro, el tercio izquierdo de la imagen, primer plano / plano medio / fondo, altura de la cadera, altura de los ojos, 0:03, un paso, dos personas, tres personas visibles.
- **Una acción por frase**; si una frase lleva tres acciones, cada una sale a medias.
- **Lo psicológico se traduce en conducta visible**: «ella no lo mira, con la mandíbula apretada», no «ella está muy enfadada».
- **La misma información aparece una sola vez**; dos hechos que se contradicen (el personaje da la espalda a la puerta y a la vez la mira de frente) obligan al modelo a elegir uno.
- No añadas «aire cinematográfico, ambiente, calidad premium, textura de blockbuster» — solo hará la imagen más borrosa. Si quieres textura, escribe luz, materiales y grano concretos.

**Una frase pobre se completa con cinco elementos**: sustantivo concreto, medible, microevento, comportamiento del material, secuencia de sonido y luz; al menos tres de los cinco en cada bloque. Si solo añades modificadores, la frase se alarga y la información no cambia.

## 2. Constantes: se clavan una vez y se pegan literalmente

Constante = texto que en dos o más prompts debe ir idéntico carácter por carácter: el texto del estilo visual, la descripción de apariencia, el mapa espacial, el contrato de iluminación, el timbre de voz, las frases de bloqueo habituales. En la escritura:

- **Cada constante aparece una sola vez en un mismo prompt**; al reutilizarse entre planos o entre piezas, la copia va idéntica al original.
- No escribas variantes sinónimas: si mezclas «fiel a la referencia», «réplica exacta» y «igual que la referencia», el modelo vuelve a muestrear con cada redacción y en el segundo plano cambia la cara.
- El texto del estilo visual solo entra en los prompts de imágenes de recursos, copiado tal cual del `AGENTS.md`; no se reescribe ni se saca de memoria; los prompts de vídeo no llevan el estilo visual, el estilo lo aporta la imagen de referencia ya fijada; solo en la pieza que no tiene ninguna imagen de referencia se pega.
- La constante es una función, no un conjuro: para fijar la identidad sirve una frase de bloqueo fija o la frase de responsabilidad de cada referencia («solo aporta esta cara, no aporta la cámara»). Sirve cualquiera de las dos; lo que no puede quedar vacío es la función.

## 3. Aislamiento de contexto: cada prompt es un archivo sellado

El modelo no tiene memoria de lo anterior. Si en el prompt aparece una palabra que apunta al contexto previo, arrastrará a ese plano las personas, los objetos y el lugar de antes.

- En el cuerpo no aparecen: **antes, otra vez, igual que刚才, continúa, siguiendo el plano anterior, ídem, como se indicó**. Para continuar, escribe completo el estado que haga falta.
- Las referencias solo cuelgan de las que salen en este plano; cada referencia citada debe aparecer en este plano; la misma referencia aparece una sola vez en la lista (las repeticiones hacen que la generación se niegue a arrancar directamente).
- Número de escena, número de episodio, cabecera del guion y notas de revisión se quedan en el documento de trabajo, no entran en el cuerpo; si una anotación se mezcla en el cuerpo, el modelo dibujará los comentarios de edición.
- Cada prompt escribe completo el estado de apertura: en el segundo 0, quién está dónde, hacia dónde mira y qué tiene en las manos.

## 4. Escribe estados positivos

**En el cuerpo descriptivo no hay frases principales negativas.** Una frase negativa no le dice al modelo qué hacer, y el concepto nombrado además se recupera — «sin música» buscará música, «sin aire de CG» meterá CG. Escribe «qué debe verse»:

| No escribas | Cámbialo por |
|---|---|
| 不要配乐 (sin música) | Solo sonido diegético: viento, respiración, suelas sobre grava. |
| 不要平光 (sin luz plana) | Una sola luz dura que cruza en diagonal desde la izquierda; bordes de sombra nítidos, sin relleno en las zonas oscuras. |
| 镜头不要动 (que la cámara no se mueva) | La cámara queda fija en el sitio; la imagen solo lleva el temblor sutil de mano. |
| 不要字幕 (sin subtítulos) | La imagen llena el encuadre; solo contenido visual. |
| 不要慢动作 (sin cámara lenta) | Velocidad real; la acción tan rápida como deba. |
| 不要多手指 (sin dedos de más) | En la imagen solo hay dos manos, las dos de la misma persona, saliendo del mismo manga. |
| 不要变焦 (sin zoom) | El acercamiento del plano se hace solo avanzando físicamente la cámara. |
| 不要 CG 感 (sin aire de CG) | Textura de rodaje real: materiales reales, desgaste real. |
| 不要光斑 (sin destellos) | Cada fuente de luz es pequeña y se queda en su propio rango. |
| 不要剪辑 (sin cortes) | Un plano continuo, a velocidad real. |
| 不要眼泪 (sin lágrimas) | Superficie ocular seca, esclerótica mate. |
| 不要现代物件 (sin objetos modernos) | Cada objeto es de antes de mediados de los noventa: madera sin decoración, latón, pintura vieja. |

Los elementos contables se fijan en cantidad con declaraciones positivas: «en la imagen solo hay dos personas», «solo hay una puerta».

## 5. Negativos: tres formas, según el carril

Primero reescríbelo como frase positiva; solo lo que no se pueda reescribe pasa a negativo. Tres formas, **y una sola por pieza**:

| Forma | Cuándo se usa | Cómo se escribe |
|---|---|---|
| Sin bloque (por defecto) | La gran mayoría de planos | Todo como frases positivas y declaraciones de cantidad |
| Bloqueo local | Ya hay frase positiva y solo se añade un fallo conocido | La frase negativa pegada a su frase positiva, como「机位固定。不摇、不推、不变焦。」(cámara fija. sin barrido, sin acercamiento, sin zoom.) |
| Bloque negativo con nombre | El mismo síntoma se repite en tres planos o más, o el riesgo se puede listar (cantidad, partes, fuentes de luz, texto) | En bloque aparte, al final de todo, frases separadas por «·», listando solo los problemas que de verdad han salido en esta pieza |

- **La condición necesaria para abrir un bloque es «el mismo síntoma se repite en tres planos o más»**. Un problema que solo aparece en un plano se arregla con la frase positiva; si de entrada pegas decenas de prohibiciones genéricas, el modelo solo mira la última pantalla.
- **Según el carril**: en el cuerpo del vídeo evita los negativos en lo posible; en imágenes de recursos y retoque sí se pueden nombrar prohibiciones («no cambiar la cara, no alisar la piel»). En un mismo proyecto, dos políticas son normales.
- Los fallos fijos de iluminación (luz plana, relleno de belleza, luz principal de estudio, brillos de plástico) solo van en la posición de restricciones, no en el cuerpo descriptivo de iluminación.
- Cuando el modelo no tiene un parámetro negativo propio (como MiniMax H3), la negación se escribe en prosa al final de la descripción.

## 6. Palabras que se disparan fácil

Estas palabras tienen su propia inclinación en el modelo; cámbialas antes de escribir:

| No escribas (chino) | Qué hace el modelo | Cámbialo por |
|---|---|---|
| 柔、柔和、轻轻地 (suave, suavemente, con cuidado — en cualquier bloque, incluido el sonido) | Luz suave, foco suave, sombras blandas | bajo, ligero, pequeño, débil |
| 发光、光晕、星芒、光线拉丝 (brillo, halo, estrella, rayos) | Añade resplandores y destellos | luz de borde, punto de brillo, borde nítido |
| 光束、耶稣光、丁达尔效应 (haz de luz, rayos de Dios, efecto Tyndall) | Pilares de luz volumétrica | luz lateral dura atravesando polvo en suspensión |
| 眼泪、泪光、眼眶湿 (lágrimas, brillo de lágrimas, ojos húmedos) | Cara llena de lágrimas o ojos relucientes | superficie ocular seca, esclerótica mate (si de verdad llora, escribe posición y cantidad de lágrimas) |
| 瞄准、准星、视线 (apuntar, punto de mira — en la misma frase que los ojos) | Le crece una lente óptica en los ojos | apuntando por el borde superior del cañón |
| 剧烈摇晃、大角度倾斜、死死盯住 (sacudida violenta, inclinación a gran ángulo, mirada fija) | Temblor descontrolado o actuación exagerada | da valores: «la imagen queda inclinada 6° de forma permanente, hasta el último fotograma» |
| 插画、动漫、游戏 CG、3D、厚涂 (ilustración, anime, CG de juego, 3D, pintura espesa — en una pieza realista) | Empuja hacia textura de ilustración | foto de rodaje real, materiales reales, desgaste real |
| 影楼、柔光箱、轮廓光 (estudio fotográfico, softbox, luz de contorno — en una pieza realista) | Pinta equipo de estudio y luz de borde | fondo gris neutro, luz direccional suave |
| 淡入淡出、叠化、渐隐、转场特效 (fundido, disolvencia, desvanecimiento, efecto de transición) | Añade transiciones | corte seco |
| 颜色名 (nombres de color — en una película en blanco y negro) | Tiñe | negro neutro, altas luces descoloridas |
| Una frase en chino con una frase entera en inglés | Lenguaje revuelto | conserva solo la sintaxis fija en inglés que exige el modelo; el resto, monolingüe |

## 7. Extensión

La extensión se juzga por si alcanzan los elementos de información, no por si se rellena el número de caracteres:

- Los prompts de imagen son cortos: un recurso, un objetivo, unos 150–300 caracteres chinos. Cuanto más largos, más se diluyen las instrucciones.
- Los prompts de vídeo son largos: espacio, luz, actuación y sonido van dentro. Un prompt chino de varios planos de 30 segundos suele llevar 3000–5000 caracteres; uno de un solo plano, 2000–3000. Si va muy por debajo de esa cantidad, normalmente es que un bloque entero se haya escrito en una línea.
- El método no pone tope, pero si la plataforma tiene límite de caracteres, manda la plataforma; compruébalo antes de empezar; si se pasa, primero borra los detalles opcionales, no borres el estado de apertura, las acciones ni la luz. No rellenes de agua: escribir chino al ritmo de la longitud de un prompt en inglés solo mete adjetivos; los elementos de información siguen faltando.
- Si el modelo tiene un tope duro de caracteres (como MiniMax H3), manda el tope del modelo.
- La línea de tiempo de acciones se escribe en un párrafo completo por plano (en chino, unos 200–400 caracteres): al inicio del párrafo se clava la cámara y el encuadre, dentro del párrafo 2–5 microeventos visibles, y el punto de corte en una línea aparte. No desgloses frase por frase por trozos de tiempo; saldrá una lista plana de «acción correcta, cámara volando, luz sin cambiar».

El cierre de calidad se queda en una sola línea, y no sustituye la descripción de cámara, luz y física: 「画面清晰锐利，色彩自然，画面稳定。」(imagen nítida, colores naturales, imagen estable.)

## 8. Barrido antes de entregar

- [ ] El texto de estilo visual del prompt de imágenes de recursos está copiado tal cual del `AGENTS.md`; el prompt de vídeo no lleva estilo visual (salvo que no tenga ninguna imagen de referencia)
- [ ] Cada constante aparece una sola vez, idéntica al original
- [ ] No hay palabras de contexto (antes, otra vez, siguiendo el plano anterior, ídem)
- [ ] El cuerpo descriptivo no tiene frases principales negativas; el negativo usa una sola forma
- [ ] No hay las palabras de disparo de la sección 6
- [ ] Cada referencia aparece en este plano y una sola vez
- [ ] Los puntos de corte llevan segundos absolutos; no hay «y luego», «a continuación»
- [ ] Números, posiciones y distancias se pueden comprobar en la pieza final
