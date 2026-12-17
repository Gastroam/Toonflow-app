# Voz, diálogo y producción de audio profesional (ElevenLabs)

> Complementa la ruta de música (`musicalDirection`) sin sustituirla: Flow Music para música; ElevenLabs para voz hablada, diálogo y efectos. Todo pasa por el Audio Generation Node y el Cue Sheet existentes.

## Casting y archivos de voz reutilizables

- Descubre modelos y voces reales de la cuenta (`elevenLabsDiscover`): no anuncies capacidades por nombre comercial de modelo; cada modelo expone sus límites reales (caracteres, parámetros soportados).
- Cada personaje/narrador recurrente tiene **un** perfil en `audio/voiceProfiles.json` (identidad estable, provider+voiceId, idioma/acento, modelo, ajustes aprobados, estilo de actuación, referencias de diccionario de pronunciación, revisión, estado de aprobación, notas de derechos). El mismo perfil sirve en escenas, episodios y proyectos: no crees una voz nueva por nodo de diálogo.
- Si el perfil o la voz seleccionada no está disponible, repórtalo: **nunca** sustituyas por otra voz parecida en silencio. Clonar o crear voces requiere autorización explícita separada del propietario y el consentimiento aplicable.
- `text` es el texto que se habla, palabra por palabra; la dirección (estilo/ritmo) va en los parámetros del modelo o en `performanceStyle` del perfil, separada del texto exacto.

## Narración y diálogo

- Narración de un hablante: Audio Generation Node con modelo TTS y `voiceProfileId` (o voice). Prefiere respuestas con timestamps cuando el modelo las soporta: la alineación queda guardada junto al audio.
- Diálogo multi-hablante: modo explícito `other.dialogueSegments` (lista ordenada de {voz o perfil, texto}). Las intervenciones se agrupan en **bloques narrativos** de ≤1800 caracteres por petición (endpoint oficial with-timestamps cuando el modelo lo soporta), con sesión persistida en `audio/dialogue/<sessionId>.json`: cada bloque completado guarda audio, alineación, requestId e identidad de hablantes **antes** de enviar el siguiente; un fallo parcial conserva lo completado, un bloque `unknown` (respuesta perdida) jamás se reenvía automáticamente (requiere `retryUnknownBlocks` explícito), y regenerar un bloque (`regenerateBlockIndex` + sesión) no toca los demás ni mueve la interpretación adoptada: la versión nueva queda **candidata** (`candidateVersion`) hasta adopción creativa explícita (`adoptBlockIndex`+`adoptBlockVersion`).
- Toda operación facturable (TTS, diálogo, efectos, transcripción, alineación) exige su **presupuesto por operación** (`maxBillableUnits` obligatorio: ausente no significa ilimitado) y la **autorización general del proveedor** al lanzar el servidor (`TOONFLOW_ELEVENLABS_AUTHORIZED=1`): es solo un interruptor general, **no** un límite de gasto. El presupuesto de cada operación concreta se declara por llamada (`other.maxBillableUnits`: caracteres estimados en TTS/diálogo, segundos en efectos; `other.operationAuthorized` registra la confirmación explícita) y se comprueba antes de enviar. La clave configurada por sí sola no autoriza ningún cargo. En diálogo, cada bloque se persiste como `submitting` (intento, instante, versión) **antes** de la petición: un cierre abrupto lo convierte en `unknown` al recargar y jamás se reenvía solo; la sesión admite una sola operación concurrente (409 si hay otra en curso); regenerar un bloque crea una versión nueva inmutable (`block-N.v<versión>-<attempt>` con su alineación) sin borrar la adoptada, y volver a una versión anterior es adopción explícita (`adoptBlockIndex`/`adoptBlockVersion`) sin red. La alineación de una síntesis ya pagada se convierte a timing canónico sin nueva llamada (`elevenLabsTimingFromTts`, por hash de audio); si no hay evidencia, se falla explícitamente.

## Efectos de sonido

Modelo de efectos del Audio Generation Node (`eleven_text_to_sound_v3`, modelo principal vigente; `eleven_text_to_sound_v2` deprecado: las peticiones guardadas con v2 se mapean a v3): prompt descriptivo por familia (foley, ambiente, mecánico, impactos cinematográficos, transiciones, diegético), con duración, loop e influencia de prompt cuando el modelo los soporta. Los efectos generados son activos ordinarios para las capas del Cue Sheet (ambiente/foley/…); no sustituyen a Flow Music ni crean otro mezclador.

## Transcripción, alineación y timing canónico

- `elevenLabsTranscribe` (Scribe) para transcribir audio importado; `elevenLabsAlign` para alinear texto aprobado a una grabación real (sin separación de hablantes: no afirmes diarización desde alineación forzada).
- Ambos producen el documento canónico `audio/timings/*.timing.json`: identidad y hash del audio, duración medida localmente, transcripción original/normalizada, tiempos por palabra (y por carácter en alineación), hablante/segmento cuando exista, fuente y modelo, confianza e intervalos inciertos, revisión y procedencia. Tiempos estimados y alineación verificada se distinguen por el campo `source.verified`.
- `timingExportSubtitles` exporta SRT/VTT con recorte por ventana global de clip y offset (global → local). Trims, cambios de velocidad, reemplazo de diálogo o reordenamientos invalidan/transforman las referencias: un timing solo vale para la revisión de audio contra la que se creó.

## Sincronización con Remotion y balance

- Los clips Remotion consumen el timing por `timingPath` (prop `timing` si cabe, si no `timingRef`): palabras disparan animaciones, subtítulos animados, callouts y cambios de hablante sin generar narración por clip visual; la narración es continua entre fronteras.
- El saldo de caracteres ElevenLabs es un eje independiente (`elevenLabsBalance`), jamás mezclado con créditos Flow Music ni puntos de la plataforma. Las peticiones conservan su request ID en el checkpoint; una respuesta perdida **no** prueba ausencia de cargo: no repitas automáticamente envíos ambiguos.

## Ampliación profesional REM-2b — interpretación, pronunciación e inteligibilidad

**Interpretación antes que ajustes**: el perfil fija la voz; la interpretación por escena se dirige en el texto y los parámetros aprobados (intención, ritmo, energía), no cambiando de voz. Cuando una toma «suena a lectura», se reescribe la intención de la frase, no se regenera con otro timbre.

**Pronunciación como activo**: nombres propios, tecnicismos y préstamos se fijan una vez por producción (diccionarios del perfil cuando el proveedor los soporta, o grafía fonética aprobada en el texto cuando no). La misma palabra mal pronunciada en tres episodios es un defecto de producción, no tres accidentes.

**Narración documental**: tercera persona sobria, frases con aire, cero énfasis teatral en cada término. La credibilidad viene de la precisión del texto y de no subrayar lo obvio; el énfasis se reserva al término que cambia el modelo mental.

**Diálogo dramático**: cada intervención persigue un objetivo sobre el otro (convencer, desviar, probar, callar); subtexto en el texto, interpretación en los parámetros. Si una línea no cambia ni la relación ni la información, es relleno sonoro: se corta.

**Inteligibilidad como criterio de aceptación**: en la mezcla de S6 la voz manda; música y efectos ceden en las palabras clave (ducking declarado en la Cue Sheet). Se verifica escuchando la mezcla en el destino real (móvil incluido), no solo en monitores. Ninguna mejora estética justifica perder una palabra de la cadena causal.

## Referencias del usuario en audio (breve)

Las grabaciones, perfiles de voz, músicas y efectos que el usuario conectó o asignó en el canvas son sus referencias creativas: se reutilizan y se preservan las decisiones de la Cue Sheet; no se sustituyen por generación nueva sin autorización. La política canónica completa vive en `assetDesign.md` §«Soberanía de referencias del usuario».
