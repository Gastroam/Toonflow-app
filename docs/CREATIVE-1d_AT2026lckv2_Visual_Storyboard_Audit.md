# CREATIVE-1d — Auditoría del storyboard visual en AT2026lck v2 (G)

Inspección de solo lectura del workspace del creador (`~/Videos/vid-galaxias`), 2026-12-17. No se modificó el canvas, no se regeneró ninguna de las 22 composiciones, no hubo generaciones facturables. La composición cruda de v1 conserva su hash (`b3549443d3911226…`).

## Hallazgo principal

- **v1 (AT2026lck, 80 s) sí tuvo storyboard visual**: 12 nodos de imagen «Storyboard 01…12» en el canvas, con salida real en `assets/<id>/image<hash>.jpg` (explotó y no murió; Águila +7 mag; arde el robo; la compañera cede gas; capa sobre capa; corte: se calienta; solo la capa se enciende; supernova vs nova; olla a presión; 2017 a 2026; polvo galáctico; vuelve hacia 2035).
- **v2 (22 clips) se realizó directamente desde storyboard textual**: existe shot list completa dirigida por planos (`produccion/AT2026lck_v2_S2S4.md`, tabla S4 con encuadre/acción/movimiento sellado por clip) pero **ninguna viñeta visual previa de v2**. Las imágenes posteriores son fotogramas de revisión de composiciones ya implementadas: 18 stills en `remotion/at2026lckv2/renders/review/` (clips 02–10 y 14–22) y 9 stills de ejecución nativa en `renders/` (clips 01, 03, 11, 12, 13, 15, 22 con revisiones). Por la definición canónica (`workflow/references/methods/visualStoryboard.md` §1) esos stills son revisión posterior, no previsualización previa, y no se reetiquetan como storyboard.
- El piloto CREATIVE-REM-1 aportó plates visuales reutilizables (`sb01.jpg`, `sb03.jpg`, `sb07.jpg` en `produccion/piloto-creative-rem-1/piloto-proyecto-src/assets/`) para los beats de explosión/transferencia/ignición.
- Estado del canvas inspeccionado: 39–40 nodos (12 imagen v1, textos S0/S1/S2+S4 v2, audio locución/música, nodos Remotion v2 creados progresivamente por el agente interno con `clipId` aún vacío en la mayoría — materialización en curso, no tocada por esta auditoría), 0 aristas.

## Mapa por clip (22)

| Clip v2 | Beat (S2S4 / canvas) | Storyboard textual | Previsualización visual previa | Fotograma implementado existente | Placa v1/piloto reutilizable como referencia |
|---|---|---|---|---|---|
| 01 | Hook cuenta atrás 2017→2026 | Sí (S4 #01) | No | Sí (`renders/…clip-01…-f0.png`) | SB10 (2017 a 2026), SB01 |
| 02 | Explota y vuelve | Sí | No | Sí (review f90) | SB01 |
| 03 | Tapada por su barrio | Sí | No | Sí (review + registro) | SB11 (polvo galáctico) |
| 04 | Roba luz y enrojece | Sí | No | Sí (review f105) | SB03 (arde el robo) |
| 05 | +7 mag ×600 | Sí | No | Sí (review f120) | SB02 (Águila +7 mag) |
| 06 | Distancia incierta 4–14 kpc | Sí | No | Sí (review f90) | — (sin equivalente v1) |
| 07 | Nace la parcela (ceniza) | Sí | No | Sí (review f105) | SB04 parcial (compañera cede gas) |
| 08 | La gravedad tira | Sí | No | Sí (review f105) | — |
| 09 | Gira en disco | Sí | No | Sí (review f120) | SB05 parcial (capa sobre capa) |
| 10 | Capa sobre capa | Sí | No | Sí (review f105) | SB05 |
| 11 | Presión bajo la capa | Sí | No | Sí (nativo f120 ×2) | SB09 (olla a presión) |
| 12 | Un instante antes | Sí | No | Sí (nativo f105) | SB06 parcial (se calienta) |
| 13 | Ignición | Sí | No | Sí (nativo f120 ×2) | SB07 + piloto `sb07` |
| 14 | La luz se multiplica | Sí | No | Sí (review f105) | Piloto `sb01`/`sb03` |
| 15 | Supernova: el final | Sí | No | Sí (review + registro) | SB08 (supernova vs nova) |
| 16 | Nova: hay ciclo | Sí | No | Sí (review f90) | SB08, SB12 |
| 17 | La misma firma | Sí | No | Sí (review f150) | — |
| 18 | Espectro P Cygni | Sí | No | Sí (review f105) | — |
| 19 | Once recurrentes | Sí | No | Sí (review f105) | SB10 (contador) parcial |
| 20 | Límites: compañera por confirmar | Sí | No | Sí (review f105) | — (declarar incertidumbre) |
| 21 | Respiro en silencio (primer plano de capa) | Sí | No | Sí (review f150) | SB05 parcial |
| 22 | Cierre: el reloj llega a cero / 2035 | Sí | No | Sí (review + registro) | SB12 (vuelve hacia 2035) |

## Planificación visual pendiente propuesta (sin generar nada)

Valor creativo real y acotado: antes de cualquier **nueva** realización definitiva sobre v2 (re-renders, revisiones de clips, ensamblado definitivo), presentar al propietario un tablero de referencia compuesto solo por material existente —no regenera nada—:

1. **Adoptar como referencias aprobadas candidatas** las placas v1 SB01–SB12 y las placas del piloto donde el beat coincide (mapa anterior), materializándolas junto a su clip v2 en el canvas cuando el propietario las acepte como referencia de intención.
2. **Viñetas nuevas solo donde no hay equivalente** (clips 06, 08, 17, 18, 20) y solo si el propietario va a revisar/rehacer esos beats: ahí una viñeta de intención por clip sí cambia una decisión. Para el resto, reutilizar basta.
3. Los stills de revisión existentes quedan en su papel correcto: comparación intención↔implementado por clip, que el tablero hace posible por primera vez en v2.

Esto se prepara como propuesta; materializar el tablero en el canvas del propietario requiere su aceptación creativa (y no autoriza gasto alguno).

## Qué cambió en el workflow (F)

Definición canónica única creada en `workflow/references/methods/visualStoryboard.md` y referenciada desde `workflow`, `canvas`, `videoProduction.md`, `remotionProduction.md`, `renderStudioRevision.md`, `shotDirection.md`, `shotDesign.md`, `segmentationAndAssembly.md`, `scriptMaster`, `shotDirector` (solo su nota de integración ToonFlow) y `explicadores`. No existe una skill `storyboard` separada en el inventario: el storyboard es un entregable dentro de `workflow`; por eso la definición vive ahí y las demás capas apuntan a ella. Contradicciones eliminadas: `segmentationAndAssembly.md` ya no dice que el storyboard «solo baja a texto» sin distinguir la previsualización del fotograma inicial técnico, y el ejemplo de `videoProduction.md` ya no prohíbe crear imágenes de storyboard en fragmentos continuos.
