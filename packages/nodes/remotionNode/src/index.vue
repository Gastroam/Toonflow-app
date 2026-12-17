<template>
  <nodeSkeleton v-bind="nodeProps" :processing="busy" :topVisible="node.selected && !busy" topWidth="max-content">
    <template #topActions>
      <el-button :icon="IconPlayerPlay" text :title="t`渲染片段`" :aria-label="t`渲染片段`" :disabled="busy || !data.clipId" @click.stop="startRender('media')">{{ t`渲染` }}</el-button>
      <el-button v-if="busy && activeJobId" :icon="IconPlayerStop" text :title="t`取消渲染`" :aria-label="t`取消渲染`" @click.stop="cancelActive">{{ t`取消` }}</el-button>
      <el-button :icon="IconTrash" text :title="t`删除项目`" :aria-label="t`删除项目`" :disabled="busy" @click.stop="removeProject">{{ t`删除` }}</el-button>
    </template>
    <div class="remotionContent nopan" :inert="busy">
      <div class="clipRow">
        <el-input v-model="data.projectId" size="small" :aria-label="t`Remotion 项目 ID`" @change="loadProject().catch(showError)" />
        <el-button size="small" text :icon="IconRefresh" :title="t`刷新片段列表`" :aria-label="t`刷新`" :loading="loading" @click.stop="loadProject().catch(showError)" />
      </div>
      <el-select v-model="data.clipId" size="small" filterable :placeholder="t`选择片段`" :aria-label="t`选择片段`" @change="onClipChange">
        <el-option v-for="clip in clips" :key="clip.id" :label="`${clip.id} · ${clip.width}×${clip.height} · ${clip.fps}fps · ${clip.durationInFrames}f`" :value="clip.id" />
      </el-select>
      <div class="clipMeta" v-if="selectedClip">
        <span>{{ selectedClip.width }}×{{ selectedClip.height }} · {{ selectedClip.fps }}fps · {{ selectedClip.durationInFrames }}f</span>
        <span v-if="projectRevision">rev {{ projectRevision.slice(0, 8) }}</span>
        <span v-if="renderOutdated" class="outdated">{{ t`已渲染输出基于旧修订` }}</span>
        <span v-else-if="lastRenderPath" class="rendered">{{ t`已按当前修订渲染` }}</span>
      </div>
      <el-input v-model="data.propsText" size="small" type="textarea" :rows="2" :aria-label="t`输入 Props (JSON)`" />
      <div v-for="binding in bindings" :key="binding.key" class="bindingRow">
        <el-tag size="small">{{ binding.dataType }}</el-tag>
        <span class="bindingPath">{{ binding.display }}</span>
        <el-input :modelValue="binding.propName" size="small" :aria-label="t`参数名`" style="width: 110px" @update:modelValue="value => setBindingName(binding.key, String(value))" />
      </div>
      <div class="clipRow">
        <el-select v-model="data.mode" size="small" :aria-label="t`执行模式`" style="flex: 1">
          <el-option :label="t`Native Workspace`" value="nativeWorkspace" />
          <el-option :label="t`Trusted Host`" value="trustedHost" />
        </el-select>
      </div>
      <div class="renderRow">
        <el-button size="small" type="primary" :loading="busy" :disabled="busy || !data.clipId" @click.stop="startRender('media')">{{ t`渲染片段` }}</el-button>
        <el-button size="small" :disabled="busy || !data.clipId" @click.stop="startRender('still')">{{ t`渲染帧` }}</el-button>
        <el-button size="small" :icon="studioRunning ? IconPlayerStop : IconDeviceDesktop" :loading="studioBusy" :disabled="!data.projectId" @click.stop="toggleStudio">{{ studioRunning ? t`停止 Studio` : t`Studio` }}</el-button>
      </div>
      <el-progress v-if="busy" :percentage="progress" />
      <div v-if="statusText" class="statusText">{{ statusText }}</div>
      <div v-if="errorText" class="renderError">{{ errorText }}</div>
    </div>
  </nodeSkeleton>
</template>

<script setup lang="ts">
import { computed, onScopeDispose, ref, shallowRef, watch } from "vue";
import { ElButton, ElInput, ElMessage, ElMessageBox, ElOption, ElProgress, ElSelect } from "element-plus";
import { IconDeviceDesktop, IconLayoutGrid, IconPlayerPlay, IconPlayerStop, IconRefresh, IconTrash } from "@tabler/icons-vue";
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
  frame?: number;
  bindingNames?: Record<string, string>;
};

interface ClipInfo { id: string; width: number; height: number; fps: number; durationInFrames: number }
interface ProjectInfo { id: string; name: string; clips: ClipInfo[]; revision?: string; renders?: { clipId: string; revision: string; outputPath: string; status: string; kind?: string }[] }

const { id, node, nodeProps, outputs, nodeEvent, files } = useNode({ label: "Remotion Clip" });
const data = computed(() => node.data as unknown as RemotionNodeData);
data.value.projectId ??= "main";
data.value.clipId ??= "";
data.value.propsText ??= "{}";
data.value.mode ??= "nativeWorkspace";

const clips = ref<ClipInfo[]>([]);
const projectRevision = ref("");
const loading = ref(false);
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

const selectedClip = computed(() => clips.value.find(clip => clip.id === data.value.clipId));
const lastRender = computed(() => {
  const renders = projectInfo.value?.renders ?? [];
  return [...renders].reverse().find(record => record.clipId === data.value.clipId && record.status === "succeeded");
});
const projectInfo = ref<ProjectInfo | undefined>(undefined);
const lastRenderPath = computed(() => lastRender.value?.outputPath);
const renderOutdated = computed(() => !!lastRender.value && !!projectRevision.value && lastRender.value.revision !== projectRevision.value);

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

let loadProjectPromise: Promise<ProjectInfo> | undefined;
function loadProject(): Promise<ProjectInfo> {
  // One in-flight load at a time: mount, clip changes and tool calls often
  // coincide; duplicate concurrent loads only churn outputs/state.
  loadProjectPromise ??= loadProjectInner().finally(() => { loadProjectPromise = undefined; });
  return loadProjectPromise;
}

async function loadProjectInner(): Promise<ProjectInfo> {
  loading.value = true;
  try {
    const directory = await workspaceDirectory();
    const { project } = await api<{ project: ProjectInfo }>("/api/remotion/getProject?" + new URLSearchParams({ directory, project: data.value.projectId }));
    projectInfo.value = project;
    clips.value = project.clips ?? [];
    projectRevision.value = project.revision ?? "";
    if (!clips.value.some(clip => clip.id === data.value.clipId) && clips.value[0]) data.value.clipId = clips.value[0].id;
    outputs.value.manifest = { dataType: "FILE", value: { url: `remotion/${data.value.projectId}/production.json`, mimeType: "application/json" } };
    // CREATIVE-1b: an existing succeeded render in the project registry is
    // the node's output without re-rendering. An explicitly adopted path
    // (adoptRender) always wins over the registry restore.
    if (!data.value.adoptedPath) {
      const latest = [...(project.renders ?? [])].reverse().find(record => record.clipId === data.value.clipId && record.status === "succeeded");
      if (latest) {
        // Assign outputs only when the restored path actually differs:
        // rewriting identical outputs on every load churns host sync.
        if (latest.kind === "still") {
          if ((outputs.value.still?.value as { url?: string } | undefined)?.url !== latest.outputPath) outputs.value.still = { dataType: "IMAGE", value: { url: latest.outputPath, mimeType: "image/png" } };
        } else if ((outputs.value.video?.value as { url?: string } | undefined)?.url !== latest.outputPath) {
          outputs.value.video = { dataType: "VIDEO", value: { url: latest.outputPath, mimeType: "video/mp4" } };
        }
      }
    }
    return project;
  } finally { loading.value = false; }
}

function onClipChange() {
  errorText.value = "";
  statusText.value = "";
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

async function removeProject() {
  try {
    await ElMessageBox.confirm(t`删除 Remotion 项目`, { type: "warning" });
  } catch { return; }
  try {
    const directory = await workspaceDirectory();
    await api("/api/remotion/removeProject", { method: "POST", body: JSON.stringify({ directory, project: data.value.projectId, confirm: true }) });
    clips.value = [];
    data.value.clipId = "";
    projectInfo.value = undefined;
    statusText.value = t`项目已删除`;
  } catch (error) { showError(error); }
}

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
    return { projectId: data.value.projectId, clipId: data.value.clipId, mode: data.value.mode, propsText: data.value.propsText, revision: projectRevision.value, clips: clips.value, lastJobId: activeJobId.value, adoptedPath: data.value.adoptedPath, adoptedKind: data.value.adoptedKind, outputs: outputs.value, project };
  },
});
nodeTools.register({
  name: "setClipConfig",
  description: "设置项目、clip、输入 Props(JSON) 与执行模式（不自动渲染）",
  parameters: z.strictObject({ projectId: z.string().min(1).optional(), clipId: z.string().min(1).optional(), propsText: z.string().max(20000).optional(), mode: z.enum(["nativeWorkspace", "trustedHost"]).optional() }),
  async execute(args, { signal }) {
    signal?.throwIfAborted();
    if (args.projectId) data.value.projectId = args.projectId;
    if (args.clipId) data.value.clipId = args.clipId;
    if (args.propsText !== undefined) data.value.propsText = args.propsText;
    if (args.mode) data.value.mode = args.mode;
    await loadProject().catch(() => undefined);
    return { projectId: data.value.projectId, clipId: data.value.clipId, mode: data.value.mode, clips: clips.value };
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
    return { jobId: activeJobId.value ?? data.value.lastJobId, busy: busy.value, status: statusText.value, outputs: outputs.value, revision: projectRevision.value };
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
.remotionContent {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 240px;

  .clipRow, .renderRow {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .clipMeta {
    display: flex;
    gap: 10px;
    flex-wrap: wrap;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .bindingRow {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
  }

  .bindingPath {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .statusText { font-size: 12px; color: var(--el-text-color-secondary); word-break: break-all; }
  .renderError { font-size: 12px; color: var(--el-color-danger); word-break: break-all; }
  .outdated { color: var(--el-color-warning); }
  .rendered { color: var(--el-color-success); }
}
</style>
