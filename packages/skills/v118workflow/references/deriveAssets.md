# Análisis de activos derivados

Analiza las variantes visuales que necesita el guion ya confirmado de este episodio y los diseños que el usuario añada explícitamente; en esta fase no se generan imágenes. La operación de lienzo está en [canvasOperations.md](canvasOperations.md).

## Entradas y destino

- Lee el guion oficial de este episodio de `Lienzos/guion.json`; lee de `Lienzos/activos.json` los activos base, las variantes existentes y su estado de confirmación.
- Juzga directamente según guion y descripción de activos; no se exige que el plan de dirección aporte la vieja "lista de preplan de derivados".
- La lista de derivados y las relaciones padre-hijo se escriben unificadas en `Lienzos/activos.json`; el lienzo del episodio solo conserva referencias y notas de tomas aplicables.
- El activo padre debe existir de verdad; si falta el activo base, registra el hueco y vuelve a la fase de activos base; sin inventar nodo padre ni crear activos base en secreto.

## Carga de conocimiento antes de ejecutar

- Lee "capas de vestuario de personaje" y "variantes de escenario" del [Método de diseño de activos](knowledge/assetDesign.md); con necesidades explícitas de estados de utilería u otros, lee su sección correspondiente.
- Lee la rama actual de [Estilos de arte y reglas visuales](knowledge/visualStyles.md) y releé del lienzo de activos los "acuerdos visuales del proyecto", la tarjeta de diseño del activo padre y la imagen padre confirmada.
- Refina con el conocimiento los "ítems que no cambian, ítems que pueden cambiar y cambios en cadena de material/iluminación"; escríbelo en el lienzo de activos; que el conocimiento de diseño esté disponible no amplía el alcance de extracción por defecto de la tabla siguiente.

## Alcance de extracción automática por defecto

| Tipo | Sí se extrae | No se extrae |
|---|---|---|
| Personaje | Cambio completo de vestuario, efecto de transformación, cambio de forma por complexión o estructura | Expresión instantánea, ojos enrojecidos, primeros planos locales de ojos/manos/boca, pose de un solo plano |
| Escenario | Variantes de tramo horario del mismo lugar: día, noche, amanecer, atardecer | Solo cambio de cámara, cambio de clima, estado de daño |
| Utilería | Este flujo no deriva automáticamente | Todos los estados de utilería |

Este es el límite de extracción por defecto de v1.1.8. Cuando el usuario pida explícitamente diseño extra de clima, cámara u estado de utilería, registra esa necesidad y usa directamente el método de conocimiento correspondiente; no te limitan las exclusiones por defecto de la tabla; con pedido explícito no vuelvas a preguntar si hace falta; solo confirma los diseños y el plan de generación aún no fijados.
La extracción automática por defecto se guía por estados de activo estables, reutilizables y que cambian el aspecto de reconocimiento general; que la trama lo escriba importante no implica crear activo. Las imágenes de referencia extra ya confirmadas por el usuario pueden mantener identidad y forma y cambiar solo la cámara o el estado designado.
Cuando un estado ya tiene imagen confirmada, se reutiliza primero; con versión en revisión, sigue corrigiendo; sin crear variante homónima.
Cada activo padre suele necesitar solo1–5 variantes con fundamento; sin necesidad, se queda en cero.

## Análisis y escritura

1. Activo por activo, contrasta con el guion y las necesidades explícitas del usuario; registra la escena, la frase o la base de la necesidad que provoca el cambio.
2. Distingue estado base y estado destino; escribe "diferencias con el estado base" y "características de identidad a conservar".
3. En extracción automática por defecto, comprueba si el cambio se puede expresar con acción, expresión o composición de un solo storyboard; si se puede, no crees derivado; los diseños de imagen de referencia independiente ya pedidos por el usuario se preparan en ese alcance.
4. Coteja variantes existentes; reutiliza o corrige; alta de borrador solo en estados sin registro correspondiente.
5. Escribe en el lienzo unificado de activos y registra la referencia real de lienzo/nodo del activo padre; sin solo sacar una lista en el chat.
6. Materializa el diseño según el conocimiento: en cambio de vestuario, escribe los cambios reales de maquillaje/peinado/segunda capa/prenda principal/calzado/accesorios, no un reinicio completo; en tramo horario, fuente de luz, longitud de sombras y luces encendidas/apagadas; en estado extra de utilería, respuesta concreta del material. Devuelve también estilo, paleta, material y elementos bloqueados de la imagen padre; solo tras confirmar se puede usar para generación.

## Entregables verificables

Cada ítem contiene: activo padre y referencia de imagen padre, nombre del derivado, tipo, ítems que no cambian, descripción del cambio, diseño visual concreto, base en guion o necesidad del usuario, episodios/escenas aplicables, estado de la imagen.
El nombre debe ser corto e identificable, por ejemplo "Personaje·traje de combate" o "Patio·noche"; relación trazable con el activo padre.
La descripción usa "diferencias con el estado base · características visuales del destino"; sin ampliar sin fundamento la identidad del personaje o el mundo.
Si la imagen padre no está confirmada o no es legible, se puede guardar el borrador de diseño; no se marca como generable ni se afirma que hay imagen de referencia usable.
Sin variantes que cumplan condiciones, escribe "sin derivados que añadir" y el alcance de verificación en el lienzo de activos y sincroniza el progreso de este episodio.

## Relectura y confirmación

1. Relee el lienzo de activos; coteja cantidades de alta/reutilización de esta vez, referencias de activo padre, base en guion y estado de imagen.
   A la vez coteja que el diseño sigue el acuerdo de estilo correcto: cambio de vestuario no cambia la cara; cambio de horario no cambia el lugar; representación del medio, material y cambio de estado coherentes; las variantes extra tienen base de confirmación aparte.
2. Muestra los tres grupos de resultados: nuevos, reutilizados y entradas pendientes; indica explícitamente que las imágenes aún no se generaron.
3. Deja que el usuario confirme todo, parte, ajustar u omitir; los derivados omitidos no pueden seguir usándose como imágenes disponibles.
4. Escribe el alcance confirmado en el lienzo de activos y el progreso de este episodio; detente en esta fase.
5. Después, según [generateAssets.md](generateAssets.md), genera el subconjunto confirmado; no inicies tareas automáticamente.

## Transferencia tras generación parcial u omisión

Escribe ítem por ítem "estado de trama necesario, imágenes disponibles, elección del usuario, episodios/escenas afectados, estado posterior"; sin dejar solo la palabra "omitido".

- Imagen adoptada que ya coincide con el estado: reutilízala directamente y registra el origen real; sin nueva generación.
- Solo estado base sin el estado pedido: conserva los requisitos de trama (cambio de vestuario, noche…) y el registro de no generado; no hagas pasar la imagen base por derivada. El storyboard aún puede escribir el borrador de texto completo, pero las tomas afectadas se marcan "pendiente de material/pendiente de confirmación de plan"; no entran a generación de medio correspondiente ni se afirma que el episodio es producible.
- Si el usuario quiere seguir con las imágenes existentes, plantea un plan sustituto concreto explicando cómo conservar la trama y el estado visual; solo si ese plan se confirma y el modelo actual lo soporta se actualizan los storyboard y las referencias reales; no borres el cambio de vestuario/noche automáticamente ni interpretes "omitir generación" como conformidad con degradación visual.
- Las tomas no afectadas por el hueco pueden continuar con el subconjunto confirmado por el usuario; el episodio se registra como parcialmente completado y se conserva el alcance sin resolver. Sin nueva autorización del usuario, no relances tareas derivadas omitidas porque el downstream lea el hueco.

El manejo de conflictos entre fuentes y los avisos de decisión de la versión antigua está en [sourceMap.md](sourceMap.md).
