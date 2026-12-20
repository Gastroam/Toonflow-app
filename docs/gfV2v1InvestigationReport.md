# GF-V2V-1 — Read-Only Investigation Report (`gflow_edit_video` & Omni 1.2 Flash V2V)

> [!NOTE]
> **Strictly Read-Only Investigation.** No video editing, generation, or direct `--spend` MCP calls were executed.

## 1. Verified Executable, Installed Version, Source Checkout & Effective Schema

- **Configured MCP Executable:** `/home/aleks/.local/share/uv/tools/gflow-cli/bin/gflow` (configured in `data/settings.json` with `['mcp', 'run', '--no-spend']`).
- **Installed Runtime Version:** `gflow, version 0.118.0` (running from `/home/aleks/.local/share/uv/tools/gflow-cli/lib/python3.13/site-packages/gflow_cli/mcp/video_edit_tools.py`).
- **Source Checkout (`gflow-reconciled`):** `/home/aleks/Desktop/ToonFlow-LATAM/gflow-reconciled/pyproject.toml` is `version = "0.119.0"` (ahead of the installed `0.118.0` runtime; capabilities in `0.119.0` such as `flow-music` readiness checks are not assumed present in `0.118.0`).
- **Effective `gflow_edit_video` Schema Parity:** `diff -u` between installed `0.118.0` and `gflow-reconciled` (`0.119.0`) `mcp/video_edit_tools.py` shows **zero diff** — the effective `gflow_edit_video` schema (`omni_1_2_flash` / `omni_flash`, `0–5` `reference_images`, `aspect`, `resolution`, `count`, `max_credits`) matches identically.
- **ToonFlow Server Adapter:** `apps/server/src/utils/media/googleFlow.ts`.

## 2. Verified Capabilities & Constraints

| Dimension | Verified Behavior (`gflow_edit_video` / `EditVideoRequest`) |
| :--- | :--- |
| **Supported Source Video Inputs** | Local file (`.mp4`, `.m4v`, `.mov`, `.3gp`, `.avi`) **or** existing Flow clip media UUID (requires `project` or catalogued UUID). |
| **Image-Reference Support** | Local file: `0–5` `reference_images` (`MAX_EDIT_REFERENCE_IMAGES = 5`, ordered via `_resolve_ordered_references`).<br>Existing Flow clip UUID: **0** (`refuse_references_on_existing_clip` exits `11`). |
| **Duration Restrictions** | `gflow_edit_video` edits the supplied source clip directly via Flow's `jIps6` surface (no separate `duration` override parameter; `gflow_extend_video` is a separate `3–10s` tool). |
| **Resolution & Aspect Restrictions** | Local file: optional `aspect` (`16:9` or `9:16`) and `resolution` (`360p` or `720p`), `count` `1–4`.<br>Flow clip UUID: preserves source aspect at `720p`, refuses `count > 1` (`exit 36`). |
| **Audio Behavior** | No audio-generation or audio-reference parameter on `EditVideoRequest`; ToonFlow `googleFlow` adapter rejects `audios` and `generateAudio`. |
| **Project & Media Identity** | Enforces `project` / `project_name` resolution (`_resolve_extend_project`) and `refuse_provider_media`. Requires Flow upload-rights consent (`exit 46` → owner runs `gflow auth accept-upload-terms`). |
| **Browser Execution** | Runs through Flow's browser/Playwright UI (`flow.google.com` `jIps6` edit surface; Veo models have no V2V edit keys). |
| **Accounting & `max_credits`** | `max_credits` acts as a hard pre-submit cap against Flow's quote; missing or over-limit quotes are refused before submission. |
| **Uncertain-Submission Recovery** | Multi-variant (`count > 1`) returns `results[]`, `requested`, `returned`, `failed_count`, `pending_count`, `partial`, `missing_media_ids`, and `fallback_files` for recovery without re-spending. |

## 3. Existing Native Adapter Limitations (`googleFlow.ts`)

- `apps/server/src/utils/media/googleFlow.ts` currently supports only `t2v`, `i2v` (`firstFrame`/`lastFrame`), and `r2v` (`imageReference:N`) on `veo_3_1_lite`, `veo_3_1_lite_lower_priority`, and `omni_1_2_flash`.
- `videoGenerationNode` and `googleFlow.ts` explicitly **reject `videos` inputs** for Google Flow models (`retake` is restricted to `Seedance 2.5`), so `gflow_edit_video` is not yet reachable through the native ToonFlow Canvas `videoGenerationNode`.

## 4. Implemented Native Integration (`GF-V2V-1b`)

- **Status:** Implemented and qualified non-billably (`apps/server/src/utils/media/googleFlowV2v.test.ts` — `7` tests, `42` assertions pass).
- **Provider (`apps/server/src/utils/media/googleFlow.ts`):**
  - Added `["videoReference:1", "imageReference:5"]` exclusively to `omni_1_2_flash` in `googleFlowModels`.
  - Added `stageInputVideo` validating local `.mp4`/`.mov`/`.m4v`/`.3gp`/`.avi` containers (`<= 100 MB`) via `writeAtomic` + `ffprobe`.
  - Enforced strict V2V validation in `validateVideoRequest` (requires `videos.length === 1`, `images.length <= 5`, `audios.length === 0`, no `firstFrame`/`lastFrame`, no `duration` override, `aspect` in `16:9`/`9:16`, `resolution` in `360p`/`720p`, `maxCredits >= 0`).
  - Dispatched `gflow_edit_video` (`model: "omni-1.2"`, `count: 1`, `out_file: "output.mp4"`, `wait: true`) through `withGoogleFlowProfileSlot`, `googleFlowProjects.ts`, `productionAuth.ts`, `saveTaskData` checkpoints (`uncertain` recovery without auto-resubmit), and `FLOW_UPLOAD_CONSENT_REQUIRED` (`exit 46`) surfacing.
- **Node (`packages/nodes/videoGenerationNode/src/index.vue` & `generationSettings.vue`):**
  - `getMatchingModes` requires `video === 1` for `videoReference:1` modes; `generationSettings.vue` labels it `视频编辑 (V2V)` and hides independent `duration` selection while retaining `resolution` (`360p`, `720p`) and `ratio` (`16:9`, `9:16`).
