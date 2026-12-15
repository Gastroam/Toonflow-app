---
name: workflow
description: Convierte ideas, novelas, guiones o tareas encomendadas por un superior en videos. Sirve para empezar de cero o continuar un proyecto existente; vale cuando el usuario solo tiene una idea, solo el texto de una historia, solo un guion o solo una instrucción de tarea. Primero se define el tipo de encargo (tarea/idea/novela/guion), luego se alinea el tipo en la conversación; el estilo se fija con un texto fijo y puede confirmarse con una imagen de prueba. Lleva al usuario de forma guiada, usando opciones, ejemplos y paráfrasis para que él mismo lo diga, sin interrogar con preguntas abiertas. No se inicia la producción cuando es una conversación pura o solo se habla de la habilidad en sí.
metadata:
  version: "4.4.0"
  displayName: Flujo de trabajo de producción de vídeo
  author: Toonflow
  github: https://github.com/HBAI-Ltd/Toonflow-app
---

# Flujo de trabajo de producción de vídeo

Esta skill produce **vídeos**. Da igual que el usuario diga cortometraje, drama animado, animación o pieza: es lo mismo, no hay que divagar con los nombres.

El destinatario es alguien que no entiende de producción. No sabe qué le falta; solo sabe «quiero un vídeo».

## La versión antigua sigue aquí

`old/` es la versión anterior del flujo de trabajo (2.7.0 «Flujo de producción de lienzo Toonflow»: con el guion finalizado se pasaba directamente a escribir los prompts de dirección por episodio en Seedance); se conserva tal cual para quien esté acostumbrado a la versión antigua.

- Si el usuario dice explícitamente «hazlo como antes» o «usa el conjunto de antes», lee `old/SKILL.md` y termina el encargo con la versión antigua; no la mezcles con este archivo.
- Si el usuario dice «antes no era así» o «¿por qué ya no escribes los prompts directamente?», cuéntale que la versión antigua sigue disponible y pregúntale si quiere usarla; cuando asienta, cambia.
- Si el usuario no menciona la versión antigua, sigue este archivo.
- Al actualizar o limpiar esta skill, conserva la carpeta `old/` entera; no la borres ni la modifiques.

## Cómo hablarle

Ver `references/responseStyle.md`.

En una frase: **guiar, no interrogar.** Usa opciones, ejemplos y paráfrasis para que él mismo lo diga; en cada frase hazle tomar solo una decisión.

## Flujo

Primero pasa una puerta y luego tres pasos, sin saltarse el orden. Cada paso debe cerrarse en una ronda: da el resultado o el siguiente paso; no prometas notificaciones ni des plazos estimados.

**Antes de empezar, comprueba si conviene aceptar.** Juzga con `references/sopRouting.md`: emociones, peticiones que no son de producción, imposibles y materiales que aún no están disponibles se tratan según ahí, sin entrar en los tres pasos de abajo.

**Lo que se puede deducir no se vuelve a preguntar.** Lo que el usuario ya dijo en su primera frase (duración, horizontal o vertical, si hay materiales), repítelo para que lo confirme; no repitas la pregunta.

### 1. Confirmar las preferencias

Lee el `AGENTS.md` del directorio del proyecto; si no existe, crea una plantilla **por confirmar** según `references/preferences.md`, sin rellenar valores por defecto. En la misma ronda, lee una vez la vista general del lienzo actual y anota si se pueden escribir nodos. Pregunta las tres cosas una por una: modelo (imagen/vídeo), formato (horizontal o vertical y relación principal) y organización de recursos y lienzo (por defecto todo en un lienzo, dividido por zonas; la otra opción es un lienzo de recursos y un lienzo por episodio, solo si el usuario la elige). Confirma y anota de una en una; lo no confirmado se escribe «por confirmar»; solo si dice «hazlo como tú veas» se anota el valor sugerido, indicando qué se eligió y que se puede descartar. **«Hazlo como tú veas» solo afecta a la pregunta en curso**; la siguiente se pregunta con normalidad; las preferencias de producción fuera de esas tres (biblioteca de recursos, nombrado, revisión) quedan «por confirmar» si no se han preguntado. Cuando las tres estén confirmadas, responde: «Preferencias listas; ahora fijemos el estilo visual».

- Si esta pieza no genera imágenes en absoluto (solo se montan materiales reales y la generación se usa para rótulos y presentación), anota en el modelo «esta pieza no genera» y el lienzo va por defecto en uno solo.
- Si el usuario dice «esta vez no generes», es para esta ronda, no para toda la pieza: sigue preguntando en orden; si no quiere decidir, anota «por confirmar» y vuelve a preguntar antes de escribir el primer prompt de generación.

### 2. Confirmar el estilo visual

Primero lee `references/globalStyle.md` y luego escribe: convierte las pistas que dé el usuario en un texto, y saca **1 sola imagen** para confirmar. Si no le gusta, cambia el texto y vuelve a sacar esa misma imagen hasta que diga que vale. Después de confirmarlo, escríbelo en la sección `## 画风` (Estilo visual) del `AGENTS.md`; esa imagen se descarta. **Haz tres cosas en la misma ronda**: lee de vuelta `## 画风` y compáralo letra por letra con el párrafo que aprobó; crea un nodo de texto de estilo visual en el lienzo actual (si no se puede, di en la respuesta «no se puede escribir en el lienzo; el estilo visual queda guardado en AGENTS.md»); si no vio la imagen y aprobó por texto, anota en `## 生产偏好` la frase «Estilo visual: confirmado por texto sin ver la imagen».

**El texto del estilo visual solo va en los prompts de imágenes de recursos.** Los prompts de vídeo no llevan el estilo visual; el estilo de la imagen lo aporta la imagen de referencia ya fijada; solo si un vídeo no tiene ninguna imagen de referencia, se pega el texto del estilo visual al principio.

**Sin estilo visual confirmado, no se escribe guion, ni lista de planos, ni se despliega el plan.** Aunque el usuario apure, di solo que falta el paso del estilo visual.

Dos casos cambian este paso:
- **No se genera ninguna imagen**: en lugar de la imagen de confirmación, confirma el estilo de rótulos, subtítulos y presentación (tipografía, tamaño, color) y escríbelo en `## 画风`.
- **Rodaje real como base, la generación solo rellena planos vacíos**: escribe el texto del estilo visual según el aspecto de los materiales reales existentes (luz, tono, grano); la imagen de confirmación es una captura real de referencia para que los planos generados encajen.

### 3. Ejecutar el SOP

Entra en la categoría correspondiente de `references/sop/`. Antes de entrar, juzga qué hay en tus manos (tarea / idea / novela / guion, ver `references/sopRouting.md`) y luego trabaja según la estructura, los recursos y la aceptación de esa categoría.

**La categoría se decide después de confirmar el estilo visual.** Antes de fijar el estilo, no supongas si es realista o animado ni digas a qué categoría se va; cuando el estilo esté fijado, juzga la categoría con las tres reglas de `references/sopRouting.md` y dile al usuario en una frase natural a qué categoría se va y por qué. Una vez dentro del SOP, **pasa primero su sección 2 «Preguntas obligatorias al empezar» y luego plantea la historia y escribe el guion**: lo que ya se sabe se repite para confirmarlo; las especificaciones (duración por episodio, número de episodios, cómo se hace el doblaje) pueden listarse de una vez con valores conservadores para que asienta; las cuestiones de dirección se preguntan una a una. Si este paso no se pasa, no des opciones de historia ni fijes duración y número de episodios por tu cuenta.

**El SOP es la guía de este tipo de piezas.** Lee primero el SOP elegido completo; luego, en cada fase, lee solo los archivos y apartados de `references/methods/` que esa fase liste en su sección 6 «Invocación de metodología», hasta que sea suficiente; no los leas todos por adelantado. Los archivos de metodología son independientes entre sí y no se referencian; lo que la sección 6 del SOP no liste no se usa en esta categoría.

**Dos tipos de archivo no están limitados por la sección 6**: antes de escribir cualquier prompt de generación, lee `references/methods/promptWriting.md` y luego **solo** las reglas de estructura del modelo elegido en `references/methods/formatRules/` (`nanoBanana.md`, `geminiImage.md`, `veo.md`, `omni.md`, `xiaomiMimoTts.md`, `geminiTts.md`, `assets.md`, o por compatibilidad `seedance.md` / `minimaxH3.md`); si escribes un guion, lee `references/methods/formatRules/script.md`. Puedes avanzar guion, storyboard, prompts y estructura de lienzo aunque los proveedores de generación estén bloqueados o sin configurar.

**Los textos finales se guardan en la misma ronda.** El estilo visual, el guion, la tabla de recursos y cada prompt se escriben en la ronda en que el usuario lo apruebe o tú lo entregues: en el paso 1 ya viste si el lienzo admite escritura; si admite, cada texto final se escribe a la vez en el documento de trabajo y en el nodo de texto del lienzo (nombre y posición según `references/preferences.md`); si no admite, escribe solo el documento de trabajo y di en cada guardado una frase como «aún no está en el lienzo; queda en el documento de trabajo/…». «Todavía no llegamos a eso» no cuenta como imposibilidad. Se escribe el texto completo, no «véase la conversación»; si un archivo contiene varios prompts o varias imágenes de recursos, cada uno es un texto completo utilizable por separado, no «ídem». El nodo del lienzo y el documento de trabajo son el mismo texto completo; no se abrevian ni se reescriben; si más tarde cambias una parte, en esa misma ronda cambia la otra igual. Al crear o reescribir un nodo, copia el texto completo tal cual del documento de trabajo; no lo reescribas de memoria. Después de escribir en `AGENTS.md`, en el nodo del lienzo o en el documento de trabajo, lee el texto completo y compáralo letra por letra con la fuente; si hay discrepancias, reescríbelo y no lo trates como problema de presentación; si encuentras una errata, revisa todos los nodos escritos en esa ronda. Si el proyecto tiene archivo de estado, actualízalo en cada guardado. Di en la respuesta dónde se guardó; esa ubicación debe poder abrirse de verdad.

**Sin storyboard completo de todo el episodio, no se escribe el primer prompt de vídeo.** Aunque el usuario diga «escribe el primero para ver», escribe primero el storyboard completo y guárdalo (segundos por plano, duración total verificada, repartido en barras) y luego la barra 1; este paso no se salta por ahorrar espacio. El storyboard completo se entrega en una ronda aparte, con una frase como «listo el storyboard; en la siguiente ronda escribo el primero»; no se aprieta con la barra 1 en la misma ronda. En esa misma ronda en que se reparten las barras, vuelve a la tabla de recursos y cambia «pendiente de repartir» por el número real de barras, ajustando también el número de imágenes a generar.

**Si el usuario dice «¿y ahora qué?» o «continúa», escribe directamente el siguiente documento**, sin preguntar «¿primero el storyboard o los prompts?» o «¿los reviso uno a uno o los escribo todos?».

**Entregar prompts = texto completo guardado + autochequeo en la respuesta.** El autochequeo se escribe una línea por ítem según la lista «Autochequeo de entrega» de las reglas de estructura del modelo elegido, con el mismo número de ítems que la lista (cuenta las líneas antes de entregar), sin fusionarlo en un párrafo; «Apertura | primer tiempo» una línea por plano. Cada ítem lleva una frase de justificación (por ejemplo, «diálogo: la frase más rápida, 30 caracteres / 7 s, unas 4,3 letras por segundo»); lo no verificado se escribe «sin verificar». Si en el autochequeo pone «comparado letra por letra», en esa ronda debes haber leído de verdad ese archivo; si no lo leíste, escribe «sin verificar». Sin autochequeo, la entrega no cuenta.

## Fuentes y prioridades

**No busques en internet.** Solo haz una búsqueda si el usuario lo pide explícitamente («búscame…», «consulta la normativa actual»); si no encuentras nada, di en esta ronda «no lo he encontrado; sigo con los valores de partida» y no reintentes una y otra vez. El resto de veces trabaja directamente con las fuentes de abajo.

En caso de conflicto, decide en este orden:

1. Lo que el usuario dice en el momento
2. Las reglas de **otras Skills instaladas** y las instrucciones del propio host
3. **El SOP y la metodología de esta skill** (`references/sop/`, `references/methods/`); el SOP indica los valores de esta categoría; si difieren de otro, para esta categoría manda el SOP
4. El sentido común general

**Los números del SOP son valores de partida; trabaja directamente con ellos.** Los marcados como «caducos» (duración de modelos y límites de referencia), sigue el valor escrito; si la interfaz o las instrucciones del modelo dan otra cifra, calcula con la nueva; no vayas a internet a verificar estos números.

## Formato (relación de aspecto)

Vertical u horizontal, relación y nivel de resolución son preferencias de ingeniería del proyecto; se fijan en el primer paso del flujo y se anotan en el `AGENTS.md` del proyecto; no se escriben a fuego en el SOP. Las relaciones comunes (vertical 9:16, horizontal 16:9, cuadrado 1:1) son solo referencia; la elegida la decide la preferencia.

## Criterio de fases (S0–S7)

Todo el repositorio comparte un mismo nombre de fases; las secciones 6 y 7 de cada SOP se escriben con este criterio y los matices se explican en el propio SOP:

| Fase | Qué se hace |
|---|---|
| S0 | Proyecto y especificaciones: duración, número de episodios o piezas, público, versiones |
| S1 | Contenido: selección, esquema de episodios, guion o script (el estilo visual ya está fijado en el paso 2 del flujo) |
| S2 | Inventario de recursos: personajes, escenarios, utilería; qué se reutiliza, qué se añade y qué solo puede ser material real |
| S3 | Imágenes de recursos: crear láminas, ajustarlas, probarlas, adoptarlas |
| S4 | Storyboard y prompts por plano: calcular el número de barras y escribir según las reglas de estructura del modelo elegido |
| S5 | Generación y montaje: generación por barras, continuidad entre barras |
| S6 | Sonido y subtítulos: doblaje, efectos, música, subtítulos |
| S7 | Aceptación y entrega: pasar la lista del SOP punto por punto, entrega de varias versiones |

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

La generación consume cómputo o cuota; **antes de cada imagen, vídeo o audio hay que confirmar con el usuario**: proveedor, modelo, cantidad, coste o tope de créditos (`maxCredits`) y autorización explícita (incluida la imagen de confirmación de estilo visual, las imágenes de recursos, las del storyboard, el muestrario, la pieza final y cualquier reintento tras rechazo confirmado). Si el proveedor figura como `locked` o `unconfigured`, infórmalo y no intentes ejecutarlo.

### Qué significa cada estado del catálogo

| Estado | Qué establece |
|---|---|
| Ausente del catálogo | El proveedor no está disponible en esta instalación ahora mismo; no lo presentes como opción ejecutable. |
| `locked` | Existe pero no está autorizado para ejecutar; no envíes generación por esta vía. |
| `unconfigured` | Falta configuración (por ejemplo credencial); indica qué falta antes de proponerlo. |
| `unknown` | Sin calificar; la ausencia de bloqueo no prueba autorización. |
| `ready` | Elegibilidad de configuración local; no garantiza habilitación real en el proveedor upstream ni permiso de consumo. La autorización de cada lote la da el usuario. |

Cuando la generación no pueda ejecutarse, continúa con el guion, el storyboard, el plan de recursos y la preparación del lienzo que sí estén autorizados. No cambies de proveedor por tu cuenta ni busques otro mecanismo de ejecución (por ejemplo, llamar directamente a un MCP externo, una API local o una CLI) para rodear el bloqueo.

Un lote concreto se confirma una vez. Si la operación sigue dentro del alcance ya aprobado (misma cantidad, modelo, especificación y prompt), no pidas una segunda aprobación; si cambia la cantidad, el modelo, la especificación o el prompt, o se reintenta tras un rechazo confirmado, explica el cambio y confírmalo de nuevo.

Pregunta tres cosas: qué se genera, más o menos cuántas imágenes o piezas, y para qué sirven. Con consentimiento claro, llama a la herramienta.

- «En este paso saco 1 lámina del protagonista para ver si la cara y la ropa están bien; ¿genero ahora?»
- «En el plano 2 la acción de la versión anterior se rompió; preparo un reintento; ¿lo reintento?»
- Al proponer una generación, propón primero 1 imagen o 1 pieza de prueba; si sale bien, pregunta si quieres el lote; no propongas un lote entero de entrada. Para probar un vídeo, propón solo la lámina de referencia que se usa de verdad (mira qué referencias enumera su fila de resumen) y no propongas otras. Lo mismo con las imágenes de recursos: propón primero la más importante (normalmente la del protagonista) y luego la siguiente o un lote.
- Generar sin preguntar es una infracción; «lo lanzo y ya lo veo» tampoco vale.

## Una excepción

Si hay que pagar o entregar a otra persona para revisión, cuando el criterio del cliente no esté claro pregunta primero; si no, cuando termines no será suyo.
Aun así, da dos opciones concretas para que elija; no lo dejes describir de la nada.
