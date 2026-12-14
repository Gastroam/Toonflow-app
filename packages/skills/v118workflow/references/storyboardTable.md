# Tabla de storyboard por episodio y revisión

Solo se convierte el guion y el plan de dirección ya confirmados en storyboard ejecutable. Operaciones en [canvasOperations.md](canvasOperations.md).

Antes de empezar, lee completo [Conocimiento de diseño de planos, actuación y revisión](knowledge/shotCraft.md) y el tipo confirmado en [Tipos narrativos](knowledge/narrativeGenres.md); releé los métodos de tipo adoptados en el plan de dirección y aplica de verdad a este episodio sus métodos de encuadre/ángulo/movimiento, continuidad espacial, tiempo de diálogo, liberación de información y clasificación de problemas. Cuando implica representación de estilo, consulta solo las entradas confirmadas de [Estilos visuales](knowledge/visualStyles.md); sin convertir los ejemplos del conocimiento en trama nueva.

## Entradas y destino

- El guion oficial sale de `Lienzos/guion.json`; el plan de dirección del lienzo del episodio actual, por ejemplo `Lienzos/episodios/ep001.json`.
- Los activos disponibles y las imágenes confirmadas salen de `Lienzos/activos.json`; coteja referencias de nodo reales, estado base y derivado.
- La tabla de storyboard completa, los problemas de revisión y el registro de confirmación se guardan en el lienzo del episodio actual; aquí no se modifica el guion oficial ni se generan medios.
- Si faltan entradas que afecten a la ejecución posterior, registra el hueco y vuelve a la fase correspondiente; sin inventar IDs de activo ni tomar una imagen faltante por existente.

Cuando el usuario ya eligió generación parcial u omisión de derivados, distingue con las [reglas de transferencia de derivados](deriveAssets.md#transferencia-tras-generación-parcial-u-omisión) las imágenes disponibles y los estados no generados. Puedes conservar el borrador completo de storyboard y los estados necesarios, pero las referencias solo se rellenan con la versión realmente usable; las tomas afectadas se marcan pendiente de material; sin juzgar todo el borrador como listo para producción; sin reiniciar en secreto la generación omitida.

Las capacidades del modelo se pueden consultar con `node:getConfig` de un nodo de video existente. Sin capacidad todavía consultable, escribe el borrador con el criterio de15 s y márcalo "pendiente de verificación de modelo"; sin crear un lote completo de nodos de medio solo para mirar parámetros; antes de pasar a nodos de producción hay que completar la confirmación de modelo/modo; si aparece un conflicto de duración o límite de referencias, corrige los storyboard afectados y vuelve a confirmar.

## Método de división

1. En el orden del guion confirmado, cubre escenas y eventos clave; materializa los momentos emocionales, anclas de coherencia y transiciones confirmadas del plan de dirección en tomas.
2. Divide en fragmentos por giro emocional, tramo de acción o cambio de hablante; el techo de cada fragmento es el menor entre los15 s de v1.1.8 y el techo actual del modelo.
3. Al reproducir el SOP de v1.1.8, estima por defecto con4 caracteres/s de la capa de ejecución y después añade las pausas necesarias y unos márgenes totales de1 s según el criterio de revisión antiguo. Los3/2 caracteres/s del conocimiento de planos son un método opcional de actuación lenta; si el usuario ya tiene requisitos de velocidad/actuación, se reutilizan; si no, primero muestra su impacto en duración de toma y número de fragmentos y confirma; sin cambiar el criterio por defecto en silencio. Si de verdad no cabe el texto, hay que reportarlo y ajustar el plan; sin borrar palabras ni ignorar pausas para meterlo a la fuerza.
4. Con diálogo largo o VO de más de20 caracteres en el mismo fragmento, prioriza partir el plano continuo por pausa semántica y cambiar encuadre/ángulo; se puede usar un plano de reacción del oyente para sostener el sonido.
5. Las unidades semánticas que no se pueden cortar se conservan completas y se sostienen con progresión de acción o movimiento; si supera la capacidad del fragmento, redibuja el fragmento; sin arrastrar tiempo estático.
6. Elige encuadre, ángulo de observación y movimiento según la información que deba entregar esa toma; define rango de recorte, inicio, trayectoria y fin; la descripción de imagen escribe acciones visibles, posturas, expresiones y cambios de estado; la apariencia inherente del personaje la asume el activo confirmado.
7. Por escena, establece referencias de izquierda/derecha, delante/detras, orientación, línea de mirada y objeto en mano; en movimientos y cruces de eje, escribe la base del cambio. Conserva el destino comprensible de los personajes presentes en tomas o fragmentos adyacentes; el primer plano no mete a todos a la fuerza; en fragmentos adyacentes, aclara la continuación de acción, emoción, mirada o sonido.
8. Diálogo, OS, VO, avisos del sistema y texto de pantalla que haya que transmitir se conservan palabra por palabra, indicando la fuente; sin añadir diálogos ni trama fuera del guion.
9. Los efectos se escriben según necesidad con sonido de entorno y de acción concretos; sin añadir música por tu cuenta; reutiliza la imagen de escena; sin escribir luz-sombra en conflicto con ella.

## Formato de salida

Se organiza como "escena → fragmento → toma"; las referencias de activo van a nivel de fragmento; usa los identificadores reales de lienzo/nodo del anfitrión actual.

```markdown
## Escena1: Nombre de locación ｜ Personajes: PersonajeA, PersonajeB
### Fragmento1 (≈10 s)
Activos referenciados: PersonajeA, PersonajeB, escenario
Referencias de activo: las referencias reales de lienzo/nodo correspondientes
| N.º | Descripción de imagen | Duración | Encuadre | Movimiento | Diálogo | Efectos |
|---|---|---|---|---|---|---|
```

Orientación, relaciones espaciales y acción van en la descripción de imagen; sin columna independiente que la versión antigua ya eliminó.
La duración de cada toma es un valor numérico; la duración del fragmento es la suma de sus tomas; numeración de tomas continua y límites de escena claros.
Un mismo personaje en un fragmento adopta el estado base o derivado acorde a la trama; sin confundir estados padre-hijo por dos personas.

En la nota de storyboard existente de este episodio, completa las bases de diseño necesarias: por qué un plano clave elige ese encuadre/movimiento, qué información existente sabe o aún no sabe el espectador en esa toma, cómo se manifiesta el compase de tipo, caracteres del diálogo largo y estimación de velocidad/pausa, base espacial y puntos de cambio por escena, del estado final del fragmento al estado inicial del siguiente. Los estados finales no generados se marcan como planificación; son notas legibles; sin añadir campos de schema de herramienta; sin cambiar la estructura de tabla de siete columnas.

## Revisión tras escribir

1. Relee la tabla de storyboard real del lienzo y contrasta con guion oficial, plan de dirección y fuentes de activo; sin revisar solo el resumen del chat.
2. Comprueba diálogo sin borrados ni cambios, cobertura total de eventos de escena, orden correcto y campos obligatorios de cada toma completos.
3. Comprueba referencias de activo reales, asociación correcta de personajes y escenarios reconocibles, uso de estado derivado acorde a trama y sin imágenes disponibles ficticias.
4. Según el conocimiento de planos, revisa suma de tomas, techo de fragmento, capacidad de diálogo, ritmo de actuación y continuidad espacial/de acción; los ítems que violan la capacidad de ejecución deben señalarse explícitamente; sin tomar las heurísticas antiguas de toma de8 s/plano largo de12 s por garantía del modelo actual.
5. El reporte solo lista problemas; localiza ítem por ítem por severidad (alta/media/baja) con escena/fragmento/número de toma, junto al texto o referencia real, impacto y sugerencia de corrección; escribe el reporte en este episodio; sin modificar por tu cuenta el guion confirmado. El panorama antiguo A/B/B/C/D es opcional; no sustituye evidencia ni confirmación del usuario.

## Punto de confirmación

Muestra la tabla de storyboard y el reporte de problemas al usuario; registra el alcance concreto de "aprobado / corrección indicada / rehacer".
Tras corregir, releé y verifica la parte afectada; tras confirmar el usuario, guarda el registro y detente en esta fase.
Sin confirmación de la tabla, no crees lotes de medios ejecutables; no inicies generación de imágenes de storyboard ni de video.
El origen y las diferencias con la estructura antigua de tabla están en [sourceMap.md](sourceMap.md).
