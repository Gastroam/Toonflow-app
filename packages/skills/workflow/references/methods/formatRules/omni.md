# Reglas de formato: Omni 1.2 Flash (`googleFlow`)

Aplica a `omni_1_2_flash` en `googleFlow`.

1. **Criterio de selección:** Elige `omni_1_2_flash` cuando necesites duraciones flexibles (`3–15` s) o elegir explícitamente resolución `360p` (borrador) o `720p` (entrega), siempre que `readiness` sea `ready`.
2. **Capacidades nativas actuales:** Modos `text` y `singleImage`; duraciones enteras de `3` a `15` s; resoluciones `360p` y `720p`; proporciones `9:16` y `16:9`.
3. **Estructura de prompt:** Sujeto + trayectoria de movimiento + comportamiento de cámara + luz y clima en un bloque limpio; mantén una única acción coherente para clips de `3–8` s y progresión gradual hasta `15` s.
4. **Uso de referencias:** En `singleImage`, conecta `1` imagen inicial validada y evita describir elementos que contradigan el encuadre inicial.
5. **Parámetros no soportados:** `generateAudio`, `lastFrame`, múltiples referencias y resoluciones distintas de `360p`/`720p`.
6. **Defectos frecuentes:** Cambios bruscos de vestuario o fondo cuando se introducen demasiadas acciones sin transición física.
7. **Revisión y coste:** Consume créditos Veo según duración y resolución; exige `other.maxCredits` entero no negativo y FFprobe disponible. Empieza pruebas en `360p` si buscas validar movimiento con menor riesgo.
8. **Ejemplo práctico:**
   `Plano general fijo en 16:9 a 360p: las luces de la estación parpadean y se encienden una a una a lo largo del andén mientras la lluvia cae en diagonal bajo el viento nocturno.`
