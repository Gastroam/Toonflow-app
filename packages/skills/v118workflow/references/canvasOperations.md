# Ejecución en lienzo

Todas las operaciones se guían por las herramientas y los schemas de nodo expuestos realmente en esta ronda. A continuación, usos verificados del anfitrión actual; si falta una herramienta, explica qué falta; no tomes el XML antiguo, la base de datos vieja o un JSON de lienzo escrito a mano como vía de ejecución sustituta.

## Lectura y localización

1. `getCanvas({ include: ["canvases"] })` enumera lienzos; con la paginación, empareja el ID real del índice del proyecto. El ID se relaciona con la ruta del archivo; no adivines el ID por el título; verifica la ruta relativa real con la capacidad de leer archivos/listar directorios.
2. Solo el lienzo activo/ligado a esta ronda se puede operar. Para otro lienzo, primero `switchCanvas({ canvasId })`, espera el guardado y usa el nuevo ID devuelto; el `canvasId` de las cinco herramientas de lectura es el objetivo de validación; no sirve para leer directamente un lienzo no activo.
3. Busca nodos existentes con `findCanvasNodes`; con ID conocido, directamente `getCanvasNodes({ nodeIds, fields: ["label", "data", "outputs", "ports"] })`. Los detalles de nodo, máximo 20 por llamada; evita tirar del lienzo entero.
4. `hasMore/nextCursor` significa continuar la misma consulta. El `truncated` de los valores de nodo se lee por segmentos con el `path/nextOffset` devuelto; no tomes un guion o prompt truncado por el texto completo. En textos largos se puede continuar con `path: ["outputs", "text", "value"]` y el offset devuelto; manda la salida real del nodo.

Tras creación/cambio exitoso de la herramienta, las llamadas siguientes de la ronda se redirigen al lienzo devuelto. Si el usuario cambia el proyecto, mueve archivos o recarga y el contexto caduca, deja de usar IDs viejos y pide reenviar el mensaje en el lienzo objetivo. Que el cambio muestre normalmente no significa cancelación de generación; sigue consultando el estado real.

## Creación y archivo de lienzos

`addCanvas({ name: "guion" })` crea un lienzo en blanco y cambia a él; la implementación actual lo escribe en la **raíz del espacio de trabajo**. El nombre no lleva `.json` ni separadores de ruta; no hay parámetro `path/directory`. `renameCanvas` solo cambia el nombre; no puede moverlo a un subdirectorio; y tras renombrar, el ID cambia.

Las herramientas integradas actuales del espacio de trabajo tienen capacidades de leer, listar directorios y escribir texto; no ofrecen herramienta de movimiento de directorio coordinada por el anfitrión del lienzo. El `workspaceFiles.rename` crudo de MCP tampoco es un movimiento del árbol de archivos: el lienzo cortado puede seguir en memoria; cambiar el nombre del archivo directamente no sincroniza su ID/instancia guardada. **Prohibido eludir el anfitrión del lienzo con movimientos de archivo crudos, shell o escritura directa de JSON.**

Flujo fiable:

1. Tras verificar duplicados, crea los lienzos vacíos que pida esta fase; registra el archivo de la raíz devuelto por la herramienta y su ID.
2. Muestra la lista concreta de archivo, por ejemplo `guion.json → Lienzos/guion.json`, `activos.json → Lienzos/activos.json`, `ep001.json → Lienzos/episodios/ep001.json`.
3. Si esta ronda tiene una capacidad de archivo pública y explícitamente coordinada con la instancia/estado de guardado del lienzo, opérala según su schema y verifica; si la herramienta integrada actual no la tiene, pide al usuario crear el directorio desde el desplegable de lienzos de arriba a la izquierda, elegir "Mover a…" en "Más" o el menú contextual del lienzo, y después abrir el lienzo objetivo de esta fase y responder completado. La operación del árbol de archivos espera el guardado y sincroniza la ruta del lienzo.
4. Vuelve a listar el directorio, consulta la lista de lienzos, registra la ruta y el ID reales tras el movimiento y después escribe nodos. Sin verificar la colocación, mantén la inicialización incompleta; sin crear contenido oficial temporal ni volver en secreto al layout de raíz.

Los lienzos ya correctamente colocados se reutilizan; sin crear otro juego para este flujo. Si el usuario designa otro directorio, registra la estructura real; no tomes `references/` de la documentación de la skill por carpeta de proyecto.

## Añadir y rellenar nodos

Solo cuando hagan falta nodos nuevos, llama `getCanvas({ include: ["nodeTypes"] })` y toma los tipos reales de `availableNodeTypes`; crea con `addNode({ type, position: { x, y }, label })` y guarda el `node.id` devuelto.

Primero `getNodeTools({ nodeIds: [nodeId] })` para leer la definición completa de funciones y después `nodeTools({ nodeId, name, args })`. Conserva el prefijo `node:` devuelto; los parámetros según el schema de esa función. Capacidades habituales actuales; no asumas que los nodos de terceros también las tienen:

| Propósito | Función a usar tras descubrirla |
| --- | --- |
| Guion, plan, registro de fase | Nodo de texto `node:setText`; verifica por la salida de texto; sin solo cambiar la etiqueta |
| Referencia de imagen del mismo espacio de trabajo | Nodo de material de imagen `node:setImage`, con el `path` real del espacio de trabajo y el `mimeType` coincidente |
| Prompt de imagen/video | `node:setPrompt` del nodo de generación correspondiente |
| Configuración y capacidades del modelo | `node:getConfig`, `node:setConfig`; tras el cambio, vuelve a cotejar la configuración |
| Lanzar y rastrear generación | Imagen `node:generateImage`, video `node:generateVideo`, estado `node:getGenerationStatus`; solo si ese nodo los ofrece de verdad |

La función nativa de texto recibe `{ text: "cuerpo completo" }`; la de prompt, `{ prompt: "prompt dedicado" }`. El acuse de `node:setText` no trae la ruta del archivo; para ubicar el cuerpo, lee el `data.textPath` real. Consulta las capacidades del modelo con `node:getConfig` de un nodo de generación existente; al generar, coteja aún la configuración real del nodo destino. En la configuración, `providerId/modelId` se fijan en pareja; `mode`, duración y resolución usan los valores que admite el acuse en tiempo real; sin componer nombres de modo por tu cuenta.

Tras confirmar el resultado de escritura, `fitCanvas({ nodeIds })` según necesites. Los flujos locales solo colocan este lote de nodos; sin ordenar automáticamente el lienzo entero del usuario; `arrangeCanvas` es orden de lienzo completo; no acepta alcance parcial de nodos.

## Reutilización de activos entre lienzos

El lienzo maestro de activos es la única fuente de los ajustes oficiales y las versiones adoptadas. Dentro de cada episodio solo se crean referencias de material para conectar:

1. Cambia al lienzo de activos y lee las salidas `outputs` reales del nodo de activo confirmado; obtén la ruta del espacio de trabajo de la imagen adoptada (normalmente en `outputs.image.value.url`) y el MIME. Registra ruta/ID del lienzo de origen, ID del nodo de activo, versión y episodios de uso; la numeración de activos del flujo de trabajo es solo índice de texto; no hace de ID de nodo real.
2. Vuelve al episodio objetivo y busca referencias existentes con la misma origen/versión. Si hace falta crear, añade un nodo de material de imagen y llama según el schema real `node:setImage({ path, mimeType })`; referencia el mismo archivo; sin regenerar ni copiar los ajustes oficiales.
3. Relee la salida de imagen del nodo de referencia de este episodio y confirma que la ruta corresponde a la versión elegida. En el índice de texto de este episodio, registra "nombre normalizado del activo → lienzo de activos/nodo origen → nodo de referencia de este episodio → ruta de archivo".
4. Los materiales externos usan primero la capacidad pública de importación del anfitrión. Si se importa desde la biblioteca global con `assetOperator`, usa el **`workspacePath`** devuelto como entrada del nodo; el `path` devuelto es el origen de la biblioteca global; sin mezclarlos. Si el usuario no pidió compartir globalmente, no crees copia extra en la biblioteca global.

Lo mismo aplica al guion: el texto oficial solo se mantiene en el lienzo maestro de guion; la instantánea de trabajo por episodio debe marcar nodo de origen, versión y alcance; una modificación local de trama vuelve al guion oficial para confirmar y después se actualiza la instantánea afectada.

## Conexión y orden de referencias

Con `ports` de `getCanvasNodes` obtén los puertos reales; `connectNodes({ connections: [{ source, sourceHandle, target, targetHandle }] })` solo conecta puertos de salida de este lienzo con puertos de entrada. Lee la conexión con `getCanvasEdges`; sin referenciar nodos de origen de otro lienzo para crear aristas.

Conecta los medios que se usan de verdad; después coteja la secuencia real de entradas del destino y escribe el prompt según el mapeo real de `{{ref N}}`. El orden de los nodos nativos de generación actuales se puede verificar así: lee todas las aristas de entrada del destino, filtra por el puerto real del destino; en cada arista lee el `outputs[sourceHandle]` del nodo origen, obtén la clave de referencia con `encodeURIComponent(JSON.stringify([sourceId, sourceHandle]))`, ordena según `data.referenceOrder[targetHandle]` del destino; los no registrados se añaden al final en orden de arista. Los distintos tipos de medio comparten la numeración de esa secuencia; los ítems aún no listos siguen ocupando hueco y bloquean la generación.

Usa el schema de ajuste de orden solo si la herramienta real lo ofrece; sin cambiar solo la numeración del prompt sin cambiar la referencia real. Una referencia ausente no se filtra en secreto para seguir con numeración vieja. Los nodos de historia/guion completo sirven para revisión; sin conectar un guion largo a entradas de imagen/video en vez de un prompt dedicado; los nodos de generación actuales añaden el texto STRING conectado íntegro al prompt.

## Generación y validación

Antes de generar, releé la configuración real, el prompt, las rutas y el orden de referencias; coteja que el lote actual está confirmado. `node:generateImage` / `node:generateVideo` devuelven `{ status: "generando" }` solo como lanzamiento; consulta con `node:getGenerationStatus` de ese nodo, cuyo estado es `idle/running/succeeded/failed` y devuelve además `outputs` y el `error` posible. Tras completar, lee la salida real y ve el medio. Sin función de estado, verifica por la salida real disponible o la interfaz; sin adivinar interfaces.

El estado puede pertenecer solo a la sesión desde que se abrió el nodo. Tras recargar, `idle` no prueba que nunca se generó; que existan salidas históricas no prueba el éxito de esta tarea; combina estado de la tarea, tiempos de inicio/fin, ruta de salida, solicitud actual y registro de selección. Tras el tiempo de espera, consulta primero el estado; evita relanzar; en fallo, conserva la versión adoptada previa, reporta el fallo concreto; sin tomar imagen o video viejos por resultados nuevos.

Reporta solo el nivel verificado: prompt listo, generando, generado y pendiente de revisión, adoptado, entrega de fragmentos o entrega de pieza final. Sin composición real ni archivo final, no afirmes haber completado la pieza.
