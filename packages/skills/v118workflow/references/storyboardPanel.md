# Materializar la tabla de storyboard como nodos de lienzo

La entrada es la tabla de storyboard ya confirmada; la salida son unidades de producción verificables en el lienzo del episodio actual; esta fase no lanza tareas de imagen ni de video.

Para herramientas de nodo y campos, ver [canvasOperations.md](canvasOperations.md); sin copiar el XML del panel de storyboard antiguo.

## Condiciones previas

- Relee del lienzo del episodio actual el plan de dirección, la tabla de storyboard y el registro de confirmación, por ejemplo `Lienzos/episodios/ep001.json`.
- Coteja de `Lienzos/activos.json` los activos elegidos y las imágenes reales; si hay que revisar el diálogo oficial, vuelve a `Lienzos/guion.json`.
- Lee el modelo y las capacidades de nodo en tiempo real; confirma si se adopta la ruta de texto multiparámetro o de primer fotograma; sin forzar una marca fija.
- El modelo, los parámetros y el alcance confirmados siguen vigentes; un cambio de ruta debe explicar antes su impacto en cantidad de nodos y entradas y confirmarse.
- Si el storyboard tiene ítems "pendiente de material/pendiente de confirmación de plan", crea unidades ejecutables solo para el subconjunto confirmado y con dependencias completas del usuario, conservando número de toma/fragmento ítem por ítem; los pendientes conservan el texto completo y el registro del hueco; no cuentan como panel completado. Si en un fragmento multiparámetro cualquier toma necesaria está bloqueada, todo el fragmento queda pendiente; sin borrar esa toma y generar el resto.

Lee el conocimiento según la ruta antes de pasar a nodos: la ruta A lee la selección de modo y las restricciones compartidas de [Modos y plantillas de video](knowledge/videoPromptCraft.md) y verifica que los fragmentos confirmados los soporta el modo actual; la ruta B lee completo [Conocimiento de imagen de storyboard y primer fotograma](knowledge/imagePromptCraft.md) y elige la plantilla de párrafo chino o JSON en inglés según el modelo de imagen real. Ambas rutas usan la continuidad espacial y de enlace del [Conocimiento de planos](knowledge/shotCraft.md); del estilo, solo las entradas confirmadas de [Estilos visuales](knowledge/visualStyles.md). Esta fase solo prepara nodos y notas; no lanza tareas por haber leído plantillas de generación.

## Ruta A: texto multiparámetro

1. Por cada fragmento confirmado, crea una unidad de producción de video; conserva el orden y la duración originales; sin volver a fusionar ni partir; si el modelo/modo no soporta el fragmento multi-toma original, devuelve a confirmación de storyboard/modo; sin forzar Seedance ni borrar tomas.
2. Guarda en una nota legible todo el texto de tomas, diálogos, efectos y temporalidad del fragmento; sin sustituir el storyboard original por un resumen.
3. Referencia las imágenes de activo confirmadas de ese fragmento y prepara otras entradas de referencia según lo que admita el modelo; no todos los activos deben subirse.
4. El enlace entre fragmentos de la misma escena usa los estados final/inicial de la tabla confirmada; al cambiar de escena, sin añadir acciones de continuidad de la nada.
5. No fuerces la generación de imágenes de storyboard; solo si el usuario lo eligió explícitamente y el modelo admite esa referencia se prepara extra.

## Ruta B: primer fotograma

1. Por cada toma confirmada, crea una unidad de producción de video independiente; el orden de tomas y la duración de toma coinciden con la tabla.
2. Prepara el nodo de imagen del primer fotograma para esa toma: el instante estático conserva la descripción original; en acciones continuas toma el instante real de inicio; sin convertir estados ya existentes como estar de pie, mirar fijamente o sonrisa fría por "está a punto de pasar"; la nota de video conserva el proceso completo de la acción.
3. En encuadres compuestos como "lejano→cercano", toma el encuadre inicial para el primer fotograma; sin dibujar el estado final como primer fotograma.
4. Escribe el prompt con la plantilla completa del modelo aplicable del conocimiento de imagen; conserva ítem por ítem sujeto visual, objeto clave, relación espacial, orientación, emoción y escena; vincula la imagen real del activo confirmado como entrada. El JSON de Nanobanana es el cuerpo del prompt; no tomes su `role/shot/negative` por parámetros de herramienta de nodo.
5. Solo cuando el modelo actual admite primero-y-último y el usuario eligió ese modo, prepara el último fotograma; sin añadir por defecto tarea de último fotograma a cada toma.

## Reglas de referencias y prompts

- Cada marca de referencia corresponde a una entrada real de medio; la numeración de imagen, video o audio se guía por el orden real de entradas del nodo actual; `@图N` no es la sintaxis universal de todos los modelos.
- Con imagen faltante, primero repara la entrada o reconfirma el alcance de referencias; no borres un ítem y conserves una numeración desalineada.
- La posición y orientación de los personajes en la misma escena siguen la descripción del storyboard confirmado; los cambios necesarios deben tener base narrativa o de acción.
- El prompt de la imagen de storyboard no lleva diálogos ni efectos, pero la nota de video de esta unidad debe conservarlos completos.
- Se mantiene la coherencia con el estilo y la iluminación que ya asume la imagen de escena; sin introducir ajustes en conflicto.
- Los nodos de entrada y los de generación mantienen una relación clara; evita confundir una tarjeta de notas con una tarea de generación configurada.

## Entregables verificables

En el lienzo de este episodio se ve por unidad: número de toma/fragmento, texto original del storyboard, duración, ruta, referencia real de activo y nodo pendiente de generación.
La cantidad de unidades de video de texto multiparámetro es igual al número de fragmentos confirmados y con dependencias completas de esta vez; en la ruta de primer fotograma, al número de filas de toma confirmadas y con dependencias completas. Además se lista el total planificado y el pendiente; solo al cubrir todo es igual al total de fragmentos/filas del episodio.
Las unidades que necesitan imagen tienen prompt editable y entrada real de referencia; las que no la necesitan marcan esa elección.
Las notas de este episodio de cada unidad guardan además: motivo de elección de plantilla/modo, juicio semántico del primer o último fotograma, encuadre y estado inicial, base/cambios espaciales de la escena, orden real de referencias y mapa de usos. El storyboard y el sonido completos se conservan en la nota legible; la preparación de video posterior escribe el prompt de ejecución completo de ese modo.
La disposición se ordena por lectura y producción; los activos siguen en el lienzo unificado de activos; sin crear una segunda biblioteca oficial.

## Relectura y confirmación

Relee los nodos reales y verifica ítem por ítem que cantidad, número de toma/fragmento, duración, orden de referencias y campos de herramienta quedaron guardados correctamente.
Muestra el lienzo del episodio, la ruta adoptada y el alcance de generación previsto; espera la confirmación del usuario de unidades de producción y prompts.
Tras confirmar, registra el estado y detente; si hacen falta imágenes de storyboard, entra en [storyboardImages.md](storyboardImages.md); si no, entra en la preparación de video.
Los campos residuales y las diferencias de modo del panel antiguo están en [sourceMap.md](sourceMap.md).
