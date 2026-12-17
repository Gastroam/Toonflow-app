# REM-2 — Integrated Professional Production Pipelines

> Rama `feature/rem-2-integrated-production-pipelines` desde master `1e341349`. Gobernado por el Charter (`docs/ToonFlow_Latam_Production_Architecture_Charter.md`). Sin merge ni empaquetado: detenido en **REM-2 — Integrated Professional Production Acceptance**.

## A. Preparación operativa real (Ubuntu del propietario)

Distinción entre disponibilidad, configuración, autenticación, autorización, capacidad efectiva y estado operativo. Nada se anuncia operativo por estar solo registrado.

| Subsistema | Disponible | Configurado | Autenticación | Autorización de gasto | Capacidad efectiva / estado |
|---|---|---|---|---|---|
| Node.js / Bun | Node v24.15.0, Bun 1.4.5 | — | — | — | Herramientas del entorno de desarrollo/build |
| FFmpeg / FFprobe | 6.1.1 (sistema) | — | — | — | Usados por ensamblado, mezcla, timing y cualificaciones |
| Bubblewrap | 0.9.0 presente | Native Execution sin activar en `data/settings.json` (se activa en Ajustes; las cualificaciones lo fijan en datos temporales) | — | Requiere autorización local del propietario (desktop/`TOONFLOW_NATIVE_EXECUTION_OWNER=1`) | **En este entorno de agente el aislamiento real falla** (`setting up uid map: Permission denied`): el manager falla cerrado. La cualificación interactiva en el escritorio del propietario sigue pendiente; Trusted Host solo con su autorización |
| Chromium | `google-chrome` del sistema + cachés headless-shell | — | — | — | Render Remotion cualificado en Trusted Host en este entorno; en Native Workspace depende del bwrap del escritorio |
| Remotion | 4.0.550 por proyecto (no distribuido) | Proyecto `modular` de cualificación en `/tmp/opencode/rem2-ws` | — | — | Operativo en cualificaciones locales (renders, Studio, cancelación) |
| Google Flow (vídeo) | gflow 0.118.0 (uv tool, sin sustituir) | `googleFlow.enabled: true`, MCP con `--no-spend` | Sesión del propietario (lectura de saldo: 428 créditos de vídeo) | Sin cambios: no ampliada en REM-2 | Registrado y con saldo legible; ninguna generación de vídeo en esta fase |
| Flow Music | Binario candidato mus3 (balance-delta), perfil `toonflow-music`, home dedicado | `musicAllowPublicClips: true` (decisión previa del propietario) | Sesión manual del propietario en su home | `TOONFLOW_GFLOW_MUSIC_AUTHORIZED=1` por arranque + tope por operación | **Operación real ejecutada en §C** (abajo) |
| ElevenLabs | Proveedor builtin ELV-1 | **Sin configurar**: no existe `mediaProviderConfigs.elevenLabs` en el host (sin clave) | Sin clave no hay discovery posible | Puerta general + presupuesto por operación (código) | **Bloqueado**: el propietario debe fijar la clave en Ajustes → ElevenLabs (solo host; no se modifica ninguna credencial ajena). Existe además una entrada MCP homónima «Elevenlabs» que ELV-1 no usa para llamadas ordinarias |
| Gemini | Plantilla builtin `geminiMedia` | `apiKey` configurada | Clave presente (no verificada contra Google en esta fase) | Sin autorización de gasto nueva en REM-2 | Configurado, capacidad no ejercitada: no se anuncia operativo |
| Xiaomi MiMo TTS | Plantilla builtin `xiaomiMimo` (`mimo-v2.5-tts`) | `apiKey` + `baseUrl` configurados | Clave presente (no verificada) | Sin autorización de gasto nueva en REM-2 | Configurado, capacidad no ejercitada: no se anuncia operativo |

No se sustituyó ninguna instalación funcional de gflow ni se modificó credencial o perfil alguno.

## B. Cierre de integridad residual ELV-1 (antes de gastar)

Commit `fdcf7dc6`. Cualificado con fixtures antes de la operación real de §C:

1. **Presupuesto obligatorio**: `assertOperationBudget` rechaza la ausencia de `other.maxBillableUnits` (402) en TTS, diálogo, SFX, transcripción (estimación en minutos medidos) y alineación forzada (caracteres); solo se exime la estimación cero (nada que enviar, p. ej. reanudar una sesión completa). Las herramientas `elevenLabsTranscribe`/`elevenLabsAlign` exigen el campo en su esquema. Ausencia ≠ ilimitado.
2. **Sesión corrupta bloquea**: una sesión de diálogo solo se crea cuando el fichero no existe (ENOENT). JSON inválido o estructura/validación fallida → error 409 de recuperación bloqueada, fichero intacto, cero llamadas; jamás una sesión nueva sobre datos dañados.
3. **Regenerar ≠ adoptar**: una regeneración persiste su versión inmutable como **candidata** (`candidateVersion`); el puntero adoptado (audio, alineación, versión) no se mueve hasta adopción explícita (`adoptBlockIndex`+`adoptBlockVersion`, sin red). La adopción inicial (primera versión) sí es automática. Corregido además un detalle cazado por la batería: tras candidatear se restaura `block.version` a la adoptada.
4. **Instrucciones SFX**: `eleven_text_to_sound_v3` es el modelo principal vigente en skills y canvas; v2 queda deprecado con mapeo a v3 (sin nuevas exposiciones).
5. Robustez añadida al encontrarla: `writeTimingDocument` busca huecos de revisión si `.r<N>` ya existe (antes colisionaba EEXIST en corridas repetidas sobre el mismo workspace).

Baterías: `elv4-qual` (nueva, §B) + `elv3-qual` (semántica candidata actualizada), `elv2-qual`, `elv-qual` (×2 consecutivas) y `rem2-qual` en verde. Scripts persistentes en `/tmp/opencode/elv-residual/` y `/tmp/opencode/rem-residual/`.

## C. Cualificación real controlada

Autorización del propietario recibida para Flow Music y ElevenLabs dentro de presupuestos por operación. Una única operación por proveedor, sin reintentos.

### Flow Music — ejecutada

- Saldo inicial (lectura `gflow_get_music_credits`, sin gasto): **10550 créditos**.
- Configuración verificada: perfil `toonflow-music`, home dedicado, `musicAllowPublicClips: true` (consentimiento de clips con URL pública ya fijado por el propietario), tope `musicMaxCredits: 5`, prompt instrumental sin voz, 30 s.
- Resultado: `assets/rem2q-flowmusic-30s.mp3` en el workspace de cualificación — 480621 bytes, sha256 `ffd07eca…c004c`, **30,024 s** (ffprobe), procedencia del proveedor `costKnown: true, spent: 5`.
- Saldo posterior: **10545** → delta **−5 créditos exactos**, dentro del presupuesto. Checkpoints `submitting → staged` conservados en el workspace de cualificación.

### ElevenLabs — bloqueada por configuración (sin gasto)

No hay clave de ElevenLabs configurada en el host, así que ni el discovery de modelos/voces ni la síntesis de ≤100 caracteres pudieron ejecutarse. No se tocó ninguna credencial ni perfil, y no se usó la entrada MCP homónima (ELV-1 usa el proveedor builtin con clave solo en el host). Para desbloquearla: el propietario fija su clave en Ajustes → ElevenLabs y selecciona/aprueba la voz; entonces la operación de §C (1 petición TTS con timestamps ≤100 caracteres + timing canónico desde la evidencia, sin segunda alineación pagada) queda lista para ejecutar tal cual está cualificada offline.

### Registro de consumo (REM-2)

| Fecha | Proveedor | Operación | Presupuesto | Consumido | Estado |
|---|---|---|---|---|---|
| 2026-12-17 | Flow Music | Instrumental 30 s (1 operación) | 5 créditos | 5 créditos (10550→10545) | Confirmado |
| — | ElevenLabs | (bloqueada: sin clave en host) | ≤100 caracteres | 0 | Pendiente de configuración del propietario |
| — | Gemini / MiMo / Flow vídeo | Sin operaciones en REM-2 | — | 0 | Autorizaciones no ampliadas |

## D. Inventario de capacidades (resumen)

- **Nodos (12 paquetes)**: imagen, vídeo, audio, texto, generación de imagen/vídeo/audio, TrumanMap, Frame Analysis, Soundtrack, Remotion Clip, Sequence Assembly. Internet de referencia arquitectónica: TrumanMap, Frame Analysis, Audio/Video Generation y Soundtrack ya comparten contratos de entrada/salida sin duplicar gestores.
- **Herramientas de agente (15)**: canvas, workspace, assetOperator, browser, ffmpeg, nativeExecution, remotion, elevenLabs, trumanMap, sandbox, skillOperator, askUser, pluginDeveloper, webFetch, webSearch.
- **Skills**: `workflow` (método S0–S7 + SOPs por formato + referencias de método), `canvas` (producción en canvas), `v118workflow` (histórica preservada).
- **Proveedores multimedia**: builtin (Google Flow con Flow Music, ElevenLabs, Gemini, Xiaomi MiMo y plantillas), con generación/precio/saldo/tareas/checkpoint unificados en `generation.ts` — no se creó ningún gestor nuevo.
- **Documentos**: Musical Bible + Cue Sheet (JSON de workspace con revisión), `production.json` Remotion, sesiones de diálogo, perfiles de voz, timing canónico, sidecars de alineación. Persistencia por fichero atómico del workspace; el canvas es la estructura operativa y los documentos guardan decisiones/continuidad (§H).
- **MCP**: interoperabilidad existente (Google Flow `--no-spend`, Stitch deshabilitado, servidor ElevenLabs registrado) sin que las llamadas ordinarias dependan de MCP.

## E. Metodología S0–S7

Verificado en `workflow/SKILL.md`: las responsabilidades originales S0–S7 ya incluyen la locución autorizada adelantable desde S6 para sincronizar S4–S5, de modo que no se creó un segundo workflow. `remotionProduction.md` ahora lo dice igual en su ruta programática y añade la matriz de selección de ruta (§G). Sin divergencias funcionales restantes entre instrucciones especializadas y fases.

## F. Auditoría de skills especializadas

- Disponibles efectivamente: `workflow`, `canvas`, `v118workflow` (histórica, conservada sin sobrescribir), referencias `remotionProduction`, `musicalDirection`, `voiceAndDialogueProduction`, `formatRules/` (flowMusic, geminiImage, geminiTts, minimaxH3, nanoBanana, omni, seedance, veo, xiaomiMimoTts) y SOPs por formato, incluido `sop/educationalVideos/scienceExplainer.md`.
- **No existen** paquetes de skill `explicadores` ni `videos-explicativos-claude` en este repo: esa capacidad vive en el SOP de scienceExplainer + método Remotion (adaptada a las herramientas reales: Remotion Clip Node, timing, Sequence Assembly, Soundtrack). No se instalaron dependencias externas obligatorias, rutas absolutas ajenas ni servidores paralelos.
- Separación aplicada en las referencias: conocimiento creativo / metodología / contratos operativos / capacidades de proveedor / ejecución, con el presupuesto por operación y la semántica candidata ya correctos en `voiceAndDialogueProduction.md`.

## G. Rutas creativas

Matriz de selección incorporada a `remotionProduction.md` (explainer científico/técnico, cinematografía narrativa, series animadas, documental, audiolibro ilustrado, motion graphics, visualización de datos, previsualización, híbridas): ruta primaria y cuándo cambiarla, sin Remotion-por-defecto ni generativo-por-defecto, sin duración fija de clip obligatoria, y con producciones locales/generativas/híbridas todas compatibles con S0–S7.

## H. Documentos y dependencias

Evaluación: los documentos existentes ya representan producción → episodio/secuencia (canvas + Cue Sheet), escena/plano/clip (storyboard S4 + `production.json`), activo y revisión (renders y versiones inmutables), estado de adopción (punteros adoptados vs candidatos), proveedor y estado de ejecución (checkpoints), y presupuesto (por operación en REM-2; el presupuesto de producción completo sigue registrándose por operación, no en un segundo sistema). No se creó ninguna base de datos de proyectos: se extendió solo lo necesario (semántica candidata de diálogo) y las referencias entre storyboard, activos, nodos, fuentes, renders, voces, timings y Cue Sheets se mantienen por rutas estables del workspace.

## I–L. Cualificación de pipelines (obras de cualificación, sin gasto nuevo)

Scripts persistentes en `/tmp/opencode/rem2-residual/rem2q-qual.ts` sobre el proyecto modular `rem2-ws`:

- **Q1 (explainer técnico, 60–90 s)**: 8 clips programáticos del proyecto compartido + 4 repeticiones declaradas; timing canónico adoptado por dos clips (identidad distinta: true); subtítulos SRT exportados desde el documento; ensamblado exacto **67,00 s** (esperado = medido); música real de §C mezclada vía Soundtrack sin regenerar el montaje (final 67,10 s). La narración usada es un fixture local de evidencia — la locución continua real queda asociada a la operación ElevenLabs bloqueada, no fingida.
- **Q3 (híbrida)**: demostrada en la misma obra — clips programáticos + cama musical real generada + subtítulos + mezcla sobre lo ya adoptado; la preservación de audio nativo con política `retain` y su respeto por el mixer ya quedó cualificada en ELV-1 §12 (`elv2-qual`).
- **Q4 (escala/resiliencia)**: 120 referencias entre 3 canvases, 0 rotas; ensamblado de 100 entradas iniciado y **cancelado limpiamente** (sin residuos); reapertura del registro (10 clips, 17 renders, fuentes compartidas intactas). Sin generar 100 clips facturables.
- **Q2 (episódica)**: continuidad preparada y demostrada a nivel de contratos — perfiles de voz compartidos con revisión, sesiones de diálogo por bloques con versiones/candidatas, renders selectivos que no invalidan lo adoptado de otros clips (REM-1/ELV-1 cualificados). La producción de dos episodios reales con voces ElevenLabs queda pendiente de la activación de la clave y de la cualificación interactiva de escritorio; no se declara completa.

Lo cualificado en I (tipos de animación) se apoya en REM-1: clips programáticos, vertical 1080×1920@60, transiciones y cancelación; SVG/datos/partículas son componentes del mismo proyecto compartido, no extensiones instaladas masivamente. Sin MEM-1: la continuidad recurrente vive en los documentos existentes (perfiles, Cue Sheet, `production.json`), listos para una futura integración.

## N. Interoperabilidad agente/interfaz

Las rutas de agente (`remotion*`, `elevenLabs*`, `nativeExecution*`, `canvas`, `workspace`) y las de interfaz (nodos y rutas HTTP) comparten los mismos servicios, validaciones y documentos — demostrado en las cualificaciones que ejercen servicios y rutas reales de servidor. La equivalencia interactiva en escritorio (canvas → nodos → Soundtrack → entrega con el ratón) sigue pendiente de la sesión del propietario, igual que la resolución de NEX-1/REM-1 interactiva; no se han modificado documentos internos de canvas eludiendo las herramientas oficiales.

## O. Aceptación

- Verificaciones: typecheck raíz, build y `git diff --check` en verde al cierre; regresiones `rem2`, `elv-qual`, `elv2-qual`, `elv3-qual`, `elv4-qual` en verde.
- Calidad técnica/narrativa/continuidad/sincronización/sonora se separan en la evidencia por obra (arriba); la aceptación creativa y de entrega de una obra real sigue siendo del propietario en escritorio.
- Consumo real registrado en §C: 5 créditos Flow Music; 0 en todo lo demás.

## Detenido en

**REM-2 — Integrated Professional Production Acceptance**. Sin merge automático ni empaquetado. Para la operación ElevenLabs de §C solo falta que el propietario fije su clave en Ajustes → ElevenLabs y apruebe la voz; el resto del estudio quedó cualificado con la única excepción declarada de la interactividad de escritorio.
