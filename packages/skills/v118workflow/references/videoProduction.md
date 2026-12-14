# Preparación, generación y validación de video

Este flujo tiene tres puntos de parada de confirmación independientes; no se pueden cruzar de una vez. Todos los resultados quedan en el lienzo del episodio actual, por ejemplo `Lienzos/episodios/ep001.json`.
Para nodos concretos, descubrimiento de herramientas, estados y operaciones de archivo, ver [canvasOperations.md](canvasOperations.md).

Antes de preparar, lee [Modos de video, plantillas de modelo y conocimiento de sonido](knowledge/videoPromptCraft.md): primero la selección de modo y las restricciones compartidas; después completo la plantilla realmente aplicable de esta vez (Seedance de tres segmentos, Wan de primer fotograma único, primer fotograma/primero-y-último general o multiparámetro general); al final, el registro y la validación de este episodio. No te quedes solo con el nombre de la plantilla; hay que rellenar el número de toma original, acción, diálogo, sonido y referencias reales de este episodio. Del estilo, consulta solo las entradas confirmadas de [Estilos visuales](knowledge/visualStyles.md); con dudas de tiempos o enlaces, vuelve a [Conocimiento de planos](knowledge/shotCraft.md) en su parte correspondiente.

## 1. Preparación de video

La entrada es la tabla de storyboard ya confirmada, la unidad de producción, las imágenes de activo elegidas y las imágenes de storyboard confirmadas que pida la ruta elegida.
El diálogo oficial sale de `Lienzos/guion.json`; las referencias de activo salen de `Lienzos/activos.json`; sin crear copias nuevas de activos oficiales.

1. Lee las entradas, el número de referencias, la duración, la resolución, la proporción, el audio y los modos que admite de verdad el modelo de video actual; sin imponer Seedance.
2. En texto multiparámetro, un video por fragmento; en ruta de primer fotograma, un video por toma; el último fotograma se añade solo si se admite y ya se eligió.
3. La duración de la unidad la limitan a la vez el techo de15 s de v1.1.8 y el techo actual del modelo; las duradas discretas incompatibles o las entradas se devuelven a confirmación de storyboard/modo.
4. Según el modelo/modo real, elige la plantilla aplicable del archivo de conocimiento y escribe para cada unidad el prompt de ejecución completo: sujeto y escena, número de toma original y todas las sub-tomas, estados inicial y final de la acción, movimiento de cámara, temporalidad, diálogo completo y efectos concretos. Si la plantilla pide un plano continuo único y hay múltiples tomas confirmadas, devuelve a confirmación de storyboard/modo; no borres tomas para encajar en el formato.
5. Los diálogos conservan idioma y texto originales; distingue diálogo, OS y VO; solo quien habla hace el labio correspondiente; la voz en off no se convierte sola en personaje hablando.
6. Las marcas de referencia se construyen con el `{{ref N}}` del anfitrión actual y el orden real de entradas de medios, y se coteja el mapa de adaptación; no tomes el viejo `@图N` ni el XML como protocolo general; imagen, video y audio se anotan con su uso real; sin imagen de storyboard, no inventes referencia de composición; tampoco pierdas la referencia de activo real por eso.
7. Si falta imagen, el audio no se admite o se pasa el límite de referencias, ajusta primero el plan y confirma; no descartes la entrada y generes directo.
8. Tras escribir el nodo de video y sus notas, releé y coteja número de toma/fragmento, orden, prompt, duración, entradas reales de medios y la línea base de salidas existentes; el cuerpo de la plantilla solo lleva contenido de ejecución; las observaciones de revisión van en una nota legible.

En las instrucciones de producción existentes de este episodio, guarda la elección de plantilla y su motivo, modelo/modo, prompt de ejecución completo, correspondencia de números de toma original, diálogo/OS/VO y hablante con labio, base del timbre, versión de origen de las referencias y mapa real de entradas, estados inicial/final y continuidad con antes y después. Sin muestra de sonido real, no inventes referencia de audio; sin capacidad de audio, no prometas generación de diálogo/timbre; aquí no añadas copias oficiales de activos.

**Parada A: confirmación de preparación.** Muestra prompts, modelo/modo, parámetros, cantidad de unidades y alcance; espera confirmación o revisión del usuario.
Escribe el alcance confirmado de vuelta al lienzo del episodio y detente; confirmar la preparación no equivale a autorizar arrancar la generación.

## 2. Generación de video

Condición de entrada: la preparación pasó y ya se obtuvo la instrucción de generación para este lote de video; dentro del mismo alcance explícito no se reconfirma en bucle.

1. Relee el resultado de la preparación para asegurar que objetivo y alcance de autorización siguen coincidiendo; un cambio de parámetros no puede aplicarse en silencio.
2. Arranca el alcance confirmado con las herramientas de nodo descubiertas en tiempo real; conserva los candidatos antiguos y las versiones ya seleccionadas.
3. Registra el identificador real de nodo/tarea y `generando`; consulta el estado final con la herramienta de estado disponible.
4. Tras cambiar de lienzo, sigue consultando con el identificador real; no interpretes que te fuiste de la página como cancelación de la tarea ni reenvíes pedidos.
5. Tras el éxito, releé la salida del video y ábrela para verificar; en fallo, registra la unidad y el motivo; que la solicitud tenga éxito no significa que el video esté bien.
6. Escribe de vuelta al episodio por separado los éxitos, los fallos y los aún en curso; lo incomputado no cuenta como entrega terminada.

**Parada B: confirmación de resultados de generación.** Muestra los candidatos reproducibles y el alcance de fallos; espera la decisión del usuario: validación, reintento local o modificación.
Sin instrucción explícita, no vuelvas a lanzar los fallos automáticamente; no marques todos los candidatos buenos como piezas seleccionadas.

## 3. Validación y entrega de video

Condición de entrada: el usuario confirma entrar en validación o pide explícitamente selección/entrega. Reproduce los candidatos de verdad y verifica contra el storyboard y los diálogos:

- Identidad, forma, escenario y utilería de los personajes coherentes; acción y cámara conforme al storyboard confirmado; sin eventos clave faltantes.
- Diálogos completos, hablantes correctos, relación OS/VO con labios correcta, efectos acordes a la escena; verifica el audio según la capacidad real del modelo.
- Duración, proporción y nitidez reales utilizables; continuidad de acción, escena y emoción entre fragmentos; sin cortes evidentes ni colas sobrantes.
- El archivo de video se lee y corresponde a la unidad correcta; registra diferencias entre candidatos, ubicación de problemas y versión recomendada.

Según el método de validación del conocimiento de video, escribe en este episodio la evidencia vista y los puntos de problema. Si las herramientas actuales no pueden reproducir/entender el video ni leer la pista de audio, pide al usuario previsualizar y reportar y conserva "pendiente de verificación del usuario"; no hagas pasar una ruta legible, un estado de éxito o una salida vieja por haber visto y escuchado.

**Parada C: confirmación de selección y entrega.** Muestra las observaciones de validación por unidad, el plan de selección y el orden; espera que el usuario fije el alcance de adopción o rehacer.
Tras confirmar el usuario, escribe los resultados de selección y las referencias reales de video en el lienzo del episodio; conserva los candidatos no elegidos y el registro de problemas.

## Límites de entrega

Por defecto se entrega como material ordenado según el orden confirmado, con lista que indica número de episodio, número de toma/fragmento, duración real, referencia de archivo y pendientes.
Cuando el usuario pide componer, primero verifica que el anfitrión actual tiene capacidad de composición disponible y después confirma el plan concreto; sin capacidad, declara la entrega como fragmentos.
Solo tras componer de verdad, releer el archivo y reproducirlo para verificar, se puede llamar pieza final de este episodio; no hagas pasar una lista o una tarea no ejecutada por exportación completada.
El README antiguo menciona exportación por pegado, pero ese tag no ofrece una ruta de salida de producción reutilizable según eso; no inventes APIs viejas.
La carpeta de entrega se guarda según la organización del proyecto confirmado; los nodos de lienzo conservan referencias reales; no muevas ni borres originales generados a la ligera.
Tras escribir el estado de entrega de este episodio, detente; el siguiente episodio sigue el flujo principal fase por fase; no extiendas la confirmación de este episodio a todos los episodios.

El límite entre el banco antiguo y los nodos actuales está en [sourceMap.md](sourceMap.md).
