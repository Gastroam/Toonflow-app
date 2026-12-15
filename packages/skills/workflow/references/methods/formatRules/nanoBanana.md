# Reglas de formato: Nano Banana (Google Flow)

Aplica a los modelos locales de `googleFlow`: `nano2` (Nano Banana 2.1), `nano2-lite` (Nano Banana 2 Lite) y `nano3` (Nano Banana 3).

1. **Criterio de selección:** Usa `nano2` para borradores rápidos e iteración de encuadre, `nano2-lite` para pruebas ligeras y `nano3` para escenas con mayor detalle compositivo, verificando siempre `readiness: "ready"` mediante `node:getConfig`.
2. **Capacidades declaradas vs. calificación:** El adaptador declara modos `text`, `singleImage` (`1` referencia) y `multiReference` (`nano2` hasta `10` referencias, `nano2-lite` hasta `3`, `nano3` hasta `14`); `1` imagen por solicitud, resolución nativa `1K` y proporciones `1:1`, `9:16`, `16:9`, `4:3`, `3:4`. En operación real están calificados `nano2` `text`, `singleImage` (`1` ref) y `multiReference` con `2` referencias (`1K`, `16:9`); `nano2-lite`, `nano3` y combinaciones con `3+` referencias son límites declarados pendientes de calificación en vivo.
3. **Estructura de prompt:** Sujeto principal + acción o pose + entorno y arquitectura + iluminación, atmósfera y textura en prosa directa (sin etiquetas Seedance). Al usar referencias, respeta el orden exacto de conexión (`{{ref 1}}`, `{{ref 2}}`, …).
4. **Uso de referencias:** El adaptador acepta hasta `10` imágenes en `nano2`, `3` en `nano2-lite` y `14` en `nano3` en el orden exacto de entrada (`1` y `2` referencias calificadas en `nano2`; combinaciones mayores requieren validación previa).
5. **Parámetros no soportados:** `mask`, lotes `n > 1`, resoluciones `2K`/`4K`, upscaling o superar el límite de referencias del modelo.
6. **Defectos frecuentes:** Deriva de estilo sin bloque de estilo fijo, exceso de texto incrustado o proporciones forzadas cuando la escena pide otro encuadre.
7. **Revisión y coste:** `0` créditos de vídeo bajo la política actual de Flow, sujeto a cuota diaria por modelo (cuota restante desconocida). No reintentar automáticamente ante fallo incierto ni sustituir por API de pago.
8. **Ejemplo práctico:**
   `Un viajero solitario llega de noche a una estación ferroviaria industrial bajo lluvia intensa, luz fría de faroles entre la bruma, pavimento mojado con reflejos tenues y arquitectura de hierro oxidado.`
