# GF-MUS-4 — Cinematic Soundtrack & Audio Production Integration

> Rama `feature/gf-mus-4-cinematic-soundtrack` desde `3081186c` (master aceptado con GF-MUS-2/3). Sin publicar, sin empaquetar, sin sustituir instalaciones, sin tocar gflow (GF-MUS-3 `20863649…` intacto) ni la reconciliación de créditos. Sin generaciones nuevas con gasto en esta fase.

## A. Contrato de capacidad (sin atribuciones falsas)

Tres planos separados en código y en skills: **dirección creativa del estudio** (Bible, temas, leitmotivs, cues — documentos del proyecto), **capacidad real de Flow Music** (solo prompt de texto + duración, presupuesto musical propio, sin referencias, stems, edición generativa avanzada ni selección de modelo — ficha `formatRules/flowMusic.md`) y **procesamiento local** (recorte, fundidos, ducking, mezcla, loudnorm, exportación con FFmpeg). Ninguna capacidad no implementada se declara funcional.

## B. Musical Bible

Documento de trabajo del proyecto (`music/musicalBible.md` por convención), enlazado al registro existente (preferencias en el `AGENTS.md` del proyecto, sin secciones nuevas allí ni duplicación del canon; memoria global intacta). Registra identidad/objetivos, instrumentación y paleta, motivos y temas por personaje/lugar/situación con relaciones, tempo/dinámica aproximados, voz o instrumental, y composiciones adoptadas con ruta real, versión y referencias. Propuestas y decisiones aprobadas en zonas separadas; sin límite de cues impuesto.

## C. Music Cue Sheet

`music/musicCueSheet.json` validado por `validateMusicCueSheet` (`apps/server/src/utils/media/soundtrack.ts`): id estable, escena/secuencia, tiempos previstos y verificados separados, función narrativa, tema, fuente (`score|diegetic|ambience|sfx|dialogue|narration|silence`), composición nueva o reutilizada, prompt cuando aplica, puntos de entrada/salida del activo, volumen y fundidos, capa (solapes permitidos), aprobación y generación por separado. El silencio intencionado no referencia activo (validado); reutilización marcada; editar tiempos/volumen actualiza la hoja y re-renderiza la mezcla sin regenerar música.

## D. Canvas / generación (sin reabrir GF-MUS-3)

El flujo productivo existente queda descrito y alineado en skills: descubrir capacidad efectiva (incluidos `authUnknown` e `incompatible`), seleccionar `googleFlow/flow-music`, fijar `seconds` y `musicMaxCredits` por el nodo, persistir el prompt en el cue, generar solo con autorización del propietario, recuperar sin reenviar inciertos, reproducir/importar, adoptar y reutilizar. Precio estimado, cap, consumo confirmado y saldo son conceptos independientes en la presentación. Para lotes: contabilización envío a envío; la confirmación por delta ahora exige delta **exacto** al precio esperado de una generación, así un cargo simultáneo ajeno no se atribuye a este cue (queda en reconciliación manual). Sin cambios de proveedor automáticos; sin restricciones permanentes de capacidad nuevas.

## E. Activos sonoros

La biblioteca existente (workspace) sigue siendo el almacenamiento; la Cue Sheet/Bible son el registro (identidad, versión, prompt, proveedor/modelo, duraciones solicitada/efectiva, ruta, procedencia, estado candidato/adoptado/descartado). Sin base de datos musical nueva. Recortes y mezclas son derivados con ruta propia; los originales adoptados se abren en solo lectura (verificado por hash en la cualificación).

## F. Postproducción local (implementada y cualificada)

`renderSoundtrackMix` (mismo módulo): por pista, trim entrada/salida, volumen, fundidos y colocación temporal; buses diálogo/narración, música, ambiente, efectos; ducking por sidechain bajo el bus de diálogo; audio nativo del vídeo preservado salvo desactivación explícita; loudnorm solo con objetivo explícito de formato (sin universal impuesto); salida derivada nueva (audio o MP4 con vídeo en copia vía remux tras la mezcla). Rutas confinadas al workspace y bloqueadas durante el render.

## G/H. Workflows, skills y UX

- Nuevos: `methods/musicalDirection.md` (Bible, Cue Sheet, generación autorizada, mezcla/exportación, recorrido S0–S7) y `formatRules/flowMusic.md`.
- Actualizados: `workflow/SKILL.md` (S1–S6 musicales y estados `authUnknown`/`incompatible`), `preferences.md` (modelo de música y preparación separada del TTS; estados), `sound.md` §6, `promptWriting.md` §8, `segmentationAndAssembly.md` §11 (continuidad musical), `canvasAndDelivery.md` §5 (registro musical), `canvas/SKILL.md` y `canvas/references/videoProduction.md` (semántica `authUnknown`: ni bloqueo ni autorización de gasto; no imponer generación cuando solo se pide planificación).
- UX existente reutilizada: nodo de audio del canvas para generar/escuchar, chip de saldo con créditos de música restantes (GF-MUS-3). **Limitación declarada**: no se construyó un editor visual de Cue Sheet en el canvas; la hoja se crea/edita como documento del proyecto (agente/archivos) y la mezcla se ejecuta con la función anterior. Es la capacidad diferida consciente de esta fase, no una funcionalidad declarada.

## I. Cualificación integral (sin gasto nuevo)

Proyecto temporal en `/tmp` con guion mínimo implícito en cues, Musical Bible, Cue Sheet (4 cues: tema principal, diálogo, silencio intencionado y reutilización del mismo activo en otra escena), vídeo de prueba con audio nativo, diálogo y ambiente sintéticos, y la composición real adoptada del piloto GF-MUS-2. Resultados verificados con ffprobe:

- Cue Sheet válida y reutilización `cue-001`/`cue-004` sobre el mismo activo; regla de silencio sin activo rechaza correctamente.
- Mezcla v1 ejecutada de verdad: MP4 con `video:h264` en copia + `audio:aac`, duración 12,10 s, música con ducking bajo diálogo, nativo preservado, loudnorm medido tras el render: **−16,46 LUFS integrados** (objetivo explícito −16).
- Edición de cue (volumen/función) y re-render v2 sin regenerar; originales intactos (SHA-256 idéntico antes/después); reapertura de Bible/Cue Sheet desde disco verificada.
- Regresión contable: la cualificación del delta exacto (5 escenarios) sigue en verde tras el endurecimiento.
- `typecheck` raíz ✔, `build` raíz ✔, `git diff --check` ✔. CTX-2, imagen/vídeo de Google Flow y TTS sin cambios (diff limitado a contabilidad musical, `soundtrack.ts` nuevo y skills/documentos).

## Estado

- SHA de implementación: `dbef7382` sobre `3081186c` (rama `feature/gf-mus-4-cinematic-soundtrack`).
- Detenido en Gate MUS-4 — Integrated Cinematic Audio Acceptance, preparado para aceptación mediante uso productivo en el canvas real (generación musical nueva solo con la autorización de consumo que corresponde; la cualificación no gastó créditos).
