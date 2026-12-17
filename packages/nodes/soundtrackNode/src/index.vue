<template>
  <nodeSkeleton
    v-bind="nodeProps"
    :processing="rendering"
    :topVisible="node.selected && !rendering"
    topWidth="max-content"
    :downloadUrl="mixAudioUrl"
    :downloadName="mixAudioPath?.split(/[\\/]/).at(-1)"
    @fullscreen="openEditor">
    <template #topActions>
      <el-button :icon="IconLayoutGrid" text :title="t`打开剪辑表编辑器`" :aria-label="t`打开剪辑表编辑器`" @click.stop="openEditor">{{ t`编辑器` }}</el-button>
      <el-button v-if="rendering" :icon="IconPlayerStop" text :title="t`取消渲染`" :aria-label="t`取消渲染`" @click.stop="cancelRender">{{ t`取消` }}</el-button>
    </template>
    <div class="soundtrackContent nopan" :inert="rendering">
      <div class="sheetRow">
        <el-input v-model="data.sheetPath" size="small" :aria-label="t`剪辑表文档路径`" @change="switchSheet" />
        <el-button size="small" text :icon="IconFolderOpen" :title="t`打开/新建剪辑表`" :aria-label="t`打开/新建剪辑表`" @click.stop="loadSheet(data.sheetPath, true)" />
        <el-button size="small" text :icon="IconDeviceFloppy" :disabled="!dirty" :title="t`保存`" :aria-label="t`保存`" @click.stop="saveSheet().catch(showError)" />
        <el-button size="small" text :icon="IconRefresh" :title="t`重新加载（外部修改）`" :aria-label="t`重新加载`" @click.stop="loadSheet(data.sheetPath).catch(showError)" />
      </div>
      <div class="sheetMeta">
        <span>{{ sheet.production }} · {{ t`片段` }} {{ sheet.cues.length }} · {{ formatSeconds(endSeconds) }}</span>
        <span v-if="conflict" class="conflict">{{ t`修订冲突：请重新加载` }}</span>
        <span v-else-if="dirty" class="dirty">{{ t`未保存` }}</span>
        <span v-else-if="snapshot" class="revision">rev {{ snapshot.revision.slice(0, 8) }}</span>
      </div>
      <div class="layerToggles">
        <el-tag v-for="layer in layers" :key="layer" size="small" :type="layerMuted.includes(layer) ? 'danger' : layerSolo.includes(layer) ? 'warning' : 'info'" class="layerTag" @click.stop="cycleLayer(layer)">
          {{ layer }}<template v-if="layerMuted.includes(layer)"> · M</template><template v-else-if="layerSolo.includes(layer)"> · S</template>
        </el-tag>
      </div>
      <div class="transportRow">
        <el-button size="small" :icon="playing ? IconPlayerPause : IconPlayerPlay" :disabled="!sheet.cues.length" @click.stop="togglePreview">{{ playing ? t`暂停预览` : t`预览` }}</el-button>
        <span class="playheadReadout">{{ formatSeconds(playhead) }}</span>
        <el-input-number v-model="data.loudnessTargetI" size="small" :min="-40" :max="-8" :step="1" controlsPosition="right" clearable :placeholder="t`响度目标 LUFS`" :aria-label="t`响度目标 LUFS`" />
      </div>
      <div class="renderRow">
        <el-button size="small" type="primary" :loading="rendering" :disabled="rendering || conflict" @click.stop="startRender().catch(showError)">{{ t`渲染混合` }}</el-button>
        <el-select v-if="baseVideo" v-model="nativeAudioMode" size="small" class="nativeAudioSelect" :aria-label="t`原生音频`" @click.stop>
          <el-option :label="t`保留原声`" :value="true" />
          <el-option :label="t`替换原声`" :value="false" />
        </el-select>
        <el-progress v-if="rendering" :percentage="renderProgress" style="flex: 1" />
        <span v-else-if="lastRender" class="lastRender" :title="lastRender.audioPath">
          <template v-if="lastRender.revision === snapshot?.revision">{{ t`已按此修订渲染` }}</template>
          <template v-else>{{ t`渲染于旧修订` }} {{ lastRender.revision?.slice(0, 8) }}</template>
        </span>
      </div>
      <div v-if="renderError" class="renderError">{{ renderError }}</div>
    </div>
  </nodeSkeleton>

  <el-dialog v-model="editorOpen" :title="t`Soundtrack / Cue Sheet`" width="94vw" alignCenter appendToBody>
    <div class="editorLayout">
      <div class="editorMain">
        <cueTimeline
          v-model:selectedId="selectedCueId"
          v-model:playhead="playhead"
          :sheet="sheet"
          :mutedLayers="layerMuted"
          :soloLayers="layerSolo"
          @toggle-mute="toggleLayer(layerMuted, $event)"
          @toggle-solo="toggleLayer(layerSolo, $event)"
          @create-cue="addCueAt($event.layer, $event.atSeconds)">
          <template #toolbar>
            <el-button size="small" :icon="playing ? IconPlayerPause : IconPlayerPlay" :disabled="!sheet.cues.length" @click="togglePreview">{{ playing ? t`暂停` : t`预览` }}</el-button>
            <el-button size="small" :icon="IconPlus" @click="addCueAt(selectedLayer, playhead)">{{ t`添加片段` }}</el-button>
            <el-button size="small" :icon="IconDeviceFloppy" :disabled="!dirty" @click="saveSheet().catch(showError)">{{ t`保存` }}</el-button>
            <el-button size="small" :icon="IconRefresh" @click="loadSheet(data.sheetPath).catch(showError)">{{ t`重新加载` }}</el-button>
            <el-button size="small" type="primary" :loading="rendering" :disabled="rendering || conflict" @click="startRender().catch(showError)">{{ t`渲染` }}</el-button>
            <el-button v-if="rendering" size="small" :icon="IconPlayerStop" @click="cancelRender">{{ t`取消渲染` }}</el-button>
          </template>
        </cueTimeline>
        <div class="editorStatus">
          <span>{{ sheet.production }} · {{ t`文档` }} {{ data.sheetPath }} · rev {{ snapshot?.revision.slice(0, 8) ?? "—" }}</span>
          <span v-if="dirty">{{ t`未保存` }}</span>
          <span v-if="conflict" class="conflict">{{ t`外部已修改，请重新加载后再保存` }}</span>
          <span v-if="renderError" class="renderError">{{ renderError }}</span>
        </div>
      </div>
      <div class="inspector">
        <template v-if="selectedCue">
          <el-form-item :label="t`片段 ID`"><el-input :modelValue="selectedCue.id" disabled /></el-form-item>
          <el-form-item :label="t`场景`"><el-input v-model="selectedCue.scene" /></el-form-item>
          <el-form-item :label="t`叙事功能`"><el-input v-model="selectedCue.function" type="textarea" :rows="2" /></el-form-item>
          <el-form-item :label="t`声源`">
            <el-select v-model="selectedCue.source" style="width: 100%">
              <el-option v-for="s in sourceOptions" :key="s" :label="s" :value="s" />
            </el-select>
          </el-form-item>
          <el-form-item :label="t`主题`"><el-input v-model="selectedCue.themeId" :list="themeListId" :placeholder="t`motivo-a`" /></el-form-item>
          <el-form-item :label="t`图层`"><el-input v-model="selectedCue.layer" /></el-form-item>
          <div class="timingReadout">
            <span>{{ t`计划` }} {{ formatSeconds(selectedCue.plannedStartSeconds) }}–{{ formatSeconds(selectedCue.plannedEndSeconds) }}</span>
            <span v-if="selectedCue.verifiedStartSeconds !== undefined">{{ t`已验证` }} {{ formatSeconds(selectedCue.verifiedStartSeconds) }}–{{ formatSeconds(selectedCue.verifiedEndSeconds ?? selectedCue.verifiedStartSeconds) }}</span>
          </div>
          <el-form-item :label="t`资产路径`"><el-input v-model="selectedCue.composition.path" /></el-form-item>
          <el-form-item :label="t`连接输入`">
            <el-select :modelValue="selectedCue.composition.path ?? ''" clearable :placeholder="t`从已连接节点选择`" style="width: 100%" @update:modelValue="linkInputAsset">
              <el-option v-for="item in connectedInputs" :key="item.source + item.sourceHandle" :label="item.value.url" :value="item.value.url" />
            </el-select>
          </el-form-item>
          <el-form-item :label="t`资产 ID / 版本`">
            <div class="inlinePair">
              <el-input v-model="selectedCue.composition.assetId" :placeholder="t`assetId`" />
              <el-input v-model="selectedCue.composition.version" :placeholder="t`v1`" />
            </div>
          </el-form-item>
          <el-form-item :label="t`生成提示词`"><el-input v-model="selectedCue.prompt" type="textarea" :rows="3" /></el-form-item>
          <el-form-item :label="`${t`音量`} (dB)`"><el-slider v-model="cueVolume" :min="-30" :max="6" :step="0.5" show-input /></el-form-item>
          <el-form-item v-if="selectedCue.source !== 'silence'" :label="`${t`声像`} (pan)`"><el-slider v-model="cuePan" :min="-1" :max="1" :step="0.1" show-input /></el-form-item>
          <el-form-item v-if="selectedCue.source === 'silence'" :label="t`静默范围`">
            <el-select v-model="selectedCue.silenceMode" :placeholder="t`音乐`" style="width: 100%">
              <el-option v-for="m in silenceModeOptions" :key="m.value" :label="m.label" :value="m.value" />
            </el-select>
          </el-form-item>
          <div class="inlinePair">
            <el-form-item :label="`${t`淡入`} (s)`"><el-input-number v-model="selectedCue.fadeInSeconds" :min="0" :step="0.5" controlsPosition="right" /></el-form-item>
            <el-form-item :label="`${t`淡出`} (s)`"><el-input-number v-model="selectedCue.fadeOutSeconds" :min="0" :step="0.5" controlsPosition="right" /></el-form-item>
          </div>
          <div class="inlinePair">
            <el-form-item :label="t`资产入点 (s)`"><el-input-number v-model="selectedCue.assetInSeconds" :min="0" :step="0.1" controlsPosition="right" /></el-form-item>
            <el-form-item :label="t`资产出点 (s)`"><el-input-number v-model="selectedCue.assetOutSeconds" :min="0" :step="0.1" controlsPosition="right" /></el-form-item>
          </div>
          <div class="toggleRow">
            <el-switch v-model="selectedCue.muted" :active-text="t`静音`" />
            <el-switch v-if="selectedCue.source === 'score'" v-model="selectedCue.duckUnderDialogue" :active-text="t`对白闪避`" />
          </div>
          <div class="inlinePair">
            <el-form-item :label="t`批准状态`">
              <el-select v-model="selectedCue.approvalStatus" style="width: 100%">
                <el-option v-for="s in approvalOptions" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
            <el-form-item :label="t`生成状态`">
              <el-select v-model="selectedCue.generationStatus" style="width: 100%">
                <el-option v-for="s in generationOptions" :key="s" :label="s" :value="s" />
              </el-select>
            </el-form-item>
          </div>
          <canvas v-if="waveformPath === selectedCue.composition.path" ref="waveformCanvas" class="waveformCanvas" width="280" height="48" />
          <el-button type="danger" plain :icon="IconTrash" @click="deleteSelectedCue">{{ t`删除片段（保留资产）` }}</el-button>
        </template>
        <el-empty v-else :description="t`选择一个片段进行编辑`" />
      </div>
    </div>
    <datalist :id="themeListId"><option v-for="theme in bibleThemes" :key="theme" :value="theme" /></datalist>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, nextTick, onScopeDispose, ref, shallowRef, watch } from "vue";
import { ElButton, ElDialog, ElEmpty, ElFormItem, ElInput, ElInputNumber, ElMessage, ElOption, ElProgress, ElSelect, ElSlider, ElSwitch, ElTag } from "element-plus";
import { IconDeviceFloppy, IconFolderOpen, IconLayoutGrid, IconPlayerPause, IconPlayerPlay, IconPlayerStop, IconPlus, IconRefresh, IconTrash } from "@tabler/icons-vue";
import { t } from "@toonflow/i18n/vue";
import { nodeSkeleton, nodeTools, useNode, useNodeInputs, z, type NodeInputValue } from "@toonflow/nodes-scaffold/runtime";
import { buildSoundtrackGraph, type SoundtrackGraphTrack } from "@toonflow/node-shared/soundtrackGraph";
import { probeMedia, runCommand } from "@toonflow/node-shared/mediaCommands";
import { showNodeError } from "@toonflow/node-shared/showNodeError";
import { cueAudible, cueLayer, cueSheetLayers, cuesToMixTracks, emptyCueSheet, newCueId, sheetEndSeconds, silenceWindowsFromSheet, validateCueSheet, type CueProbeInfo, type MusicCue, type MusicCueSheet, type MusicCueSource, type SoundtrackSilenceMode } from "./cueSheet";
import cueTimeline from "./components/cueTimeline.vue";

defineOptions({
  inheritAttrs: false,
  icon: IconLayoutGrid,
  handles: [
    { id: "in", type: "target", dataType: ["AUDIO", "VIDEO"], label: "音频/视频输入" },
    { id: "audio", type: "source", dataType: "AUDIO", label: "混合音频" },
    { id: "video", type: "source", dataType: "VIDEO", label: "带混合视频" },
    { id: "document", type: "source", dataType: "FILE", label: "Cue Sheet 文档" },
  ],
});

type LastRender = { audioPath: string; videoPath?: string; revision?: string; at: string };
type SoundtrackNodeData = {
  sheetPath: string;
  biblePath: string;
  revision?: string;
  layerMuted?: string[];
  layerSolo?: string[];
  loudnessTargetI?: number;
  /** Explicit native-audio decision for renders with a base video. */
  preserveNativeAudio?: boolean;
  lastRender?: LastRender;
};

const { id, node, nodeProps, outputs, nodeEvent, files, ffmpeg: ffmpegFactory } = useNode({ label: "Soundtrack / Cue Sheet" });
const data = computed(() => node.data as unknown as SoundtrackNodeData);
data.value.sheetPath ??= "music/musicCueSheet.json";
data.value.biblePath ??= "music/musicalBible.md";
data.value.layerMuted ??= [];
data.value.layerSolo ??= [];

const sheet = ref<MusicCueSheet>(emptyCueSheet("untitled"));
const snapshot = ref<{ revision: string; encoding: "utf-8" | "utf-8-bom" | "utf-16le" | "utf-16be" } | undefined>();
const dirty = ref(false);
const conflict = ref(false);
const editorOpen = ref(false);
const selectedCueId = ref<string | undefined>();
const playhead = ref(0);
const playing = ref(false);
const renderState = ref<{ status: "idle" | "rendering" | "done" | "error" | "cancelled"; progress: number; error?: string }>({ status: "idle", progress: 0 });
const renderController = ref<AbortController | undefined>();
const connectedInputs = shallowRef<Array<NodeInputValue & { value: { url: string; mimeType: string } }>>([]);
const bibleThemes = ref<string[]>([]);
const waveformCanvas = ref<HTMLCanvasElement>();
const waveformPath = ref<string | undefined>();
const suppressDirty = ref(false);
const themeListId = `soundtrack-themes-${id}`;

const layers = computed(() => cueSheetLayers(sheet.value));
const layerMuted = computed(() => data.value.layerMuted ?? []);
const layerSolo = computed(() => data.value.layerSolo ?? []);
const endSeconds = computed(() => sheetEndSeconds(sheet.value));
const selectedCue = computed(() => sheet.value.cues.find(cue => cue.id === selectedCueId.value));
const cueVolume = computed({ get: () => selectedCue.value?.volumeDb ?? 0, set: value => { if (selectedCue.value) selectedCue.value.volumeDb = value; } });
const cuePan = computed({ get: () => selectedCue.value?.pan ?? 0, set: value => { if (selectedCue.value) selectedCue.value.pan = value === 0 ? undefined : value; } });
const nativeAudioMode = computed({ get: () => data.value.preserveNativeAudio !== false, set: value => { data.value.preserveNativeAudio = value; } });
const silenceModeOptions: Array<{ value: SoundtrackSilenceMode; label: string }> = [
  { value: "music", label: t`音乐` },
  { value: "ambience", label: t`环境声` },
  { value: "effects", label: t`音效` },
  { value: "nonVoice", label: t`非人声` },
  { value: "all", label: t`全部` },
];
const rendering = computed(() => renderState.value.status === "rendering");
const renderError = computed(() => renderState.value.status === "error" ? renderState.value.error : undefined);
const selectedLayer = computed(() => selectedCue.value ? cueLayer(selectedCue.value) : (layers.value[0] ?? "score"));
const renderProgress = computed(() => Math.round(renderState.value.progress));
const lastRender = computed(() => data.value.lastRender);
const mixAudioPath = computed(() => lastRender.value?.audioPath);
const mixAudioFile = computed(() => lastRender.value ? { url: lastRender.value.audioPath, mimeType: "audio/mp4" } : undefined);
const mixAudioUrl = files.useFileUrl(mixAudioFile, error => showNodeError(error, t`混合音频读取失败`));
const sourceOptions: MusicCueSource[] = ["score", "diegetic", "ambience", "sfx", "dialogue", "narration", "silence"];
const approvalOptions = ["proposed", "approved", "rejected"] as const;
const generationOptions = ["not-needed", "pending", "generated", "reused", "failed"] as const;

watch(sheet, () => { if (!suppressDirty.value) dirty.value = true; }, { deep: true });
watch(selectedCue, cue => { if (cue?.composition.path) void drawWaveform(cue.composition.path); });

const inputs = useNodeInputs();
nodeEvent.on("input:in", values => {
  connectedInputs.value = values.filter((item): item is typeof item & { value: { url: string; mimeType: string } } =>
    !!item.value && (item.dataType === "AUDIO" || item.dataType === "VIDEO"));
});
const baseVideo = computed(() => connectedInputs.value.find(item => item.dataType === "VIDEO"));

function formatSeconds(seconds: number): string {
  return `${(Math.round(seconds * 10) / 10).toFixed(1)}s`;
}
function showError(error: unknown) {
  showNodeError(error, t`剪辑表操作失败`);
  renderState.value = { status: "error", progress: 0, error: error instanceof Error ? error.message : String(error) };
}
function workspace() { return files.getWorkspaceFiles(); }

async function loadSheet(path = data.value.sheetPath, createIfMissing = false) {
  const wf = workspace();
  try {
    const snap = await wf.readTextSnapshot(path);
    suppressDirty.value = true;
    const parsed = JSON.parse(snap.text) as MusicCueSheet;
    sheet.value = { version: 1, production: parsed.production ?? "untitled", cues: Array.isArray(parsed.cues) ? parsed.cues : [] };
    snapshot.value = snap;
    data.value.revision = snap.revision;
    dirty.value = false;
    conflict.value = false;
    outputs.value.document = { dataType: "FILE", value: { url: path, mimeType: "application/json" } };
  } catch (error) {
    if (!createIfMissing) throw error;
    suppressDirty.value = true;
    sheet.value = emptyCueSheet(sheet.value.production);
    snapshot.value = undefined;
    dirty.value = true;
    await saveSheet(true);
  } finally {
    suppressDirty.value = false;
  }
}

async function saveSheet(createExclusive = false) {
  const errors = validateCueSheet(sheet.value);
  if (errors.length) throw new Error(`${t`剪辑表无效`}：${errors.join("；")}`);
  const wf = workspace();
  const text = `${JSON.stringify(sheet.value, null, 2)}\n`;
  if (createExclusive || !snapshot.value) {
    await wf.write(data.value.sheetPath, text, true);
    const snap = await wf.readTextSnapshot(data.value.sheetPath);
    snapshot.value = snap;
  } else {
    try {
      const revision = await wf.writeTextSnapshot(data.value.sheetPath, text, snapshot.value);
      snapshot.value = { ...snapshot.value, revision };
    } catch (error) {
      conflict.value = true;
      throw new Error(t`修订冲突：文档已被外部修改，请重新加载`);
    }
  }
  data.value.revision = snapshot.value.revision;
  dirty.value = false;
  conflict.value = false;
  outputs.value.document = { dataType: "FILE", value: { url: data.value.sheetPath, mimeType: "application/json" } };
  return snapshot.value.revision;
}

async function switchSheet() {
  stopPreview();
  snapshot.value = undefined;
  sheet.value = emptyCueSheet(sheet.value.production);
  dirty.value = false;
  await loadSheet(data.value.sheetPath, false).catch(() => { /* new path: save creates it */ });
}

async function checkExternalRevision() {
  if (!snapshot.value) return;
  try {
    const snap = await workspace().readTextSnapshot(data.value.sheetPath);
    if (snap.revision !== snapshot.value.revision) {
      if (dirty.value) conflict.value = true;
      else await loadSheet(data.value.sheetPath);
    }
  } catch { /* document not created yet */ }
}

function toggleLayer(target: string[], layer: string) {
  const index = target.indexOf(layer);
  if (index >= 0) target.splice(index, 1); else target.push(layer);
}
function cycleLayer(layer: string) {
  if (layerMuted.value.includes(layer)) { toggleLayer(data.value.layerMuted!, layer); }
  else if (layerSolo.value.includes(layer)) { toggleLayer(data.value.layerSolo!, layer); toggleLayer(data.value.layerMuted!, layer); }
  else toggleLayer(data.value.layerSolo!, layer);
}

function addCueAt(layer: string, atSeconds: number, patch: Partial<MusicCue> = {}): MusicCue {
  const sourceByLayer: Record<string, MusicCueSource> = { narration: "narration", dialogue: "dialogue", ambience: "ambience", sfx: "sfx", diegetic: "diegetic", score: "score" };
  const start = Math.max(0, Math.round(atSeconds * 100) / 100);
  const cue: MusicCue = {
    id: newCueId(sheet.value),
    scene: t`场景`,
    plannedStartSeconds: start,
    plannedEndSeconds: start + 4,
    function: "",
    source: sourceByLayer[layer] ?? "score",
    composition: {},
    layer,
    approvalStatus: "proposed",
    generationStatus: "not-needed",
    ...patch,
  };
  sheet.value.cues.push(cue);
  sheet.value.cues.sort((a, b) => a.plannedStartSeconds - b.plannedStartSeconds || a.id.localeCompare(b.id));
  selectedCueId.value = cue.id;
  return cue;
}

function deleteSelectedCue() {
  const cue = selectedCue.value;
  if (!cue) return;
  sheet.value.cues = sheet.value.cues.filter(item => item.id !== cue.id);
  selectedCueId.value = undefined;
}

function linkInputAsset(path: string) {
  const cue = selectedCue.value;
  if (!cue) return;
  cue.composition.path = path || undefined;
  if (path) {
    const input = connectedInputs.value.find(item => item.value.url === path);
    if (input && !cue.composition.assetId) cue.composition.assetId = input.source;
    if (cue.generationStatus === "not-needed") cue.generationStatus = "reused";
  }
}

// --- Preview transport (interactive only; render is the authoritative mix) ---
const previewPlayers = new Map<string, { audio: HTMLAudioElement; objectUrl: string }>();
let previewTimer: ReturnType<typeof setInterval> | undefined;
let previewLastTick = 0;

async function previewPlayer(path: string): Promise<HTMLAudioElement | undefined> {
  const cached = previewPlayers.get(path);
  if (cached) return cached.audio;
  try {
    const bytes = await workspace().read(path);
    const ext = path.split(".").at(-1)?.toLowerCase() ?? "";
    const mime = ext === "wav" ? "audio/wav" : ext === "mp3" ? "audio/mpeg" : ext === "ogg" ? "audio/ogg" : "audio/mp4";
    const objectUrl = URL.createObjectURL(new Blob([bytes], { type: mime }));
    const audio = new Audio(objectUrl);
    audio.preload = "auto";
    previewPlayers.set(path, { audio, objectUrl });
    return audio;
  } catch { return undefined; }
}

async function syncPreviewPlayers() {
  const opts = { mutedLayers: new Set(layerMuted.value), soloLayers: new Set(layerSolo.value) };
  for (const cue of sheet.value.cues) {
    const path = cue.composition.path;
    if (!path || cue.source === "silence") continue;
    const player = previewPlayers.get(path);
    if (!player) continue;
    const inCue = playhead.value >= cue.plannedStartSeconds && playhead.value < cue.plannedEndSeconds;
    if (!inCue || !cueAudible(cue, opts)) { player.audio.pause(); continue; }
    const desired = (cue.assetInSeconds ?? 0) + (playhead.value - cue.plannedStartSeconds);
    if (Math.abs(player.audio.currentTime - desired) > 0.35) player.audio.currentTime = desired;
    player.audio.volume = Math.min(1, Math.pow(10, (cue.volumeDb ?? 0) / 20));
    if (player.audio.paused) void player.audio.play().catch(() => {});
  }
}

async function togglePreview() {
  if (playing.value) { stopPreview(); return; }
  for (const cue of sheet.value.cues) {
    const path = cue.composition.path;
    if (path && cue.source !== "silence") await previewPlayer(path);
  }
  previewLastTick = performance.now();
  playing.value = true;
  previewTimer = setInterval(() => {
    const now = performance.now();
    playhead.value = Math.min(endSeconds.value || playhead.value + (now - previewLastTick) / 1000, playhead.value + (now - previewLastTick) / 1000);
    previewLastTick = now;
    if (playhead.value >= endSeconds.value && endSeconds.value > 0) stopPreview();
    void syncPreviewPlayers();
  }, 200);
  void syncPreviewPlayers();
}

function stopPreview() {
  playing.value = false;
  if (previewTimer) clearInterval(previewTimer);
  previewTimer = undefined;
  for (const { audio } of previewPlayers.values()) audio.pause();
}

async function drawWaveform(path: string) {
  waveformPath.value = undefined;
  await nextTick();
  const canvas = waveformCanvas.value;
  if (!canvas || selectedCue.value?.composition.path !== path) return;
  try {
    const bytes = await workspace().read(path);
    const audio = new AudioContext();
    const decoded = await audio.decodeAudioData(bytes.slice(0) as ArrayBuffer);
    await audio.close();
    const channel = decoded.getChannelData(0);
    const bars = 96;
    const perBar = Math.max(1, Math.floor(channel.length / bars));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = getComputedStyle(canvas).color || "#409eff";
    for (let i = 0; i < bars; i++) {
      let peak = 0;
      for (let j = i * perBar; j < Math.min(channel.length, (i + 1) * perBar); j += Math.max(1, Math.floor(perBar / 32))) {
        peak = Math.max(peak, Math.abs(channel[j] ?? 0));
      }
      const h = Math.max(1, peak * canvas.height);
      ctx.fillRect(i * (canvas.width / bars), (canvas.height - h) / 2, Math.max(1, canvas.width / bars - 1), h);
    }
    waveformPath.value = path;
  } catch { /* waveform is best-effort; editing never depends on it */ }
}

// --- Render (deterministic local mix through the shared graph builder) ---
async function startRender() {
  if (rendering.value) return;
  if (dirty.value) await saveSheet();
  const errors = validateCueSheet(sheet.value);
  if (errors.length) throw new Error(`${t`剪辑表无效`}：${errors.join("；")}`);
  stopPreview();
  const controller = new AbortController();
  renderController.value = controller;
  renderState.value = { status: "rendering", progress: 0 };
  const revisionUsed = snapshot.value?.revision;
  try {
    const ffmpeg = await ffmpegFactory(controller.signal);
    const opts = { mutedLayers: new Set(layerMuted.value), soloLayers: new Set(layerSolo.value) };
    const paths = [...new Set(sheet.value.cues.flatMap(cue => cue.composition.path && cue.source !== "silence" && cueAudible(cue, opts) ? [cue.composition.path] : []))];
    const probes = new Map<string, CueProbeInfo>();
    for (const path of paths) {
      const media = await probeMedia(ffmpeg, path, controller.signal);
      const duration = Number(media.format?.duration);
      const channels = Number(media.streams?.find(stream => stream.codec_type === "audio")?.channels) || 2;
      if (Number.isFinite(duration) && duration > 0) probes.set(path, { duration, channels });
    }
    const tracks: Array<SoundtrackGraphTrack & { path: string }> = cuesToMixTracks(sheet.value, probes, opts);
    const videoPath = baseVideo.value?.value.url;
    if (!tracks.length && !videoPath) throw new Error(t`没有可渲染的片段`);
    let hasNativeAudio: boolean | undefined;
    let nativeChannels: number | undefined;
    if (videoPath) {
      const videoProbe = await probeMedia(ffmpeg, videoPath, controller.signal);
      const nativeStream = videoProbe.streams?.find(stream => stream.codec_type === "audio");
      hasNativeAudio = !!nativeStream;
      nativeChannels = Number(nativeStream?.channels) || undefined;
    }
    const { segments } = buildSoundtrackGraph({
      hasVideo: !!videoPath,
      preserveNativeAudio: data.value.preserveNativeAudio !== false,
      hasNativeAudio,
      nativeChannels,
      tracks,
      silenceWindows: silenceWindowsFromSheet(sheet.value),
      loudnessTargetI: data.value.loudnessTargetI,
    });
    await workspace().mkdir("exports").catch(() => {});
    const stamp = (revisionUsed ?? "mix").slice(0, 8);
    const audioPath = `exports/soundtrack-${stamp}.m4a`;
    const command = ffmpeg();
    if (videoPath) command.input(videoPath);
    for (const track of tracks) command.input(track.path);
    command.complexFilter(segments.join(";"));
    command.output(audioPath).outputOptions("-map", "[mixed]").audioCodec("aac");
    command.on("progress", (progress: { percent?: number }) => { if (typeof progress.percent === "number") renderState.value.progress = progress.percent; });
    await runCommand(command, controller.signal);
    renderState.value.progress = 60;
    let videoOut: string | undefined;
    if (videoPath) {
      videoOut = `exports/soundtrack-${stamp}.mp4`;
      const remux = ffmpeg();
      remux.input(videoPath).input(audioPath);
      remux.output(videoOut).outputOptions("-map", "0:v", "-map", "1:a").videoCodec("copy").audioCodec("copy");
      await runCommand(remux, controller.signal);
    }
    const audioProbe = await probeMedia(ffmpeg, audioPath, controller.signal);
    if (!(Number(audioProbe.format?.duration) > 0)) throw new Error(t`渲染结果无效`);
    outputs.value.audio = { dataType: "AUDIO", value: { url: audioPath, mimeType: "audio/mp4" } };
    if (videoOut) outputs.value.video = { dataType: "VIDEO", value: { url: videoOut, mimeType: "video/mp4" } };
    data.value.lastRender = { audioPath, videoPath: videoOut, revision: revisionUsed, at: new Date().toISOString() };
    renderState.value = { status: "done", progress: 100 };
    ElMessage.success(t`混合渲染完成`);
  } catch (error) {
    const cancelled = controller.signal.aborted;
    renderState.value = { status: cancelled ? "cancelled" : "error", progress: 0, error: cancelled ? t`渲染已取消` : error instanceof Error ? error.message : String(error) };
    if (!cancelled) throw error;
  } finally {
    renderController.value = undefined;
  }
}

function cancelRender() { renderController.value?.abort(); }

async function openEditor() {
  editorOpen.value = true;
  await checkExternalRevision();
  if (data.value.biblePath) {
    try {
      const text = await workspace().readText(data.value.biblePath);
      bibleThemes.value = text.split("\n").flatMap(line => {
        const m = line.match(/^##\s+(.+)$/);
        return m?.[1]?.trim().startsWith("motivo") || m?.[1]?.trim().startsWith("tema") ? [m[1].trim()] : [];
      });
    } catch { bibleThemes.value = []; }
  }
}

nodeEvent.on("save", async reason => {
  if (rendering.value) throw new Error(t`渲染进行中，请完成或取消后再切换`);
  if (reason === "reload" && playing.value) throw new Error(t`预览进行中，请停止后再刷新`);
  if (dirty.value) await saveSheet();
});
nodeEvent.on("delete", async () => {
  // ACT: the canonical sheet and shared assets are project documents, not
  // node-owned files; deleting this node never deletes them.
  renderController.value?.abort();
  stopPreview();
});

// --- Agent tools (same validation + snapshot persistence as the UI) ---
const cuePatchSchema = z.looseObject({
  scene: z.string().optional(),
  sequence: z.string().optional(),
  plannedStartSeconds: z.number().min(0).optional(),
  plannedEndSeconds: z.number().min(0).optional(),
  verifiedStartSeconds: z.number().min(0).optional(),
  verifiedEndSeconds: z.number().min(0).optional(),
  function: z.string().optional(),
  themeId: z.string().optional(),
  source: z.enum(["score", "diegetic", "ambience", "sfx", "dialogue", "narration", "silence"]).optional(),
  composition: z.looseObject({
    assetId: z.string().optional(), path: z.string().optional(), version: z.string().optional(), reused: z.boolean().optional(),
  }).optional(),
  prompt: z.string().optional(),
  assetInSeconds: z.number().min(0).optional(),
  assetOutSeconds: z.number().min(0).optional(),
  volumeDb: z.number().optional(),
  pan: z.number().min(-1).max(1).optional(),
  silenceMode: z.enum(["all", "music", "ambience", "effects", "nonVoice"]).optional(),
  fadeInSeconds: z.number().min(0).optional(),
  fadeOutSeconds: z.number().min(0).optional(),
  layer: z.string().optional(),
  muted: z.boolean().optional(),
  duckUnderDialogue: z.boolean().optional(),
  approvalStatus: z.enum(["proposed", "approved", "rejected"]).optional(),
  generationStatus: z.enum(["not-needed", "pending", "generated", "reused", "failed"]).optional(),
});

async function applyToolMutation(mutate: () => void) {
  if (rendering.value) throw new Error(t`渲染进行中，请稍后重试`);
  mutate();
  const revision = await saveSheet();
  return { revision, sheet: sheet.value };
}

nodeTools.register({
  name: "getCueSheet",
  description: "读取当前 Cue Sheet 文档、修订号与片段列表；documento canónico en el archivo del nodo",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    if (!snapshot.value) await loadSheet(data.value.sheetPath).catch(() => {});
    signal?.throwIfAborted();
    return { path: data.value.sheetPath, revision: snapshot.value?.revision, sheet: sheet.value, dirty: dirty.value, conflict: conflict.value, layers: layers.value, biblePath: data.value.biblePath, preserveNativeAudio: data.value.preserveNativeAudio !== false };
  },
});
nodeTools.register({
  name: "createCueSheet",
  description: "Crear (si no existe) y abrir una Cue Sheet en la ruta indicada; nunca sobrescribe una existente",
  parameters: z.strictObject({ production: z.string().min(1), path: z.string().min(1).optional() }),
  async execute({ production, path }, { signal }) {
    signal?.throwIfAborted();
    const target = path ?? data.value.sheetPath;
    try {
      const snap = await workspace().readTextSnapshot(target);
      suppressDirty.value = true;
      sheet.value = JSON.parse(snap.text) as MusicCueSheet;
      snapshot.value = snap;
      data.value.sheetPath = target;
      data.value.revision = snap.revision;
      dirty.value = false;
      suppressDirty.value = false;
      return { created: false, revision: snap.revision, sheet: sheet.value };
    } catch {
      suppressDirty.value = true;
      sheet.value = emptyCueSheet(production);
      snapshot.value = undefined;
      data.value.sheetPath = target;
      suppressDirty.value = false;
      const revision = await saveSheet(true);
      return { created: true, revision, sheet: sheet.value };
    }
  },
});
nodeTools.register({
  name: "addCue",
  description: "Añadir un cue a la Cue Sheet (persiste con el mismo snapshot/revisión que la edición visual); sin autorización implícita de generación",
  parameters: cuePatchSchema.extend({ scene: z.string().min(1), source: z.enum(["score", "diegetic", "ambience", "sfx", "dialogue", "narration", "silence"]) }),
  async execute(patch, { signal }) {
    signal?.throwIfAborted();
    let created: MusicCue | undefined;
    const result = await applyToolMutation(() => { created = addCueAt(patch.layer ?? "", patch.plannedStartSeconds ?? playhead.value, patch as Partial<MusicCue>); });
    return { cue: created, ...result };
  },
});
nodeTools.register({
  name: "updateCue",
  description: "Modificar campos de un cue existente por id (tiempos, volumen, fundidos, activo, estados); persiste con snapshot/revisión",
  parameters: z.strictObject({ id: z.string().min(1), patch: cuePatchSchema }),
  async execute({ id: cueId, patch }, { signal }) {
    signal?.throwIfAborted();
    const result = await applyToolMutation(() => {
      const cue = sheet.value.cues.find(item => item.id === cueId);
      if (!cue) throw new Error(`${t`片段不存在`}：${cueId}`);
      Object.assign(cue, patch, patch.composition ? { composition: { ...cue.composition, ...patch.composition } } : {});
    });
    return { cue: sheet.value.cues.find(item => item.id === cueId), ...result };
  },
});
nodeTools.register({
  name: "deleteCue",
  description: "Eliminar un cue de la Cue Sheet sin borrar nunca el activo de audio original",
  parameters: z.strictObject({ id: z.string().min(1) }),
  async execute({ id: cueId }, { signal }) {
    signal?.throwIfAborted();
    return applyToolMutation(() => {
      sheet.value.cues = sheet.value.cues.filter(item => item.id !== cueId);
      if (selectedCueId.value === cueId) selectedCueId.value = undefined;
    });
  },
});
nodeTools.register({
  name: "linkCueAsset",
  description: "Vincular un activo real del workspace a un cue (ruta, assetId, versión); marcar reutilización cuando corresponda",
  parameters: z.strictObject({ cueId: z.string().min(1), path: z.string().min(1), assetId: z.string().optional(), version: z.string().optional(), reused: z.boolean().optional() }),
  async execute({ cueId, path, assetId, version, reused }, { signal }) {
    signal?.throwIfAborted();
    const result = await applyToolMutation(() => {
      const cue = sheet.value.cues.find(item => item.id === cueId);
      if (!cue) throw new Error(`${t`片段不存在`}：${cueId}`);
      cue.composition = { ...cue.composition, path, assetId: assetId ?? cue.composition.assetId, version: version ?? cue.composition.version, reused: reused ?? cue.composition.reused };
      if (cue.generationStatus === "not-needed") cue.generationStatus = "reused";
    });
    return { cue: sheet.value.cues.find(item => item.id === cueId), ...result };
  },
});
nodeTools.register({
  name: "validateCueSheet",
  description: "Validar la Cue Sheet actual (working copy) sin guardar",
  parameters: z.strictObject({}),
  execute() {
    const errors = validateCueSheet(sheet.value);
    return { valid: !errors.length, errors, revision: snapshot.value?.revision, dirty: dirty.value };
  },
});
nodeTools.register({
  name: "saveCueSheet",
  description: "Guardar la Cue Sheet con snapshot/revisión (detección de conflicto si hubo edición externa)",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    const revision = await saveSheet();
    return { revision, sheet: sheet.value };
  },
});
nodeTools.register({
  name: "reloadCueSheet",
  description: "Recargar la Cue Sheet desde el documento canónico, descartando cambios locales sin guardar",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    await loadSheet(data.value.sheetPath);
    return { revision: snapshot.value?.revision, sheet: sheet.value };
  },
});
nodeTools.register({
  name: "renderMix",
  description: "Renderizar la mezcla de la Cue Sheet (revisión actual, guardada antes de renderizar) con FFmpeg local; no genera música nueva; salida audio y, si hay vídeo conectado, vídeo con mezcla. preserveNativeAudio=true conserva el audio original del vídeo; =false lo sustituye por la nueva mezcla (si el vídeo no tiene pista de audio, se ignora sin error)",
  parameters: z.strictObject({ preserveNativeAudio: z.boolean().optional() }),
  async execute({ preserveNativeAudio }, { signal }) {
    signal?.throwIfAborted();
    if (preserveNativeAudio !== undefined) data.value.preserveNativeAudio = preserveNativeAudio;
    void startRender().catch(() => {});
    return { status: "rendering", preserveNativeAudio: data.value.preserveNativeAudio !== false };
  },
});
nodeTools.register({
  name: "cancelRender",
  description: "Cancelar el render en curso de este nodo",
  parameters: z.strictObject({}),
  execute() { cancelRender(); return { status: renderState.value.status }; },
});
nodeTools.register({
  name: "getRenderStatus",
  description: "Consultar estado del render, progreso y última salida renderizada con su revisión",
  parameters: z.strictObject({}),
  execute() {
    return { ...renderState.value, lastRender: lastRender.value, currentRevision: snapshot.value?.revision, outputs: { audio: outputs.value.audio, video: outputs.value.video, document: outputs.value.document } };
  },
});

onScopeDispose(() => {
  renderController.value?.abort();
  stopPreview();
  for (const { objectUrl } of previewPlayers.values()) URL.revokeObjectURL(objectUrl);
  previewPlayers.clear();
});

void loadSheet(data.value.sheetPath).catch(() => { /* created explicitly on first save */ });
</script>

<style scoped lang="scss">
.soundtrackContent { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
.sheetRow { display: flex; align-items: center; gap: 4px; }
.sheetMeta { display: flex; gap: 8px; font-size: 11px; color: var(--el-text-color-secondary); flex-wrap: wrap; }
.conflict { color: var(--el-color-danger); }
.dirty { color: var(--el-color-warning); }
.layerToggles { display: flex; flex-wrap: wrap; gap: 4px; }
.layerTag { cursor: pointer; }
.transportRow, .renderRow { display: flex; align-items: center; gap: 8px; }
.playheadReadout { font-variant-numeric: tabular-nums; font-size: 12px; min-width: 44px; }
.lastRender { font-size: 11px; color: var(--el-text-color-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.renderError { font-size: 12px; color: var(--el-color-danger); }
.nativeAudioSelect { width: 132px; flex: none; }
.editorLayout { display: flex; gap: 14px; min-height: 420px; }
.editorMain { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 8px; }
.inspector { width: 320px; flex: none; overflow-y: auto; max-height: 72vh; display: flex; flex-direction: column; gap: 6px; padding-right: 4px; }
.editorStatus { display: flex; gap: 12px; flex-wrap: wrap; font-size: 12px; color: var(--el-text-color-secondary); }
.inlinePair { display: flex; gap: 8px; } .inlinePair > * { flex: 1; min-width: 0; }
.toggleRow { display: flex; gap: 16px; align-items: center; }
.timingReadout { display: flex; flex-direction: column; font-size: 12px; color: var(--el-text-color-regular); }
.waveformCanvas { width: 100%; height: 48px; color: var(--el-color-primary); }
</style>
