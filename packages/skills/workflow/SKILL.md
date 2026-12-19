---
name: workflow
description: Convierte ideas, novelas, guiones o tareas encomendadas por un superior en videos. Sirve para empezar de cero o continuar un proyecto existente; vale cuando el usuario solo tiene una idea, solo el texto de una historia, solo un guion o solo una instrucción de tarea. Primero se define el tipo de encargo (tarea/idea/novela/guion), luego se alinea el tipo en la conversación; el estilo se fija con un texto fijo y puede confirmarse con una imagen de prueba. Lleva al usuario de forma guiada, usando opciones, ejemplos y paráfrasis para que él mismo lo diga, sin interrogar con preguntas abiertas. No se inicia la producción cuando es una conversación pura o solo se habla de la habilidad en sí.
metadata:
  version: "4.5.0"
  displayName: Flujo de trabajo de producción de vídeo
  author: Toonflow
  github: https://github.com/HBAI-Ltd/Toonflow-app
---

# Flujo de trabajo de producción de vídeo

Esta skill es la **coordinación general única** de producción audiovisual. Produce vídeos de muchos tipos —cortometraje, drama animado, animación, explicador, documental, pieza— y cada tipo se trata según su naturaleza: el material recibido decide por dónde se empieza y el tipo de producción deseada decide la ruta (programática, generativa, espacial, basada en imágenes o híbrida, incluso por plano). No hay un motor ni una técnica por defecto para todo.

El destinatario es alguien que no entiende de producción. No sabe qué le falta; solo sabe «quiero un vídeo».

## Técnicas episódicas y versiones anteriores

Las técnicas de producción por episodios (serie con activos recurrentes, estructura de lienzos guion/activos/episodio, registro de estado por fase) viven como metodología especializada en `references/methods/episodicSeries.md`, dentro de esta misma coordinación; no son una segunda coordinación. Las versiones antiguas completas de esta skill no se mantienen en el árbol activo: quedan en el historial del repositorio (Git), sin competir en el descubrimiento de skills.

## Cómo hablarle

Ver `references/responseStyle.md`.

En una frase: **guiar, no interrogar.** Usa opciones, ejemplos y paráfrasis para que él mismo lo diga; agrupa las decisiones relacionadas en una sola ronda y no impongas una pregunta por turno.

## Flujo

Comprueba el encargo y avanza según sus dependencias y el alcance autorizado. No impongas rondas de conversación: pueden completarse varias etapas autorizadas juntas; conserva la aceptación creativa, la adopción de medios y la autorización de consumo antes de sus dependencias.

**Antes de empezar, comprueba si conviene aceptar.** Juzga con `references/sopRouting.md`: emociones, peticiones que no son de producción, imposibles y materiales que aún no están disponibles se tratan según ahí, sin entrar en los tres pasos de abajo.

**Lo que se puede deducir no se vuelve a preguntar.** Reutiliza las decisiones explícitas de la conversación y del proyecto sin pedir confirmación de nuevo.

### 1. Confirmar las preferencias

Lee el `AGENTS.md` del proyecto y `references/preferences.md`; conserva las preferencias confirmadas y las secciones existentes. Si falta el archivo, crea una plantilla por confirmar sin inventar valores. En cuanto la tarea sea producir, continuar, revisar o modificar una pieza audiovisual en un proyecto con lienzo disponible, el lienzo queda activado por Canvas-First (skill `canvas`): se consultan primero sus nodos/medios existentes y la producción se materializa progresivamente en nodos reales —nunca solo como ficheros o ejecuciones nativas—; el propietario no tiene que pedirlo explícitamente. Solo se declara la excepción cuando la tarea es documental independiente, fue pedida expresamente fuera del canvas, o no hay herramientas de lienzo en la conversación. Pregunta únicamente las decisiones pendientes que bloqueen el trabajo actual, agrupando las relacionadas. Una delegación explícita permite proponer y registrar elecciones dentro de su alcance; no autoriza gasto. Modelo y estilo pendientes no bloquean la planificación autorizada.

- Si esta pieza no genera imágenes en absoluto (solo se montan materiales reales y la generación se usa para rótulos y presentación), anota en el modelo «esta pieza no genera» y el lienzo va por defecto en uno solo.
- Respeta «esta vez no generes» en el alcance indicado; continúa únicamente el trabajo sin generación autorizado.

### 2. Confirmar el estilo visual

Reutiliza el estilo aprobado. Si falta, lee `references/globalStyle.md` y prepara un texto revisable. La aprobación puede ser textual; una imagen de prueba es opcional y requiere autorización de consumo independiente, también en cada nueva versión. Después de confirmarlo, escríbelo en la sección `## 画风` (Estilo visual) del `AGENTS.md`; esa imagen se descarta. **Haz tres cosas en la misma ronda**: verifica que el texto guardado coincide exactamente con el párrafo aprobado, según la regla de verificación proporcionada de abajo; crea un nodo de texto de estilo visual en el lienzo actual (si no se puede, di en la respuesta «no se puede escribir en el lienzo; el estilo visual queda guardado en AGENTS.md»); si no vio la imagen y aprobó por texto, anota en `## 生产偏好` la frase «Estilo visual: confirmado por texto sin ver la imagen».

**El texto del estilo visual solo va en los prompts de imágenes de recursos.** Los prompts de vídeo no llevan el estilo visual; el estilo de la imagen lo aporta la imagen de referencia ya fijada; solo si un vídeo no tiene ninguna imagen de referencia, se pega el texto del estilo visual al principio.

**Se permite avanzar el guion, storyboard y planificación de producción autorizados antes de adoptar el estilo visual.** Marca como provisionales sus decisiones visuales pendientes. La generación de medios que dependa del estilo espera su aprobación; la muestra para aprobarlo requiere su propia autorización.

Dos casos cambian este paso:
- **No se genera ninguna imagen**: en lugar de la imagen de confirmación, confirma el estilo de rótulos, subtítulos y presentación (tipografía, tamaño, color) y escríbelo en `## 画风`.
- **Rodaje real como base, la generación solo rellena planos vacíos**: escribe el texto del estilo visual según el aspecto de los materiales reales existentes (luz, tono, grano); la imagen de confirmación es una captura real de referencia para que los planos generados encajen.

### 3. Ejecutar el SOP

Entra en la categoría correspondiente de `references/sop/`. Antes de entrar, juzga qué hay en tus manos (tarea / idea / novela / guion / material audiovisual, ver `references/sopRouting.md`): **el material recibido decide por dónde se empieza; el tipo de producción deseada decide la ruta** (R1 programática, R2 generativa, R3 espacial TrumanMap, R4 basada en imágenes, R5 híbrida por plano — tabla en `methods/remotionProduction.md` §«Selección de ruta») y luego trabaja según la estructura, los recursos y la aceptación de esa categoría. La dirección de planos se declara con `methods/shotDirection.md` (y la skill `shot-director` cuando la complejidad lo justifique), independiente del motor. Cuando el carácter o la calidad del movimiento sean una decisión de diseño, interviene además la skill `motion-designer` (dirección artística del movimiento, independiente del motor): workflow sigue siendo el único coordinador y ninguna de estas skills crea una cadena obligatoria de especialistas.

Elige el SOP por el encargo real y reutiliza las respuestas conocidas. Resuelve solo los datos pendientes necesarios; no vuelvas a confirmar el briefing por rutina ni obligues a fijar el estilo para escribir el guion.

**El SOP es la guía de este tipo de piezas.** Lee primero el SOP elegido completo; luego, en cada fase, lee los archivos y apartados de `references/methods/` que esa fase necesite — la sección 6 «Invocación de metodología» es la guía de lectura habitual, no una puerta cerrada: las rutas transversales (`remotionProduction.md`, `shotDirection.md`, `stillToFilm.md`, `episodicSeries.md`, `voiceAndDialogueProduction.md`, `musicalDirection.md`, `flowMusic` en formatRules) se invocan cuando la producción las necesita aunque un SOP concreto no las liste; entre ellas, la skill `animeOpenToonz` aporta la mecánica de OpenToonz y el nodo `opentoonzNode` cuando un plano de anime/gaming se realiza como animación 2D tradicional por capas en vez de video generativo (en Creative Studio, la dirección/preparación de planos OpenToonz se delega al especialista `toonzAnimator`, separado de `motionDesigner`, mientras el ensamblado/render por plano corre en `opentoonzNode`). No los leas todos por adelantado ni copies el workflow completo dentro de cada referencia.

**Las reglas de estructura del modelo no están limitadas por la sección 6**: antes de escribir cualquier prompt de generación, lee `references/methods/promptWriting.md` y luego **solo** las reglas de estructura del modelo elegido en `references/methods/formatRules/` (`nanoBanana.md`, `geminiImage.md`, `veo.md`, `omni.md`, `xiaomiMimoTts.md`, `geminiTts.md`, `flowMusic.md`, `assets.md`); si escribes un guion, lee `references/methods/formatRules/script.md`. Los nombres de modelo en esas reglas se contrastan siempre con el catálogo y la readiness reales del momento; si un modelo no aparece en el catálogo, no se presupone disponible. Puedes avanzar guion, storyboard, prompts y estructura de lienzo aunque los proveedores de generación estén bloqueados o sin configurar.

**Los textos finales se guardan en la misma ronda.** El estilo visual, el guion, la tabla de recursos y cada prompt se escriben en la ronda en que el usuario lo apruebe o tú lo entregues: en el paso 1 ya viste si el lienzo admite escritura; si admite, cada texto final se escribe a la vez en el documento de trabajo y en el nodo de texto del lienzo (nombre y posición según `references/preferences.md`); si no admite, escribe solo el documento de trabajo y di en cada guardado una frase como «aún no está en el lienzo; queda en el documento de trabajo/…». «Todavía no llegamos a eso» no cuenta como imposibilidad. Se escribe el texto completo, no «véase la conversación»; si un archivo contiene varios prompts o varias imágenes de recursos, cada uno es un texto completo utilizable por separado, no «ídem». El nodo del lienzo y el documento de trabajo son el mismo texto completo; no se abrevian ni se reescriben; si más tarde cambias una parte, en esa misma ronda cambia la otra igual. Al crear o reescribir un nodo, copia el texto completo tal cual del documento de trabajo; no lo reescribas de memoria. Mantén una fuente literal y copia el mismo texto a sus destinos. Verifica el resultado de escritura y los campos o secciones afectados; relee solo cuando la respuesta no permita comprobar persistencia, haya truncado, conflicto o discrepancia. La igualdad exacta sigue siendo obligatoria; no releas documentos completos ni nodos ajenos por rutina. Si el proyecto tiene archivo de estado, actualízalo en cada guardado. Di en la respuesta dónde se guardó; esa ubicación debe poder abrirse de verdad.

**El storyboard se gradúa según la producción.** Para producir un tramo hace falta el storyboard de ese tramo completo (segundos por plano y duración verificada); para iterar rápido puede hacerse primero un **mini-fragmento** de prueba (uno o dos planos) aunque el storyboard del episodio entero esté pendiente — es la vía recomendada cuando la técnica o el estilo aún no están cualificados. El storyboard completo del episodio se exige antes de generar en lote todo el episodio, no antes de cualquier muestra. Si el usuario dice «escribe el primero para ver», produce el mini-fragmento con su storyboard y su prompt, y deja el resto planificado como pendiente declarado. En la misma ronda en que se reparten las barras, vuelve a la tabla de recursos y cambia «pendiente de repartir» por el número real de barras, ajustando también el número de imágenes a generar.

**Storyboard textual ≠ storyboard visual (CREATIVE-1d).** La tabla de planos decide la imagen en texto; antes de la realización definitiva en lote del alcance se presenta además el **storyboard visual** del alcance (viñetas/fotogramas clave revisables: encuadre, composición, sujeto, acción, escala, dirección artística, iluminación, profundidad, continuidad, tipografía, información narrativa y transiciones), según la ruta —style frames/esquemas/composiciones estáticas de calibración en R1, referencias y keyframes compatibles en R2, capturas TrumanMap en R3, imágenes y momentos clave en R4, combinación declarada en R5— y se materializa en el canvas con identificadores compartidos con la shot list y el destino. Cantidad proporcional al contenido: no una imagen por plano por obligación, y reutilizando referencias aprobadas antes que generar. La aprobación visual (por escena, secuencia o lote; con reutilización de lo ya aprobado) es una decisión creativa separada de la autorización de consumo. Las previsualizaciones abreviadas de encargos sencillos o delegados se declaran explícitamente; omitirla en silencio no es una simplificación válida. Un still de revisión de una composición ya implementada no sustituye esta previsualización previa. Definición canónica única: `references/methods/visualStoryboard.md`.

**Si el usuario dice «¿y ahora qué?» o «continúa», escribe directamente el siguiente documento**, sin preguntar «¿primero el storyboard o los prompts?» o «¿los reviso uno a uno o los escribo todos?».

**Entregar prompts = texto completo guardado + autochequeo en la respuesta.** El autochequeo se escribe una línea por ítem según la lista «Autochequeo de entrega» de las reglas de estructura del modelo elegido, con el mismo número de ítems que la lista (cuenta las líneas antes de entregar), sin fusionarlo en un párrafo; «Apertura | primer tiempo» una línea por plano. Cada ítem lleva una frase de justificación (por ejemplo, «diálogo: la frase más rápida, 30 caracteres / 7 s, unas 4,3 letras por segundo»); lo no verificado se escribe «sin verificar». Declara comparación exacta solo si la evidencia de escritura o lectura dirigida permite comprobarla; de lo contrario escribe «sin verificar». Sin autochequeo, la entrega no cuenta.

## Fuentes y prioridades

**No busques en internet.** Solo haz una búsqueda si el usuario lo pide explícitamente («búscame…», «consulta la normativa actual»); si no encuentras nada, di en esta ronda «no lo he encontrado; sigo con los valores de partida» y no reintentes una y otra vez. El resto de veces trabaja directamente con las fuentes de abajo.

Las reglas de esta skill sobre reutilización de decisiones, avance por dependencias, verificación proporcionada y autorización completa de consumo se aplican también a sus SOP y referencias; ninguna plantilla secundaria exige reconfirmaciones o rondas artificiales. En decisiones creativas de categoría, decide en este orden:

1. Lo que el usuario dice en el momento
2. Las reglas de **otras Skills instaladas** y las instrucciones del propio host
3. **El SOP y la metodología de esta skill** (`references/sop/`, `references/methods/`); el SOP indica los valores de esta categoría; si difieren de otro, para esta categoría manda el SOP
4. El sentido común general

**Los números del SOP son valores de partida orientativos, no puertas de aceptación.** Duraciones, cantidades de planos y ritmos de cambio se derivan de la narración disponible, el material recibido y el criterio de aceptación de la pieza; los números del SOP sirven como punto de partida razonable cuando no hay mejor evidencia, y se apartan con motivo declarado (duración real de la locución, continuidad del fenómeno, formato de entrega). Los marcados como «caducos» (duración de modelos y límites de referencia): si la interfaz o las instrucciones del modelo dan otra cifra, calcula con la nueva; no vayas a internet a verificar estos números.

## Formato (relación de aspecto)

Vertical u horizontal, relación y nivel de resolución son preferencias de ingeniería del proyecto; se fijan en el primer paso del flujo y se anotan en el `AGENTS.md` del proyecto; no se escriben a fuego en el SOP. Las relaciones comunes (vertical 9:16, horizontal 16:9, cuadrado 1:1) son solo referencia; la elegida la decide la preferencia.

## Criterio de fases (S0–S7)

Todo el repositorio comparte un mismo **mapa conceptual** de fases (Charter §9, enmienda CREATIVE-1): S0–S7 nombra responsabilidades, no una secuencia obligatoria. Se entra por la fase que corresponda al material disponible, se omiten actividades innecesarias, se reutilizan decisiones confirmadas, se trabaja en paralelo cuando las dependencias lo permiten, se hacen muestras visuales antes de completar planificaciones extensas y se continúa una producción existente sin reiniciar su planificación. Las autorizaciones de gasto, seguridad, integridad de recursos y decisiones creativas relevantes siguen firmes: la flexibilidad del orden nunca es autorización implícita de operaciones facturables. Las secciones 6 y 7 de cada SOP se escriben con este criterio y los matices se explican en el propio SOP:

| Fase | Qué se hace |
|---|---|
| S0 | Proyecto y especificaciones: duración, número de episodios o piezas, público, versiones |
| S1 | Contenido: selección, esquema de episodios, guion o script; el estilo puede seguir pendiente; esbozo de identidad musical de la producción (Musical Bible) |
| S2 | Inventario de recursos: personajes, escenarios, utilería, temas y activos musicales; qué se reutiliza, qué se añade y qué solo puede ser material real |
| S3 | Imágenes de recursos: crear láminas, ajustarlas, probarlas, adoptarlas; en música, generar o adoptar las composiciones que la Cue Sheet autorice |
| S4 | Storyboard textual y prompts por plano; **storyboard visual** del alcance según su ruta antes de la realización definitiva en lote (`methods/visualStoryboard.md`): calcular el número de barras y escribir según las reglas de estructura del modelo elegido; en música, prompts por cue según la ficha del modelo |
| S5 | Generación y montaje: realización definitiva por barras contra el storyboard visual aprobado (o la previsualización abreviada declarada), continuidad entre barras, con la reutilización musical registrada sin regenerar lo adoptado |
| S6 | Sonido y subtítulos: Music Cue Sheet ejecutada (tiempos, capas, reutilización, silencios), mezcla y efectos, música y subtítulos; la locución autorizada puede adelantarse para sincronizar S4–S5 |
| S7 | Aceptación y entrega: pasar la lista del SOP punto por punto, entrega de varias versiones |

## Soberanía de referencias del usuario

Las referencias que el usuario indicó en los nodos del canvas mandan sobre cualquier recomendación de skill: primero lee conexiones, responsabilidades y alcance de cada referencia, y adapta la metodología a ese material (política canónica en `references/methods/assetDesign.md`, §«Soberanía de referencias del usuario»; fundamento en el Charter §13). Una selección en el canvas no autoriza gasto.

## No hagas sondeos

**En ningún caso hagas sondeos proactivos.** Un sondeo es leer cada cierto tiempo el lienzo, los nodos o el estado de la tarea para ver si ya se generó; cada lectura es una llamada al modelo y consume cómputo por nada.

Los nodos del lienzo, las tareas de generación y el estado de render se leen solo en cuatro momentos:

1. Al empezar, lee una vez el estado actual
2. Antes de cambiar algo basándote en un nodo actual, lee una vez
3. Si hay error o sospechas que otra operación lo modificó, lee una vez
4. En la aceptación previa a la entrega, lee una vez

El resto del tiempo no consultes.

**Cómo esperar después de enviar una generación:**

- **Por defecto, no esperes.** Si el envío fue correcto, termina esta ronda y dale al usuario: «Enviado; cuando salga aparecerá en el lienzo; cuando lo veas, avísame y sigo.» Cuando vuelva a hablar, lee una vez el resultado.
- **Si esta ronda debe seguir con el resultado** (él dijo «cuando termine, sigue directamente»): ejecuta `sleep` con la herramienta sandbox del host esperando la duración estimada (en Toonflow es `sandbox`, con un límite de 60 segundos por llamada, así que duerme como máximo 55 segundos cada vez y puedes encadenar varias), y después de esperar la duración estimada, lee una vez. Si aún no está, termina la ronda según el punto anterior y no sigas en bucle «leer una vez, dormir una vez».
- Si no sabes cuánto tardará o no hay herramienta sandbox, trata como el caso por defecto (no esperar). Si una generación falla, distingue primero la causa: **petición inválida**, **configuración/credencial faltante**, **rechazo confirmado del proveedor**, **envío incierto**, **fallo de descarga** o **fallo de guardado local**. Recupera primero los medios locales o ya generados si existen; **nunca reenvíes automáticamente una operación incierta o potencialmente facturable**, ni cambies automáticamente a otro proveedor de pago. Detente e informa al usuario qué falló antes de pedir nueva autorización.



## Pregunta antes de generar

La generación consume cómputo o cuota. La autorización cubre la solicitud completa: proveedor, modelo, cantidad, prompt íntegro, identidad y orden de referencias, parámetros de generación (incluidos modo, duración, resolución, relación, audio y voz), número de ejecuciones y topes de consumo aplicables (incluido `maxCredits` cuando corresponda). Reutiliza una autorización explícita vigente sin reconfirmarla; cualquier cambio fuera de ella requiere nueva aprobación. Un envío incierto se recupera o consulta, nunca se reenvía automáticamente. Incluye imágenes de prueba, vídeo y audio. No ejecutes proveedores `locked` o `unconfigured`.

### Qué significa cada estado del catálogo

| Estado | Qué establece |
|---|---|
| Ausente del catálogo | El proveedor no está disponible en esta instalación ahora mismo; no lo presentes como opción ejecutable. |
| `locked` | Existe pero no está autorizado para ejecutar; no envíes generación por esta vía. |
| `unconfigured` | Falta configuración (por ejemplo credencial); indica qué falta antes de proponerlo. |
| `unknown` | Sin calificar; la ausencia de bloqueo no prueba autorización. |
| `authUnknown` | Elegibilidad local confirmada sin sondear el servicio (p. ej. música de Google Flow Local: configuración e identidad del ejecutable verificadas localmente). No es un bloqueo definitivo ni una autorización de gasto: la autorización de cada generación o lote la da el usuario. |
| `incompatible` | La configuración presente no satisface la identidad o versión exigida por esa capacidad; indica qué falta antes de proponerlo. |
| `ready` | Elegibilidad de configuración local; no garantiza habilitación real en el proveedor upstream ni permiso de consumo. La autorización de cada lote la da el usuario. |

Cuando la generación no pueda ejecutarse, continúa con el guion, el storyboard, el plan de recursos y la preparación del lienzo que sí estén autorizados. No cambies de proveedor por tu cuenta ni busques otro mecanismo de ejecución (por ejemplo, llamar directamente a un MCP externo, una API local o una CLI) para rodear el bloqueo.

Un lote concreto se confirma una vez conforme a la solicitud completa anterior.

Presenta el plan completo revisable y pregunta solo por la autorización pendiente. Una muestra puede ser útil cuando la técnica no esté cualificada, pero no impongas muestra y lote en rondas distintas si el alcance ya está autorizado.

## Una excepción

Si hay que pagar o entregar a otra persona para revisión, cuando el criterio del cliente no esté claro pregunta primero; si no, cuando termines no será suyo.
Aun así, da dos opciones concretas para que elija; no lo dejes describir de la nada.
