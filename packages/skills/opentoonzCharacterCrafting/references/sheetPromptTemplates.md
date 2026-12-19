# Plantillas de Prompts para Packs 360° en ToonFlow

Referencia operativa de `opentoonzCharacterCrafting`. Plantillas validadas en producción con `remote-imageGenerationNode` (`googleFlow / nano3`, `size: "1K"`, `ratio: "16:9"`) conectando la hoja de diseño aprobada del personaje como `{{ref 1}}`.

> **Recordatorio de escenarios (BG)**: al generar fondos nuevos para los personajes de este pack, usar siempre **aspect ratio `2.35:1` (ultrawide)** (`1692×720` / `2538×1080`) para disponer de margen real de *traveling* y paneos sobre 16:9.

---

## Bloque base común (`STYLE_BASE`)
Sustituye `<DESCRIPCION_IDENTIDAD>` por la ficha exacta del personaje:

```text
Strictly match the exact character design, face, proportions, fine dark charcoal-brown hand-drawn anime ink linework, and muted theatrical cel animation palette of {{ref 1}} (<DESCRIPCION_IDENTIDAD>). Pure flat solid white #FFFFFF background, zero floor shadows, zero text, zero labels, zero arrows, zero grid lines.
```

---

## 1. `<CHAR>-TURNAROUND-5V` (5 vistas neutrales 360°)
```text
<STYLE_BASE> Create a clean 5-view 360-degree full-body animation turnaround sheet standing side by side on the exact same horizontal eye, shoulder, waist, hem, and shoe baselines: (1) Front 0°, (2) Three-Quarter Front facing right 45°, (3) Side Profile facing right 90°, (4) Three-Quarter Back facing right 135°, (5) Back 180°. All 5 views in neutral relaxed A-pose with arms hanging cleanly slightly away from the torso (never crossed), neutral calm expression, evenly spaced.
```

---

## 2. `<CHAR>-RIG-34` (Despiece 3/4 frente — 12 piezas)
*Ajusta la fila 1 según vestuario (falda separada + `HAIR_BACK` para personajes con falda/cabello medio-largo; o torso con pelvis completa + prop para overol/pantalón).*

```text
<STYLE_BASE> Create ONE clean 12-piece modular 2D cutout animation rig parts sheet in Three-Quarter Front facing RIGHT view, every piece completely separated with generous pure white space between pieces, drawn upright and straight for OpenToonz rigging. CRITICAL: NO dark cut-off ovals or hollow cross-sections at joint ends — all limb joint ends must be softly rounded and filled in matching skin or fabric color for seamless overlap. CRITICAL: ALL shoes/boots MUST point to the viewer's RIGHT (never mirrored left). Arrange cleanly in 3 rows:
Row 1: (a) complete head in 3/4 right with neck base, (b) back hair silhouette layer alone (for layering behind neck/shoulders), (c) torso with collar and extended neck (sleeveless armholes cleanly finished), (d) standalone skirt / lower waist garment piece.
Row 2 (arms hanging straight down): (e) near right upper arm, (f) near right forearm + relaxed hand, (g) far left upper arm, (h) far left forearm + relaxed hand.
Row 3 (legs straight upright): (i) near right thigh, (j) near right lower leg + sock + shoe pointing 3/4 right, (k) far left thigh, (l) far left lower leg + sock + shoe pointing 3/4 right.
```

---

## 3. `<CHAR>-RIG-34-BACK` (Despiece 3/4 espalda — 11 piezas)
```text
<STYLE_BASE> Create ONE clean 11-piece modular 2D cutout animation rig parts sheet in Three-Quarter BACK facing RIGHT view (seen from behind over the shoulder), every piece completely separated with generous pure white space, upright and straight for OpenToonz rigging. CRITICAL: NO dark cut-off ovals at joint ends — all joint ends softly rounded in matching skin or fabric color. Arrange cleanly in 3 rows:
Row 1: (a) back-3/4 head with hair and slight cheek profile, (b) back of torso/blouse with collar back, (c) back of skirt/lower garment standalone piece.
Row 2 (arms hanging straight): (d) near upper arm, (e) near forearm + hand, (f) far upper arm, (g) far forearm + hand.
Row 3 (legs upright): (h) near thigh, (i) near lower leg + shoe seen 3/4 from behind, (j) far thigh, (k) far lower leg + shoe seen 3/4 from behind.
```

---

## 4. `<CHAR>-SWAPS-SHEET` (Ojos, bocas, manos y calzado)
```text
<STYLE_BASE> Create ONE clean 2D anime animation substitution sprite sheet (eyes, mouths, hands, and shoes) strictly for this character in Three-Quarter Front facing RIGHT angle, arranged in 4 neat well-spaced rows with generous white space between every sprite:
Row 1 — 6 eye+eyebrow pairs (3/4 right): (1) calm neutral open, (2) half-closed mid-blink, (3) gently closed eyes, (4) eyes glancing sideways right, (5) serious furrowed eyebrows, (6) wide surprised eyes.
Row 2 — 6 mouth shapes (3/4 right lip-sync): (1) closed neutral line, (2) slightly parted semi-open, (3) open 'A' vowel, (4) narrow 'E/I' vowel, (5) rounded 'O/U' vowel, (6) tense slight frown/exhale.
Row 3 — 6 anime hand poses: (1) relaxed open, (2) closed fist, (3) pointing index finger, (4) gripping a prop/handle, (5) pinching edge of paper/cloth, (6) hesitant open palm near chest.
Row 4 — 3 shoes with ankle in 3/4 right view (ALL pointing right): (1) flat planted on ground, (2) heel lifted push-off bending toe, (3) heel-strike with toe lifted.
```
