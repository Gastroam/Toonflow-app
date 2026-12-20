<template>
  <div class="googleFlowProjects">
    <div class="projectsHeader">
      <h4>Proyecto remoto Google Flow (por workspace)</h4>
      <div class="headerActions">
        <el-button size="small" :disabled="!workspaceDirectory || saving" :loading="loading" @click="loadConfig(false)">Actualizar</el-button>
        <el-button size="small" :disabled="!workspaceDirectory || saving" :loading="loadingRemote" @click="loadConfig(true)">Cargar proyectos remotos</el-button>
      </div>
    </div>
    <el-alert
      v-if="!workspaceDirectory"
      class="projectsAlert"
      type="info"
      :closable="false"
      showIcon
      title="Abre un workspace local para configurar su asociación de proyecto remoto Google Flow. Abrir estos ajustes no crea ningún proyecto remoto." />
    <template v-else>
      <div class="workspaceMeta">
        <span class="metaLabel">Workspace:</span>
        <span class="metaValue">{{ workspaceName }} ({{ workspaceDirectory }})</span>
      </div>
      <div v-if="payload" class="workspaceMeta">
        <span class="metaLabel">Perfil activo:</span>
        <span class="metaValue">{{ payload.profile ?? "(por defecto)" }} @ {{ payload.home }}</span>
      </div>
      <el-alert v-if="errorMessage" class="projectsAlert" type="error" :closable="false" showIcon :title="errorMessage" />
      <template v-if="payload">
        <el-alert
          v-if="payload.workspace.pendingCreation"
          class="projectsAlert"
          type="warning"
          :closable="false"
          showIcon
          :title="`Creación ${payload.workspace.pendingCreation.state === 'uncertain' ? 'incierta' : 'pendiente'}: «${payload.workspace.pendingCreation.label}» (${payload.workspace.pendingCreation.profile || '(defecto)'} @ ${payload.workspace.pendingCreation.home}, ${payload.workspace.pendingCreation.startedAt})${payload.workspace.pendingCreation.error ? ` — ${payload.workspace.pendingCreation.error}` : ''}`" />
        <div v-if="payload.workspace.pendingCreation" class="recoveryRow">
          <span class="recoveryHint">No se reintenta automáticamente para evitar proyectos duplicados. Verifica en Flow y revincula el proyecto existente o limpia el estado pendiente.</span>
          <el-button size="small" type="warning" :loading="saving" @click="clearPending">Limpiar estado pendiente</el-button>
        </div>
        <div class="modeRow">
          <span class="metaLabel">Modo de proyecto:</span>
          <el-select
            :modelValue="payload.workspace.mode"
            size="small"
            :disabled="saving"
            aria-label="Modo de proyecto remoto Google Flow"
            @change="value => updateMode(String(value))">
            <el-option value="auto" label="Automático (crear uno cuando se necesite y reutilizar)" />
            <el-option value="existing" label="Proyecto existente (vincular uno accesible)" />
            <el-option value="independent" label="Generaciones independientes (sin reutilizar)" />
          </el-select>
        </div>
        <div class="statusRow">
          <span class="metaLabel">Estado del vínculo:</span>
          <el-tag size="small" :type="statusTagType">{{ statusLabel }}</el-tag>
          <span v-if="activeBinding" class="metaValue">{{ activeBinding.label }} · {{ activeBinding.id }} ({{ activeBinding.profile || "(defecto)" }})</span>
        </div>
        <div v-if="remoteProjects.length" class="bindRow">
          <el-select v-model="selectedRemoteId" size="small" filterable placeholder="Seleccionar proyecto remoto" aria-label="Proyecto remoto Google Flow">
            <el-option v-for="item in remoteProjects" :key="item.id" :value="item.id" :label="`${item.title || item.id} (${item.id})`" />
          </el-select>
          <el-button size="small" type="primary" :disabled="!selectedRemoteId || saving" :loading="saving" @click="bindSelectedRemote">Vincular seleccionado</el-button>
        </div>
        <div class="bindRow">
          <el-input v-model="manualProjectId" size="small" placeholder="ID de proyecto Flow para revincular" aria-label="ID de proyecto Flow manual" />
          <el-input v-model="manualProjectLabel" size="small" placeholder="Etiqueta opcional" aria-label="Etiqueta del proyecto Flow" />
          <el-button size="small" :disabled="!manualProjectId.trim() || saving" :loading="saving" @click="bindManual">Vincular ID</el-button>
        </div>
        <div v-if="payload.workspace.bindings.length" class="bindingsList">
          <div v-for="binding in payload.workspace.bindings" :key="binding.id" class="bindingItem">
            <div class="bindingInfo">
              <strong>{{ binding.label }}</strong>
              <span class="bindingId">{{ binding.id }}</span>
              <span class="bindingProfile">{{ binding.profile || "(defecto)" }} @ {{ binding.home }} · {{ binding.source }}</span>
            </div>
            <div class="bindingActions">
              <el-tag v-if="binding.id === payload.workspace.activeProjectId" size="small" type="success">Activo</el-tag>
              <el-button v-else size="small" text :disabled="saving" @click="setActive(binding.id)">Usar</el-button>
              <el-button size="small" text type="danger" :disabled="saving" @click="unbind(binding.id)">Desvincular</el-button>
            </div>
          </div>
        </div>
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
import axios from "axios";
import { computed, ref, watch } from "vue";
import { useWorkspaceStore } from "@/stores/workspace";

type Binding = {
  id: string;
  label: string;
  profile: string;
  home: string;
  createdAt: string;
  source: "created" | "existing";
};

type WorkspaceProjectPayload = {
  profile: string | null;
  home: string;
  workspace: {
    mode: "auto" | "existing" | "independent";
    activeProjectId: string | null;
    bindings: Binding[];
    pendingCreation: {
      state: "creating" | "uncertain";
      label: string;
      profile: string;
      home: string;
      startedAt: string;
      error?: string;
    } | null;
  };
  remoteProjects?: { projects?: { flow_project_id?: string; id?: string; title?: string }[] };
};

const workspaceStore = useWorkspaceStore();
const workspaceDirectory = computed(() => workspaceStore.project?.directory ?? "");
const workspaceName = computed(() => workspaceStore.project?.name ?? "");
const payload = ref<WorkspaceProjectPayload | null>(null);
const loading = ref(false);
const loadingRemote = ref(false);
const saving = ref(false);
const errorMessage = ref("");
const selectedRemoteId = ref("");
const manualProjectId = ref("");
const manualProjectLabel = ref("");

const activeBinding = computed(() => payload.value?.workspace.bindings.find(item => item.id === payload.value?.workspace.activeProjectId) ?? null);
const remoteProjects = computed(() => {
  const raw = payload.value?.remoteProjects?.projects ?? [];
  return raw
    .map(item => ({ id: String(item.flow_project_id ?? item.id ?? "").trim(), title: typeof item.title === "string" ? item.title : "" }))
    .filter(item => item.id.length > 0);
});
const statusLabel = computed(() => {
  const ws = payload.value?.workspace;
  if (!ws) return "Sin cargar";
  if (ws.pendingCreation) return ws.pendingCreation.state === "uncertain" ? "Creación incierta" : "Creación pendiente";
  if (ws.mode === "independent") return "Independiente";
  if (activeBinding.value) {
    if (activeBinding.value.home !== payload.value?.home || activeBinding.value.profile !== (payload.value?.profile ?? "")) {
      return "Perfil incompatible";
    }
    return "Vinculado";
  }
  return ws.mode === "auto" ? "Listo (creación diferida)" : "Sin vincular";
});
const statusTagType = computed(() => {
  if (payload.value?.workspace.pendingCreation) return "warning";
  if (statusLabel.value === "Perfil incompatible") return "danger";
  if (statusLabel.value === "Vinculado") return "success";
  return "info";
});

function readError(error: unknown) {
  return axios.isAxiosError(error) ? error.response?.data?.message || error.message : error instanceof Error ? error.message : "Error al consultar proyectos Flow";
}

async function loadConfig(includeRemote: boolean) {
  const directory = workspaceDirectory.value;
  if (!directory) { payload.value = null; return; }
  if (includeRemote) loadingRemote.value = true;
  else loading.value = true;
  errorMessage.value = "";
  try {
    const { data } = await axios.get<{ code: number; data: WorkspaceProjectPayload; message?: string }>("/api/ai/media/googleFlowProjects", {
      params: { directory, includeRemote: includeRemote ? "true" : "false" },
      headers: { "x-toonflow-workspace": "1" },
    });
    if (data.code !== 200 || !data.data) throw new Error(data.message || "No se pudo leer la configuración de proyecto");
    payload.value = data.data;
  } catch (error) {
    errorMessage.value = readError(error);
  } finally {
    loading.value = false;
    loadingRemote.value = false;
  }
}

async function savePatch(patch: Record<string, unknown>) {
  const directory = workspaceDirectory.value;
  if (!directory || saving.value) return;
  saving.value = true;
  errorMessage.value = "";
  try {
    const { data } = await axios.put<{ code: number; data: WorkspaceProjectPayload["workspace"]; message?: string }>("/api/ai/media/googleFlowProjects/save", {
      directory,
      ...patch,
    }, { headers: { "x-toonflow-workspace": "1" } });
    if (data.code !== 200 || !data.data) throw new Error(data.message || "No se pudo guardar la configuración de proyecto");
    if (payload.value) payload.value = { ...payload.value, workspace: data.data };
  } catch (error) {
    errorMessage.value = readError(error);
  } finally {
    saving.value = false;
  }
}

async function updateMode(mode: string) {
  await savePatch({ mode });
}

async function bindSelectedRemote() {
  const item = remoteProjects.value.find(entry => entry.id === selectedRemoteId.value);
  if (!item) return;
  await savePatch({
    bindProject: { id: item.id, label: item.title || item.id, source: "existing" },
    clearPendingCreation: Boolean(payload.value?.workspace.pendingCreation),
  });
  selectedRemoteId.value = "";
}

async function bindManual() {
  const id = manualProjectId.value.trim();
  if (!id) return;
  await savePatch({
    bindProject: { id, label: manualProjectLabel.value.trim() || id, source: "existing" },
    clearPendingCreation: Boolean(payload.value?.workspace.pendingCreation),
  });
  manualProjectId.value = "";
  manualProjectLabel.value = "";
}

async function setActive(id: string) {
  await savePatch({ activeProjectId: id });
}

async function unbind(id: string) {
  await savePatch({ removeProjectId: id });
}

async function clearPending() {
  await savePatch({ clearPendingCreation: true });
}

watch(workspaceDirectory, () => { void loadConfig(false); }, { immediate: true });
</script>

<style lang="scss" scoped>
.googleFlowProjects {
  margin-bottom: 16px;
  padding: 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;
  display: flex;
  flex-direction: column;
  gap: 8px;

  .projectsHeader {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px;

    h4 { margin: 0; font-size: 13px; }
    .headerActions { display: flex; gap: 6px; }
  }

  .projectsAlert { margin-bottom: 2px; }

  .workspaceMeta,
  .statusRow,
  .modeRow {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 8px;
    font-size: 12px;

    .metaLabel { color: var(--el-text-color-secondary); }
    .metaValue { word-break: break-all; font-family: var(--el-font-family-monospace, monospace); }
  }

  .recoveryRow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    font-size: 12px;

    .recoveryHint { color: var(--el-text-color-secondary); }
  }

  .bindRow {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .bindingsList {
    display: flex;
    flex-direction: column;
    gap: 6px;

    .bindingItem {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 6px 8px;
      border: 1px solid var(--el-border-color-extra-light);
      border-radius: 4px;

      .bindingInfo {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        font-size: 12px;

        .bindingId,
        .bindingProfile {
          color: var(--el-text-color-secondary);
          font-family: var(--el-font-family-monospace, monospace);
          word-break: break-all;
        }
      }

      .bindingActions { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
    }
  }
}
</style>
