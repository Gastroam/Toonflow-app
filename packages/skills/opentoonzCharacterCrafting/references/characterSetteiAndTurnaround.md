# Character Settei & Five-View Turnaround Methodology

> **Optional Artistic Methodology:** The 1980s/1990s Japanese realistic *seinen* anime style below is an **optional** production methodology for projects whose artistic direction calls for it — never a mandatory style for all ToonFlow productions.

---

## 1. Canonical Library Workflow (Before Any Character Generation)

1. **Inspect the script and approved casting** — identify canonical story characters vs. temporary previsualization mannequins or noncanonical background fillers.
2. **Inspect existing canonical Library assets (`data/assets/`)** — verify character identity and approval status before adoption.
3. **Reuse an appropriate approved character** where available (preserving original Library assets; workspace copies must not silently supersede Library references).
4. **Create a new character only when required by the production** and authorized.
5. **Distinguish canonical characters from temporary previsualization actors** (e.g. a placeholder introduced during TrumanMap previsualization must not be treated as canonical without script/owner confirmation).
6. **Preserve approved *settei* and turnaround assets** in `data/assets/`.

---

## 2. Two-Stage Methodology

### Stage 1 — Character *Settei* (Design Sheet)
- Establish character identity from the approved script and artistic direction.
- Include full-body design views (`front`, `three-quarter`, `side`, `back` on the left), four facial expression headshots on the right, and character-specific details when relevant.
- Obtain owner approval of the *settei* **before** generating a canonical turnaround.

### Stage 2 — Five-View Animation Turnaround (`5V`)
- Reference the approved *settei* through `{{ref 1}}`.
- Preserve exact identity, anatomy, clothing, footwear, colors, and artistic treatment.
- Use a pure flat solid `#FFFFFF` background with zero floor shadows, text, labels, arrows, or grid lines.
- Generate the five established angles (`0°`, `45°`, `90°`, `135°`, `180°`) in a neutral relaxed A-pose (arms slightly away from torso, never crossed) on exact horizontal eye, shoulder, waist, garment-hem, and shoe baselines.

---

## 3. Original Qualified Prompts (Preserved Verbatim)

### Original Prompt 1 — Character Sheet (*Settei*)

```text
1980s Japanese realistic seinen anime character design sheet (settei), inspired by Perfect Blue and Serial Experiments Lain, hand-inked cel animation style with subtle 35mm film grain.

Character: [CHARACTER NAME], [AGE AND BACKGROUND], [PERSONALITY AND NARRATIVE ROLE].

Physical appearance: [HAIRSTYLE], [FACIAL FEATURES], [BODY PROPORTIONS], [POSTURE], [DISTINGUISHING FEATURES].

Wearing: [PERIOD-ACCURATE CLOTHING, FOOTWEAR AND ACCESSORIES].

Character-specific restrictions: [COLOR RESTRICTIONS, CONTINUITY REQUIREMENTS AND OTHER DESIGN CONSTRAINTS].

Layout: full-body front, three-quarter, side, and back turnaround poses on the left; four facial expression headshots on the right:

- [CHARACTER'S DEFAULT EXPRESSION]
- [NARRATIVELY RELEVANT EMOTIONAL EXPRESSION]
- [CONTRASTING EMOTIONAL EXPRESSION]
- [SUBTLE EMOTIONAL EXPRESSION]

Include a small close-up of [SIGNIFICANT CHARACTER DETAIL], only when relevant to the character or narrative.

Flat neutral pale warm-gray paper background, clean dark sepia-black linework, restrained muted two-tone cel shading, no modern anime gloss, no text labels.

Maintain believable anatomy, period authenticity, distinctive character identity and consistent facial and clothing construction across all views.
```

### Original Prompt 2 — Five-View Animation Turnaround (`{{ref 1}}`)

```text
Strictly match the exact character design, face, proportions, fine dark charcoal-brown hand-drawn anime ink linework, and muted 1980s/1990s Japanese theatrical cel animation palette of {{ref 1}}.

Character: [CHARACTER NAME AND APPROVED CHARACTER DESCRIPTION].

Preserve the exact approved hairstyle, facial features, body proportions, clothing construction, footwear, colors and distinguishing characteristics.

Pure flat solid white #FFFFFF background, zero floor shadows, zero text, zero labels, zero arrows, zero grid lines.

Create a clean 5-view 360-degree full-body animation turnaround sheet standing side by side on the exact same horizontal eye, shoulder, waist, garment-hem and shoe baselines:

(1) Front 0°.
(2) Three-Quarter Front facing right 45°.
(3) Side Profile facing right 90°.
(4) Three-Quarter Back facing right 135°.
(5) Back 180°.

All five views in neutral relaxed A-pose with arms hanging cleanly slightly away from the torso (never crossed), neutral calm expression, evenly spaced.

Maintain consistent anatomical proportions, character height, facial construction, hair volume, garment lengths and footwear across every view.

Do not reinterpret, redesign, modernize or embellish the approved character reference.
```

---

## 4. Reusable Parameterized Templates

- **Stage 1 (`settei`, `16:9` or `3:2`, no refs or style ref only):** Fill `[CHARACTER NAME]`, `[AGE AND BACKGROUND]`, `[PERSONALITY AND NARRATIVE ROLE]`, `[HAIRSTYLE]`, `[FACIAL FEATURES]`, `[BODY PROPORTIONS]`, `[POSTURE]`, `[DISTINGUISHING FEATURES]`, `[PERIOD-ACCURATE CLOTHING, FOOTWEAR AND ACCESSORIES]`, `[COLOR RESTRICTIONS, CONTINUITY REQUIREMENTS AND OTHER DESIGN CONSTRAINTS]`, the 4 expression slots, and optional `[SIGNIFICANT CHARACTER DETAIL]` (omit the close-up sentence if not relevant).
- **Stage 2 (`5V turnaround`, `16:9`, `{{ref 1}}` = approved Stage 1 *settei*):** Fill `[CHARACTER NAME AND APPROVED CHARACTER DESCRIPTION]` from the approved Stage 1 *settei*; keep all registration, `#FFFFFF` background, and angle lines unchanged so `exteriorFlood` matting and OpenToonz proportion normalization work cleanly.
