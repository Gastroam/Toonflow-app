# Montaje, continuidad, mezcla y entrega

## 1. Montaje por causalidad

- La secuencia se ordena por defecto por la cadena causal del S1, no por el orden de producción de los clips ni por coordenadas del canvas; una ordenación distinta (p. ej. reconstrucción inversa) se declara en el storyboard y se respeta.
- Corte = cambio de fase causal (llega, se transforma, se revela) o decisión declarada. Transiciones cruzadas solo donde el tiempo/escala se solapan de verdad (xfade corto en viajes continuos); el resto, corte limpio.
- Reordenar, recortar o sustituir un clip en Sequence Assembly **no regenera** ningún activo: el montaje es una capa de decisiones sobre archivos adoptados.

## 2. Continuidad visual entre clips

- Geografía estable: posiciones, ejes y escala del sistema se conservan entre clips del mismo modelo visual; si cambia la escala, hay ancla visual (mismo objeto de referencia) para que el espectador se reoriente.
- El elemento héroe conserva identidad (forma/color) entre clips salvo transformación declarada y narrada.
- Cada clip registra su ventana global (offset de narración y posición en la secuencia) en el storyboard/production.json: la continuidad se verifica con datos, no a ojo.

## 3. Audio en postproducción

- Narración continua como cama principal; música y efectos entran por la Cue Sheet/Soundtrack con entradas y salidas declaradas, sin tapar la inteligibilidad de la voz.
- La música del género explicativo sirve al ritmo sin imponer un tempo de anuncio: motivos cortos y discretos; el silencio entre fases es una opción editorial válida.
- Mezclar no regenera el montaje visual, y remontar no regenera la mezcla: son capas separadas con entregables propios. El audio nativo de un clip importado se conserva o se separa según la política declarada en el ensamblado.

## 4. Revisión triple (S7)

1. **Científica**: cada afirmación del guion contra su fuente; simplificaciones declaradas; ninguna magnitud inventada.
2. **Narrativa**: la cadena causal se sostiene sin la voz (mudo se entiende el proceso; con voz se entiende el porqué de cada paso).
3. **Audiovisual**: sincronía por palabra en muestreo de frames, legibilidad de etiquetas al tamaño real de entrega, continuidad entre clips vecinos, mezcla (voz sobre música con margen) y duración real = suma declarada ± solapes.

## 5. Entrega

- Versiones por destino (principal, cortes, vertical, sin sonido) aceptadas una a una, cada una con su registro. Sin imponer aspecto/fps/resolución/loudness universales: mandan los requisitos del destino y lo fijado en S0.
- Lo adoptado no se sobrescribe: una nueva versión de un clip es un fichero nuevo; la anterior queda disponible para volver atrás.
- El entregable incluye el registro: clips adoptados con revisión, timing y su hash de audio, Cue Sheet ejecutada, costes conocidos por operación y cualquier estado incierto declarado.

## 6. Errores de entrega frecuentes

Montaje que reinicia la geografía en cada clip; música que compite con la voz en los disparos clave; subtítulos de otra revisión de audio; vertical recortado que amputa el modelo visual (el recorte se diseña, no se aplica a ciegas); duración final que no cuadra con lo declarado. La corrección se hace sobre la capa responsable (montaje, mezcla o subtítulos) sin regenerar activos adoptados ajenos a esa capa.
