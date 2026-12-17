---
name: audio-mixing-mastering
description: "Edición, mezcla y masterización de audio independiente del motor visual: inspección de archivos, gain staging, limpieza de diálogo, EQ/compresión/ducking, fundidos y crossfades, continuidad ambiental, medición de loudness (LUFS) y true peak por destino, exportación y verificación del archivo final. Úsala para materializar mezclas locales sobre el nodo Soundtrack existente; no genera audio ni autoriza gasto."
license: "Conocimiento propio de ToonFlow a partir de conceptos públicos de mezcla/máster (ITU-R BS.1770, EBU R 128 y práctica profesional citada en el cuerpo). Sin texto de terceros reproducido."
---

# Audio Mixing & Mastering — materialización y verificación

Convierte el diseño sonoro (`sound-designer`) y la Cue Sheet en una mezcla real, medida y entregable, usando las capacidades existentes: el nodo Soundtrack / Cue Sheet visible en el canvas (Canvas-First: la mezcla se materializa y se renderiza desde ese nodo) y `renderSoundtrackMix` (FFmpeg local), FFmpeg/FFprobe del host y los activos del workspace. No construye otro motor de audio ni llama a proveedores.

## 1. Contrato de audio (antes de tocar niveles)

Se declara por proyecto: destino (social, broadcast, podcast, review interna…), jerarquía (voz primero / música primero / impacto primero, o cambiante por escena), entregables (mezcla completa, stems si existen, versión sin música…), especificación de loudness si hay una oficial, **supuesto de monitorización** (auriculares/altavoces/móvil/no disponible) y riesgos de fuente (voz IA con artefactos, música pre-limitada, clips inconsistentes).

Si no hay especificación oficial, se elige un objetivo de partida conservador y se **etiqueta como heurística**, nunca como norma de plataforma. Para vídeo social hablado, el punto de partida habitual es **−14 LUFS integrado con true peak ≤ −1 dBTP** (ver §6), sujeto a las necesidades creativas y de distribución; no se impone universalmente.

## 2. Inspección y preparación de sesión

1. **Inspecciona cada archivo** con FFprobe: duración real, canales, sample rate, códec y layout. Un estéreo tratado como mono (o al revés) se detecta aquí, no en la mezcla; en fuentes estéreo reales se comprueban ambos canales por separado (señal distinta L/R no debe colapsar a doble mono ni perder un lado) y la coherencia de fase antes de sumar capas.
2. **Originales intocables**: se trabaja sobre copias/derivados; nunca se sobrescribe la voz, la música o el SFX adoptado.
3. **Agrupa por rol**: diálogo/narración, música (score + diegética), ambiente, SFX/foley, silencios. Nombra buses por su capa de Cue Sheet.
4. **Sincronía**: comprueba el alineamiento al inicio, mitad y fin; marca regiones problemáticas (clipping, plosivas, sibilancia, ruido de sala, artefactos de voz IA, huecos de silencio digital).
5. **Duración del cue ≠ duración del activo**: la Cue Sheet declara ventana prevista y recorte dentro del activo (`assetIn/Out`); si el activo es más corto que la ventana, faltará cola (ventana ≠ activo); si es más largo sin recorte, el sonido sangra más allá del cue. Se verifica cue a cue antes de renderizar.

## 3. Gain staging y equilibrio (de dentro hacia fuera)

1. **Voz primero**: nivel por frase/clip hasta que la voz sentada es estable; de ahí salen los relativos.
2. **Música**: bajo la voz con ducking cuando habla (objetivo habitual 18–25 dB bajo la voz **[creador]**; en accesibilidad, fondos ≥20 dB bajo la voz de primer plano como referencia **[oficial: WCAG]**); sin voz, la jerarquía puede invertirse por decisión escrita.
3. **Efectos**: 12–24 dB bajo la voz **[creador]**; nunca sobre la palabra clave; un efecto por evento visible.
4. **Ambiente**: cama continua muy baja (~30 dB bajo la voz) para tapar huecos sin crear ruido acumulado; sin ambiente donde el silencio es la dirección.
5. **Ganancia desde niveles medidos**: `ganancia = 10^((voz_LUFS − bajo_voz − elemento_LUFS)/20)`, tope 1. Bajo la voz habitual: ~15 dB SFX, ~20 dB música, ~30 dB ambiente **[casa]**.
6. Un problema de equilibrio **no se resuelve solo con limitador**: si la voz desaparece, se baja/recorta la música; si el master no llega a objetivo con la mezcla ya correcta, se usa bus gain/limiting con medida.

## 4. Limpieza y tratamiento (procesa el problema nombrado, no por rutina)

- **Diálogo/voz**: elegir la mejor fuente → reducción de ruido suave (excesiva = voz bajo el agua) → high-pass ~80 Hz de partida → EQ pequeña y barrida (barro en medios-bajos solo si está) → compresión por etapas (nivelación suave + control de picos) → de-essing antes del limitador final. Respiraciones fuera solo si distraen; artefactos de voz IA se reparan en local (recorte, redraw de fundidos, re-toma de frase) antes que con reducción global.
- **Música**: editar a la estructura antes de masterizar; evitar fundidos de salida arbitrarios si hay final musical; camas sin melodía bajo palabra densa; graves anchos controlados y centrados para que sobrevivan a mono/móvil.
- **SFX/ambiente**: menos y mejores; igualar perspectiva (un tick de UI no suena a explosión teatral); variar ataques repetidos de SFX generados; loops con crossfade para que no se note la costura.
- **EQ**: quitar rumble/barro/resonancia/enmascaramiento con movimientos pequeños y bypass de comparación; si un track necesita EQ extrema, se repara o sustituye la fuente.
- **Compresión**: estabilizar, controlar picos o pegar; ataque/release según material; evitar bombeo salvo intención. Expansión/gating solo si no corta palabras ni colas.
- **Reverb**: situar en un espacio creíble; en voz explicativa, corta y sutil; automatizar retornos al cambiar de escena.

## 5. Fundidos, crossfades y continuidad

- Fundidos de entrada/salida por cue (la Cue Sheet los declara); crossfades entre ambientes del mismo lugar; la música se edita en frases/compases **solo** con rejilla verificada (ver `sound-designer` §4).
- Continuidad ambiental entre cortes: la cama del lugar persiste o entra antes del corte (J) / continúa sobre la imagen nueva (L) según `editorialDirection.md`.
## 6. Loudness, true peak y masterización por destino

Medir con algoritmo tipo ITU-R BS.1770 (FFmpeg `loudnorm` en modo análisis imprime Integrated LUFS, True Peak, LRA y threshold). Objetivos orientativos por destino — se usa la especificación oficial del destino si existe; si no, heurística declarada:

| Destino | LUFS integrado | True peak | Tipo de fuente |
|---|---:|---:|---|
| Broadcast EBU R 128 | −23 ±1 | ≤ −1 dBTP | [oficial] |
| TV ATSC A/85 sin metadata | −24 LKFS | ≤ −2 dBTP | [oficial] |
| Podcast (Apple) | ≈ −16 LKFS ±1 | ≤ −1 dBTP | [oficial] |
| Social/web hablado (sin spec oficial) | −16…−14 (partida −14) | ≤ −1…−2 dBTP | [heurística de proyecto] |
| Música en streaming | ≈ −14 | < −1 dBTP (−2 si más alto) | [oficial: Spotify] |

Reglas: medir **el archivo codificado final** tras exportar (el códec puede crear overs); si tras limitar falta loudness, se corrige la dinámica de la mezcla antes que empujar ganancia; no perseguir sonoridad de corto plazo aplastando el master — la plataforma normalizará y quedará solo la distorsión.

## 7. Realidad de nuestro runtime (capacidades verificadas, CREATIVE-1a)

Lo que hace `renderSoundtrackMix` + grafo compartido — ni más ni menos:

- **Estéreo preservado**: las fuentes estéreo conservan ambos canales (sin el antiguo `pan=c0|c1=c0`); el audio nativo conserva su configuración cuando se conserva. Las fuentes mono se panean al bus estéreo con ley de igual potencia (centro por defecto; potencia total conservada, sin incrementos involuntarios de ganancia). Las multicanal (>2) se reducen a estéreo con el downmix estándar explícito de FFmpeg (`aformat=channel_layouts=stereo`), nunca descartando canales a mano; cualquier otra limitación de formato se declara al entregar.
- **Paneo por cue** (`pan` −1..1 en Cue Sheet, nodo, herramientas del agente y renderer): mono = paneo; estéreo = balance (centro intacto; extremos silencian el lado opuesto). Omitido conserva la presentación original.
- **Ducking sin voz**: sin diálogo/narración, las pistas `duckUnderDialogue` se reproducen normalmente (nunca se omiten); durante las pausas de voz la música vuelve a su nivel porque el sidechain solo actúa con señal de voz. Cuando la voz es **más corta** que la música, solo se extiende la señal de *control* del sidechain (silencio) hasta el fin de cada pista ducked: la música suena completa antes/durante/después de la voz y recupera su ganancia al cesar esta; la narración y el máster **no** se alargan artificialmente.
- **Ventanas temporales forzadas**: cada cue se recorta a su ventana (`plannedStart→plannedEnd` acotada por `assetIn/Out`); un activo largo nunca sangra fuera de su cue y uno corto nunca se extiende artificialmente (repetir/estirar exige decisión explícita, p. ej. cues repetidos o un derivado).
- **Silencio intencionado** (`silenceMode`): compuertas suaves (~50 ms) sobre las capas nombradas — `music`, `ambience`, `effects`, `nonVoice`, `all` — sin apagar el resto de la mezcla. **Excepción obligada**: con audio nativo conservado, `nonVoice` (y `all`) compuertan la pista nativa **entera** — una voz/diálogo horneado dentro del vídeo no es separable de su música/efectos, así que en ese caso `nonVoice` **no conserva la voz**; conservar solo la voz separada exige no depender del nativo (sustituirlo o no usar el nativo como fuente de voz).
- **Audio nativo**: control explícito en nodo y herramientas (`Conservar/Sustituir`); se detecta por sondeo si el vídeo trae pista de audio y nunca se procesa una inexistente; sustituir elimina el nativo de la mezcla (sin duplicar voz/música/efectos ya horneados). El audio nativo solo se compuerta con silencios `all`/`nonVoice` (no es separable por capas).
- **Implementado además**: trim, volumen en dB, fundidos, desplazamiento, buses diálogo/narración, ducking sidechain (ratio 4, ataque 200 ms, release 800 ms), mezcla por suma sin normalizar por pista, loudnorm de una pasada opcional (I/TP elegibles, LRA fijo 11) contra el objetivo del destino declarado — nunca un −14 LUFS universal impuesto.
- **Sin bucle en el grafo**: repetir un activo exige cues repetidos o un derivado ya extendido; no se promete loop si el derivado no existe.
- **Verificación post-render** (§8): **no es automática**. El renderer no mide el resultado ni lo declara cumplido; medir el archivo codificado (duración, canales, sample rate, LUFS integrado, true peak) es una **operación posterior obligatoria del agente/operador** tras cada render, con discrepancia visible si no cumple el objetivo. Dos pasadas de loudnorm son posibles como corrección local cuando el resultado de una pasada no cumple (medir → ajustar → re-renderizar), nunca como automatismo universal ni como garantía previa al render.

**Preservación estéreo**: en mono-a-estéreo se duplica con criterio y se declara; en estéreo real se conserva la imagen (bajo centrado para entregas sociales por colapso en móvil).

## 8. Exportación y verificación del archivo final

1. Exportar a coordenadas derivadas nuevas (`exports/…` o el output del nodo); los originales adoptados no se sobrescriben.
2. **Verificar**: duración esperada (±frames de fundidos y de las ventanas forzadas), canales y sample rate declarados, códec, LUFS integrado y true peak **medidos sobre el fichero codificado**, ausencia de silencios digitales no intencionados y de clipping. **Estéreo real, no solo «dos canales»**: se mide/compara cada canal por separado — una imagen estéreo deliberada conserva diferencia L/R; una mezcla centrada deliberada es válida, pero la pérdida involuntaria de información estéreo (doble mono por defecto) es un defecto a declarar. Se comprueba compatibilidad mono razonable (suma de ambos canales sin cancelaciones graves: el bajo y la voz no deben desaparecer al colapsar) y headroom (ningún pico por encima del true peak objetivo tras codificar).
3. Comprobar sincronía en inicio/medio/fin y que ninguna voz/música/efecto aparece duplicado respecto al audio nativo del vídeo.
4. Registrar en la entrega: destino, objetivo LUFS/TP usado, medición resultante, supuesto de monitorización y — con honestidad — si hubo escucha real o solo medición. **Las métricas no prueban inteligibilidad ni gusto**: la aceptación auditiva final es del propietario; el agente declara qué midió y qué no pudo escuchar.

## 9. Límites de esta skill

No genera audio, no llama a proveedores, no amplía scopes y no construye otro motor de mezcla. Si una operación necesaria no existe en el runtime (§7), se entrega la Cue Sheet + el plan de mezcla con la limitación declarada y la justificación del cambio propuesto — nunca una instrucción sin ejecutar presentada como mezcla terminada.
