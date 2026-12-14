# Inicialización y archivo de proyecto

La entrada es el objetivo del usuario, la novela/historia/guion existente, el proyecto actual y el directorio de lienzos. La salida se escribe en el único lienzo de guion; esta fase confirma el alcance y el destino del proyecto; no genera trama ni medios.

## Confirmar el alcance de producción

Primero lee los archivos reales y los lienzos existentes; completa solo lo aún no explícito: nombre del proyecto, número total de episodios, episodios de esta vez, duración por episodio, alcance de fuentes, formato, tipo de historia y estilo de arte. Los capítulos del original deben existir; "capítulos 1–10" no se puede ejecutar directamente sobre una entrada que solo tiene8. Cuando el usuario no sepa cómo dividir en episodios, lee primero el resumen de la fuente y ofrece un plan con fundamento para que elija.

Los puntos de pago solo se confirman si el usuario planea drama comercial corto; en otros proyectos se escribe "no aplica". Los150 caracteres/minuto es una estimación gruesa de planificación de guion de la versión antigua; no garantiza duración; el storyboard de rodaje necesita recalcula con diálogos, pausas y acciones. Si ya existe guion, solo coteja su alcance, integridad y estado de cierre; no obligues a completar la fase de adaptación.

Para modelos de imagen/video, registra primero las elecciones existentes del usuario; antes de la primera generación, coteja las capacidades reales del nodo actual y confirma los parámetros; no presupongas proveedor ni impongas Seedance. Si solo hace falta guion o activos, no arranques las fases de producción posteriores que no tengan relación.

## Elegir el conocimiento que usará este proyecto

Lee las instrucciones de selección y los artículos acordes a la intención del usuario en [Tipos narrativos](knowledge/narrativeGenres.md) y [Estilos de arte](knowledge/visualStyles.md). La versión antigua los usaba como manual de dirección y manual de arte; esta skill también los registra por separado: el tipo narrativo se ocupa de liberación de información, ritmo, actuación y objetivo de los planos; el estilo de arte de forma, material, color, luz y textura dinámica.

Si ya hay tipo o imagen de referencia especificada, se reutiliza; no pidas al usuario elegir otra vez de los presets. Para recomendar, explica la razón con escenas concretas de la fuente; por ejemplo, suspenso usa información local y pistas rastreables; arcilla usa textura manual y arranques-paradas con peso; plantea el tipo/estilo principal y las direcciones auxiliares necesarias y espera la confirmación. Los tipos o estilos personalizados usan el método general más cercano y escriben el punto de desvío; no finjas que la biblioteca vieja trae ese preset.

En "configuración del proyecto" guarda `tipo narrativo y sus entradas de conocimiento / estilo de arte y sus entradas de conocimiento / puntos realmente adoptados / anulaciones personalizadas del usuario / restricciones de plantilla antigua no aplicables`. Las fases siguientes leen estas decisiones y después toman del archivo de conocimiento los métodos concretos de la fase; elegir estilo no autoriza a rediseñar la apariencia de activos existentes.

## Crear el directorio de lienzos

Primero lee [Ejecución en lienzo](canvasOperations.md) y lista los lienzos y carpetas existentes. Por defecto `Lienzos/guion.json`, `Lienzos/activos.json`; los lienzos por episodio van según el progreso real a `Lienzos/episodios/ep001.json`; no precrees todos los episodios.

- Reutiliza lienzos existentes con el uso correcto; si hay homónimos con contenido distinto, verifica primero; no sobrescribas.
- En un proyecto nuevo, crea los dos lienzos vacíos de guion y activos; si solo se hace el guion esta vez, el de activos se puede crear en la fase de activos. Crea uno por uno, registra los IDs devueltos; no cambies en paralelo.
- Cuando las herramientas actuales no permiten crear o mover coordinadamente lienzos dentro de un directorio, lista primero la posición actual y la objetivo de los lienzos vacíos creados y pide al usuario crear el directorio y colocarlos con el árbol de archivos del espacio de trabajo. Di que la limitación viene de la capacidad actual de las herramientas; tras la respuesta del usuario y reabrir el lienzo objetivo, coteja la lista de archivos y los IDs.
- El mismo paso de archivo aplica al entrar por primera vez a la producción de cada episodio. Mientras la colocación no termine, no empieces a rellenar ese lienzo ni escribas el estado de archivo como completado. No juntes el JSON del lienzo con `write`; no pongas barras en `addCanvas.name`.
- Los archivos de material los guarda el anfitrión en la ubicación devuelta. `Lienzos/activos.json` es el lienzo de gestión de activos, no el directorio de imágenes generadas; no muevas archivos de `assets/` para imitar la jerarquía de carpetas del lienzo.

## Entregables del lienzo

Crea o actualiza los siguientes nodos de texto en el lienzo de guion:

| Nodo | Contenido |
| --- | --- |
| Configuración del proyecto | Nombre de la obra, tipo/ruta de entrada, alcance de fuentes, episodios totales y de esta vez, duración objetivo, formato, estilo narrativo/de arte y conocimiento adoptado, restricciones comerciales aplicables |
| Índice de lienzos | Uso, ruta relativa real, último ID del lienzo; se añade cuando exista el lienzo por episodio; sin IDs inventados |
| Registro de fase | Alcance de esta vez, fases existentes/base de confirmación, punto de parada actual, material pendiente, siguiente paso |

Cuando ya existe un guion completo y cerrado en archivo externo o en el chat, tras colocar el directorio, **escríbelo tal cual en el nodo de texto oficial por episodio del lienzo de guion**, registrando el origen original y la base de cierre del usuario, y después releé el cuerpo completo. Si ya existe el nodo oficial correspondiente, coteja y reutiliza. Esta rama no reescribe el guion, no exige completar el esqueleto y no vuelve a confirmar el contenido de cierre ya explícito del usuario; los episodios fuera del alcance de esta producción no arrancan downstream.

Escribe con las funciones de nodo; después releé configuración e índice y confirma que las rutas existen de verdad y que no mezclaste producción de varios episodios en un solo lienzo. Muestra configuración, directorio y siguiente paso para que el usuario confirme. Tras confirmar, con entrada de novela se entra en [Fuentes y eventos de capítulo](sourceEvents.md); con guion completo ya cerrado, tras asentar el nodo oficial se entra en [Activos base](baseAssets.md) o la fase de producción designada.

Fuente: v1.1.8 `data/skills/script_agent_decision.md`, `src/routes/project/addProject.ts`. La organización de lienzos y carpetas es la convención de migración de esta skill, no la estructura de almacenamiento antigua.
