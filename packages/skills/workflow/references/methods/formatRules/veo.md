# Reglas de formato: Veo (`googleFlow`)

Aplica a `veo_3_1_lite` y `veo_3_1_lite_lower_priority` en `googleFlow`.

1. **Criterio de selección:** Usa `veo_3_1_lite` para planos cortos de `4`, `6` u `8` segundos en `9:16` o `16:9` cuando `readiness` sea `ready`.
2. **Capacidades declaradas vs. calificación:** Modos `text` (T2V), `singleImage` (I2V), `endFrameOptional` / `startEndRequired` (I2V con fotograma inicial + final opcional/obligatorio) e `imageReference:3` (R2V con `1–3` referencias, duración fijada a `8` s); duraciones T2V/I2V `4`, `6`, `8` s; resolución `Flow default`; `1` clip por envío. Distingue capacidad declarada, `readiness: "ready"`, calificación en vivo y autorización explícita.
3. **Estructura de prompt:** Acción física continua + movimiento de cámara + atmósfera visual en prosa clara (no uses bloques `Objective` / `Timeline` de Seedance ni corchetes de MiniMax H3).
4. **Uso de referencias:** En `singleImage`, pasa `1` imagen inicial (`firstFrame` o `images[0]`); con fotograma final, exige siempre imagen inicial; en `imageReference:3` (`r2v`), pasa `1–3` referencias ordenadas con duración exacta `8` s.
5. **Parámetros no soportados:** `generateAudio` (rechazado), solo fotograma final sin inicial, `r2v` con duración distinta de `8` s, `> 3` referencias en `r2v`, vídeos/audios de referencia y resoluciones manuales (`360p`/`720p`/`1080p`).
6. **Defectos frecuentes:** Pedir demasiados cambios de plano en 4–8 s o especificar audio/diálogos sincronizados esperando pista de sonido generada.
7. **Revisión y coste:** Consume créditos Veo; exige `other.maxCredits` entero no negativo antes de enviar y requiere FFprobe instalado. No reenvíes envíos inciertos; recupera con `mediaId` si está registrado.
8. **Ejemplo práctico:**
   `Travelling lento hacia adelante siguiendo al viajero que camina por el andén vacío bajo lluvia constante, reflejos de neón azul en los charcos y vapor saliendo de las rejillas.`
