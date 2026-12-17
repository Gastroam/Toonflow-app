# ELV-1 — Preparación de la primera operación real autorizada

> Plantilla de activación controlada. **Ninguna llamada pagada está autorizada todavía**: este documento se cumplimenta y se autoriza expresamente antes de fijar `TOONFLOW_ELEVENLABS_AUTHORIZED=1` y de ejecutar la primera síntesis real. La configuración de la clave en Ajustes → ElevenLabs se hace solo en el host (nunca en documentos del proyecto).

## Operación propuesta (primera llamada facturable)

| Campo | Valor propuesto al autorizar |
|---|---|
| Tipo | TTS de un solo hablante con timestamps |
| Modelo | `eleven_multilingual_v2` (alineación oficial soportada) |
| Voz | La que el propietario elija en `elevenLabsDiscover` (voiceId concreto, sin sustitución) |
| Perfil | Opcional: perfil aprobado existente en `audio/voiceProfiles.json`; si no, voiceId directo |
| Texto exacto (a aprobar literalmente) | _(frase corta de prueba aprobada por el propietario)_ |
| Formato de salida | `mp3_44100_128` |
| Timestamps | Sí (`with_timestamps`): la alineación guarda original + normalizada |
| Unidades de facturación estimadas | Nº de caracteres del texto exacto (TTS se factura por carácter; sin caracteres especiales extra) |
| Gasto máximo autorizado | Exactamente ese nº de caracteres en **una** única petición; nada más |
| Pre-estado de cuenta | Snapshot de `elevenLabsDiscover`: subscription (usados/límite/tier) guardado en la evidencia |
| Evidencia post-operación | Delta de saldo leído tras la operación, requestId del checkpoint de la tarea, hash y duración (ffprobe) del MP3 adoptado, sidecar de alineación y timing canónico derivado (`timingFromTtsAlignment`, sin nueva llamada) |
| Artefacto adoptado | Fichero en `assets/generated/` vía Audio Generation Node (nunca se sobrescribe en silencio) |

## Procedimiento de recuperación (si la respuesta se pierde)

1. No repetir la síntesis: un error ambiguo tras el envío puede significar cargo sin respuesta.
2. Localizar el `requestId` guardado en el checkpoint de la tarea.
3. `elevenLabsRecoverAudio(requestId, outputPath)`: busca el ítem en el historial oficial y descarga su audio al workspace (sin nueva síntesis ni nuevo cargo de generación).
4. Verificar el fichero (ffprobe + hash) antes de adoptarlo; si el historial no lo contiene, tratar el cargo como desconocido y escalar al propietario con la evidencia (requestId + delta de saldo).

## Puertas que deben cumplirse antes

- [ ] Clave configurada solo en el host (Ajustes → ElevenLabs) y proveedor habilitado.
- [ ] `TOONFLOW_ELEVENLABS_AUTHORIZED=1` fijado por el propietario al lanzar el servidor (sin esto, toda operación facturable se rechaza; discovery/saldo siguen siendo de solo lectura). Nota: es solo la autorización **general** del proveedor, no un límite de gasto; la operación concreta se acota además con `other.maxBillableUnits` (caracteres estimados) y `other.operationAuthorized`.
- [ ] Texto exacto y gasto máximo aprobados por el propietario en esta plantilla (el gasto máximo se aplica como `maxBillableUnits` de la llamada, no como la variable general).
- [ ] Pre-estado de cuenta registrado.
- [ ] Ninguna otra operación facturable en la misma ventana (una sola petición en esta primera activación).
