# Plan de dirección del episodio

Solo se procesa el episodio actual ya confirmado. El orden completo y la autorización por fase están en [SKILL.md](../SKILL.md); la operación de lienzo en [canvasOperations.md](canvasOperations.md).

Antes de empezar, lee "división de escenas y base de actuación" de [Conocimiento de planos](knowledge/shotCraft.md) y el tipo confirmado en [Tipos narrativos](knowledge/narrativeGenres.md); releé del lienzo de guion las decisiones de método narrativo y las decisiones creativas de este episodio y cumple el plan de escenas, emoción y actuación con sus métodos. Del estilo visual solo se reutilizan las [entradas de estilo](knowledge/visualStyles.md) confirmadas en la fase de activos; en la fase de dirección no se re-elige tipo, estilo ni se desglosan planos antes de tiempo. Si ya hay cierre pero no registro de métodos, analiza solo las pistas, relaciones y emociones existentes en el texto; no inventes intención creativa ni trama.

## Entradas y destino

- El guion oficial sale del nodo confirmado de este episodio en `Lienzos/guion.json`; registra su identificador real y versión.
- Lee de `Lienzos/activos.json` los activos disponibles de este episodio y su estado confirmado; solo coteja nombres y referencias reales; aquí no se crean activos.
- El plan de dirección, las notas de revisión y el registro de confirmación se escriben en el lienzo de este episodio, por ejemplo `Lienzos/episodios/ep001.json`.
- Si ya existe un plan, léelo antes de modificar; conserva lo no afectado por esta revisión; no sobrescribas el lienzo con un resumen del chat.

## Método

1. Divide las escenas según los marcadores ya presentes en el guion; sin marcadores, usa cambio de locación, salto temporal o el fin de una escena continua como límite.
2. Numera en orden narrativo `Sc1、Sc2……`; cubre todas las escenas; sin trama nueva dentro de la escena.
3. Cuenta por escena el número de líneas y de caracteres de diálogo, incluidos diálogo, monólogo, OS, VO y la información textual que haya que transmitir; sin diálogo, cuenta cero.
4. Registra por escena la concentración emocional de0 a10 y el tono en una frase; con progresión, escribe inicio y fin.
5. Convierte los momentos emocionales clave en mirada, respiración, postura y amplitud de acción con base en el guion; escribe anclas de coherencia, distancias espaciales, fuentes concretas de sonido de entorno y puntos de error como notas ejecutables para el downstream; sin sumar lanzamiento de objetos, lloros ni diálogos nuevos desde un banco de palabras emocionales.
6. Propón transiciones entre escenas solo cuando el salto de espacio-tiempo o la caída emocional lo pidan; las escenas que se pueden encadenar directamente no llevan pasaje forzoso.
7. Toda acción de enlace o plano vacío nuevo debe marcarse como "transición propuesta", indicando qué dos escenas conecta, esperando confirmación del usuario.

El plan de dirección se ocupa de escenas, estadística de diálogo, emoción y notas; no escribe tabla de storyboard antes de tiempo ni arranca generación de medios.
La iluminación y el estilo visual siguen los activos confirmados; en esta fase no se crean luces conflictivas ni se programa música no pedida.
El texto de los diálogos sigue mandando el guion oficial; la estadística no sirve de base para borrar diálogos ni comprimir trama.

## Resultados escritos

Crea o actualiza en el lienzo de este episodio un plan de dirección legible, con al menos estas tres partes:

| Escena | Nombre de locación | Líneas de diálogo | Caracteres de diálogo | Concentración emocional | Tono emocional |
|---|---|---|---|---|---|
| Sc1 | Locación del guion y escena actual | Conteo real | Conteo real | 0–10 | Inicio→fin |

- Notas por escena: número de escena, momento emocional y su base visible de actuación, anclas de coherencia, distancia espacial, fuentes de sonido de entorno, avisos de error; escribe con el contenido real de este episodio cómo se aplica el método del tipo, por ejemplo qué pista existente puede saber el espectador en ese momento, qué pausa necesita la reacción cómica, con qué acción cotidiana se expresa la relación familiar; los ítems inexistentes se pueden omitir.
- Tabla de transiciones entre escenas: escena anterior/posterior, forma de transición, contenido concreto de enlace, si es propuesta; sin transición necesaria, escribe "ninguna".
- Registro de origen: nodo y versión del guion oficial, referencias reales de activos implicados, alcance de esta revisión.

## Relectura y confirmación

1. Tras escribir, releé el lienzo de este episodio; comprueba que las escenas no faltan ni se repiten, la numeración es continua y cada escena tiene emoción y notas completas.
2. Coteja el origen de la estadística de diálogo, la base de actuación y las transiciones propuestas; no mezcles ejemplos del banco de palabras ni sugerencias creativas con trama confirmada.
3. Muestra al usuario la ubicación del lienzo, el resumen de escenas y las transiciones por decidir; indica explícitamente que el estado es `pendiente de confirmación`.
4. Espera la confirmación o las revisiones del usuario; si solo confirma una parte, marca esa parte como aprobada.
5. Cuando el registro de confirmación quede en el lienzo del episodio, detente; el flujo principal decide la siguiente fase; no analices ni generes activos derivados automáticamente.

El mapa con las diferencias del protocolo antiguo está en la mapeo del plan de dirección de [sourceMap.md](sourceMap.md).
