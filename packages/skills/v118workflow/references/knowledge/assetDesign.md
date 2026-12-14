# Diseño de activos, variantes y método de prompts

Este archivo fusiona personaje, escenario, utilería, tres tipos de derivados y las restricciones visuales de imagen/video de los estilos de v1.1.8. Antes de ejecutar la extracción de activos, lee "base de diseño y registro en lienzo"; según la categoría de activo a producir, lee su sección, plantilla y verificación. La selección de estilo y sus diferencias están en [visualStyles.md](visualStyles.md); la operación real de herramientas de lienzo en [canvasOperations.md](../canvasOperations.md).

## Base de diseño y registro en lienzo

El registro maestro único de todos los activos está en `Lienzos/activos.json`; `Lienzos/guion.json` da la fuente de hechos; los lienzos de producción por episodio solo referencian versiones confirmadas. El archivo de conocimiento da el método de diseño; no añade personajes, utilería ni trama al guion.

Primero distingue tres tipos de información: hechos explícitos del guion, referencias dadas por el usuario y selecciones de arte pendientes de confirmación. El peinado, la ropa o la estructura desconocidos pueden proponerse concretos, pero se marcan como propuesta. El estilo no sustituye la personalidad del personaje; y menos aplicar a todos los valores por defecto de género, altura, tono de piel y facciones de la plantilla antigua.

Cada nodo de descripción de activo guarda al menos la siguiente tarjeta de diseño; son requisitos de contenido; no campos de nodo inventados.

| Ítem | Contenido del registro |
|---|---|
| Identidad y origen | Nombre único/alias, categoría, episodio y escena de aparición, base en guion o referencia del usuario |
| Reconocimiento central | Cara/peinado/silueta del personaje, puntos de escena, forma y función de la utilería |
| Acuerdo visual | Estilo usado, paleta concreta, expresión de material, fondo y forma de exhibición |
| Fuente de luz y composición | Posición básica de luz, suave/dura, relación claro-oscuro, vista/cámara y detalles a ver |
| Hechos y propuestos | Qué está confirmado y qué es una elección pendiente para completar la información visual |
| Variantes | Referencia real de activo padre e imagen padre, ítems que no cambian, partes que solo pueden cambiar, episodios y escenas aplicables |
| Ejecución y adopción | Prompt final, entradas reales de referencia, rango de parámetros confirmado, referencias de imagen candidata y adoptada, estado |

Primero confirma el diseño reutilizable; después escribe el prompt de generación. Un cambio en personaje base, distribución espacial o estilo afecta al downstream: registra las variantes y storyboard afectados y vuelve al punto de confirmación correspondiente; no sobrescribas el registro maestro fingiendo que el downstream sigue vigente.

## Personaje: primero reconocimiento, después estilo

### Construir un personaje base diferenciado

Deduces la apariencia de identidad, etapa de edad, entorno de vida, carácter y función en la trama; sin sustituir el diseño por "hermoso/atractivo/alta calidad". Determina al menos dos o tres rasgos reconocibles entre ángulos; evita que distintos personajes compartan la misma cara de plantilla.

| Dimensión | Elecciones observables |
|---|---|
| Contorno de cabeza y cara | Largo/redondo/cuadrado, relación de pómulos y mandíbula, ancho de frente, forma de mentón; sin solo cambiar el nombre |
| Estructura de facciones | Forma de ceja, hendidura y separación de ojos, quiebre de nariz, forma de labios, pabellón; mantener la combinación; sin apilar "delicado" |
| Piel y cabello | Tonos según la configuración, línea del cabello, color, largo, raya, rizado/liso, barba, lunar o cicatriz |
| Complexión | Relación de altura, complexión, hombro-cuello, centro de gravedad y postura natural; niños y ancianos según la edad real |
| Ropa básica | Ropa y zapato completos acordes a época, identidad, oficio y estado cotidiano; facilita cambios después |
| Temperamento | Se ve en la mirada, la relajación de cejas-ojos, las comisuras y la postura; en la imagen base, microexpresión neutra |

El cine realista urbano puede usar como direcciones de observación: frialdad contenida, escucha amable, eficiencia práctica, juventud directa, vida callejera; cambian hueso, mirada, expresión y huellas de vida; sin ligar esas direcciones a un género, tono o altura fijos. Conserva textura natural de piel, mechones y asimetría moderada; evita que todos terminen como modelos de anuncio retocados.

### Primer plano facial más tres vistas completas

En la misma imagen, de izquierda a derecha: primer plano del rostro, cuerpo entero frontal, cuerpo entero lateral, cuerpo entero de espaldas. El primer plano, del coronillo completo hasta cerca de las clavículas; la cara, lo bastante grande; los tres cuerpos completos de coronillo a pies, sin cortar tocados, faldas ni zapatos. Lateral ~90°, espaldas ~180°; los rasgos delantero/atrás/izquierda/derecha se corresponden.

- Misma persona, mismo peinado, misma complexión, misma ropa; botones, solapas, motivos, bolsillos, cinturón, zapatos y accesorios en la misma posición.
- Fondo simple con diferencia de luminosidad con el sujeto; luz uniforme que conserva la estructura. Gris claro habitual; el anime japonés, marfil; el2D guion-ciber, blanco luna; el arcilla, crema cálida; el cine realista urbano, papel gris claro.
- La rama de persona real se entiende como el registro de cuatro ángulos de la misma sesión de fotos de persona; conserva el centro de gravedad natural; sin parado de maniquí;3D/2D con la expresión del medio correspondiente; sin mezclar términos de fotografía.
- El formato ancho facilita el lado a lado; elige solo proporciones que el modelo admita. Si una salida no lo contiene con claridad, explica y confirma el plan de imágenes separadas; manteniendo la cara y el material completo de frontal-lateral-espalda.
- La plantilla base antigua de guion-ciber solo tenía primer plano facial; este flujo conserva su método de "cara diferenciada" y después completa el material de cuerpo entero; una cara no es el ajuste de personaje completo.

### Capas de estilo de personaje y variantes

| Capa | Decisión de diseño | Límite a mantener |
|---|---|---|
| Identidad base | Cara, complexión, puntos de piel-cabello y postura de referencia ya confirmados | El cambio de vestuario no puede volver otra persona; la necesidad de transformación registra aparte las estructuras que sí pueden cambiar |
| Maquillaje | Piel desnuda, cotidiano, ocasión, gala o estado de trama; cambios concretos de cejas-ojos, mejillas y labios | Utilería, clima y verbos de acción no disparan maquillaje pesado; tras el maquillaje se sigue reconociendo al personaje |
| Peinado/tocado | Peinado, recogido, moño, trenza y accesorios necesarios | Línea del cabello, color y largo no autorizados, sin cambios; la estructura lateral-espalda puede corresponder |
| Segunda capa | Cuello, largo de manga, tejido y color de la capa pegada | Relación entre capas razonable; sin flotar |
| Prenda principal/abrigo | Silueta y corte según época, ocasión, temperatura e identidad | Frontal-lateral-espalda es la misma prenda; peso y pliegues según el material |
| Zapatos y accesorios | Modelo completo de zapato, cinturón, joyas, gafas, gorra, bolso | Sin zapatos faltantes; los accesorios pegados al cuerpo; sin flotar ni incrustarse en la piel |

En casa por la mañana, piel desnuda y suelto; para el trayecto, arreglo moderado y ropa ajustada; en reunión formal, refuerzo de corte y maquillaje local; boda/gala, estilismo completo. Esto son métodos de propuesta; sin añadir automáticamente maquillaje o accesorio a cada personaje. La superposición moderna tiene razón de clima/ocasión; la tradicional, atención al cuello, solapa, cinturón, túnica y forma del zapato; la variante ciber explica cómo se conecta el soporte tradicional y la pieza funcional.

La variante de personaje toma la imagen padre confirmada como entrada real y escribe lo que se conserva y lo que cambia. La imagen de vestuario no añade móvil, taza, arma o acción de trama de fondo; eso se integra con utilería independiente y storyboard. Una transformación significativa puede cambiar la estructura corporal confirmada; debe registrar la continuidad de identidad y el nuevo límite.

## Escenario: crear un espacio reutilizable

### Diseño del escenario base

Primero fija la función del lugar, época-región, int/ext, usuarios principales y ruta de trama; después la estructura. La mayoría de estilos usa una vista principal única representativa, viendo entrada, salida, zona principal de actividad y puntos de referencia fijos; guion-ciber usa la configuración de cuatro direcciones más abajo; sin sustituir el espacio completo por un bonito detalle.

| Nivel | Contenido de diseño |
|---|---|
| Esqueleto fijo | Muros, puertas-ventanas, escaleras, columnas, caminos, orilla de agua: posiciones y relaciones; que soporte caminar real |
| Mobiliario principal | Mesa, armario, cama, biombo, barra, puesto: uso, material y orientación |
| Primer/medio/fondo | Marco de puerta/ramas/borde de mueble como primer plano; la zona de actividad, medio; pasillo/ventana/lejanía como extensión de fondo |
| Fuentes de luz | Qué ventana, qué lámpara, posición solar y tramo horario; dónde proyecta sombra y reflejo |
| Ambiente | Estación, clima, vegetación, estado del suelo; especie acorde a región y estación |
| Huellas de vida/historia | Desgaste, reparación, colocación, polvo según la historia del lugar; sin asumir todo deteriorado |

Los activos de escenario no llevan personas, siluetas humanas ni contornos. El espacio vacío aún narra: una silla sin empujar, medio vaso de agua dicen "acaban de irse"; sillas ordenadas y proyector encendido, "a punto de empezar"; ganchos en la pared y contorno viejo en el suelo, "se mudaron". Los detalles deben cumplir el guion; sin insinuar eventos no ocurridos.

El interior moderno puede tomar de departamento, oficina, sala de reuniones, cafetería, tienda, hospital, aula; el exterior, de calle, callejón viejo, conjunto, azotea, boca de metro, orilla. El espacio tradicional, atención a patio, corredor, salón, celosía, alero y construcción madera-piedra. El espacio ciber, primero estructura china reconocible y después sistemas técnicos; sin sustituir arquitectura con neón.

La composición parte de la altura de los ojos o un ángulo que aclare la distribución. El cine realista urbano puede usar tipo 24–35 mm, gran angular/estándar y rango de nitidez amplio; el plano, bloques de color y relaciones de escala; el arcilla, maqueta en miniatura y profundidad de campo moderada. Los valores de lente son expresión de arte; los parámetros reales, según la herramienta actual.

### Configuración de cuatro direcciones de escenario guion-ciber

`3D_guofeng_cyber` es la excepción entre los 11 estilos antiguos en la forma de mostrar escenarios; base y derivado conservan el material de cuatro direcciones. Los otros 10 siguen por defecto imagen única; sin extender este layout a todos los estilos.

- Mismo punto central, misma altura de punto de vista; solo cambia la orientación: arriba-izquierda-delante 0°, arriba-derecha-derecha 90°, abajo-izquierda-atrás 180°, abajo-derecha-izquierda 270°, en 2×2. No son cuatro fachadas filmadas rodeando el edificio desde fuera.
- Espacio pequeño, ojo humano a la altura; escala urbana grande, punto central en altura ya confirmado; una vez confirmada la imagen padre, la variante reutiliza ese centro y esa altura; sin bajar de golpe un padre en altura a los 1,6 m por defecto de la plantilla antigua.
- Edificio, entrada, pasillo, dispositivo ciber y mobiliario fijo tienen posición única en el mismo mundo; los bordes de direcciones adyacentes, materiales, estación y clima encajan. Luz natural y neón y otras artificiales conservan su posición en el mundo; la iluminación y la sombra varían razonablemente según la dirección; no se exige que en cada casilla brille del mismo lado.
- El 1:1 antiguo encajaba en 2×2; la proporción y resolución reales deben ser admitidas por el modelo y confirmadas. Si las cuatro casillas no muestran con claridad, explica el hueco y confirma dividir en cuatro imágenes de material del mismo escenario; las cuatro pertenecen al mismo escenario y versión en el lienzo de activos; sin afirmar que una imagen de una sola dirección ya completó el material.
- Al referenciar en el storyboard, indica qué dirección se adopta y su relación espacial; la salida sigue siendo la imagen única de esa toma; sin llevar el layout de cuatro casillas del activo al storyboard o al video.

### Variantes de escenario

| Variante | Debe conservar | Puede cambiar y efectos en cadena |
|---|---|---|
| Tramo horario | Estructura del lugar, posición de mobiliario, ángulo de cámara y desgaste existente | Altura/dirección del sol, frío-calor, sombra, brillo de ventana, luces artificiales encendidas/apagadas y jerarquía de fuentes |
| Clima | Mismo lugar, distribución principal, objetos no afectados | Gotas, marcas de lluvia en vidrio, reflejo de mojado, posición de nieve, capas de niebla; los cambios superficiales según el material |
| Cámara/distancia focal | Estructura del mundo, posición real de objetos, horario-clima, fuente del mundo | Rango de encuadre, perspectiva y oclusión, profundidad de campo; cambiar de ángulo no es cambiar de lugar |
| Estado de trama explícito | Esqueleto espacial reconocible y pistas de continuidad | Solo reparaciones, daños, decoración y disposición ya confirmados, con motivo y escenas aplicables |

El SOP de v1.1.8 extrae por defecto los cambios de horario del mismo lugar; clima, cámara, daño… se añaden al diseño independiente solo cuando el usuario lo pida. Que el conocimiento tenga estos métodos no expande el flujo. Las variantes reutilizan la forma de exhibición del escenario padre: escena normal, imagen única; guion-ciber, cuatro direcciones; las cuatro direcciones cambian a la vez el estado confirmado; no una casilla de día y otra de noche.

De día a noche no basta cambiar el cielo: la luz natural baja; farolas/interiores vuelven a ser la luz principal; reflejos y sombras cambian en conjunto. De soleado a lluvio, no basta añadir gotas: el suelo se moja, el vidrio cuelga agua, el aire y la luz de ventana cambian. Al cambiar el ángulo, conserva la posición de la fuente en el mundo y recalcula la dirección de iluminación en la imagen.

## Utilería: estructura, material y estado de trama

### Juzgar si se lista aparte y cómo exhibirla

La utilería se vuelve activo solo con función visual o de trama independiente; el mobiliario de fondo genérico puede quedarse en el escenario. Escribe uso, forma, relaciones de tamaño, conexión estructural, material principal-secundario y estado; sin sustituir por "utilería de calidad" información verificable.

| Categoría | Información de reconocimiento clave |
|---|---|
| Comunicación/dispositivos | Contorno del cuerpo, pantalla y botones, puertas, funda, estado de interruptor e interfaz necesaria |
| Objeto de mesa | Borde de taza, asa, capacidad, material, contenido y vapor/residuo que pida la trama |
| Oficina/estudio | Tapa, encuadernación, margen, clip de bolígrafo, gafete; el texto solo según la trama |
| Viaje/personal | Dientes de llave, varillas y tela de paraguas, estructura del bolso, tirilla, borde de tarjeta |
| Joya/objeto-símbolo | Motivo, engaste, cierre, muesca, mella única y por qué se reconoce |
| Hogar/salud | Recipiente, apertura, material, estructura que pida el uso; sin inventar datos personales reales |
| Tradicional/fantasía | Oficio de época, materiales madera-oro-jade-cerámica, forma y mecanismo/efecto especial claro |

La mayoría de estilos puede usar el 2×2 de frontal, lateral, espaldas y detalle; sujeto completo, proporción igual, la estructura de cada ángulo encajando. Si una sola basta o el usuario confirmó otro modo, elige según necesidad. **El cine realista urbano `realpeople_modern_city` usa por defecto foto de objeto único**: papel gris claro, madera clara o encimera blanca, con superficie real y sombra suave de contacto; sin aplicar el layout de modelado de cuatro casillas.

La imagen de utilería independiente no lleva personas, manos, portador ni acción de uso; las joyas pueden ir planas; armas o herramientas, en reposo seguro. Fondo simple, utilería completa en cuadro, el detalle de superficie sin desenfocarse por profundidad de campo. Nombre y uso del activo en la nota del lienzo; no se exige que el generador pinte la etiqueta en la imagen.

### Cómo expresa el material el estado

Primero determina si el objeto es nuevo, de uso diario, de uso prolongado, dañado o sellado; después elige las huellas. El envejecimiento y el daño del mismo material tienen orden causal; sin oxidar la cerámica ni escribir mella metálica en papel.

| Material | Textura normal | Huellas de tiempo/uso | Daño/ambiente legible |
|---|---|---|---|
| Metal | Cepillado, forja o pulido reflectante, brillo de borde | Zonas de contacto pulidas, micro-rayaduras, oxidación moderada | Abolladura, doblez, fractura, óxido; gotas o película de agua de lluvia |
| Jade/piedra | Translucidez tibia o veta, diferencia de pulido | Pátina por fricción, bordes gastados | Grietas, melladuras, astillas; conservando la identidad de la veta original |
| Vidrio | Transparente, refracción de borde, reflejo real | Huellas de dedos, marcas de agua, rayones leves | Líneas de rotura, estallido, faltantes; humedad forma condensación |
| Cerámica | Esmalte mate, diferencia de esmalte y masa | Borde/base gastados, craquelado fino | Astillas, grietas, fragmentos, masa expuesta |
| Madera | Veta, diferencia de pintura y madera desnuda | Pátina, pintura desgastada, color más oscuro | Partidura, fractura, carcoma o quemadura, según la trama |
| Papel | Fibras, pliegues, superficie que absorbe | Borde enhebrado, amarilleo, huellas de hojear | Rasgón, esquina perdida, arrugado por humedad, tinta que se corre |
| Textil | Tejido, tacto de pelo, caída y pliegues por tensión | Decoloración, enhebrado, adelgazamiento por uso | Rasgado, hilo suelto, agujero, pegado por humedad o mancha local |
| Cuero | Veta, dureza, costura y pintura de borde | Líneas de doblez, pátina, bordes gastados | Agrietado, rotura, descamación; la ferratería cambia aparte |
| Plástico/panel | Línea de molde, mate/brillo, reflejo de pantalla | Micro-rayaduras, decoloración, botones pulidos | Borde astillado, grieta, deformación, pantalla rota, fuga o fallo de display |

Estas huellas físicas deben traducirse al medio elegido: celuloid con línea y plano de color; plano, símbolos simples; 3D, superficie y reflejo; arcilla, huella manual; persona real, comportamiento del material visible para la cámara. Sin textura de fibra realista en utilería plana.

La variante de utilería conserva el contorno original, el motivo central y los anclajes de estructura, y la exhibición: cámara, fondo y fuente. El cambio de estado, reconocible de un vistazo y con causa rastreable. Los fragmentos clave conservan la parte identificable; "querido" puede expresarse con envoltura y huellas de abrir-cerrar; "íntimo" con posiciones de fricción; sin añadir la mano del portador. Estado nuevo y desgaste pesado se excluyen; la pantalla que brilla normal y la energía mágica sin fundamento también se distinguen.

El SOP no deriva utilería automáticamente; estos métodos solo se usan para necesidades de estado extra explícitas del usuario, con alcance confirmado por separado.

## Plantillas de prompt rellenables directamente

En los corchetes va el contenido confirmado; borra lo no aplicable; son plantillas semánticas; no se exige que la herramienta actual tenga campos homónimos. La referencia debe vincularse a una entrada real de imagen; escribir solo "referenciar cierta ruta" no hace imagen de referencia. Las marcas de referencia dedicadas solo si el modelo elegido y la herramienta actual las admiten de verdad.

### Personaje base

```text
[所选画风与媒介]的角色设定资料，[角色名/身份/年龄阶段]。
核心辨识：[头脸轮廓、五官组合、发际线、发型及少量独特特征]；[已确认体型与自然站姿]。
穿着[完整基础服装与鞋，形制、颜色、材质]，表情中性自然。
同一画面依次为面部近景、正面全身、侧面全身、背面全身；面部清楚，三个全身头脚完整。
四角度是同一人物、同一发型、同一服装与站姿，侧背结构互相对应。
[简洁背景]，[符合媒介的展示光照]；不加入剧情环境或手持道具，不加标签叠字。
```

El derivado de personaje cambia el inicio por "tomar la imagen padre ya vinculada como referencia de identidad" y escribe "invariante: [cara/complexión/color de pelo/postura]; solo cambia: [maquillaje/peinado/segunda capa/prenda/zapato/accesorio]"; después reutiliza las normas de vista. Sin cambiar todas las capas.

### Escenario base y variante de escenario

La plantilla siguiente es de escena única; guion-ciber usa la plantilla de cuatro direcciones posterior; sin mezclar "imagen única/sin multi-vista" con el requisito de cuatro casillas.

```text
[所选画风与媒介]，[地点名称与功能]，单幅空间主视图，[时代地域]，[时段/季节/天气]。
空间骨架：[入口、窗、通道与主体区域的位置]；固定陈设：[主要物件及相对位置]。
前景[框架/遮挡]，中景[主要活动区]，后景[空间延伸]，主体结构清楚。
主光来自[真实位置与来源]，[软硬与冷暖]；[辅光、反射和阴影]。
[材料与必要的使用痕迹]；无人、无人影或人体轮廓，不拼成多视图，不加画外叠字。
```

Plantilla de guion-ciber:

```text
国风赛博三维场景四方向设定，[地点功能、时代地域、中式结构与技术系统]，[统一时段/季节/天气]。
固定中心点[位置]与视点高度[已确认高度]，仅旋转观察方向；同一画面2×2：左上前方0°、右上右方90°、左下后方180°、右下左方270°。
空间骨架[门窗、通道、建筑和陈设在世界中的相对位置]；四向边界与固定地标能够对应，不改变中心点或独立缩放某一格。
主光[世界位置与来源]，赛博装置[固定位置及发光状态]，各视角的受光、投影和反射服从同一组光源。
[PBR材质、中式形制、具体科技部件与必要使用痕迹]；四向季节天气一致，无人物、人影、人体或动物轮廓，不加画外标签水印。
```

La variante de cuatro direcciones toma la imagen padre ya vinculada como referencia; bloquea el layout de cuatro direcciones, centro, altura, edificios y dispositivos; después escribe los cambios confirmados (horario/clima…) que ocurren a la vez en cada dirección; cambiar de estado no es crear otro lugar.

Ejemplo de variante de escenario: con la imagen padre ya vinculada "Patio·día" como referencia, conserva puerta de patio, columnas, mesa de piedra, vegetación y la misma cámara; solo cambia a noche; la luz de cielo baja a ambiente azul frío; las dos lámparas del lado de la puerta ya colocadas se encienden; las sombras cálidas de la mesa y el suelo obedecen a las lámparas; sigue siendo el mismo patio sin personas. Sin lluvia confirmada, no se añade reflejo de mojado.

### Utilería base y variante de utilería

```text
[所选画风与媒介]，[道具名/类型]独立静物，[用途对应的结构]，[形状与尺寸关系]。
[主辅材质、颜色、核心纹样、工艺]，当前状态[已确认状态与具体可见痕迹]。
[已确认的单视图或正侧背加细节布局]，结构对应、完整入画，无人、无手、无佩戴或握持动作。
[背景与承载方式]，[符合媒介的光照及投影]，关键细节清楚，不加标签水印。
```

Ejemplo de variante de utilería: con la imagen padre ya vinculada "sobre viejo" como referencia, conserva color del papel, cierre, posición de pliegues y la misma cámara de bodegón; solo cambia a después de la lluvia; el papel oscurece en zonas por absorción, los bordes se enroscan levemente, la tinta existente se corre un poco; conservando las letras legibles y la estructura del cierre; sin añadir rasgones, quemaduras ni texto nuevo por tu cuenta.

### Elección de restricciones negativas

Primero excluye lo que choque directamente con la tarea; después añade unas pocas palabras de defecto con riesgo real. Sin pegar todo el bloque de negativos viejos.

| Tarea | Dirección de restricción aplicable | No añadir mecánicamente |
|---|---|---|
| Personaje | Personas distintas pegadas, cara que flota, vistas faltantes, cabeza/pies cortados, extremidades equivocadas, ropa que cambia entre vistas | Prohibir siempre centrado/estudio, o fijar igual altura y tono para todos |
| Escenario | Personas, siluetas, estructura deformada, luz-sombra sin fuente, letras grandes sobre el espacio; en rama de imagen única, además colajes multi-vista | Prohibir las cuatro direcciones confirmadas de guion-ciber o la señal, carta o equipo que la trama necesita |
| Utilería independiente | Manos/personas, estructura flotante, vistas inconsistentes, cambio de material sin fundamento | Prohibir pantallas/lámparas que sí brillan, o pedir a la vez nuevo y desgastado |
| Estilo | Palabras foto/3D/2D que contradigan el medio elegido, concreto a esa rama | Añadir "prohibido celuloid" al celuloid; prohibir siempre el grano al cine real |

Cuando el modelo no admite prompt negativo independiente, escribe los requisitos necesarios como condiciones positivas visibles, por ejemplo "cuatro ángulos de la misma persona, cabeza y pies completos, fondo simple, ropa coherente". Resolución y proporción usan parámetros reales confirmados y admitidos; el texto "4K/8K" no es el tamaño real de salida.

## Verificación previa a la generación y por relectura

Antes de generar, coteja que tarjeta de diseño, prompt, imagen de referencia y parámetros son de la misma versión; reutiliza el rango confirmado; sin lotes nuevos sin autorizar. Diseño, cola, generando, candidata y adoptada se distinguen; sin saltarse los puntos de confirmación del flujo principal.

- Personaje: distinto de los demás; cara y frontal-lateral-espalda de la misma persona; ropa y zapatos completos; sin cambios arbitrarios de edad, complexión o puntos de piel-cabello; persona real, arcilla, plano… cada material se sostiene solo.
- Escenario: distribución legible y continua; sin siluetas añadidas en secreto; fuente explicable; espacio y material según el estilo; los cambios de horario-clima produjeron los efectos en cadena correctos. Guion-ciber además verifica el orden frente/derecha/atrás/izquierda, mismo centro y misma altura, enlace de hitos de las cuatro direcciones y estado unificado; sin validar solo una casilla.
- Utilería: contorno, estructura y motivo clave reconocibles; material/estado razonable; sin manos ni portador; la foto única del cine realista urbano con soporte y sombra creíbles.
- Variante: usó de verdad la imagen padre confirmada; solo cambia lo permitido; los ítems invariantes, diferencias de estado y escenas aplicables se pueden releer.
- General: prompts sin instrucciones excluyentes; las imágenes reales accesibles; tras ver el resultado, registra problemas y conclusión de adopción; sin sustituir la validación visual por "la herramienta devolvió éxito".

Tras pasar la validación y la confirmación de adopción del usuario, recién se escribe la referencia real de la imagen en el registro maestro de activos y en los episodios afectados. La revisión atiende solo a los ítems fallidos; conserva las imágenes confirmadas y las candidatas; sin sobrescribir por defecto todos los activos.
