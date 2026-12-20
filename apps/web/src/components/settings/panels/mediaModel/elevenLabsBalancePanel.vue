<template>
  <div class="elevenLabsBalance">
    <div class="balanceHeader">
      <h4>Saldo de caracteres ElevenLabs (API nativa)</h4>
      <el-button size="small" :loading="loading" @click="loadBalance">Actualizar</el-button>
    </div>
    <p class="balanceNote">Eje independiente en caracteres de tu suscripción ElevenLabs; separado de créditos MCP OAuth y de Google Flow.</p>
    <el-alert v-if="loadError" class="balanceAlert" type="error" :closable="false" showIcon :title="loadError" />
    <div v-if="snapshot?.balance" class="balanceGrid">
      <div class="balanceRow">
        <span class="balanceLabel">Plan</span>
        <span class="balanceValue">{{ detail?.tier ?? "No informado" }}</span>
      </div>
      <div class="balanceRow">
        <span class="balanceLabel">Estado de cuenta</span>
        <span class="balanceValue">{{ detail?.status ?? "No informado" }}</span>
      </div>
      <div class="balanceRow">
        <span class="balanceLabel">Caracteres consumidos</span>
        <span class="balanceValue">{{ detail ? formatNumber(detail.charactersUsed) : "No disponible" }}</span>
      </div>
      <div class="balanceRow">
        <span class="balanceLabel">Límite del plan</span>
        <span class="balanceValue">{{ limitText }}</span>
      </div>
      <div class="balanceRow">
        <span class="balanceLabel">Caracteres restantes</span>
        <span class="balanceValue">{{ remainingText }}</span>
      </div>
      <div v-if="resetText" class="balanceRow">
        <span class="balanceLabel">Próximo reinicio</span>
        <span class="balanceValue">{{ resetText }}</span>
      </div>
    </div>
    <el-text v-else-if="!loading && !loadError" type="info" size="small">Saldo aún no consultado.</el-text>
  </div>
</template>

<script setup lang="ts">
import axios from "axios";
import { computed, onMounted, ref } from "vue";

type BalanceSnapshot = {
  accountId: string;
  revision: number;
  balance: {
    balance: number;
    unit: string;
    elevenLabsBalance?: {
      charactersUsed: number;
      charactersLimit: number | null;
      tier?: string;
      status?: string;
      nextResetUnix?: number | null;
    };
  } | null;
};

const snapshot = ref<BalanceSnapshot | null>(null);
const loading = ref(false);
const loadError = ref("");

const detail = computed(() => snapshot.value?.balance?.elevenLabsBalance ?? null);

function formatNumber(value: number) {
  return value.toLocaleString("es-ES");
}

const limitText = computed(() => {
  if (!detail.value) return "No disponible";
  if (detail.value.charactersLimit === null) return "Ilimitado / desconocido";
  return formatNumber(detail.value.charactersLimit);
});

const remainingText = computed(() => {
  if (!detail.value) return "No disponible";
  if (detail.value.charactersLimit === null) return "Ilimitado / desconocido";
  return formatNumber(Math.max(0, detail.value.charactersLimit - detail.value.charactersUsed));
});

const resetText = computed(() => {
  const unix = detail.value?.nextResetUnix;
  if (!unix || !Number.isFinite(unix)) return "";
  return new Date(unix * 1000).toLocaleString("es-ES");
});

async function loadBalance() {
  loading.value = true;
  loadError.value = "";
  try {
    const { data } = await axios.post<{ code: number; data: BalanceSnapshot; message?: string }>("/api/ai/media/balance", {
      providerId: "elevenLabs",
    }, { headers: { "x-toonflow-workspace": "1" } });
    if (data.code !== 200 || !data.data) throw new Error(data.message || "No se pudo consultar el saldo de ElevenLabs");
    snapshot.value = data.data;
  } catch (error) {
    snapshot.value = null;
    loadError.value = axios.isAxiosError(error) ? error.response?.data?.message || error.message : error instanceof Error ? error.message : "No se pudo consultar el saldo";
  } finally {
    loading.value = false;
  }
}

onMounted(() => { void loadBalance(); });
</script>

<style lang="scss" scoped>
.elevenLabsBalance {
  margin-bottom: 16px;
  padding: 12px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 6px;

  .balanceHeader {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;

    h4 { margin: 0; font-size: 13px; }
  }

  .balanceNote {
    margin: 4px 0 8px;
    font-size: 12px;
    color: var(--el-text-color-secondary);
  }

  .balanceAlert { margin-bottom: 8px; }

  .balanceGrid {
    display: flex;
    flex-direction: column;
    gap: 4px;

    .balanceRow {
      display: grid;
      grid-template-columns: 160px 1fr;
      gap: 8px;
      font-size: 12px;

      .balanceLabel { color: var(--el-text-color-secondary); }
      .balanceValue { font-family: var(--el-font-family-monospace, monospace); }
    }
  }
}
</style>
