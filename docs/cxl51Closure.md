# CXL-5.1 desktop and creative integration closure

Date: 2026-12-15. Scope: targeted reference correction, installed-skill synchronization, local packaged desktop qualification. No new node type, editing engine, dependency, provider, paid model request, media generation, merge, publication or updater release.

## Baseline and runtime identity

- Toonflow baseline: `master`, `1ddbc3a9ff1fd2a39735c2e09d3bbec711529c35`.
- Working branch: `fix/cxl-5-1-desktop-creative-integration`.
- gflow: clean `develop`, `6967165f5dca3c72af2e3df674ec338127e4ae4e`; installed version `0.118.0`. No gflow source changes.
- The outdated process recorded by CXL-5.0, PID `1620466`, was already absent. The subsequently running PID `1636886` used the latest local dev-channel **packaged application**, and its catalog already exposed the consolidated reference modes. It exited before the replacement was launched. No forced termination was used.
- Root cause of the original mismatch: an old running instance, not demonstrated packaging architecture failure. No packaging code or installer was changed.
- Latest pre-change server bundle: `build/desktop/app/dev-linux-x64/toonflow-dev/Resources/app/bun/index.js`, SHA-256 `6cc2710b47f9e3864f74b39b251f9ff144ae322264556f0445860ae48a79729d`.
- A new build was needed to deliver the authorized source corrections. Existing `bun run build:desktop` completed. Its stable payload was unpacked locally, without installing or publishing it, and launched using its existing `Resources/app/linuxLauncher.js`.
- Replacement executable: `build/desktop/localRuntime/toonflow/bin/bun`.
- Replacement entry: `build/desktop/localRuntime/toonflow/Resources/main.js`.
- Replacement server: `build/desktop/localRuntime/toonflow/Resources/app/bun/index.js`, SHA-256 `46463a6875c65f664204aabaf1c60d617fab1267232377446640e2ed68229240`.
- Build identity: `1d2jyoth51i7u`, channel `stable`, version `2.0.0`.
- Web assets: `build/desktop/localRuntime/toonflow/Resources/app/views/mainview`.
- Active PID at qualification: `1640649`; app HTTP port `43751`. `/proc` executable/cwd and `data/desktopRuntime.json` agreed. Ports/PIDs are session observations, not fixed configuration.
- Data directory remains `/home/aleks/Desktop/ToonFlow-LATAM/Toonflow-app/data`; installed plugins remain under its `nodes`, `tools`, and `ext` directories. The packaged server is not a standalone development server.

## Exact implementation scope

The source diff is limited to:

1. `apps/server/src/utils/media/googleFlow.ts`: resolve canvas markers into explicit image numbers, text-reference instructions and initial/final-frame roles; reject unavailable references.
2. `apps/server/src/utils/media/generation.ts`: validate supplied reference maps for images as well as videos; normalize Flow prompts before reference loading/quotation/submission. Preserve other providers' prompt handling and the existing video-adapter map allowlist.
3. `apps/server/src/utils/media/schemas.ts`: share the existing reference-map schema between image and video requests.
4. `packages/nodeScaffold/src/nodeAi.ts`: allow image requests to carry the existing reference-map type.
5. `packages/nodeShared/src/components/promptInput.vue`: retain disconnected reference tags rather than silently removing their content.
6. `packages/nodes/imageGenerationNode/src/index.vue`: resolve rich reference tags by stable identity; reject disconnected tags; construct image ordering, including repaint's reserved original/guide images and additional references.
7. `packages/skills/canvas/references/videoProduction.md`: remove commercial-provider/Seedance defaults, distinguish R2V from interpolation, recognize technically qualified Omni operations, and correct task-recovery guidance.

Use `git diff 1ddbc3a9ff1fd2a39735c2e09d3bbec711529c35..HEAD -- apps/server/src/utils/media packages/nodeScaffold/src/nodeAi.ts packages/nodeShared/src/components/promptInput.vue packages/nodes/imageGenerationNode/src/index.vue packages/skills/canvas/references/videoProduction.md` for the exact committed source diff. This document is delivery evidence, not runtime code.

## Reference semantics

Canvas references count all connected text and media. Provider image arrays count images only; frame inputs have independent roles. Flow receives ordinary explicit instructions such as `reference image 1`, `the initial frame`, or `the text reference 3 (参考 3, provided below)`. Literal `{{ref N}}` markers are not treated as upstream syntax.

The following cases were executed directly against the business prompt translator, without invoking a provider:

| Case | Observed result |
| --- | --- |
| Text only | Resolves to the supplied numbered text context |
| One image | Resolves to image 1 |
| Two images | Resolves to images 1 and 2 |
| Text then image | Text 1 remains text; canvas image 2 becomes provider image 1 |
| Image then text | Image 1 and text 2 remain distinct |
| Interleaved text/images | Image indices remain contiguous; text indices retain their context labels |
| Reordered images | Uses the current media-array order |
| Removed reference | Rejects the missing reference |
| Explicit initial frame | Resolves to the initial-frame role |
| Initial and final frames | Resolves the two roles independently |
| R2V | Resolves ordered reference images without assigning frame roles |
| Localized repaint | Resolves original image 1 and references after the reserved guide/additional images |

Additional direct checks rejected a text reference without its text context and an out-of-range image index. A `singleImage` image-array input resolved to the initial-frame role.

Native desktop connection verification used existing images and a text note in `cxl51Review.json`, created through the existing canvas tools. The initial visible order was text 1 / approved keyframe 2 / second image 3. Removing the text connection retained its rich tag and visible text. Reconnecting it produced images 1 and 2 / text 3. The native stored prompt became `Keep {{ref 3}}. Use {{ref 1}} for the character and {{ref 2}} for the setting.` No generation function was invoked to verify this behavior.

Localized repaint remains reference-guided generation followed by local compositing. This work does not add native Google Flow masks or establish live inpainting quality. Existing provider mask rejection remains intact.

## Runtime capability evidence

Evidence levels are separate: S = source; A = advertisement/catalog; I = installed/configured; R = non-spending runtime observation; L = live functional qualification; O = owner creative acceptance.

| Capability | S: source | A: advertised | I: installed/configured | R: non-spending observation | L: functional qualification | O: owner acceptance |
| --- | --- | --- | --- | --- | --- | --- |
| Nano2, Nano2 Lite, Nano3 | Reference adapter implemented | Text/single-image/multiple-reference catalog modes | Present, `ready` | Actual desktop catalog and Nano2 configuration observed | Historical Nano2 qualifications only; no new requests | Original Nano2 keyframe acceptance recorded previously; no new acceptance |
| Omni 1.2 Flash | Image/frame modes implemented | Text, single-image, frame modes, `imageReference:7` | Present, `ready` | R2V and `startEndRequired` accepted with two images; `singleImage` accepted with one | Historical scoped generations only; no new requests | Not inferred |
| Veo Lite alternatives | Image/frame modes implemented | Frame modes and `imageReference:3` retained | Present, `ready` | Actual desktop catalog observed | No new requests | Not established |
| Native image references | Existing picker and connection code | Native picker and reference cards | Installed node plugins | Picker selected existing media; renumbering observed | Local selection exercised; no provider generation | Not requested |
| Multi-angle/relighting | Existing image-node panels | Native controls and model selectors | Flow Nano2 selectable | Both selectors persisted explicit Flow Nano2, `1K`, `16:9` | Generation/output quality not exercised | Not established |
| Global library | Existing filesystem/library code | Library and assetOperator | Tool enabled | Native library opened; empty library shown | Import/archive writes not exercised | Not requested |
| Storyboard team | Existing Spanish team | Team discovery | Enabled local team | Server discovers `storyboardTeam` / `Equipo de Storyboard` | No delegation or model invocation | Not inferred |
| FFmpeg | Existing local processing tools | Native settings and ffprobe tool | System binaries available | Native panel confirms `/usr/bin/ffmpeg`, `/usr/bin/ffprobe`, `6.1.1-3ubuntu5` | App-selected FFprobe inspected the existing clip; export/mixing not exercised | Not applicable to binary discovery |
| Video playback | Existing native player | Play/pause controls | Preserved clip available | Play changed to Pause; progress reached about `5.53` s | Existing clip plays locally; temporal quality not assessed | Not inferred |

The original qualification workspace reopened through the desktop's authenticated, supported MCP interface. Its existing 14 nodes and nine available node types were discoverable. The library was also inspected through desktop accessibility. Protected management endpoints were not bypassed.

While inspecting the FFmpeg panel, a download-in-progress state was observed and Cancel was issued. No downloaded FFmpeg installation or FFmpeg configuration change remained; existing system tools were retained. The normal application controls, not a fabricated request origin, were used for this inspection.

## Skills, preservation and backup

The installed `data/skills/canvas/references/videoProduction.md` was updated only after its entire content matched the accepted baseline. Source and installed SHA-256 now both equal `1e71884f6e069cba6ffd38ceb6a56c610fbc1220f9029c29c76be15e01ffaf94`. All unrelated installed skill files and storyboard-team resources match their original hashes. Legacy workflows were not edited.

Backup directory: `/home/aleks/Desktop/ToonFlow-LATAM/cxl51Backup20261215`, restricted to the owner. Archives are mode `0600`:

- `workstation.tar`: original data directory and previous packaged desktop; SHA-256 `a0f812459ee7ab7f0ee8bc3520598a9aa0630e71e4c026c7ca4109922d11a266`.
- `gflowState.tar`: authenticated gflow state; SHA-256 `e402c2c335c7f305fa5e5704db882e0c174d3c514828b188a71f1b9747d4b071`.
- `stateHashes.json`: preservation inventory of 778 existing files. No credential values appear in this report.
- `desktopBuild.log`: existing desktop build output.

Provider configurations, credentials and Toonflow account configuration were compared against the backup and remain identical. Google Flow authorization remains available (`ready` in the actual runtime). The eight original qualification-media files retain their hashes. Local models and existing user plugins were preserved; installed plugins matched the previous bundled files before synchronization. Built-in plugin updates follow the existing startup mechanism; no custom plugin differences were found before replacement.

Opening the original qualification canvas caused normal initialization/layout persistence. After leaving it, its backed-up bytes were restored with a safety comparison of node identities, prompts, labels and existing media outputs; the final canvas hash exactly matches the backup. Review-only native node configuration remains in the separate `cxl51Review.json` canvas; no approved media file was replaced. The external Sovereign canvas was not edited and retains its pre-session modification time.

Final preservation comparison: all eight existing media files, four local-model files, seven storyboard-team files and 613 gflow-state files match their original hashes. The gflow host-observation marker updated by normal reads was restored; authenticated session files were unchanged. All unrelated installed skills match their original hashes. Workspace/UI navigation metadata changed normally. MCP was available during authenticated native-tool review and was returned to its original disabled state through the native settings toggle. Provider credentials and configurations remain identical; settings as a whole are not claimed to be byte-identical.

## Validation and remaining review items

- Server typecheck: completed successfully.
- Image-generation node typecheck: completed successfully.
- Video-generation node typecheck: completed successfully.
- Existing server build: completed successfully.
- Existing stable desktop build, including web and plugin bundles: completed successfully.
- `git diff --check`: clean.
- Standalone nodeShared and imageNode typechecks report respectively two and eight TS2307 errors resolving Vue SFC imports (including `nodeSkeleton.vue` and `nodeError.vue`; imageNode additionally reports editor SFC imports). These checks are not reported as passing. Their unchanged imports were not refactored, and no unrelated typecheck/configuration correction was made.
- No test module, test dependency, test script, fixture module or CI entry was added.
- Live generation, visual quality, mask quality, retakes and owner creative acceptance remain outside this phase.

The final delivery message records the candidate commit. The source-only patch is also saved as `sourceDiff.patch` in the backup directory. Native selector, connection-change, provider/mode configuration and playback observations above are non-spending evidence. End-to-end upstream interpretation of the rewritten prompts remains unqualified because no generation was authorized. A successful build, catalog entry or configuration acknowledgement is not a live functional qualification.

## Rollback

1. Close the active desktop through its normal quit confirmation. Preserve any work created after this backup before restoring files.
2. Keep the replacement package and current state aside. The previous dev-channel packaged app remains under `build/desktop/app/dev-linux-x64/toonflow-dev`; the archive also contains its original bytes.
3. Restore only affected plugin/skill/canvas files from `workstation.tar` if rolling back the integration. Restore settings only if required, without discarding subsequent owner changes. Do not blindly extract the entire data archive over newer work.
4. Launch the previous packaged application using the same explicit `TOONFLOW_DATA_DIR`; inspect process identity and model catalog again. Restore gflow state only if needed; gflow was not upgraded or reauthenticated in this phase.

No online database or OSS deletion is involved.

## CXL-5.2 preparation

The next review should qualify existing advanced image operations and reusable-reference workflows against this synchronized desktop. Start with local asset reuse and existing-media inspection. Any later multi-angle, relighting or localized repaint generation requires its own explicit authorization and quota ceiling. Do not introduce a new node or advertise native masks. Omni retakes remain a separate demonstrated adapter/UI gap; this phase does not route edits to text-to-video or implement that adapter.
