# Reglas de formato: Veo (`googleFlow`)

Aplica a `veo_3_1_lite` y `veo_3_1_lite_lower_priority` en `googleFlow`.

1. **Criterio de selección:** Usa `veo_3_1_lite` para planos cortos de `4`, `6` u `8` segundos en `9:16` o `16:9` cuando `readiness` sea `ready`.
2. **Capacidades nativas actuales:** Modos `text` (T2V) y `singleImage` (I2V con imagen inicial); duraciones `4`, `6`, `8` s; resolución controlada por Flow (`Flow default`); `1` clip por envío.
3. **Estructura de prompt:** Acción física continua + movimiento de cámara + atmósfera visual en prosa clara (no uses bloques `Objective` / `Timeline` de Seedance ni corchetes de MiniMax H3).
4. **Uso de referencias:** En `singleImage`, pasa exactamente `1` imagen inicial validada (`firstFrame` o `images[0]`) y describe únicamente la transición desde ese fotograma inicial.
5. **Parámetros no soportados:** `generateAudio` (rechazado), `lastFrame`, múltiples imágenes de referencia, vídeos/audios de referencia y resoluciones manuales (`360p`/`720p`/`1080p`).
6. **Defectos frecuentes:** Pedir demasiados cambios de plano en 4–8 s o especificar audio/diálogos sincronizados esperando pista de sonido generada.
7. **Revisión y coste:** Consume créditos Veo; exige `other.maxCredits` entero no negativo antes de enviar y requiere FFprobe instalado. No reenvíes envíos inciertos; recupera con `mediaId` si está registrado.
8. **Ejemplo práctico:**
   `Travelling lento hacia adelante siguiendo al viajero que camina por el andén vacío bajo lluvia constante, reflejos de neón azul en los charcos y vapor saliendo de las rejillas.`
