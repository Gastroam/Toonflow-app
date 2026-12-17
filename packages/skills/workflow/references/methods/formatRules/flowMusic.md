# Flow Music: ficha de prompt musical

Ficha para el modelo `flow-music` del proveedor Google Flow Local (nodo de audio). Sigue a `promptWriting.md` y a la dirección musical de `../musicalDirection.md`. El formato del prompt sigue siempre al modelo real elegido; esta ficha solo aplica cuando ese modelo es el seleccionado.

## Capacidad real del contrato

- Entrada: **solo texto** (un prompt). No acepta imágenes ni audios de referencia, ni voz/TTS, ni selección de modelo musical: no prometas referencias musicales, stems ni edición generativa avanzada, porque el contrato no los expone.
- Salida: una composición completa (mezcla final del proveedor), recortada o en bucle hasta la duración pedida. Lo que se escucha es lo que se adopta; la separación en pistas, si hace falta, es postproducción local posterior, no una capacidad del proveedor.
- Duración objetivo: la fija la regla de duración del modelo en el nodo (0,5–600 s); escríbela como parámetro del nodo, no solo como texto del prompt.
- Presupuesto: créditos de música propios (fijos por canción en la configuración vigente), separados de los créditos de vídeo. El saldo restante se lee en el chip de saldo del lienzo; el precio estimado por generación, el cap (`musicMaxCredits`), el consumo confirmado y el saldo disponible son cuatro conceptos distintos: no los mezcles en una sola cifra al pedir autorización.
- Si el consumo no se puede confirmar (manifest sin coste medido), la tarea queda en reconciliación: no la presentes como éxito ni la reenvíes; se recupera o se reconcilia, nunca se duplica un gasto incierto.

## Estructura del prompt

El prompt nombra, en este orden, hechos ejecutables para el modelo:

1. **Función narrativa**: qué debe hacer la música en la historia (tensión contenida, alivio tras el giro, tema del personaje X al entrar). Una función por cue.
2. **Instrumentación y paleta**: instrumentos y timbres concretos de la Musical Bible de la producción; si el cue deriva de un leitmotivo, pega su descripción constante literal (ver `promptWriting.md` §2), no la parafrasees.
3. **Carácter y dinámica aproximados**: tempo relativo, densidad y arco (crece, se retira, golpe único). Si el cue debe dejar hueco al diálogo, dilo: «deja espacio bajo la voz» se escribe en el prompt y además se duckea en mezcla.
4. **Voz o instrumental**: «instrumental, sin voz» cuando no haya canto; si hay canción, define letra solo cuando el guion la pida — el modelo no es un TTS y no sustituye al doblaje.
5. **Duración y cierre**: duración objetivo coherente con el cue y cómo entra y sale (fundido, corte seco, cola que se retira), si el montaje lo necesita.

Ejemplo de cue con leitmotivo constante:

```text
Tema principal: cuerdas tensas y piano mínimo, pulso lento, sin voz.
Función: presencia del protagonista; debe caber bajo el diálogo sin competir.
Arco: entra con dos notas, crece hasta el giro y se retira a las cuerdas solas.
Duración objetivo: 30 segundos; salida con fundido largo.
```

## Lo que no se escribe

- No pidas stems, pistas separadas, «solo la melodía», edición de una toma concreta ni referencias a audios: el contrato no los acepta y el nodo los rechaza o los ignora según el caso.
- No atribuyas al proveedor una selección de modelo, una duración distinta de la configurada en el nodo, ni un saldo: el saldo se lee del chip, no se inventa en el prompt.
- No uses esta ficha para TTS: narración y diálogo van por los modelos de voz de su propia ficha (`geminiTts.md`, `xiaomiMimoTts.md`, y la ruta ElevenLabs de `voiceAndDialogueProduction.md`).
