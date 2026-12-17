# Dirección musical: Musical Bible, Music Cue Sheet y mezcla

Procedimiento completo de producción musical del estudio. Complementa `sound.md` §6 (qué suena en cuadro) y la ficha del modelo en `formatRules/flowMusic.md` (cómo se pide una composición). No impone generación: si el usuario solo pide planificación, la Bible y la Cue Sheet se escriben sin generar nada.

> Ampliación de sonido (CREATIVE-1): el **diseño sonoro completo** (spotting, familias, perspectiva, silencios, sonificación) vive en la skill `sound-designer`; la **ejecución de mezcla** con sus límites verificados del grafo (estéreo no preservado, cue `silence` sin efecto acústico, sin bucle, audio nativo forzado a conservado en el nodo, sin verificación post-render incorporada) vive en `audio-mixing-mastering` §7. Donde este método describía bucles o descarte de audio nativo como si fueran del grafo, esta nota los corrige: no existen hoy como operaciones del nodo.

## 1. Musical Bible (identidad musical de la producción)

Documento de trabajo del proyecto, en el directorio del proyecto junto a los demás documentos de producción (no en el `AGENTS.md`, que solo guarda preferencias; no duplica el canon: enlaza a los activos reales). Ruta habitual: `music/musicalBible.md`. Registra:

- Identidad y objetivos musicales de la producción (qué debe sentir el espectador y cuándo).
- Instrumentación y paleta sonora; tempo y dinámica aproximados por bloque.
- Motivos recurrentes y temas por personaje, lugar y situación narrativa, con sus relaciones (qué tema deriva de cuál, qué tema sustituye a otro al final).
- Preferencias de voz o instrumental por cue.
- Composiciones adoptadas: ruta del activo real en el workspace, versión, prompt original, proveedor/modelo, duración solicitada y efectiva, procedencia disponible y estado creativo (candidato / adoptado / descartado).
- Separadas en dos zonas: **propuestas creativas** (borradores, variantes por probar) y **decisiones aprobadas** (lo adoptado manda; una propuesta no se presenta como aprobada).

La Bible crece con la producción: sin límite de temas o cues. Cambiar una decisión aprobada es una línea nueva en decisiones, no una reescritura silenciosa de la anterior.

## 2. Music Cue Sheet (plan de cues)

Registro estructurado en el proyecto (`music/musicCueSheet.json`, esquema validado por el servidor): una fila por cue. Cada cue representa, como mínimo:

| Campo | Significado |
|---|---|
| `id` | Identificador estable; no cambia aunque cambie la escena |
| `scene` / `sequence` | Escena o secuencia del storyboard/montaje |
| `plannedStartSeconds` / `plannedEndSeconds` | Posición prevista según guion y storyboard |
| `verifiedStartSeconds` / `verifiedEndSeconds` | Posición medida sobre el archivo real, cuando existe; nunca pisar lo previsto con lo verificado sin anotarlo |
| `function` | Función narrativa del cue, en palabras |
| `themeId` | Tema de la Bible al que pertenece, si lo hay |
| `source` | `score` (banda sonora), `diegetic` (música en cuadro), `ambience`, `sfx`, `dialogue`, `narration`, `silence` (silencio intencionado, sin activo) |
| `composition` | Activo nuevo o reutilizado: `assetId`, ruta real, `version`, `reused` |
| `prompt` | Prompt exacto cuando el cue se genera; pegado literal, no resumido |
| `assetInSeconds` / `assetOutSeconds` | Puntos de entrada y salida dentro del activo |
| `volumeDb`, `fadeInSeconds`, `fadeOutSeconds` | Volumen y fundidos del montaje |
| `layer` | Capa de mezcla; varias capas pueden solaparse en el tiempo |
| `approvalStatus` / `generationStatus` | Decisión creativa y estado de generación, registrados por separado |

Reglas de uso:

- **Reutilizar antes que regenerar**: una composición adoptada puede aparecer en varios cues y escenas (marca `reused`); generar otra versión solo cuando la necesidad creativa esté escrita en la Bible.
- **Silencio intencionado**: un cue `silence` no referencia activo; su función se escribe igual que cualquier otro cue.
- **Continuidad entre escenas**: si un tema cruza un corte, los dos cues lo dicen (mismo `themeId`, entradas/salidas solapadas declaradas), no se improvisa en mezcla.
- **Editar el montaje no regenera música**: mover tiempos, volumen o fundidos actualiza la Cue Sheet y re-renderiza la mezcla; no dispara ninguna generación.
- **Derivados sin destruir originales**: recortes, bucles y mezclas son archivos derivados nuevos; la composición aprobada conserva su ruta, versión y hash.

## 3. Generar (solo con autorización)

Para generar un cue nuevo: el modelo `flow-music` debe estar en el catálogo con su estado real (ver «Qué significa cada estado del catálogo» en `SKILL.md`). En música, `authUnknown` significa elegibilidad local confirmada sin sondeo del servicio: **no** es un bloqueo definitivo ni una autorización de gasto. Se presenta el plan completo (proveedor, modelo, prompt íntegro, duración `seconds`, cap `musicMaxCredits`, coste estimado y saldo restante si se conoce) y se espera la confirmación explícita del usuario, como cualquier generación con consumo.

- Un lote autorizado se genera envío a envío, recuperando cada resultado antes de contabilizarlo; un envío incierto se recupera o consulta, nunca se reenvía.
- Para operaciones por lotes se preserva el aislamiento contable: las generaciones musicales de un lote se contabilizan de una en una. Si dos cargos pudieran solaparse en el tiempo, el delta de saldo no es atribuible a un solo cue y ese gasto queda en reconciliación manual — no se reparte a ojo.
- Al adoptar: registra en la Bible y en el cue el activo real (ruta, versión, duración efectiva, prompt) con estado `adopted`; los candidatos no adoptados quedan `candidate` o `discarded`, nunca se borran del registro.

## 4. Mezcla y exportación (postproducción local)

La mezcla es procesamiento local con FFmpeg sobre archivos reales (herramienta `executeFfmpeg` del agente o la función de mezcla del servidor), nunca una instrucción sin ejecutar:

1. Por cue: recorta entrada/salida del activo, aplica volumen y fundidos, colócalo en su tiempo (`adelay`). **Bucle**: el grafo no implementa loop — un bucle declarado exige un activo derivado ya extendido o cues repetidos con su período; si no existe ese derivado, no se promete bucle en la mezcla.
2. Monta buses por capa: diálogo/narración, música (score + diegética), ambiente, efectos/foley. La música con ducking declarado se comprime bajo el bus de diálogo (sidechain) en vez de bajarla a mano donde haya voz.
3. Audio nativo del vídeo: el renderer lo conserva por defecto y **el nodo Soundtrack lo fija siempre en conservado** (sin interruptor por cue ni por render en la interfaz). Consecuencia práctica: si el vídeo ya trae voz/música horneadas y además van como cues, **se duplican** — no se añadan cues de lo ya horneado. Descartar el nativo requiere hoy renderizar por la vía de especificación con `preserveNativeAudio: false` fuera del nodo o un cambio de runtime futuro (limitación identificada en `audio-mixing-mastering` §7); decir «este plano va sin nativo» solo en la Cue Sheet **no** lo ejecuta.
4. Normaliza con loudnorm solo al objetivo del formato de entrega de esa pieza (p. ej. −14/−16 LUFS publicación, −23 LUFS EBU R128 para emisión): el objetivo se anota en la Cue Sheet o en el registro de entrega, no se impone uno universal. True-peak según el mismo destino.
5. Exporta el resultado como derivado nuevo (`exports/…`), verifica con ffprobe que existen las pistas esperadas y la duración, y mide la loudness integrada y el true peak **sobre el fichero codificado** antes de declarar la mezcla terminada. El renderer no incorpora esa medición: es paso del agente/operador (procedimiento en `audio-mixing-mastering` §8), y se declara si hubo escucha real o solo medición.

Si falta una herramienta de mezcla en el entorno, entrega la Cue Sheet y dilo: un plan de mezcla no es una mezcla.

## 5. Nodo Soundtrack / Cue Sheet en el canvas

La materialización visual es el nodo nativo **Soundtrack / Cue Sheet** (`remote-soundtrackNode`): referencia el mismo documento canónico `music/musicCueSheet.json` (sin segunda copia), mantiene su revisión con detección de conflictos, y muestra la timeline multipista sincronizada con la hoja. Entradas: audio y vídeo conectados desde nodos de audio/vídeo/generación o la biblioteca (desconectar una arista no borra el cue ni su activo adoptado). Salidas: mezcla de audio, vídeo con mezcla si hay vídeo base, y el documento Cue Sheet. Herramientas del agente del nodo: `getCueSheet`, `createCueSheet`, `addCue`, `updateCue`, `deleteCue`, `linkCueAsset`, `validateCueSheet`, `saveCueSheet`, `reloadCueSheet`, `renderMix`, `cancelRender`, `getRenderStatus` — misma validación y persistencia que la edición visual, sin editar el JSON interno del canvas y sin autorización implícita de generación. El render usa la revisión guardada en ese momento; si la hoja cambia después, la salida anterior queda identificada con su revisión de origen. Borrar el nodo no borra el documento ni los activos. Para renders programáticos largos fuera del nodo (p. ej. un script de mezcla a medida), usa la ejecución nativa (`nativeEnvironment` → `nativeJobStart`/`nativeJobStatus`) en modo Native Workspace cuando esté autorizada, declara los outputs esperados y conéctalos al nodo Soundtrack con las herramientas de nodos; la vía sandbox no sustituye un render real con herramientas del sistema.

## 6. Fases

La dirección musical atraviesa S0–S7 sin fase propia: esbozo de identidad en S1, inventario de temas y activos en S2, generación/adoptación de cues en S3–S5 según el plan autorizado, ejecución de la Cue Sheet y mezcla en S6, y verificación de entrega (pistas, duración, loudness del destino) en S7. Los tiempos previstos viven en la Cue Sheet; los verificados sobre el archivo final se anotan aparte al cerrar S6/S7.

## Ampliación profesional REM-2b — leitmotivs, sonido diegético y silencio

**Leitmotiv con disciplina**: un motivo recurrente se define por descripción literal (instrumento, ritmo, contorno) y se repite **idéntico** salvo variación declarada (orquestación, tempo) que marque desarrollo del arco. Si cada aparición suena distinta sin intención, no hay leitmotiv: hay relleno. El motivo pertenece a la Musical Bible con su `themeId`; reutilizarlo es registrar un uso, no componer otro.

**Sonido diegético frente a añadido**: lo que suena en el mundo (máquinas, ambiente, pasos) se escribe como evento del plano; la música añadida en post se declara como tal. Mezclarlos sin declarar confunde la geografía sonora y arruina la inteligibilidad (ver sound.md).

**Diseño de transiciones sonoras**: el cambio de escena puede anunciarse por el sonido antes que por la imagen (el ambiente nuevo entra un instante antes del corte) o negarse (el ambiente anterior persiste sobre el plano nuevo creando ironía). Ambas son decisiones de Cue Sheet, no accidentes de mezcla.

**Silencio narrativo**: el silencio pleno es un recurso de primer orden (impacto, duelo, revelación). Se escribe en la Cue Sheet como entrada intencional con duración; un hueco de audio no planificado es un defecto, un silencio escrito es dirección.

**Dinámica y mezcla**: la música explicativa/dramática respira en rango estrecho para no pelear con la voz; los picos (golpe, revelación) se reservan a los momentos que los justifican. Loudness según destino (lo fija S0), verificado sobre el archivo final en S7.

## Referencias musicales del usuario (breve)

Las composiciones y cues que el usuario asignó en el canvas o en la Cue Sheet adoptada mandan sobre cualquier recomendación de este método: se reutilizan tal cual (registrar el uso, no regenerar) y solo se genera lo que la Cue Sheet autoriza. Política canónica: `assetDesign.md` §«Soberanía de referencias del usuario».
