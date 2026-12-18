# Remotion técnico III — cámara, tipografía cinética y subtítulos sincronizados

Tercera referencia técnica original. La sincronía se alimenta del TimingDocument canónico (evidencia del proveedor); sin evidencia, disparos por frase y nivel declarado (ver `explicadores/references/sincronizacionYVoz.md`).

## 1. Cámara simulada

- En 2D, la «cámara» es una transformación global (scale + translate) aplicada a un grupo raíz: acercar = escalar el mundo, no redesujar más grande. Seguir al héroe = derivar la traslación de su posición por frame, con interpolación suave (sin saltos: la cámara llega con retardo y easing, nunca teletransportada salvo corte declarado).
- El pull-out final (de detalle a sistema completo) se anima como una sola interpolación larga con easing in-out; la escala final debe encuadrar el sistema entero con margen.
- Macro a micro: cambios de escala por órdenes de magnitud con ancla visual constante en el centro de transformación; escalas intermedias legibles o salto declarado con rótulo de nivel («×1000»).
- **Coreografía hold→travel→hold en coordenadas compartidas (MOTION-1)**: un solo mundo mayor que el encuadre; la cámara (función pura de focal x/y y zoom por frame) abre sobre una acción ya en curso, se detiene mientras esa acción se completa, viaja al siguiente destino motivado (donde hay información nueva) y se asienta en un hold final estable listo para el corte. Claves repetidas o casi idénticas crean los holds; ningún viaje tapa el gesto que importa — si lo taparía, el gesto termina antes de viajar o la cámara llega después. Sujeto, cursor, etiquetas y efectos viven en el mismo sistema de coordenadas del mundo; nada «aparece» en un vacío desconectado salvo que su entrada sea el fenómeno declarado.
- **Parallax por capas (la diferencia entre zoom y dolly en 2D)**: un desplazamiento de cámara real se simula moviendo cada capa de profundidad a una velocidad distinta derivada de la misma trayectoria de cámara (fondo lejano más lento, sujeto héroe según su plano, primer plano más rápido). Escalar todo el grupo por igual es un zoom, no un travelling, y se declara como tal. La velocidad de cada capa sale de un único parámetro de cámara por frame (función pura), nunca de interpolaciones independientes por capa que se desincronizan.

## 2. Tipografía cinética funcional

- Cada texto entra por disparo (palabra del timing o frame de diseño) y se ancla al elemento que nombra (misma transformación que él, o etiqueta con leader-line).
- Entrada por animación de la propia palabra: aparición con easing de salida, o trazado tipo-máquina-de-escribir solo si la escritura es el fenómeno. Nada de letras danzantes sin función.
- Transformación de rótulos: cuando el concepto cambia en la narración, el rótulo cambia en pantalla en ese instante («energía potencial» → «energía cinética») enseñando la equivalencia.
- Jerarquía tipográfica: titular (pregunta/término), etiqueta (elemento), dato (cifra). Máximo dos niveles simultáneos fuera de diagramas etiquetados.
- **Highlight editorial**: el barrido o subrayado que «resalta» una palabra sigue al timing verificado de esa palabra (mismo disparo que el cambio de estado visual que la refuerza); sin timing por palabra, el highlight es por frase y nivel declarado — nunca un barrido decorativo sobre texto quieto.
- Fuentes y medida: las fuentes del proyecto van como ficheros del proyecto (carga local declarada) o del sistema de render, nunca descargadas en tiempo de render; antes de animar un texto se mide su ancho real con la fuente efectiva (p. ej. `measureText` sobre canvas en un cálculo puro previo) para encajar, partir en líneas o detectar desbordamiento — el desbordamiento se corrige en el layout, no se recorta en silencio en el render.

## 3. Subtítulos sincronizados y karaoke

- Subtítulo por cue desde el TimingDocument: texto de las palabras cuyo intervalo cae en la ventana del cue; cambio de hablante visible si hay segmentos.
- Realce palabra a palabra (karaoke) solo con tiempos verificados por palabra: activar por comparación frame ≥ round(word.startSeconds × fps) y cerrar en word.endSeconds (campos canónicos del TimingDocument). Sin evidencia por palabra, realce por frase. El formato de intercambio habitual de subtítulos (texto con inicio/fin en milisegundos por cue) se mapea a segundos del TimingDocument en el borde de entrada; la evidencia canónica sigue siendo el TimingDocument, no un SRT paralelo.
- El subtítulo quemado y el fichero SRT/VTT exportado nacen de la misma evidencia: nunca dos transcripciones distintas conviviendo.

## 4. Disparos por palabra en la práctica

Patrón de implementación (conceptual): el clip recibe el timing (o su ventana local pre-convertida); cada elemento animado declara su `atSeconds` (inicio de palabra) y deriva su frame local de disparo una sola vez; a partir de ahí, springs/easings locales. Verificación: revisar frames en el instante de tres disparos contra el audio; deriva >1–2 frames se corrige en la conversión, no a ojo.

## 5. Errores típicos

Cámara que tiembla por seguir al héroe sin suavizado; zoom sin ancla (el sujeto se sale del encuadre); rótulos que duplican la voz sin aportar; karaoke con tiempos estimados disfrazados de verificados; subtítulos de otra revisión de audio.
