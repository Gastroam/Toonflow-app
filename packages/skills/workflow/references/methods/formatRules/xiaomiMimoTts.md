# Reglas de formato: Xiaomi MiMo TTS (`xiaomiMimo`)

Aplica a `mimo-v2.5-tts` mediante API Key local (`xiaomiMimo`).

1. **Criterio de selección:** Úsalo para narración o líneas de diálogo individuales cuando `readiness` sea `ready`, separando texto exacto y dirección interpretativa.
2. **Capacidades nativas actuales:** Síntesis de voz de un solo hablante (`mimo-v2.5-tts`), selección de voz (`voice` en `rules`), campo `style` independiente para emoción/ritmo y salida `WAV` / `MP3` (conversión local).
3. **Estructura de campos:**
   - `prompt` / texto a locutar (`assistant`): **texto exacto sin modificar ni traducir**.
   - `other.style` (`user`): instrucciones en lenguaje natural sobre tono, ritmo, pausa y emoción (nunca se mezclan dentro del texto hablado).
4. **Uso de referencias:** No uses audio de referencia ni clonación de voz en este modelo (`voiceclone` y `voicedesign` permanecen deshabilitados).
5. **Parámetros no soportados:** `speed !== 1`, `volume !== 0`, `pitch !== 0`, múltiples referencias o clonación sin autorización.
6. **Defectos frecuentes:** Mezclar acotaciones entre paréntesis dentro del texto a locutar provoca que el modelo las lea en voz alta.
7. **Revisión y coste:** Facturación por API Key de Xiaomi MiMo (no asumir cuota promocional permanente); regenera solo la línea afectada tras aprobación explícita.
8. **Ejemplo práctico:**
   - Texto exacto: `Creíamos que el mundo había terminado. Pero aquella noche, alguien volvió a encender las luces de la estación.`
   - `other.style`: `Narración cinematográfica contenida, pronunciación natural en español, ritmo pausado y tensión sutil.`
