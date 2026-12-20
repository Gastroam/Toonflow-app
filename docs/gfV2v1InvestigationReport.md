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

## 4. Suitability for TrumanMap & Minimal Native Adapter Proposal

- **Suitability (Experimental):** `omni_1_2_flash` V2V (`gflow_edit_video`) is **experimentally suitable** for transforming short (`16:9` / `9:16`) TrumanMap `白模视频.mp4` clips, provided the input is `16:9`/`9:16` (not `2.39:1`) and the user supplies `≤5` style/character `reference_images`. **V2V motion-preservation claims remain experimental** until qualified on an actual authorized pilot clip.
- **Smallest Justified Native Integration Design (Not Implemented Now):**
  1. **`apps/server/src/utils/media/googleFlow.ts` (`omni_1_2_flash` only):**
     - Add `["videoReference:1", "imageReference:5"]` to `omni_1_2_flash.mode` in `googleFlowModels` (leaving `veo_3_1_lite` untouched, as Veo has no V2V edit keys).
     - In `generateVideo`, when `request.videos?.length === 1` on `omni_1_2_flash` (rejecting `audios`, `videos.length > 1`, `images.length > 5`, or ratios outside `["16:9", "9:16"]`), dispatch `gflow_edit_video` via `withGflowMcp({ spend: true })` inside `withGoogleFlowProfileSlot`.
     - Pass `source`, ordered `reference_images`, `model: "omni-1.2"`, `aspect`, `resolution` (`"360p"` | `"720p"`), `project_id` (from `googleFlowProjects.ts`), and `max_credits` (from `request.other.maxCredits` / `productionAuth`).
     - Surface `exit 46` upload-rights consent (`gflow auth accept-upload-terms`) and `pending_count` / `fallback_files` recovery metadata through the existing `ProviderTaskData` checkpoint.
  2. **`packages/nodes/videoGenerationNode/src/index.vue`:**
     - `getMatchingModes` and `getGenerationInput` already support `["videoReference:1", "imageReference:5"]` natively via `refList` and `referenceOrder` (`{ type: "video", index: 0 }`, `{ type: "image", index }`), so **no node UI redesign is required**.
