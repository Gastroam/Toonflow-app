# Estructura de los prompts de MiniMax H3

Formato y uso de los prompts de vídeo de MiniMax H3. H3 lee el prompt como una línea temporal en orden y genera audio e imagen en la misma pasada. Las emociones se escriben siempre como parte, orden y grado; nunca como palabras abstractas de emoción.

**Este archivo es la excepción a la regla de «siempre en chino»**: los nombres de claves, el marcado de planos, las etiquetas, el vocabulario fijo y las frases fijas son la sintaxis fija del modelo y deben usarse en inglés tal cual, sin traducir, sin cambiar mayúsculas y sin inventar palabras nuevas. La narración dentro de los valores de las claves se escribe en chino.

## 1. Cuándo elegir H3

La diferencia entre los dos formatos está en el soporte estructural: H3 es «clave + una línea temporal continua»; Seedance es «bloque + posición jerárquica». Una pieza usa un solo formato.

| Necesidad | Elección |
|---|---|
| Audio e imagen en la misma pasada, sincronización de labios, diálogos multilingües | H3 |
| Escribir el grado de conservación por referencia (conservar entero / conservar parcialmente / transferir solo el movimiento) | Las seis claves de H3 |
| La duración de la pieza o el número de referencias supera el límite de H3 | Seedance |
| Geografía espacial, contrato de iluminación, física por material, bloqueos por grupos muy detallados | Seedance |

Cambiar de formato a mitad implica perder cosas; primero reconoce la pérdida y luego convierte:

| Dirección | Qué se pierde | Remedio |
|---|---|---|
| H3 → Seedance | Las palabras de conservación de cuatro niveles no tienen equivalente | Escribe en las frases de responsabilidad individual «solo aporta X; lo demás lo da el prompt» |
| H3 → Seedance | Vinculación del hablante, acción de cierre, frase de bloqueo de labios | Bájalas al bloque condicional de diálogo de Seedance |
| Seedance → H3 | Bloqueo positivo, física por material, contrato de iluminación, geografía espacial | Cógelas en prosa y unos pocos negativos; la precisión se pierde seguro |
| Seedance → H3 | Los seis tipos de corte y la numeración de referencias compartida | Cámbialos por `[Shot N] At MM:SS.mmm`; usa las cuatro familias de etiquetas Subject / Picture / Video / Audio |

## 2. Capacidad (caduca)

Trabaja con estos valores; si el usuario o la interfaz de la plataforma dan otra cifra, calcula con la nueva.

| Elemento | Valor de partida |
|---|---|
| Duración | 4–15 segundos enteros |
| Resolución | 768P o 2K |
| Frecuencia de imágenes | 24fps |
| Audio | Se genera junto con la imagen; admite chino, inglés, francés, alemán, italiano, japonés, coreano, portugués, ruso, español y árabe |
| Formato | adaptive, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16; en texto puro hay que dar una relación concreta |
| Límite de referencias | 9 imágenes / 3 vídeos / 3 audios, hasta 12 archivos en total por generación; el audio no puede ser la única referencia |
| Modos excluyentes | El anclaje de una imagen y el «sujeto reutilizable» se excluyen mutuamente; el anclaje de dos fotogramas (inicio y fin) usa solo dos imágenes |
| Límite del prompt | 7000 caracteres |
| Parámetros | No hay seed, negative prompt ni guidance; los negativos se escriben en prosa (ver sección 9); los parámetros de nodo no entran al cuerpo |

## 3. Estructura de claves

El orden de las claves es fijo. La diferencia entre tres claves y seis claves no es de detalle, sino de **si existe relación de referencia**.

**Tres claves** (sin sujetos reutilizados entre planos):

```
integrated_multimodal_description: {línea temporal por plano; hablante (S1) y <d>[idioma] diálogo</d>; el sonido sincrónico del plano también va aquí}
overall_soundscape: {sonido ambiente, sonido de acciones, voz no verbal; relación con referencias de audio}
non_diegetic_music: {instrumentos, ritmo, cambios dinámicos; o N/A}
```

**Seis claves** (se sube si se cumple cualquiera de estas): el mismo personaje, escenario o utilería debe reutilizarse entre planos; hace falta transferir acciones; hace falta copiar o referenciar audio; hay que declarar el tipo de tarea en el summary; hay que escribir el grado de conservación por referencia.

```
subject_definitions:
<Sujeto 1> {contenido}, procedente de <Picture 1>, conserva {rasgos concretos}.
<Video 1> asume {rol de edición / continuación / estructura} (si aplica).
<Audio 1> aporta copy o reference para <Sujeto 1> (S1) (si aplica).

summary:
{etiqueta del tipo de tarea + relaciones principales de referencia, un párrafo}

retention_analysis:
{modo de conservación de cada referencia}

detailed_description:
{escrito plano a plano en orden de reproducción; las etiquetas de referencia van en línea en el punto donde aplican}

overall_soundscape:
{sonido ambiente, sonido de acciones, voz no verbal; relación con referencias de audio}

non_diegetic_music:
{relación entre la música y los audios de referencia; o N/A}
```

Las seis claves se conservan todas; las líneas `<Video N>` / `<Audio N>` que no se usen se borran; sin música se escribe `N/A`. summary y retention_analysis no se escriben como descripción de imagen; si no, el cuerpo se convierte en un manual y además consume caracteres.

## 4. Marcado de planos

| Posición | Cómo se escribe |
|---|---|
| Primer plano | `[Shot 1]`, sin marca de tiempo |
| Cada plano siguiente | `[Shot N] At MM:SS.mmm` |
| Marca de tiempo | Estrictamente creciente, sin superar la duración total |

Si falta la marca de tiempo o no es creciente, se corta en diapositivas. Los cambios de distancia se expresan preferiblemente con movimiento de cámara; no se fuerza un corte a plano nuevo.

## 5. Etiquetas en línea

| Etiqueta | Semántica |
|---|---|
| `<Subject N>` | Contenido reutilizable extraído de recursos: personas, objetos, escenarios, ropa, utilería, interfaces, estilo, movimientos, efectos |
| `<Picture N>` | La imagen en sí como fotograma inicial, final, fotograma clave, ancla de composición o plan de storyboard |
| `<Video N>` | El vídeo de origen se edita / continúa, o aporta plano, ritmo o estructura de tiempos, o asume la transferencia de movimiento |
| `<Audio N>` | El audio que se usa: copia, o referencia de timbre, música o compás |

- Cuando la imagen solo sirve para definir personaje, producto, escenario o ropa, se escribe dentro de la definición de `<Subject N>`; no se lista `<Picture N>` aparte; solo se lista aparte cuando la imagen en sí ancla un fotograma.
- Un `<Subject N>` puede referenciar a la vez imagen, vídeo y audio.
- En las frases fijas se usa el nombre desnudo `Image 1` / `Video 1`; en el resto de posiciones, `<Picture N>` / `<Video N>`.

## 6. Diálogo y labios

| Forma | Cómo se escribe |
|---|---|
| Diálogo de una persona | `(S1)：<d>[idioma] {original}</d>` |
| Varias hablando a la vez | `(S1,S2)：<d>[idioma] {original}</d>` |
| Voz en off | Se declara off-screen; el personaje visible en cuadro tiene los labios cerrados |
| Continuación entre planos | `<scenetrans>` |
| Cortado a mitad | `<cutoff>` |
| Sin diálogo | Escribe explícitamente «sin diálogo, labios cerrados en todo momento» |
| Texto en pantalla | Cita el original entre comillas dobles inglesas: `escrito "{original}"` |

La numeración de hablantes sigue el orden de emisión `(S1)`, `(S2)`; la misma persona reutiliza su número en los planos siguientes; la identidad, el tono y la acción se escriben fuera de la etiqueta.

**Los labios se alimentan bien en la capa de generación; no se dejan para la postproducción**:

1. En cada plano, como máximo una frase dentro de `<d>`; las frases largas se dividen en planos — la frase larga es la primera causa de deriva de labios.
2. Después de cada frase, una acción de cierre (girar la cabeza, dejar el vaso, bajar la mirada) y escribe los labios cerrados; si no, la boca sigue moviéndose después de hablar.
3. Los planos de diálogo se quedan en plano medio-corto o más cerrado; con el sujeto demasiado pequeño no se apuesta por los labios.
4. La descripción de sonido escribe tono y ritmo («en voz baja», «hablando despacio»); la descripción del timbre del mismo personaje no cambia ni un carácter entre planos.
5. Al usar audio de referencia, recórtalo al fragmento objetivo, dejando un poco de silencio al principio y al final, con una duración que encaje con el vídeo.
6. La frase de diálogo debe entrar en `<d>`; si no entra entre comillas, el sonido se convierte en voz en off y la boca no se mueve.

## 7. Vocabulario fijo

**Tipo de tarea** (para summary; se pueden combinar con `+`): `keyframe completion` / `reference generation` / `video editing` / `video continuation` / `audio reuse` / `audio reference`

**Palabras de conservación** (para retention_analysis):

- Visual: `fully_preserved` (lista los rasgos concretos que no cambian) / `partially_preserved` (indica qué parte cambió) / `attribute_transfer` / `weak_reference` (solo categoría similar)
- Audio: `fully_copy` / `partially_copy` / `reference` / `weak_reference`

**Movimiento de cámara**:

| Tipo | Palabra |
|---|---|
| Zoom | Zoom In / Zoom Out |
| Profundidad | Push In / Pull Out |
| Traslación lateral | Truck Left / Truck Right |
| Subida y bajada | Pedestal Up / Pedestal Down |
| Barrido | Pan Left / Pan Right / Tilt Up / Tilt Down |
| Órbita | Arc Shot |
| Seguimiento | Tracking Shot |
| Subjetiva | POV |
| Rotación | Roll Clockwise / Roll Counterclockwise |
| Temblor | Shake Slightly / Shake Strongly |
| Fija | Static Shot |

Los modificadores van detrás de la palabra de movimiento: amplitud `with small amplitude` / `with large amplitude`, velocidad `at slow speed` / `at fast speed` (la media no se escribe). El movimiento se escribe como frase, no como instrucción entre paréntesis. Si hay que congelar el fotograma, obligatoriamente `Static Shot`.

## 8. Frases fijas

Se usan tal cual, sin añadir ni quitar palabras. La frase de alineación va en una línea aparte, antes de las claves del cuerpo.

```
Anclaje de una imagen (fotograma inicial):
For the target video, at 0.00 seconds, <Picture 1> from [Shot 1] is fully referenced.

Anclaje de dos imágenes (inicio + fin):
Picture 1 from [Shot 1] aligns to 0.00 seconds; Picture 2 from the actual final [Shot N] aligns to the exact S.SS-second end time.

Anclaje de una imagen (solo fotograma final):
<Picture 1> from the actual final [Shot N] aligns to the exact S.SS-second end time.

Anclaje de fotograma intermedio:
At {MM:SS.mmm}, the composition aligns to <Picture N>.

Transferencia de movimiento:
Use Image 1 for the subject's appearance and identity.
Use Video 1 for the body movement only.
The subject from Image 1 performs the same movement as Video 1,
in a plain studio with soft even lighting, full body in frame.
```

Sin anclaje de imagen no hay línea de alineación; el cuerpo empieza por `integrated_multimodal_description:`. La declaración de conservación de la transferencia de movimiento va en retention_analysis: `Video 1 的身体动作、节奏与走位被 attribute_transfer 到 <Sujeto 1>，保留表演时序但不复制画面。`

## 9. Fronteras de capacidad de negativos y referencias

**No hay negative prompt; la negación en prosa es el único control negativo**, y se escribe al final de detailed_description o en una línea aparte. Hay que bloquear tres categorías:

- **Lo que menciona el diálogo no es lo que hay en la imagen**: si el diálogo dice «recuerdo esa pistola», en la imagen no debe aparecer ninguna pistola.
- **Si no quieres música, escribe explícitamente «sin música»**; si quieres música, escribe instrumentos, ritmo y dinámica; no escribas a la vez `N/A`.
- **Los personajes o grupos que no deberían aparecer, en una línea aparte.**

Pregúntate punto por punto: ¿qué es lo que el modelo probablemente dibujará de más, qué dejará de dibujar, qué objeto moverá, qué prenda cambiará? Si la negación se escribe como «sin cosas raras», el modelo no sabe qué bloquear.

**La transferencia de movimiento es un seguimiento semántico, no un bloqueo de esqueleto**: la frase de transferencia indica `body movement only`; en retention_analysis se usa `attribute_transfer` y se escribe «sin copiar la imagen»; cada movimiento escribe quién, qué hace, amplitud, velocidad y estado final; en rotaciones o movimientos complejos se añade anclaje de fotograma intermedio; con varios personajes en cuadro, una acción independiente por persona. Si solo escribes «el movimiento del vídeo de referencia», la apariencia se trasladará también; si la conservación se escribe como `fully_preserved`, se copiará el cuadro entero.

**La cámara se escribe como relación espacial**: dónde está la cámara, hacia dónde filma, hacia dónde mira el sujeto, qué hay de fondo; de las cuatro, al menos dos. El fondo es el ancla para verificar la cámara; si cambias la cámara, la descripción del fondo debe cambiar; en un contrapicado los dos planos van en direcciones opuestas y las cámaras en par (A filma a B desde detrás de su hombro derecho, B filma a A desde detrás de su hombro izquierdo). Si solo escribes «plano por encima del hombro», obtendrás altura y orientación aleatorias.

## 10. Cómo revisar cuando algo sale mal

Cada fallo se corresponde con una de las líneas de abajo; cambia solo la causa raíz de esa línea.

| Síntoma | Causa raíz | Arreglo |
|---|---|---|
| Acciones mal, orden revuelto | No se escribió por tiempo, varios cambios principales en un plano | Escribe plano a plano y tiempo a tiempo; un cambio principal por plano más estado final |
| Expresión rígida, de estatua | La emoción no se materializó físicamente; a los personajes que no hablan no se les dio instrucción | Añade mirada, párpados, comisuras, respiración, manos |
| Labios moviéndose mal, deriva | Sin diálogo no se bloquearon labios, no se vinculó al hablante, frase larga sin dividir, sin acción de cierre tras la frase | Según los seis puntos de labios de la sección 6 |
| El sonido se vuelve voz en off, la boca no se mueve | La frase no entró en `<d>` | Que la frase entre en `<d>` |
| El personaje deriva, cambia de ropa | En la conservación no se listaron rasgos concretos, no se declaró el estado de la ropa | Completa la definición de `<Subject N>` y los rasgos conservados; si cambia de ropa, cambia la descripción |
| Cortes caóticos, efecto diapositiva | Falta la marca de tiempo o no es creciente | Marcas de tiempo crecientes; los cambios de distancia con movimiento de cámara |
| Quería congelar y se movía | No se escribió `Static Shot` | Añade `Static Shot` |
| La música no corresponde | La música se escribió con palabras abstractas o las claves de audio se contradicen | Escribe instrumentos, ritmo y dinámica, o `N/A` |
| El fondo se voltea | Un movimiento de rotación con solo una referencia de fondo | Añade anclaje de fotograma intermedio |

Verificación final en una frase: repasa plano a plano imaginándolo; en cada plano debes poder ver la imagen, oír el sonido y saber cómo se mueve la cámara.

## 11. Autochequeo de entrega

Antes de entregar cada prompt, revisa punto por punto. El resultado se explica en la respuesta, un ítem por línea, cada ítem con su justificación (por ejemplo, «numeración de referencias: en esta pieza van correlativas 1–3, las definiciones coinciden con el cuerpo»); lo que no te cuadre se escribe «sin verificar»; no escribas un genérico «todo correcto», no lo fusiones en un párrafo; no se pega al cuerpo del prompt.

- [ ] El texto completo del prompt ya está guardado: el nodo de texto de la ficha de plano en el lienzo, o el archivo de trabajo del directorio del proyecto; no solo en la conversación
- [ ] Si un archivo contiene varios prompts, cada uno es un texto completo utilizable por separado; no se escribe «ídem al anterior»
- [ ] En la descripción no se ha pegado el texto de estilo visual ni se repite el estilo visual (ya lo aportan las imágenes de referencia); solo cuando esta pieza no tiene ninguna imagen de referencia se pone el texto de estilo visual al principio de la primera clave de descripción (`integrated_multimodal_description` en tres claves, `detailed_description` en seis), idéntico carácter por carácter al `## 画风` del `AGENTS.md`
- [ ] Los nombres de claves, las etiquetas y el vocabulario fijo están en inglés según este archivo, y el orden de las claves no se ha movido
- [ ] La negación solo aparece en prosa al final de la descripción; el resto del cuerpo son estados positivos
- [ ] Comparación plano a plano de apertura y primer tiempo: una acción ya hecha en la apertura no se repite en la descripción; la posición y orientación del personaje (cara, torso, morro del coche) son coherentes antes y después
- [ ] Solo se representan las acciones del alcance de esta pieza: lo ya hecho en la pieza anterior no se repite, y las de la siguiente no se adelantan
- [ ] Revisa según en qué lado está la cámara: quien da la espalda a la cámara no se le ve la cara, no se escriba luz ni expresión facial; quien estuvo presente en la pieza anterior (personas y animales) en esta pieza o está en el cuadro o se indica claramente a dónde fue; una mano solo lleva un objeto cada vez
- [ ] Las marcas de tiempo aumentan plano a plano; la suma de los planos es igual a la duración de la pieza; la duración es un número entero de segundos y cae en el rango por generación
- [ ] Todas las frases de diálogo están en `<d>`, idénticas al guion carácter por carácter; como máximo una frase por plano en `<d>`; en los planos sin diálogo se ha escrito los labios cerrados
- [ ] La ventana de tiempo de cada frase alcanza para decirla: caracteres ÷ segundos de ventana no supera 5; calcula cada frase y escribe el resultado en el autochequeo; si se pasa, divide el plano o alarga
- [ ] `<Subject N>` y `<Picture N>` van correlativos desde 1, con las definiciones coherentes con el cuerpo; una referencia cuya imagen aún no existe se escribe como「待补：{recurso}」(pendiente: {recurso}) y no se cuenta como vinculada
