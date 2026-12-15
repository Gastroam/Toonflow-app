# Reglas de formato: Nano Banana (Google Flow)

Aplica a los modelos locales de `googleFlow`: `nano2` (Nano Banana 2.1), `nano2-lite` (Nano Banana 2 Lite) y `nano3` (Nano Banana 3).

1. **Criterio de selección:** Usa `nano2` para borradores rápidos e iteración de encuadre, `nano2-lite` para pruebas ligeras y `nano3` para escenas con mayor detalle compositivo, siempre que `readiness` sea `ready` (actualmente `locked` hasta completar autorización).
2. **Capacidades nativas actuales:** Solo modo texto a imagen (`text`), `1` imagen por solicitud, resolución nativa `1K` y proporciones `1:1`, `9:16`, `16:9`, `4:3`, `3:4`.
3. **Estructura de prompt:** Sujeto principal + acción o pose + entorno y arquitectura + iluminación, atmósfera y textura en prosa directa en el idioma de trabajo del proyecto (sin etiquetas Seedance).
4. **Uso de referencias:** Deshabilitado en la integración GF-1 actual (`images` y `mask` se rechazan).
5. **Parámetros no soportados:** `mask`, imágenes de referencia, lotes `n > 1`, resoluciones `2K`/`4K` o upscaling.
6. **Defectos frecuentes:** Deriva de estilo sin bloque de estilo fijo, exceso de texto incrustado o proporciones forzadas cuando la escena pide otro encuadre.
7. **Revisión y coste:** `0` créditos de vídeo bajo la política actual de Flow, sujeto a cuota diaria por modelo (cuota restante desconocida). No reintentar automáticamente ante fallo incierto ni sustituir por API de pago.
8. **Ejemplo práctico:**
   `Un viajero solitario llega de noche a una estación ferroviaria industrial bajo lluvia intensa, luz fría de faroles entre la bruma, pavimento mojado con reflejos tenues y arquitectura de hierro oxidado.`
