<template>
  <div class="googleFlowDiagnostics">
    <div class="diagnosticsHeader">
      <h4>Diagnóstico en tiempo de ejecución (solo lectura)</h4>
      <el-button size="small" :loading="loading" @click="loadDiagnostics">Actualizar</el-button>
    </div>
    <el-alert
      v-if="selectedVisibility === 'headless'"
      class="diagnosticsAlert"
      type="warning"
      :closable="false"
      showIcon
      title="Headless forzado: las formas de UI no medidas por gflow (p. ej. nano3 16:9, i2i multi-referencia o sin project, i2v/r2v con límite de créditos) no están soportadas; sus fallos o rechazos son límites de gflow, no errores de ToonFlow. No omite autenticación ni verificaciones." />
    <el-alert v-if="loadError" class="diagnosticsAlert" type="error" :closable="false" showIcon :title="loadError" />
    <template v-if="diagnostics">
      <el-alert
        v-for="(warning, index) in diagnostics.warnings"
        :key="index"
        class="diagnosticsAlert"
        type="warning"
        :closable="false"
        showIcon
        :title="warning" />
      <div class="diagnosticsGrid">
        <div class="diagnosticsRow">
          <span class="diagnosticsLabel">Configurado (ToonFlow)</span>
          <span class="diagnosticsValue">visibilidad={{ diagnostics.browserVisibilityConfigured }} · posición={{ diagnostics.browserWindowPositionConfigured || "(vacío → defecto gflow)" }} · perfil={{ diagnostics.profileConfigured || "(vacío → defecto gflow)" }} · ejecutable={{ diagnostics.commandConfigured || "(auto)" }}</span>
        </div>
        <div class="diagnosticsRow">
          <span class="diagnosticsLabel">Ejecutable efectivo</span>
          <span class="diagnosticsValue">{{ diagnostics.commandResolved ?? "No encontrado" }} ({{ diagnostics.commandSource }})</span>
        </div>
        <div class="diagnosticsRow">
          <span class="diagnosticsLabel">Versión gflow</span>
          <span class="diagnosticsValue">{{ diagnostics.gflowVersion ?? "Desconocida" }}</span>
        </div>
        <div class="diagnosticsRow">
          <span class="diagnosticsLabel">GFLOW_CLI_HOME</span>
          <span class="diagnosticsValue">{{ diagnostics.effectiveHome }} ({{ diagnostics.homeSource }})</span>
        </div>
        <div class="diagnosticsRow">
          <span class="diagnosticsLabel">Perfil efectivo</span>
          <span class="diagnosticsValue">{{ diagnostics.effectiveProfile ?? "Sin definir" }} ({{ diagnostics.profileSource }})</span>
        </div>
        <div class="diagnosticsRow">
          <span class="diagnosticsLabel">Visibilidad efectiva</span>
          <span class="diagnosticsValue">{{ diagnostics.browserVisibility }} ({{ diagnostics.browserVisibilitySource }})</span>
        </div>
        <div class="diagnosticsRow">
          <span class="diagnosticsLabel">Posición de ventana</span>
          <span class="diagnosticsValue">{{ diagnostics.browserWindowPosition }} ({{ diagnostics.browserWindowPositionSource }})</span>
        </div>
        <div class="diagnosticsRow">
          <span class="diagnosticsLabel">Transporte efectivo</span>
          <span class="diagnosticsValue">{{ diagnostics.transport }} ({{ diagnostics.transportSource }})</span>
        </div>
        <div class="diagnosticsRow">
          <span class="diagnosticsLabel">Sesión gráfica</span>
          <span class="diagnosticsValue">{{ diagnostics.displaySession.platform }} · {{ diagnostics.displaySession.xdgSessionType ?? "sin sesión" }} · DISPLAY={{ diagnostics.displaySession.hasDisplay ? "sí" : "no" }} · WAYLAND={{ diagnostics.displaySession.hasWaylandDisplay ? "sí" : "no" }}</span>
        </div>
      </div>
      <div class="musicSection">
        <h5>Flow Music (entorno separado)</h5>
        <div class="diagnosticsGrid">
          <div class="diagnosticsRow">
            <span class="diagnosticsLabel">Ejecutable</span>
            <span class="diagnosticsValue">{{ diagnostics.flowMusic.commandResolved ?? (diagnostics.flowMusic.commandConfigured || "No configurado") }}</span>
          </div>
          <div class="diagnosticsRow">
            <span class="diagnosticsLabel">Versión gflow</span>
            <span class="diagnosticsValue">{{ diagnostics.flowMusic.gflowVersion ?? "—" }}</span>
          </div>
          <div class="diagnosticsRow">
            <span class="diagnosticsLabel">Home</span>
            <span class="diagnosticsValue">{{ diagnostics.flowMusic.home ?? "No configurado" }}</span>
          </div>
          <div class="diagnosticsRow">
            <span class="diagnosticsLabel">Perfil</span>
            <span class="diagnosticsValue">{{ diagnostics.flowMusic.profile ?? "No configurado" }}</span>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import axios from "axios";
import { onMounted, ref, watch } from "vue";

type GoogleFlowDiagnostics = {
  commandConfigured: string;
  profileConfigured: string;
  browserVisibilityConfigured: string;
  browserWindowPositionConfigured: string;
  commandResolved: string | null;
  commandSource: string;
  gflowVersion: string | null;
  effectiveHome: string;
  homeSource: string;
  effectiveProfile: string | null;
  profileSource: string;
  browserVisibility: string;
  browserVisibilitySource: string;
  browserWindowPosition: string;
  browserWindowPositionSource: string;
  transport: string;
  transportSource: string;
  displaySession: {
    platform: string;
    xdgSessionType: string | null;
    hasDisplay: boolean;
    hasWaylandDisplay: boolean;
  };
  flowMusic: {
    commandConfigured: string;
    commandResolved: string | null;
    gflowVersion: string | null;
    home: string | null;
    profile: string | null;
    allowPublicClips: boolean;
    authorized: boolean;
  };
  warnings: string[];
};

const props = defineProps<{ selectedVisibility?: string; refreshKey?: number }>();
const diagnostics = ref<GoogleFlowDiagnostics | null>(null);
const loading = ref(false);
const loadError = ref("");

async function loadDiagnostics() {
  loading.value = true;
  loadError.value = "";
  try {
    const { data } = await axios.get<{ code: number; data: GoogleFlowDiagnostics; message?: string }>("/api/ai/media/googleFlowDiagnostics", {
      headers: { "x-toonflow-workspace": "1" },
    });
    if (data.code !== 200 || !data.data) throw new Error(data.message || "No se pudo leer el diagnóstico de Google Flow");
    diagnostics.value = data.data;
  } catch (error) {
    loadError.value = axios.isAxiosError(error) ? error.response?.data?.message || error.message : error instanceof Error ? error.message : "No se pudo leer el diagnóstico";
  } finally {
    loading.value = false;
  }
}

onMounted(() => { void loadDiagnostics(); });
watch(() => props.refreshKey, () => { void loadDiagnostics(); });
</script>

<style lang="scss" scoped>
.googleFlowDiagnostics {
  margin-bottom: 16px;
  padding: 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;

  .diagnosticsHeader {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 8px;

    h4 { margin: 0; font-size: 13px; }
  }

  .diagnosticsAlert { margin-bottom: 8px; }

  .diagnosticsGrid {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .diagnosticsRow {
      display: grid;
      grid-template-columns: 150px 1fr;
      gap: 8px;
      font-size: 12px;

      .diagnosticsLabel { color: var(--el-text-color-secondary); }
      .diagnosticsValue { word-break: break-all; font-family: var(--el-font-family-monospace, monospace); }
    }
  }

  .musicSection {
    margin-top: 10px;
    padding-top: 8px;
    border-top: 1px solid var(--el-border-color-lighter);

    h5 { margin: 0 0 6px; font-size: 12px; color: var(--el-text-color-secondary); }
  }
}
</style>
