# CREATIVE-1.4 — Contrato de dirección cinematográfica transversal

> Diseño para revisión del propietario. Define cómo se describe un plano de forma independiente del motor, y cómo esa intención se traduce a cada motor real (TrumanMap, Google Flow, Remotion, Still-to-Film, material importado). La profundidad de planificación es **proporcional** a la producción: ningún campo es burocracia obligatoria en escenas sencillas.

## 1. Definición de plano (independiente del motor)

Cada plano puede definirse con estos campos. Son un **vocabulario común**, no un formulario: se rellenan los que la complejidad de la producción justifique.

| Campo | Contenido |
|---|---|
| Identificador | Nombre estable del plano/secuencia (p. ej. `S03-plano-2`) |
| Propósito narrativo | Qué debe cambiar en la historia/comprensión al terminar el plano |
| Información que debe transmitir | El hecho o la relación (causal, espacial, emocional) que el espectador debe llevarse |
| Emoción buscada | Tono dominante del plano |
| Sujeto | Quién/qué es el centro de atención (personaje, objeto, fenómeno, gráfico) |
| Acción visible | Qué hace el sujeto dentro del plano (blocking: posición, movimiento, giro) |
| Encuadre | Tamaño de plano (general → primerísimo), qué queda dentro/fuera |
| Ángulo y altura | Picado/contrapicado/cenital/a nivel de ojo; altura de cámara |
| Perspectiva y profundidad | Capas (primer plano / fondo), punto de fuga, espacio vertical en 9:16 |
| Distancia focal | Real o simulada cuando corresponda (ancha abulta y gana espacio; larga aplana y agolpa el fondo) |
| Movimiento principal | **Un** movimiento dominante (máx. 2 en planos cortos): push in, tracking, pedestal, static, reveal… con nombre, dirección, velocidad y objeto seguido |
| Movimiento secundario justificado | Solo si añade información (p. ej. rack focus durante un push in); nunca decorativo por defecto |
| Encuadre inicial / final | Start→end frame: qué se ve al entrar y al salir del plano (frame 0 = póster) |
| Ritmo y aceleración | Velocidad del movimiento, holds, cortes sobre beat en relación con narración/música |
| Elementos que deben permanecer estables | Identidad, posición en pantalla de elementos de referencia, luz, dirección de pantalla |
| Duración estimada | Derivada de la narración/material y del criterio de aceptación — nunca de una plantilla por categoría |
| Relación con narración y sonido | Qué frase/beat/momento sonoro ancla el plano; sincronización por frase/palabra solo con evidencia válida (CREATIVE-1.6) |
| Continuidad con planos adyacentes | Dirección de pantalla (regla 180°), geografía establecida, objetos que cruzan el corte, match cuts solo si están motivados |
| Motor elegido | R1 Remotion / R2 Google Flow / R3 TrumanMap / R4 Still-to-Film / R5 híbrido por plano |
| Recursos necesarios | Assets, referencias aprobadas, capas, partículas, placas, previs… |
| Criterio de aceptación | Qué debe poder verificarse en resultado (stills antes que clips): «un revisor sin audio puede señalar X» |

**Geografía y escala antes que acción**: todo plano ancho necesita regla de escala conocida y geografía establecida; el blocking del sujeto se define siempre — si solo se describe la cámara, sujeto y cámara derivan el uno respecto al otro.

**Vocabulario de movimientos** (de `shot-director`, ver evaluación externa): 22 movimientos verificados con nombre/dirección/velocidad/objeto/frames inicial-final/estabilidad-límites, y los 9 pares confusos distinguidos (zoom≠dolly: la lente no se desplaza, no hay parallax; pan≠truck: girar≠deslizar; tilt≠pedestal; handheld≠gimbal: misma ruta, distinta textura; crane≠pedestal: arco≠vertical; POV≠FPV; barrel roll≠Dutch angle; dolly zoom≠zoom; long take≠slow motion). En 9:16 vertical se privilegian tilt/pedestal/crane/profundidad sobre truck/pan.

**Revisión con el mismo lenguaje**: los fallos se anotan por plano (shot, timestamp, movimiento, dirección, start→end, velocidad, qué permanece estable) y por secuencia (dirección volteada, sin geografía/escala, ritmo plano, sin momento quieto, corte fuera de beat). El criterio es mejora perceptible y claridad, no cantidad de efectos.

## 2. Traducción por motor

La intención cinematográfica se traduce a las capacidades **reales** del motor elegido. Cuando una técnica no es compatible, se adapta el plano o se declara la limitación — nunca se promete en texto lo que el motor no entrega.

### TrumanMap (R3 — previsión espacial)
Posiciones espaciales de sujeto y cámara, blocking y trayectorias, keyframes de cámara, encuadres verificados en 3D, iluminación de la escena, timeline. Entrega: geografía, blocking y cámaras aprobadas como **origen de storyboard y referencias** (para Google Flow o para animáticas). Nunca se confunde la previsión en blanco/arcilla con el acabado visual definitivo.

### Google Flow (R2 — producción generativa)
Referencias visuales aprobadas del usuario primero (Charter §13), fotogramas iniciales/finales cuando el modelo los admite, prompts de dirección (subject action + move + start→end + holds + estabilidad), blocking descrito en lenguaje llano, restricciones de continuidad explícitas (identidad, vestuario, luz, dirección de pantalla) y solo parámetros admitidos por el modelo. **No se promete control exacto** de movimiento/geometría cuando el proveedor no lo garantiza: el criterio de aceptación del plano se verifica contra lo entregado y se declara la desviación.

### Remotion (R1 — animación programática)
Transformaciones deterministas desde el frame actual: sistemas de coordenadas por capa, **cámaras simuladas por capas con velocidades distintas (parallax real)**, perspectiva, SVG animado, partículas con semántica, interpolaciones con easing por causa (bezier/spring editables inline), máscaras y `clipPath`, tipografía dinámica anclada a las piezas, continuidad de composición entre escenas (`<Sequence>`, transiciones motivadas). **Un zoom 2D escalar no es un desplazamiento espacial**: si el plano declara push-in/tracking, debe haber capas a distinta velocidad o un sistema de coordenadas que lo sostenga; si solo hay escala uniforme, el plano se declara como zoom o se adapta.

### Still-to-Film (R4 — basado en imágenes)
Cámara virtual sobre still + (profundidad como activo del workspace cuando exista), parallax por capas, movimiento interno obligatorio en cada plano (agua, sway, energía, sprites — «algo vivo en cada frame»), iluminación simulada y elementos procedurales integrados. Salvaguarda: prohibido reducir la pieza a presentación con zoom; los rangos seguros de cámara virtual se respetan (pan/orbit grandes no salen de un still).

### Material importado / híbrido (R5)
El plano importado entra como capa con su propia continuidad (dirección de pantalla, color, escala) reconciliada con los planos adyacentes generados; el motor se elige por plano y la identidad visual/narrativa/espacial/sonora se preserva entre técnicas (ver `CREATIVE-1_Production_Routes.md`).

## 3. Autoridad y límites

- `shot-director` complementa las decisiones narrativas; no las reemplaza. En divulgación científica, la claridad conceptual prevalece sobre cualquier efecto que dificulte la comprensión.
- Ninguna recomendación cinematográfica habilita herramientas bloqueadas, autoriza gasto ni amplia scopes: la autoridad operativa sigue en el propietario y en las capacidades reales del host (matriz de responsabilidades, orden de autoridad).
- La adopción de resultados es siempre no destructiva y explícita: una variante nunca sobrescribe el original aprobado.
