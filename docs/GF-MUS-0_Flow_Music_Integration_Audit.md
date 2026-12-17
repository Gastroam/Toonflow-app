# GF-MUS-0 — Flow Music Integration Audit

> Fase de auditoría únicamente. **Sin login, sin generación real, sin consumo de créditos, sin modificar la instalación activa de gflow ni CTX-1 RC1.**
> Estado: detenido en **Gate MUS-A** — se requiere revisión y autorización del propietario antes de cualquier implementación (GF-MUS-1).

## 1. Inventario de la instalación actual (Parte A)

| Campo | Valor verificado |
|---|---|
| Binario | `~/.local/bin/gflow` → `~/.local/share/uv/tools/gflow-cli/bin/gflow` |
| Versión instalada | **0.118.0** (`gflow-cli v0.118.0`, `gflow --version`) |
| Método de instalación | `uv tool` (venv propio en `~/.local/share/uv/tools/gflow-cli/`) |
| Python del venv | 3.13.13 (sistema: 3.12.3) |
| Checkout local del propietario | `~/Desktop/ToonFlow-LATAM/gflow-cli/` (trabajo GFIX; **no** es el binario activo) |
| Flow Music en 0.118.0 | **Ausente**: sin `flow-music`/`flow_music`; `gflow_generate_audio` existe pero es para efectos de sonido **ElevenLabs** (`source = "elevenlabs"`, ~10 créditos/s, sin créditos Flow) |
| Auth | `gflow auth login` actual **sin** `--music` |
| MCP en 0.118.0 | Servidor MCP con herramientas de imagen/vídeo; `--no-spend` retira las de gasto incl. `gflow_generate_audio` (ElevenLabs) |

**Configuración actual en ToonFlow** (`data/settings.json`, sin exponer credenciales): `mediaProviderConfigs.googleFlow.enabled = true`, sin `profile` ni `command` personalizados (defectos: PATH/`~/.local/bin/gflow` y perfil por defecto de gflow). La generación local está además bloqueada salvo `TOONFLOW_GFLOW_GENERATION_AUTHORIZED=1` en el entorno del servidor, y el proveedor aparece como `locked` en el catálogo mientras tanto. Compatibilidad actual del proveedor: imágenes (modelos nano) y vídeo (Veo/Omni) vía MCP; **audio no soportado** (`generateAudio: undefined`, sin modelos `type:"audio"`).

## 2. Cualificación aislada del snapshot upstream (Parte B)

Clon independiente en `/tmp/opencode/gflow-upstream`, SHA congelado **`4bc97c4c9f5cc00b050706a4071b57167ea1079a`** («feat(audio): Flow Music source for audio generate (takeover of #2133) (#2139)», único commit squash sobre su padre). Entorno Python separado creado con el lockfile (`uv sync --frozen --extra dev`, Python 3.13). **No se inició sesión ni se ejecutó ninguna generación.**

Verificaciones:

| Requisito | Resultado |
|---|---|
| `gflow auth login --music` | ✅ presente en `--help` («Sign in to Google Flow Music (www.flowmusic.app)») |
| `source = "flow-music"` | ✅ `SUPPORTED_SOURCES = ("elevenlabs", "flow-music")` en `sound_plan.py` |
| `gflow_generate_audio` en MCP | ✅ misma herramienta extendida: `plan, force, dry_run, max_credits, profile, allow_public_clips` |
| Dry run sin sesión ni consumo | ✅ ejecutado con HOME temporal vacío: `status planned`, `expected_cost 5`, `spent 0`, sin crear carpeta de salida |
| Validación de duración | ✅ Flow Music 0.5–600 s; 601 s rechazado (`charged: "no"`) |
| Límite de créditos | ✅ `--max-credits 4` rechaza (esperado 5); coste fijo 5 créditos/canción (60 tokens); planes mixtos no admiten `max_credits` |
| Consentimiento URLs públicas | ✅ sin `--allow-public-clips` / `allow_public_clips=true` se rechaza pre-submit (`charged: "no"`) |
| `--no-spend` | ✅ `gflow_generate_audio` excluida del registro en modo no-spend (test dedicado) |

Pruebas offline ejecutadas (sin red de generación): `test_flow_music_generator`, `test_sound_plan`, `test_flow_music_auth`, `test_cli_audio_generate`, `test_audio_generate` (MCP), `test_no_spend`, steps BDD de audio → **126 passed**. Las pruebas e2e del candidato quedan excluidas por diseño (requieren sesión real).

## 3. Backport vs snapshot completo (Parte C)

Experimento en worktree independiente `/tmp/opencode/gflow-backport`, rama `exp/flow-music-backport`:

- Cherry-pick de `4bc97c4c` sobre `v0.119.0` (`5f24bc5f`): **un solo conflicto de texto** (`CHANGELOG.md`); todo el código auto-fusionó. Commit experimental resultante: `36c5ad2c`.
- **Regresión semántica**: `auth/flow_music.py` importa `raise_if_sandbox_unavailable` de `browser_manager`, símbolo introducido por el commit intermedio `7e96a071` (#2117, 34 archivos) que el cherry-pick no trae. Las pruebas ni siquiera coleccionan (ImportError, exit 4).
- El candidato está a **14 commits** de `v0.119.0`; el backport arrastra dependencias latentes de esa ventana.

**Recomendación**: adoptar el **snapshot completo `4bc97c4c`** como candidato (ya cualificado offline arriba) en lugar de mantener un backport permanente sobre `v0.119.0`. El backport solo tendría sentido como parche temporal si se acepta importar también el commit del sandbox y re-cualificar. Nota: la instalación activa es 0.118.0, anterior incluso a la baseline `v0.119.0`.

## 4. Contrato CLI/MCP exacto (candidato)

- **CLI**: `gflow audio generate PLAN --dry-run | --force | --max-credits N | --profile P | --allow-public-clips`; login separado `gflow auth login --music [--profile P]`.
- **Plan TOML**: `out = "<carpeta>"` + `[[sounds]]` con `id`, `prompt`, `seconds`, `source = "flow-music"`, `influence` solo ElevenLabs. Salida: `<id>.mp3` recortado/en loop a `seconds` (PyAV en memoria o fallback ffmpeg).
- **MCP**: `gflow_generate_audio(plan, force=false, dry_run=false, max_credits=null, profile=null, allow_public_clips=false)`. El plan debe quedar dentro del `GFLOW_CLI_OUTPUT_DIR` configurado (confinamiento existente).
- **Coste/resultado**: 5 créditos Flow Music por canción, medido por delta de tokens (60 tokens = 5 créditos); `manifest.json` por sonido con `source`, licencia, coste, segundos y **`public_url`**; coste desconocido ⇒ `spent_is_lower_bound`; cancelación detiene antes de la siguiente petición.
- **Sesión**: independiente de la de Google Flow — Supabase en `sb.flowmusic.app`, fichero `profile_<name>/flow_music_session.json` (owner-only), refresh con rotación sin navegador. Clave pública de API extraída del bundle JS del sitio.
- **Transporte upstream**: `POST /__api/producer/tool-call` (`audio__create_song`, lyrics_id UUIDv5), SSE + polling de estado, `GET /__api/billing/credits`, descarga GCS sin autenticación desde URL pública.

## 5. Auditoría de integración en ToonFlow (Parte D)

Superficies revisadas: `googleFlow.ts` (793 líneas), `generation.ts`, `provider.ts`, `tasks.ts`, `schemas.ts`, `packages/nodes/audioGenerationNode/` y contratos de proveedor.

| # | Aspecto | Hallazgo / reutilización |
|---|---|---|
| 1 | `withGflowMcp` | ✅ Reutilizable tal cual: stdio `gflow mcp run` con flag `spend`; el modo sin gasto ya añade `--no-spend` (la herramienta de música queda excluida automáticamente). Solo hay que llamar `gflow_generate_audio` en modo spend. |
| 2 | Ejecutable/perfil/home | ✅ `resolveGflowCommand` (config `command` o defecto) y `buildMcpEnv` (`GFLOW_CLI_PROFILE`, `GFLOW_CLI_OUTPUT_DIR`, PATH/HOME acotados) ya existen. Para música: perfil independiente vía env o `profile` del plan; la sesión de música vive en el perfil de gflow, no en ToonFlow. |
| 3 | Modelo lógico | Falta: añadir modelo `type:"audio"` al catálogo `googleFlowModels` (hoy solo image/video) con reglas propias (duración, `maxCredits`, consentimiento). El nodo `audioGenerationNode` es TTS (voz/velocidad/tono/idioma/muestreo) — **no encaja** con música por prompt; se necesita modo «music» o campos nuevos (`source`, `seconds`) acotados. |
| 4 | Plan TOML seguro | Nuevo: construir el TOML en servidor (nunca texto libre del agente), confinar a `stagingDir`, validar `id`/`seconds`/`source` con Zod antes de invocar; reutilizar el confinamiento `GFLOW_CLI_OUTPUT_DIR` de gflow. |
| 5 | Presupuesto separado | Obligatorio: los créditos de música (60 tokens/canción) son **otra unidad** que los de vídeo. `max_credits` debe ser por-defecto estricto para música (p. ej. cap por tarea en créditos de música), nunca compartido ni inferido como 0; planes con una sola fuente (upstream ya rechaza `max_credits` con fuentes mixtas). |
| 6 | Consentimiento URLs públicas | Nuevo campo explícito (p. ej. `allowPublicClips` en reglas del modelo, valor por defecto ausente ⇒ rechazo): debe ser acción del propietario en la UI, no inferible del prompt ni del agente. |
| 7 | Validación MP3/manifest | Nuevo: verificar MP3 resultante (cabecera/duración real con ffprobe existente vía `getFfmpegStatus`/audioProcessor), leer `manifest.json` y exigir coincidencia de `id`/`source`; tratar `public_url` como dato no confiable (no descargar de URL arbitraria sin validar host de GCS). |
| 8 | Recuperación | ✅ Patrón existente `resumeTask` (directorio staging por tarea, prohibida la re-entrega automática si el resultado no está staged). Para música, el manifest con `failed_attempts`/`.part` de upstream permite reanudar sin re-pagar: mapear al checkpoint de tarea. |
| 9 | Consumo desconocido | heredar la política actual: coste desconocido nunca es 0; cargo incierto ⇒ estado `held`/error explícito, sin reintento automático (upstream ya marca `spent_is_lower_bound` y equivalentes ElevenLabs). |
| 10 | Cancelación | ✅ `tasks.ts` ya aborta con `AbortSignal` propagado a `withGflowMcp` (cierra el cliente MCP); upstream detiene antes de la siguiente petición. Un `create_song` en curso puede completar su cargo: documentarlo y reconciliar vía manifest/billing antes de reintentar. |
| 11 | Nodo de audio existente | El nodo actual (`generateAudio` TTS) seguiría sirviendo para TTS de otros proveedores; la música necesita un modo/modelo distinto dentro del mismo nodo o campos `source`/`seconds` que el schema (`audioGenerationSchema`) aún no tiene (tiene `voice/speed/volume/pitch/language/format/sampleRate`, sin `seconds` ni `source`). |
| 12 | Capacidades a workflows/skills | ✅ `listMediaModels` ya expone modelos `audio` con `readiness` y reglas; la música aparecería automáticamente al declarar el modelo. Los agentes solo ven las herramientas MCP del host, y la conexión de agente permanece en `--no-spend`: la generación seguiría siendo acción del proveedor local tras el gate de autorización existente. |

**Cambios mínimos propuestos para GF-MUS-1** (sin implementar): (a) modelo audio + reglas (`maxCreditsMusic` separado, `allowPublicClips`, duración) en `googleFlow.ts`; (b) `generateAudio` en el proveedor que construye un plan TOML de una sola pista `flow-music`, llama `gflow_generate_audio` con `dry_run` previo para precio y `allow_public_clips` solo si el usuario lo marcó; (c) validación MP3/manifest y conversión a `MediaAsset` reutilizando staging; (d) `resumeTask` para audio vía manifest; (e) campos `seconds`/`source` en `audioGenerationSchema` y en el nodo, manteniendo el modo TTS intacto; (f) precio/saldo desglosado «Flow Music credits» separado de «Flow video credits»; (g) todo tras los gates existentes (`enabled` + local + no-MT + `TOONFLOW_GFLOW_GENERATION_AUTHORIZED=1`).

## 6. Acceso y seguridad (Parte E)

- Flow Music (`www.flowmusic.app`) es un servicio **distinto de Google Flow**, con autenticación Supabase propia y API interna **no documentada** (`/__api/producer/tool-call`): superficie inestable, sin SLA, revocable; riesgo de cuenta/ToS asumido por el propietario (alineado con el `DISCLAIMER.md` de gflow-cli, que declara la superficie reverse-engineered de aisandbox).
- Los clips quedan en un bucket público «unlisted» accesible por URL: el consentimiento explícito es requisito de diseño, no un detalle.
- Sesión de música: tokens en fichero owner-only por perfil con rotación; ToonFlow no debe copiar ni registrar esos tokens (quedan en el perfil de gflow).
- **Bloqueos a preservar intactos**: proveedor deshabilitado por defecto, solo local/no-multiinquilino, `--no-spend` en conexiones de agente y de solo lectura, gate `TOONFLOW_GFLOW_GENERATION_AUTHORIZED=1` para cualquier gasto, confinamiento de rutas/staging, y prohibición de re-entrega automática ante resultado desconocido. Ningún mecanismo de evasión de controles de acceso: el acceso es la sesión que el propietario crea con `gflow auth login --music`.

## 7. Matriz de riesgos

| Riesgo | Impacto | Mitigación en el diseño propuesto |
|---|---|---|
| API interna de flowmusic.app cambia/cae | La generación falla sin recambio oficial | Fallo explícito tipado; sin reintentos de pago; cualificación offline previa a cada upgrade |
| Clips públicos por URL | Filtración de material no publicado | Consentimiento explícito por diseño (`allow_public_clips`); aviso en UI; no registrar `public_url` en logs |
| Confusión de presupuestos (tokens vs créditos de vídeo) | Gasto no previsto | Cap independiente en créditos de música; coste desconocido nunca 0 |
| Sesión Supabase comprometida | Uso de la cuenta de música | Fichero owner-only en perfil gflow; ToonFlow no persiste tokens; rotación upstream |
| Nombre de herramienta reutilizado (`gflow_generate_audio` ya era ElevenLabs) | Invocar la fuente equivocada | Plan construido en servidor con `source` explícito; verificar manifest `source` |
| Backport desactualizado frente a develop | Regresiones latentes (ver §3) | Adoptar snapshot completo `4bc97c4c`; prohibido el fork de mantenimiento |

## 8. Roadmap GF-MUS-1 (propuesto, sujeto a autorización)

1. **Aprobación MUS-A**: propietario confirma viabilidad de acceso y que acepta la superficie no oficial.
2. Instalar el snapshot `4bc97c4c` como versión de gflow **localizable** (no tocar la activa hasta entonces; la ruta `command` del proveedor permite apuntar a un binario coexistente para pruebas).
3. Login de música con cuenta del propietario (`gflow auth login --music`) en un perfil dedicado — acción manual del propietario, con créditos reales solo tras orden expresa de una generación de prueba acotada (1 canción, cap mínimo).
4. Implementar los cambios mínimos de §5 con pruebas offline (transporte simulado, planes TOML, manifest, consentimiento denegado por defecto).
5. Cualificación con generación real acotada y preciada antes de habilitar el modelo en el catálogo.

## 9. Estado

- Candidato técnicamente viable vía el transporte MCP existente; backport desaconsejado frente al snapshot completo.
- **Detenido en Gate MUS-A.** Sin login, sin generaciones, sin cambios de runtime, sin tocar la instalación activa (0.118.0) ni el candidato CTX-1 RC1 (`ctx-1-context-reliability-rc1`).