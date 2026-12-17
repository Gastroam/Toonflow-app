# Dirección editorial y acabado (montaje, sonido, color, entrega)

> Capacidad editorial transversal, independiente del motor que generó las piezas (CREATIVE-1, ampliación E). Se aplica al montar y acabar cualquier producción —generativa, programática, importada o híbrida— sin imponer técnicas de un género a otro. Adaptación en términos propios de conceptos públicos de edición (ver atribuciones al final); los números llevan su tipo de fuente: **oficial** (documentación de plataforma/proveedor), **estudio**, **creador** (práctica publicada sin datos públicos) o **casa** (regla aprendida revisando cortes). Sin fuente, se decide por el contenido y se dice.

Complementa, no sustituye: la dirección narrativa (`scriptMaster`), la de cámara (`shotDirection.md`/`shot-director`), el plan de planos (storyboard) y las capacidades de audio (`voiceAndDialogueProduction.md`, `sound.md`, `musicalDirection.md`).

## 1. Montaje narrativo

**Todo corte tiene motivo** (al menos uno): quita tiempo muerto, cambia la información, o sigue una acción. Un corte que no hace ninguna de las tres es ruido. Nunca en mitad de una palabra; evitar el corte en mitad de un movimiento salvo cortar *sobre* esa acción.

- **Por acción**: se corta sobre el movimiento (la puerta que se abre oculta el corte).
- **Por información**: cambia el ángulo cuando entra algo nuevo que ver (la reacción, el objeto nombrado, la escala).
- **Emocional**: se sostiene máscaras de lo cómodo en el momento quieto previo al pico; el ritmo se acelera hacia el clímax y respira al descargar.
- **Ritmo variable, no uniforme**: rachas rápidas alternadas con planos sostenidos donde la idea clave aterriza. Como referencia de cine actual, la media de plano ronda 4–5 s **[estudio: Cutting et al., 2011]** — referencia, no objetivo: el diálogo sostiene más, la acción menos. En vertical el ritmo suele ser más rápido, pero la regla dura es la legibilidad: un plano dura al menos lo que tarda en leerse su texto y su detalle clave.
- **Eliminar redundancias**: tomas que repiten lo ya mostrado sin información nueva salen; la selección de la mejor toma se hace por intención (qué debía transmitir), no por espectacularidad.
- **Transiciones justificadas**: corte seco = continuidad; fundido = paso de tiempo/lugar/tema; fade a negro = fin de bloque. Transiciones llamativas en cada corte envejecen la pieza: se reservan a un estilo deliberado y declarado.
- **Match cuts**: solo cuando el parecido formal lleva significado (misma forma, mismo movimiento); decorativo, no.
- **J-cuts y L-cuts**: el audio adelanta a la imagen (J) o continúa sobre la siguiente imagen (L) para suavizar cambios de escena/hablante y mantener continuidad sonora; solapes de unos frames a ~1–2 s según se note o no. En tutoriales de pantalla son raros: la voz nombra lo que ya está en pantalla.
- **B-roll**: ilustra lo que se dice en ese instante; el decorativo que no explica distrae **[estudio: Mayer]**. Entra y sale en frases (nunca a mitad de palabra), dura lo necesario para leerse, y cubre saltos de continuidad.
- **Jump cuts**: aceptables en una sola cámara a cámara para quitar pausas (práctica estándar en plataformas **[oficial: YouTube]**), suavizables alternando punch-in o B-roll; no en multicámara ni entrevista donde hay ángulo real disponible.

## 2. Retención y comunicación (por género, sin imponer recetas sociales)

- **Promesa pagada pronto**: lo que el título/la apertura prometen se ve o se dice en los primeros segundos del formato; nada de logos ni saludos delante en formatos que castigan el arranque.
- **Hook adecuado al género**: en explicadores, la pregunta o el fenómeno sorprendente en la apertura; en documental, la escena que no se puede contar sin verla; en cortos verticales, el primer golpe en ~1–3 s **[creador]**. En piezas contemplativas o de autor, la «apertura memorable» puede ser quietud deliberada — se declara, no se rellena con trucos.
- **Revelación progresiva**: la información se dosifica (problema → mecanismo → consecuencia; pregunta → evidencia → respuesta) con bucles abiertos honestos: se promete solo lo que la pieza realmente paga.
- **Jerarquía informativa**: una idea por bloque; si una frase de locución no cambia lo que se ve o lo que se sabe, es redundancia (ver §1).
- **Cierres efectivos**: pago de la promesa + imagen final que se recuerda; el CTA solo cuando el encargo lo pide.

Las cifras de ritmo por tipo (talking-head 2–5 s **[creador]**, verticales 2–3 s **[creador]**, explicadores con interrupción visual a los 25–35 s **[creador]**) son referencias de partida por formato, no puertas: manda el contenido y el género. Nada de aplicar recetas de Shorts/TikTok a un documental o a una pieza científica.

## 3. Tipografía y recursos gráficos

- Un gráfico es nunca vacío: entra como mucho ~0,5 s antes de la palabra que lo nombra y tiene contenido en ~1 s; cada elemento aparece a ≤0,6 s de que la voz lo nombre **[casa]**.
- Texto legible: duración mínima `máx(1,5 s; palabras × 0,33 s + 0,5 s)`; subtítulos ≤42 caracteres por línea, ≤2 líneas, cada uno con tiempo de lectura real.
- Jerarquía y contraste sobre cualquier fondo (incluido vídeo claro): sombra/contorno o caja cuando el fondo no garantiza contraste; tamaño mínimo legible en el dispositivo de destino, no en el monitor de edición.
- Zonas seguras del formato (9:16 recorta arriba/abajo; UI de plataforma en vertical): nada esencial en los márgenes muertos del destino declarado.
- Recursos con función: subrayados/círculos/flechas/callouts solo sobre lo que se está nombrando; indicadores (contadores, progreso) solo si la estructura los necesita. Una máscara de atención (spotlight) que no se usa para enseñar algo se retira.
- Subtítulos: quemados o como pista según destino; nacen de la misma evidencia de timing que el resto (nunca dos transcripciones distintas conviviendo).

## 4. Diseño sonoro

La voz nunca pelea con nada. Valores de partida (medir, no adivinar):

| Elemento | Nivel objetivo | Fuente |
|---|---|---|
| Master (YouTube) | −14 LUFS integrado, true peak ≤ −1 dBTP | [creador, medido en la plataforma] |
| Master (podcast) | −16 LKFS ±1, ≤ −1 dBTP | [oficial: Apple Podcasts] |
| Voz durante la edición | ~−16 LUFS | [creador] |
| Música bajo la voz | 18–25 dB bajo la voz, con ducking de 6–12 dB al hablar | [creador] |
| Efectos bajo la voz | 12–24 dB bajo la voz; nunca sobre la palabra clave | [creador] |

- **Ducking**: la música baja cuando hay voz (ataque suave 10–50 ms, release 250–700 ms) por keyframes, sidechain o automatización del mezclador (Soundtrack Node); melodías con voz compiten con la locución: bajo palabra densa, cama sin melodía o silencio deliberado.
- **Ambientes**: cama de ambiente/room tone bajo los huecos para que ningún corte suene a silencio digital; se siente más que se oye (~30 dB bajo la voz).
- **Efectos**: uno por evento en pantalla, su transitorio 2–4 frames antes del evento visible; **no** un efecto por movimiento ni música en todas las piezas — el silencio también es diseño sonoro.
- **Ganancia desde niveles medidos**: `ganancia = 10^((voz_LUFS − bajo_voz − elemento_LUFS)/20)`, tope 1. Bajo la voz: ~15 dB efectos, ~20 dB música, ~30 dB ambiente **[casa]**.
- **Limpieza de diálogo** (cuando hay grabación real): mejor fuente primero, reducción de ruido suave, high-pass ~80 Hz de partida, EQ/compresión con criterio; quitar respiraciones solo cuando distraen (sin respiraciones la voz suena robótica).
- **Continuidad auditiva**: J/L cuts de §1, fundidos de música en frontera de bloque, ambiente continuo entre planos del mismo lugar.
- **Sonoridad integrada y true peak se miden en el master final** (LUFS/dBTP), nunca se estiman de oídas ni se heredan de clips sueltos medidos a otra escala.

## 5. Color y acabado

Orden de trabajo: exposición y balance de blancos primero, matching entre planos después, look al final.

- **Matching**: exposición, balance y niveles consistentes dentro de una escena; entre motores (importado + generativo + Remotion) se igualan esos tres parámetros antes que aplicar «estilo».
- **LUTs como punto de partida, no como filtro universal**: un look global nunca altera referencias aprobadas, gráficos informativos ni colores científicamente significativos (un heatmap, un código de color de elementos) sin declaración expresa.
- **Coherencia entre motores**: el acabado se aplica al ensamblado, no por clip con criterios distintos; si un plano generativo trae su paleta, se reconcilia con la paleta de producción declarada.
- Texturas (grano, viñeta) con moderación y propósito; el grano nunca tapa detalle informativo.

## 6. Entrega

- **Especificación de destino primero**: resolución/relación, fps, códec, sonoridad objetivo y zona segura, declarados antes de exportar (p. ej. vertical 1080×1920@30, AAC 48 kHz; master de audio según destino de la tabla §4).
- **Exportación local ≠ publicación externa**: entregar el fichero maestro local es un paso; publicar/portada/título/descripción/capítulos es otro, solo con encargo expreso y aprobación. Nada se publica por defecto.
- **Miniatura/título/descripción** solo cuando forman parte del encargo: portada = frame 0 o el fotograma memorable declarado, título que paga la misma promesa que la apertura.
- Verificar el fichero exportado (duración, códec, canales, niveles, sin frames negros/congelados no intencionados) antes de declararlo entregado — ver la revisión en tres dimensiones de `generationAndRevision.md`.

## 7. Licencias de recursos

Solo CC0, biblioteca de audio de la plataforma con licencia escrita que permita uso comercial, o material propio. Nada «NC», nada «encontrado en internet» sin licencia leída en la página del autor. CC BY exige crédito registrado en la descripción del entregable. Content ID no mira licencias: una reclamación sobre material licenciado se disputa con el enlace a la licencia; no se registran nunca músicas gratuitas a nombre propio. El inventario de recursos CC0 evaluados vive en `docs/CREATIVE-1_Asset_Library_Inventory.md`.

> **Espacio estéreo (CREATIVE-1a)**: la posición de una fuente en el encuadre se materializa con `pan` por cue (`sound-designer` §3b); un desplazamiento en pantalla que el sonido no acompaña —o un paneo sin movimiento que lo cause— es una incoherencia editorial a revisar en la dimensión creativa.

> **Canvas-First (CREATIVE-1b)**: el montaje se entrega materializado —orden de clips/tomas visible en Sequence Assembly, salidas conectadas a Soundtrack cuando hay mezcla— no solo como ficheros renderizados; antes de declarar completada una pieza se verifican nodos, conexiones y orden en el canvas (skill `canvas` §Entrega verificable).
