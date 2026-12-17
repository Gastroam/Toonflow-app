# Preferencias

Este archivo ofrece **valores sugeridos y descripciones de campos**, no preferencias ya en vigor; las decisiones explícitas existentes se reutilizan sin reconfirmación; solo las pendientes se consultan y después se escriben en el `AGENTS.md` del directorio del proyecto. Las reglas generales están en `SKILL.md` y en `references/sop/`.

## Dónde se guarda

Este archivo contiene **valores sugeridos y descripciones de campos**. Las preferencias del proyecto concreto se escriben en el **`AGENTS.md` del directorio del proyecto** (al mismo nivel que el lienzo); no se escriben de vuelta en este archivo.

La plantilla ofrece cuatro secciones: estilo visual, modelo, formato y preferencias de producción. Conserva los identificadores existentes (`画风`, `模型`, `画幅`, `生产偏好`) y sus títulos traducidos; reutiliza también las preferencias confirmadas en secciones personalizadas. No renombres ni dupliques secciones para adaptar un proyecto a esta plantilla.

```markdown
# AGENTS

## 画风 (Estilo visual)
(el texto de estilo visual finalizado, en español, pegado tal cual; no se pone la imagen de confirmación)

## 模型 (Modelo)
- Imágenes: (por confirmar)
- Vídeo: (por confirmar)
- Audio / TTS: (por confirmar: proveedor, modelo, voz, idioma y dirección por defecto)
- Música: (por confirmar: proveedor, modelo `flow-music` si aplica, formato instrumental o con voz, y tope por canción; separado del TTS)

## 画幅 (Formato)
- Idioma de trabajo y diálogos: (por confirmar)
- Formato principal: (por confirmar)
- Relación: (por confirmar)
- Variantes: (por confirmar)

## 生产偏好 (Preferencias de producción)
- Organización del lienzo: (por confirmar)
- Biblioteca de recursos: (por confirmar)
- Nombrado: (por confirmar)
- Revisión: (por confirmar)
- Audio del vídeo: según capacidad real del modelo elegido (no activar en modelos que lo rechazan)
- Música: (por confirmar: origen de la banda sonora —generada, biblioteca o ninguna—, reutilización de temas adoptados y objetivo de loudness por formato de entrega)
```

Conserva el resto de contenido que el usuario ya hubiera escrito en el AGENTS.md; toca solo estas secciones. **Tú no añadas otras secciones**: la descripción del proyecto, la trama, la categoría y las decisiones puntuales (por ejemplo «esta vez no generes») van al documento de trabajo o al archivo de estado del directorio del proyecto, no al AGENTS.md.

## Reglas de modelos y prompts

Reutiliza el catálogo vigente ya consultado; si falta o cambió, descubre los proveedores y modelos reales del nodo mediante `node:getConfig` antes de proponer opciones (no asumas modelos comerciales ni de marketplace por defecto):

| Estado (`readiness`) | Cómo presentarlo al usuario |
|---|---|
| `ready` | **Elegibilidad de configuración local** (credenciales locales presentes y sin bloqueo local; **no** garantiza cuota/habilitación remota, calificación funcional previa ni permiso de gasto sin aprobación explícita): preséntalo primero con sus modos, proporciones, resoluciones, duraciones y tope/coste aplicable. |
| `locked` | **Configurado pero bloqueado** (cuando un proveedor tenga bloqueo de autorización en tiempo de ejecución): muéstralo como bloqueado; no lo propongas como ejecutable ahora. |
| `unconfigured` | **Sin credenciales o sin configurar** (ej. falta API Key): indica qué falta en Ajustes antes de poder generar. |
| `unknown` | **Disponibilidad desconocida**: advierte que no está calificado ni confirmado antes de proponerlo. |
| `authUnknown` | **Elegibilidad local sin sondeo** (música de Google Flow Local): configuración e identidad verificadas en local; no es bloqueo definitivo ni permiso de gasto. Presenta el plan completo y espera autorización explícita por generación o lote. |
| `incompatible` | **Configuración incompatible**: lo presente no satisface identidad/versión exigidas; indica qué falta antes de proponerlo. |

Que un modelo aparezca en el catálogo **no** prueba habilitación de cuenta ni capacidad de ejecución. Si el usuario ya tiene preferencias confirmadas en `AGENTS.md`, respétalas sin sobrescribirlas.

El nivel más bajo de resolución/duración es el punto de partida conservador: se sube cuando la pieza final necesite más calidad; no se sube por defecto.

## Formato y formato de salida

El formato es una preferencia de ingeniería del proyecto y no se escribe en el SOP. Se fija antes de empezar:

| Elemento | Qué anotar |
|---|---|
| Orientación | Vertical, horizontal, o ambas |
| Relación principal | 9:16, 16:9, 6:7, 1:1; el proyecto elige una sola relación principal |
| Variantes | Si hace falta sacar además proporciones de corte/publicación |
| Nivel de resolución | Se sugiere el más bajo; se sube si hace falta |

Formas comunes (valores de partida, no una norma): vertical 9:16 y 6:7, horizontal 16:9, cuadrado 1:1. La elegida la decide la preferencia del proyecto.

**El formato de los prompts sigue al modelo elegido.** Consulta en `references/methods/formatRules/` solo el archivo del modelo real seleccionado (`nanoBanana.md`, `geminiImage.md`, `veo.md`, `omni.md`, `xiaomiMimoTts.md`, `geminiTts.md`, `assets.md`, `flowMusic.md`, o `seedance.md` / `minimaxH3.md` por compatibilidad). Una sola pieza usa un solo formato de vídeo; no impongas reglas de Seedance o MiniMax a otros modelos. Si cambias a otro modelo sin archivo propio, toma el más parecido, avisa al usuario y prueba primero 1 pieza.

## Cómo se usa

- Antes de empezar, lee el AGENTS.md del proyecto; si no existe, crea una plantilla **por confirmar** sin rellenar valores por defecto.
- Reutiliza las decisiones explícitas de la conversación y del proyecto. Pregunta solo las pendientes necesarias, agrupando las relacionadas. Registra las elecciones delegadas dentro de su alcance y deja el resto «por confirmar»; la delegación creativa no autoriza consumo.
- No bloquees guion, storyboard ni planificación autorizados por preferencias que solo afecten a generación posterior.
- Prioridad: lo que el usuario diga explícitamente en el momento > estas preferencias > los valores por defecto de la metodología.
- Si el usuario cambia de método: primero trabaja con el nuevo, cuando termines cambia esta línea y anota la fecha.
- No escribas aquí contenido del proyecto, tramas ni decisiones puntuales. Aquí solo se anotan costumbres que se repetirán.

## 1. Recursos y lienzo

**Por defecto: todo en un solo lienzo.** Los recursos, el nodo de estilo visual y las fichas de planos y nodos de vídeo de cada episodio (o cada pieza) van en el mismo lienzo, separados por zonas. Al preguntar la organización del lienzo, propón primero esto; si el usuario dice «lo que sea» o «hazlo tú», anota esto.

| Forma | Cómo se coloca | Cuándo se usa |
|---|---|---|
| Todo en un lienzo (por defecto) | Zona de recursos, nodo de estilo visual y zonas de cada episodio en el mismo lienzo | La mayoría de proyectos; también piezas sueltas y series |
| Un lienzo de recursos + un lienzo por episodio | Los recursos concentrados en un lienzo y cada episodio en su propio lienzo; el lienzo del episodio referencia los recursos | Solo si el usuario la elige, por ejemplo cuando hay muchos episodios y quiere separarlos |

Biblioteca de recursos: los recursos entran primero a la biblioteca y se guarda una copia; en el lienzo se conserva la referencia, no se duplican.

## 2. Disposición del lienzo

- El nodo de texto de estilo visual va arriba del todo y debajo la zona de recursos; cada episodio tiene su bloque, ordenado de izquierda a derecha por número de episodio, con las fichas de planos a la izquierda y los nodos de vídeo a la derecha. Si se divide en varios lienzos, en el lienzo del episodio también van las fichas a la izquierda y los nodos de vídeo a la derecha.
- Conexiones: las fichas de planos se conectan en orden con los nodos de vídeo; el nodo de estilo visual va solo, sin conexiones.
- Si el contenido crece, separa por zonas y mira con zoom; no dividas el lienzo por tu cuenta; solo divides cuando el usuario lo pida.
- Cuándo subir al lienzo: cuando el estilo visual quede fijado, crea el nodo de texto de estilo visual; cuando el guion o la tabla de recursos queden finales, crea el nodo de texto correspondiente; cuando cada prompt quede final, crea su ficha de plano. Si no se puede escribir en el lienzo (error de la herramienta o no hay herramienta de lienzo), escribe solo el documento de trabajo y dilo en la respuesta; «todavía no llegamos a eso» o «primero guardo el texto» no cuentan como imposibilidad. Cuando se pueda, súbelo.

## 3. Nombrado

- Lienzo: por defecto uno solo, con el nombre del proyecto; las zonas se llaman `Recursos` y `Episodio N`. Solo cuando el usuario elija dividir, los lienzos se llaman `nombreDelProyecto-Recursos` y `nombreDelProyecto-EpisodioN`.
- Nodos: los personajes con el nombre del personaje, los escenarios con el nombre del escenario, las fichas de planos con el número de plano.
- Recursos: `personaje-estado-versión`; un estado nuevo lleva nombre nuevo, sin sobrescribir el archivo antiguo.
- Versiones: v1, v2; no escribas «final», «última» ni «corregida».

## 4. Biblioteca de recursos y referencias

- Un recurso entra a la biblioteca tras pasar diez pruebas; el que no pasa no entra.
- En el lienzo se usan referencias, no se copian nodos; de un mismo recurso solo se mantiene una copia.
- En los prompts se usa el número o el nombre de la biblioteca, manteniendo la correspondencia con ella.
- Si un recurso de la biblioteca se revisa, se rehacen las entregas correspondientes según el alcance del cambio; no se vuelve a generar la pieza entera.

## 5. Prompts y generación

- Estilo visual: la sección `## 画风` del `AGENTS.md` es la única fuente; se toma tal cual, sin reescribir ni sacar de memoria. El nodo de texto de estilo visual del lienzo es una copia literal; si difieren, manda el `AGENTS.md` y sincroniza el nodo. Al principio de los prompts de imágenes de recursos se pega este párrafo tal cual; los prompts de vídeo no llevan el estilo visual, el estilo lo aporta la imagen de referencia ya fijada; solo si un vídeo no tiene ninguna imagen de referencia, se pega el texto del estilo visual al principio.
- Recursos: se toman por referencia; no se vuelve a describir su aspecto.
- Modelo de generación: según «Reglas de modelos y prompts»; timbre de TTS y origen de la música: por definir; cuando se defina, se escribe.
- **Audio en la generación de vídeo: activado por defecto** (cuando el modelo lo admite, el sonido se genera en la misma pasada). En los prompts se sigue escribiendo el ruido de fondo, los eventos con segundos y la indicación «música: no escribir»; no se omita el bloque de sonido solo porque esté activado por defecto. Solo en los planos de canto se apaga temporalmente, y es una medida por fallo, no la predeterminada: primero se graba la pista y luego se fija la boca — el método está en `references/methods/sound.md`, punto 1.

## 6. Revisión y entrega

- Se sugiere primero muestrario y luego pieza final; si el cliente pide directamente la pieza final, se sigue al cliente.
- Quién revisa y cuántas rondas de cambios como máximo: por definir.
- A qué nodo se rellena, dónde se exporta y dónde se archiva: por definir.

## 7. Preferencias sugeridas: cortometraje y drama animado (en vigor tras confirmarlas)

Lo siguiente es solo una sugerencia, no está en vigor; consulta solo lo pendiente y, cuando el usuario lo apruebe, escríbelo en el AGENTS.md:

1. Todo en un lienzo: el nodo de estilo visual arriba, la zona de recursos dividida en personajes, escenarios y utilería, y un bloque por episodio.
2. Cuando un recurso esté terminado entra primero a la biblioteca; en el lienzo queda la referencia.
3. En la zona de cada episodio solo van: las fichas de planos de ese episodio y sus nodos de vídeo.
4. Entre episodios no se copian nodos de recursos, solo se referencian; así se evita que el mismo personaje tenga dos versiones.
5. Solo si el usuario quiere gestionar los recursos y los episodios por separado, se cambia a «un lienzo de recursos + un lienzo por episodio».

## 8. Por confirmar

Si algo no te cuadra, pregunta primero; no decidas por el usuario:

- Si la biblioteca permite que el mismo recurso lo referencien varios episodios a la vez
- Si las zonas de episodio se nombran con el número o con el título
- Timbre de TTS y origen de la música
- Límite de rondas de revisión y ubicación de archivo de la entrega

## 9. Formato de registro

En el AGENTS.md se lista con frases cortas, sin tablas largas. Al cambiar algo, se añade la fecha al final de la línea:

```markdown
## 模型 (Modelo)
- Imágenes: (proveedor, modelo y parámetros explícitamente confirmados; pendiente si no los hay)
- Vídeo: (proveedor, modelo y parámetros explícitamente confirmados; pendiente si no los hay)

## 画幅 (Formato)
- Formato principal: vertical / horizontal
- Relación: 9:16 / 16:9 / 6:7 / 1:1 (el proyecto elige una relación principal)
- Variantes: si hace falta una proporción de corte aparte

## 生产偏好 (Preferencias de producción)
- Organización del lienzo: todo en un lienzo, zona de recursos dividida en personaje/escenario/utilería y un bloque por episodio (confirmado el 2026-11-26)
- Audio en la generación de vídeo: activado por defecto (confirmado el 2026-11-26)
```

## 10. Qué no se escribe aquí

- Trama concreta, diálogos, nombres de clientes
- Decisiones puntuales («esta vez haz 30 segundos»)
- Suposiciones aún sin confirmar
- Reglas generales (esas están en SKILL y SOP)
