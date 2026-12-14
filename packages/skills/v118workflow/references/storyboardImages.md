# Generación y validación de imágenes de storyboard

Esta fase solo procesa las unidades de producción que requieren imagen de storyboard ya confirmada. Los métodos de generación, consulta de estado y relectura están en [canvasOperations.md](canvasOperations.md).

Antes de empezar, lee [Prompts de imagen de storyboard y conocimiento de primer fotograma](knowledge/imagePromptCraft.md) para revisar la plantilla de modelo adoptada por la unidad, la semántica de fotograma único y los requisitos de calidad por ítem; del estilo consulta solo las entradas confirmadas de [Estilos visuales](knowledge/visualStyles.md). Reutiliza los prompts ya aprobados; si detectas omisiones o contradicciones sustanciales, corrige y confirma primero; sin cambiar el contenido aprobado por conversión de plantilla por tu cuenta.

## Entradas y destino

- Lee de la lienzo del episodio actual la tabla de storyboard, las unidades de producción, los prompts de imagen y el alcance de generación, por ejemplo `Lienzos/episodios/ep001.json`.
- Las imágenes de referencia salen de las versiones de activo confirmadas en `Lienzos/activos.json`; coteja que el estado padre-hijo corresponde a la trama de esa toma.
- El nodo de generación, las imágenes candidatas, las adoptadas y el registro de validación quedan en el lienzo del episodio actual, conservando número de toma/fragmento.
- En texto multiparámetro sin imagen de storyboard elegida, registra en este episodio "esta ruta no necesita imagen de storyboard" y continúa según el flujo principal; sin crear tareas de imagen vacías.

## Verificación antes de generar

1. Relee el nodo real y la capacidad actual de la herramienta; coteja prompt, plantilla adoptada, modelo, proporción, resolución, cantidad de entradas y alcance de esta vez; el JSON estructurado solo pertenece al texto del prompt; no se convierte en campo extra de configuración del nodo.
2. Confirma ítem por ítem que las imágenes de referencia son realmente legibles y que el orden coincide con las marcas de referencia del prompt.
3. Según el conocimiento de imagen, rastrea cada ítem al storyboard original; comprueba que el primer fotograma conserva el estado estático; en acciones continuas toma el instante real de inicio, incluyendo escena confirmada, todos los sujetos/objetos clave, composición, orientación y emoción; sin convertir una expresión estática en acción preparatoria; sin tomar el estado final a la derecha de la flecha de encuadre por primer fotograma.
4. El último fotograma solo se usa en el modo primero-y-último ya confirmado y admitido por el modelo; comprueba su coherencia con el primer fotograma de esa toma y la acción completa.
5. Los parámetros y el alcance confirmados se reutilizan; cualquier ampliación, cambio de referencia o petición de rehacer debe hacerse saber explícitamente al usuario.

Escribe en la nota de unidad existente de este episodio la versión de origen de esta "verificación de conversión de imagen", el juicio del estado inicial, el mapeo de referencias y los pendientes. Sin verificar solo en el chat; tampoco hace falta crear un lienzo aparte por cada tipo de conocimiento.

## Ejecución

1. Lanza el alcance autorizado con las herramientas reales de nodo; registra la información devuelta del nodo y la tarea reales.
2. Con la tarea solo lanzada, marca `generando`; sin reportar "imagen de storyboard completada".
3. Consulta el estado final con la herramienta de estado en tiempo real; conserva el estado independiente de los ítems exitosos y fallidos.
4. Tras cambiar de lienzo, sigue consultando el nodo original con el registro; cambiar de lienzo no es cancelación; sin relanzar la misma tarea por eso.
5. Tras el éxito, releé el nodo y la imagen de salida; confirma que quedó guardada y se puede abrir; en fallo, reintenta solo los ítems elegidos explícitamente.

## Validación de imágenes

Ve las imágenes de verdad y verifica ítem por ítem contra el storyboard correspondiente:

- Identidad, escenario y utilería coherentes con los activos confirmados; sin persona equivocada, faltante o sujeto extra.
- Selección correcta de estado base/derivado; ropa y horario sin saltos injustificados en la misma escena.
- Encuadre, ángulo, posición, orientación y estado de acción del sujeto corresponden a la toma original; el primer fotograma no adelanta toda la acción.
- Manos, oclusiones, interacción de personajes y pertenencia de utilería comprensibles; la información clave de trama no recortada ni dibujada mal.
- Las relaciones espaciales y la emoción entre planos de la misma escena enlazan; estilo e iluminación sin conflicto evidente con la imagen de referencia.
- El sujeto y los detalles clave de trama claros; profundidad de campo, niebla o textura de grano confirmada no tapan información necesaria; no borres por palabras prohibidas de plantilla antigua un estilo ya confirmado por el usuario.
- Sin subtítulos, marcas de agua o texto de interfaz inesperados; el texto dentro de la escena que pida el guion se verifica con su diseño correspondiente.

En reflexiones, verifica identidad, acción y partes visibles con el espejo/superficie de agua real y la cámara; sin voltear mecánicamente izquierda-derecha. Sin capacidad actual de ver imágenes, registra "pendiente de previsualización del usuario"; sin afirmar por la ruta o el estado de generación que ya se vio la imagen.

## Relectura y confirmación del usuario

1. Vincula los candidatos reales y el registro de problemas a la unidad de producción correspondiente; sin listar los fallos solo en el chat.
2. Muestra las imágenes, su número de toma y conclusiones de verificación breves; deja que el usuario confirme adopción, revisar prompt, rehacer u omitir.
3. Las imágenes exitosas sin confirmación de adopción se conservan como candidatas; sin tomarlas automáticamente como entrada de video ya validada.
4. Tras decidir el usuario, escribe la referencia real de la imagen adoptada y releé para confirmar el guardado.
5. Omitir tomas que necesitan primer fotograma deja incompleta la entrada de video correspondiente; registra como pendiente; sin convertirlo en secreto a otra ruta.
6. Guarda en el lienzo de este episodio las listas de completado/fallido/omitido; detente en esta fase; sin lanzar tareas de video automáticamente.

La preparación de video posterior está en [videoProduction.md](videoProduction.md); el origen antiguo en [sourceMap.md](sourceMap.md).
