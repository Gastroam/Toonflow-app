# Esqueleto de historia y escaletas por episodio

Esta fase fija la línea de la historia, los arcos de personaje y el plan de episodios; la versión antigua los unificaba en el esqueleto de historia.

## Entradas

- Configuración ya confirmada del proyecto: total de episodios, duración por episodio, alcance de fuentes, formato, estilo y restricciones de adaptación.
- Índice de texto original y tabla de eventos de capítulo ya confirmados, y el esqueleto y los registros de confirmación existentes en el lienzo de guion.
- Personajes clave, tramas conservadas, dirección del final y arreglo de distribución que el usuario haya pedido explícitamente.

## Obligatorio antes de ejecutar

- Es obligatorio leer densidad, núcleo de la historia, personajes, brecha de información y giros, plantillas de resultado y capítulo de revisión de [Método de guion](knowledge/scriptCraft.md); con ritmo de drama comercial corto, lee además su referencia cuantitativa.
- Es obligatorio leer las reglas generales y el tipo principal confirmado de [Tipos narrativos](knowledge/narrativeGenres.md); solo con fusión de tipos lee el auxiliar. Organiza el esqueleto con los compases correspondientes; no impones línea única, número de giros o ritmo rápido a todos los temas.

## Método de ejecución

1. Según [Operación de lienzo](canvasOperations.md), releé los nodos reales; si ya hay esqueleto, entiende antes de modificar localmente.
2. En una frase, fija el núcleo de la historia: la meta del protagonista, el impedimento central y la contradicción más atractiva.
3. Escribe el arco del personaje desde el estado inicial, pasando por el acontecimiento clave, hasta el cambio final; en los personajes centrales: identidad, rasgos, situación, acciones y dirección del final.
4. Organiza la estructura de tres actos — establecimiento, desarrollo, clímax y cierre — explicando la función de cada acto, la fuente que cubre, los episodios correspondientes y el giro de final de acto.
5. Ordena episodio por episodio según el total confirmado; cada episodio con causalidad de enlace, conflicto/relación/cambio emocional, información nueva y punto de cierre. Los episodios normales crean expectativa para el siguiente; el final cobra el final ya confirmado; solo si el usuario pide final abierto o segunda temporada se conserva el suspense posterior.
6. Para cada conservación, compresión, fusión o borrado, explica el fundamento; evita repartir capítulos por igual entre episodios.
7. Registra para cada giro clave la información sembrada y el lugar de cobertura; el descubrimiento debe tener base previa; no reescribas perfiles no autorizados.
8. Si el proyecto exige puntos de pago o distribución, diseña según la configuración confirmada; sin exigencia, no impongas ritmo de marketing.

## Escritura en el lienzo de guion

Ubicación por defecto: `Lienzos/guion.json` del espacio de trabajo; todo el esqueleto y las escaletas de todos los episodios van en este lienzo maestro.

- Nodo "esqueleto de historia": núcleo, deseo e impedimento, eventos clave del arco, biografía de cinco elementos, límites de capacidad/costo, manera de hablar, diseño de aparición, estructura de tres actos.
- Nodo "escaleta por episodio" o nodos agrupados por episodio: tratamiento de la fuente, objetivo/impedimento/elección/resultado, cambio emocional, información nueva y brecha de conocimiento entre público y personajes, expectativa de cierre.
- Nodo "registro de decisiones de adaptación": fundamento de recortes globales, origen de pistas y ubicación de siembra/descubrimiento, puntos de distribución aplicables.
- Nodo "decisiones de método narrativo": tipo principal/auxiliar, compases de segmento elegidos, cambios de relación o poder, acciones concretas de actuación, intención sonora y plantillas descartadas con motivo; sin solo etiquetas de tipo.
- Actualiza los nodos existentes correspondientes y conserva la ubicación real de los nodos según [Operación de lienzo](canvasOperations.md).

La escaleta por episodio incluye como mínimo:

| Episodio | Título | Alcance de fuente | Función dramática | Núcleo de escena | Tratamiento de fuente y razón | Cierre y expectativa/cierre |
|---|---|---|---|---|---|---|
| Entero único | Título del episodio | Capítulo/párrafo real | Papel del episodio | Conflicto y cambio principales | Conservar/comprimir/fusionar/borrar | Expectativa siguiente o cobertura del final |

Con muchos episodios, escribe primero el panorama general y después desarrolla el primero, los de final de acto, el de clímax y los que designe el usuario; el panorama sigue con una fila por episodio; sin filas de rango que sustituyan a varios episodios.

## Puerta de calidad y confirmación

- El número de episodios es exactamente igual al configurado; sin saltos ni repeticiones; al partir un capítulo en varios episodios, indica qué fragmento usa cada uno.
- Todas las fuentes tienen destino claro, incluido lo borrado; sin capítulos inexistentes ni tramas nuevas sin permiso.
- La motivación y el cambio de los personajes se sostienen; la causalidad de tres actos coherente; cada episodio con avance real y cierre adecuado al proyecto.
- La extensión estimada encaja con la duración objetivo; el registro de recortes coincide con el contenido de los episodios; los giros se rastrean hasta la base sembrada.
- Ubica los problemas con las dimensiones de revisión del método de guion: si deseo e impedimento se sostienen, si las elecciones traen consecuencias, si cada episodio añade información/emoción/relación, si los compases de tipo caen de verdad en episodios y escenas.
- Tras escribir, releé los resultados, revisa estos puntos de forma independiente y muestra al usuario el resumen, los problemas concretos y las sugerencias.
- Espera la aprobación explícita del usuario, indicación de cambio o rehacer; una puntuación o una autoverificación superada no sustituyen la confirmación.
- Una modificación local solo actualiza los episodios, personajes o decisiones afectados; a la vez revisa la continuidad con los episodios vecinos y la línea principal.

Tras confirmar, entra en [Estrategia de adaptación](adaptationStrategy.md).

## Base de la versión antigua

`data/skills/script_execution_skeleton.md`, `data/skills/script_agent_supervision.md`, `data/skills/script_agent_decision.md`.
