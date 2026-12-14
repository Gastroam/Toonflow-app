# Once estilos de arte y reglas visuales

Este archivo fusiona los prefijos de estilo, los prompts de arte y las reglas visuales de dirección de v1.1.8 en conocimiento ejecutable. Primero las reglas comunes; después, según el estilo confirmado, su subsección; para el diseño concreto de activos y las plantillas de prompt, [assetDesign.md](assetDesign.md). No hace falta acceder al repositorio antiguo, al servicio de prompts viejo ni al modelo antiguo.

## Primero crea los acuerdos visuales del proyecto

Guarda en `Lienzos/activos.json` unos "acuerdos visuales del proyecto" con el estilo elegido y las decisiones siguientes; los activos posteriores y cada episodio referencian la misma versión.

| Dimensión | Decisión que debe tomarse |
|---|---|
| Mundo narrativo | Época, región, real o ficticio, nivel tecnológico; estas decisiones determinan si pueden aparecer personajes y objetos |
| Medio de expresión | Celuloid dibujado a mano, bloques de color planos, 3D estilizado, arcilla stop-motion o fotografía de persona real; sin mezclar formas de render excluyentes |
| Estilo | Proporciones del personaje y reconocimiento facial, grosor de línea, lenguaje de contorno, forma de vestuario; sin aplicar el mismo tono, altura y forma de cara a todos |
| Color | Color base, principales secundarios, pocos acentos, y cambios frío-calor en tramos clave |
| Luz-sombra | Tipo y dirección de la fuente principal, suave/dura, capas claro-oscuro; la foto de personaje y la escena de trama pueden tener iluminación de uso claro distinto |
| Material | Cómo piel, cabello, ropa, arquitectura y utilería expresan ese medio; si las huellas de uso tienen base en la trama |
| Composición y movimiento | Capas espaciales, ángulos habituales, carácter del movimiento de cámara y la acción; el plano concreto sigue la trama |
| Nitidez y prohibiciones | Requisito de reconocimiento del sujeto, si se usa grano fino, mezclas de medio a evitar, texto superpuesto o decoración sobrante |

Los valores de color son referencia de paleta; no píxeles fijos de todas las imágenes; la temperatura, la distancia focal y la relación de luz son expresión de intención fotográfica o de arte; no parámetros exactos que el modelo necesariamente admita. Primero escribe efectos visibles como "la luz de la ventana izquierda ilumina la pared derecha"; después añade cifras si hace falta. Tono de piel, color de pelo y complexión los decide el ajuste del personaje y el diseño confirmado; sin tomarlos mecánicamente de la paleta del estilo.

En el mismo lugar, conserva la posición en el mundo de la luz principal, el mobiliario fijo y el material. En el contraataque, la relación izquierda/derecha de la fuente en la imagen puede cambiar; no tomes "izquierda de la imagen iluminada" como regla constante de toda cámara. Los cambios por horario, clima, encender luz o entrar a otro espacio necesitan base.

El escenario suele explicar el espacio con marco de primer plano, sujeto de medio y extensión de fondo; el plano, con oclusión, escala y capas de color; sin imponer desenfoque de lente. La imagen de activo debe mostrar con claridad identidad y estructura; solo la cinematográfica elige oclusión, profundidad de campo y espacio en blanco según la narrativa.

El prompt positivo prioriza objetos visibles y rasgos del medio; el negativo solo se configura por separado si el modelo lo admite; si no, se reescribe como restricción positiva. No pongas "celuloid" a la vez en positivo y negativo; ni la fotografía de persona real escrita como render de motor PBR. Un sujeto nítido no prohíbe todo grano y desenfoque de movimiento: hay que distinguir la estructura intencional de película, la profundidad de campo, el arrastre de acción de video y el ruido descontrolado, el desenfoque y el pintado de toda la imagen.

Los ítems antiguos de prohibir elementos modernos, fijar tono/altura del personaje, fijar posición de luz o exigir cierto modelo no son reglas entre proyectos. Manda el mundo, el estilo y la capacidad del modelo actual confirmados por el usuario. Los carteles, cartas y textos de pantalla con función en la trama se pueden conservar; subtítulos, marcas de agua y tarjetas de título, como texto fuera de cuadro, solo si se pide explícitamente.

## 1. Anime japonés de los 90 · `2D_90s_japanese_anime`

**Medio y estilo:** celuloid dibujado a mano con relleno plano, contornos finos y fluidos, planos de color uniformes con pocas capas de sombra claras. La sensación nostálgica, cotidiana y tierna viene de la paleta y la observación; no de desenfoque de toda la imagen ni grano grueso. Expresiones naturales; evitar ojos gigantes, infantilización y proporciones exageradas sin base.

**Paleta:** amarillo cálido `#F5E6D0`, marfil `#F5F0E8` como base de vida; rosa `#F4D5D5`, celeste `#87AEC9`, lavanda `#D0C4D6`, ámbar `#C9A96E` para capas emocionales. Saturación media-baja en general; el acento solo en local.

| Situación | Tratamiento de luz-color |
|---|---|
| Cotidiano, escuela | Luz natural suave; amarillo cálido/marfil equilibrados con gris-azul; conservar claro el marco de ventana y la sombra de la persona |
| Enamoramiento, atardecer | Toques rosa o naranja suave; contorno cálido del sol poniente; un poco de azul frío en el fondo |
| Noche, soledad | Ambiente lavanda/azul pálido con puntos cálidos de ventana o farola que dan distancia |
| Recuerdo | Color algo más lavado y cálido; conservando legibles cara y línea |

**Material y activos:** la ropa con líneas de pliegue y planos de color expresa algodón, punto y uniforme; veta y reflejo de metal, simplificados a textura dibujada y línea de brillo. La imagen base puede ir sobre fondo marfil cálido. Uniforme, camisa, jersey y ropa de trayecto según la época confirmada; por "nostalgia" no borres el equipo que la trama necesita.

**Espacio y dinámica:** ventanas, pasillos, azoteas, calles y trenes dan el espacio cotidiano; viento en la cortina, hojas y gotas pueden sostener la emoción. Observación estable, acercamiento lento, giro natural y cambio de mirada habituales; la fuerte acción se suma según la trama; sin forzar todos los planos lentos.

**Anclas positivas:** `90年代日式动画，手绘赛璐璐平涂，精细流畅线条，柔和暖色，清晰主体，怀旧日常质感`. En video puede usarse `hand-drawn cel animation, soft warm tones, clean line art, nostalgic aesthetic`.

**Evitar:** fotografía realista, 3D plástico, neón por todas partes, línea de trazo gruesa interrumpida, degradados complejos en gran superficie, negro que se come la cara. No usar mal `no cel-shading` para anular este estilo.

## 2. Guion-ciber 2D · `2D_chinese_guofeng`

**Medio y estilo:** forma oriental y estética de nueva ola guofeng, con el render celuloid del anime japonés; pincelada delicada, línea limpia y plano de color claro conviven. El clásico se muestra en arquitectura, contorno de vestuario, color y postura; no en apilar nubes y dorados al azar.

**Paleta:** blanco luna `#E8EAF5`, verde-azulado `#4A9B8A`, añil `#2B4C7E` forman el nivel principal; bermellón `#C93752`, oro `#D4AF37`, carmín `#A94A5F`, ocre `#965E3E` como acento de tramo. Saturación media; la línea de tinta conserva detalle.

| Situación | Tratamiento de luz-color |
|---|---|
| Patio cotidiano, ternura | Base blanco luna, carmín en pequeña superficie, luz lateral suave o de ventana |
| Montaña, aire inmortal | Verde-azulado/blanco luna, poco contorno dorado; niebla ligera de lejos y claro de cerca |
| Salón, celebración | Bermellón y oro dominantes; fuentes de puerta-ventana y velas claras; sin resplandor dorado en toda la imagen |
| Noche de luna, enfrentamiento | Añil, tinta y blanco luna frío; el borde o la cara con cara legible |

**Material y activos:** la seda con plano brillante y pliegue fluido; el metal con línea de brillo corta y precisa; el jade con translucidez y plano suave; sin mezclar poro realista ni parámetros de motor 3D. Fondo blanco luna claro favorece el cabello oscuro y el bajo de la túnica.

**Espacio y dinámica:** biombo, cortina de gasa, ventana tallada, alero y corredor dan oclusión y capas; manga, cinturón, lluvia de flores y hojas de bambú suman fluidez. Cámara con acercamiento lento o desplazamiento leve; la acción cuida postura y contorno clave; la decoración no ahoga la conducta.

**Anclas positivas:** `国风二次元，新国潮美学，东方形制，赛璐璐平涂，细腻笔触，清晰线条，同色系层次阴影`.

**Evitar:** fotografía de persona real, 3D plástico pesado, contorno negro grueso, sombra negra sucia, elementos occidentales de fantasía o ciber sin base; la ropa no finge cambio de vestuario solo cambiando de color.

## 3. Diseño plano 2D · `2D_flat_design`

**Medio y estilo:** bloques de color puro, formas geométricas y contorno uniforme y claro; facciones y estructura simplificadas. Sin sombra real, degradado, textura ni volumen 3D; el "esquema de luz-sombra" aquí se traduce a combinación de bloques y zonas de luminosidad; sin iluminación realista.

**Paleta:** azul `#3B82F6`, naranja `#F59E0B`, blanco, gris como base; púrpura `#C084FC`, rosa `#FB7185`, amarillo claro `#FDE047`, menta `#5EEAD4` como foco. Puede ir más saturado; controla el número de colores y el área de los bloques grandes.

| Situación | Plan de bloques |
|---|---|
| Cotidiano, ternura | Naranja y marfil en gran superficie; azul de apoyo |
| Enamoramiento, ligero | Rosa y naranja o amarillo claro; poco adorno geométrico |
| Trabajo, racional | Azul, gris frío, blanco; rectángulos que dan orden |
| Noche, recuerdo | Azul profundo/púrpura con puntos amarillos; en recuerdo, bajar la saturación general |

**Material y activos:** metal, madera y tela se distinguen por contorno, color local y pocas líneas de señal; sin brillo en degradado, microtextura de fibra, poro ni refracción transparente. Las variantes conservan el lenguaje geométrico; la rotura con pocas líneas de grieta claras; el estado húmedo no añade volumen de luz.

**Composición:** distinguir por superposición, escala, partición de región de color y espacio en blanco; el círculo puede dar cercanía, el triángulo dirección, el rectángulo estabilidad. La relación viene de la disposición concreta; sin fijar un significado emocional a cada forma.

**Dinámica:** desplazamiento claro, cambio de contorno y acción clave simple; composición fija o panorámica más seguro. Evitar profundidad de campo realista, órbita a través y simulación de gravedad-material sin base.

**Anclas positivas:** `2D扁平设计，vector art，几何造型，纯色填充，清晰均匀线条，色块分区，留白，无阴影无渐变`.

**Evitar:** `3D rendering, photorealism, shadows, gradients, textures, realistic lighting`. Época y objetos los decide el proyecto; que la plantilla vieja traiga "guion antiguo" no reescribe un mundo moderno.

## 4. Romance urbano adulto animado · `2D_mature_urban_romance`

**Medio y estilo:** proporciones adultas, color celuloid, línea fina clara e iluminación dramática en clave baja. La cara refinada y las capas de tela sirven a la escena de relación urbana; la expresión se da con cambios pequeños de mirada, comisura y ceja; sin estilo chibi ni exageración cómica por defecto.

**Paleta:** azul claro `#B8D4E3`, gris-azul `#7A8B99`, tinta `#1A1A2E`, plata `#C0C7CE` como base fría; rosa leche `#F2D7D5`, ámbar `#C9A96E`, marfil como puntos cálidos emocionales. Saturación media-baja, contraste claro-oscuro fuerte; la sombra aún con capas.

| Situación | Tratamiento de luz-color |
|---|---|
| Enamoramiento, intimidad | Luz lateral suave/contorno cálida sobre fondo frío; atención a mirada y reacción facial |
| Trabajo, contención | Luz de ventana y materiales gris-azul/plata; dividir claro a persona y espacio de vidrio |
| Enfrentamiento, contenido | Luz lateral dura, sombra más profunda, tensión en línea de labios o mirada |
| Reconciliación, recuerdo | Añadir gradualmente ámbar y rosa; conservar continuidad del color original |

**Material y activos:** traje, camisa, abrigo y falda muestran pliegue de corte y diferencia de material; vidrio, mueble de madera y metal en2D; sin palabras de medio fotografía/PBR por "detalle extremo".

**Espacio y dinámica:** delante de la ventana del departamento, tabique de oficina, cafetería, calle de noche lluviosa; marco de puerta y reflejo dan distancia de relación. Acercamiento lento, reacción estática y mirada desalineada sirven al diálogo fino; el movimiento leve de faldón y cortina asiste la emoción.

**Anclas positivas:** `成熟都市言情动画，赛璐璐上色，清晰线条，电影式构图，戏剧化低调光影，冷底暖点，克制微表情`.

**Evitar:** fotografía realista, textura plástica3D, fluorescente descontrolado, cara demasiado infantilizada, fondo antiguo falso. Computadora y móvil modernos existen según la guion; sin heredar las prohibiciones contradictorias de la plantilla vieja con escena moderna.

## 5. Render de animación3D · `3D_anime_render`

**Medio y estilo:** 3D estilizado con volumen espacial real, conservando contorno claro tipo celuloid y material de alto detalle pero diseñado. Calidez de vida urbana y forma de dibujo estereoscópico conviven; la proporción del personaje, según el diseño confirmado; sin pedir a la vez "proporción estilizada" y "prohibición absoluta de proporción caricatural".

**Paleta:** naranja cálido `#F5A673`, celeste `#87AEC9`, rosa `#F4D5D5`, menta `#9DC2A5`, ámbar y marfil. Más luminoso que fluorescente; transiciones suaves; contorno aún claro.

| Situación | Tratamiento de luz-color |
|---|---|
| Amanecer, cotidiano | Luz natural suave; amarillo cálido/marfil con luz de cielo fría |
| Cafetería, hogar | Luz lateral cálida; tela y madera conservan volumen |
| Trabajo, escuela | Luz cenital neutra y relleno ambiental; evitar demasiado cálido en todo |
| Atardecer, noche | Contorno ámbar, rosa-naranja en local; noche, lámpara cálida contra espacio azul |

**Material y activos:** ropa con pliegue creíble, metal con brillo estilizado, comida con superficie tibia; piel sin poro fotográfico ni brillo de cera. La precisión del modelo se concentra en cara, manos, borde de ropa y contorno de utilería.

**Espacio y dinámica:** puertas, ventanas, pasillos y escaleras dan profundidad; nubes, faros y cortina con leve movimiento. Acción natural y fluida, centro de gravedad razonable, cámara con recorrido espacial; sin aplicar el ritmo de parada de la arcilla.

**Anclas positivas:** `3D动画渲染，赛璐珞质感，清晰轮廓，高细节风格化材质，柔和暖调电影打光，立体空间`.

**Evitar:** foto realista, plástico barato, low-poly, sombra negra muerta, planitud total; no cubrir la descripción de identidad con términos de material.

## 6. Guion 3D · `3D_chinese_traditional`

**Medio y estilo:** modelado3D de alta precisión, material PBR creíble, sombra de contacto y profundidad espacial; la forma tradicional oriental es el esqueleto. El aire clásico viene de estructura, oficio e iluminación; no de añadir profundidad de campo a una ilustración2D.

**Paleta:** blanco luna `#E0E8F0`, verde-azulado `#4A8C7E`, bermellón `#B22222`, añil `#3B4B7C`, oro `#D4AF37`, tinta. Saturación media; el rojo-oro puede ser fastuoso sin opacar personaje y estructura de escena.

| Situación | Tratamiento de luz-color |
|---|---|
| Palacio, celebración | Rojo-oro con blanco luna; luz de puerta-ventana y fuego por capas; brillo de metal sin sobreexposición |
| Montaña, calma | Verde-azulado/blanco luna, luz volumétrica fina; material de cerca y aire de lejos |
| Interior, ternura | Luz cálida local carmín/oro; madera, seda y jade con reflejos distintos |
| Noche de luna, amenaza | Base fría añil/tinta; poco punto cálido o contorno claro |

**Material y activos:** seda con brillo textil y caída; madera con veta y pátina razonable; metal con reflexión y rugosidad distintas; jade tibio traslúcido; cerámica con esmalte. Materiales distintos; sin unificar a plástico. Fondo del ajuste del personaje puede ir gris claro; evitar que el contorno de la blanca desaparezca.

**Espacio y dinámica:** alero, dougong, tejas y celosía con construcción correcta; biombo y cortina participan de traslucidez y oclusión. Manga, cinturón y planta con viento de fuente clara; empuje/alejamiento estable o orbital ligero muestran el espacio; la acción de trama no queda limitada a "todo lento".

**Anclas positivas:** `国风3D，高精度建模，PBR物理材质，中国传统色，东方建筑与服饰形制，体积光，接触阴影，空间纵深`.

**Evitar:** low-poly, textura burda, reflejo plástico uniforme, ilustración plana, ciber u occidental de fantasía sin base; la foto de persona real no es el medio por defecto de esta rama.

## 7. Arcilla stop-motion · `3D_clay_stopmotion`

**Medio y estilo:** personajes de arcilla moldeada a mano, maquetas en miniatura y sensación de rodaje stop-motion. Contornos redondeados, huellas de dedo pequeñas, marcas de herramienta e imperfección del material son estilo; no defectos a pulir del todo.

**Paleta:** crema `#F5E6D0`, rojo arcilla `#C96E5A`, celeste `#87AEC9`, lavanda `#D0C4D6`, ámbar, menta, marfil. Cálida y suave; colores con textura de pintura artesanal.

| Situación | Tratamiento de luz-color |
|---|---|
| Cotidiano, interior | Luz lateral teatral suave; crema y terracota; sombra ligera pero visible |
| Naturaleza, fantasía | Plantas en miniatura y luz cálida puntual; acento local, no resplandor en todo |
| Noche, recuerdo | Ambiente azul claro y lámpara cálida pequeña; en recuerdo bajar saturación sin borrar textura de arcilla |

**Material y activos:** el pelo se moldea en mechones de arcilla con marcas; sin foto de pelo individual. Cara y tela pueden conservar huellas de molde; retazos reales de tela, madera y metal pueden servir de miniatura si la escala y el mundo artesanal coinciden. Fondo base crema cálido.

**Espacio y dinámica:** mesa, maceta, libro y pared de ladrillo a escala de maqueta; profundidad de campo corta refuerza la miniatura, pero ojos, contorno y utilería clave del protagonista deben ir claros. La acción, con el leve tirón del stop-motion y la sensación de ajuste manual; sin volverse todo3D digital sedoso.

**Anclas positivas:** `定格黏土动画，手工塑形，清晰黏土肌理，细小指压痕，微布景，柔和暖光，主体清晰的浅景深`.

**Evitar:** juguete de plástico liso, superficie digital demasiado perfecta, vector plano, trazo celuloid, neón fuerte, desenfoque en toda la imagen; el barrido rápido y la rotación continua sin base narrativa rompen el aire artesanal.

## 8. Guion-ciber3D · `3D_guofeng_cyber`

**Medio y límites:**3D de alta precisión y material PBR; la forma china es el sujeto; la estructura funcional y el efecto de luz tecnológica tienen uso concreto. El conocimiento antiguo trae contextos tradicionales y ciber explícitos: sin pista tecnológica, no instales ciberprotesis al personaje ni cuelgue neón del edificio por tu cuenta.

**Paleta:** blanco luna, verde-azulado, añil como base tradicional; bermellón/oro como capa ceremonial; azul-verde o rosa-púrpura luminoso como acento controlado. Primero el color principal del objeto tradicional; después el color y brillo de la pieza técnica; evitar que la imagen solo quede en brillo azul-púrpura.

| Situación | Cómo se combinan estructura tradicional y capa tecnológica |
|---|---|
| Salón, ritual | Vigas y columnas bermellón con metálico/holográfico local; la estructura aún reconocible |
| Jardín, morada | Celosía, biombo, madera/jade soportan sensores o proyecciones pequeñas |
| Urbano, negocio, transporte | Muro cortina neochino, estructura metálica con aire de mortaja, andén y señalética con geometría china |
| Mercado nocturno de lluvia, suspenso | Contorno de calle y cartel chino; tira de luz controlada sobre mojado; la sombra conserva material real |

**Material y activos:** seda puede tejer circuitos finos; jade con titanio, bronce con articulación mecánica, corona tradicional con pieza funcional pequeña. Cada diseño explica soporte, conexión y uso; sin pegar símbulos luminosos sin relación. Entre ángulos, conserva conexiones, posición de emisión y capas de ropa.

**Plantilla de reconocimiento de personaje:** `[年龄/身份]，[两三个互相区分的面部与发际线特征]，[角色气质]，[体态与服装形制]，高精度三维，表情中性，面部清晰`. El archivo base antiguo solo daba la semilla de primer plano facial; este flujo completa además la cara y el material de cuerpo entero frontal-lateral-espalda; sin tomar el primer plano por activo completo.

**Caso especial de escena:** base y derivado usan la configuración de cuatro direcciones con el mismo centro en2×2: arriba-izq-delante, arriba-der-derecha, abajo-izq-atrás, abajo-der-izquierda. Las cuatro comparten altura de punto de vista, posición mundial de edificios y dispositivos, horario-clima y fuente; la variante hereda el layout; método y plantilla en [Configuración de cuatro direcciones de escenario](assetDesign.md#configuración-de-cuatro-direcciones-de-escenario-guion-ciber). El storyboard sale en imagen única; sin heredar el layout de cuatro casillas a la pieza.

**Espacio y dinámica:** alero, ventana en espina, forma de montaña-agua y proyección funcional conviven; primero la operación, después la respuesta del equipo. Manga y pieza mecánica con peso propio; cámara estable y cambio tecnológico al servicio de la acción; sin sacudida aleatoria, parpadeo de fallo ni chisporroteo.

**Anclas positivas:** `国风赛博3D，高精度建模，PBR材质，中式形制为核心，传统材质与机能结构结合，可控自发光，传统基底色与科技点缀统一`. En contexto puramente tradicional, quita ciber y luminiscencia.

**Evitar:** ciudad ciber genérica sin estructura china, pantalla llena de neón, sobreexposición que tapa material, accesorios flotantes, efectos de energía sin causal. El `prefix.md` antiguo solo decía "no necesita prefijo"; la convención ejecutable aquí viene de las reglas de arte y dirección del mismo directorio; no se inventa un prefijo viejo.

## 9. Persona real de época china · `realpeople_ancient_chinese`

**Medio y estilo:** fotografía de cine del mundo clásico chino. Textura natural de piel, pelo real y gravedad de tela; vestuario y arquitectura según la época o el ajuste ficticio confirmado; descritos con material y fuente filmables; evitar términos de motor3D.

**Paleta e iluminación:** blanco luna, añil, tinta, gris plata dan la base clásica; ámbar/oro/carmín calientan poco. El prefijo antiguo y los documentos de dirección dan rangos de temperatura no del todo iguales; sin fijar un valor que tape todas las escenas; manda la fuente y el efecto de luz de cielo, luna, ventana y vela.

| Situación | Tratamiento de luz-color |
|---|---|
| Patio, día | Luz difusa natural; persona y madera-piedra con capas claras |
| Habitación privada, ternura | Luz lateral cálida de vela/ventana; seda y piel sin brillo excesivo |
| Noche de luna, soledad | Ambiente añil con borde plata-blanco; luz cálida local; la sombra aún con contorno |
| Ritual, enfrentamiento | División de luz-sombra de biombo o celosía; contraste fuerte y mirada clara |

**Material y activos:** seda, lino y algodón con caída y trama distintos; metal, jade y cerámica con reflejos distintos; tras el maquillaje se conserva la textura de piel; sin cara de silicona por retoque. Antigüedad y huellas las decide la historia del personaje y el objeto; sin envejecer todo por igual.

**Espacio y dinámica:** cortina, vano, corredor y planta del patio dan marco y profundidad. Manga, pelo y gota con fuente física; la acción de diálogo, contenida; la de lucha, velocidad según la trama; el plano ayuda a ver acción y relación.

**Anclas positivas:** `古风真人电影摄影，自然皮肤细节，真实织物与材质，光源方向明确，东方古典空间，清晰主体，电影构图`.

**Evitar:** piel plástica, sobre-retoque, personaje de videojuego3D,2D, objetos modernos fuera de la configuración, sobreexposición y filtro fuerte descontrolados. La foto de ajuste del activo puede ir centrada y con luz suave de estudio; no hereda la "prohibición de centrado o estudio" de la plantilla de storyboard.

## 10. Cine urbano realista · `realpeople_modern_city`

**Medio y personaje:** cine urbano chino contemporáneo, contenido y observador. Lo amateur, la postura natural asimétrica, la microexpresión y el centro de gravedad importan más que la pose de modelo perfecto. Conservar poro, arruga fina, lunar, mechón y huella de uso de ropa; son pistas de identificación; no borrarlos todo por "alta definición".

**La fuente primero:** el color viene de luz solar real y lámparas reales. Gris niebla, blanco urbano, azul marino son bases habituales; la luz de mañana, la del poniente, la de escritorio y la de calle pueden ser cálidas; la de cielo, fluorescente y pantalla, frías. Primero di de dónde viene la luz principal; después reflejo y relleno; sin filtro cian-naranja o té en toda la imagen.

| Situación | Receta ejecutable de fuente |
|---|---|
| Oficina de día, vida relajada | Luz de ventana amplia suavizada por cortina; pantalla o luz interior solo como relleno local |
| Hogar tierno, vida de barrio | Dominio cálido de lámpara de pie/teléfono/calle; el frío de la tienda puede contrastar en local |
| Noche lluviosa a solas | Ambiente de cielo frío; farola cálida con reflejo en mojado; marcas de lluvia en vidrio dispersas |
| Suspenso, noche frágil | Luz dura lateral única o lámpara pequeña; la sombra conserva forma y detalle leves |
| Atardecer a noche | El poniente se va; cielo azul-púrpura y primera lámpara cálida conviven; encender/apagar con lógica de tiempo |

**Gramática fotográfica:** 24–28 mm enfatiza el abrazo espacial; 35 mm, persona y entorno; 50 mm, mirada objetiva; 85 mm comprime fondo y enfoca emoción; tele para distancia observada; son sugerencias de ángulo; no parámetros que el modelo necesariamente tenga. Se permite leve respiración en mano, seguimiento de estabilizador, observación fija y cambio de foco.

**Diferencia de activos:** la persona es el registro facial y de cuerpo entero frontal-lateral-espalda de la misma sesión de estudio; postura natural y coherente. El escenario es fotografía de espacio sin persona; conserva desgaste de suelo, huella en el vidrio, medio vaso o silla torcida como pistas de vida. La utilería es bodegón único; con mesa/papel gris real y sombra natural de dirección clara; sin display de modelado de cuatro casillas por defecto.

**Material y ambiente:** el arruga del algodón, el desteñido del denim, la arruga de cuero, la micro-rayadura del metal, la marca de agua del concreto y el reflejo del vidrio muestran el uso real. El reconocimiento del lugar, por arquitectura, calle, verde, forma de objeto y letreros chinos si hace falta; sin exigir marca o texto largo de la nada a cada utilería. La trama que pide compras nuevas admite estado nuevo.

**Dinámica y grano:** del peso adelante a levantarse, de la taza a la mesa y soltar el dedo, escribe la causalidad; el viento de la cortina y el barrido del faro tienen fuente. Se puede conservar fino grano cinematográfico y desenfoque natural de movimiento; el sujeto aún legible; sin eliminarlo con plantilla genérica de "sin ruido/grano".

**Anclas positivas:** `真人都市电影摄影，当代中国都市，自然光与实景灯光，真实皮肤纹理，衣物使用褶皱，生活痕迹，克制微表情`. Según el plano, añadir `handheld camera breathing`, `film grain texture` o `smooth camera movement`; sin apilar todo.

**Evitar:** CG/PBR/motor de juego, máscara plástica, retoque sin poro, sala de muestra nueva sin base, pose de pasarela, neón por todas partes y filtro barato. No fusionar esta rama con el romance tierno refinado de abajo.

## 11. Romance tierno urbano realista · `realpeople_urban_modern`

**Medio y estilo:** fotografía real de persona; vida cálida, expresión de relación directa, estilo moderno más refinado y contraste claro-oscuro fuerte. Conserva detalle de piel y material; busca "real pero bonito"; separado de la rama anterior, observacional, ocasional y de vida áspera.

**Paleta:** marfil `#F5F0E8`, gris premium `#8A8A8A`, azul frío `#5E7485` como base urbana; rosa crema `#F4D7D5`, ámbar `#C9A96E` para focos íntimos; plata `#C0C7CE` y gris marfil para material moderno. Saturación media-baja, contraste fuerte, base fría con puntos cálidos; no toda la pieza de bajo contraste y delicado.

| Situación | Tratamiento de luz-color |
|---|---|
| Primer encuentro, cotidiano | Base marfil/gris; luz cálida local; sujeto y fondo con distinción claro-oscuro |
| Trabajo, conflicto | Gris/azul frío; luz ambiental fría y sombra más profunda; conservar detalle de cara |
| Enamoramiento, cita | Luz lateral cálida en el foco de relación; toques rosa crema/ámbar |
| Reconciliación, paseo nocturno | Primero frío después cálido; luz de ventana o calle cálida con fondo frío |

**Material y activos:** corte de traje, tejido de camisa, reflejo de vidrio, equipo de metal y mueble de madera, todos claros y creíbles. Mechones nítidos pero sin peluca; tono y proporción los decide el personaje concreto. Los accesorios refuerzan el reconocimiento; sin añadir o quitarlos al azar por plano.

**Espacio y dinámica:** departamento, oficina, cafetería, metro, elevador y pasillo muestran trayecto y pausa; marco de puerta, vidrio y vano dan distancia. Acercamiento tierno, seguimiento y planos de reacción refuerzan la relación; acción y dirección de mirada concretas.

**Anclas positivas:** `现代都市真人写实摄影，强对比度，清晰皮肤与面料细节，现代剪裁，真实材质，冷底暖点，温暖的关系表达`.

**Evitar:** medio animado/CG, sobre-retoque, bajo contraste con foco suave que lo cubra todo, neón fuerte, ropa y arquitectura antiguas sin base. Se permiten letreros de ciudad que la trama necesite; sin copiar la frase contradictoria del texto viejo que a la vez daba plan de noche neón y prohibía todo color moderno.

## Aplicar el estilo a activos y storyboard

1. De las ramas anteriores elige el medio y las reglas visuales principales; el estilo mixto debe explicitar cuál es el principal y qué dimensiones mezcla, como propuesta pendiente de confirmación; sin mezclar en secreto.
2. En el lienzo de activos registra la paleta concreta, los límites de estilo del personaje, la fuente de luz del escenario y la expresión de material; escribe "qué reglas se adoptan y cuáles se ajustan por el ajuste de esta obra"; sin solo el nombre del estilo.
3. Cada prompt de activo toma solo las reglas de esa categoría. La foto de personaje no se llena de palabras de espacio urbano; el escenario no mezcla persona; la utilería, manos de actor.
4. El storyboard hereda cara, ropa, espacio y base de luz-color del activo confirmado; solo ajusta encuadre, cámara, acción y expresión por plano. Los cambios de color emocional que necesite el director deben explicar escena detonante y continuidad.
5. Revisa si positivo y negativo chocan, si el material cruza de medio y si el detalle cubre las pistas de identificación; tras releer la imagen de verdad, juzga si el estilo se sostiene; haberlo escrito en el prompt no significa que el resultado lo haya logrado.
