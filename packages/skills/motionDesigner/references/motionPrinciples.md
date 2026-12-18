# Principios de movimiento — vocabulario práctico

> Vocabulario creativo para elegir y diagnosticar gestos, adaptado al cine y a la pantalla. **Ningún valor numérico de esta referencia es obligatorio**: duraciones, curvas y offsets se ajustan al género, el sujeto, el formato, el ritmo del sonido y la dirección aprobada. Cuando un número aparece, es un punto de partida para razonar («esto lee como ligero/pesado»), no una norma.

## Antes de elegir técnica: las tres preguntas

1. **Intención emocional**: ¿qué debe sentir el espectador en este gesto?
2. **Microhistoria visual**: preparación → acción → resolución. ¿Qué cambia al final respecto al principio?
3. **Oficio**: ¿cómo se hace creíble ese cambio (física, capas, apoyos)?

Sin estas tres respuestas, cualquier técnica produce movimiento correcto y vacío.

## Las tres capas

- **Primario**: la acción seguida. Un solo foco de movimiento por momento por defecto.
- **Secundario**: lo que reacciona al primario con retardo (llega tarde, se asienta después). Es lo que separa «se mueve» de «está vivo».
- **Ambiental**: fondo con vida lenta (deriva, partículas semánticas, luz que respira). Si reclama atención, deja de ser ambiental.

## Timing y espaciado

- El tiempo comunica **peso e importancia**: lo pequeño y ligero es rápido; lo grande y pesado tarda más y arranca más lento. Dos elementos de tamaños muy distintos no comparten duración por defecto.
- La distancia manda: recorridos largos sin estación intermedia leen como «se movió la plantilla». Para viajes largos se declaran escalas intermedias legibles, anclas o rupturas declaradas.
- **Stagger** (retraso en cascada) crea ritmo en grupos: su dirección sigue al ojo (hacia abajo en una lista, radial desde un foco, en el orden causal). Si el grupo tarda demasiado en revelarse, se acorta el offset o se escalona por distancia al origen, no se acelera todo a la vez.
- **Simultaneidad**: con tres o más elementos, no todo se mueve a la vez; se mantiene un elemento quieto como ancla visual. Todo moviéndose a la vez es ruido sin foco.

## Aceleración, deceleración y easing

- Nada discreto se mueve a velocidad constante: entra **desacelerando** hacia el reposo, sale **acelerando**, se recoloca con simetría suave. El ojo perdona peor un arranque brusco que un freno largo; ante la duda, decelerar hacia el reposo.
- Curvas de vocabulario (ejemplos, no imposiciones): desaceleración larga tipo `cubic-bezier(0.16,1,0.3,1)` para entradas; aceleración tipo `cubic-bezier(0.7,0,0.84,0)` para salidas; simétrica tipo `cubic-bezier(0.65,0,0.35,1)` para recolocaciones; overshoot suave tipo `cubic-bezier(0.34,1.56,0.64,1)` solo con personalidad juguetona/enfática.
- **Springs**: masa/rigidez/amortiguación sustituyen a la duración declarada; el gesto se asienta solo, con posible overshoot físico amortiguado. Altos niveles de amortiguación = llegada dócil; bajos = rebote con carácter. En vídeo con sincronía exacta (palabra, beat, dato), duración+easing dan control de llegada; en interacción interrumpible y en «llegadas con vida», el spring suele leer mejor. En Remotion ambos nacen de `useCurrentFrame()`.
- **Lineal** solo para procesos continuos genuinos (rotación constante, flujo). En un gesto con principio y fin, lineal lee robótico.

## Anticipación, follow-through y solape

- **Anticipación**: un contra-movimiento breve antes de la acción principal (encogerse antes de saltar, hundirse antes de lanzar) que la hace legible y con potencia. Sin anticipación, los lanzamientos aparecen de la nada.
- **Follow-through / acción solapada**: las partes que cuelgan del primario terminan después que él: la tarjeta aterriza y su sombra, su etiqueta o su cola se asientan unos frames más tarde. Nunca se para todo el conjunto en el mismo frame.
- **Arcos**: lo orgánico viaja en curvas; la traslación recta pura de un objeto con peso lee mecánica. Los arcos se derivan de la trayectoria del fenómeno (gravedad, órbita, gesto), no se añaden como adorno.

## Peso, inercia y squash & stretch

- Lo pesado arranca lento, frena largo y rebota poco; lo ligero reacciona rápido. La inercia se nota en los retardos: lo que cuelga llega tarde y oscila decaendo.
- **Squash & stretch**: deformación que conserva volumen percibido (se estira al acelerar, se aplasta al impactar). Solo cuando el material/personaje es elástico; en máquinas causales y datos, deformar es mentir.
- **Exageración**: empujar la pose clave más allá de lo literal para que se lea (el check que sobrepasa y se asienta). En divulgación se acota: la exageración nunca altera el hecho que enseña; si simplifica, se rotula como esquema.

## Pose-a-pose vs straight-ahead

- **Pose-a-pose** (estados clave definidos, interpolados): gestos coreografiados, diagramas, tipografía, datos. Lo normal en producción planificada.
- **Straight-ahead** (generado por impulso continuo): humo, fluidos, multitudes, caos orgánico. En Remotion se expresa como función pura determinista del índice/frame/semilla, nunca como estado acumulado entre frames.

## Ritmo, beat y quietud

- Con música, la sincronización con el beat es un **recurso expresivo, no una obligación**: posar los impactos (aterrizajes, reveals, cortes) **en** el beat crea aserción y groove; **anticiparlos** (llegar unas fracciones antes) crea impulso; el **contrapunto** (movimiento en contratiempo o con otra subdivisión) crea tensión o baile; el **desfase deliberado** (fuera de la cuadrícula a propósito) sirve a lo mecánico, lo onírico o lo incómodo; y el movimiento puede ser **independiente del tempo** cuando el fenómeno manda sobre la música (un proceso lento bajo música rápida se declara y se sostiene). La cuadrícula (beat, semicorchea) se deriva del tempo real declarado cuando se usa; la relación elegida —sincronía, anticipación, contrapunto, desfase o independencia— se escribe en la decisión del plano, no se da por supuesta.
- Sin música, se establece un pulso visual propio (un evento mayor por unidad de respiro) para que la pieza «respire» con regularidad intencional.
- **Quietud intencional**: holds donde la acción termina y la información se lee, el momento quieto antes del pico, el hold final estable antes del corte. La quietud no es ausencia de dirección: es su gesto más caro. Variar tensión (gestos juntos) y liberación (hold) es ritmo editorial, no relleno.

## Riqueza de representación (cuando el fenómeno lo pide)

Vocabulario para que el movimiento no se quede en «cosas que se deslizan»:

- **Profundidad y perspectiva**: parallax por capas derivado de una única trayectoria de cámara (las capas lejanas se mueven menos), escala con la distancia, oclusión real (lo cercano tapa lo lejano al viajar). Escalar todo el grupo a la vez es un zoom, no profundidad — se declara como tal.
- **Volumen y siluetas**: la forma conserva masa al moverse; los perfiles giran y se deforman con continuidad, no se sustituyen por otra silueta a mitad de camino (salvo transformación declarada).
- **Materiales y superficies**: la luz resbala coherente con el movimiento; la sombra sigue a la causa; una superficie metálica, un tejido y un líquido no se animan con la misma curva.
- **Iluminación dinámica**: la luz se mueve porque algo se mueve (fuente, cámara, objeto que la bloquea); el cambio de luz es consecuencia, no ambientación gratuita.
- **Deformación**: elástica solo en materiales elásticos; en fluidos y tejidos, deformación gobernada por el fenómeno (ver fluidos).
- **Fluidos y campos de partículas**: deterministas (semilla fija, función pura de índice/frame) y con semántica — cada partícula representa algo y su densidad corresponde a la magnitud narrada; el recorrido sigue trayectorias con velocidad/deceleración declaradas.
- **Movimiento orgánico**: secundarios retardados, oscilación amortiguada, micro-deriva con estructura (no vibración aleatoria por frame).
- **Transformaciones**: un elemento cambia de forma/estado conservando identidad narrativa (una sola forma que morfea) en vez de salir uno y entrar otro; úsala cuando hay transformación real que enseñar.
- **Oclusión y capas**: primer plano que revela al pasar, máscaras que confinan un efecto a su superficie, composiciones por capas con orden de lectura. El efecto se dibuja y la máscara recorta otro signo dentro de su región.

Selección por fenómeno y por motor: en Remotion todo esto es programable de forma determinista; en generativo se solicita como intención (sin prometer el mecanismo) y se verifica contra el criterio del plano. Acumular técnicas sin función degrada la pieza: riqueza es densidad de causas legibles, no de efectos.

## Diagnóstico rápido (síntoma → vocabulario que falta)

| Síntoma | Suele faltar |
|---|---|
| Robótico/mecánico | Easing (entrada con desaceleración), arcos, anticipación |
| Flotante/sin peso | Follow-through y secundarios retardados; duraciones según tamaño/distancia |
| Caótico | Un primario por momento; quietud y holds; simultaneidad acotada |
| Plástico/de plantilla | Stagger direccional, asentamientos escalonados, una personalidad declarada |
| Sin foco | Jerarquía de capas; degradar competidor a secundario o quieto |
| Inerte | Capa ambiental con semántica; micro-movimiento causado (nunca decorativo) |
