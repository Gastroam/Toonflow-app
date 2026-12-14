# Lista de activos base

Esta fase extrae personajes, escenarios y utilería del guion ya confirmado y crea la lista única de activos de todo el proyecto; no genera imágenes automáticamente.

## Entradas

- El nodo de guion confirmado que entra en esta vez, con su número de episodio y de escena.
- Los activos existentes en el lienzo maestro de activos, sus nombres normalizados, alias, ajustes visuales y estado de confirmación.
- Estilo, época, formato y referencias de personaje o escenario aportadas por el usuario ya confirmados.

## Carga de conocimiento antes de ejecutar

- Lee "base de diseño y registro en lienzo" del [Método de diseño de activos](knowledge/assetDesign.md) y, según la categoría a extraer, los capítulos de personaje, escenario o utilería.
- Lee las reglas comunes y la subsección del estilo ya confirmado de [Estilos de arte y reglas visuales](knowledge/visualStyles.md); sin estilo elegido, propón primero opciones diferenciadas; sin asumir una estética por defecto.
- Escribe el medio concreto, la paleta, los límites de estilo de personaje, las fuentes de luz del escenario y la expresión de material como "acuerdos visuales del proyecto" del lienzo de activos; sin solo registrar un nombre de estilo.

## Método de ejecución

1. Según [Operación de lienzo](canvasOperations.md), releé los lienzos de guion y maestro de activos; primero identifica los activos existentes, después añade los nuevos.
2. Escena por escena, identifica los personajes, lugares y utilería con trama o función visual independientes que aparecen de verdad.
3. Para un mismo personaje con varios apodos, unifica el nombre y registra los alias; homónimos distintos deben diferenciarse explícitamente; sin fusionar solo por cadena de caracteres.
4. La descripción de personaje nuevo incluye apariencia, ropa y temperamento conocidos; información ya explícita como el género es fiel al guion; lo desconocido se marca como pendiente.
5. La descripción de escenario incluye espacio, luz, mobiliario fijo y tono; los estados día/noche del mismo lugar se registran como necesidad de cambio; sin recrear activos base.
6. La descripción de utilería incluye forma, color, material, tamaño o efecto especial; el mobiliario fijo y los genéricos solo se listan aparte cuando afectan a la trama de forma independiente.
7. Cada ítem registra episodios de aparición, números de escena y fuente en el guion; un activo se reutiliza entre episodios; los guiones nuevos solo suman asociaciones y necesidades de variante necesarias.
8. Las elecciones de apariencia sin fundamento se listan como propuestas de diseño, esperando confirmación; sin tomar una conjetura por hecho fijo del guion.
9. Completa para cada ítem la tarjeta de diseño del conocimiento: reconocimiento central, forma de exhibición, hechos y propuestas, alcance aplicable; en personaje, evitar caras iguales; en escenario, disposición legible; en utilería, estructura y función legibles. Aquí solo se escribe diseño; no se inicia generación de imágenes.

## Escritura en el lienzo maestro de activos

Ubicación por defecto: `Lienzos/activos.json` del espacio de trabajo; todo el proyecto mantiene este único lienzo maestro.

- El nodo "índice de activos base" registra categoría, nombre, alcance de aparición y ubicación del nodo de activo real.
- Los nodos de descripción de activos se guardan agrupados por personaje, escenario y utilería; cada activo base tiene un registro único y de referencia sostenida.
- Los acuerdos visuales del proyecto y cada decisión de diseño se guardan en el lienzo maestro; los activos referencian la misma versión del acuerdo; separa hechos del guion, referencias del usuario y propuestas pendientes.
- En activos existentes, actualiza en su sitio las relaciones de aparición y conserva los ajustes visuales confirmados; sin recrear el mismo activo porque entre un episodio nuevo.
- El lienzo de guion guarda la localización de origen de la lista de activos; cada lienzo de producción por episodio solo registra sus referencias; sin copiar una maestra independiente.
- Toda localización de nodos usa los valores reales de las herramientas y se coteja por relectura según [Operación de lienzo](canvasOperations.md).

La lista incluye como mínimo:

| Nombre normalizado/alias | Categoría | Descripción visual y base | Episodio/escena de aparición | Necesidad de cambio | Estado de confirmación |
|---|---|---|---|---|---|
| Nombre único de entidad | Personaje/escenario/utilería | Rasgos conocidos y pendientes | Localización real en el guion | Día/noche, cambio de vestuario, etc. | Pendiente/confirmado |

## Puerta de calidad y confirmación

- Toda la lista sale del guion confirmado de esta vez; sin listar el texto de la trama como activo ni inventar activos que no aparecen.
- Sin omisiones de personajes clave, escenarios y utilería de trama; alias ya unificados; homónimos distintos no fusionados por error.
- Activos base y necesidades de cambio claramente separados; las descripciones sirven al diseño visual posterior; hechos conocidos y propuestas separados.
- Se aplicó el conocimiento de estilo correspondiente; material y forma de exhibición de personaje, escenario y utilería sin mezclar medios incompatibles; decisiones visuales con contenido concreto para confirmar.
- Episodios, números de escena y nodo de guion trazables; los activos existentes reutilizados sin perder ajustes confirmados.
- Tras escribir, releé índice y nodos de activos; revisa cantidades, categorías, duplicados y asociaciones de aparición.
- Muestra activos nuevos, reutilizados, necesidades de cambio y diseños pendientes; espera confirmación explícita del usuario.
- En modificación local del usuario, actualiza solo los activos relacionados y revisa los episodios afectados; sin recrear toda la biblioteca.

Tras confirmar, entra en [Creación de imágenes de activo](generateAssets.md); confirmar la lista no equivale a autorizar generación ni a validar imágenes.

## Base de la versión antigua

`scriptAssetExtraction` en `src/routes/script/extractAssets.ts`, `src/lib/initDB.ts` y `src/lib/fixDB.ts`.
