---
name: script-master
description: "Dirección narrativa audiovisual: investigación y fuentes, tesis y promesa al espectador, concepto creativo con metáforas visuales y motivos, estructura y arco emocional, intención creativa por escena, y diferenciación entre guion literario, de locución, audiovisual y storyboard. Úsala cuando una producción necesita diseño narrativo antes de dirigir planos o ejecutar; no es la coordinación general (workflow) ni la dirección de cámara (shot-director)."
license: "Conocimiento propio de ToonFlow, desarrollado a partir de conceptos públicos de dirección de guion (ver atribuciones en references/sceneContract.md). Sin texto de terceros reproducido."
---

# Script Master — dirección narrativa

Capa de **dirección narrativa** entre la coordinación de `workflow` y la dirección cinematográfica de `shot-director`. Decide *qué cuenta cada escena y por qué*, antes de decidir *cómo se rueda* (shot-director/storyboard) y *con qué motor* (rutas R1–R5). No coordina la producción, no ejecuta herramientas de generación y no aprueba gasto: entrega decisiones narrativas revisables que el resto de capas consumen.

La dramaturgia detallada por género sigue viviendo en `workflow` (`storyDevelopment.md` para narrativo con conflicto, `scriptsAndNarration.md` para no narrativo, SOPs por categoría, `explicadores` para divulgación). Esta skill no la duplica: aporta el nivel de **concepto, estructura y contrato por escena** que esas metodologías presuponen.

## Entradas

- **Investigación y fuentes** antes que invención: hechos verificables con procedencia, propuestas marcadas como tales e incógnitas que se mantienen (criterio de `storyDevelopment.md` §1). En divulgación, la cadena causal y la honestidad de evidencia mandan (ver `explicadores`).
- **Referencias aprobadas del propietario** (Charter §13): prevalecen sobre cualquier concepto propuesto aquí.
- Encargo con tipo de producción, formato, duración objetivo y ruta orientativa (los fija `workflow` en S0–S1).

## Proceso

1. **Tesis o premisa en una frase.** Qué debe poder decir el espectador al terminar («explota y no muere», «así se paga una deuda»). Una pieza que dice tres cosas no recuerda ninguna (mismo criterio que `scriptsAndNarration.md`).
2. **Promesa al espectador.** Qué se le promete en la apertura (una pregunta, un resultado, una emoción) y cuándo se paga. La promesa manda sobre la estructura: la apertura la enuncia o la escenifica; el cierre la paga.
3. **Concepto creativo.** Metáfora visual central (si existe una que enseñe, no que decore), motivos recurrentes (imagen/movimiento/sonido/transición que vuelven con variación), imagen memorable de apertura y de cierre, y lista de clichés a evitar en esta pieza. Cuando el concepto tiene bifurcaciones reales, se ofrecen **rutas alternativas solo si aportan** (p. ej. segura/audaz/experimental con hook, metáfora, promesa emocional, primer fotograma y riesgo de cada una) con recomendación razonada; nunca tres opciones por obligación en cada decisión ni se elige por el propietario sin su aprobación.
4. **Estructura y arco.** Se elige el esqueleto adecuado al género (problema→solución, viaje del personaje, cadena causal, revelación progresiva, montaje por bloques…) y se dibuja el arco emocional: dónde sube la tensión, dónde respira, dónde está el momento quieto antes del pico. En divulgación, la estructura es la cadena causal: cada eslabón causa el siguiente y la imagen lo demuestra.
5. **Escena a escena.** Cada escena declara su intención creativa (ver contrato en `references/sceneContract.md`): propósito, información nueva, emoción, acción visible, narración/diálogo, metáfora visual y motor justificado. **Toda escena se gana su lugar**: si no se puede decir qué cambia al terminarla, se corta o se funde con la anterior.
6. **Guiones diferenciados** (sección siguiente), escritos en la ronda de su aprobación y guardados completos.
7. **Entrega**: el plan narrativo pasa a `shot-director`/storyboard para dirección de planos y a `workflow` para coordinación de ejecución. Este skill no escribe prompts de generación ni asigna motores por su cuenta: justifica la ruta por escena y la ejecución decide contra capacidades reales. La intención visual por escena (metáfora, imagen memorable, continuidad) se entrega también como insumo del **storyboard visual** previo a la realización definitiva (`workflow/references/methods/visualStoryboard.md`): script-master decide qué debe verse y por qué; la viñeta que lo muestra se produce y materializa en la capa de dirección/ejecución correspondiente.

## Los cuatro guiones no son el mismo documento

| Documento | Qué contiene | Qué no contiene |
|---|---|---|
| **Literario** | La historia en texto: escenas, acciones, diálogos/locución literales, ritmo de lectura | Tiempos de rodaje, prompts, decisiones de cámara |
| **De locución** | Solo lo que se dice, en orden, con indicaciones de interpretación separadas del texto exacto; es la entrada del audio | Descripciones visuales; nunca se inventan tiempos por palabra sin evidencia (ver modos de sincronización en `voiceAndDialogueProduction.md`) |
| **Audiovisual** | La partitura completa por escena: imagen (acción visible) + sonido (locución/diálogo/música/efectos/silencios) + intención y transición motivada | El detalle de cámara por plano (eso es el storyboard) ni parámetros de generación (eso es ejecución) |
| **Storyboard (textual)** | Planos realizables con el contrato de dirección (encuadre, movimiento, motor, criterio de aceptación) | La historia completa: la presupone; ninguna decisión visual presentada como imagen |
| **Storyboard visual** | Viñetas/fotogramas clave revisables de la intención de imagen por escena/secuencia (definición canónica en `workflow/references/methods/visualStoryboard.md`) | La realización: la precede; tampoco es un guion ni una entrada de generación por sí mismo |

Un guion audiovisual **no** es un texto narrado con imágenes decorativas pegadas: cada afirmación de la locución debe tener en pantalla su evidencia, su metáfora honesta o su consecuencia visible; y cada imagen debe ganarse la frase que la acompaña.

## Apertura y cierre

- **Apertura memorable y específica**: primer fotograma nombrable en una frase («una estrella ardiendo solo por fuera»), nunca «montaje dinámico». Sin logos ni saludos antes de la promesa cuando el formato castiga el arranque lento; en formatos contemplativos, la apertura puede ser el momento quieto (la promesa también puede ser calma, declarada).
- **Cierre que paga la promesa** y deja una imagen que se recuerda; si hay continuación, gancho honesto (pregunta abierta real), nunca cliffhanger fabricado sobre un hecho.

## Escena de calibración

Para producciones complejas o caras de equivocar, antes de producir en lote se elige **una escena de calibración** representativa (idealmente la que concentra identidad visual, continuidad de personaje, movimiento, tipografía, luz/color y viabilidad del motor elegido) y se produce primero, con el mismo criterio de aceptación del resto. Lo aprobado en la calibración se convierte en referencia vinculante para las demás escenas. No es una puerta obligatoria: si el coste de equivocarse es bajo o la técnica ya está cualificada, se omite declarándolo. (Concepto de «anchor scene» adaptado; ver `references/sceneContract.md`.)

## Reglas duras

- Ninguna escena sin intención declarable; ninguna metáfora que distorsione el hecho que enseña (en divulgación, la metáfora se rotula como esquema).
- Personajes: identidad, deseo y contradicción antes que vestuario; en no narrativo, «personaje» puede ser el proceso o el objeto — su arco es su transformación visible.
- Conflicto y resolución solo cuando el género los pide; imponer arco dramático a una explicación causal lo degrada.
- Alternativas creativas: se proponen cuando bifurcan de verdad (riesgo/sabor distintos) y se recomienda una; no se somete cada microdecisión al propietario.
- Este skill no autoriza gasto, no ejecuta generación y no sustituye la coordinación de `workflow` ni la cámara de `shot-director`.
