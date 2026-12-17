<template>
  <el-popover v-model:visible="settingsVisible" trigger="click" placement="top-start" width="min(380px, calc(100vw - 24px))" :disabled="disabled" :showArrow="false" :popperStyle="{ padding: '16px' }">
    <template #reference>
      <el-button class="settingsButton" text size="small" :disabled="disabled" :aria-expanded="settingsVisible" aria-label="音频生成设置">
        <icon-adjustments-horizontal :size="15" aria-hidden="true" />
        <span v-if="hideTtsControls">MP3</span>
        <span v-else>{{ languageLabel }} · {{ sampleRate / 1000 }}k · {{ format }}</span>
        <component :is="settingsVisible ? IconChevronDown : IconChevronUp" :size="14" aria-hidden="true" />
      </el-button>
    </template>
    <div class="generationSettings nodrag nopan nowheel" @pointerdown.stop @mousedown.stop @dblclick.stop @keydown.stop @wheel.stop>
      <div class="settingsHeader">
        <icon-adjustments-horizontal :size="17" aria-hidden="true" />
        <span>音频参数</span>
      </div>
      <div v-if="!hideTtsControls" class="settingsFields">
        <div class="settingField">
          <span class="fieldLabel">语种</span>
          <el-segmented v-model="language" :options="languageOptions" :disabled="disabled" block aria-label="音频语种" />
        </div>
        <div class="settingField">
          <span class="fieldLabel">采样率</span>
          <el-segmented v-model="sampleRate" :options="sampleRates" :disabled="disabled" block aria-label="音频采样率" />
        </div>
        <div class="settingField">
          <span class="fieldLabel">输出格式</span>
          <el-segmented v-model="format" :options="formats" :disabled="disabled" block aria-label="音频输出格式" />
        </div>
      </div>
      <div v-if="hideTtsControls" class="settingsSummary">MP3 · 目标时长与音乐预算见上方设置</div>
      <div v-else class="settingsSummary">{{ languageLabel }} · {{ sampleRate / 1000 }} kHz · {{ formatLabels[format] ?? format }}</div>
      <div v-if="model?.providerId === 'elevenLabs'" class="settingField">
        <span class="fieldLabel">语音档案</span>
        <el-select
          :modelValue="(other.voiceProfileId as string) ?? ''"
          size="small" clearable filterable :disabled="disabled" :placeholder="t`选择档案（可选）`" aria-label="语音档案"
          @update:modelValue="(value: string) => { other.voiceProfileId = value || undefined; }">
          <el-option v-for="profile in voiceProfiles" :key="profile.id" :label="profile.character ? `${profile.name} · ${profile.character}` : profile.name" :value="profile.id" />
        </el-select>
      </div>
      <div v-if="model?.providerId === 'elevenLabsMcp'" class="mcpVoices">
        <div class="settingField">
          <span class="fieldLabel">{{ t`搜索` }}</span>
          <el-input v-model="mcpSearch" size="small" clearable :disabled="disabled || mcpLoading" :placeholder="t`搜索`" aria-label="搜索" @keyup.enter="loadMcpVoices(true)" @clear="loadMcpVoices(true)" />
        </div>
        <div class="settingField">
          <span class="fieldLabel">语种</span>
          <el-select v-model="mcpLanguage" size="small" :disabled="disabled || mcpLoading" aria-label="语种" @update:modelValue="loadMcpVoices(true)">
            <el-option :label="t`全部`" value="" />
            <el-option v-for="option in mcpLanguageOptions" :key="option.value" :label="option.label" :value="option.value" />
          </el-select>
        </div>
        <div class="settingField">
          <span class="fieldLabel">{{ t`选择声音` }}</span>
          <el-select
            :modelValue="(other.voice as string) ?? ''"
            size="small" filterable :disabled="disabled || mcpLoading" :placeholder="t`选择声音`" aria-label="选择声音"
            @update:modelValue="(value: string) => { other.voice = value || undefined; }">
            <el-option v-for="voice in mcpVoiceOptions" :key="voice.voice" :label="voice.label" :value="voice.voice" />
          </el-select>
        </div>
        <div class="mcpVoiceFilters">
          <el-segmented v-model="mcpCategory" :options="mcpCategoryOptions" size="small" :disabled="disabled || mcpLoading" aria-label="声音类别" @update:modelValue="loadMcpVoices(true)" />
          <el-button size="small" text :loading="mcpLoading" :disabled="disabled || !mcpHasMore" @click="loadMcpVoices(false)">{{ t`加载更多` }}</el-button>
        </div>
        <div class="settingsSummary">{{ t`此路线不提供时间对齐` }}</div>
      </div>
      <modelForm v-model="other" :rules="visibleRules" :disabled="disabled" />
    </div>
  </el-popover>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { ElButton, ElInput, ElOption, ElPopover, ElSegmented, ElSelect } from "element-plus";
import { IconAdjustmentsHorizontal, IconChevronDown, IconChevronUp } from "@tabler/icons-vue";
import { t } from "@toonflow/i18n/vue";
import type { NodeMediaModel } from "@toonflow/nodes-scaffold/runtime";
import modelForm from "@toonflow/node-shared/modelForm";
import { languageOptions, sampleRateOptions, formatOptions } from "../audioSettings";

const props = defineProps<{ model?: NodeMediaModel; disabled?: boolean; hideTtsControls?: boolean; voiceProfiles?: { id: string; name: string; character?: string }[] }>();
// ACT (MCP-MEDIA-2a §3): para elevenLabsMcp la voz se elige con el buscador
// paginado de abajo (campo `voice` persistido en `other`, el mismo rule del
// modelo); el select genérico de options se omitiría con solo la 1ª página.
const visibleRules = computed(() => (props.model?.rules ?? []).filter(rule => rule.field !== "voiceProfileId" && !(props.model?.providerId === "elevenLabsMcp" && rule.field === "voice")));

const settingsVisible = ref(false);
const language = defineModel<string>("language", { required: true });
const sampleRate = defineModel<number>("sampleRate", { required: true });
const format = defineModel<string>("format", { required: true });
const other = defineModel<Record<string, unknown>>("other", { required: true });
interface McpVoiceOption { title: string; voice: string; category?: string; language?: string }
const mcpSearch = ref("");
const mcpLanguage = ref("");
const mcpCategory = ref("");
const mcpLanguageOptions = [
  { label: "Español", value: "es" }, { label: "English", value: "en" }, { label: "中文", value: "zh" },
  { label: "Português", value: "pt" }, { label: "Deutsch", value: "de" }, { label: "Français", value: "fr" },
  { label: "Italiano", value: "it" }, { label: "日本語", value: "ja" }, { label: "한국어", value: "ko" },
];
const mcpCategoryOptions = [
  { label: t`全部`, value: "" }, { label: "professional", value: "professional" }, { label: "premade", value: "premade" },
];
const mcpVoices = ref<McpVoiceOption[]>([]);
const mcpCursor = ref<string>();
const mcpHasMore = ref(false);
const mcpLoading = ref(false);
let mcpRequest = 0;
const mcpVoiceOptions = computed(() => {
  const options = mcpVoices.value
    .filter(voice => mcpCategory.value !== "premade" || voice.category === "premade")
    .map(voice => ({ ...voice, label: [voice.title, voice.category, voice.language].filter(Boolean).join(" · ") }));
  const selected = other.value.voice as string | undefined;
  if (selected && !options.some(option => option.voice === selected)) {
    const known = (props.model?.voices ?? []).find(voice => voice.voice === selected);
    options.unshift({ title: known?.title ?? selected, voice: selected, category: known?.category, language: known?.language, label: known?.title ?? selected });
  }
  return options;
});
async function loadMcpVoices(reset: boolean) {
  if (props.model?.providerId !== "elevenLabsMcp" || props.disabled) return;
  const request = ++mcpRequest;
  mcpLoading.value = true;
  try {
    const params = new URLSearchParams({ pageSize: "100" });
    if (mcpSearch.value.trim()) params.set("search", mcpSearch.value.trim());
    if (mcpLanguage.value) params.set("languages", mcpLanguage.value);
    if (mcpCategory.value === "professional") params.set("voiceCategory", "professional");
    if (!reset && mcpCursor.value) params.set("cursor", mcpCursor.value);
    const response = await fetch(`/api/ai/media/elevenLabsMcpVoices?${params}`, { headers: { "x-toonflow-workspace": "1" } });
    const body = await response.json().catch(() => null) as { data?: { voices?: McpVoiceOption[]; hasMore?: boolean; nextCursor?: string } } | null;
    if (request !== mcpRequest) return;
    if (!response.ok || !body?.data) throw new Error(`HTTP ${response.status}`);
    const incoming = body.data.voices ?? [];
    mcpVoices.value = reset ? incoming : [...mcpVoices.value, ...incoming.filter(voice => !mcpVoices.value.some(item => item.voice === voice.voice))];
    mcpHasMore.value = body.data.hasMore === true;
    mcpCursor.value = body.data.nextCursor;
  } catch {
    if (request !== mcpRequest) return;
    // ACT: sin descubrimiento (bloqueo de autorización/readiness) se conserva
    // lo ya cargado del catálogo del modelo; nunca se inventan voces.
    if (reset) mcpVoices.value = (props.model?.voices ?? []).map(voice => ({ title: voice.title, voice: voice.voice, category: voice.category, language: voice.language }));
    mcpHasMore.value = false;
    mcpCursor.value = undefined;
  } finally {
    if (request === mcpRequest) mcpLoading.value = false;
  }
}
watch(() => props.model?.providerId, providerId => {
  if (providerId === "elevenLabsMcp") void loadMcpVoices(true);
}, { immediate: true });
const formatLabels: Record<string, string> = { wav: "WAV", mp3: "MP3", pcm: "PCM", ogg_opus: "Ogg Opus" };
const sampleRates = sampleRateOptions.map(value => ({ label: `${value / 1000}k`, value }));
const formats = formatOptions.map(value => ({ label: value === "ogg_opus" ? "Opus" : formatLabels[value], value }));
const languageLabel = computed(() => languageOptions.find(item => item.value === language.value)?.label ?? language.value);
</script>

<style scoped lang="scss">
.settingsButton {
  flex-shrink: 0;
  :deep(> span) { gap: 6px; }
}

.generationSettings {
  text-align: left;

  .settingsHeader {
    display: flex;
    align-items: center;
    gap: 8px;
    padding-bottom: 12px;
    margin-bottom: 14px;
    border-bottom: 1px solid var(--el-border-color-lighter);
    color: var(--el-text-color-primary);
    font-size: 13px;
    font-weight: 600;
  }

  .settingsFields {
    display: flex;
    flex-direction: column;
    gap: 14px;

    .settingField {
      display: flex;
      align-items: center;
      gap: 12px;

      .fieldLabel {
        flex: 0 0 60px;
        color: var(--el-text-color-secondary);
        font-size: 12px;
      }

      .el-segmented {
        flex: 1;
        min-width: 0;
        --el-border-radius-base: 8px;
        --el-segmented-item-selected-bg-color: var(--el-fill-color-darker);
        --el-segmented-item-selected-color: var(--el-text-color-primary);

        :deep(.el-segmented__item) { min-width: 0; padding: 0 6px; }
        :deep(.el-segmented__item-label) { font-size: 12px; }
      }
    }
  }

  .settingsSummary {
    margin-top: 14px;
    color: var(--el-text-color-placeholder);
    font-size: 11px;
    line-height: 18px;
    text-align: right;
  }

  .mcpVoices {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px solid var(--el-border-color-lighter);

    .settingField {
      display: flex;
      align-items: center;
      gap: 12px;

      .fieldLabel {
        flex: 0 0 60px;
        color: var(--el-text-color-secondary);
        font-size: 12px;
      }

      .el-select, .el-input { flex: 1; min-width: 0; }
    }

    .mcpVoiceFilters {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }

    .settingsSummary { margin-top: 0; text-align: left; }
  }
}
</style>
