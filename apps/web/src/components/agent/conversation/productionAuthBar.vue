<template>
  <section class="productionAuthBar" aria-label="Autorización de producción">
    <div class="authHeader">
      <icon-shield-check :size="15" aria-hidden="true" />
      <strong>{{ translate("Autorización de producción") }}</strong>
      <span class="authStatus">{{ translate("Activa") }}</span>
      <div class="authActions">
        <el-button text circle :disabled="disabled || busy" :title="translate('Revocar autorización')" :aria-label="translate('Revocar autorización')" @click="revoke"><icon-shield-off :size="14" /></el-button>
      </div>
    </div>
    <p v-if="productionAuth.createdFromPlanHeading" class="authPlan">{{ productionAuth.createdFromPlanHeading }}</p>
    <p class="authSummary">{{ summary }}</p>
  </section>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { translate } from "@toonflow/i18n/vue";
import { IconShieldCheck, IconShieldOff } from "@tabler/icons-vue";
import type { AgentCommand, AgentProductionAuth } from "@toonflow/server/agent/types";

const props = defineProps<{ productionAuth: AgentProductionAuth; disabled: boolean; busy: boolean }>();
const emit = defineEmits<{ command: [command: AgentCommand] }>();

const capLabels: Record<string, string> = {
  preproductionImages: "imágenes de preproducción", images: "imágenes", videoClips: "clips de vídeo",
  ttsCharacters: "caracteres TTS", musicGenerations: "generaciones de música", extraAttemptsPerClip: "intentos extra/clip",
  creditsVideo: "créditos de vídeo", creditsMusic: "créditos de música", creditsMcp: "créditos MCP",
};

const summary = computed(() => {
  const parts: string[] = [];
  if (props.productionAuth.scope.format) parts.push(props.productionAuth.scope.format);
  if (props.productionAuth.scope.durationSeconds !== undefined) parts.push(`${props.productionAuth.scope.durationSeconds}s`);
  for (const [key, cap] of Object.entries(props.productionAuth.caps)) {
    if (cap === undefined) continue;
    const used = props.productionAuth.used[key as keyof typeof props.productionAuth.used] ?? 0;
    parts.push(`${capLabels[key] ?? key}: ${used}/${cap}`);
  }
  return parts.join(" · ") || translate("Sin topes declarados");
});

function revoke() {
  emit("command", { action: "revokeProductionAuth", id: props.productionAuth.id, revision: props.productionAuth.revision });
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
  gap: 4px;

  .authHeader {
    display: flex;
    align-items: center;
    gap: 7px;
    color: var(--el-text-color-regular);
    font-size: 13px;

    .authStatus { color: var(--el-text-color-secondary); font-size: 12px; }
    .authActions { margin-left: auto; display: flex; }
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
}
</style>
