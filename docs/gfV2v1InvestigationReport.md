# GF-V2V-1 — Read-Only Investigation Report (`gflow_edit_video` & Omni 1.2 Flash V2V)

> [!NOTE]
> **Strictly Read-Only Investigation.** No video editing, generation, or direct `--spend` MCP calls were executed.

## 1. Verified Executable, MCP Schemas & Provider Implementation

- **Installed CLI/MCP executable:** `/home/aleks/.local/share/uv/tools/gflow-cli/bin/gflow` (configured in `data/settings.json` with `['mcp', 'run', '--no-spend']`).
- **MCP Tool Schema:** `gflow_edit_video` in `/home/aleks/Desktop/ToonFlow-LATAM/gflow-reconciled/src/gflow_cli/mcp/video_edit_tools.py`.
- **Request Model:** `EditVideoRequest` in `/home/aleks/Desktop/ToonFlow-LATAM/gflow-reconciled/src/gflow_cli/api/video.py` (`EDIT_DEFAULT_MODEL = omni_1_2_flash`, `EDIT_SUPPORTED_MODELS = {omni_1_2_flash, omni_flash}`).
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

## 4. Suitability for TrumanMap & Minimal Native Adapter Proposal

- **Suitability:** `omni_1_2_flash` V2V (`gflow_edit_video`) is **moderately suitable** for transforming short (`16:9` / `9:16`) TrumanMap `白模视频.mp4` clips while preserving camera motion and blocking, provided the input is `16:9`/`9:16` (not `2.39:1`) and the user supplies `≤5` style/character `reference_images`.
- **Smallest Justified Native Integration Proposal (Not Implemented Now):**
  1. In `apps/server/src/utils/media/googleFlow.ts`, add an optional `"videoEdit"` mode exclusively on `omni_1_2_flash` accepting `videos: [sourceVideo]` + `0–5` `images` (`16:9` / `9:16`, `360p` / `720p`).
  2. Route execution through the existing `withGflowMcp({ spend: true })`, `withGoogleFlowProfileSlot` FIFO mutex, `googleFlowProjects.ts` workspace binding, and `productionAuth.ts` credit/clip caps—never bypassing authorization via direct MCP calls.
