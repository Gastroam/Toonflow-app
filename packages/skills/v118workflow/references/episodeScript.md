# Guion por episodio

Esta fase escribe guion producible episodio por episodio; los guiones oficiales de todos los episodios se guardan unificados en el lienzo maestro de guion.

## Entradas

- Configuración del proyecto, esqueleto de historia, escaleta por episodio y estrategia de adaptación ya confirmados.
- El texto original y los eventos del episodio actual, y el guion confirmado del episodio anterior y el estado final de los personajes.
- El número de episodio a procesar en esta vez; el guion existente de este episodio, las observaciones del usuario y el registro de confirmación.

## Obligatorio antes de ejecutar

- Es obligatorio leer "emoción, acción y diálogo por episodio", "plantillas de resultado rellenables directamente" y "método de revisión y clasificación de problemas" de [Método de guion](knowledge/scriptCraft.md); y releer las decisiones de brecha de información/giro ya adoptadas para este episodio.
- Es obligatorio leer las reglas generales de [Tipos narrativos](knowledge/narrativeGenres.md) y el tipo principal/auxiliar usado en este episodio. Convierte sus compases, actuación, liberación de información, sonido y prohibiciones en escenas reales; sin solo escribir "se adopta el estilo de tal tipo".

## Método de ejecución

1. Según [Operación de lienzo](canvasOperations.md), releé las entradas y el progreso actual; localiza el episodio designado que aún hay que escribir o modificar.
2. Céntrate en un episodio cada vez; extrae su fuente, función dramática, núcleo de escena, decisiones de recorte y punto de cierre; el episodio final cierra según el final confirmado; sin inventar gancho del siguiente.
3. Enlaza tiempo, lugar, relaciones de personajes, apariencia y estado de utilería clave del episodio anterior; no regeneres todos los guiones ya terminados.
4. Organiza escenas concretas de modo que acción, diálogo y cambio de escena impulsen la trama; la descripción psicológica se convierte en conducta representable o OS/VO necesarios.
5. Escribe número de escena, locación, tiempo/int-ext, personajes de la escena, acción y expresión, diálogo, sonido necesario y transición.
6. Estima la duración según la configuración; unas150 palabras/minuto solo sirve de referencia para diálogo; acción y pausas se computan aparte; la conversión de caracteres no es medición real.
7. Revisa la información nueva de este episodio, el cambio de conflicto y la expectativa de cierre; el diseño técnico de planos se deja a las fases posteriores de dirección y storyboard.
8. Al modificar este episodio, actualiza solo lo indicado y coteja el enlace con el episodio anterior y con la escaleta del siguiente.
9. En escenas de acción, define objetivo/impedimento/elección/resultado; en escenas cotidianas, de transición y de espacio en blanco, registra la función real de relación, tiempo, información o emoción; sin forzar impedimento y elección. Elige el canal de expresión emocional y escribe acciones actuables; revisa la superficie del diálogo frente a la intención real, quién sabe qué y cuándo se libera la información; conserva los silencios y lo cotidiano con función de tipo.

## Escritura en el lienzo de guion

Ubicación por defecto: `Lienzos/guion.json` del espacio de trabajo; un nodo oficial claramente localizable por episodio.

- Título de nodo sugerido: "Guion ep001｜título del episodio"; el título del cuerpo conserva obra, número y título del episodio.
- Si el episodio ya tiene nodo, modifícalo en su sitio; no crees un episodio nuevo confundiendo "versión revisada" o "versión cerrada" con uno nuevo.
- El nodo de guion confirmado es la fuente de producción de ese episodio; después `Lienzos/episodios/ep001.json` registra su ubicación real de origen.
- Esta fase no mueve el guion oficial al lienzo por episodio ni crea biblioteca de activos nueva por episodio.
- En el mismo lienzo, el nodo de texto "decisiones creativas ep001" guarda los compases de tipo, emoción/cambio de información por escena, cobertura de pistas, distancia/poder de relaciones, sonidos clave y base de estimación; cita las decisiones existentes; sin meter análisis ni parámetros de plantilla en el cuerpo del guion.
- El guion oficial materializa esas decisiones como acción, diálogo, silencio, sonido necesario y transición; el plan de dirección por episodio posterior lee las decisiones creativas y después diseña planos; sin rearmar la trama solo con la etiqueta de tipo.

El cuerpo del guion contiene como mínimo:

```text
Obra EP001: título del episodio
Duración objetivo / formato / estilo
Sinopsis: conflicto principal, giro clave y cambio emocional de este episodio
1-1 Nombre de escena Día/Int
Personajes: quienes aparecen de verdad en la escena
△ Entorno concreto, acción, expresión y utilería necesaria
Personaje: diálogo
OS/VO: monólogo interior o voz en off necesarios
Transición y siguiente escena; punto de cierre del episodio
```

## Puerta de calidad y confirmación

- El episodio actual es coherente con la escaleta y la estrategia confirmadas; sin añadir, omitir ni reescribir otros episodios por tu cuenta.
- Número de escena, personajes, tiempo y lugar claros; la acción es representable; el diálogo conserva el tono del personaje; sin saltos de trama sin fundamento.
- La duración estimada encaja con el objetivo; continuidad de personajes, utilería y estados entre episodios; sin omisiones en transiciones y sonidos necesarios.
- Coteja el cuerpo con los puntos concretos del tipo leído: por ejemplo, en comedia si hay preparación/payoff/reacción; en suspenso si las pistas son rastreables; en ternura si el cuidado se cobra con acción; sin solo verificación de formato genérica.
- Tras escribir, releé el cuerpo completo y comprueba que no quedó truncado y que el nodo pertenece bien; después muestra el resumen y los problemas del episodio.
- Al terminar cada episodio, espera la confirmación explícita del usuario antes de avanzar al siguiente o a la fase downstream; con autorización de lote existente, ejecuta en su alcance.
- No tomes notificación de finalización, silencio del usuario ni autoverificación superada como confirmación.

El guion confirmado puede entrar en [Lista de activos base](baseAssets.md); los demás episodios continúan este flujo según el alcance ya autorizado.

## Base de la versión antigua

`data/skills/script_execution_script.md`, `data/skills/script_agent_decision.md`, `src/agents/scriptAgent/index.ts`.
