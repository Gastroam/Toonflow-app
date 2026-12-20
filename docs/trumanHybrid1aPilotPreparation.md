# TRUMAN-HYBRID-1a — Pilot Preparation & Owner Authorization Proposals

## 1. Persistent TrumanMap SceneDocument Verification (Section A)

- **Verified Persistent Scene:** `/home/aleks/Videos/TrumanEnv/assets/ce79687b-78c0-48b4-928a-c7755f94b664/scene.json`
  - `version: 1`, `objects: 121`, `cameras: 10` (`镜头·全景交代`, `镜头·Mika·中景`, `镜头·Mika·近景`, `镜头·Mika·中景过肩`, `镜头·Ren·近景`), `life.tracks: 2`, `film.format: "16:9"`, `time: 2026-10-15 17:14 JST` (`lat 35.68, lon 139.76`).
  - Supporting docs in `/home/aleks/Videos/TrumanEnv/assets/theUnexpectedEncounter-v2/` and `jpResidentialNeighborhood/`.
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
