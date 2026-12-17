<template>
  <el-popover
    v-model:visible="visible"
    :trigger="touchScreen ? 'click' : 'hover'"
    placement="top"
    :width="280"
    :offset="10"
    :showArrow="false"
    popperClass="agentContextPopover">
    <template #reference>
      <el-button class="contextButton" text circle :disabled="disabled" :aria-label="usage?.tokens == null ? '查看上下文用量，暂无数据' : `查看上下文用量，已使用 ${contextPercent.toFixed(1)}%`" title="查看上下文用量">
        <el-progress type="circle" :width="14" :strokeWidth="2" :percentage="Math.min(100, contextPercent)" :color="contextColor" :showText="false" />
      </el-button>
    </template>
    <div class="contextUsage">
      <div class="contextHeader"><span>上下文用量</span><span v-if="usage?.estimated" class="contextHint">估算</span><span v-if="usage?.modelId" class="contextHint">{{ usage.modelId }}</span></div>
      <template v-if="usage?.tokens != null && contextWindow > 0">
        <div class="contextTokens">
          <span>{{ usage.tokens.toLocaleString() }} / {{ contextWindow.toLocaleString() }} tok</span>
          <span>{{ contextPercent.toFixed(1) }}%</span>
        </div>
        <el-progress :percentage="Math.min(100, contextPercent)" :color="contextColor" :showText="false" />
        <div v-if="thresholdState" class="contextTokens"><span>压缩状态</span><span v-if="thresholdState === 'ok'">未接近阈值</span><span v-else-if="thresholdState === 'approaching'">接近自动压缩阈值</span><span v-else-if="thresholdState === 'reached'">已达到自动压缩阈值</span><span v-else>超出模型窗口</span></div>
        <div v-if="usage.remainingTokens !== undefined" class="contextTokens"><span>{{ usage.estimated ? "剩余容量（估算）" : "剩余容量" }}</span><span>{{ usage.remainingTokens.toLocaleString() }} tok</span></div>
        <div v-if="usage.compactionThresholdTokens !== undefined" class="contextTokens"><span>自动压缩阈值（估算）</span><span>{{ usage.compactionThresholdTokens.toLocaleString() }} tok</span></div>
        <div v-if="usage.limits" class="contextTokens"><span>最大输出</span><span>{{ usage.limits.maxOutputTokens.toLocaleString() }} tok</span></div>
        <div v-if="usage.limits?.maxInputTokens !== undefined" class="contextTokens"><span>最大输入</span><span>{{ usage.limits.maxInputTokens.toLocaleString() }} tok</span></div>
        <div v-if="usage.limits" class="contextTokens"><span>窗口/来源</span><span>{{ usage.limits.windowKind === "independent" ? "独立输入输出" : "共享窗口" }} · 窗口 {{ limitSourceLabel(usage.limits.contextWindowSource) }} · 输出 {{ limitSourceLabel(usage.limits.maxTokensSource) }}<template v-if="usage.limits.profile"> · 配置 {{ usage.limits.profile }}</template></span></div>
        <div v-if="usage.initialContextTokens !== undefined" class="contextTokens"><span>初始上下文（估算）</span><span>{{ usage.initialContextTokens.toLocaleString() }} tok</span></div>
        <div v-if="usage.lastStopReason" class="contextTokens"><span>上次停止原因</span><span>{{ usage.lastStopReason }}</span></div>
        <div v-if="nextModelDiffers" class="contextTokens"><span>下一操作模型</span><span>{{ selectedModelId }}</span></div>
        <p v-if="capacityWarning" class="contextWarning">所选模型窗口小于当前占用，请切换更大窗口的模型或先压缩</p>
        <p v-else-if="usage.ready === false" class="contextWarning">当前占用已超过自动压缩阈值</p>
        <div v-if="compactionReduction" class="contextTokens"><span>上次压缩</span><span>{{ compactionReduction.before.toLocaleString() }} → {{ compactionReduction.after.toLocaleString() }} tok</span></div>
      </template>
      <span v-else class="contextHint">{{ usage ? "等待下一次回复更新用量" : "尚无用量数据" }}</span>
      <div v-if="stats" class="contextStats">
        <div class="contextHeader">对话累计用量</div>
        <div class="contextTokens"><span>输入</span><span>{{ inputTokens.toLocaleString() }} tok</span></div>
        <div class="contextTokens"><span>输出</span><span>{{ stats.tokens.output.toLocaleString() }} tok</span></div>
        <div v-if="inputTokens > 0" class="contextTokens"><span>缓存命中</span><span>{{ (stats.tokens.cacheRead / inputTokens * 100).toFixed(1) }}%</span></div>
        <div v-if="stats.tokensPerSecond !== undefined" class="contextTokens"><span>生成速度</span><span>{{ stats.tokensPerSecond.toFixed(1) }} tok/s</span></div>
      </div>
    </div>
  </el-popover>
</template>

<script setup lang="ts">
import { computed } from "vue";
import type { AgentContext, AgentStats } from "@toonflow/server/agent/types";
import { touchScreen } from "@/lib/platform";

const props = defineProps<{ usage?: AgentContext; stats?: AgentStats; contextWindow: number; disabled: boolean; selectedModelId?: string; selectedProviderId?: string; selectedContextWindow?: number; compactionReduction?: { before: number; after: number } }>();
const visible = defineModel<boolean>("visible", { default: false });
const contextPercent = computed(() => props.contextWindow > 0 ? (props.usage?.tokens ?? 0) / props.contextWindow * 100 : 0);
const limitSourceLabels: Record<string, string> = { explicit: "手动覆盖", advertised: "供应商公布", tableExact: "官方目录", piExact: "Pi 目录", piConsensus: "Pi 一致值", profile: "Studio 配置(临时)", tableFuzzy: "模糊匹配", fallback: "兜底值" };
function limitSourceLabel(source?: string) {
  return source ? limitSourceLabels[source] ?? source : "—";
}
// ACT: CTX-1.6 — aviso solo informativo: nunca inicia operaciones; las cifras mostradas vienen del backend.
const nextModelDiffers = computed(() => {
  const usage = props.usage;
  if (!usage?.modelId || !props.selectedModelId) return false;
  // ACT: Gate G A3 — identidad completa (providerId + modelId): el mismo modelId en otro proveedor tambien difiere.
  return props.selectedModelId !== usage.modelId
    || (!!props.selectedProviderId && !!usage.providerId && props.selectedProviderId !== usage.providerId);
});
const capacityWarning = computed(() => (props.selectedContextWindow ?? 0) > 0 && props.usage?.tokens != null && props.usage.tokens > (props.selectedContextWindow ?? 0));
// ACT: Gate G A2 — proximidad segun el umbral efectivo del backend (sin reservas ni formulas nuevas en el frontend).
const thresholdState = computed(() => {
  const threshold = props.usage?.compactionThresholdTokens;
  const tokens = props.usage?.tokens;
  if (!threshold || threshold <= 0 || tokens == null) return undefined;
  if (contextPercent.value > 100) return "exceeded";
  const percent = tokens / threshold * 100;
  return percent >= 100 ? "reached" : percent >= 75 ? "approaching" : "ok";
});
const contextColor = computed(() => thresholdState.value === "reached" || thresholdState.value === "exceeded"
  ? "var(--el-color-danger)"
  : thresholdState.value === "approaching"
    ? "var(--el-color-warning)"
    : thresholdState.value === "ok"
      ? "var(--el-color-primary)"
      : contextPercent.value >= 90 ? "var(--el-color-danger)" : contextPercent.value >= 75 ? "var(--el-color-warning)" : "var(--el-color-primary)");
const inputTokens = computed(() => props.stats ? props.stats.tokens.input + props.stats.tokens.cacheRead + props.stats.tokens.cacheWrite : 0);
</script>

<style lang="scss">
.agentContextPopover {
  .contextUsage {
    display: flex;
    flex-direction: column;
    gap: 12px;

    .contextStats {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .contextHeader,
    .contextTokens {
      display: flex;
      justify-content: space-between;
      gap: 8px;
    }

    .contextHeader {
      color: var(--el-text-color-primary);
    }

    .contextTokens {
      font-size: 12px;
      font-variant-numeric: tabular-nums;
    }

    .contextHint {
      color: var(--el-text-color-secondary);
      font-size: 12px;
    }

    .contextWarning {
      margin: 0;
      color: var(--el-color-warning);
      font-size: 12px;
    }
  }
}
</style>
