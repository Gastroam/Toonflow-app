# Reglas de formato: Gemini TTS (`geminiMedia`)

Aplica a `gemini-3.8-flash-tts` y `gemini-3.8-flash-lite-tts` mediante API Key local (`geminiMedia`).

1. **Criterio de selección:** Usa `gemini-3.8-flash-tts` para narración principal en español o inglés y `gemini-3.8-flash-lite-tts` para pruebas rápidas o líneas secundarias cuando `readiness` sea `ready`.
2. **Capacidades nativas actuales:** Síntesis de un solo hablante, selección de `voice` (`Kore`, etc.), campo separado `other.style` (`speechMetadata`), idiomas `es` / `en` / `zh-CN`, y salida `WAV` validada (RIFF/WAVE o PCM encapsulado).
3. **Estructura de campos:**
   - Texto a locutar: transcripción literal en el idioma elegido (`es` o `en`), sin traducir automáticamente diálogos confirmados.
   - `other.style`: dirección interpretativa separada para que no se pronuncie en voz alta.
4. **Uso de referencias:** No soporta clonación ni audio de referencia en esta integración.
5. **Parámetros no soportados:** Parámetros de velocidad/tono fuera de lo declarado en `audioGenerationNode` o clonación de voz.
6. **Defectos frecuentes:** Mantener el idioma por defecto erróneo al cambiar de proyecto o concatenar la dirección escénica dentro del texto hablado.
7. **Revisión y coste:** Facturación por API Key de Gemini Developer API; confirma proveedor, modelo, voz, idioma y texto antes de generar.
8. **Ejemplo práctico:**
   - Idioma: `es` | Voz: `Kore`
   - Texto exacto: `Creíamos que el mundo había terminado. Pero aquella noche, alguien volvió a encender las luces de la estación.`
   - `other.style`: `Restrained, atmospheric cinematic narration, natural Spanish pronunciation, slow pacing and subtle emotional tension.`
