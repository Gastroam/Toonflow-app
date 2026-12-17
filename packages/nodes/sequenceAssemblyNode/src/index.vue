<template>
  <nodeSkeleton v-bind="nodeProps" :processing="busy" :topVisible="node.selected && !busy" topWidth="max-content">
    <template #topActions>
      <el-button :icon="IconPlayerPlay" text :title="t`组装序列`" :aria-label="t`组装序列`" :disabled="busy || !data.clips.length" @click.stop="startAssemble">{{ t`组装` }}</el-button>
      <el-button v-if="busy && activeJobId" :icon="IconPlayerStop" text :title="t`取消组装`" :aria-label="t`取消组装`" @click.stop="cancelActive">{{ t`取消` }}</el-button>
    </template>
    <div class="sequenceContent nopan" :inert="busy">
      <div class="sequenceMeta">
        <span>{{ data.clips.length }} clips · {{ totalSeconds.toFixed(1) }}s</span>
        <el-button size="small" text :icon="IconPlus" :title="t`接收已连接输入`" :aria-label="t`接收已连接输入`" @click.stop="adoptInputs">{{ t`接收输入` }}</el-button>
      </div>
      <div v-for="(clip, index) in data.clips" :key="index" class="clipRow">
        <el-tag size="small">{{ index + 1 }}</el-tag>
        <span class="clipPath">{{ clip.path }}</span>
        <el-input-number v-model="clip.trimStartSeconds" size="small" :min="0" :step="0.1" controlsPosition="right" placeholder="in" :aria-label="t`入点`" />
        <el-input-number v-model="clip.trimEndSeconds" size="small" :min="0" :step="0.1" controlsPosition="right" placeholder="out" :aria-label="t`出点`" />
        <el-button size="small" text :icon="IconArrowUp" :disabled="index === 0" @click.stop="moveClip(index, -1)" />
        <el-button size="small" text :icon="IconArrowDown" :disabled="index === data.clips.length - 1" @click.stop="moveClip(index, 1)" />
        <el-button size="small" text type="danger" :icon="IconTrash" @click.stop="data.clips.splice(index, 1)" />
      </div>
      <el-input v-model="data.outputPath" size="small" :aria-label="t`输出路径`" />
      <div class="clipRow">
        <el-input-number v-model="data.width" size="small" :min="16" :step="2" controlsPosition="right" placeholder="W" :aria-label="t`宽度`" />
        <el-input-number v-model="data.height" size="small" :min="16" :step="2" controlsPosition="right" placeholder="H" :aria-label="t`高度`" />
        <el-input-number v-model="data.fps" size="small" :min="1" :step="1" controlsPosition="right" placeholder="fps" :aria-label="t`帧率`" />
        <el-select v-model="data.transition" size="small" :aria-label="t`转场`" style="flex: 1">
          <el-option label="cut" value="cut" />
          <el-option label="xfade" value="xfade" />
        </el-select>
        <el-select v-model="data.audioPolicy" size="small" :aria-label="t`音频策略`" style="flex: 1">
          <el-option :label="t`保留源音频`" value="retain" />
          <el-option :label="t`静音`" value="mute" />
          <el-option :label="t`音频分离`" value="separate" />
        </el-select>
      </div>
      <div class="renderRow">
        <el-button size="small" type="primary" :loading="busy" :disabled="busy || !data.clips.length" @click.stop="startAssemble">{{ t`组装序列` }}</el-button>
        <el-select v-model="data.mode" size="small" :aria-label="t`执行模式`" style="flex: 1">
          <el-option :label="t`Native Workspace`" value="nativeWorkspace" />
          <el-option :label="t`Trusted Host`" value="trustedHost" />
        </el-select>
      </div>
      <el-progress v-if="busy" :percentage="progress" />
      <div v-if="statusText" class="statusText">{{ statusText }}</div>
      <div v-if="errorText" class="renderError">{{ errorText }}</div>
    </div>
  </nodeSkeleton>
</template>

<script setup lang="ts">
import { computed, onScopeDispose, ref, shallowRef } from "vue";
import { ElButton, ElInput, ElInputNumber, ElOption, ElProgress, ElSelect, ElTag } from "element-plus";
import { IconArrowDown, IconArrowUp, IconLayoutGrid, IconPlayerPlay, IconPlayerStop, IconPlus, IconTrash } from "@tabler/icons-vue";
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

interface SequenceClip { path: string; trimStartSeconds?: number; trimEndSeconds?: number }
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

const { id, node, nodeProps, outputs, nodeEvent, files } = useNode({ label: "Sequence Assembly" });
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

const totalSeconds = computed(() => data.value.clips.reduce((sum, clip) => sum + Math.max(0, (clip.trimEndSeconds ?? 0) - (clip.trimStartSeconds ?? 0)), 0));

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
  for (const input of connectedInputs.value) {
    if (!data.value.clips.some(clip => clip.path === input.value.url)) data.value.clips.push({ path: input.value.url });
  }
}

function moveClip(index: number, delta: number) {
  const target = index + delta;
  if (target < 0 || target >= data.value.clips.length) return;
  const [clip] = data.value.clips.splice(index, 1);
  data.value.clips.splice(target, 0, clip);
}

async function startAssemble() {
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
  } catch (error) {
    busy.value = false;
    showError(error);
    if (!activeJobId.value) {
      const requestId = requestNativeExecutionSetup(error, { workspace: directoryCache, nodeId: id, operation: "sequenceAssemble", requiredTools: ["node", "ffmpeg", "ffprobe"] });
      if (requestId) pendingRetryAssemble.value = { requestId };
    }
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
  void nativeAssembleReady().then(ready => { if (ready && !busy.value) void startAssemble(); });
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
  const { status } = await api<{ status: { job: { status: string; outputs?: { path: string; exists: boolean }[] } } }>(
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
      errorText.value = jobStatus;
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
    return { clips: data.value.clips, outputPath: data.value.outputPath, width: data.value.width, height: data.value.height, fps: data.value.fps, transition: data.value.transition, mode: data.value.mode, lastJobId: activeJobId.value ?? data.value.lastJobId };
  },
});
nodeTools.register({
  name: "setSequence",
  description: "设置显式片段顺序与 trim（顺序以此数组为准，不从画布坐标推导）；不自动组装、不重生成源片段",
  parameters: z.strictObject({
    clips: z.array(z.strictObject({ path: z.string().min(1), trimStartSeconds: z.number().nonnegative().optional(), trimEndSeconds: z.number().positive().optional() })).min(1),
    outputPath: z.string().min(1).optional(), width: z.number().int().positive().optional(), height: z.number().int().positive().optional(), fps: z.number().positive().optional(),
    transition: z.enum(["cut", "xfade"]).optional(), transitionDurationSeconds: z.number().positive().optional(),
    mode: z.enum(["nativeWorkspace", "trustedHost"]).optional(),
  }),
  async execute(args, { signal }) {
    signal?.throwIfAborted();
    data.value.clips = args.clips;
    if (args.outputPath) data.value.outputPath = args.outputPath;
    if (args.width) data.value.width = args.width;
    if (args.height) data.value.height = args.height;
    if (args.fps) data.value.fps = args.fps;
    if (args.transition) data.value.transition = args.transition;
    if (args.transitionDurationSeconds) data.value.transitionDurationSeconds = args.transitionDurationSeconds;
    if (args.mode) data.value.mode = args.mode;
    return { clips: data.value.clips, outputPath: data.value.outputPath };
  },
});
nodeTools.register({
  name: "assemble",
  description: "按已设置顺序组装序列（后台工作）；源片段不重生成，输出视频端口可连接 Soundtrack",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    await startAssemble();
    return { jobId: activeJobId.value, clips: data.value.clips.length, outputPath: data.value.outputPath };
  },
});
nodeTools.register({
  name: "getAssembleStatus",
  description: "查询组装工作状态；成功后视频输出端口指向组装结果",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    await pollStatus().catch(() => undefined);
    return { jobId: activeJobId.value ?? data.value.lastJobId, busy: busy.value, status: statusText.value, outputs: outputs.value };
  },
});
</script>

<style lang="scss" scoped>
.sequenceContent {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 280px;

  .clipRow, .renderRow, .sequenceMeta {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .clipPath {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 12px;
  }

  .statusText { font-size: 12px; color: var(--el-text-color-secondary); word-break: break-all; }
  .renderError { font-size: 12px; color: var(--el-color-danger); word-break: break-all; }
}
</style>
