<template>
  <el-dialog
    v-model="visible"
    title="Alinear texto con audio existente (ElevenLabs nativo)"
    width="min(560px, calc(100vw - 32px))"
    alignCenter
    appendToBody
    :closeOnClickModal="false"
    :closeOnPressEscape="!aligning"
    :showClose="!aligning">
    <div class="alignDialogBody">
      <div class="metaRow">
        <span class="metaLabel">Audio original:</span>
        <span class="metaValue">{{ audioPath || "Sin audio" }}</span>
      </div>
      <div class="metaRow">
        <span class="metaLabel">Estado de timing:</span>
        <el-tag size="small" :type="existingTimings.length ? 'success' : 'info'">
          {{ existingTimings.length ? `${existingTimings.length} timing disponible(s)` : "Sin timing detectado" }}
        </el-tag>
      </div>
      <div v-if="existingTimings.length" class="existingList">
        <span v-for="item in existingTimings" :key="item" class="existingItem">{{ item }}</span>
      </div>
      <el-input
        v-model="transcript"
        type="textarea"
        :rows="5"
        resize="vertical"
        :disabled="aligning"
        placeholder="Pega la transcripción exacta aprobada del audio..."
        aria-label="Transcripción aprobada para alineación forzada" />
      <div class="budgetRow">
        <span class="metaLabel">Caracteres estimados: {{ estimatedChars }}</span>
        <div class="budgetInput">
          <span class="metaLabel">Límite autorizado (maxBillableUnits):</span>
          <el-input-number v-model="maxBillableUnits" size="small" :min="1" :step="10" :precision="0" :disabled="aligning" aria-label="Límite de unidades facturables" />
        </div>
      </div>
      <el-checkbox v-model="authorized" :disabled="aligning">
        Confirmo alinear este audio existente mediante la API nativa de ElevenLabs (sin regenerar narración; operación facturable).
      </el-checkbox>
      <el-alert v-if="errorMessage" type="error" :closable="false" showIcon :title="errorMessage" />
      <el-alert v-if="resultTimingPath" type="success" :closable="false" showIcon :title="`Timing generado y conservado: ${resultTimingPath}`" />
    </div>
    <template #footer>
      <el-button :disabled="aligning" @click="visible = false">Cerrar</el-button>
      <el-button type="primary" :loading="aligning" :disabled="!canSubmit" @click="runAlignment">Alinear audio</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { ElAlert, ElButton, ElCheckbox, ElDialog, ElInput, ElInputNumber, ElTag } from "element-plus";

const props = defineProps<{
  audioPath?: string;
  workspaceDirectory?: string;
  listTimingFiles?: () => Promise<string[]>;
}>();

const visible = defineModel<boolean>({ default: false });
const transcript = ref("");
const maxBillableUnits = ref(100);
const authorized = ref(false);
const aligning = ref(false);
const errorMessage = ref("");
const resultTimingPath = ref("");
const existingTimings = ref<string[]>([]);

const estimatedChars = computed(() => [...transcript.value].length);
const canSubmit = computed(() => (
  Boolean(props.audioPath && props.workspaceDirectory)
  && transcript.value.trim().length > 0
  && estimatedChars.value <= maxBillableUnits.value
  && authorized.value
  && !aligning.value
));

watch(estimatedChars, count => {
  if (count > 0 && maxBillableUnits.value < count) maxBillableUnits.value = count;
});

watch(visible, async isOpen => {
  if (!isOpen) return;
  errorMessage.value = "";
  resultTimingPath.value = "";
  authorized.value = false;
  existingTimings.value = [];
  if (!props.audioPath || !props.listTimingFiles) return;
  const stem = props.audioPath.split(/[\\/]/).at(-1)?.replace(/\.[^.]+$/, "") ?? "";
  try {
    const entries = await props.listTimingFiles();
    existingTimings.value = stem
      ? entries.filter(name => name.endsWith(".timing.json") && name.startsWith(stem))
      : [];
  } catch {
    existingTimings.value = [];
  }
});

async function runAlignment() {
  if (!canSubmit.value || !props.audioPath || !props.workspaceDirectory) return;
  aligning.value = true;
  errorMessage.value = "";
  resultTimingPath.value = "";
  try {
    const response = await fetch("/api/elevenLabs/align", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-toonflow-workspace": "1" },
      body: JSON.stringify({
        directory: props.workspaceDirectory,
        audioPath: props.audioPath,
        transcript: transcript.value,
        maxBillableUnits: maxBillableUnits.value,
      }),
    });
    const data = await response.json() as { code?: number; data?: { timingPath?: string }; message?: string };
    if (!response.ok || data.code !== 200 || !data.data?.timingPath) {
      throw new Error(data.message || `Error HTTP ${response.status} al alinear audio`);
    }
    resultTimingPath.value = data.data.timingPath;
    existingTimings.value = [...new Set([...existingTimings.value, data.data.timingPath.split(/[\\/]/).at(-1) ?? data.data.timingPath])];
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : "No se pudo alinear el audio";
  } finally {
    aligning.value = false;
  }
}
</script>

<style scoped lang="scss">
.alignDialogBody {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 12px;

  .metaRow {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;

    .metaLabel { color: var(--el-text-color-secondary); }
    .metaValue { word-break: break-all; font-family: var(--el-font-family-monospace, monospace); }
  }

  .existingList {
    display: flex;
    flex-direction: column;
    gap: 2px;

    .existingItem {
      color: var(--el-color-success);
      font-family: var(--el-font-family-monospace, monospace);
      word-break: break-all;
    }
  }

  .budgetRow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;

    .budgetInput {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .metaLabel { color: var(--el-text-color-secondary); }
  }
}
</style>
