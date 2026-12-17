# MCP-MEDIA-2 — ElevenLabs MCP OAuth media route

> Rama `feature/mcp-media-2-elevenlabs-mcp-route` desde master `375d438c`. ELV-1 nativo intacto. Sin gasto durante el desarrollo, sin generación real, sin cambios en skills ni en Remotion, sin empaquetado. Detenido en **MCP-MEDIA-2 — Owner Manual Production Acceptance**.

## A. Sonda previa de scopes (§A)

Con el token existente (scope concedido único: `text_to_speech`), sin persistir el token y sin ejecutar ninguna generación:

- `creative_list_voices` (solo lectura): **HTTP 200**, voces reales devueltas (con `voice_id`, nombre, categoría, labels). No exige permisos de generación.
- `creative_generate_speech` con `estimate_only:true` y `generations_count:1`: **HTTP 200**, estimación verificable — 40 créditos (price_cents 0.4, currency usd, generations_count 1); el propio servidor responde «Estimate only — nothing was generated and nothing was charged», sin `session_ids` ni `generation_links`. La estimación crea un flow/nodo esqueleto en el servidor (inherente a su API), pero no genera.
- Conclusión: **`text_to_speech` es suficiente para descubrimiento y estimación**. Que baste también para la generación efectiva queda confirmado operativamente solo en la primera generación real autorizada (aceptación manual del propietario); el código detecta `insufficient_scope` sin step-up automático y lo reporta como scope insuficiente. No se requirió `flows`.
- Inventario completo (280 herramientas, 5 páginas) y resultados de sonda (redactados, sin URLs firmadas) archivados durablemente en `~/Desktop/ToonFlow-LATAM/incident-backups/mcp-media-evidence-2026-12-17/`.

## B–F. Implementación

- **Ruta diferenciada** `elevenLabsMcp` ("ElevenLabs (MCP OAuth)") en el catálogo multimedia existente (`listMediaModels`): 5 modelos TTS anunciados por el MCP (`eleven_v4`, `eleven_v3`, `eleven_multilingual_v2`, `eleven_flash_v2_5`, `eleven_turbo_v2_5`). El proveedor nativo `elevenLabs` no cambia ni de estado ni de configuración; la ruta MCP solo aparece si existe un conector MCP OAuth de ElevenLabs configurado.
- **`readinessReason`** (aditivo en `MediaModel`) con razones accionables: sin autenticar, scope insuficiente (con el scope concedido), exposición desactivada, herramientas no autorizadas, autorización de operación pendiente, verificada. `ready` solo tras descubrimiento de voces correcto.
- **Voces** vía `creative_list_voices` a través del gestor MCP existente (`callMcpTool` en `servers.ts`, con re-verificación de tiers antes y después de conectar): mapeo a `{title, voice}` preservando metadatos, soporte de búsqueda/`languages`/paginación (`searchElevenLabsMcpVoices`), caché acotada (16 entradas, 5 min) invalidada al cambiar conector/autorización/scopes. Sin gestor paralelo; los tokens nunca salen del módulo MCP.
- **Generación** host-side (`elevenLabsMcp.ts`): valida modelo/voz/texto → `estimate_only:true` obligatorio → presupuesto por operación en **créditos** (`other.maxCredits`, patrón Google Flow; sin tope o estimación > tope no se envía nada) → una única llamada con `generations_count:1` → guarda `flow_id/node_id/session_ids` en taskData **antes** de sondear → sondea `creative_get_flow_run_status` respetando `poll_after_seconds` (deadline 15 min) → descarga la URL firmada sin credenciales propias (redirects denegados, solo HTTPS/loopback, tope 100 MB, timeout) → adopta vía el pipeline existente devolviendo asset binario. Sin reintentos automáticos: timeout/abortos producen error con la identidad remota y `resumeTask` recupera el trabajo existente sin crear otra generación. La cancelación local se declara explícitamente como **no** cancelación remota confirmada.
- **Cuatro niveles preservados**: autenticación OAuth ≠ `authorizedTools` ≠ `operationAuthorizedTools` ≠ presupuesto por operación (`maxCredits` + estimación). La ruta genérica del agente ya no expone las herramientas creativas de generación (`creative_generate_speech`, `creative_generate_in_flow`, `creative_design_voice`, `creative_save_designed_voice`) en remotos OAuth: no pueden invocarse directamente eludiendo estimación y presupuesto. `creative_list_voices` sí puede exponerse si el propietario la autoriza.
- **Procedencia**: sidecar workspace `audio/provenance/<sha256>.json` con connectorId, ruta, generation/flow/node/session ids, voz, modelo, duración verificada por ffprobe y duración reportada, créditos estimados, precio reportado y coste real numérico si el servidor lo expone, unidad `credits`, hash SHA-256 completo. Las URLs firmadas no se persisten ni en taskData ni en el sidecar. El asset adoptado es un fichero workspace normal (canvas/Remotion/FFmpeg sin cambios).
- **Alineación**: ninguna en esta fase. El adaptador no crea documentos de timing, no invoca `elevenLabsTimingFromTts` y no sube audio a ElevenLabs; el sidecar declara `alignment: "none …"`.
- **Limitaciones declaradas**: la estimación no es el coste real (el servidor cobra finalmente lo que cobre; el tope se aplica sobre la estimación); las URLs firmadas expiran (~2 h, `resumeTask` pide una nueva vía de estado en vez de reutilizar); la estimación repetida crea flows esqueleto en el servidor; los perfiles de voz nativos (`voiceProfiles.json`) no aplican a esta ruta (se usa `voice_id` del descubrimiento MCP); SFX/música por MCP quedan fuera de esta fase (solo TTS).

## I. Cualificación (fixture local, cero gasto)

Suite durable en el mismo directorio de evidencias (`qual-media2.ts`, 30 comprobaciones PASS):

- Identificación del conector (función pura) y login OAuth contra AS falso con scope `text_to_speech`.
- Estados por capas: exposición off → `locked` sin invocar nada; solo lectura autorizada → voces reales en catálogo pero generación bloqueada; sin tier de operación → bloqueada con razón; sin `maxCredits` → bloqueada; estimación 40 > tope 1 → bloqueada **tras estimar, sin generar** (contadores del fixture lo prueban).
- Generación completa contra fixture: exactamente **1** llamada de generación, sondeo con espera, asset WAV binario idéntico, sidecar de procedencia completo con duración ffprobe ≈1 s y hash coincidente, taskData sin URLs firmadas, **cero** documentos de timing.
- `resumeTask` recupera el trabajo con la identidad guardada sin segunda generación.
- Ruta genérica del agente: `creative_generate_speech` no expuesta; `creative_list_voices` sí cuando está autorizada.
- ELV-1 intacto: nativo sigue deshabilitado sin su config y su catálogo conserva los 6 modelos.
- Regresiones MCP-AUTH-1/1b sobre el código tocado: **17/17** y **20/20** PASS. Tipos: `apps/server` y `packages/toolScaffold` en verde. `git diff --check` limpio.

Verificado **funcionalmente** = fixture AS+MCP local con contadores. Verificado por **tipos** = typecheck. **No verificado**: generación real (prohibida en esta fase; es la aceptación manual), y la identificación por hostname `*.elevenlabs.io` se cualificó como función pura (el fixture usa loopback y entra por el parámetro interno de conector).

## Aceptación manual (propietario, siguiente paso)

1. En Ajustes → MCP, conector ElevenLabs: exposición ≠ OFF; autoriza `creative_list_voices`, `creative_generate_speech`, `creative_get_flow_run_status`; marca además `creative_generate_speech` en el tier de operación. (La ruta aparecerá en el nodo de audio como «ElevenLabs (MCP OAuth)» con su `readinessReason`.)
2. En el nodo de audio: modelo MCP, voz del descubrimiento, y `maxCredits` (p. ej. 100) en los ajustes del modelo.
3. La cotización del nodo muestra la estimación real (`estimate_only`); al generar se envía **una** solicitud con `generations_count:1`.
4. Comprobar el asset en el workspace y su sidecar en `audio/provenance/`; registrar créditos cobrados frente a estimado.

Rollback: revert del commit de la rama; la ruta es aditiva (proveedor nuevo, campo opcional, funciones nuevas en el gestor MCP) y el nativo no se tocó.

## MCP-MEDIA-2a — cierre en el nodo de audio (sobre la integración anterior)

- La rama incorpora master `5585d49a` (GF-MUS-4b íntegro, sin conflictos salvo el router generado, regenerado con `bun run routes`): los ficheros GF-MUS-4b quedan byte-idénticos a master.
- **Selector de voces MCP en el nodo estándar** (`generationSettings.vue`, solo cuando el modelo es `elevenLabsMcp`): búsqueda por nombre, filtro de idioma (ISO 639-1), filtro por categoría (`professional` vía servidor; `premade` sobre lo cargado), carga paginada («cargar más») y selección persistente en `other.voice`. Nueva ruta de solo descubrimiento `GET /api/ai/media/elevenLabsMcpVoices` (un interfaz por archivo, tiers re-verificados por el gestor MCP, sin token fuera del módulo). El catálogo inicial del modelo ahora sigue hasta 3 páginas (300 voces) y cada opción muestra nombre · categoría · idioma; el resto se alcanza con la búsqueda. Declaración visible: «esta ruta no proporciona alineación temporal».
- **`readinessReason` visible en el nodo**: bajo el selector de modelo se muestra la razón real del estado (sin autenticar, scope, exposición, herramientas, tier de operación, verificada). La razón de exposición nombra ahora las herramientas exactas a autorizar.
- **Persistencia sin best-effort** (lección GF-MUS-4b): guardar el checkpoint de la tarea (`remember`) ya no traga errores — reintenta una vez y después falla incluyendo `flow_id/session_ids`, de modo que un estado «submitted» jamás se pierde en silencio tras una generación cobrada. La estimación reutiliza su `flow_id` en la llamada real.
- **Comprobación real de solo lectura** (sesión del propietario, sin estimación ni generación): autenticado con scopes `text_to_speech voice_generation speech_history_read flows`; exposición OFF y allowlists vacíos ⇒ los 5 modelos aparecen `locked` con la razón accionable y el descubrimiento de voces se deniega antes de invocar la herramienta. Para habilitar la ruta, el propietario activa la exposición en la tarjeta del conector y autoriza `creative_list_voices`, `creative_generate_speech`, `creative_get_flow_run_status`, marcando además `creative_generate_speech` en el tier de operación.
- Cualificación fixture re-ejecutada tras los cambios: **31/31 PASS** (mismo contador de llamadas: 1 generación). Tipos: `apps/server`, `packages/toolScaffold` y `vue-tsc` del nodo de audio en verde; build del nodo en verde.

Detenido en **MCP-MEDIA-2a — Owner Audio Node Acceptance**: la primera generación facturable la ejecuta el propietario desde el nodo (proveedor «ElevenLabs (MCP OAuth)», voz, `maxCredits`), tras autorizar las tres herramientas indicadas.
