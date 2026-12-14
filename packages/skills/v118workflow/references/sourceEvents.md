# Texto original y eventos de capítulo

Esta fase convierte la novela o historia entregada por el usuario en una tabla de eventos trazable; sirve de base al esqueleto de historia.

## Entradas

- Configuración del proyecto ya confirmada, con las restricciones de alcance de adaptación, fidelidad al original y contenido ajustable.
- El texto de capítulo, la historia o el guion existente que entregó el usuario; se conserva la fuente real y la numeración original.
- El índice de texto original, la tabla de eventos y los registros de confirmación ya existentes en el lienzo de guion; las confirmaciones existentes siguen vigentes.

## Obligatorio antes de ejecutar

- Es obligatorio leer "orden de aplicación" y "juicio de eventos y tres densidades" de [Método de guion](knowledge/scriptCraft.md) antes de extraer el texto original; no sustituyas los hechos del original por una propuesta de adaptación.
- Con el tipo ya confirmado, es obligatorio leer "uso y baja a lienzo" y el tipo correspondiente de [Tipos narrativos](knowledge/narrativeGenres.md) para identificar lo cotidiano, el silencio, las relaciones, las pistas o las acciones que hay que conservar; sin tipo fijado, extrae solo hechos y registra candidatos; no marques el tono por tu cuenta.

## Método de ejecución

1. Según [Operación de lienzo](canvasOperations.md), lee el espacio de trabajo y el lienzo de guion y localiza los resultados existentes.
2. Coteja el texto original realmente legible y el rango de capítulos; si faltan capítulos o adjuntos ilegibles, aclara el hueco y completa antes las entradas necesarias de esta fase.
3. Con texto original largo, procesa por capítulo conservando la ruta de origen y el índice de capítulo; no alegues haber leído el original completo solo por el resumen.
4. En novela, en el orden de capítulos original, exactamente una fila por capítulo resume los eventos; extrae los de mayor efecto en el protagonista y la línea principal; de los demás conserva solo la causalidad, relaciones o pistas imprescindibles. Los detalles de varios eventos se escriben como nota complementaria de ese capítulo; no aumenta filas de la tabla resumen ni mezcla capítulos distintos.
5. El evento central escribe "quién toma qué acción y qué resultado causa", unas30–60 caracteres; sin reproducir diálogos enteros.
6. Unifica el apodo principal de cada personaje y registra los alias; no trates un alias como personaje nuevo.
7. Anota relación con la línea principal, densidad de información, emoción y duración estimada de adaptación. Reutiliza la referencia antigua: densidad alta y emoción alta, unos45–60 s; media, unos35–45 s; densidad baja, unos25–35 s; en cada fila escribe el valor concreto con "s"; la emoción, etiqueta de texto unida con "+". Este valor es la estimación de adaptación del contenido del capítulo; no significa un capítulo por episodio ni es la duración de la futura solicitud de video.
8. Si el usuario solo entrega una idea original, se puede organizar por párrafos o unidades de trama ya confirmadas; el contenido creado nuevo se marca como propuesta; no se disfraza de hecho del original.

## Escritura en el lienzo de guion

Ubicación por defecto: `Lienzos/guion.json` del espacio de trabajo; la ruta real y la operación de nodos siguen [Operación de lienzo](canvasOperations.md).

- En el nodo "índice de texto original" guarda origen, cobertura, títulos de capítulos y faltantes.
- En el nodo "tabla de eventos de capítulo" guarda la tabla de eventos; con texto largo agrupa por capítulos reales, aún en el mismo lienzo de guion.
- La fila resumen conserva los siete campos siguientes; los detalles de objetivo/impedimento, información nueva y quién se entera, objeto importante, cambio de relación y pistas van en la nota complementaria del capítulo, conservando el origen real. La nota y el resumen del capítulo correspondiente se guardan en el mismo nodo; al leer los eventos del capítulo se leen juntos; no solo la tabla de siete campos. La densidad o expresión de tipo que haya que reforzar se escribe en un nodo de texto "candidatos de adaptación"; no se reescribe la tabla de hechos.
- Cuando el original ya tiene archivo legible, registra primero la fuente y cómo localizarlo; evita acumular el texto completo otra vez.
- Actualiza el nodo correspondiente existente; no vuelvas a crear el lienzo de guion ni el juego completo de tablas por entrar otra vez a esta fase.

La tabla resumen de eventos de novela fija siete campos, una fila por capítulo; para lectura en lienzo puede llevar cabecera. En ideas originales sin capítulos, una fila por unidad de trama ya confirmada, indicando que no son capítulos del original:

| Capítulo/párrafo de origen | Personajes implicados | Evento central | Línea principal y razón | Densidad de información | Duración estimada (s) | Emoción |
|---|---|---|---|---|---|---|
| Número y título reales | Apodo normalizado | Acción y resultado | Fuerte/media/débil (razón breve) | Alta/media/baja | 50 s, estimación concreta | Conflicto+giro, etiquetas de texto |

## Puerta de calidad y confirmación

- Cada fila se puede localizar en la fuente leída; sin capítulos ficticios ni contenido fuera del alcance confirmado.
- Sin omisiones en el alcance confirmado; el número de filas del resumen de novela es igual a los capítulos procesados; la numeración corresponde ítem por ítem; no puedes partir tres capítulos en varias filas de evento y seguir afirmando el formato de resumen antiguo. Los capítulos ilegibles o sin procesar se marcan claramente como incompletos; no falsifiques eventos para completar filas.
- Los eventos fieles al original; apodos de personajes consistentes; la fuerza de la línea principal con fundamento; los diálogos extraídos se anclan a un resultado.
- Revisa con el método leído: si confundiste "ocurrió algo" con una trama con cambio causal, y si por una fila de línea principal débil se coló la vida cotidiana emocional, las pistas o la información de entorno importantes de ese tipo.
- Tras escribir, releé los nodos y coteja que la tabla de eventos y el índice de fuentes existen y están completos.
- Muestra al usuario la cobertura, el resumen de eventos y los huecos que requieren decisión; espera confirmación explícita.
- Si el usuario pide cambios, modifica solo los capítulos implicados y revisa de nuevo; no reejecutes capítulos ya confirmados.

Tras confirmar, entra en [Esqueleto de historia](storySkeleton.md); no tomes la extracción de eventos terminada como esqueleto aprobado.

## Base de la versión antigua

`eventExtraction` en `src/routes/novel/event/generateEvents.ts`, `src/utils/cleanNovel.ts` y `src/lib/initDB.ts`.
