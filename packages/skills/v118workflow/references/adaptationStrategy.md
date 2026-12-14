# Estrategia de adaptación

Esta fase convierte el esqueleto de historia ya confirmado en criterios de selección y principios de expresión que el guionista pueda seguir directamente.

## Entradas

- Configuración del proyecto, eventos de capítulo, esqueleto de historia y escaleta completa ya confirmados.
- Los requisitos del usuario sobre fidelidad al original, rango modificable, estilo, personajes, final y público objetivo.
- La estrategia de adaptación y los registros de confirmación existentes; conserva las decisiones que siguen vigentes.

## Obligatorio antes de ejecutar

- Es obligatorio leer "criterios de adaptación y mundo de referencia", "brecha de información, ganchos y giros" y "método de revisión y clasificación de problemas" de [Método de guion](knowledge/scriptCraft.md); si hace falta, vuelve a los métodos de personajes y densidad.
- Es obligatorio leer las reglas generales y los tipos principal/auxiliar confirmados de [Tipos narrativos](knowledge/narrativeGenres.md) y usar sus métodos de liberación de información, actuación, sonido y espacio en blanco para concretar la conversión de soporte; no basta con comprimir diálogos.

## Método de ejecución

1. Según [Operación de lienzo](canvasOperations.md), releé esqueleto, eventos y estrategia existente; primero comprueba si las confirmaciones previas están completas.
2. Destila3–5 principios centrales de adaptación; en cada uno: prioridad, guía positiva y límite que no se cruza.
3. Los principios deben servir al núcleo de la historia, la motivación del personaje y el arco confirmado; sin "reforzar el ritmo" genérico en vez de acciones concretas.
4. Convierte la narración, la descripción psicológica y la información de fondo del original en acciones visibles, situaciones, diálogo necesario o OS/VO breves.
5. Lista lo que se va a borrar, comprimir o fusionar, con razón e impacto en la línea principal; alínealo ítem por ítem con las decisiones del esqueleto.
6. Diseña la presentación gradual del mundo de referencia: cuándo aparece cada ajuste clave, quién lo introduce, cuánto debe saber el espectador en ese momento.
7. Conserva la coherencia del lenguaje, la conducta y el reconocimiento visual del personaje; considera formato, duración y el grado realizable por generación IA.
8. Si el usuario pide fidelidad al original, solo hace las conversiones de soporte permitidas; lo que implique ajustes nuevos, fusión de personajes o cambio de final se lista aparte como pendiente de confirmación.

## Escritura en el lienzo de guion

Ubicación por defecto: `Lienzos/guion.json` del espacio de trabajo; la estrategia comparte lienzo con todos los guiones.

- Actualiza el nodo "estrategia de adaptación" con los principios centrales, decisiones de recorte, presentación del mundo de referencia y restricciones de expresión visual.
- Los criterios se bajan según la plantilla del conocimiento a capítulo/escena de origen, tres densidades o función del tipo, forma sustituta y personajes/pistas afectados; el mundo de referencia escribe primera aparición, evidencia en acción, grado de explicación, personaje ancla, punto de vista del espectador y complementos posteriores.
- Actualiza el nodo "decisiones de método narrativo" registrando compases emocionales elegidos, brecha de conocimiento, acción clave/subtexto, espacio en blanco e intención sonora; las interacciones complejas conservan el objetivo de trama; el plan de generación se confirma aparte según la capacidad actual.
- Si una modificación afecta al esqueleto confirmado, marca primero el conflicto concreto y explica qué nodo ajustar; no sobrescribas el esqueleto en silencio.
- Separa las decisiones nuevas pendientes de confirmación de los principios confirmados, para que el guionista posterior no las confunda.
- Lectura y escritura de nodos y localización según [Operación de lienzo](canvasOperations.md).

Plantilla de principios centrales:

| Prioridad | Principio | Ejecución concreta | Límite negativo |
|---|---|---|---|
| Alta/media/baja | Problema de adaptación que resuelve | Personaje, escena o forma de expresión correspondiente | Contenido que no se puede borrar ni cambiar |

Plantilla de criterios: `fuente → conservar/comprimir/fusionar/borrar → razón → impacto en línea principal y arco → episodio correspondiente`.

## Puerta de calidad y confirmación

- Cada principio tiene ejecución concreta y límite, y no contradice los requisitos del usuario.
- El contenido marcado para conservar en el esqueleto no lo borró la estrategia por su cuenta; los criterios nuevos listan conflicto y alcance de impacto.
- La explicación del mundo de referencia sale natural de la trama; sin ajustes necesarios que dependan de bloques largos de explicación.
- Conducta del personaje, tono emocional, pistas y giros coherentes con el esqueleto; sin romper la causalidad por buscar emoción.
- Contrasta con el método y las prohibiciones del tipo leído: comprueba que los recortes no borraron preparación necesaria, repeticiones de vida cotidiana, silencios, reacciones clave o coste humano; cada sustitución sigue cumpliendo la función de la escena original.
- La disposición de imagen y diálogo respeta el formato y la duración por episodio confirmados; sin asumir solo vertical o forma fija de corto.
- Tras escribir, releé la estrategia y revisa su correspondencia concreta con el esqueleto; después muestra el resumen y las decisiones pendientes.
- Espera la confirmación explícita del usuario antes de guionar; ante cambios, atiende solo los principios indicados y su contenido afectado.

Tras confirmar, entra en [Guion por episodio](episodeScript.md).

## Base de la versión antigua

`data/skills/script_execution_adaptation.md`, `data/skills/script_agent_supervision.md`, `data/skills/script_agent_decision.md`.
