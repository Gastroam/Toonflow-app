# Lenguaje de movimiento del proyecto (opcional)

> Dónde vive: **dentro de los documentos de dirección artística/producción ya existentes** (la dirección visual del proyecto en `workflow`, o el documento de producción de la pieza). No es un manifiesto nuevo, no es un formato obligatorio y no crea una fase de aprobación: en piezas sencillas no se declara nada y basta la intención por plano. Se declara cuando repetir decisiones de movimiento plano a plano costaría coherencia.

Un lenguaje de movimiento es un conjunto breve de elecciones reutilizables para que piezas distintas —o planos de una misma pieza— parezcan hechas por la misma mano. Se adapta al **género, el sujeto, la intención narrativa y la dirección artística aprobada**; no existe un lenguaje universal correcto.

## Campos (declarar solo los que decidan algo en esta producción)

| Campo | Qué decide | Ejemplo de declaración (ilustrativo) |
|---|---|---|
| Personalidad de movimiento | ¿Cómo se siente esta pieza al moverse? | «Calma y precisa: gestos deliberados, sin rebote» / «Kinética y juguetona: overshoot frecuente» |
| Intención emocional | Qué debe sentir el espectador y cuándo | «Tensión contenida que se libera en la revelación» |
| Familias de easing | Vocabulario de curvas dominante (máx. 2–3 que se justifiquen) | «Entradas con desaceleración larga; salidas con aceleración corta; casi sin overshoot» |
| Energía / intensidad | Presupuesto de distancia, escala y overshoot | «Recorridos cortos; nada supera ~10 % de overshoot salvo el golpe de apertura» |
| Ritmo temporal | Unidad base y cómo se construye (múltiples, mitades) o cuadrícula musical si hay música | «Unidad ~0,4 s; impactos en beat; holds de respiro entre ideas» |
| Intensidad de simultaneidad | Cuánto puede moverse a la vez sin perder foco | «Un primario por momento; resto en secundario/ambiental o quieto» |
| Familia de transiciones | Cómo se conecta entre estados/planos | «Cortes secos y una sola transformación continua; sin wipes» |
| Profundidad | Cómo se trabaja el espacio: parallax, oclusión, escala | «Parallax por capas con velocidades derivadas de una trayectoria» |
| Asentamiento | Cómo termina cada gesto: freno, rebote, fundido a quietud | «Todo gesto aterriza y se asienta; etiquetas 2–4 frames tarde» |
| Exageración | Cuánto se empuja más allá de lo literal para que se entienda | «Nula en datos; alta en la metáfora reconocida como esquema» |
| Disciplina de holds | Quietud mínima entre gestos y holds finales | «Ningún gesto nuevo hasta que el anterior se ha asentado y leído» |

Declarar un campo con una elección concreta reutilizable («desaceleración larga en entradas») vale más que una lista de valores numéricos copiada de otra pieza. Los números que aparecen en `motionPrinciples.md` son vocabulario de partida para razonar, nunca la especificación de un proyecto.

## Eje de personalidad (preguntas, no presets)

Al declarar la personalidad se responde, en palabras de la pieza:

- **Calma ↔ kinética**: ¿el movimiento respira o empuja? Un explicador clínico y un videoclip deportivo no comparten respuesta.
- **Suave ↔ nítido**: ¿orgánico y redondeado, o preciso y cortante? Las curvas y los asentamientos lo expresan.
- **Literal ↔ expresivo**: ¿el movimiento imita la física del fenómeno o la estiliza? En divulgación, toda estilización que simplifique se declara.

Mezclar ejes a media pieza sin motivo declarado es la causa habitual de «inconsistencia» percibida. Cuando una secuencia necesita otro carácter (un quiebro, un recuerdo), se declara como excepción motivada, no como deriva.

## Vocabulario de easing y springs (resumen)

Detalle y diagnóstico en `motionPrinciples.md`. Reglas de pulgar como vocabulario:

- **Entrar/aparecer**: desacelerar hacia el reposo (llegar con energía y frenar suave) — salvo que la intención sea otra.
- **Salir/desaparecer**: acelerar alejándose.
- **Moverse/recolocarse**: simetría suave entrada-salida.
- **Overshoot**: solo cuando la personalidad lo pide (juguetón, enfático); en contenido grave o de datos suele leer como juguete.
- **Lineal**: reservado a procesos continuos genuinos (rotaciones constantes, flujos sin evento); en gestos discretos lee robótico.
- **Springs** (masa/rigidez/amortiguación): duración autodeterminada, buen tacto físico para llegadas con vida e interrumpibles. En vídeo coreografiado con sincronía exacta (palabra, beat, dato), una duración+easing declarados suelen ser más fieles; en Remotion ambos son funciones puras del frame — se elige por el gesto, no por moda.

## Jerarquía de capas (quién merece moverse)

1. **Primario (héroe)**: la acción que se sigue; recibe el gesto más cuidado y aterriza en su acento (palabra, beat, corte).
2. **Secundario (apoyo)**: reacción causada por el primario — sombra que se desplaza, etiqueta que se asienta tarde, pieza que cede. Nunca compite por el foco.
3. **Ambiental (textura)**: deriva lenta, pulso tenue, grano o campo de fondo; subliminal o no existe.

Si dos elementos reclaman el foco en el mismo instante, la dirección falla: se degrada uno. La quietud intencional también es una elección de capa: un fondo quieto hace que el siguiente gesto se lea el doble.

## Consistencia sin policía

Antes de dar por buena una secuencia, se comprueba contra su propio lenguaje declarado: ¿mismas familias en gestos comparables?, ¿transiciones de la familia elegida?, ¿ritmo de stagger reconocible?, ¿holds respetados?, ¿un primario por momento? Un «no» es un defecto de dirección que se corrige o se declara como excepción motivada; no es una puntuación ni una puerta automática.
