<template>
  <section class="productionAuthBar" aria-label="Autorización de producción">
    <div class="authHeader">
      <icon-shield-check :size="15" aria-hidden="true" />
      <strong>{{ translate("Autorización de producción") }}</strong>
      <span class="authStatus">{{ translate("Activa") }}</span>
      <div class="authActions">
        <el-button v-if="goal?.status === 'active'" text size="small" :disabled="disabled || busy" @click="pauseGoal">{{ translate("Pausar objetivo") }}</el-button>
        <el-button text circle :disabled="disabled || busy" :title="translate('Revocar autorización')" :aria-label="translate('Revocar autorización')" @click="revoke"><icon-shield-off :size="14" /></el-button>
      </div>
    </div>
    <p v-if="productionAuth.createdFromPlanHeading" class="authPlan">{{ productionAuth.createdFromPlanHeading }}</p>
    <p v-if="scopeSummary" class="authSummary">{{ scopeSummary }}</p>
    <div v-if="capRows.length" class="capRows">
      <div v-for="row in capRows" :key="row.key" class="capRow">
        <span class="capLabel">{{ row.label }}</span>
        <el-progress :percentage="row.percent" :stroke-width="6" class="capProgress" />
        <span class="capValues">{{ row.used }}/{{ row.cap }}</span>
      </div>
    </div>
    <div v-if="subAgents?.length" class="teamRow" aria-label="Equipo">
      <span v-for="member in subAgents" :key="member.file" class="teamChip" :title="`${member.name} · ${statusLabel(member.status)}${member.modelId ? ' · ' + member.modelId : ''}`">
        <span class="statusDot" :data-status="member.status" role="img" :aria-label="statusLabel(member.status)" />
        <span class="teamName">{{ member.name }}</span>
        <span v-if="member.modelId" class="teamModel">{{ member.modelId }}</span>
      </span>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { translate } from "@toonflow/i18n/vue";
import { IconShieldCheck, IconShieldOff } from "@tabler/icons-vue";
import type { AgentCommand, AgentGoal, AgentProductionAuth, AgentSubAgent } from "@toonflow/server/agent/types";

const props = defineProps<{ productionAuth: AgentProductionAuth; goal?: AgentGoal | null; subAgents?: AgentSubAgent[]; disabled: boolean; busy: boolean }>();
const emit = defineEmits<{ command: [command: AgentCommand] }>();

const capLabels: Record<string, string> = {
  preproductionImages: "imágenes de preproducción", images: "imágenes", videoClips: "clips de vídeo",
  ttsCharacters: "caracteres TTS", musicGenerations: "generaciones de música", extraAttemptsPerClip: "intentos extra/clip",
  creditsVideo: "créditos de vídeo", creditsMusic: "créditos de música", creditsMcp: "créditos MCP",
};

const capRows = computed(() => Object.entries(props.productionAuth.caps)
  .filter((entry): entry is [string, number] => entry[1] !== undefined)
  .map(([key, cap]) => {
    const used = props.productionAuth.used[key as keyof typeof props.productionAuth.used] ?? 0;
    return { key, label: capLabels[key] ?? key, cap, used, percent: cap > 0 ? Math.min(100, Math.round(used / cap * 100)) : 100 };
  }));

const scopeSummary = computed(() => {
  const parts: string[] = [];
  if (props.productionAuth.scope.format) parts.push(props.productionAuth.scope.format);
  if (props.productionAuth.scope.durationSeconds !== undefined) parts.push(`${props.productionAuth.scope.durationSeconds}s`);
  return parts.join(" · ");
});

const statusLabels: Record<string, string> = {
  running: "En ejecución", completed: "Completado", error: "Error", limited: "Limitado", cancelled: "Cancelado", inputRequired: "Esperando respuesta",
};
function statusLabel(status: string) { return statusLabels[status] ?? translate("Estado por confirmar"); }

function revoke() {
  emit("command", { action: "revokeProductionAuth", id: props.productionAuth.id, revision: props.productionAuth.revision });
}
function pauseGoal() {
  if (props.goal) emit("command", { action: "pause", id: props.goal.id, revision: props.goal.revision });
}
</script>

<style scoped lang="scss">
.productionAuthBar {
  margin: 0 12px 12px;
  border: 1px solid var(--el-border-color);
  border-radius: 12px;
  background: var(--el-bg-color);
  padding: 9px 12px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  .authHeader {
    display: flex;
    align-items: center;
    gap: 7px;
    color: var(--el-text-color-regular);
    font-size: 13px;

    .authStatus { color: var(--el-text-color-secondary); font-size: 12px; }
    .authActions { margin-left: auto; display: flex; align-items: center; gap: 4px; }
  }

  .authPlan {
    margin: 0;
    font-size: 13px;
    color: var(--el-text-color-primary);
  }

  .authSummary {
    margin: 0;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .capRows {
    display: flex;
    flex-direction: column;
    gap: 5px;

    .capRow {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;

      .capLabel { min-width: 148px; color: var(--el-text-color-regular); }
      .capProgress { flex: 1; }
      .capValues { min-width: 64px; text-align: right; color: var(--el-text-color-secondary); font-variant-numeric: tabular-nums; }
    }
  }

  .teamRow {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    padding-top: 2px;

    .teamChip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      max-width: 100%;
      padding: 2px 8px 2px 6px;
      border: 1px solid var(--el-border-color);
      border-radius: 999px;
      font-size: 12px;

      .statusDot {
        flex-shrink: 0;
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: var(--el-text-color-secondary);

        &[data-status="running"] { background: var(--el-color-primary); }
        &[data-status="completed"] { background: var(--el-color-success); }
        &[data-status="error"], &[data-status="cancelled"] { background: var(--el-color-danger); }
        &[data-status="inputRequired"] { background: var(--el-color-warning); }
      }

      .teamName { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .teamModel { color: var(--el-text-color-secondary); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    }
  }
}
</style>
