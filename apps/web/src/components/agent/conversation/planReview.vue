<template>
  <section class="planReview" aria-label="计划评审">
    <header><icon-list-check :size="16" aria-hidden="true" /><strong>计划评审</strong></header>
    <div class="planBody" tabindex="0"><messageMarkdown :content="question.question" :directory="directory" /></div>
    <div v-if="authFields.length" class="authEditor">
      <p class="authHint">{{ translate("Autorización de producción propuesta — ajusta las cifras o vacíalas para quitar un tope antes de aprobar.") }}</p>
      <el-form-item v-for="field in authFields" :key="field.field" :label="field.title" class="authField">
        <el-input-number v-if="field.type === 'inputNumber'" v-model="authValues[field.field] as number" :min="0" controls-position="right" />
        <el-input v-else v-model="authValues[field.field] as string" />
      </el-form-item>
    </div>
    <footer>
      <el-button text size="small" :disabled="submitted" @click="answer('discuss')">讨论</el-button>
      <el-button size="small" :disabled="submitted" @click="answer('reject')">继续规划</el-button>
      <el-button type="primary" size="small" :disabled="submitted" @click="answer('approve')">批准执行</el-button>
    </footer>
  </section>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { IconListCheck } from "@tabler/icons-vue";
import { translate } from "@toonflow/i18n/vue";
import type { AgentToolCall } from "@toonflow/server/agent/types";
import messageMarkdown from "@/components/messageMarkdown.vue";
import http from "@/lib/http";

const props = defineProps<{ question: NonNullable<AgentToolCall["question"]>; directory: string }>();
const emit = defineEmits<{ answered: [callId: string] }>();
const submitted = ref(false);

// Creative Studio (paso 1): campos auth_* editables antes de aprobar. El valor
// propuesto viaja en el placeholder del campo; vaciarlo quita ese tope.
const authFields = computed(() => (props.question.fields ?? []).filter(field => field.field.startsWith("auth_")));
const authValues = reactive<Record<string, number | string>>(Object.fromEntries(authFields.value.map(field => {
  const proposed = Number(field.placeholder);
  return [field.field, field.type === "inputNumber" && Number.isFinite(proposed) ? proposed : field.placeholder ?? ""];
})));

async function answer(decision: "approve" | "reject" | "discuss") {
  if (submitted.value) return;
  submitted.value = true;
  const values: Record<string, string | number> = { decision };
  for (const field of authFields.value) {
    const value = authValues[field.field];
    if (field.type === "inputNumber") {
      if (typeof value === "number" && Number.isFinite(value)) values[field.field] = value;
    } else if (typeof value === "string" && value.trim()) values[field.field] = value.trim();
  }
  try {
    await http({ method: "POST", url: "/api/agent/answer", data: { directory: props.directory, callId: props.question.callId,
      ...(decision === "discuss" ? { cancelled: true } : { values }) } });
    emit("answered", props.question.callId);
  } catch (error) {
    submitted.value = false;
    ElMessage.error(error instanceof Error ? error.message : "请求失败");
  }
}
</script>

<style scoped lang="scss">
.planReview {
  display: flex;
  flex-direction: column;
  min-height: 0;
  max-height: 55%;
  margin: 0 12px 12px;
  border: 1px solid var(--el-border-color);
  border-radius: 12px;
  background: var(--el-bg-color);
  header, footer { display: flex; flex-shrink: 0; align-items: center; gap: 7px; padding: 9px 12px; }
  header { color: var(--el-text-color-regular); border-bottom: 1px solid var(--el-border-color-lighter); font-size: 13px; }
  .planBody { min-height: 0; overflow: auto; padding: 4px 12px; }
  .authEditor {
    flex-shrink: 0;
    padding: 8px 12px 0;
    border-top: 1px solid var(--el-border-color-lighter);
    max-height: 40%;
    overflow: auto;

    .authHint { margin: 0 0 8px; font-size: 12px; color: var(--el-text-color-secondary); }
    .authField { margin-bottom: 8px; }
  }
  footer { justify-content: flex-end; border-top: 1px solid var(--el-border-color-lighter); .el-button { margin: 0; } }
}
</style>
