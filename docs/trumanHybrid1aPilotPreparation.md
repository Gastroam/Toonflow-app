# TRUMAN-HYBRID-1a — Pilot Preparation & Owner Authorization Proposals

## 1. Persistent TrumanMap SceneDocument & Shot 6 Source Verification (Sections A & F)

- **Verified Persistent Scene:** `/home/aleks/Videos/TrumanEnv/assets/ce79687b-78c0-48b4-928a-c7755f94b664/scene.json`
  - **Exact Source Revision:** `version: 1`, `1,794,071` bytes, `sha256` prefix `3ef8044889ef84dd`, `objects: 121`, `cameras: 10`, `life.tracks: 2`, `film.format: "16:9"`, `time: 2026-10-15 17:14 JST` (`lat 35.68, lon 139.76`).
  - **Shot 6 Camera Identity & Timeline Interval:** `cam[8]` (`id: 26b0dcaf-8fed-4c09-a7b3-ec1f1f6f5e5f`, `name: "镜头·Mika·中景过肩"`), shot `[18.0s, 22.0s]` (`note: "Shot6 two-shot facing each other, breathing room"`), matching `第06镜` in `分镜包-20261220-1316` (`4.0 s` / `96` frames @ `24 fps`).
  - **Articulated Movement Verification (`life.tracks` in `18.0s–22.0s`):**
    - `Mika`: `点头` (nod) at `18.2s`, `看着` at `19.7s`, `待机` at `20.1s`.
    - `Ren`: `看着` at `18.4s`, `待机` at `18.8s`.
  - **Selected Variant C 2.0s Interval:** **`t = 18.0s–20.0s`** (`frames 0..47` of `第06镜/白模视频.mp4`), capturing Mika's nod and Ren's gaze/idle transition rather than the mostly static `20.0s–22.0s` tail.
  - **Endpoint References (Variant B):** `t = 18.0s` (start) and `t = 22.0s` (end) on `cam[8]` in the `16:9` scene (`第06镜/分镜图.jpg` and `第06镜/四视图.jpg` as spatial/style anchors).
- **Preserved `2.39:1` Exports:** `data/assets/分镜包-20261220-1316/` (`1280×536`, `24 fps`, `22.0 s` / `528` frames), `trumanexport/truman1`, `trumanexport/truman2`, `data/workspaces/animeFbf1aPilot/`, and `TRUMAN-RUN-1a` recovery artifacts remain 100% untouched.

---

## 2. Variant B — Spatially Directed Veo Pilot Preparation (Section E)

- **Target Shot:** Shot 6 of *The Unexpected Encounter* (`0:18.0–0:22.0`, `4.0 s` / `96` frames @ `24 fps`, `26mm` pan-track two-shot).
- **Separate `16:9` Reference Composition:** Required because `googleFlow` video models (`veo_3_1_lite`) only accept `16:9` or `9:16` (not `2.39:1`). Capture `16:9` start (`t=18.0s`) and end (`t=22.0s`) frames on a duplicated/temporary `16:9` camera view without modifying the `2.39:1` exports or scene.
- **Supported Request Chain:**
  1. **Endpoints:** `googleFlow/nano3` (`1K`, `16:9`, up to `14` refs, `no mask`) transforms start and end frames using canonical character sheets + `第06镜/四视图.jpg`.
  2. **Video:** `googleFlow/veo_3_1_lite` (`mode: "startEndRequired"`, `ratio: "16:9"`, `duration: 4`, `resolution: "Flow default"`, `other.maxCredits >= 0`).

### Library Canonical Turnaround Audit & Casting Correction (Applies to B1, C, and V2V Pilots)

- **Library Location:** `data/assets/` (canonical source; workspace copies must not silently supersede Library assets).
- **Mika Canonical Turnaround:** **Found** at `data/assets/MIKA-TURNAROUND-5V.jpg` (`411,322` bytes; also `data/assets/Mika Sato, 11-year-old Japanese.jpg`). Adopted as canonical reference for Mika across B1, C, and V2V.
- **Other Approved Library Turnarounds Verified:** `HANAKO-TURNAROUND-5V.jpg`, `KUROSAWA-TURNAROUND-5V.jpg`, `RINA-TURNAROUND-5V.jpg`, `YUMI-TURNAROUND-5V.jpg`.
- **Ren Status Clarification (Noncanonical Previsualization Actor):** Ren is **not** a canonical character from the original script — he was introduced during TrumanMap previsualization and must **not** automatically be treated as a canonical story character or force a mandatory `REN-TURNAROUND-5V` asset.
- **Casting Options for Owner Review (Without Modifying the Script or TrumanMap Footage):**
  1. **Option 1 (Reuse Approved Library Character — Zero New Character Generation):** Cast an appropriate approved Library character (e.g., `RINA-TURNAROUND-5V.jpg`, `YUMI-TURNAROUND-5V.jpg`, `HANAKO-TURNAROUND-5V.jpg`, or `KUROSAWA-TURNAROUND-5V.jpg`) for the second figure in Shot 6 while preserving the existing TrumanMap blocking and footage.
  2. **Option 2 (Separately Designated Noncanonical Filler):** If the owner chooses to keep the second figure as a distinct noncanonical filler, follow the two-stage methodology (`opentoonzCharacterCrafting/references/characterSetteiAndTurnaround.md`: Stage 1 *Settei* → owner approval → Stage 2 *5V Turnaround* via `{{ref 1}}`) under a separate production authorization before executing B1, C, or V2V.

### Independent Authorization Proposals (Variant B — After Second-Actor Casting Decision)
- **Proposal B1 — Endpoint Image Generation:**
  - `provider: "googleFlow"`, `model: "nano3"`, `ratio: "16:9"`, `size: "1K"`.
  - Inputs: `16:9` TrumanMap Shot 6 captures (`cam[8]` at `t=18.0s` and `t=22.0s`), `data/assets/MIKA-TURNAROUND-5V.jpg`, selected second-actor Library turnaround (or approved filler turnaround), `第06镜/四视图.jpg`; approved first endpoint passed as consistency reference for the final endpoint.
  - Cap: `2` original endpoint images + max `2` replacements = **4 images hard cap** (`0` video operations).
- **Proposal B2 — Video Generation (Requires Separate Approval After B1 Review):**
  - `provider: "googleFlow"`, `model: "veo_3_1_lite"`, `mode: "startEndRequired"` (First & Last Frame), `ratio: "16:9"`, `duration: 4`.
  - **Verified Credit Requirement:** Live `gflow` v0.119.0 verification (`LIVE_VERIFICATION_v0.119.0.md`) records **`10` credits per `veo_3_1_lite` clip** (account `warairagourmet` currently holds `428` credits via `gflow credits list`).
  - **Caps:** Max **2** total video submissions **and** explicit **`creditsVideo: 25`** hard ceiling (covering `2 × 10 = 20` credits + `5`-credit quote buffer; submission count does not substitute for `creditsVideo`).

---

## 3. Variant C — TrumanMap-Guided FBF Anime Pilot Preparation (Section F)

- **Corrected Cadence & Interval:** A `4.0 s` clip at `24 fps` on twos requires `48` unique drawings (`96` frames). For initial qualification, select a meaningful **2.0-second (`48`-frame) interval** from Shot 6 (`frames 0..47`, `0.000 s` to `1.958 s`) → **24 unique drawings on twos (`48` output frames @ `24 fps`)**.
- **Pipeline:**
  1. Extract `24` exact on-twos pose references (`step: 2`, `startFrame: 0`, `endFrame: 47`) from an isolated copy of `第06镜/白模视频.mp4` using `ffmpeg.extractFrames` (no interpolation, no duplicates).
  2. Generate `24` individually directed drawings in `imageGenerationNode` (`nano3`, `1K`, `16:9`) using ordered `refList` (`{{ref 1}}` canonical character design, `{{ref 2}}` target-frame TrumanMap pose, `{{ref 3..N}}` approved neighboring drawings).
  3. Extract alpha mattes via `imageNode.removeBackground(mode: "exteriorFlood")` (preserving interior whites).
  4. Import into `opentoonzNode`, populate `SHOT_SHEET` (`cadence: twos`, `minDrawings: 24`, `SECONDARY: required`), pass `gate.ts` checks, and render `48` frames @ `24 fps` with **no interpolation/frame blending** and **no geometric animation substitution**.

### Bounded Authorization Proposal (Variant C)
- **Proposal C1 — FBF Drawing Generation:**
  - `provider: "googleFlow"`, `model: "nano3"`, `ratio: "16:9"`, `size: "1K"`.
  - Canonical refs: `data/assets/MIKA-TURNAROUND-5V.jpg` (+ selected second-actor Library turnaround or separately authorized filler turnaround).
  - Cap: `24` original drawings + `6` replacements = **30 image generations hard cap** (`videoClips: 0`, `creditsVideo: 0`), isolated to a dedicated pilot workspace (preserving `ANIME-FBF-1a` untouched).

---

## 4. Documentary V2V Pilot Proposal (`GF-V2V-1b`, Section F — Do Not Execute)

- **Source Clip:** Verified `4.0 s` (`96` frames @ `24 fps`) Shot 6 TrumanMap performance in **`16:9`** (`cam[8]` `26b0dcaf-8fed-4c09-a7b3-ec1f1f6f5e5f`, `t = 18.0s–22.0s` from `/home/aleks/Videos/TrumanEnv/assets/ce79687b-78c0-48b4-928a-c7755f94b664/scene.json`), exported as local `.mp4` without altering `2.39:1` exports.
- **Ordered Image References (`3` of max `5`):**
  1. `data/assets/MIKA-TURNAROUND-5V.jpg` (canonical Mika turnaround).
  2. Selected second-actor Library turnaround (or separately authorized filler turnaround).
  3. Approved artistic style reference (e.g., approved B1 Shot 6 endpoint frame).
- **Provider Configuration:** `googleFlow/omni_1_2_flash`, V2V mode `["videoReference:1", "imageReference:5"]`, `aspect: "16:9"`, `resolution: "720p"` (verified supported by installed `gflow 0.118.0`), `count: 1`.
- **Bounded Authorization Proposal (V2V1):**
  - Submissions: `1` original V2V submission + max `1` replacement = **2 V2V submissions hard cap**.
  - Credit Ceiling: Explicit `creditsVideo` cap set from Flow's pre-submit quote (`max_credits` enforced per submission; `gflow` `0.118.0` quotes credits live before submit — set `maxCredits` ceiling in `other.maxCredits` and `productionAuth.caps.creditsVideo` after quote verification, recommended initial ceiling `40` credits for `2` submissions).
- **Evaluation Criteria:**
  1. Choreography preservation (Mika nod at `18.2s`, Ren gaze/idle transition).
  2. Character identity fidelity against `MIKA-TURNAROUND-5V.jpg` and the selected second-actor turnaround.
  3. Camera motion fidelity (`26mm` pan-track).
  4. Spatial geography (storefront, postbox, bicycle rack, sidewalk relative placement).
  5. Temporal consistency (flicker-free `4s` playback).
  6. Artistic quality (finished Japanese anime rendering).
