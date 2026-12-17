# Producción por episodios (metodología especializada)

> Técnicas episódicas destiladas del antiguo pipeline v1.1.8, integradas como metodología especializada dentro de la coordinación general de `workflow` (no son una segunda coordinación). Se aplican cuando el encargo es una serie o producción por episodios; las producciones únicas no las necesitan. El texto completo histórico queda en el historial Git del repositorio.

## Cuándo aplica

- Serie con personajes/escenarios recurrentes, episodios continuados o continuación de un proyecto ya iniciado.
- Producciones únicas: no cargar esta metodología; la continuidad se lleva en los documentos del propio proyecto.

## Estructura de lienzos para series (opción organizativa, no obligación)

Cuando el volumen lo justifica (varios episodios con activos compartidos), tres lienzos con contenido oficial separado evitan que todo se repita en cada episodio:

| Lienzo | Contenido oficial único |
|---|---|
| Guion | Configuración del proyecto, índice de fuentes, eventos por capítulo/oficio, esqueleto de historia con arcos, escaletas por episodio, estrategia de adaptación, guion oficial de cada episodio, registro de estado por fase |
| Activos | Activos base y derivados de la serie (relaciones padre–hijo), ajustes visuales y prompts, imágenes adoptadas, índice de episodios en que aparece cada activo |
| Episodio N | Fuentes instantánea de este episodio, plan de dirección, tabla/storyboard de planos, nodos de referencia, imágenes/video propios y registro de entrega |

Entre lienzos no se conectan nodos directamente: se lee la salida real del activo origen y se crea la referencia en el lienzo destino. Las imágenes de referencia de un episodio apuntan al mismo fichero de activos; no son una segunda biblioteca.

Proyectos existentes reutilizan su estructura confirmada; esta estructura es la opción por defecto para series nuevas, no una migración forzada.

## Técnicas que se conservan

- **Tipo narrativo y estilo visual se eligen por separado**: el tipo decide organización de información/emoción/planos; el estilo decide forma, material, color-luz y representación. «Suspenso» no es un estilo ni «arcilla» es un tipo de trama. Si el usuario ya eligió, se reutiliza; si no, se propone una opción razonada y se guarda en la configuración del proyecto.
- **Esqueleto y escaletas antes del guion por episodio**: núcleo de historia, arcos de personaje, deseo/impedimento, progresión emocional, liberación de información y plan de episodios. En adaptaciones, estrategia con principios y límites explícitos (qué se puede cambiar y qué no); sin obra original, esta parte se acorta u omite según las entradas — nunca se inventan vivencias.
- **Activos padre–hijo**: todo activo derivado (variante de vestuario, escenario dañado, utilería) declara su activo padre y qué cambia respecto a él; el índice de apariciones por episodio mantiene la reutilización y evita regenerar lo ya adoptado.
- **Registro de estado por fase y episodio**: cada resultado lleva estado (`borrador`, `pendiente de confirmación`, `confirmado`, `generando`, `fallido`, `pendiente de revisión`, `omitido`), versión de entradas, IDs de salida y pendientes. La continuación se guía por el lienzo y este registro, no por la memoria del chat; lo ya confirmado no se vuelve a pedir.
- **Marcado de afectados aguas abajo**: al cambiar algo confirmado en origen (guion, versión de activo), se señalan solo los resultados dependientes realmente afectados como `pendiente de revisión`; las confirmaciones no afectadas siguen vigentes y no se rehace la serie.
- **Lotes de generación con alcance explícito**: plan con modelo/modo real, objeto y cantidad, prompts, referencias, duración/formato/resolución y coste conocido (el desconocido se marca como tal). La generación solo tras confirmar el alcance del lote; reintentos, cambios de modelo o candidatos extra quedan fuera de ese alcance sin nueva autorización.
- **Un episodio listo no es la serie lista**: al cerrar un episodio se deja elegir cuál sigue; los activos base se completan por lotes según el guion confirmado.

## Lo que no se conserva

Las puertas de confirmación paso a paso como cadencia general (hoy rige la cadencia única de `workflow`: confirmar decisiones reales, ejecutar en cadena lo autorizado), las duraciones fijas por plano/episodio, las plantillas históricas de tono/altura, y cualquier referencia a la base de datos o interfaces de la versión antigua. Nada de esto se aplica automáticamente a producciones no episódicas.
