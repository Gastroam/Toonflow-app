---
name: v118workflow
description: Fusiona el método de guion de Toonflow v1.1.8,12 tipos de técnica narrativa,11 estilos de arte y los conocimientos de activos, storyboard, prompts de imagen y video, para producir y confirmar novela o guion fase por fase. Mantiene de forma unificada el lienzo de guion, el lienzo de activos y el lienzo de producción de cada episodio; se usa para reproducir el flujo antiguo, producción por episodios o continuaciones; al discutir o editar la propia skill, no inicies producción.
metadata:
  version: "1.1.0"
  displayName: Flujo de producción por episodios v1.1.8
  author: Toonflow
  github: https://github.com/HBAI-Ltd/Toonflow-app
---

# Flujo de producción por episodios v1.1.8

Convierte el "pipeline de guion + pipeline de producción + banco de video" de la versión antigua en las operaciones de lienzo del Toonflow actual. El orden de cada paso es: **leer entradas confirmadas → completar esta fase → guardar en el lienzo designado → releer y verificar → mostrar el resultado → esperar la confirmación del usuario**. El resumen del chat no sustituye el resultado en el lienzo; que la tarea haya arrancado no sustituye el éxito del medio.

Esta skill contiene a la vez los subflujos y el conocimiento profesional necesario. Primero lee la referencia de la fase actual y después, según lo que pida, los métodos generales de `references/knowledge/` y el tipo/estilo elegido; no declares completado rellenando unos resúmenes según la tabla de flujo, ni apliques de una vez todos los tipos y estilos. Las bases de la versión antigua y los criterios de migración están en [Mapa de fuentes](references/sourceMap.md); no llames a la base de datos antigua, a interfaces de escritura XML ni a interfaces dedicadas de sub-agentes; no apliques automáticamente el enrutado de modelos de otros workflows.

La verificación de fase se hace con el [Contrato de entregables por fase](references/sourceMap.md#contrato-de-entregables-por-fase) para cotejar contenido, cantidad, mapa de fuentes y estado. Aquí se conservan los productos centrales de la versión antigua y las dos rutas de producción; el almacenamiento en lienzo, la confirmación paso a paso y la validación de generación son requisitos de migración; que el nombre de fase coincida o que el archivo ya exista no significa que el entregable coincida; tampoco se promete que dos generaciones de IA sean idénticas palabra por palabra o fotograma por fotograma.

## Primero ubica el progreso y los lienzos

1. Confirma el proyecto actual, el objetivo de esta vez del usuario, las entradas existentes y los resultados ya confirmados. Si ya existe un guion completo y cerrado, guárdalo primero tal cual en el nodo oficial del lienzo de guion según los pasos de inicialización; después entra en activos base o producción del episodio objetivo; no deduzcas al revés novelas, tablas de eventos o esqueletos inventados; las continuaciones arrancan desde la primera fase sin confirmar.
2. Lee primero [Inicialización y archivo de proyecto](references/projectSetup.md) y [Ejecución en lienzo](references/canvasOperations.md); verifica herramientas, ubicación de archivos y nodos actuales. Reutiliza la configuración ya confirmada; completa solo lo que falte y afecte al paso actual.
3. Todos los lienzos están en el **espacio de trabajo del proyecto elegido por el usuario**, no en el directorio de instalación de la skill. Estructura por defecto a continuación; los proyectos existentes pueden reutilizar carpetas y nombres confirmados por el usuario, pero se mantiene un lienzo de guion, un lienzo de activos y un lienzo de producción por episodio.

```text
Espacio de trabajo del proyecto/
└─ Lienzos/
   ├─ guion.json
   ├─ activos.json
   └─ episodios/
      ├─ ep001.json
      ├─ ep002.json
      └─ …
```

| Lienzo | Único contenido oficial |
| --- | --- |
| Guion | Configuración del proyecto, índice de fuentes, eventos por capítulo, esqueleto de historia y escaletas por episodio, estrategia de adaptación, guion oficial de cada episodio, índice de rutas de lienzo |
| Activos | Activos base y derivados de la serie, relaciones padre-hijo, ajustes visuales, prompts, imágenes seleccionadas, episodios de uso |
| Episodio N | Fuentes del guion de este episodio / instantánea de trabajo, plan de dirección, tabla de storyboard, nodos de material de referencia, imágenes de storyboard, video, selección y registro de entrega |

Las imágenes del lienzo por episodio son referencias locales al mismo archivo de activos; no son otra biblioteca oficial. Entre lienzos no se puede conectar directamente; primero cambia y lee la salida real del activo y después crea el nodo de referencia en este episodio. Los archivos de material conservan la ubicación devuelta por el anfitrión; no muevas los resultados generados de `assets/` solo por ordenar la carpeta de lienzos.

`addCanvas` actualmente no tiene parámetro de directorio. Debes completar la colocación del árbol de archivos según el [método de archivo de lienzo](references/canvasOperations.md#creación-y-archivo-de-lienzos), redescubrir la ruta/ID real y después rellenar los resultados; no dejes todos los lienzos en la raíz y declares el archivo terminado.

## Flujo principal y puertas de confirmación

Cada fila es una fase independiente; antes de ejecutar, lee la referencia de esa fila y el conocimiento que indique. Los productos ya con confirmación explícita se pueden reutilizar registrando el origen; "omitir" requiere una razón aplicable y la elección explícita del usuario. Si el proyecto no implica adaptación de una obra original, los eventos de capítulo, el esqueleto o la estrategia se pueden acortar u omitir según las entradas existentes; no inventes vivencias de la nada.

| Paso | Subflujo | Dónde cae el resultado y qué confirma esta vez |
| --- | --- | --- |
| 0 | [Inicialización del proyecto](references/projectSetup.md) | Lienzo de guion: configuración, alcance, carpetas e índice de lienzos |
| 1 | [Fuentes y eventos de capítulo](references/sourceEvents.md) | Lienzo de guion: capítulos reales y tabla de eventos; confirmar cobertura de fuentes y hechos |
| 2 | [Esqueleto de historia](references/storySkeleton.md) | Lienzo de guion: núcleo de la historia, arcos de personaje, escaletas, registro de recortes; confirmar el plan de episodios |
| 3 | [Estrategia de adaptación](references/adaptationStrategy.md) | Lienzo de guion: principios y límites de adaptación; confirmar los criterios |
| 4 | [Guion por episodio](references/episodeScript.md) | Lienzo de guion: guion completo del episodio; por defecto, un episodio por confirmación y después se decide cuál sigue |
| 5 | [Extracción de activos base](references/baseAssets.md) | Lienzo de activos: personajes/escenarios/utilería y episodios de aparición; confirmar reutilización, alta y ajustes visuales |
| 6 | [Creación de imágenes de activo](references/generateAssets.md) | Lienzo de activos: prompts e imágenes de los activos base; primero confirmar el plan de generación, después las imágenes adoptadas |
| 7 | [Plan de dirección](references/directorPlan.md) | Lienzo del episodio actual: escenas, estadística de diálogo, emociones, transiciones y notas |
| 8 | [Análisis de activos derivados](references/deriveAssets.md) | Lienzo de activos: lista derivada de este episodio y activos padres; confirmar todo, parte, ajuste u omisión |
| 9 | [Creación de imágenes de activo](references/generateAssets.md) | Lienzo de activos: imágenes derivadas seleccionadas; sin necesidad derivada, registrar la omisión explícitamente |
| 10 | [Tabla de storyboard](references/storyboardTable.md) | Lienzo del episodio actual: escena→fragmento→toma, mapa de activos reales y resultados de verificación |
| 11 | [Anclaje del panel de storyboard](references/storyboardPanel.md) | Lienzo del episodio actual: nodos de texto, referencia e imagen/video según el modo real; confirmar cantidad, duración y conexiones |
| 12 | [Imágenes de storyboard](references/storyboardImages.md) | Lienzo del episodio actual: imágenes de storyboard del modo de primer fotograma; en modo multiparámetro de texto puro se puede omitir, registrando el motivo |
| 13 | [Video y entrega](references/videoProduction.md) | Lienzo del episodio actual: prompts/configuración de video → resultados de generación → selección y entrega; tres puertas de confirmación independientes |

Los pasos 7–13 se repiten por episodio. Al terminar el episodio, deja que el usuario elija cuál sigue; no interpretes "un episodio listo" como "toda la serie lista". Los activos base se pueden completar por lotes según el guion ya confirmado; entre episodios se siguen manteniendo en el mismo lienzo de activos.

## Cómo se usa el conocimiento con el flujo

| Trabajo | Conocimiento obligatorio | Resultado que debe materializarse |
| --- | --- | --- |
| Esqueleto de historia, adaptación, guion por episodio | [Método de guion](references/knowledge/scriptCraft.md) + [Tipos narrativos](references/knowledge/narrativeGenres.md) del tipo de este proyecto | Lienzo de guion: deseo e impedimento del personaje, arco, progresión emocional, liberación de información, giros/pistas y criterios concretos de adaptación |
| Diseño de activos base/derivados y prompts | [Diseño de activos](references/knowledge/assetDesign.md) + [Estilos de arte](references/knowledge/visualStyles.md) del estilo elegido | Lienzo de activos: anclas de identidad del personaje, espacio y luz del escenario, estructura de utilería, diferencias de variante, prompts ejecutables y versión adoptada |
| Plan de dirección y storyboard | [Diseño de planos](references/knowledge/shotCraft.md) + tipo narrativo del proyecto; si implica expresión visual, lee el estilo de arte elegido | Lienzo del episodio: intención del plano, alcance visible de la información, ejes de posición y mirada, ritmo y continuidad, bajados al plan de dirección y a los planos concretos |
| Prompts de imagen de storyboard y validación | [Prompt de imagen](references/knowledge/imagePromptCraft.md) + estilo de arte elegido | Lienzo del episodio: estado del primer fotograma, encuadre/orientación, mapa real de referencias, prompt adaptado al modelo y resultados de verificación |
| Prompts de video y validación | [Prompt de video](references/knowledge/videoPromptCraft.md) + método de representación en video del estilo de arte elegido | Lienzo del episodio: temporal/acción/sonido según el modo elegido, enlace real de referencias, continuidad dinámica y validación tramo a tramo |

El tipo narrativo decide cómo se organizan la información, la emoción y los planos; el estilo de arte decide forma, material, color-luz y representación; se eligen por separado; no tomes "suspenso" por un estilo ni "arcilla" por un tipo de trama. Si el usuario ya eligió, se reutiliza; sin elección, propón una opción razonada según el contenido y tras confirmarla guárdala en la configuración del proyecto.

El conocimiento no es una autorización extra de trama. En la fase de guion se pueden usar métodos de estructura y giro dentro del rango de adaptación permitido por el usuario; una vez cerrado el guion, las técnicas de tipo solo guían la representación de los hechos confirmados; no añadas señuelos rojos, cambies el final, intercambies el orden de hechos ni añadas escenas por tu cuenta. Los ejemplos de estilo tampoco pueden sobrescribir la identidad confirmada del personaje, el mundo de referencia o las imágenes de referencia.

Cuando los métodos generales, las excepciones por tipo y las plantillas históricas de modelo entren en conflicto, satisfaz primero el contenido ya confirmado por el usuario y las capacidades reales de las herramientas actuales y después aplica el método acorde al proyecto. La línea única de ritmo rápido de la versión antigua, las duraciones fijas de plano y las plantillas de tono de piel/altura no se imponen a todos los proyectos; las condiciones de aplicación de drama comercial corto, coro, espacio en blanco y variantes especiales están en cada archivo de conocimiento.

Cada vez escribe en el lienzo correspondiente solo **el método realmente adoptado por este proyecto y sus resultados**: por ejemplo, qué pista se oculta en esta escena, por qué el personaje mantiene el perfil, de dónde viene la luz principal del escenario, qué características no cambian de la imagen padre. No copies todo el documento de conocimiento como nodo; tampoco registres solo "se consultó tal skill" sin decisiones de producción revisables.

## Cómo se confirma cada paso

- Primero escribe el resultado completo y revisable de la fase en el lienzo y verifica con las herramientas que quedó guardado; si el texto es largo, divide por capítulo, episodio o escena sin truncar el contenido oficial. Muestra el resultado con `fitCanvas`.
- En el nodo de texto "registro de fase" del lienzo actual, anota fase/episodio, versión de entradas, IDs de los nodos de salida, resultado de verificación, estado y pendientes. El estado distingue `borrador`, `pendiente de confirmación`, `confirmado`, `generando`, `fallido`, `pendiente de revisión`, `omitido`.
- Muestra el nombre y la ruta relativa del lienzo, el resumen del resultado, las preguntas concretas y el siguiente contenido. Con `askUser` disponible, deja que el usuario elija "confirmar y seguir / ajustar elementos / rehacer este paso"; sin herramienta de pregunta, pregunta en la conversación y espera. Antes de la respuesta del usuario, cierra esta fase; no crees antes nodos de producción de la siguiente fase ni dispares generación de medios.
- Tras la respuesta, registra la decisión. Modifica solo lo que el usuario indique; releé el resultado corregido y confirma; no trates verificación superada, pregunta cancelada, salto de la encuesta, tiempo agotado o silencio como aprobación. "Continuar" solo avanza a la siguiente fase pendiente de confirmación.
- La configuración, los activos o los lotes de generación ya confirmados explícitamente por el usuario siguen vigentes; no pidas la misma autorización otra vez. Si el usuario autorizó de forma explícita lotes de varios episodios en la misma fase, puedes ejecutarlos en ese alcance y mostrarlos de una vez; sin esa autorización, sigue confirmando episodio por episodio; no tomes el objetivo global del proyecto como luz verde a todo el flujo.
- El plan de generación debe incluir modelo/modo real, objeto y cantidad, prompts, referencias, duración/formato/resolución y coste conocido; el coste desconocido se marca como desconocido. Llama la generación solo tras confirmar el alcance del lote actual. Tras un fallo, coteja primero el estado real; los candidatos extra, el cambio de modelo o los reintentos con coste no pueden salir del alcance confirmado.

## Continuaciones, modificaciones y fallos

Cada continuación se guía por el contenido del lienzo y el registro de confirmaciones del usuario; no dependas solo de la memoria del chat. Si un resultado existente falta de confirmación, muestra primero el resultado y complementa la confirmación; no regeneres.

Tras cambiar el upstream, señala el downstream realmente afectado: cambio en el guion → revisa dirección/storyboard/video de este episodio; cambio de versión de activo → revisa storyboard/video que referencian ese activo. Márkalos como pendientes de revisión; conserva los resultados originales y el registro de selección; no rehagas toda la serie automáticamente. Las confirmaciones no afectadas siguen vigentes.

Si faltan fuentes, el directorio no está en su sitio, faltan herramientas o falló la escritura, explica los elementos concretos sin terminar y los pasos de recuperación. No empaquetes como fase completada texto de chat, nodos vacíos, rutas de archivo falsas, salidas viejas ni "tarea ya iniciada". Atiende solo al alcance que el usuario pidió esta vez; solo por consultar o editar la skill no crees proyectos de producción.
