# CREATIVE-1d — Tablero visual de referencia de AT2026lck v2 (solo activos existentes)

Preparado reutilizando **exclusivamente** activos ya existentes en el workspace del creador (`~/Videos/vid-galaxias`). Cero generaciones nuevas; los cinco huecos quedan declarados sin viñeta. La materialización en el canvas se hace con las herramientas del lienzo del agente interno (esta preparación externa no edita el JSON del canvas ni crea nodos): el tablero consiste en relacionar los nodos de imagen existentes con su clip v2, con identificador compartido, y presentarlo al propietario para aceptación creativa antes de cualquier nueva realización definitiva sobre v2. Aprobarlo no autoriza gasto.

Fuentes existentes verificadas (fichero presente en disco):

- Nodos de imagen v1 «Storyboard 01…12» del canvas, con salida real en `assets/`.
- Plates del piloto CREATIVE-REM-1: `produccion/piloto-creative-rem-1/piloto-proyecto-src/assets/sb01.jpg`, `sb03.jpg`, `sb07.jpg`.
- Columna de comparación (no es el tablero): stills de revisión ya implementados en `remotion/at2026lckv2/renders/review/` y `renders/` — se citan solo como «fotograma implementado» frente a la intención.

## Tablero por clip

Identificador de tablero propuesto: `tablero-v2-clip-NN`. «Parcial» = la placa v1 comparte beat pero v2 cambió el encuadre/alcance: se presenta como referencia a aceptar, no como viñeta exacta de v2.

| Tablero | Clip v2 | Beat | Referencia visual existente (nodo / fichero) | Estado |
|---|---|---|---|---|
| tablero-v2-clip-01 | 01 | Hook cuenta atrás | «Storyboard 10 — 2017 a 2026» `assets/bc1eba4a…/imagef59ae8fe58034241badea6f965fce1870.jpg` (+ SB01 de apoyo) | Reutilizar |
| tablero-v2-clip-02 | 02 | Explota y vuelve | «Storyboard 01 — explotó y no murió» `assets/3e08ec6a…/imaged05a5f6ce9a24babbf4d72dfd4fd85550.jpg` | Reutilizar |
| tablero-v2-clip-03 | 03 | Tapada por su barrio | «Storyboard 11 — polvo galáctico» `assets/cb556c78…/imagefdb142b1344c477f827de6f095e9063f0.jpg` | Reutilizar |
| tablero-v2-clip-04 | 04 | Roba luz y enrojece | «Storyboard 03 — arde el robo» `assets/f27d9484…/imagea02a50c47b564604a8e148e8f95b66ae0.jpg` | Reutilizar |
| tablero-v2-clip-05 | 05 | +7 mag ×600 | «Storyboard 02 — Águila +7 mag» `assets/6dd28dfb…/imageeeecd00e5f0d475180987d33892f2ad90.jpg` | Reutilizar |
| tablero-v2-clip-06 | 06 | Distancia incierta 4–14 kpc | — | **Sin viñeta (hueco declarado; no generada)** |
| tablero-v2-clip-07 | 07 | Nace la parcela | «Storyboard 04 — la compañera cede gas» `assets/90cafd9d…/image18c792e76dc04fbf81ab0c53c0ddce3a0.jpg` | Parcial |
| tablero-v2-clip-08 | 08 | La gravedad tira | — | **Sin viñeta (hueco declarado; no generada)** |
| tablero-v2-clip-09 | 09 | Gira en disco | «Storyboard 05 — capa sobre capa» `assets/58ceb20c…/image716fe48888da422bbd496cf83da4e2310.jpg` | Parcial |
| tablero-v2-clip-10 | 10 | Capa sobre capa | «Storyboard 05 — capa sobre capa» (misma placa) | Reutilizar |
| tablero-v2-clip-11 | 11 | Presión bajo la capa | «Storyboard 09 — olla a presión» `assets/d8abf7a6…/imagea7d8c36070d54a0a96ac1ddd992f246c0.jpg` | Reutilizar |
| tablero-v2-clip-12 | 12 | Un instante antes | «Storyboard 06 — corte: se calienta» `assets/dfb3dca6…/imageb87cf57efbe542b98341438de2d6259f0.jpg` | Parcial |
| tablero-v2-clip-13 | 13 | Ignición | «Storyboard 07 — solo la capa se enciende» `assets/9786143a…/image19fd972cba1f4574955bcb2c40ab82160.jpg` + piloto `sb07.jpg` | Reutilizar |
| tablero-v2-clip-14 | 14 | La luz se multiplica | Piloto `sb01.jpg` / `sb03.jpg` | Reutilizar |
| tablero-v2-clip-15 | 15 | Supernova: el final | «Storyboard 08 — supernova vs nova» `assets/cde2b623…/image519553ccfed243dd9f54b754a8232dde0.jpg` | Reutilizar |
| tablero-v2-clip-16 | 16 | Nova: hay ciclo | SB08 + «Storyboard 12 — vuelve hacia 2035» `assets/cc096c02…/imagecb57892d857b47c0a7d47095f9318ac10.jpg` | Reutilizar |
| tablero-v2-clip-17 | 17 | La misma firma | — | **Sin viñeta (hueco declarado; no generada)** |
| tablero-v2-clip-18 | 18 | Espectro P Cygni | — | **Sin viñeta (hueco declarado; no generada)** |
| tablero-v2-clip-19 | 19 | Once recurrentes | SB10 (contador) | Parcial |
| tablero-v2-clip-20 | 20 | Límites: compañera por confirmar | — | **Sin viñeta (hueco declarado; no generada)** |
| tablero-v2-clip-21 | 21 | Respiro en silencio | SB05 | Parcial |
| tablero-v2-clip-22 | 22 | Cierre: el reloj llega a cero | SB12 | Reutilizar |

## Cómo se materializa (agente interno, en su turno)

1. Localiza en el canvas activo los nodos «Storyboard 01…12» y los Remotion v2 ya creados; no dupliques medios: el tablero relaciona nodos existentes (renombrar/posicionar junto a su clip con el identificador `tablero-v2-clip-NN` si el propietario acepta; nunca editar el JSON directamente).
2. Las placas del piloto se importan/adotan en nodos de imagen del tablero solo si el propietario las acepta como referencia; no se generan las de los clips 06, 08, 17, 18 y 20 en esta ronda.
3. Conexiones: solo si una placa es entrada real del destino (p. ej. activo/props de una composición Remotion que la consume). Como referencia de planificación junto a clips Remotion ya implementados, permanece visible sin arista decorativa.
4. Presentación: `fitCanvas` sobre el alcance del tablero y comparación por clip intención (tablero) → implementado (still de revisión existente) → clip resultante. Aceptación por lote/secuencia según el propietario; los huecos se declaran como «sin viñeta todavía» en la misma presentación.
5. Ningún paso de esta materialización autoriza generación, re-render ni gasto: son decisiones separadas.
