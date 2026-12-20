# Generación y retrabajo

Se usa en S5: antes de empezar a sacar muestras, fija el presupuesto y el criterio de aprobación; cuando un plano sale mal, a qué capa pertenece, qué se toca primero y cuándo se detiene. Las correcciones concretas están en cada método correspondiente; este archivo se ocupa de la triage y la disciplina.

Sin una autorización estructurada de producción (`productionAuth`) activa que cubra el lote, toda generación se pregunta antes al usuario: qué se genera, cuántas imágenes o piezas, y para qué sirven. Cuando sí existe una `productionAuth` vigente y dentro de los topes aprobados (también heredada por los especialistas delegados de Creative Studio), se avanza sin pedir confirmaciones repetidas por cada llamada, manteniendo intactos la autorización del proveedor, los topes por operación, la comprobación de revocación y la no repetición automática de envíos inciertos.

## 0. Revisión en tres dimensiones (técnica, creativa, auditiva)

Toda pieza que se declara aceptada pasa tres revisiones distintas; ninguna sustituye a otra, y cada una dice solo lo que realmente puede afirmar:

**Revisión técnica** (medible): duración frente a la declarada, resolución y fps, integridad del archivo (decodifica completo), sonoridad integrada (LUFS) y true peak frente al destino, fotogramas negros o congelados **no intencionados**, problemas de sincronización (audio desfasado, subtítulos corridos). Se mide sobre el fichero final exportado, no sobre clips sueltos.

**Revisión creativa** (juzgada con ojos): composición y uso del espacio del formato, movimiento con intención (¿cada movimiento gana algo?), continuidad entre planos y entre motores, claridad (¿se entiende sin audio?), legibilidad de texto en el dispositivo destino, intención narrativa cumplida por escena, coherencia con las referencias aprobadas (Charter §13). Se revisa con **previews animadas** y en los límites entre clips (entrada/salida de cada plano); nunca se aprueba un movimiento complejo basándose solo en fotogramas estáticos — un still no prueba ritmo, continuidad de acción ni ausencia de saltos.

**Revisión auditiva** (solo cuando existe capacidad real de escucha): inteligibilidad de la voz sobre música/efectos, artefactos (clipping, cortes audibles, bombeo del ducking), competencia entre capas, uso de efectos con medida, continuidad sonora entre planos (ambiente, fundidos). **Jamás se afirma haber escuchado un archivo cuando solo se han inspeccionado métricas**: si no hubo escucha real, la revisión auditiva se declara «no realizada» y quedan solo las mediciones técnicas (LUFS/true peak), que no prueban inteligibilidad.

El resultado se anota por dimensión (pasa / no pasa / no realizada) con la evidencia de cada una; una pieza no se declara aceptada con una dimensión en «no pasa» ni se disimula una «no realizada» como aprobada.

## Crítica visual sobre evidencia (MOTION-1)

La revisión creativa anterior se ejecuta, cuando hay evidencia renderizada que juzgar, como **crítica visual** con la skill `motion-designer` (`references/visualCritic.md`): fotogramas representativos, contact-sheets a tamaño de destino y previews animadas cuando el ritmo importa, comparados contra storyboard visual aprobado, dirección artística y lenguaje de movimiento, fidelidad de investigación, especificidad del sujeto, composición y jerarquía, legibilidad en destino, calidad del movimiento, causalidad narrativa, continuidad, ritmo editorial y artefactos. **Un render técnicamente correcto no establece calidad creativa**: esta pasada existe para esa diferencia.

Cada defecto relevante se anota en cinco partes —evidencia visual, diagnóstico, consecuencia perceptiva o narrativa, corrección propuesta y criterio de verificación— sin puntuaciones ni umbrales nuevos (la triage de §1 conserva su ámbito propio y esta pasada no le añade otra escala). Cuando la infraestructura soporta revisión independiente, el crítico juzga solo la evidencia e ignora las explicaciones del constructor; cuando no, la revisión la hace el constructor declarándola **explícitamente no independiente** — nunca se reclama una independencia que no ocurrió ni se hace obligatorio un subproceso crítico. Los patrones de plantilla se diagnostican con `motion-designer/references/rejectedPatterns.md` como diagnósticos contextuales frente a la dirección aprobada, sin prohibiciones universales de efectos.

## 1. Antes de empezar: presupuesto y criterio de aprobación

Antes de empezar escribe «cuántas veces y qué cuenta como aprobado»; no decidas a media sacada según el ánimo. Cuando pidas autorización al usuario, explica estas dos cosas a la vez.

| Tipo de plano | Presupuesto |
|---|---|
| Plano principal | 4–8 veces; si se pasa, cambia palabras |
| Transiciones y planos de enlace | 2–3 veces |
| Grupos, diálogo de varias personas, manos complejas, espejos y superficies de agua | 6–12 veces; primero divide el plano para bajar la dificultad |
| Prueba a baja resolución | 2–4 veces |

Escribe la asignación de uso antes de moverte: «presupuesto de este plano: 6 veces: 3 con las mismas palabras, 2 cambiando la dirección de luz, 1 cambiando la cámara». Dar solo 2 muestras al plano principal y 8 a la transición es el desajuste de presupuesto más frecuente.

**Cinco ítems, cada uno de 1 a 5 puntos**:

| Ítem | 1 punto (descartar directamente) | 5 puntos (lo que quieres en el plano principal) |
|---|---|---|
| Cara | Cambió de persona, rasgos flotando, ojos muertos | Bajo una expresión extrema sigue siendo la misma persona, con microcomportamiento en la mirada |
| Luz | Luz plana, cara rellenada, sin negro real, dirección de luz invertida | Una sola fuente motivada, relación luz-sombra contable, altas luces solo donde se permiten |
| Espacio | Eje cruzado, teletransporte, muebles flotando, profundidad aplastada | Cámara y eje correctos, distancias a puntos de referencia iguales a la referencia |
| Acción | Flotar, atravesar objetos, no tomar forma | Traslación de peso, puntos de contacto, retardo de tela presentes |
| Actuación | Forzar expresiones, esperar indicación, cara muerta | Comportamiento continuo, reacción antes del final de la frase, una elección inesperada pero real |

Descarte y aprobación: cualquier ítem con 1 punto se descarta al instante; cara, luz o espacio por debajo de 3 puntos, descartar; el plano principal aprueba con total ≥ 17 y actuación ≥ 4; la transición aprueba con total ≥ 12 y cara ≥ 3. Después de sacar las muestras solo se puntúa y se ordena; no se discute.

**Si con 20 muestras no eliges ni una, el criterio no está escrito, no que falten muestras.** Para juzgar si un prompt está bien escrito, mira «cuántas veces acierta en 5»; no «si esta vez acertó».

## 2. Triage: primero clava la capa, luego sube la escalera

Antes de corregir, clava el síntoma en una capa:

| Lo que ves | Capa | Qué comprobar primero |
|---|---|---|
| El siguiente plano cambió de persona o de cara | Identidad | Si solo cuelga una referencia de identidad; si la descripción de apariencia compite con la imagen de referencia; si está escrito el bloqueo de identidad |
| La cámara se desliza a plano medio, lo que debía comprimirse no comprime, la cara se deforma | Óptica | Si un plano clava una sola vista; si se escribió vista + distancia + resultado; si se escribió «cara con gran angular» |
| Imagen plana, cara rellenada, sin negro real | Luz | Si están escritos prioridad de exposición, altas luces permitidas, relación luz-sombra y dirección de luz |
| Acción flotando, utilería sin peso, como motor de juego | Movimiento y física | Si se escribieron puntos de contacto, traslación de peso, estado en tránsito; si el total de acciones supera la duración |
| Al mover la cámara el espacio se desmonta, eje cruzado, teletransporte, un objeto se vuelve dos | Espacio y escala | Si hay un mapa espacial invariable por escena; si se escribieron eje, distancias a puntos de referencia y número de objetos |
| La cara actúa y el cuerpo descansa, ojos muertos, extras sincronizados | Actuación | Si hay objetivo y táctica; si la reacción es antes del final de la frase; si cada 1–2 segundos hay un microevento visible |
| Diálogo, labios y timbre derivan entre planos | Diálogo y sonido | Si el bloque de timbre es idéntico carácter por carácter; si a quienes no hablan se les escribió los labios quietos |
| Personas u objetos del plano anterior se cuelan en este, aparece una persona de más | Contexto | Si en el cuerpo hay «antes, ídem, siguiendo el plano anterior»; si las referencias solo cuelgan de las que salen en este plano |
| Cuanto más prohibido, más aparece | Negativo | Si en el cuerpo descriptivo hay «sin X»; cámbialo por estado positivo |
| Luz de borde de la lámina o luz de estudio entra en cada plano | Frontera entre lámina y plano | Si la lámina tiene luz de borde o de estudio; la lámina solo aporta identidad, estructura y color propio |

Después, por cinco escalones, **un escalón cada vez**:

1. **Cambiar palabras**: descripción, unidades, vista, bloqueo. Lo más barato; en el primer fallo solo se permite tocar este escalón.
2. **Cambiar referencia o recurso**: solo si el mismo sitio falla por segunda vez se permite tocar el recurso. Si solo ha fallado una vez y ya rehaces la lámina, reharás tres veces una lámina buena mientras el problema sigue en el prompt.
3. **Cambiar parámetros**: número de piezas, duración, vista; en planos de canto, apaga temporalmente el audio generado.
4. **Cambiar contenido**: si la acción no cabe en la duración o la acción compleja está en el medio, vuelve al storyboard; la acción de transición se convierte en estado ya llegado; dos acciones grandes en un plano se dividen.
5. **Solo se puede rodear**: a priori del modelo, ver apartado 4.

Tres disciplinas: **rellena solo el tramo que falló**, no reescribas el prompt entero — tirarías lo que está bien y la versión siguiente no se podría comparar. **Vuelve a leer el material de referencia, no el prompt de la versión anterior** — si varias versiones seguidas fallan en el mismo extremo, normalmente es que la descripción se ha desacoplado del material. **Di en qué capa está el error antes de corregir**; si el autochequeo de texto pasa pero el resultado sigue desviado, anótalo como desviación de generación; no retrocedas a cambiar la trama y no prometas que con cambiar unas cuantas frases acertará seguro.

## 3. Remuestreo con las mismas palabras o cambio

| Categoría | Ejemplo | Tratamiento |
|---|---|---|
| Sale con remuestreo | Composición ligeramente desviada, relación de luz un poco fuera, altura de las manos, velocidad de la acción, detalles aleatorios de actuación | Remuestreo con las mismas palabras |
| No sale con remuestreo | Deriva de identidad, eje cruzado y teletransporte, flotar y atravesar, carácter de cámara equivocado, composición de la referencia heredada, texto o marca de agua que aparece, sincronía de grupos | Cambiar palabras / cambiar referencia |
| Zona gris | Manos complejas, diálogo de varias personas, espejos y agua, multitudes apretadas | Primero divide el plano para bajar la dificultad; luego, presupuesto pequeño |

Cuatro disciplinas (siempre con autorización explícita antes de cualquier nueva generación que consuma cómputo o cuota):

1. **En una ronda solo cambia una cosa**: semilla, una frase, una referencia o el modelo; nunca reenvíes automáticamente ni cambies de proveedor de pago por tu cuenta.
2. **Si el fallo es incierto o tras un envío potencialmente facturable**, detente y verifica primero si hay medio local o recuperable antes de proponer nada.
3. **Solo tras rechazo confirmado y autorización del usuario** se realiza 1 nuevo intento con parámetros o texto ajustado; nunca lances 2–3 remuestreos automáticos seguidos.
4. **Cuando acierte, archiva**, dejando claro qué ancló: la cara, la luz, la geometría o la composición.

Que salga elegido en baja resolución no equivale automáticamente a la pieza final: anota los parámetros → si el modelo admite un nivel superior y el usuario aprueba el nuevo coste o tope, vuelve a generar una sola pieza para verificar la calidad final.

## 4. Lo que no se puede corregir: a priori del modelo

Si tras dos versiones de cambio sigue el mismo síntoma, decide primero con esta tabla. Si acierta, cambia de estructura; no añadas más descripción.

| Lo que ves | Causa | Qué se hace |
|---|---|---|
| Luz plana, cara rellenada | A priori de relleno de luz | Semi-corregible: escribe a fuego la exposición contraluz y permite que la cara entre en sombra profunda; si sigue plana, cambia a composición contraluz o escena nocturna |
| Cuanto más prohibido, más aparece | La negación inyecta el concepto en la imagen | Corregible: cambia a frase positiva y acótala por los dos lados |
| Más de 15 personas colapsa a 3–5 | La multitud se toma como individuos contables | Rodear: la multitud como recurso + secundarios en primer plano; escribe cuerpos en los bordes, no el número de personas |
| Escribir «gran angular» y la cara se deforma al primer tiempo | Toma el estereotipo más extremo | Rodear: escribe grados más distancia |
| Movimiento de cámara compuesto promediado | Dos movimientos en un plano | Rodear: deja solo un eje principal |
| Boca al vacío, se niega a cantar | Falta de capacidad | Rodear: primero la pista, apaga el audio generado, clava los labios, coloca la pista en post |
| Los adjetivos no restringen nada | Las palabras decorativas amplían el espacio de muestreo | Corregible: cámbialas por hechos comprobables |
| El último clip solo queda uno o dos segundos | Mecanismo de duración | Rodear: reordena los clips y reparte por igual |
| Las palabras de equipo casi no sirven | El modelo de vídeo no reconoce equipo | Rodear: en el vídeo escribe el resultado; las palabras de equipo solo para imágenes |

Cuando se decida «rodea», escribe el método de rodeo en el archivo de estado del proyecto; la versión siguiente lo usa directamente.

## 5. Dónde parar: mira si el fallo es de la misma forma

- **Si siempre falla en el mismo sitio (misma forma)** → cambia solo esa línea de palabras; no toques la estructura.
- **Si cada vez falla distinto (distinta forma)** → simplifica el plano, no la frase: divide en dos, borra una acción, cambia de ángulo.
- Si un mismo plano lleva más de diez versiones sin pasar, cambia de plano, no de frase. En ese punto ya está fuera del límite de capacidad del modelo; seguir picando es coste hundido.
- Pasada la línea de parada, no vuelvas a enviar la redacción original. Borrar solo adjetivos no sirve — el plano en sí no cabe; borrar palabras no lo salva.

> Ejemplo: la puerta no se abre de ninguna manera, el actor se demora en la puerta y se congela. La solución es escribir «ya está forzando la puerta» al principio de este plano, y el proceso de acercamiento va en otro plano.

## 6. Primero reduce el fallo a una palabra

Al rehacer, pregúntate primero: ¿este fallo se puede reducir a **una palabra**? Si sí, anótalo en el registro de palabras disparadoras del proyecto y límpialo por familias de palabras, no por palabra suelta:

| Palabra disparadora (familia) | Qué hizo el modelo en realidad | Cámbialo por |
|---|---|---|
| 柔、柔和、轻轻地 (suave, suavemente, con cuidado) | Luz suave, foco suave, sombras blandas | bajo, ligero, pequeño, débil |

Si solo registras fenómenos como «los ojos se ven muy falsos», la próxima vez no se podrá buscar y se volverá a cometer; si registras la palabra suelta y no la familia, «轻柔» (suave y ligero) se escapará.

## 7. Convierte los juicios en reglas

La biblioteca de reglas es un registro de cicatrices, no un manifiesto estético: solo merecen fijarse los juicios que «hayan tirado un plano por no haberlo escrito». Antes de escribir una, pasa las tres preguntas:

1. ¿Se reproduce entre planos? Lo ocasional solo va al registro.
2. ¿Se puede atar a un bloque o hueco concreto? Si no puedes responder «dónde cambiar», no la escribas.
3. ¿Solo vale en esta pieza? Si es así, va al archivo de estado del proyecto o al nodo de reglas del lienzo; si vale en todas las piezas, ahí se propone mejorar la metodología de esta skill.

Los ítems son siempre de tres partes: **síntoma → arreglo → en qué bloque se pone**. Los fallos nuevos se añaden como ítems nuevos; los viejos no se reordenan ni se borran. Que una regla esté escrita no significa que se cumpla: periódicamente toma unos prompts ya aprobados y revísalos; si la regla no se ejecutó, complétala; no des por «en vigor» algo que solo está «escrito en un documento».

> **Revisión técnica de audio (CREATIVE-1a)**: incluye estéreo real verificado por canal (no solo presencia de dos canales), ventanas de cue respetadas, ausencia de duplicación con el audio nativo cuando se conserva, y LUFS/true peak medidos sobre el archivo codificado contra el objetivo del destino — medición posterior del agente/operador, nunca automática del renderer.
