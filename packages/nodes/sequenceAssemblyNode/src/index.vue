<template>
  <nodeSkeleton
    v-bind="nodeProps"
    :titleDetail="resolution"
    :processing="busy"
    :topVisible="node.selected && !busy"
    topWidth="max-content"
    :downloadUrl="previewUrl"
    :downloadName="outputFile?.url.split(/[\\/]/).at(-1)"
    :mediaAspect="activeMediaAspect"
    @fullscreen="player?.enterFullscreen()">
    <template #topActions>
      <el-button :icon="IconPlayerPlay" text :title="t`组装序列`" :aria-label="t`组装序列`" :disabled="busy || !data.clips.length" @click.stop="startAssemble().catch(() => undefined)">{{ t`组装` }}</el-button>
      <el-button v-if="busy && activeJobId" :icon="IconPlayerStop" text :title="t`取消组装`" :aria-label="t`取消组装`" @click.stop="cancelActive">{{ t`取消` }}</el-button>
      <el-button :icon="IconPlus" text :disabled="busy" :title="t`接收已连接输入`" :aria-label="t`接收已连接输入`" @click.stop="adoptInputs">{{ t`接收输入` }}</el-button>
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
    <mediaNodePreview v-model:resolution="resolution" :src="previewUrl" class="videoContent nopan">
      <videoPlayer
        v-if="previewUrl"
        :key="outputIdentityKey"
        ref="player"
        :src="previewUrl"
        preload="metadata"
        @loadedmetadata="onVideoMetadata" />
      <div v-else class="videoEmpty" role="img" aria-label="暂无组装视频">
        <IconLayoutGrid :size="48" stroke="1.25" aria-hidden="true" />
      </div>
      <div v-if="busy" class="renderProgress nopan" role="status">
        <el-progress :percentage="progress" :showText="false" />
        <span v-if="statusText">{{ statusText }}</span>
      </div>
    </mediaNodePreview>
  </nodeSkeleton>
</template>

<script setup lang="ts">
import { computed, nextTick, onScopeDispose, ref, shallowRef, watch } from "vue";
import { ElButton, ElDropdown, ElDropdownMenu, ElDropdownItem, ElProgress } from "element-plus";
import { IconLayoutGrid, IconPlayerPlay, IconPlayerStop, IconPhotoScan, IconPlayerSkipBack, IconPlayerSkipForward, IconPlus } from "@tabler/icons-vue";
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
    { id: "in", type: "target", dataType: ["VIDEO", "IMAGE"], label: "片段输入" },
    { id: "video", type: "source", dataType: "VIDEO", label: "组装视频" },
    { id: "timing", type: "source", dataType: "FILE", label: "时序图" },
    { id: "audio", type: "source", dataType: "AUDIO", label: "分离音频" },
  ],
});

type ClipTransition = "cut" | "fade" | "fadeblack" | "fadewhite" | "wipeleft" | "wiperight" | "smoothleft" | "smoothright" | "circleopen";
interface SequenceClip {
  path: string;
  trimStartSeconds?: number;
  trimEndSeconds?: number;
  transitionOut?: ClipTransition;
  transitionDurationSeconds?: number;
  audioOffsetSeconds?: number;
}
type SequenceNodeData = {
  clips: SequenceClip[];
  outputPath: string;
  width?: number;
  height?: number;
  fps?: number;
  transition: "cut" | "xfade";
  transitionDurationSeconds?: number;
  audioPolicy: "retain" | "mute" | "separate";
  mode: "nativeWorkspace" | "trustedHost";
  lastJobId?: string;
};

const { id, node, nodeProps, outputs, nodeEvent, files, updateNodeInternals } = useNode({ label: "Sequence Assembly" });
const data = computed(() => node.data as unknown as SequenceNodeData);
data.value.clips ??= [];
data.value.outputPath ??= "exports/sequence.mp4";
data.value.transition ??= "cut";
data.value.audioPolicy ??= "retain";
data.value.mode ??= "nativeWorkspace";

const busy = ref(false);
const progress = ref(0);
const statusText = ref("");
const errorText = ref("");
const activeJobId = ref<string | undefined>(data.value.lastJobId);
const connectedInputs = shallowRef<Array<NodeInputValue & { value: { url: string; mimeType: string } }>>([]);
let pollTimer: ReturnType<typeof setInterval> | undefined;
let directoryCache: string | undefined;

// REM-UX-1: standard media presentation (same shell/player as Video
// Node). Sequence organization stays with the agent tools (setSequence);
// there is no in-node editing form.
const player = ref<InstanceType<typeof videoPlayer>>();
const resolution = ref("");
const decodedAspect = ref(0);
const decodedAspectKey = ref("");
const outputFile = computed(() => outputs.value.video?.dataType === "VIDEO" ? outputs.value.video.value : undefined);
const previewUrl = files.useFileUrl(outputFile, error => showError(error));
const provisionalAspect = computed(() => {
  const width = data.value.width;
  const height = data.value.height;
  const aspect = typeof width === "number" && typeof height === "number" && width > 0 && height > 0 ? width / height : 0;
  return Number.isFinite(aspect) && aspect > 0 ? aspect : 0;
});
const outputIdentityKey = computed(() => `${data.value.outputPath}:${outputFile.value?.url ?? ""}:${previewUrl.value}`);
const activeMediaAspect = computed(() => {
  if (!previewUrl.value) return 0;
  if (decodedAspectKey.value === outputIdentityKey.value && decodedAspect.value > 0) return decodedAspect.value;
  return provisionalAspect.value;
});
watch(outputIdentityKey, () => {
  decodedAspect.value = 0;
  decodedAspectKey.value = "";
}, { flush: "sync" });
function matchesMediaSource(element: HTMLVideoElement, expectedSrc: string) {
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
async function resizeVideo(event: Event, expectedKey: string) {
  if (expectedKey !== outputIdentityKey.value) return;
  const video = event.currentTarget as HTMLVideoElement | null;
  const currentPlayer = player.value;
  if (!video || !currentPlayer || !(currentPlayer.$el instanceof Element) || !currentPlayer.$el.contains(video)) return;
  if (!matchesMediaSource(video, currentPlayer.previewSrc)) return;
  if (!video.videoWidth || !video.videoHeight) return;
  decodedAspect.value = video.videoWidth / video.videoHeight;
  decodedAspectKey.value = expectedKey;
  await nextTick();
  updateNodeInternals();
}
function clearAssembledOutputs() {
  outputs.value.video = undefined;
  outputs.value.timing = undefined;
  outputs.value.audio = undefined;
}

const inputs = useNodeInputs();
nodeEvent.on("input:in", values => {
  connectedInputs.value = values.filter((item): item is NodeInputValue & { value: { url: string; mimeType: string } } =>
    !!item.value && item.dataType === "VIDEO" && "url" in item.value && typeof (item.value as { url: unknown }).url === "string");
});
void inputs;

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
  errorText.value = error instanceof Error ? error.message : String(error);
  showNodeError(error, t`序列组装失败`);
}

function adoptInputs() {
  let added = false;
  for (const input of connectedInputs.value) {
    if (!data.value.clips.some(clip => clip.path === input.value.url)) {
      data.value.clips.push({ path: input.value.url });
      added = true;
    }
  }
  // The clip list changed: a previously assembled output no longer
  // corresponds to the current sequence identity.
  if (added) clearAssembledOutputs();
}

// MEDIA-OPS-1 §1: resolves with the real jobId ONLY when a job was actually
// created. Authorization/preflight failures (no jobId) reject after the
// usual error surface + assisted-setup dialog handling, so agent tools can
// never report a never-started assembly as initiated.
async function startAssemble(): Promise<string> {
  errorText.value = "";
  statusText.value = "";
  busy.value = true;
  progress.value = 0;
  try {
    const directory = await workspaceDirectory();
    const { job } = await api<{ job: { id: string } }>("/api/sequenceAssembly/assemble", {
      method: "POST",
      body: JSON.stringify({
        directory,
        clips: data.value.clips,
        outputPath: data.value.outputPath,
        width: data.value.width, height: data.value.height, fps: data.value.fps,
        transition: data.value.transition, transitionDurationSeconds: data.value.transitionDurationSeconds,
        audioPolicy: data.value.audioPolicy,
        mode: data.value.mode,
      }),
    });
    activeJobId.value = job.id;
    data.value.lastJobId = job.id;
    startPolling();
    return job.id;
  } catch (error) {
    busy.value = false;
    activeJobId.value = undefined;
    showError(error);
    if (!activeJobId.value) {
      const requestId = requestNativeExecutionSetup(error, { workspace: directoryCache, nodeId: id, operation: "sequenceAssemble", requiredTools: ["node", "ffmpeg", "ffprobe"] });
      if (requestId) pendingRetryAssemble.value = { requestId };
    }
    throw error;
  }
}

const pendingRetryAssemble = ref<{ requestId: string } | undefined>(undefined);
async function nativeAssembleReady(): Promise<boolean> {
  try {
    const directory = directoryCache ?? await workspaceDirectory();
    const { environment } = await api<{ environment: Parameters<typeof computeNativeSetupMissing>[0] }>(
      "/api/nativeExecution/environment?" + new URLSearchParams({ workspace: directory, recheck: "1" }));
    return nativeSetupSatisfied(computeNativeSetupMissing(environment, ["node", "ffmpeg", "ffprobe"]));
  } catch { return false; }
}
function onNativeSetupConfigured(event: Event) {
  const detail = (event as CustomEvent<{ requestId?: string }>).detail;
  const retry = pendingRetryAssemble.value;
  if (!retry || detail?.requestId !== retry.requestId) return;
  pendingRetryAssemble.value = undefined;
  if (busy.value) return;
  void nativeAssembleReady().then(ready => { if (ready && !busy.value) void startAssemble().catch(() => undefined); });
}
function onNativeSetupCancelled(event: Event) {
  const detail = (event as CustomEvent<{ requestId?: string }>).detail;
  if (pendingRetryAssemble.value && detail?.requestId === pendingRetryAssemble.value.requestId) pendingRetryAssemble.value = undefined;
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
    "/api/remotion/renderStatus?" + new URLSearchParams({ directory, jobId: activeJobId.value }));
  const jobStatus = status.job.status;
  statusText.value = jobStatus;
  if (["succeeded", "failed", "cancelled", "interrupted"].includes(jobStatus)) {
    stopPolling();
    busy.value = false;
    progress.value = jobStatus === "succeeded" ? 100 : progress.value;
    const output = status.job.outputs?.[0];
    if (jobStatus === "succeeded" && output?.exists) {
      outputs.value.video = { dataType: "VIDEO", value: { url: output.path, mimeType: "video/mp4" } };
      const timing = status.job.outputs?.find(item => item.path.endsWith(".timing.json"));
      if (timing?.exists) outputs.value.timing = { dataType: "FILE", value: { url: timing.path, mimeType: "application/json" } };
      const separateAudio = status.job.outputs?.find(item => item.path.endsWith(".audio.m4a"));
      if (separateAudio?.exists) outputs.value.audio = { dataType: "AUDIO", value: { url: separateAudio.path, mimeType: "audio/mp4" } };
      statusText.value = `${jobStatus} · ${output.path}`;
    } else if (jobStatus !== "succeeded") {
      const tail = (status.stdoutTail ?? "").split("\n").map(line => line.trim()).filter(Boolean).slice(-3).join(" | ");
      errorText.value = tail ? `${jobStatus}: ${tail}` : jobStatus;
    }
    activeJobId.value = undefined;
  }
}

async function cancelActive() {
  if (!activeJobId.value) return;
  try {
    const directory = await workspaceDirectory();
    await api("/api/remotion/cancelRender", { method: "POST", body: JSON.stringify({ directory, jobId: activeJobId.value }) });
    statusText.value = t`正在取消…`;
  } catch (error) { showError(error); }
}

onScopeDispose(stopPolling);

nodeTools.register({
  name: "getSequence",
  description: "读取序列组装的显式片段顺序、trim、转场与输出路径",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    return { clips: data.value.clips, outputPath: data.value.outputPath, width: data.value.width, height: data.value.height, fps: data.value.fps, transition: data.value.transition, transitionDurationSeconds: data.value.transitionDurationSeconds, audioPolicy: data.value.audioPolicy, mode: data.value.mode, lastJobId: activeJobId.value ?? data.value.lastJobId, outputs: outputs.value };
  },
});
const clipTransitionSchema = z.enum(["cut", "fade", "fadeblack", "fadewhite", "wipeleft", "wiperight", "smoothleft", "smoothright", "circleopen"]);
nodeTools.register({
  name: "setSequence",
  description: "设置显式片段顺序、trim、单镜头转场（transitionOut）与 J/L-cut 音频偏移（audioOffsetSeconds）；不自动组装、不重生成源片段",
  parameters: z.strictObject({
    clips: z.array(z.strictObject({
      path: z.string().min(1),
      trimStartSeconds: z.number().nonnegative().optional(),
      trimEndSeconds: z.number().positive().optional(),
      transitionOut: clipTransitionSchema.optional(),
      transitionDurationSeconds: z.number().positive().max(10).optional(),
      audioOffsetSeconds: z.number().min(-10).max(10).optional(),
    })).min(1),
    outputPath: z.string().min(1).optional(), width: z.number().int().positive().optional(), height: z.number().int().positive().optional(), fps: z.number().positive().optional(),
    transition: z.enum(["cut", "xfade"]).optional(), transitionDurationSeconds: z.number().positive().optional(),
    audioPolicy: z.enum(["retain", "mute", "separate"]).optional(),
    mode: z.enum(["nativeWorkspace", "trustedHost"]).optional(),
  }),
  async execute(args, { signal }) {
    signal?.throwIfAborted();
    const identityChanged = JSON.stringify(data.value.clips) !== JSON.stringify(args.clips)
      || (!!args.outputPath && args.outputPath !== data.value.outputPath);
    data.value.clips = args.clips;
    if (identityChanged) clearAssembledOutputs();
    if (args.outputPath) data.value.outputPath = args.outputPath;
    if (args.width) data.value.width = args.width;
    if (args.height) data.value.height = args.height;
    if (args.fps) data.value.fps = args.fps;
    if (args.transition) data.value.transition = args.transition;
    if (args.transitionDurationSeconds) data.value.transitionDurationSeconds = args.transitionDurationSeconds;
    if (args.audioPolicy) data.value.audioPolicy = args.audioPolicy;
    if (args.mode) data.value.mode = args.mode;
    return { clips: data.value.clips, outputPath: data.value.outputPath, audioPolicy: data.value.audioPolicy };
  },
});
nodeTools.register({
  name: "assemble",
  description: "按已设置顺序组装序列（后台工作）；源片段不重生成，输出视频端口可连接 Soundtrack",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    // Throws the real error (e.g. pending ffmpeg/ffprobe authorization)
    // instead of returning a jobless "started" result.
    const jobId = await startAssemble();
    return { jobId, clips: data.value.clips.length, outputPath: data.value.outputPath };
  },
});
nodeTools.register({
  name: "cancelAssemble",
  description: "取消正在进行的序列组装工作",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    await cancelActive();
    return { cancelling: activeJobId.value };
  },
});
nodeTools.register({
  name: "getAssembleStatus",
  description: "查询组装工作状态；成功后视频输出端口指向组装结果",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    if (activeJobId.value) await pollStatus().catch(() => undefined);
    const jobId = activeJobId.value ?? data.value.lastJobId;
    return {
      jobId,
      busy: busy.value,
      // "not-started" = never obtained a jobId (authorization/preflight);
      // a terminal job failure keeps its status + real error tail above.
      status: !jobId && !busy.value ? "not-started" : statusText.value,
      error: errorText.value || undefined,
      outputs: outputs.value,
    };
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

  .videoEmpty {
    display: grid;
    place-items: center;
    min-height: 144px;
    color: var(--el-text-color-placeholder);
  }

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
