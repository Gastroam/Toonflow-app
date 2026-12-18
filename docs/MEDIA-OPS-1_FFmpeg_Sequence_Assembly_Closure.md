# MEDIA-OPS-1 — Cierre operativo FFmpeg & Sequence Assembly (AT2026lck v2)

Investigación y corrección mínima sobre la incidencia en la que `sequenceAssemble` falló por autorización y el agente completó el montaje con la herramienta genérica FFmpeg tras varios errores. **Nada existente fue regenerado, recortado ni alterado.** Baseline: master `130a431f` (REM-UX-1 integrado en esta sesión).

## A. Causa raíz demostrada (autorización)

Cadena multimedia real: Remotion Manager (`findTool`), Native Execution discovery y `findFfprobe()` (timing) resuelven **los mismos ejecutables canónicos** `/usr/bin/ffmpeg` y `/usr/bin/ffprobe` (verificado por discovery en la cualificación: `ffmpeg=/usr/bin/ffmpeg visible=true`). No hay rutas divergentes.

La política persistida real del propietario (`settings.nativeExecution`) autoriza solo Node y Bun (`trustedExecutables`), con binds de sus directorios nvm/bun y `projectGrants: {}`. ffmpeg/ffprobe están **descubiertos y visibles** en Native Workspace pero **no autorizados**: `prepare()` bloquea la ejecución antes de crear job. Evidencia: `data/nativeExecution/jobs.json` contiene 60 jobs, todos `succeeded`, todos node/bun — **ningún job ffmpeg llegó a existir**. El bloqueo no es de descubrimiento ni de sintaxis: es el portero de autorización funcionando, pero sin salida conversacional: la herramienta genérica `sequenceAssemble` devuelve el error como texto al agente y el diálogo asistido de CREATIVE-1c solo puede dispararse desde el nodo (evento de ventana del navegador). El agente entonces usó la herramienta genérica `ffmpeg` (fluent-ffmpeg en el host, fuera de Native Execution) y ensambló por ensayo y error.

Segundo defecto hallado al reproducir: aun autorizando, ffmpeg **no arrancaba dentro del sandbox** (`error while loading shared libraries: libblas.so.3`). El perfil bwrap ligaba `/usr` pero no `/etc/alternatives`, por donde pasan los symlinks de sistema (libblas en Ubuntu). Corregido en esta rama ligando `/etc/alternatives` de solo lectura cuando existe (mismo perfil de sistema que `ld.so.cache`); sin auth nueva ni Trusted Host.

Resolución aprobada para el propietario (sin ejecutar por el agente): abrir el Sequence Assembly Node y pulsar «Ensamblar» (o pedir el ensamblaje en la conversación): el diálogo asistido propone en **una sola confirmación** exactamente `ffmpeg`+`ffprobe` (`/usr/bin/…`, solo autorización de ejecutable visible; Node ya está). Verificado en fixture con política espejo: la propuesta computada es exactamente esos dos ejecutables y, tras aplicarlos, el ensamblaje real en Native Workspace tiene éxito.

## B. Ruta preferente (skills)

`remotionProduction.md` (S5), `canvas/SKILL.md` (enrutado y ruta Remotion) y la guía de la herramienta `sequenceAssemble` (plugin remotion) ahora establecen: en canvas, el ensamblaje va por el **Sequence Assembly Node** (`setSequence`/`assemble`/`getAssembleStatus`); la herramienta genérica solo sin contexto de canvas/nodo; un bloqueo de autorización se resuelve con el diálogo asistido desde el nodo y **nunca** rodeándolo con la herramienta genérica ffmpeg.

## C. Auditoría de los errores FFmpeg genéricos

No quedan registros persistidos de aquellos intentos (la ruta genérica no escribe en `jobs.json` y `data/ffmpeg/` está vacío), así que no se inventa un stderr por intento. Lo demostrable: los 22 clips `…-remap135.mp4` son salidas de remapeos individuales previos a una concatenación — el patrón de quien normaliza entradas una a una tras fallos de concatenación/mapeo con clips de revisiones heterogéneas (p. ej. el clip 03 conservaba un mp4 viejo de 8,0 s junto al remapeado correcto de 4,733 s). Las clases de error reproducidas en la validación de ejemplos (índice de entrada inexistente en el filtergraph, tokens agrupados, opciones mal ubicadas) son las típicas de construir argv fluent sin ejemplos verificados. La referencia breve `workflow/references/methods/ffmpegOps.md` (nueva) cubre los siete contratos con ejemplos validados contra ffmpeg real: concatenación copy, concatenación normalizada, selección explícita `-map`, audio incorporado, extracción de fotogramas, recorte (recodificando) y medición loudnorm; y prohíbe quitar `-map` como «corrección».

## E. Auditoría del montaje existente (preservado)

| Comprobación | Resultado |
|---|---|
| Duración planificada (Σ `durationInFrames`/30, `production.json` actual) | 135,467 s (4064 frames) |
| 22 clips `*-remap135.mp4` | **cada uno** iguala su duración planificada en fotogramas exactos; suma 135,467 s |
| `produccion/AT2026lck_v2_secuencia.mp4` | 135,466667 s, h264 1080×1920@30, **video solo** |
| `produccion/AT2026lck_v2_crudo.mp4` | mismo vídeo + AAC mono 44,1 kHz de **135,44 s** (la locución adoptada mide 135,47 s) |
| Narración adoptada (cue-001, ElevenLabs MCP Adam, aprobada tras escucha) | 135,47 s — sin aceleración, recorte ni silencios añadidos; la diferencia de 0,03 s es de mux |
| Orden narrativo / correspondencia con guion | clips 01→22 en el orden además declarado por el nodo Sequence existente |
| Música/efectos (actualización §E2) | cue-002..005 ya `generated` y vinculados; cue-006 silence `not-needed` |

Conclusión: el montaje genérico **es correcto y reutilizable tal cual**; no requiere regenerar composiciones ni tocar duraciones. Lo que falta es su materialización honesta en el nodo.

## E2. Estado efectivo actualizado a la inspección (tras el informe inicial)

El agente interno ya avanzó sin repetir operaciones del informe anterior; verificado en canvas/disco (solo lectura):

- Los 22 nodos Remotion tienen `clipId` asignado; el Sequence Assembly Node ya lista los **22 MP4 `-remap135`** en orden (no stills), con `transition:"cut"`, 1080×1920@30 y `audioPolicy:"retain"`, y un intento de ensamblaje real (job `9d2265a2`, 2026-12-18) que **falló por el loader `libblas` del build anterior** a la corrección de `/etc/alternatives` — es decir, la autorización ya se concedió en la práctica y el job murió al arrancar ffmpeg sandbox. El fichero válido `AT2026lck_v2_secuencia.mp4` quedó intacto (hash sin cambios, 135,466667 s).
- Cue Sheet efectiva: cue-001 narración (adoptada), cue-002 cama Flow Music generada y vinculada (`assets/223506d2…/audioaeab….mp3`, 0–140 s, ducking), cue-003/004/005 SFX locales vinculados (`assets/sfxv2/{tick,whoosh,impact}.wav`), cue-006 silencio `not-needed`. Las conexiones Sequence→Soundtrack y audio→Soundtrack ya existen.
- Existe `produccion/AT2026lck_v2_final.mp4` (135,470 s, h264 + AAC estéreo 48 kHz): una mezcla ya renderizada. Se preserva tal cual; no se regenera música ni se repite la mezcla en esta fase.
- Salida de prueba nativa: cualquier (re)ensamblaje de comprobación debe escribir a **`produccion/AT2026lck_v2_secuencia_nodo.mp4`** (nueva ruta), preservando tanto `AT2026lck_v2_secuencia.mp4` como `AT2026lck_v2_final.mp4`; el `outputPath` actual del nodo apunta al primero, así que antes de re-ensamblar hay que cambiarlo con `setSequence` a la ruta de prueba.

## E (continuación). Recuperación preparada para el agente interno (canvas)

El nodo «Sequence Assembly v2 — orden narrativo» existe con salida `produccion/AT2026lck_v2_secuencia_cruda.mp4`, **pero su lista de clips contiene stills PNG (salidas `still`), no los mp4** — así configurado ensamblaría una presentación de fotogramas. Configuración correcta a aplicar con `setSequence` (desde el agente interno, con herramientas de canvas; esta preparación externa no edita el JSON del canvas):

```json
{"clips":[
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-01-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-02-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-03-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-04-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-05-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-06-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-07-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-08-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-09-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-10-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-11-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-12-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-13-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-14-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-15-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-16-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-17-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-18-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-19-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-20-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-21-remap135.mp4"},
 {"path":"remotion/at2026lckv2/renders/at2026lck-v2-clip-22-remap135.mp4"}],
 "outputPath":"produccion/AT2026lck_v2_secuencia_nodo.mp4",
 "width":1080,"height":1920,"fps":30,"transition":"cut","audioPolicy":"mute"}
```

Y a continuación: `assemble` (tras la confirmación única del diálogo para ffmpeg/ffprobe) → verificar con `getAssembleStatus` + ffprobe que la salida dura 135,467 s y que el sidecar `.timing.json` registra los 22 clips; comparar actividad contra el montaje válido existente sin sobrescribirlo (la salida del nodo es `AT2026lck_v2_secuencia_nodo.mp4`, distinta de `AT2026lck_v2_secuencia.mp4` y de `AT2026lck_v2_final.mp4`). Las conexiones ya existen: `video (Sequence) -> in (Soundtrack)`, locución v2 y nodo de música v2 -> Soundtrack; y según §E2 los cues 001–005 ya están vinculados, así que **no repetir**: ni volver a adoptar los 22 MP4, ni reconfigurar el orden, ni regenerar música/efectos, ni remezclar. La mezcla existente (`…_final.mp4`) se preserva; solo se re-renderiza si el propietario lo pide tras escuchar.

## F. Verificación ejecutada en esta fase

- Fixture con política espejo de la real: discovery halla `/usr/bin/ffmpeg|ffprobe` visibles-pero-no-autorizados; la propuesta de confirmación única es exactamente esos dos ejecutables; tras aplicarlos, `assembleSequence` real en Native Workspace completa (2 clips de fixture → 2,0 s video-only, probado con ffprobe) — **6/6**, incluidos el fallo de loader reproducido y su corrección.
- Ejemplos de `ffmpegOps.md` validados contra ffmpeg 6.1 real en workspace temporal (copia, normalización, mux con `-map`, fotograma, recorte recodificado, loudnorm).
- Producción intacta: ningún render regenerado en esta fase; hashes/duraciones solo leídos.

Pendiente del propietario/agente interno en la app: la confirmación única del diálogo, aplicar el `setSequence` anterior, ensamblar y generar/adoptar la cama cue-002 para la mezcla Soundtrack.
