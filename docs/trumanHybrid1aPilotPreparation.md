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

### Independent Authorization Proposals (Variant B)
- **Proposal B1 — Endpoint Image Generation:**
  - `provider: "googleFlow"`, `model: "nano3"`, `ratio: "16:9"`, `size: "1K"`.
  - Cap: `2` original endpoint images + max `2` replacements = **4 images hard cap**.
- **Proposal B2 — Video Generation:**
  - `provider: "googleFlow"`, `model: "veo_3_1_lite"`, `mode: "startEndRequired"`, `ratio: "16:9"`, `duration: 4`.
  - Cap: **2 video submissions hard cap** (`TOONFLOW_GFLOW_GENERATION_AUTHORIZED=1`, bounded `creditsVideo` ceiling via `maxCredits`).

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
  - Cap: `24` original drawings + `6` replacements = **30 image generations hard cap** (`videoClips: 0`, `creditsVideo: 0`), isolated to a dedicated pilot workspace (preserving `ANIME-FBF-1a` untouched).
