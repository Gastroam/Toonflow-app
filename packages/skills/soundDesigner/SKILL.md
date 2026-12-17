---
name: sound-designer
description: "Dirección sonora creativa independiente del motor visual: identidad y paleta acústica, sound spotting sobre guion/storyboard/animática, foley, ambientes, efectos físicos y diseñados, sonificación, perspectiva sonora, música diegética y extradiegética, leitmotivs, anticipación, tensión/liberación y silencios intencionados. Úsala para diseñar el universo sonoro de cualquier producción; la mezcla técnica y el mástering viven en audio-mixing-mastering y la ejecución en el nodo Soundtrack del canvas (Canvas-First: narración, música, efectos y mezcla localizables/editables en sus nodos, no solo como ficheros)."
license: "Conocimiento propio de ToonFlow a partir de conceptos públicos de diseño sonoro y foley (ver referencias en el cuerpo). Sin texto de terceros reproducido."
---

# Sound Designer — dirección sonora creativa

Define **qué debe oírse, cuándo, desde dónde y por qué** en cualquier producción, sea cual sea su ruta visual (TrumanMap, Google Flow, Remotion, Still-to-Film, importado o híbrida). La materialización —mezcla, niveles, mástering— es de `audio-mixing-mastering`; el registro canónico es la Music Cue Sheet del nodo Soundtrack (`music/musicCueSheet.json`), sin crear otra hoja paralela.

Regla madre: **cada sonido responde a una función** —narrativa, emocional, informativa, espacial o rítmica— y tiene un trabajo que la imagen sola no hace. No hay mínimo de efectos por plano: la densidad sigue al diseño, y el silencio intencionado es una decisión de dirección, no un defecto ni un hueco. La música nunca es relleno automático.

## 1. Identidad sonora y paleta

Antes de buscar sonidos se escribe un brief sonoro breve (en la Musical Bible o el documento de producción):

- **Concepto acústico**: qué mundo suena (materiales dominantes: madera/metal/cristal/aire/vacío), qué temperatura (íntimo/épico/clínico), qué lo hace reconocible con los ojos cerrados.
- **Arco sonoro de la pieza** alineado con el arco narrativo (`script-master`): dónde crece la densidad, dónde respira, dónde está el pico y qué queda al cerrar.
- **Paleta por familias**: ambientes base disponibles, materiales recurrentes, firma sonora de marca/personaje si existe (un gesto breve repetido con variación declarada = leitmotiv sonoro, no relleno).
- **Jerarquía por género** (directrices adaptables, no pipeline): divulgación → voz inteligible primero; ficción → geografía acústica y foley al frente en sus momentos; documental → sonido natural y testimonio al frente; publicidad → identidad y precisión; motion graphics → efectos selectivos con ritmo; videoclip → la música puede mandar y no hay obligación de voz ni de ducking.

## 2. Sound spotting (sobre el material, no sobre la nada)

Se hace sobre guion, storyboard, animática, composiciones o vídeo real, antes de generar o buscar nada. Una fila por evento sonoro o cama:

| Dato | Qué se anota |
|---|---|
| Tiempo | inicio/fin **previstos** (`planned*`) y, solo si se midió, **verificados** (`verified*`) — nunca inventar timestamps ni puntos de sincronización |
| Disparador | evento visual/narrativo exacto (contacto, entrada en cuadro, palabra) |
| Familia | foley (pies/manos/ropa/props), ambiente, efecto físico, efecto diseñado, sonificación, música (diégética/extradiegética), UI, silencio intencionado |
| Función | narrativa / emocional / informativa / espacial / rítmica — en palabras de la Cue Sheet |
| Perspectiva | cerca/medio/lejos, dentro/fuera de campo, ocluido, subjetivo; material que lo causa |
| Prioridad en mezcla | primer plano / apoyo / fondo / subliminal / mudo intencionado |
| Fuente prevista | grabado / biblioteca con licencia / sintetizado / generado / procesado (ver §5) |

La lista de spotting **no es una lista de la compra de todo lo visible**: se prioriza lo que aclara causalidad, materialidad, ritmo o emoción. Una narración sobre imágenes no necesita un efecto literal por cada fotograma; un documental necesita que el ambiente exista antes que el efecto vistoso.

## 3. Familias y criterios

- **Foley**: pasos (material del suelo + peso + ritmo), ropa (se siente más que se nota: si se dice «bonito sonido de tela», suele sobrar), props (contacto: material, tamaño, fuerza). En narración densa, pasos ancla (2–3) en vez de cada pisada. Fingir presencia sin imagen que lo cause es mentir con sonido.
- **Ambientes**: capas (base de lugar + detalles locales + tiempo/atmósfera), perspectiva (interior/exterior/vehículo) y evolución (estable/evolucionando/entrando/saliendo de un espacio). La cama continua evita el aire muerto; su ausencia deliberada es silencio dirigido. Ojo con loops obvios: variar o bajar detalles repetidos.
- **Efectos físicos**: causados por algo visible/químico-mecánico; se especifican material, distancia y sala.
- **Efectos diseñados**: capas con trabajo separado —transitorio (ataque), cuerpo (tono/textura), cola (reverb/decaimiento), sub (peso, con medida), detalle (grit/brillo)—; el tamaño no se finge solo con graves: contraste, silencio previo y cola ayudan más.
- **Impactos**: jerarquía escasa —el golpe mayor se reserva a los pocos momentos que lo justifican; doce impactos máximos en 30 s destruyen la jerarquía y fatigan.
- **Transiciones sonoras**: el whoosh sigue al movimiento que se ve (cámara, objeto, gráfico) y suele empezar unos frames antes del corte visual y resolverse después (anticipación). J/L cuts de `editorialDirection.md` son la forma musical de la misma idea.
- **Sonificación** (divulgación): mapear datos a sonido exige declarar el mapeo (pitch↔valor, ritmo↔frecuencia) y que sea monótono y legible; nunca dramatizar con sonido un dato que la imagen no sostiene. En el vacío espacial no hay sonido físico: todo efecto espacial es **convención ilustrativa declarada**, jamás presentado como grabación real.
- **Subjetivo**: punto de vista sonoro cambiante (mundo que se estrecha, respiración, silbato interno) solo cuando el personaje/edición lo motiva; es una lente que se enciende y se apaga, no un filtro global.
- **Silencios**: cada silencio pleno se escribe con función (evaluación, decisión, impacto retenido, revelación). El cue `silence` se materializa en mezcla mediante `silenceMode` (CREATIVE-1a): `music` (defecto: retira score/diegética y conserva la narración), `ambience`, `effects` (pausa de efectos), `nonVoice` (todo menos la voz *de los cues*) o `all` (silencio completo, incluida la voz — solo con intención explícita). **Excepción obligada**: con audio nativo conservado, `nonVoice` (y `all`) compuertan la pista nativa **entera** — una voz/diálogo horneado dentro del vídeo no es separable de su música/efectos, así que en ese caso `nonVoice` **no conserva la voz**; conservar solo la voz separada exige no depender del nativo (sustituirlo o no usar el nativo como fuente de voz). Nunca se convierte todo silencio en apagado global: se nombra qué capas callan y cuáles siguen.

## 3b. Geografía acústica y dirección espacial (CREATIVE-1a)

El espacio entre canales es información de dirección, no decoración. La Cue Sheet lleva `pan` por cue (−1 izquierda … +1 derecha; omitido = presentación original de la fuente): en fuentes **mono** es paneo con ley de igual potencia (centro por defecto, potencia total conservada); en fuentes **estéreo** es balance (el centro no toca la imagen; los extremos atenúan el lado opuesto).

- **Geografía acústica**: relaciona cada sonido con la posición de personajes, objetos, escenario y cámara. Una fuente que entra por la izquierda del encuadre suena a la izquierda; si la cámara se mueve, la geografía se mantiene coherente entre planos y solo cambia cuando cambia la cámara o la fuente.
- **Perspectiva sonora**: primer plano (fuente cercana, seca y presente), plano medio, fondo (ambiente y música ocupan el campo estéreo), fuera de campo (se oye sin verse: la posición lateral y la distancia lo delatan) y subjetivo (punto de vista del personaje; se enciende y se apaga con intención).
- **Cuándo panear**: para localizar una fuente, acompañar un movimiento (un vehículo que cruza el encuadre de izquierda a derecha), establecer la geografía de una escena, dirigir la atención o diferenciar elementos (divulgación: sonificación espacial de elementos de un sistema cuando mejora su comprensión; motion graphics: efectos de interfaz junto a su posición visual; documental: conservar la espacialidad real de las grabaciones ambientales con la narración centrada e inteligible).
- **Continuidad**: las posiciones acústicas se mantienen entre cortes; un cambio de paneo sin movimiento que lo cause es un error, no una variación.
- **Criterio**: nada de paneo exagerado sin justificación; la narración principal no se desplaza arbitrariamente (centrada salvo decisión escrita); la amplitud estéreo no es profundidad acústica (distancia/perspectiva se trabajan con nivel, espectro y sala, no solo abriendo canales); los efectos deliberadamente abstractos son lícitos cuando el género lo pide (p. ej. sonificación declarada en el vacío: convención ilustrativa, nunca evidencia de sonido físico donde no lo hay).

## 4. Dirección musical (con `musicalDirection.md`)

La Bible y la Cue Sheet existentes son el sistema: aquí solo se fijan criterios de diseño sonoro-musical.

- **Arco musical** de la producción (no por plano): temas principales/secundarios, motivos con `themeId`, instrumentación y tempo/dinámica por bloque, variaciones emocionales declaradas.
- **Protagonista frente a fondo**: la música que manda (videoclip, clímax) frente a la cama que sostiene; se decide por bloque y se declara.
- **Entradas/salidas motivadas** (anticipación, golpe de sección, retirada en el cierre) y **continuidad entre escenas**: una cama puede cruzar cortes sin romperse; ningún corte visual obliga a interrumpirla.
- **Edición por frases/compases solo con información verificable** (análisis de rejilla con confianza declarada); sin evidencia, cortes por fundido honesto.
- **Una canción nueva por plano está prohibida como norma**: se reutilizan composiciones adoptadas y recursos existentes; generar solo con la necesidad escrita en la Bible y autorización por cue.
- **Sin stems prometidos**: Flow Music entrega una mezcla estéreo; no se ofrecen stems ni controles de composición que el proveedor no proporciona.

## 5. Fuentes sonoras: orden de prioridad y procedencia

Por intención creativa, no por costumbre:

1. Recursos del propietario ya aprobados (referencias del canvas mandan — Charter §13).
2. Biblioteca local de assets (incl. el subset CC0 propuesto en `docs/CREATIVE-1_Asset_Library_Inventory.md` cuando se apruebe).
3. Grabaciones/recursos con licencia adecuada y leída en la página del autor.
4. Procesamiento local de sonidos existentes (recorte, pitch por resampleo, capas).
5. Generación por proveedores disponibles **y expresamente autorizados** por operación.

Cada activo lleva su procedencia registrada (fuente, licencia, autor si exige crédito, fecha de verificación, uso aprobado/temporal): grabado, sintetizado, generado y procesado se distinguen siempre; **nunca se inventan procedencia ni derechos**. Sin licencia legible = no entra. Para planes de generación de efectos, el prompt lleva hechos de producción (duración, sincronía, material, perspectiva, sala, rol de capa, lista explícita de «evitar» (música, diálogo, marca reconocible)) y se piden assets separados, no una mezcla gigante.

## 6. Correspondencia con la Cue Sheet existente

Los campos del spotting se materializan en `MusicCue` sin crear otro esquema: `scene/sequence`, `planned*`/`verified*` (estimado ≠ verificado), `source` (score/diegetic/ambience/sfx/dialogue/narration/silence), `function` (propósito, perspectiva y sincronía se escriben aquí en palabras hasta que existan campos propios), `layer` (bus/prioridad), `composition` (activo, ruta, versión, reutilizado), `prompt` literal si se generó, `volumeDb`/fundidos, `pan` (−1..1; omitido conserva la fuente), `duckUnderDialogue`, `silenceMode` solo en cues `silence`, `approvalStatus` (propuesto/aprobado/rechazado) y `generationStatus` separados. **Una lista escrita de efectos no es una producción sonora terminada**: el trabajo termina cuando los cues están colocados con el nodo Soundtrack y la mezcla existe y se verificó (ver `audio-mixing-mastering`).

Perspectiva y prioridad se escriben hoy en `function`/`layer`; como campos tipados propios quedan identificadas como extensión futura posible, no implementada: requieren cambio de runtime y propuesta al propietario. La biblioteca CC0 incorporada (`packages/assets/soundLibrary/`, catálogo con licencia y mediciones por fichero) es la fuente local preferida tras los recursos del propietario: se adopta copiando el fichero al workspace y referenciándolo en el cue.
