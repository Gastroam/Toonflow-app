# Reglas de formato: Omni 1.2 Flash (`googleFlow`)

Aplica a `omni_1_2_flash` en `googleFlow`.

1. **Criterio de selección:** Elige `omni_1_2_flash` cuando necesites duraciones flexibles (`3–15` s) o elegir explícitamente resolución `360p` (borrador) o `720p` (entrega), siempre que `readiness` sea `ready`.
2. **Capacidades declaradas vs. calificación:** El adaptador declara modos `text`, `singleImage` (I2V con fotograma inicial), `endFrameOptional` / `startEndRequired` (I2V con fotograma inicial + final, máx. `10` s) e `imageReference:7` (R2V con `1–7` imágenes de referencia); duraciones `3–15` s (`3–10` s con fotograma final); resoluciones `360p` y `720p`; proporciones `9:16` y `16:9`. En operación real están calificados `singleImage`, `startEndRequired` (inicio + fin) e `imageReference:7` (`r2v` con `2` referencias) a `6` s, `720p`, `16:9`; `text` (`t2v`), `360p`, `3–7` referencias y duraciones distintas siguen siendo límites declarados pendientes de calificación en vivo.
3. **Estructura de prompt:** Sujeto + trayectoria de movimiento + comportamiento de cámara + luz y clima en un bloque limpio; mantén una única acción coherente para clips de `3–8` s y progresión gradual hasta `15` s.
4. **Uso de referencias:** En `singleImage`, conecta `1` imagen inicial; con `endFrameOptional`/`startEndRequired`, exige imagen inicial (no se admite solo fotograma final) y máx. `10` s; en `imageReference:7` (`r2v`), pasa `1–7` referencias ordenadas sin mezclar con fotograma inicial/final.
5. **Parámetros no soportados:** `generateAudio`, solo fotograma final sin inicial, `> 10` s con fotograma final, `> 7` referencias en `r2v`, mezclar `r2v` con `firstFrame`/`lastFrame`, y resoluciones distintas de `360p`/`720p`.
6. **Defectos frecuentes:** Cambios bruscos de vestuario o fondo cuando se introducen demasiadas acciones sin transición física.
7. **Revisión y coste:** Consume créditos Veo según duración y resolución; exige `other.maxCredits` entero no negativo y FFprobe disponible. Empieza pruebas en `360p` si buscas validar movimiento con menor riesgo.
8. **Ejemplo práctico:**
   `Plano general fijo en 16:9 a 360p: las luces de la estación parpadean y se encienden una a una a lo largo del andén mientras la lluvia cae en diagonal bajo el viento nocturno.`
