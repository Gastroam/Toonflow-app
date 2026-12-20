<template>
  <nodeSkeleton
    v-bind="nodeProps"
    :titleDetail="resolution"
    :processing="busy"
    :topVisible="node.selected && !busy"
    topWidth="max-content"
    :downloadUrl="displayUrl"
    :downloadName="activeOutputFile?.url.split(/[\\/]/).at(-1)"
    :mediaAspect="activeMediaAspect"
    @fullscreen="openFullscreen">
    <template #topActions>
      <el-button :icon="IconPlayerPlay" text :title="t`渲染片段`" :aria-label="t`渲染片段`" :disabled="busy || !data.clipId" @click.stop="startRender('media')">{{ t`渲染` }}</el-button>
      <el-button :icon="IconPhoto" text :title="t`渲染帧`" :aria-label="t`渲染帧`" :disabled="busy || !data.clipId" @click.stop="startRender('still')">{{ t`帧` }}</el-button>
      <el-button v-if="busy && activeJobId" :icon="IconPlayerStop" text :title="t`取消渲染`" :aria-label="t`取消渲染`" @click.stop="cancelActive">{{ t`取消` }}</el-button>
      <el-button :icon="studioRunning ? IconPlayerStop : IconDeviceDesktop" text :loading="studioBusy" :disabled="!data.projectId" :title="studioRunning ? t`停止 Studio` : t`Studio`" :aria-label="studioRunning ? t`停止 Studio` : t`Studio`" @click.stop="toggleStudio">{{ t`Studio` }}</el-button>
      <el-button v-if="videoPreviewUrl && stillPreviewUrl" :icon="IconVideo" text :type="displayKind === 'video' ? 'primary' : undefined" :aria-pressed="displayKind === 'video'" :title="t`预览视频`" :aria-label="t`预览视频`" @click.stop="previewMode = 'video'" />
      <el-button v-if="videoPreviewUrl && stillPreviewUrl" :icon="IconPhoto" text :type="displayKind === 'still' ? 'primary' : undefined" :aria-pressed="displayKind === 'still'" :title="t`预览帧`" :aria-label="t`预览帧`" @click.stop="previewMode = 'still'" />
    </template>
    <template #topRightActions>
      <el-dropdown trigger="click" placement="bottom-end" :disabled="busy || !player?.ready || player?.capturing" @command="player?.captureFrame($event)">
        <el-button :icon="IconPhotoScan" :loading="player?.capturing" :disabled="busy || !player?.ready || player?.capturing" text :title="t`截取视频帧`" :aria-label="t`截取视频帧`" />
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="current" :icon="IconPhotoScan">截取当前帧</el-dropdown-item>
            <el-dropdown-item command="first" :icon="IconPlayerSkipBack">截取首帧</el-dropdown-item>
            <el-dropdown-item command="last" :icon="IconPlayerSkipForward">截取尾帧</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </template>
    <mediaNodePreview v-model:resolution="resolution" :src="displayUrl" class="videoContent nopan">
      <videoPlayer
        v-if="displayKind === 'video' && videoPreviewUrl"
        :key="outputIdentityKey"
        ref="player"
        :src="videoPreviewUrl"
        preload="metadata"
        @loadedmetadata="onVideoMetadata" />
      <img
        v-else-if="displayKind === 'still' && stillPreviewUrl"
        ref="stillImage"
        :key="outputIdentityKey"
        :src="stillPreviewUrl"
        class="stillPreview"
        alt=""
        draggable="false"
        @load="onImageLoad" />
      <div v-else class="videoEmpty" role="img" aria-label="暂无渲染输出">
        <IconLayoutGrid :size="48" stroke="1.25" aria-hidden="true" />
      </div>
      <div v-if="busy" class="renderProgress nopan" role="status">
        <el-progress :percentage="progress" :showText="false" />
        <span v-if="statusText">{{ statusText }}</span>
      </div>
    </mediaNodePreview>
  </nodeSkeleton>
  <el-image-viewer v-if="stillViewerVisible && stillPreviewUrl" :urlList="[stillPreviewUrl]" teleported @close="stillViewerVisible = false" />
</template>
<script setup lang="ts">
import { computed, nextTick as nextTickRef, onScopeDispose, ref, shallowRef, watch } from "vue";
import { ElButton, ElDropdown, ElDropdownMenu, ElDropdownItem, ElImageViewer, ElMessage, ElProgress } from "element-plus";
import { IconDeviceDesktop, IconLayoutGrid, IconPlayerPlay, IconPlayerStop, IconPhoto, IconPhotoScan, IconPlayerSkipBack, IconPlayerSkipForward, IconVideo } from "@tabler/icons-vue";
import mediaNodePreview from "@toonflow/node-shared/mediaNodePreview";
import videoPlayer from "@toonflow/node-video/videoPlayer";
import { t } from "@toonflow/i18n/vue";
import { nodeSkeleton, nodeTools, useNode, useNodeInputs, z, type NodeInputValue } from "@toonflow/nodes-scaffold/runtime";
import { showNodeError } from "@toonflow/node-shared/showNodeError";
import { computeNativeSetupMissing, nativeSetupSatisfied, requestNativeExecutionSetup } from "@toonflow/node-shared/mediaCommands";

defineOptions({
  inheritAttrs: false,
  icon: IconLayoutGrid,
  handles: [
    { id: "in", type: "target", dataType: ["STRING", "IMAGE", "AUDIO", "VIDEO", "FILE"], label: "输入" },
    { id: "video", type: "source", dataType: "VIDEO", label: "片段视频" },
    { id: "still", type: "source", dataType: "IMAGE", label: "渲染帧" },
    { id: "manifest", type: "source", dataType: "FILE", label: "项目清单" },
  ],
});

type RemotionNodeData = {
  projectId: string;
  clipId: string;
  propsText: string;
  mode: "nativeWorkspace" | "trustedHost";
  lastJobId?: string;
  lastKind?: "media" | "still";
  /** Existing render adopted without regenerating (CREATIVE-1b). */
  adoptedPath?: string;
  adoptedKind?: "media" | "still";
  adoptedClipId?: string;
  frame?: number;
  bindingNames?: Record<string, string>;
};

interface ClipInfo { id: string; width: number; height: number; fps: number; durationInFrames: number }
interface ProjectInfo { id: string; name: string; clips: ClipInfo[]; revision?: string; renders?: { clipId: string; revision: string; outputPath: string; status: string; kind?: string }[] }

const { id, node, nodeProps, outputs, nodeEvent, files, updateNodeInternals } = useNode({ label: "Remotion Clip" });
const data = computed(() => node.data as unknown as RemotionNodeData);
data.value.projectId ??= "main";
data.value.clipId ??= "";
data.value.propsText ??= "{}";
data.value.mode ??= "nativeWorkspace";

const clips = ref<ClipInfo[]>([]);
const loadedProjectId = ref("");
const projectRevision = ref("");
const busy = ref(false);
const progress = ref(0);
const statusText = ref("");
const errorText = ref("");
const activeJobId = ref<string | undefined>(data.value.lastJobId);
const studioRunning = ref(false);
const studioUrl = ref("");
const studioBusy = ref(false);
let pollTimer: ReturnType<typeof setInterval> | undefined;
let directoryCache: string | undefined;

const projectInfo = ref<ProjectInfo | undefined>(undefined);

const inputs = useNodeInputs();
const connectedInputs = shallowRef<NodeInputValue[]>([]);
nodeEvent.on("input:in", values => { connectedInputs.value = values; });
void inputs;

// ACT (ELV-1 §A1): las entradas conectadas se resuelven a props explícitas con
// nombres de parámetro editables por conexión; nunca son puertos decorativos.
interface InputBinding { key: string; dataType: string; display: string; value: unknown; propName: string }
const defaultPropName = (dataType: string, index: number) => dataType === "STRING" ? (index === 0 ? "text" : `text${index + 1}`)
  : dataType === "IMAGE" ? (index === 0 ? "imageRef" : `imageRef${index + 1}`)
  : dataType === "AUDIO" ? (index === 0 ? "audioRef" : `audioRef${index + 1}`)
  : dataType === "VIDEO" ? (index === 0 ? "videoRef" : `videoRef${index + 1}`)
  : (index === 0 ? "fileRef" : `fileRef${index + 1}`);
// CREATIVE-1c: binding names live in a LOCAL ref. The previous shape was a
// reactive cycle: the computed read data.bindingNames and a deep watcher on
// the computed wrote a fresh bindingNames object into node data, dirtying
// the computed again (with the host re-emitting inputs after each persist,
// this saturated the UI thread on mount — "Maximum recursive updates
// exceeded"). Now: the computed reads only local state; synchronization
// runs on input changes (never on the computed itself) and persists to
// node data only when the serialized names actually change.
const bindingNamesState = ref<Record<string, string>>({ ...(data.value.bindingNames ?? {}) });
function persistBindingNames() {
  const next = { ...bindingNamesState.value };
  if (JSON.stringify(next) !== JSON.stringify(data.value.bindingNames ?? {})) data.value.bindingNames = next;
}
function bindingDescriptor(input: NodeInputValue, i: number, counts: Record<string, number>): InputBinding {
  const dataType = Array.isArray(input.dataType) ? (input.dataType[0] ?? "FILE") : input.dataType;
  const value = input.value as { url?: unknown } | string | undefined;
  const display = typeof value === "string" ? value : typeof value?.url === "string" ? value.url : String(dataType);
  const index = counts[dataType] ?? 0;
  counts[dataType] = index + 1;
  const key = `${input.source}:${input.sourceHandle}:${i}`;
  const isTiming = dataType === "FILE" && display.endsWith(".timing.json");
  const fallback = isTiming ? "timingRef" : defaultPropName(dataType, index);
  return { key, dataType, display, value, propName: bindingNamesState.value[key] ?? fallback };
}
const bindings = computed<InputBinding[]>(() => {
  const counts: Record<string, number> = {};
  return connectedInputs.value.map((input, i) => bindingDescriptor(input, i, counts));
});
watch(connectedInputs, inputs => {
  const counts: Record<string, number> = {};
  const keys = new Set<string>();
  let changed = false;
  for (const [i, input] of inputs.entries()) {
    const descriptor = bindingDescriptor(input, i, counts);
    keys.add(descriptor.key);
    if (bindingNamesState.value[descriptor.key] === undefined) {
      bindingNamesState.value = { ...bindingNamesState.value, [descriptor.key]: descriptor.propName };
      changed = true;
    }
  }
  for (const key of Object.keys(bindingNamesState.value)) {
    if (!keys.has(key)) {
      const next = { ...bindingNamesState.value };
      delete next[key];
      bindingNamesState.value = next;
      changed = true;
    }
  }
  if (changed) persistBindingNames();
});
function setBindingName(key: string, value: string) {
  if (bindingNamesState.value[key] === value) return;
  bindingNamesState.value = { ...bindingNamesState.value, [key]: value };
  persistBindingNames();
}
function bindingProps(): { props: Record<string, unknown>; assetRefs: string[]; timingPath?: string } {
  const props: Record<string, unknown> = {};
  const assetRefs: string[] = [];
  let timingPath: string | undefined;
  for (const binding of bindings.value) {
    const raw = typeof binding.value === "string" ? binding.value : (binding.value as { url?: unknown })?.url;
    if (typeof raw !== "string") continue;
    props[binding.propName] = raw;
    if (!raw.startsWith("http://") && !raw.startsWith("https://")) assetRefs.push(raw);
    if (binding.propName === "timingRef" && raw.endsWith(".timing.json")) timingPath = raw;
  }
  if (assetRefs.length) props.assetRefs = assetRefs;
  return { props, assetRefs, timingPath };
}

async function workspaceDirectory(): Promise<string> {
  directoryCache ??= (await files.getWorkspaceFiles().list("")).directory;
  return directoryCache;
}

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: { "x-toonflow-workspace": "1", "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const body = await response.json().catch(() => null) as { code?: number; data?: T; message?: string } | null;
  if (!response.ok || !body || body.code !== 200) throw new Error(body?.message ?? `请求失败 (${response.status})`);
  return body.data as T;
}

function showError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error);
  errorText.value = message;
  showNodeError(error, t`Remotion 操作失败`);
}

// REM-UX-1: standard media presentation (same shell/player as Video and
// Video Generation nodes). The preview consumes the node's REAL outputs:
// a video/still output only shows when it belongs to the currently bound
// composition (registry latest render for this clip, or an explicit
// adoption for this clip — see loadProjectInner identity resolution).
const player = ref<InstanceType<typeof videoPlayer>>();
const stillImage = ref<HTMLImageElement>();
const resolution = ref("");
const decodedAspect = ref(0);
const decodedAspectKey = ref("");
const stillViewerVisible = ref(false);
const previewMode = ref<"video" | "still">("video");
const videoFile = computed(() => outputs.value.video?.dataType === "VIDEO" ? outputs.value.video.value : undefined);
const stillFile = computed(() => outputs.value.still?.dataType === "IMAGE" ? outputs.value.still.value : undefined);
const videoPreviewUrl = files.useFileUrl(videoFile, error => showError(error));
const stillPreviewUrl = files.useFileUrl(stillFile, error => showError(error));
const displayKind = computed<"video" | "still">(() => previewMode.value === "still" && stillPreviewUrl.value ? "still" : videoPreviewUrl.value ? "video" : "still");
const displayUrl = computed(() => displayKind.value === "video" ? videoPreviewUrl.value : stillPreviewUrl.value);
const activeOutputFile = computed(() => displayKind.value === "video" ? videoFile.value : stillFile.value);
const boundClip = computed(() => loadedProjectId.value === data.value.projectId ? clips.value.find(clip => clip.id === data.value.clipId) : undefined);
const provisionalAspect = computed(() => {
  const clip = boundClip.value;
  const aspect = clip && clip.width > 0 && clip.height > 0 ? clip.width / clip.height : 0;
  return Number.isFinite(aspect) && aspect > 0 ? aspect : 0;
});
const outputIdentityKey = computed(() => `${data.value.projectId}:${data.value.clipId}:${displayKind.value}:${activeOutputFile.value?.url ?? ""}:${displayUrl.value}`);
const activeMediaAspect = computed(() => {
  if (!displayUrl.value) return 0;
  if (decodedAspectKey.value === outputIdentityKey.value && decodedAspect.value > 0) return decodedAspect.value;
  return provisionalAspect.value;
});
watch(outputIdentityKey, () => {
  decodedAspect.value = 0;
  decodedAspectKey.value = "";
}, { flush: "sync" });
function matchesMediaSource(element: HTMLVideoElement | HTMLImageElement, expectedSrc: string) {
  if (!expectedSrc) return false;
  const resolvedExpected = new URL(expectedSrc, document.baseURI).href;
  return element.currentSrc
    ? element.currentSrc === resolvedExpected
    : element.getAttribute("src") === expectedSrc;
}
const onVideoMetadata = computed(() => {
  const boundKey = outputIdentityKey.value;
  return (event: Event) => { void resizeVideo(event, boundKey); };
});
const onImageLoad = computed(() => {
  const boundKey = outputIdentityKey.value;
  return (event: Event) => { void resizeImage(event, boundKey); };
});
async function resizeVideo(event: Event, expectedKey: string) {
  if (expectedKey !== outputIdentityKey.value) return;
  const video = event.currentTarget as HTMLVideoElement | null;
  const currentPlayer = player.value;
  if (!video || !currentPlayer || !(currentPlayer.$el instanceof Element) || !currentPlayer.$el.contains(video)) return;
  if (!matchesMediaSource(video, currentPlayer.previewSrc)) return;
  if (!video.videoWidth || !video.videoHeight) return;
  decodedAspect.value = video.videoWidth / video.videoHeight;
  decodedAspectKey.value = expectedKey;
  await nextTickRef();
  updateNodeInternals();
}
async function resizeImage(event: Event, expectedKey: string) {
  if (expectedKey !== outputIdentityKey.value) return;
  const img = event.currentTarget as HTMLImageElement | null;
  if (!img || img !== stillImage.value) return;
  if (!matchesMediaSource(img, stillPreviewUrl.value)) return;
  if (!img.naturalWidth || !img.naturalHeight) return;
  decodedAspect.value = img.naturalWidth / img.naturalHeight;
  decodedAspectKey.value = expectedKey;
  await nextTickRef();
  updateNodeInternals();
}
function openFullscreen() {
  if (displayKind.value === "video") player.value?.enterFullscreen();
  else if (stillPreviewUrl.value) stillViewerVisible.value = true;
}

let loadProjectPromise: Promise<ProjectInfo> | undefined;
function loadProject(): Promise<ProjectInfo> {
  // One in-flight load at a time: mount, clip changes and tool calls often
  // coincide; duplicate concurrent loads only churn outputs/state.
  loadProjectPromise ??= loadProjectInner().finally(() => { loadProjectPromise = undefined; });
  return loadProjectPromise;
}

async function loadProjectInner(): Promise<ProjectInfo> {
  try {
    const requestedProjectId = data.value.projectId;
    const directory = await workspaceDirectory();
    const { project } = await api<{ project: ProjectInfo }>("/api/remotion/getProject?" + new URLSearchParams({ directory, project: requestedProjectId }));
    projectInfo.value = project;
    clips.value = project.clips ?? [];
    loadedProjectId.value = requestedProjectId;
    projectRevision.value = project.revision ?? "";
    if (!clips.value.some(clip => clip.id === data.value.clipId) && clips.value[0]) data.value.clipId = clips.value[0].id;
    outputs.value.manifest = { dataType: "FILE", value: { url: `remotion/${data.value.projectId}/production.json`, mimeType: "application/json" } };
    // REM-UX-1 §F + CREATIVE-1b: outputs are resolved from the CURRENT
    // composition's identity — latest succeeded registry render for this
    // clipId, or an explicit adoption made for this clip (adoptRender).
    // An output belonging to another composition (previous clipId) is
    // never shown as current: mismatched outputs are cleared. Assignments
    // happen only when the path differs (no host-sync churn, CREATIVE-1c).
    {
      const adoptedMatches = !!data.value.adoptedPath && (!data.value.adoptedClipId || data.value.adoptedClipId === data.value.clipId);
      const renders = [...(project.renders ?? [])].reverse().filter(record => record.clipId === data.value.clipId && record.status === "succeeded");
      const latestVideo = renders.find(record => record.kind !== "still");
      const latestStill = renders.find(record => record.kind === "still");
      const expectedVideo = adoptedMatches && (data.value.adoptedKind ?? "media") !== "still" ? data.value.adoptedPath : latestVideo?.outputPath;
      const expectedStill = adoptedMatches && data.value.adoptedKind === "still" ? data.value.adoptedPath : latestStill?.outputPath;
      const currentVideoUrl = (outputs.value.video?.value as { url?: string } | undefined)?.url;
      const currentStillUrl = (outputs.value.still?.value as { url?: string } | undefined)?.url;
      if (expectedVideo) {
        if (currentVideoUrl !== expectedVideo) outputs.value.video = { dataType: "VIDEO", value: { url: expectedVideo, mimeType: "video/mp4" } };
      } else if (currentVideoUrl) outputs.value.video = undefined;
      if (expectedStill) {
        if (currentStillUrl !== expectedStill) outputs.value.still = { dataType: "IMAGE", value: { url: expectedStill, mimeType: "image/png" } };
      } else if (currentStillUrl) outputs.value.still = undefined;
    }
    return project;
  } finally { /* load settled */ }
}

function parseProps(): Record<string, unknown> {
  const parsed = JSON.parse(data.value.propsText || "{}") as unknown;
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Props 必须是 JSON 对象");
  return parsed as Record<string, unknown>;
}

async function startRender(kind: "media" | "still", frame?: number) {
  errorText.value = "";
  statusText.value = "";
  busy.value = true;
  progress.value = 0;
  try {
    const directory = await workspaceDirectory();
    const bound = bindingProps();
    const { job } = await api<{ job: { id: string } }>("/api/remotion/renderClip", {
      method: "POST",
      body: JSON.stringify({ directory, project: data.value.projectId, clip: data.value.clipId, kind, frame, inputProps: { ...parseProps(), ...bound.props }, assetRefs: bound.assetRefs, timingPath: bound.timingPath, mode: data.value.mode }),
    });
    activeJobId.value = job.id;
    data.value.lastJobId = job.id;
    data.value.lastKind = kind;
    if (kind === "still") data.value.frame = frame ?? 0;
    startPolling();
  } catch (error) {
    busy.value = false;
    showError(error);
    // CREATIVE-1c §F: an unauthorized/missing environment never freezes or
    // blocks node creation; offer assisted setup and retry this render once
    // after configuration (the attempt never started a job).
    // Adjustment 3/4: bind the setup request to this node/operation and
    // remember it ONLY when no job ever started (activeJobId unset).
    if (!activeJobId.value) {
      const requestId = requestNativeExecutionSetup(error, { workspace: directoryCache, nodeId: id, operation: "remotionRender", requiredTools: ["node"] });
      if (requestId) pendingRetryRender.value = { kind, frame, requestId };
    }
  }
}

const pendingRetryRender = ref<{ kind: "media" | "still"; frame?: number; requestId: string } | undefined>(undefined);
async function nativeRenderReady(): Promise<boolean> {
  // Adjustment 4: resume only after revalidating THIS operation's required
  // tools against fresh discovery — not merely because some other
  // permission list happens to be empty.
  try {
    const directory = directoryCache ?? await workspaceDirectory();
    const { environment } = await api<{ environment: Parameters<typeof computeNativeSetupMissing>[0] }>(
      "/api/nativeExecution/environment?" + new URLSearchParams({ workspace: directory, recheck: "1" }));
    return nativeSetupSatisfied(computeNativeSetupMissing(environment, ["node"]));
  } catch { return false; }
}
function onNativeSetupConfigured(event: Event) {
  const detail = (event as CustomEvent<{ requestId?: string }>).detail;
  const retry = pendingRetryRender.value;
  if (!retry || detail?.requestId !== retry.requestId) return;
  pendingRetryRender.value = undefined;
  if (busy.value) return;
  void nativeRenderReady().then(ready => { if (ready && !busy.value) void startRender(retry.kind, retry.frame); });
}
function onNativeSetupCancelled(event: Event) {
  const detail = (event as CustomEvent<{ requestId?: string }>).detail;
  if (pendingRetryRender.value && detail?.requestId === pendingRetryRender.value.requestId) pendingRetryRender.value = undefined;
}
window.addEventListener("toonflow:native-setup-configured", onNativeSetupConfigured);
window.addEventListener("toonflow:native-setup-cancelled", onNativeSetupCancelled);
onScopeDispose(() => {
  window.removeEventListener("toonflow:native-setup-configured", onNativeSetupConfigured);
  window.removeEventListener("toonflow:native-setup-cancelled", onNativeSetupCancelled);
});

function startPolling() {
  stopPolling();
  pollTimer = setInterval(() => { void pollStatus().catch(() => undefined); }, 2000);
}

function stopPolling() {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = undefined; }
}

async function pollStatus() {
  if (!activeJobId.value) return;
  const directory = await workspaceDirectory();
  const { status } = await api<{ status: { job: { status: string; outputs?: { path: string; exists: boolean }[] }; stdoutTail?: string } }>(
    "/api/remotion/renderStatus?" + new URLSearchParams({ directory, jobId: activeJobId.value, project: data.value.projectId }));
  const tail = `${status.stdoutTail ?? ""}`;
  const match = tail.match(/PROGRESS (\d+)/g);
  if (match?.length) progress.value = Number(match.at(-1)?.split(" ")[1] ?? progress.value);
  const jobStatus = status.job.status;
  statusText.value = `${jobStatus}${progress.value ? ` · ${progress.value}%` : ""}`;
  if (["succeeded", "failed", "cancelled", "interrupted"].includes(jobStatus)) {
    stopPolling();
    busy.value = false;
    progress.value = jobStatus === "succeeded" ? 100 : progress.value;
    const output = status.job.outputs?.[0];
    if (jobStatus === "succeeded" && output?.exists) {
      // A fresh successful render supersedes any earlier explicit adoption.
      data.value.adoptedPath = undefined;
      data.value.adoptedKind = undefined;
      data.value.adoptedClipId = undefined;
      if (data.value.lastKind === "still") outputs.value.still = { dataType: "IMAGE", value: { url: output.path, mimeType: "image/png" } };
      else outputs.value.video = { dataType: "VIDEO", value: { url: output.path, mimeType: "video/mp4" } };
      statusText.value = `${jobStatus} · ${output.path}`;
      await loadProject().catch(() => undefined);
    } else if (jobStatus !== "succeeded") {
      errorText.value = jobStatus === "cancelled" ? t`渲染已取消` : `${jobStatus}`;
    }
    activeJobId.value = undefined;
  }
}

async function cancelActive() {
  if (!activeJobId.value) return;
  try {
    const directory = await workspaceDirectory();
    await api("/api/remotion/cancelRender", { method: "POST", body: JSON.stringify({ directory, jobId: activeJobId.value, project: data.value.projectId }) });
    statusText.value = t`正在取消…`;
  } catch (error) { showError(error); }
}

async function toggleStudio() {
  studioBusy.value = true;
  try {
    const directory = await workspaceDirectory();
    if (studioRunning.value) {
      await api("/api/remotion/studioStop", { method: "POST", body: JSON.stringify({ directory, project: data.value.projectId }) });
      studioRunning.value = false;
      studioUrl.value = "";
    } else {
      const { studio } = await api<{ studio: { url: string; port: number } }>("/api/remotion/studioStart", {
        method: "POST",
        body: JSON.stringify({ directory, project: data.value.projectId, mode: data.value.mode }),
      });
      studioRunning.value = true;
      studioUrl.value = studio.url;
      ElMessage.success(`${t`Studio 已启动`}: ${studio.url}`);
    }
  } catch (error) { showError(error); }
  finally { studioBusy.value = false; }
}

// REM-UX-1: project deletion is no longer a permanent node control. The
// server route remains available; destructive project removal is not part
// of the standard media-node surface.

watch(() => data.value.lastJobId, jobId => {
  if (jobId && jobId === activeJobId.value) { busy.value = true; startPolling(); }
}, { immediate: true });

onScopeDispose(stopPolling);
void loadProject().catch(() => undefined);

nodeTools.register({
  name: "getClipConfig",
  description: "读取当前 Remotion Clip 节点配置与该项目下全部 clip 注册表",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    const project = await loadProject().catch(() => projectInfo.value);
    return { projectId: data.value.projectId, clipId: data.value.clipId, mode: data.value.mode, propsText: data.value.propsText, revision: projectRevision.value, clips: clips.value, lastJobId: activeJobId.value, adoptedPath: data.value.adoptedPath, adoptedKind: data.value.adoptedKind, adoptedClipId: data.value.adoptedClipId, bindings: bindings.value.map(binding => ({ key: binding.key, propName: binding.propName, dataType: binding.dataType, display: binding.display })), outputs: outputs.value, project };
  },
});
nodeTools.register({
  name: "setClipConfig",
  description: "设置项目、clip、输入 Props(JSON) 与执行模式（不自动渲染）",
  parameters: z.strictObject({ projectId: z.string().min(1).optional(), clipId: z.string().min(1).optional(), propsText: z.string().max(20000).optional(), bindingNames: z.record(z.string(), z.string()).optional(), mode: z.enum(["nativeWorkspace", "trustedHost"]).optional() }),
  async execute(args, { signal }) {
    signal?.throwIfAborted();
    if (args.projectId && args.projectId !== data.value.projectId) {
      data.value.projectId = args.projectId;
      data.value.adoptedPath = undefined;
      data.value.adoptedKind = undefined;
      data.value.adoptedClipId = undefined;
    }
    if (args.clipId && args.clipId !== data.value.clipId) {
      data.value.clipId = args.clipId;
      // The previous clip's adoption must never pose as this clip's output.
      data.value.adoptedPath = undefined;
      data.value.adoptedKind = undefined;
      data.value.adoptedClipId = undefined;
    }
    if (args.propsText !== undefined) data.value.propsText = args.propsText;
    if (args.bindingNames) {
      for (const [key, propName] of Object.entries(args.bindingNames)) setBindingName(key, propName);
    }
    if (args.mode) data.value.mode = args.mode;
    await loadProject().catch(() => undefined);
    return { projectId: data.value.projectId, clipId: data.value.clipId, mode: data.value.mode, clips: clips.value, bindings: bindings.value.map(binding => ({ key: binding.key, propName: binding.propName })) };
  },
});
nodeTools.register({
  name: "renderClip",
  description: "渲染当前 clip 为视频（后台工作，返回 jobId 后轮询 getRenderStatus）",
  parameters: z.strictObject({ props: z.record(z.string(), z.unknown()).optional(), mode: z.enum(["nativeWorkspace", "trustedHost"]).optional() }),
  async execute(args, { signal }) {
    signal?.throwIfAborted();
    if (args.props) data.value.propsText = JSON.stringify(args.props);
    if (args.mode) data.value.mode = args.mode;
    await startRender("media");
    return { jobId: activeJobId.value, clipId: data.value.clipId, projectId: data.value.projectId };
  },
});
nodeTools.register({
  name: "renderStill",
  description: "渲染当前 clip 的单帧 still 图片",
  parameters: z.strictObject({ frame: z.number().int().nonnegative().default(0), props: z.record(z.string(), z.unknown()).optional(), mode: z.enum(["nativeWorkspace", "trustedHost"]).optional() }),
  async execute(args, { signal }) {
    signal?.throwIfAborted();
    if (args.props) data.value.propsText = JSON.stringify(args.props);
    if (args.mode) data.value.mode = args.mode;
    await startRender("still", args.frame);
    return { jobId: activeJobId.value, clipId: data.value.clipId, frame: args.frame };
  },
});
nodeTools.register({
  name: "adoptRender",
  description: "采用工作区中已有的渲染文件（例如 nativeRun 生成的 still/视频）作为当前片段输出，无需重新渲染、不复制文件；采用后输出端口立即可连接下游",
  parameters: z.strictObject({ path: z.string().min(1), kind: z.enum(["media", "still"]).optional() }),
  async execute(args, { signal }) {
    signal?.throwIfAborted();
    if (!data.value.clipId) throw new Error(t`未绑定片段，无法采用渲染`);
    const path = args.path.replaceAll("\\", "/");
    const ext = path.split(".").at(-1)?.toLowerCase() ?? "";
    const kind = args.kind ?? (["png", "jpg", "jpeg", "webp"].includes(ext) ? "still" : "media");
    // Verify the file really exists in the workspace (never fabricate an output port).
    const slash = path.lastIndexOf("/");
    const dir = slash >= 0 ? path.slice(0, slash) : "";
    const base = slash >= 0 ? path.slice(slash + 1) : path;
    const { entries } = await files.getWorkspaceFiles().list(dir);
    if (!entries.some(entry => entry.name === base && entry.type === "file")) {
      throw new Error(`${t`工作区中未找到采用文件`}：${path}`);
    }
    data.value.adoptedPath = path;
    data.value.adoptedKind = kind;
    data.value.adoptedClipId = data.value.clipId;
    if (kind === "still") outputs.value.still = { dataType: "IMAGE", value: { url: path, mimeType: "image/png" } };
    else outputs.value.video = { dataType: "VIDEO", value: { url: path, mimeType: "video/mp4" } };
    statusText.value = `${t`已采用现有渲染`} · ${path}`;
    return { adopted: true, path, kind, clipId: data.value.clipId, projectId: data.value.projectId };
  },
});
nodeTools.register({
  name: "getRenderStatus",
  description: "查询当前/最近渲染工作的状态；成功后输出端口已写入产物路径",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    await pollStatus().catch(() => undefined);
    return { jobId: activeJobId.value ?? data.value.lastJobId, busy: busy.value, status: statusText.value, error: errorText.value || undefined, outputs: outputs.value, revision: projectRevision.value };
  },
});
nodeTools.register({
  name: "cancelRender",
  description: "取消正在进行的渲染工作",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    await cancelActive();
    return { cancelling: activeJobId.value };
  },
});
nodeTools.register({
  name: "studioStart",
  description: "启动该 Remotion 项目的 Studio 预览（localhost），返回 URL",
  parameters: z.strictObject({ mode: z.enum(["nativeWorkspace", "trustedHost"]).optional() }),
  async execute(args, { signal }) {
    signal?.throwIfAborted();
    if (args.mode) data.value.mode = args.mode;
    if (!studioRunning.value) await toggleStudio();
    return { running: studioRunning.value, url: studioUrl.value };
  },
});
nodeTools.register({
  name: "studioStop",
  description: "停止 Studio 预览并清理其进程",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    if (studioRunning.value) await toggleStudio();
    return { running: studioRunning.value };
  },
});
</script>

<style lang="scss" scoped>
.videoContent {
  .nodeSkeleton.resized & {
    height: 100%;
    min-height: 0;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    --nodeMediaHeight: 100%;

    .videoEmpty { min-height: 0; height: 100%; }
  }

  position: relative;
  display: grid;
  place-items: center;
  min-height: 144px;
  overflow: hidden;
  border-radius: var(--el-border-radius-base);

  .stillPreview {
    display: block;
    width: 100%;
    height: var(--nodeMediaHeight, auto);
    max-height: var(--nodeMediaHeight, 240px);
    object-fit: contain;
    border-radius: var(--el-border-radius-base);
    pointer-events: none;
  }

  .videoEmpty {
    display: grid;
    place-items: center;
    min-height: 144px;
    color: var(--el-text-color-placeholder);
  }

  // The last valid output stays visible during a re-render of the same
  // composition (REM-UX-1 §F); progress is only an overlay.
  .renderProgress {
    position: absolute;
    left: 8px;
    right: 8px;
    bottom: 8px;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 6px 10px;
    border-radius: var(--el-border-radius-base);
    background: color-mix(in srgb, var(--el-bg-color-overlay) 85%, transparent);
    color: var(--el-text-color-primary);
    font-size: 12px;

    .el-progress { flex: 1; min-width: 0; }
    span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  }
}
</style>
