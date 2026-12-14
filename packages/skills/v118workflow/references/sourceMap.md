# Origen antiguo y migración actual

La fuente fija es [Toonflow-app v1.1.8](https://github.com/HBAI-Ltd/Toonflow-app/tree/cd3e7c4e83963bea255be2e621eb78d2cd1c2188); se verificó el commit al que desrefiere la etiqueta `cd3e7c4e83963bea255be2e621eb78d2cd1c2188`. Las rutas siguientes son relativas a ese commit; no se citan versiones posteriores haciéndose pasar por el flujo antiguo. Ejecutar la tarea no exige leer estas fuentes en la red cada vez; esta skill ya asentó los métodos necesarios.

## Fuentes de los subflujos

| Referencia de esta skill | Archivo fuente de v1.1.8 |
| --- | --- |
| projectSetup | `data/skills/script_agent_decision.md`; `src/routes/project/addProject.ts` |
| sourceEvents | `src/routes/novel/event/generateEvents.ts`; `src/utils/cleanNovel.ts`; el prompt de eventos de capítulo de `src/lib/initDB.ts` |
| storySkeleton | `data/skills/script_execution_skeleton.md`; `data/skills/script_agent_supervision.md` |
| adaptationStrategy | `data/skills/script_execution_adaptation.md`; `data/skills/script_agent_supervision.md` |
| episodeScript | `data/skills/script_execution_script.md`; `src/agents/scriptAgent/index.ts` |
| baseAssets | `src/routes/script/extractAssets.ts`; los prompts de extracción de activos de `src/lib/initDB.ts` y `src/lib/fixDB.ts` |
| generateAssets | `src/routes/assetsGenerate/polishAssetsPrompt.ts`, `generateAssets.ts`; `data/skills/art_skills/{estilo}/art_prompt/art_character.md`, `art_scene.md`, `art_prop.md`; `data/skills/production_execution_generate_assets.md`; `src/routes/production/assets/batchGenerateAssetsImage.ts` |
| directorPlan | `data/skills/production_execution_director_plan.md` |
| deriveAssets | `data/skills/production_execution_derive_assets.md` |
| storyboardTable | `data/skills/production_execution_storyboard_table.md`; `data/skills/production_agent_supervision.md` |
| storyboardPanel | `data/skills/production_execution_storyboard_panel.md`; `data/skills/production_skills/storyboard_prompt_techniques.md` |
| storyboardImages | `data/skills/production_execution_storyboard_gen.md`; `src/routes/production/storyboard/batchGenerateImage.ts` |
| videoProduction | `src/routes/production/workbench/generateVideoPrompt.ts`, `generateVideo.ts`, `batchGenerateVideo.ts`, `selectVideo.ts`; los prompts de modelo/modo de `data/modelPrompt/video/` |

Entrada maestra de decisiones de guion antigua: `data/skills/script_agent_decision.md`. Entrada maestra de decisiones de producción antiguas: `data/skills/production_agent_decision.md`. Implementación real antigua: `src/agents/scriptAgent/`, `src/agents/productionAgent/`.

## Contrato de entregables por fase

La coherencia se juzga con las mismas entradas ya confirmadas, alcance, storyboard y modos realmente admitidos; se coteja estructura del producto, fidelidad del contenido, cantidad, mapeo y estado de uso. El modelo generador hace elecciones creativas; incluso la skill de ejecución antigua decía que el storyboard no persigue una única solución; no se garantiza que guion, prompt o medios regenerados sean idénticos palabra por palabra o fotograma por fotograma.

| Fase | Producto efectivo de v1.1.8 | Contrato que debe conservar el lienzo actual |
| --- | --- | --- |
| Eventos de capítulo | Un resumen de siete campos por capítulo, guardado en `o_novel.event` correspondiente | Lienzo de guion, una fila por capítulo: capítulo, personajes, evento central, relación de línea principal, densidad, segundos, etiqueta de emoción; los detalles van aparte; sin cambiar el número de filas del resumen |
| Esqueleto de historia | Núcleo, arco, tres actos, reparto en N episodios y recortes | Exactamente N episodios de panorama; cada uno con fuente y criterios rastreables; el número de capítulos no es el de episodios |
| Estrategia de adaptación | Principios, criterios y presentación del mundo basados en eventos y esqueleto | Cuerpo de estrategia independiente que pueda restringir la creación posterior de este episodio; sin sustituirlo por título o resumen |
| Guion por episodio | Un `scriptItem` completo cada vez, actualizando el guion oficial por proyecto y nombre de episodio | Un cuerpo completo por episodio; fuente, alcance y continuidad con el estado del episodio previo; la revisión actualiza en sitio y no se convierte en episodio nuevo |
| Activos base | Entidades personaje/escenario/utilería y su asociación de aparición en el guion; los prompts de pulido se generan aparte | Lienzo de activos: entidad única, nombre/alias, categoría, descripción, episodios/escena de aparición, referencia de nodo real; la lista no hace de imagen |
| Plan de dirección | Tabla de escenas de seis columnas, notas por escena, tabla de transiciones necesarias | Cobertura de escenas, líneas/caracteres de diálogo, emoción0–10 y tono completos; sin desglose de planos antes de tiempo |
| Derivados e imágenes | Registros padre-hijo, descripción de cambio y resultados de generación independientes | Cada variante con activo padre real, base de la necesidad y estado; solo la imagen adoptada es referencia oficial; parcial/omitido según las reglas de transferencia de derivados |
| Tabla de storyboard | Escena→fragmento→toma, referencia a nivel de fragmento, siete columnas por toma, fragmento ≤15 s | Eventos y diálogos originales completos, orden correcto, duración numérica por toma, suma de duraciones de fragmento y referencias reales; por defecto4 caracteres/s más pausas y margen; otras métricas de actuación, confirmación explícita |
| Panel multiparámetro de texto puro | Un registro de storyboard por fragmento, track independiente; la descripción incluye todas las sub-tomas; por defecto sin imagen de storyboard | Unidad de video por fragmento, guardando número de toma original, texto de sub-tomas, diálogo/efectos y duración del fragmento; sigue con referencias reales de activo; no equivale a texto-a-video sin referencias |
| Panel de primer fotograma e imágenes | Un registro por toma, track independiente, imagen de primer fotograma por toma | Unidad de video y una imagen de primer fotograma por toma; número de toma original y duración de la toma sin cambios. El último fotograma solo se añade cuando el modo realmente elegido lo necesita |
| Prompt/generación/adopción de video | Prompts y videos candidatos por track; además, el `videoId` adoptado se vincula al track | Un prompt de ejecución por unidad; candidatos y adoptados por separado; cada unidad completada adopta una versión, registrando pertenencia a toma/fragmento y archivo real |

Cálculo de cantidades de las dos rutas: el storyboard confirmado tiene fragmento A (toma1=4 s, toma2=5 s, toma3=3 s,12 s en total) y fragmentoB (toma4=6 s, toma5=4 s,10 s), y el modelo admite esas duradas y cada unidad genera una vez la primera vez:

| Producto | Texto multiparámetro | Primer fotograma |
| --- | --- | --- |
| Unidad de producción / track independiente |2, conservando tomas1–3 y tomas4–5 |5, conservando la toma1 a la5 |
| Imagen de storyboard por defecto |0 |5 primeros fotogramas |
| Prompt de video |2 |5 |
| Candidatos de primer lote / una versión adoptada por unidad |2/2 |5/5 |
| Duración total planificada |12+10=22 s |4+5+3+6+4=22 s |

Los reintentos añaden candidatos; no cambian la pertenencia a la unidad de producción. Si el modelo no admite alguna durada, primero reconfirma el plan; no borres tomas ni cambies duradas en silencio para completar la tabla. La producción parcial debe listar aparte el hueco; sin contar el subconjunto usable como serie completa o episodio terminado.

Cadena de evidencia real: `production_execution_storyboard_panel.md:56–75,103–130` define la unidad de escritura → `add_flowData_storyboard` de `src/agents/productionAgent/tools.ts` envía `addStoryboard` → el frontend empaquetado en la etiqueta `data/web/index.html` convierte los campos y llama a `src/routes/production/storyboard/batchAddStoryboardInfo.ts` → agrupa por track, suma `duration` y asocia `o_videoTrack` → `workbench/getGenerateData.ts` sirve al banco por track → `generateVideoPrompt.ts` / `batchGeneratePrompt.ts` generan prompts por track → `generateVideo.ts` / `batchGenerateVideo.ts` crean candidatos por track → `selectVideo.ts` registra la adopción aparte.

Los defectos de la ejecución antigua no sirven como requisito de equivalencia de productos: el agente del panel aún añadía instrucciones XML, pero el frontend empaquetado no procesaba `storyboardItem` en el callback XML; la cadena de escritura efectiva es la herramienta estructurada de arriba; la interfaz de video antigua recortaba la duración al rango del modelo y el estado de generación tenía inconsistencias entre "generado con éxito/completado". El actual debe escribir y releer de verdad, confirmar antes los parámetros incompatibles y distinguir generación de adopción. Tampoco se heredan comportamientos antiguos como lanzar derivados sin imagen padre o filtrar referencias cuando falta la imagen sin volver a la imagen padre.

Por eso, "el contrato de productos centrales es coherente" no significa que el comportamiento operativo sea idéntico: esta skill añade además tres tipos de archivo de lienzo, confirmación por fase, integridad de imagen padre/referencias y validación de medios, y conserva los ajustes de método de contenido listados al final. Al reportar una reproducción estricta, hay que listar también estas diferencias de migración y los eslabones no ejecutados de verdad.

## Cómo se fusiona el conocimiento del que dependía antes

La versión antigua no dependía solo de pasos de ejecución. Los grupos de conocimiento siguientes se han convertido en referencias del paquete; los archivos de fase exigen leerlos antes de la creación real; los directorios de origen solo sirven para trazabilidad; ejecutar no exige instalar la skill antigua.

| Conocimiento del paquete | Contenido esencial | Fuente del conocimiento antiguo |
| --- | --- | --- |
| [scriptCraft](knowledge/scriptCraft.md) | Personaje y contradicción, tres actos/episodios, densidad emocional/informativa/trama, expectativa y giros, criterios de adaptación, guion actuable y revisión | Cuerpo de conocimiento de `script_execution_skeleton.md`, `script_execution_adaptation.md`, `script_execution_script.md`, `script_agent_supervision.md` |
| [narrativeGenres](knowledge/narrativeGenres.md) | Compases, liberación de información, actuación, encuadre/movimiento, sonido y límites de12 tipos narrativos | `data/skills/story_skills/{tipo}/driector_skills/director_planning_narrative.md`, `director_storyboard_table_narrative.md`,12 ×2 documentos |
| [visualStyles](knowledge/visualStyles.md) | Forma, paleta, luz-sombra, material, composición, expresión emocional y representación en video de11 estilos | El `prefix.md` de cada `data/skills/art_skills/{estilo}/`,3 técnicas visuales en `driector_skills/`, `art_prompt/art_storyboard_video.md` |
| [assetDesign](knowledge/assetDesign.md) | Diseño estructurado y prompts de personaje/escenario/utilería, mantenimiento de identidad de referencia, diferencias base/derivado y validación | `art_prompt/art_character.md`, `art_scene.md`, `art_prop.md` y sus `_derivative.md` de los11 estilos, combinados con el `prefix` correspondiente |
| [shotCraft](knowledge/shotCraft.md) | Sintaxis de plano narrativo, espacio/ejoes/continuidad de acción, unión y división de planos, tiempo de diálogo, transiciones y revisión concreta | `data/skills/production_skills/storyboard_table_techniques.md`, skills de ejecución de dirección/tabla/panel y `production_agent_supervision.md` |
| [imagePromptCraft](knowledge/imagePromptCraft.md) | Banco de encuadres, semántica del primer fotograma, posición/orientación/superficie reflectante, enlace de referencias, plantillas de prompt de Seedream y Nanobanana | `data/skills/production_skills/storyboard_prompt_techniques.md`, `production_execution_storyboard_panel.md`, combinados con la técnica visual elegida |
| [videoPromptCraft](knowledge/videoPromptCraft.md) | Estructura de dinámica/plano/sonido/referencia y plantillas de modelo para primer fotograma, primero-y-último y multiparámetro | Cuatro documentos de `data/modelPrompt/video/` (primero-y-último general, multiparámetro general, Wan2.6, Seedance2), combinados con `art_storyboard_video.md` del estilo elegido |

La cadena real de carga también quedó verificada:

1. `src/agents/scriptAgent/index.ts` lee las skills de ejecución de guion por separado; el conocimiento está en el cuerpo de los documentos de ejecución, no solo en las instrucciones de herramientas por fase.
2. `createArtSkills` de `src/agents/productionAgent/index.ts` escanea los dos directorios `driector_skills` (visual y narrativo) según `artStyle` y `directorManual` del proyecto; `useProductionSkills` añade además `production_skills` comunes a las fases de tabla y panel.
3. `src/routes/assetsGenerate/polishAssetsPrompt.ts` elige el manual base/derivado según personaje/escenario/utilería y si hay activo padre; `src/utils/getArtPrompt.ts` concatena el `prefix.md` del estilo con ese manual.
4. Las rutas de prompt de video individual y por lote primero eligen la plantilla de modelo/modo y después inyectan `getArtPrompt(artStyle, "art_skills", "art_storyboard_video")`; por eso el prompt de video también hereda el estilo de arte, no solo lista diálogos y duraciones.

Los directorios fuente de los12 tipos son `Comedy_humor`, `Coming_of_age`, `Family_warmth`, `Historical_epic`, `Horror_supernatural`, `Hot_blooded_action`, `Mystery_thriller`, `Psychological_drama`, `Scifi_post_apocalypse`, `Sweet_romance_novel`, `Urban_workplace_drama`, `Xianxia_fantasy`.

Los11 directorios fuente de arte son `2D_90s_japanese_anime`, `2D_chinese_guofeng`, `2D_flat_design`, `2D_mature_urban_romance`, `3D_anime_render`, `3D_chinese_traditional`, `3D_clay_stopmotion`, `3D_guofeng_cyber`, `realpeople_ancient_chinese`, `realpeople_modern_city`, `realpeople_urban_modern`. Por estilo se verificaron `prefix`,7 documentos de `art_prompt` y3 técnicas visuales de dirección,121 en total; se fusionan por método común y excepciones de estilo; no se exige leer los121 originales completos en cada ronda de producción.

## Conservación y ajustes

- **Se conservan las responsabilidades de fase.** Eventos de capítulo → esqueleto de historia (con escaleta) → estrategia de adaptación → guion por episodio; en producción: plan de dirección → análisis de derivados → imágenes opcionales → tabla de storyboard → anclaje del panel → imágenes condicionales → banco de video.
- **La confirmación por fase es requisito de esta migración.** La versión antigua solo supervisaba automáticamente algunas fases y el guion podía generarse en silencio de forma continua. Aquí se unifica: producto al lienzo, relectura y verificación, confirmación del usuario; las entradas y lotes ya confirmados no se reconfirman.
- **El lienzo unificado es el nuevo mapeo de almacenamiento.** El `planData` antiguo, el SQLite, el XML de texto de guion y la escritura estructurada del panel de storyboard se convierten en lienzos de guion/activos/producción por episodio. El XML del panel de storyboard solo queda como residuo de conflicto; no se afirma que pueda guardarse de forma fiable; no se conserva el protocolo de llamada antiguo ni se exige que exista un subagent homónimo en el entorno actual.
- **Los conflictos de la versión antigua se resuelven con la responsabilidad de ejecución.** La dirección solo hace planificación de escenas; el análisis de derivados lee guion y activos y no depende forzosamente del "preplan de derivados" ya eliminado de la skill de dirección; el storyboard manda por la nueva skill "escena→fragmento→tabla de siete columnas"; el "grupo" residual del panel se mapea a fragmento; sin añadir una columna de orientación independiente.
- **Prioridad de la referencia real.** La cadena antigua de producción no manejaba activos base faltantes; esta skill tiene un paso independiente de activos base, puede volver al lienzo de activos para completar y confirmar; sin inventar IDs de activo ni crear en secreto otra biblioteca por episodio.
- **Se conservan el criterio de planificación de fragmentos de 15 s de v1.1.8 y la estimación por defecto.** Por defecto se mantiene la capa de ejecución de 4 caracteres/s y la de revisión con pausas y márgenes; la técnica común de 3/2 caracteres/s es una opción para actuación ya confirmada; sin cambiar en silencio duraciones de toma ni cantidad de fragmentos. A la vez se obedece el techo más corto del modelo real; con incompatibilidad o cambio de criterio, se reconfirma. Velocidades y demás cifras son solo estimación; no son promesa de capacidad de ejecución.
- **El contenido va antes que las plantillas comerciales.** Las preferencias antiguas de drama comercial corto (solo vertical, ritmo de pago fijo, densidad de "dedo de oro") no se imponen; se conservan el tipo, formato, historia y límites de adaptación ya confirmados por el usuario. El texto original de pantalla no se convierte sin permiso en doblaje nuevo; las propuestas de transición necesarias se confirman primero.

- **Se conserva el conocimiento y se eliminan los controles de ejecución caducos.** Las instrucciones antiguas de "no cargar skills / no releer" entran en conflicto con la biblioteca de técnicas realmente inyectada y el mecanismo actual de lectura por fases; no se heredan esas restricciones en tiempo de ejecución. Conocimientos como orientación y ejes de plano se mapean en la descripción de imagen y el movimiento de la tabla de siete columnas; que borren una columna vieja no significa borrar el contenido profesional.
- **El ritmo se interpreta por tipo.** El ritmo rápido de línea única y los puntos de pago comerciales se conservan como método para proyectos aplicables; el doble hilo/fragmentación de juventud, el coro épico, lo cotidiano familiar y el espacio en blanco poético del xianxia también se conservan. Las cifras son criterio empírico antiguo; no sustituyen la duración real de diálogos y acciones ni el ritmo ya confirmado por el usuario.
- **El conocimiento de diseño y el alcance de extracción automática se distinguen por fase.** El clima/ángulo/desgaste de los manuales de escenario y el método de derivados de utilería siguen sirviendo para diseños que el usuario pida explícitamente; el SOP de producción por defecto solo extrae automáticamente cambios globales de personaje y cambios de horario de escenario; no borra por eso los demás conocimientos de diseño existentes.
- **Las plantillas comunes de activo y las diferencias de estilo se separan.** Las tres vistas del personaje son el esquema unificado de material de reconocimiento de esta skill; el `3D_guofeng_cyber/art_character.md` antiguo era en realidad una plantilla de primer plano facial; no se afirma que todos los estilos antiguos tengan ya esas tres vistas. El tono de piel/altura del personaje y los elementos modernos/antiguos siguen la identidad y el mundo ya confirmados por el usuario; no los sobrescribe un ejemplo de algún `prefix`.
- **Se conservan los datos de cuatro direcciones de escenario de "guion-ciber".** El `art_prompt/art_scene.md:95–117,150–151` y el `art_scene_derivative.md:124–129,173–174` de ese estilo exigen la configuración 2×2 frente/derecha/atrás/izquierda con el mismo punto central; aplica a base y derivado; los otros 10 estilos usan imagen única de escenario. La proporción real obedece al modelo actual; el derivado reutiliza la altura del punto de vista del padre; sin que los 1,6 m fijos del documento antiguo sobrescriban un padre en altura; las cuatro casillas solo sirven de material de activo, no de layout de storyboard.
- **Las plantillas de prompt no son el protocolo de herramientas.** El JSON en inglés de imagen y las marcas de referencia antiguas de video son plantillas de contenido históricas; se convierten en el prompt del nodo actual y la referencia real de medio; no se toman los campos de plantilla por configuración de nodo ni las suposiciones antiguas de cantidad de imágenes, duración de video o "no admite tal acción" por hechos del modelo actual.
- **El modelo lo decide la capacidad real.** Los prompts de video antiguos tenían ramas de modelo ligado, Wan, Seedance, primero-y-último general y multiparámetro; no es obligatorio Seedance; no se aplica el modelo por defecto de otros workflows actuales.
- **No se inventa capacidad de pieza final.** El README antiguo menciona exportación por pegado; se verificó que la ruta de producción no prueba una interfaz general correspondiente; el actual solo compone con herramientas realmente disponibles o entrega con honestidad fragmentos ordenados y su lista.

## Fuentes del contrato de ejecución actual

Lo siguiente son las bases de migración del repositorio actual al crear esta skill, **no son archivos de v1.1.8**; al ejecutar, sigue mandando el schema en tiempo real de las herramientas:

- `packages/tools/canvas/src/runtime.ts`: parámetros de herramientas de lienzo, nodos y conexiones.
- `apps/web/src/pages/workspace/panels/canvas/useCanvasTools.ts`, `canvasHost.vue`, `components/canvasMenu.vue`: contexto de la ronda, cambio de lienzo y coordinación de operaciones del árbol de archivos.
- `packages/tools/workspace/src/index.ts`: alcance de las herramientas de archivo integradas del espacio de trabajo.
- `packages/nodes/videoGenerationNode/src/index.vue`: consulta de capacidades del modelo actual con `getConfig` del nodo.
- `packages/nodes/textNode/src/index.vue`, `imageNode/src/index.vue`, `imageGenerationNode/src/index.vue`, `videoGenerationNode/src/index.vue`: funciones y salidas públicas de los nodos.
- `apps/server/src/agent/assets.ts`, `apps/server/src/utils/assets/index.ts`: importación de activos globales y rutas del espacio de trabajo.
- `apps/server/src/agent/skills/index.ts`, `apps/server/src/utils/skills/files.ts`: contrato de lectura, creación y edición de skills.

La skill conserva el directorio actual y el nombre de frontmatter `v118workflow`; todo el conocimiento está en `references/knowledge/` de este paquete; no depende de otro paquete de skill antiguo instalado.
