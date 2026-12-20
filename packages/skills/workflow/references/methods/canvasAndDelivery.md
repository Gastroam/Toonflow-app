# Lienzo y entrega

Cosas que fallan con frecuencia al ejecutar S5–S7 en el lienzo de Toonflow: cómo se lee el lienzo, cómo se trunca, cómo se separan confirmación/autorización/adopción, cómo los prompts son archivos versionados y cómo se registran el libro de registro y la entrega.

Dos reglas generales: **no hagas sondeos** (lee solo en cuatro momentos: al empezar, antes de modificar un nodo, si hay error o sospechas de que algo lo cambió, y antes de la entrega; tras enviar una generación termina por defecto esta ronda y no consultes el estado una y otra vez; si hay que esperar, usa una espera larga en lugar de lecturas repetidas); **confirma el alcance antes de generar salvo que exista una `productionAuth` activa que lo cubra**. La organización, el nombrado y la disposición de lienzo y recursos siguen el `AGENTS.md` del proyecto.

## 1. Cómo se lee el lienzo

No se lee una instantánea de la imagen entera. Cuatro niveles de profundización, hasta que sea suficiente:

1. Solo se toma la **vista general** del lienzo actual.
2. Se **localiza el nodo objetivo** por nombre, tipo o estado de selección.
3. Con el ID del nodo conocido, **léense directamente los campos necesarios**; en las conexiones solo se consultan las aristas de entrada o salida locales.
4. Cuando haya que modificar el contenido de un nodo, ahí se consultan las funciones del nodo y la estructura completa de campos.

- Los detalles del nodo dan por defecto solo etiquetas, tipo y posición; puertos, cuerpo y salidas se piden explícitamente, y el filtrado de campos solo aplica si se eligió el grupo correspondiente. El tipo de nodo puede llevar prefijo de tiempo de ejecución; no lo fijes a mano.
- Las tareas sobre la imagen entera se procesan por lotes; en el contexto solo se conserva el lote actual, el resumen y el cursor.
- Por defecto se reutiliza el proyecto y el lienzo actuales; si hay libro de registro, comprueba la vinculación. Un «continúa» ambiguo con varios objetivos posibles: primero aclara. Tras crear, cambiar o renombrar con éxito, usa el ID nuevo devuelto; no sigas usando el ID antiguo.
- El cuerpo de un nodo de texto se guarda con la función del nodo; la ruta del archivo se lee de los campos que devuelve el nodo de verdad; no la montes por tu cuenta.
- Después de escribir, lee el nodo completo y compáralo letra por letra con el texto fuente. La transcripción de textos largos tiende a erratas (cambiar una palabra por otra parecida); si hay discrepancias, reescribe ese nodo y no lo trates como problema de presentación.

Los nombres de herramienta y los límites cambian con la versión del host; lo que se puede reutilizar es este orden y estos límites.

## 2. Lo truncado no es evidencia

Truncar es una devolución normal, no un fallo; pero el contenido truncado no sirve como evidencia completa, y un acuse truncado no significa que solo se haya ejecutado la mitad.

- Las lecturas siguen paginando con `hasMore` / `nextCursor`; **un resultado vacío con `hasMore` en true sigue obligando a continuar**. Mantén los parámetros de consulta originales y cambia solo el cursor; si el cursor caducó, consulta de nuevo.
- El campo del total (总量) es el total del lienzo, no el número de coincidencias; el estado de selección es un filtro en vivo, no una instantánea congelada.
- Cuando un campo dentro de un nodo queda truncado, consulta solo ese nodo y continúa la lectura con la ruta y el desplazamiento propios de ese ítem, sin el cursor original; si no hay siguiente desplazamiento, es que se llegó al final.
- Las operaciones por lotes se deduplican primero y se dividen según el límite por lote actual del host (mira la descripción de la herramienta).
- Los acuses de las operaciones estructurales pueden venir abreviados. Esto solo afecta a la lista devuelta; no significa que solo se haya completado una parte; **no repitas una operación de escritura para conseguir el acuse completo** (se ejecutaría dos veces); verifica con herramientas de solo lectura.

## 3. Confirmación, autorización y adopción se registran por separado

Tres decisiones; ninguna dos sustituye a la tercera:

**Confirmación de contenido**: se muestra el resultado de fase sustancial (guion, plan de recursos, storyboard) y se pregunta si hay que ajustarlo. El contenido ya aprobado explícitamente por el usuario y el alcance de producción continuada se reutilizan directamente; no conviertas cada llamada a herramienta en una pregunta.

**Autorización de generación**: antes de generar se prepara un plan revisable con los seis elementos completos — **objeto y cantidad, modelo, prompt completo, referencias reales, especificaciones, número de ejecuciones**. Al usuario se le cuentan tres cosas en lenguaje llano: qué se genera, cuántas imágenes o piezas, y para qué sirven; más una frase de «consumirá cómputo» (si se puede consultar, di cuánto; si no, di «consumo de cómputo desconocido»); el resto de elementos va al libro de registro y se le da si los pide; no se recitan nombres de modelo ni parámetros letra por letra. En un mismo plan o lote no se repite la pregunta por nodo; cantidades nuevas, cambios de plan o reintentos extra exigen reverificar la autorización. Un «continúa» normal, el silencio o un fallo de formulario no cuentan como autorización nueva.

**Adopción de resultados**: se registra «decisión de adopción + comentarios de problema + estado final». Que la herramienta devuelva éxito no es aceptación: al leer una imagen se verifica identidad, cantidad, vistas necesarias, ropa y objetos, y texto legible. Una ruta de archivo, un reproductor, la existencia de un archivo o un fotograma fijo no demuestran que se haya visto el vídeo entero ni escuchado la pista de audio; lo que no se pueda verificar, dilo con honestidad y pide al usuario que lo previsualice y comente.

**Vuelve a leer el estado actual antes de ejecutar**: después de que el usuario responda la autorización y antes de ejecutar de verdad, lee otra vez el lienzo y la configuración y compara con los seis elementos autorizados. Si siguen coincidiendo, ejecuta; si no, vuelve a mostrar las diferencias y a confirmar. No ejecutes una configuración que la interfaz haya cambiado después de la «confirmación».

**La confirmación se ata a una instantánea, no al cuerpo mutable**: al enviar a revisión se guarda una instantánea independiente de esa versión y se muestra esa versión; si durante la espera el cuerpo cambia, la confirmación original sigue correspondiéndose solo con la versión enviada; enumera las diferencias. Si el original no tiene instantánea, marca «base de versión por verificar»; no hagas pasar el archivo actual por la versión antigua.

Tras un fallo de generación, reintentar sin averiguar la causa es el error más caro — consume cómputo repetidamente. Primero determina en qué capa está el error (identidad, óptica, luz, acción, espacio, actuación, sonido) y luego decides si cambias palabras, referencias o parámetros.

## 4. Los prompts son archivos versionados

Un prompt es un archivo, no un capricho de una vez. El documento de trabajo se divide en cuatro partes; solo la última entra a la generación:

| Parte | Qué se escribe |
|---|---|
| Metadatos | Qué necesita este plano, modelo y modo de referencia, elementos externos de la plataforma (duración, formato, modo de referencia; no entran al cuerpo), número de versión |
| Registro de fallos | Una línea por fallo: «v2 problema 1: síntoma. Arreglo: exactamente qué cambió.» |
| Registro de parches | Cada línea empieza por el nombre del bloque: «activar referencias: cambiado a solo controlar la cara + apariencia completa»; al final, «el resto de bloques sin cambiar ni un carácter» |
| Versión final | Solo queda el párrafo que se puede pegar directamente |

- **Un solo cambio por línea**: la versión siguiente, aparte del bloque citado, es idéntica carácter por carácter a la anterior; después del cambio debes poder responder «qué había antes, qué hay después».
- Las anotaciones y el registro de fallos nunca se mezclan con la versión final — el modelo tomará los comentarios de edición por descripción de imagen.
- Reescribir entero es otro fallo: tira a la vez lo que ya estaba funcionando.

**Registro de versiones, una línea por plano**: número de versión, qué cambió, veredicto (pasa / no pasa, sin comentarios). Añadiendo una línea de cambio a la versión final anterior se puede reconstruir cualquier versión que «pasara». Si solo guardas la última, no hay vuelta atrás; un registro que solo vive en el chat se corta cuando otra persona retoma. En el registro, indica si esta ronda fue «remuestreo con las mismas palabras» o «reescritura»; las dos se cuentan por separado.

## 5. Libro de registro y entrega

Para la producción entre rondas se usa un archivo de estado conciso más un nodo de vista general del lienzo; se registran hechos e índices; el texto profesional sigue en sus respectivos nodos y no se copia al libro de registro. Prioriza reutilizar el libro de registro ya existente del proyecto. Solo se añade un registro cuando hay un resultado real; no precrees tablas vacías.

| Tabla | Campos | Cuándo se registra |
|---|---|---|
| Resultado | identidad, uso/escena, versión, lienzo/nodo, ruta del texto o del medio, versión fija adoptada, dependencias de entrada, estado y base de confirmación | Después de que exista cualquier entregable |
| Intento de generación | identidad del intento, recurso/clip y nodo, instantánea del prompt, modelo y parámetros completos, archivos de referencia con orden y uso, alcance de la autorización y intentos restantes, devolución y archivos reales | Antes y después de cada generación |
| Adopción de clip | clip y alcance de trama, intentos de generación usados, decisión de adopción y rango previsto, estado final real, comprobado/no comprobado, dependencias posteriores | Cada vez que se decide adoptar |
| Entrega | archivos entregados e índice, alcance generado/adoptado/compuesto/agrupado, faltantes e inicios necesarios para continuar | Al declarar completado o al entregar |

Las rutas que se afirma que existen deben venir de una lectura, escritura o devolución real de nodo. Las identidades locales de intento son solo registro; no se pueden tomar por ID de tarea que el host no devolvió.

**Al entregar, distingue cuatro estados**: clips generados, clips adoptados por el usuario, pieza final compuesta, copias agrupadas. Si no hay herramienta de composición o exportación, entrega con honestidad los resultados existentes y los faltantes; no digas «pieza final completada». Que el estado de generación muestre «en curso» solo indica que ha empezado; no se puede afirmar que esté completado; si esta ronda no llega a esperarlo, según «una ronda, un cierre» explica el estado actual y cómo se retoma.

La entrega de varias versiones (pieza principal, cortes, versión vertical, versión sin sonido) se acepta versión por versión; cada versión es una pieza aparte y se registra por separado.

**Música**: la Musical Bible y la Music Cue Sheet del proyecto (`music/` en el directorio del proyecto) son el registro musical: composiciones adoptadas (ruta real, versión, prompt, procedencia, estado creativo), cues con tiempos previstos y verificados, y mezcla exportada. Se registran en el libro de registro con la misma disciplina (identidad, uso/escena, versión fija adoptada); reutilizar una composición adoptada en otro cue es registrar ese uso, no generar otra. Los derivados de mezcla son entregables nuevos; los originales adoptados nunca se sobrescriben.

## Ampliación profesional REM-2b — exportaciones y aceptación por destino

**Cada destino es una aceptación separada**: la versión principal, el corte vertical, el sin-sonido o el de plataforma concreta se revisan contra sus propios requisitos (encuadre que no ampute el modelo visual, subtítulos legibles en su tamaño, loudness del destino). Un recorte vertical se **diseña** (qué se conserva del encuadre), no se aplica a ciegas sobre el horizontal.

**Estándar creativo frente a requisito técnico**: la intención (ritmo, jerarquía, sincronía) se conserva entre versiones; el requisito técnico (resolución, fps, loudness, duración máxima de plataforma) puede obligar a adaptar sin traicionar la intención. Cuando ambos chocan, manda la intención y se documenta la adaptación.

**Registro de entrega**: cada versión lista sus clips adoptados con revisión, el audio adoptado y su timing, la Cue Sheet ejecutada y los costes conocidos por operación. Lo incierto se declara como incierto en el registro, no se redondea a éxito.
