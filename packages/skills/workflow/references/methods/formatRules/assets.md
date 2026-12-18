# Estructura de los prompts de imágenes de recursos

Plantillas y huecos para los prompts de fichas de personaje, vistas de escenario y fichas de utilería. Solo se ocupan de la plantilla y los huecos; no de qué cosas deben convertirse en recurso.

## 1. Convenciones generales

| Elemento | Regla |
|---|---|
| Primer hueco | Al principio de la frase va fijo `{texto de estilo visual}` (el texto completo de `## 画风` del `AGENTS.md`), y después el tipo de recurso y el sujeto; si un archivo lleva varias imágenes, cada una empieza por el texto completo del estilo visual; no se escribe «ídem» |
| Marcadores | `{…}` es obligatorio; las líneas marcadas como «rellenar solo si hay referencia real» se borran enteras si no hay referencia |
| Referencias | `{{ref N}}`; solo se escriben referencias que existan de verdad |
| Parámetros de generación | Modelo, relación y resolución se configuran en la plataforma; el modo de referencia se elige según la capacidad real |
| Texto y anotaciones | Aparte del texto o dibujo real que la trama pida conservar, no se escriben letras de explicación, marcas de agua ni cotas de medida |
| Números en la imagen | Teléfonos, matrículas, números de puerta, de edificio y de pedido se escriben según la trama, con la misma escritura que en la tabla de recursos y en el guion |
| Personajes de un solo episodio | Solo se saca imagen de los personajes de un episodio que salen en más de dos piezas; el nombre lleva el número de episodio (como «cliente-Episodio 1») y no entra a la biblioteca de recursos |
| Extensión | Un recurso, un objetivo, unos 150–300 caracteres chinos |

## 2. Maquetación (predeterminada al crear)

| Recurso | Maquetación |
|---|---|
| Personaje | Una lámina de referencia horizontal: primer plano de cabeza, cuerpo completo de frente, cuerpo completo de perfil derecho 90°, cuerpo completo de espaldas |
| Escenario | Una vista principal del espacio: primer, medio y fondo, en ámbar amplio de 3/4 |
| Utilería | Una lámina de referencia 2×2: arriba izquierda frontal, arriba derecha perfil 90° derecho, abajo izquierda espaldas, abajo derecha detalle en primer plano |

Las maquetaciones ya confirmadas por el usuario y las imágenes antiguas que sirvan tienen prioridad. Las múltiples vistas son siempre el mismo sujeto; la estructura, los materiales, las relaciones de tamaño y el estado son coherentes entre vistas.

## 3. Lámina de referencia de personaje

```text
{画风文字}角色参考板，同一角色为{名称、身份或物种、年龄或生长阶段}。
外观锚点：{轮廓、体型、头部特征、皮肤或毛发、配色、服装及必要识别物}。
同一画面横向排列：头部特写、正面完整全身、右侧90°完整全身、背面完整全身。
各视角身份与状态一致，全身尺度一致，完整保留{适用身体结构}，不裁切、不重叠。
{自然静态姿态}，中性表情，双手空着，{符合画风的简洁背景与均匀柔和的光照或平涂方式}，没有边缘光。
{有真实参考才填写：使用 {{ref N}} 的某身份与状态，仅改变哪些已确认内容，保留哪些部分。}
保留已确认服装、徽记等必要文字或图案；无剧情场景、额外角色、手持道具、动作过程、无关说明字、水印或尺寸标注。
```

| # | Hueco | Contenido |
|---|---|---|
| 1 | Estilo visual + identidad | Texto de estilo visual; nombre, identidad o especie, edad o fase de crecimiento |
| 2 | Anclas de apariencia | Contorno, complexión, rasgos de cabeza, piel o pelaje, paleta, ropa y señales de identificación necesarias |
| 3 | Maquetación | Cuatro vistas en fila horizontal |
| 4 | Coherencia | Identidad y estado coherentes, escala de cuerpo completo coherente, estructura corporal conservada entera, sin recortes ni solapes |
| 5 | Poses y fondo | Pose estática natural, expresión neutra, manos vacías, fondo e iluminación, sin luz de borde |
| 6 | Referencia (condicional) | Origen de `{{ref N}}`, qué se cambia, qué se conserva |
| 7 | Conservar y excluir | Conservar ropa y emblemas; excluir escena de trama, personajes extras, utilería en mano, letras de explicación, marcas de agua |

Restricciones de maquetación: el primer plano conserva la cabeza entera hasta cerca de las clavículas; las tres vistas de cuerpo completo conservan la coronilla, el cuerpo, las extremidades y los pies; sin cortar cabeza, truncar cuerpo ni cortar pies; las vistas no se ocultan entre sí. Si hacen falta dos primeros planos (sin expresión + sonrisa), sácalos en una imagen aparte e indica «mismos dientes y mandíbula».

## 4. Vista principal de escenario

```text
{画风文字}场景主视图：{场景名、室内外、地理或建筑类型、时段与天气}。
前景{进入空间的元素}；中景{主要活动区与固定物件}；后景{边界及远处结构}。
空间关系：{出入口、通道、稳定地标及必要的相对位置}，保留{剧情所需活动空间}。
材质与视觉：{材质、配色、真实表面痕迹，及符合画风的光照或平涂方式}，一个主光源、一个投影方向。
单画面主视图，宽的 3/4 视角，{观察高度和方向}，结构清楚；无人物、人影、故事动物、剧情动作或标注。
{有真实参考才填写：使用 {{ref N}} 保持哪些布局和材质，仅改变哪个时段、状态或视角。}
```

| # | Hueco | Contenido |
|---|---|---|
| 1 | Estilo visual + escenario | Texto de estilo visual; nombre del escenario, interior/exterior, tipo geológico o arquitectónico, momento y clima |
| 2 | Primer, medio y fondo | Elementos de entrada al espacio en el primer plano; zona de actividad y objetos fijos en el medio; límites y estructuras lejanas en el fondo |
| 3 | Relaciones espaciales | Entradas y salidas, pasillos, puntos de referencia estables, posiciones relativas, espacio de actividad |
| 4 | Materiales y visual | Materiales, paleta, marcas reales de superficie e iluminación o forma de pintura plana según el estilo visual; una sola lógica de luz |
| 5 | Vista | Ángulo de 3/4, altura y dirección de observación; sin personas, sombras, animales de trama, acciones ni anotaciones |
| 6 | Referencia (condicional) | Distribución y materiales conservados de `{{ref N}}`; momento, estado o vista que se cambia |

Una imagen, un lugar; si el lugar es demasiado amplio, indica «en esta imagen solo aparece esta parte». Si hace falta una lámina de recorrido, sigue la distribución ya confirmada por el usuario.

## 5. Recurso de utilería

```text
{画风文字}道具资产，唯一物件为{名称、形制、用途、材质、配色、尺寸关系与状态}。
关键结构：{功能部件、装饰、影响剧情识别的细节}。
展示方式：{默认2×2：左上正面、右上右侧90°、左下背面、右下局部细节；用户另有已确认版式时替换本项}。
各视角同一结构和状态，完整展示、不裁切，{中性背景与柔和均匀的光照，或符合画风的平涂}。
{有真实参考才填写：使用 {{ref N}} 保持哪些结构，仅改变哪个已确认状态。}
无人物、手部、额外物件和剧情背景；{需要保留的实际文字：精确文案 + 字体字重颜色，或写明"表面空白、无品牌"}，无无关标注或水印。
```

| # | Hueco | Contenido |
|---|---|---|
| 1 | Estilo visual + objeto | Texto de estilo visual; nombre, forma, uso, material, paleta, relaciones de tamaño, estado |
| 2 | Estructura clave | Piezas funcionales, decoración, detalles que afectan al reconocimiento en la trama |
| 3 | Forma de exhibición | 2×2 por defecto; se sustituye cuando el usuario confirma otra maquetación |
| 4 | Coherencia | Misma estructura y estado, completo, sin recortes, fondo e iluminación |
| 5 | Referencia (condicional) | Estructuras conservadas de `{{ref N}}`; estado que se cambia |
| 6 | Excluir y texto | Sin personas, manos, objetos extras ni fondo de trama; el texto lleva el contenido exacto o se indica vacío |

El primer plano de detalle solo amplía estructuras que existan de verdad; la utilería se coloca sola, sin personas, brazos ni poses de agarre.

## 6. Variantes y retoque

**Las variantes** reutilizan la plantilla del recurso correspondiente: la imagen real del estado más reciente sirve como `{{ref N}}`; lo que no cambia va en lo conservado, y las heridas y daños que siguen vigentes también; lo que cambia (zona, ropa, objeto o estado) va en lo modificado. Si falta la imagen base, indica «referencia pendiente»; no finjas que es imagen a imagen.

**El retoque** (cambiar una sola cosa) usa cuatro líneas:

```text
目标：{一句话}。
只改：{这一处，描述精确}。
严格保持：脸与身份、头发、痣与饰品位置、姿态、构图、服装道具、背景、光向、调色、颗粒。
只改{再写一遍这一处}，其余完全相同。
```

Si hay que cambiar más de dos cosas, o se toca la composición, la identidad o el tamaño de plano, vuelve a la plantilla correspondiente y reconstruye la lámina entera.

## 7. No entra al cuerpo

| Contenido | Tratamiento |
|---|---|
| Modelo, relación, resolución | Configuración de la plataforma |
| Actuación, movimiento de cámara, diálogo | Van al prompt de vídeo; no entran a la imagen de recursos |
| Razonamiento del diseño, procedencia | Se quedan en la tabla de recursos |

## 8. Soberanía de referencias (aplica a todas las plantillas)

Los `{{ref N}}` de estas plantillas son las referencias reales conectadas/asignadas por el usuario, en su orden real: la política canónica (jerarquía, responsabilidades, alcance y materialización) vive en `../assetDesign.md` §«Soberanía de referencias del usuario». En concreto: una referencia de estilo visual no redefine la identidad de una referencia de personaje; si el usuario asignó una referencia de identidad distinta de la plantilla, su identidad manda y la plantilla se adapta a ella; nunca se escribe un `{{ref N}}` que no exista ni se afirma un uso que el proveedor no recibió.

## 9. Separación personaje/fondo: matte local (ORMBG)

Los generadores hornean un fondo en cada imagen: pedir «fondo transparente» en el prompt no garantiza canal alfa. Cuando el activo se va a componer sobre otro fondo (poses de personaje para OpenToonz o Remotion, utilería recortada, overlays), la separación se hace con el modelo local de matte, no con recortes ni plumas improvisados:

- **Modelo:** ORMBG ya instalado en el equipo (`data/model/ormbg.onnx`, id de catálogo `ormbg`); corre en local por la inferencia de modelos locales (`POST /api/localModels/run`, `modelId: "ormbg"`) — sin coste de proveedor y sin generación nueva.
- **Uso humano:** herramienta «去除背景» (quitar fondo) del Image Node sobre la imagen; el resultado es un activo derivado nuevo con alfa y el original no se toca.
- **Uso del agente:** la nodeTool `removeBackground` del Image Node corre el mismo modelo y deja el PNG con alfa como salida del nodo (derivado `<nombre>_matte_<ts>.png`, original intacto). Vía host/plugins también existe la inferencia directa (`runLocalModel`). Si en la sesión actual no hay herramienta invocable, pide al usuario aplicar la herramienta del Image Node o deja el activo marcado «pendiente de matte» — nunca importes el personaje con el fondo quemado dentro ni lo recortes a mano.
- **Adopción:** el PNG con alfa pasa a ser la pose/recurso que consume el nodo destino; revisa los bordes (halos blancos/negros) en la vista previa antes de darlo por bueno — la limpieza de bordes del Image Node existe para ese acabado.
