<template>
  <div class="cueTimeline">
    <div class="timelineToolbar">
      <span class="timeReadout">{{ formatTime(playhead) }} / {{ formatTime(totalSeconds) }}</span>
      <label>{{ t`缩放` }}<input v-model.number="pxPerSec" type="range" min="2" max="80" step="1" aria-label="缩放" /></label>
      <label>{{ t`吸附` }}
        <el-select v-model="snap" size="small" style="width: 86px" aria-label="吸附">
          <el-option :label="t`关`" :value="0" />
          <el-option label="0.1s" :value="0.1" />
          <el-option label="0.5s" :value="0.5" />
          <el-option label="1s" :value="1" />
        </el-select>
      </label>
      <slot name="toolbar" />
    </div>
    <div ref="scroller" class="timelineScroll" @scroll="onScroll">
      <div class="timelineBody" :style="{ width: `${labelWidth + totalSeconds * pxPerSec}px` }">
        <div class="rulerRow">
          <div class="laneLabel rulerLabel">{{ t`时间` }}</div>
          <div ref="ruler" class="ruler" :style="{ width: `${totalSeconds * pxPerSec}px` }" @pointerdown="onRulerDown">
            <span v-for="tick in ticks" :key="tick" class="tick" :style="{ left: `${tick * pxPerSec}px` }">{{ tick }}s</span>
            <div class="playhead" :style="{ left: `${playhead * pxPerSec}px` }" />
          </div>
        </div>
        <div v-for="layer in layers" :key="layer" class="laneRow">
          <div class="laneLabel" :class="{ muted: mutedLayers.includes(layer) }">
            <span class="laneName">{{ layerLabel(layer) }}</span>
            <el-button size="small" text :type="mutedLayers.includes(layer) ? 'danger' : 'default'" :aria-pressed="mutedLayers.includes(layer)" @click.stop="emit('toggleMute', layer)">M</el-button>
            <el-button size="small" text :type="soloLayers.includes(layer) ? 'warning' : 'default'" :aria-pressed="soloLayers.includes(layer)" @click.stop="emit('toggleSolo', layer)">S</el-button>
            <el-button size="small" text :icon="IconPlus" :title="t`在该层新建片段`" :aria-label="t`在该层新建片段`" @click.stop="emit('createCue', { layer, atSeconds: playhead })" />
          </div>
          <div class="laneTrack" :style="{ width: `${totalSeconds * pxPerSec}px` }" @dblclick="onLaneDoubleClick($event, layer)">
            <div
              v-for="cue in cuesByLayer(layer)"
              :key="cue.id"
              class="cueBlock"
              :class="[`source-${cue.source}`, { selected: cue.id === selectedId, muted: !audible(cue) }]"
              :style="blockStyle(cue)"
              :title="`${cue.id} · ${cue.scene} · ${formatTime(cue.plannedStartSeconds)}–${formatTime(cue.plannedEndSeconds)}`"
              @pointerdown="onBlockDown($event, cue, 'move')">
              <span class="trimHandle trimLeft" @pointerdown.stop="onBlockDown($event, cue, 'trimLeft')" />
              <span class="cueLabel">{{ cue.id }}<template v-if="cue.source === 'silence'"> · {{ t`静音` }}</template></span>
              <span v-if="cue.verifiedStartSeconds !== undefined" class="verifiedMark" :style="{ left: `${(cue.verifiedStartSeconds - cue.plannedStartSeconds) * pxPerSec}px` }" :title="t`已验证起始`" />
              <span class="trimHandle trimRight" @pointerdown.stop="onBlockDown($event, cue, 'trimRight')" />
            </div>
            <div class="playhead lanePlayhead" :style="{ left: `${playhead * pxPerSec}px` }" />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { ElButton, ElOption, ElSelect } from "element-plus";
import { IconPlus } from "@tabler/icons-vue";
import { t } from "@toonflow/i18n/vue";
import { cueAudible, cueDuration, cueLayer, cueSheetLayers, sheetEndSeconds, type MusicCue, type MusicCueSheet } from "../cueSheet";

const props = defineProps<{ sheet: MusicCueSheet; mutedLayers: string[]; soloLayers: string[] }>();
const selectedId = defineModel<string | undefined>("selectedId");
const playhead = defineModel<number>("playhead", { default: 0 });
const emit = defineEmits<{
  toggleMute: [layer: string];
  toggleSolo: [layer: string];
  createCue: [input: { layer: string; atSeconds: number }];
}>();

const labelWidth = 132;
const pxPerSec = ref(10);
const snap = ref(0.5);
const scroller = ref<HTMLElement>();

const layers = computed(() => cueSheetLayers(props.sheet));
const totalSeconds = computed(() => Math.max(30, Math.ceil(sheetEndSeconds(props.sheet)) + 10));
const ticks = computed(() => {
  const step = pxPerSec.value >= 40 ? 1 : pxPerSec.value >= 12 ? 5 : 10;
  return Array.from({ length: Math.floor(totalSeconds.value / step) + 1 }, (_, i) => i * step);
});

function layerLabel(layer: string): string {
  const labels: Record<string, string> = {
    narration: t`旁白`, dialogue: t`对白`, ambience: t`环境声`, sfx: t`拟音与音效`, diegetic: t`画内音乐`, score: t`配乐`,
  };
  return labels[layer] ?? layer;
}
function cuesByLayer(layer: string) {
  return props.sheet.cues.filter(cue => cueLayer(cue) === layer);
}
function audible(cue: MusicCue) {
  return cueAudible(cue, { mutedLayers: new Set(props.mutedLayers), soloLayers: new Set(props.soloLayers) });
}
function blockStyle(cue: MusicCue) {
  return {
    left: `${cue.plannedStartSeconds * pxPerSec.value}px`,
    width: `${Math.max(6, cueDuration(cue) * pxPerSec.value)}px`,
  };
}
function formatTime(seconds: number): string {
  const whole = Math.max(0, seconds);
  const minutes = Math.floor(whole / 60);
  const rest = (whole % 60).toFixed(1).padStart(4, "0");
  return minutes > 0 ? `${minutes}:${rest}` : `${rest}s`;
}
function snapSeconds(value: number): number {
  if (!snap.value) return Math.round(value * 100) / 100;
  return Math.round(value / snap.value) * snap.value;
}
function onScroll() { /* ruler is inside the same scroller; kept for symmetry */ }

function timeAt(clientX: number, element: HTMLElement): number {
  const rect = element.getBoundingClientRect();
  return snapSeconds(Math.max(0, (clientX - rect.left) / pxPerSec.value));
}

function onRulerDown(event: PointerEvent) {
  const ruler = event.currentTarget as HTMLElement;
  ruler.setPointerCapture(event.pointerId);
  const move = (e: PointerEvent) => { playhead.value = timeAt(e.clientX, ruler); };
  move(event);
  const up = () => { ruler.removeEventListener("pointermove", move); ruler.removeEventListener("pointerup", up); };
  ruler.addEventListener("pointermove", move);
  ruler.addEventListener("pointerup", up);
}

function onLaneDoubleClick(event: MouseEvent, layer: string) {
  if ((event.target as HTMLElement).closest(".cueBlock")) return;
  const track = event.currentTarget as HTMLElement;
  emit("createCue", { layer, atSeconds: timeAt(event.clientX, track) });
}

type DragMode = "move" | "trimLeft" | "trimRight";
function onBlockDown(event: PointerEvent, cue: MusicCue, mode: DragMode) {
  event.preventDefault();
  event.stopPropagation();
  selectedId.value = cue.id;
  const block = (event.currentTarget as HTMLElement).closest(".cueBlock") as HTMLElement;
  block.setPointerCapture(event.pointerId);
  const startX = event.clientX;
  const original = { start: cue.plannedStartSeconds, end: cue.plannedEndSeconds, assetIn: cue.assetInSeconds ?? 0, assetOut: cue.assetOutSeconds ?? (cue.assetInSeconds ?? 0) + cueDuration(cue) };
  const move = (e: PointerEvent) => {
    const delta = snapSeconds((e.clientX - startX) / pxPerSec.value);
    if (mode === "move") {
      const duration = original.end - original.start;
      const start = Math.max(0, original.start + delta);
      cue.plannedStartSeconds = Math.round(start * 100) / 100;
      cue.plannedEndSeconds = Math.round((start + duration) * 100) / 100;
    } else if (mode === "trimLeft") {
      const assetIn = Math.max(0, original.assetIn + delta);
      const shift = assetIn - original.assetIn;
      const start = Math.max(0, original.start + shift);
      if (start < original.end - 0.05) {
        cue.assetInSeconds = Math.round(assetIn * 100) / 100;
        cue.plannedStartSeconds = Math.round(start * 100) / 100;
      }
    } else {
      const assetOut = Math.max(original.assetIn + 0.05, original.assetOut + delta);
      cue.assetOutSeconds = Math.round(assetOut * 100) / 100;
      cue.plannedEndSeconds = Math.round((original.start + (assetOut - original.assetIn)) * 100) / 100;
    }
  };
  const up = () => { block.removeEventListener("pointermove", move); block.removeEventListener("pointerup", up); };
  block.addEventListener("pointermove", move);
  block.addEventListener("pointerup", up);
}

defineExpose({ scrollToTime(seconds: number) { scroller.value?.scrollTo({ left: Math.max(0, seconds * pxPerSec.value - 40) }); } });
</script>

<style scoped lang="scss">
.cueTimeline { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.timelineToolbar { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; font-size: 12px; color: var(--el-text-color-regular); }
.timeReadout { font-variant-numeric: tabular-nums; min-width: 110px; }
.timelineScroll { overflow: auto; border: 1px solid var(--el-border-color); border-radius: 6px; max-height: 46vh; background: var(--el-fill-color-blank); }
.timelineBody { position: relative; min-width: 100%; }
.rulerRow, .laneRow { display: flex; border-bottom: 1px solid var(--el-border-color-lighter); }
.laneLabel { position: sticky; left: 0; z-index: 3; width: 132px; flex: none; display: flex; align-items: center; gap: 2px; padding: 0 6px; background: var(--el-fill-color); font-size: 12px; border-right: 1px solid var(--el-border-color); }
.laneLabel.muted .laneName { opacity: 0.45; text-decoration: line-through; }
.laneName { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.rulerLabel { font-size: 11px; color: var(--el-text-color-secondary); }
.ruler { position: relative; height: 22px; cursor: pointer; flex: none; }
.tick { position: absolute; top: 3px; font-size: 10px; color: var(--el-text-color-secondary); transform: translateX(2px); }
.tick::before { content: ""; position: absolute; left: -2px; top: 12px; width: 1px; height: 6px; background: var(--el-border-color); }
.laneTrack { position: relative; height: 34px; flex: none; background: repeating-linear-gradient(to right, transparent 0, transparent 49px, var(--el-border-color-extra-light) 49px, var(--el-border-color-extra-light) 50px); }
.playhead { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--el-color-danger); pointer-events: none; z-index: 2; }
.lanePlayhead { opacity: 0.55; }
.cueBlock { position: absolute; top: 4px; height: 26px; border-radius: 4px; padding: 0 10px; overflow: hidden; display: flex; align-items: center; cursor: grab; color: #fff; font-size: 11px; user-select: none; touch-action: none; }
.cueBlock.selected { outline: 2px solid var(--el-color-primary); }
.cueBlock.muted { opacity: 0.4; }
.cueBlock.source-score { background: var(--el-color-primary); }
.cueBlock.source-diegetic { background: #7c5cbf; }
.cueBlock.source-dialogue { background: #2f9e6e; }
.cueBlock.source-narration { background: #1f7a8c; }
.cueBlock.source-ambience { background: #8a97a5; }
.cueBlock.source-sfx { background: #c77d2a; }
.cueBlock.source-silence { background: repeating-linear-gradient(45deg, #9aa4ae 0 6px, #6e7883 6px 12px); }
.trimHandle { position: absolute; top: 0; bottom: 0; width: 9px; cursor: ew-resize; }
.trimLeft { left: 0; } .trimRight { right: 0; }
.cueLabel { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; pointer-events: none; }
.verifiedMark { position: absolute; top: 0; bottom: 0; width: 2px; background: #fff; opacity: 0.85; pointer-events: none; }
</style>
