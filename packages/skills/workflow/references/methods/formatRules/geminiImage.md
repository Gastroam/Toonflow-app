# Reglas de formato: Gemini Image (`geminiMedia`)

Aplica a `gemini-3.1-flash-image`, `gemini-3.1-flash-lite-image`, `gemini-3-pro-image`, `gemini-nano-banana-2.1` y `gemini-nano-banana-3` mediante API Key local.

1. **Criterio de selección:** Usa `gemini-3.1-flash-image` o `gemini-3.1-flash-lite-image` para iteración rápida y `gemini-3-pro-image` para piezas finales de mayor fidelidad, verificando `readiness: "ready"`.
2. **Capacidades nativas actuales:** Modos `text`, `singleImage` y `multiReference`; proporciones `1:1`, `3:4`, `4:3`, `9:16`, `16:9`, `21:9`; resoluciones declaradas por modelo (`1K`, `2K`, `4K` según `imageSizes`).
3. **Estructura de prompt:** Descripción visual continua: encuadre, sujeto, vestuario/materiales, entorno, luz y paleta cromática en el idioma confirmado del proyecto; sin sintaxis de vídeo ni duraciones.
4. **Uso de referencias:** Conecta 1 o más imágenes de referencia válidas en el nodo cuando el modelo soporte `singleImage` / `multiReference`, indicando en el prompt qué conserva cada referencia.
5. **Parámetros no soportados:** `mask` (inpainting con máscara explícita rechazado) y solicitudes con `n !== 1`.
6. **Defectos frecuentes:** Inconsistencia facial si faltan vistas de referencia o mezcla de instrucciones contradictorias entre prompt y referencia.
7. **Revisión y coste:** Facturación directa por API Key del propietario (coste exacto dependiente del nivel de cuenta); confirma cada generación antes de enviar y no reintentes en bucle.
8. **Ejemplo práctico:**
   `Plano medio en 16:9 de la protagonista de la referencia 1 bajo marquesina metálica húmeda, abrigo oscuro empapado, luz cálida de tungsteno desde la izquierda y bruma nocturna al fondo.`
