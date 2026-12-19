<template>
  <div class="creativeStudio">
    <el-alert v-if="loadError" :title="loadError" type="error" :closable="false" showIcon />
    <div class="studioHeader">
      <el-switch v-model="enabled" :disabled="saving" aria-label="Habilitar equipo creativo" />
      <span class="studioTitle">{{ translate("Habilitar equipo creativo") }}</span>
      <el-text size="small" type="info">{{ translate("Cada especialista puede usar su propio modelo de inteligencia; los proveedores multimedia no cambian.") }}</el-text>
    </div>
    <div v-if="enabled" class="roleList">
      <el-card v-for="role in roles" :key="role" class="roleCard" shadow="never">
        <div class="roleHeader">
          <div class="roleInfo">
            <el-text tag="strong">{{ roleLabels[role] }}</el-text>
            <el-text size="small" type="info">{{ roleDescriptions[role] }}</el-text>
          </div>
          <el-switch v-model="profiles[role].enabled" :disabled="saving" :aria-label="translate('Activar especialista') + ' · ' + roleLabels[role]" />
        </div>
        <div v-if="profiles[role].enabled !== false" class="roleBody">
          <div class="roleRow">
            <el-text size="small" class="rowLabel">{{ translate("Modelo") }}</el-text>
            <modelPopover v-model="modelKeys[role]" v-model:reasoningEffort="thinkingLevels[role]" :disabled="saving" />
            <el-button text size="small" :disabled="saving || !modelKeys[role]" @click="inheritModel(role)">{{ translate("Heredar del principal") }}</el-button>
          </div>
          <div class="roleRow">
            <el-text size="small" class="rowLabel">{{ translate("Skills") }}</el-text>
            <el-select v-model="profiles[role].skills" multiple filterable clearable :disabled="saving" :placeholder="translate('Directorio completo (sin restricción)')" class="skillSelect" :aria-label="translate('Skills del especialista')">
              <el-option v-for="skill in availableSkills" :key="skill" :label="skill" :value="skill" />
            </el-select>
          </div>
          <el-input v-model="profiles[role].instructions" type="textarea" :autosize="{ minRows: 1, maxRows: 4 }" :maxlength="8000" :disabled="saving"
            :placeholder="translate('Instrucciones adicionales para este especialista (opcional)')" :aria-label="translate('Instrucciones del especialista')" />
        </div>
      </el-card>
    </div>
    <div class="studioActions">
      <el-button type="primary" :loading="saving" :disabled="!!loadError" @click="save">{{ translate("Guardar") }}</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { translate } from "@toonflow/i18n/vue";
import { getNodeModelKey } from "@toonflow/nodes-scaffold/nodeAi";
import http from "@/lib/http";
import { modelChoices, refreshModelChoices } from "@/stores/settings";
import modelPopover from "@/components/modelPopover.vue";

type Role = "scriptMaster" | "shotDirector" | "motionDesigner" | "toonzAnimator" | "audioEngineer" | "visualCritic";
type Profile = { enabled?: boolean; providerId?: string; modelId?: string; thinkingLevel?: string; instructions?: string; skills?: string[] };

const roles: Role[] = ["scriptMaster", "shotDirector", "motionDesigner", "toonzAnimator", "audioEngineer", "visualCritic"];
const roleLabels: Record<Role, string> = {
  scriptMaster: "Script Master",
  shotDirector: "Shot Director",
  motionDesigner: "Motion Designer",
  toonzAnimator: "Toonz Animator",
  audioEngineer: "Audio Engineer",
  visualCritic: "Visual Critic",
};
const roleDescriptions: Record<Role, string> = {
  scriptMaster: translate("Investigación y escritura narrativa"),
  shotDirector: translate("Encuadre, cámara y dirección cinematográfica"),
  motionDesigner: translate("Carácter y calidad del movimiento; animación y código"),
  toonzAnimator: translate("Animación 2D anime por capas en OpenToonz (poses, xsheet y look)"),
  audioEngineer: translate("Diseño sonoro, mezcla y mástering"),
  visualCritic: translate("Evaluación visual sobre evidencia renderizada"),
};
const fallbackSkills = ["script-master", "shot-director", "motion-designer", "animeOpenToonz", "opentoonzMotionCraft", "opentoonzCharacterCrafting", "opentoonzEnvironmentCrafting", "opentoonzSatsueiAndFx", "opentoonzDirectingAndEmotion", "sound-designer", "audio-mixing-mastering", "explicadores", "workflow", "canvas"];
const availableSkills = ref<string[]>([...fallbackSkills]);

const enabled = ref(false);
const saving = ref(false);
const loadError = ref("");
const profiles = reactive<Record<Role, Profile>>(Object.fromEntries(roles.map(role => [role, {}])) as Record<Role, Profile>);
const modelKeys = reactive<Record<Role, string>>(Object.fromEntries(roles.map(role => [role, ""])) as Record<Role, string>);
const thinkingLevels = reactive<Record<Role, string>>(Object.fromEntries(roles.map(role => [role, ""])) as Record<Role, string>);

function inheritModel(role: Role) {
  modelKeys[role] = "";
  thinkingLevels[role] = "";
  delete profiles[role].providerId;
  delete profiles[role].modelId;
  delete profiles[role].thinkingLevel;
}

async function load() {
  try {
    const [data, installedSkills] = await Promise.all([
      http<{ enabled?: boolean; profiles?: Partial<Record<Role, Profile>> }>({ method: "GET", url: "/api/settings/creativeStudio/get" }),
      http<{ name?: string; enabled?: boolean }[]>({ method: "GET", url: "/api/skills/get" }).catch(() => null),
    ]);
    enabled.value = data.enabled === true;
    const skillSet = new Set<string>(
      Array.isArray(installedSkills)
        ? installedSkills.filter(item => typeof item?.name === "string" && item.name.trim() && item.enabled !== false).map(item => item.name!.trim())
        : fallbackSkills,
    );
    for (const role of roles) {
      const profile: Profile = data.profiles?.[role] ?? {};
      for (const skill of profile.skills ?? []) {
        if (typeof skill === "string" && skill.trim()) skillSet.add(skill.trim());
      }
      profiles[role] = { ...profile, skills: profile.skills ?? [] };
      modelKeys[role] = profile.providerId && profile.modelId ? getNodeModelKey({ providerId: profile.providerId, modelId: profile.modelId }) : "";
      thinkingLevels[role] = profile.thinkingLevel ?? "";
    }
    availableSkills.value = [...skillSet].sort((left, right) => left.localeCompare(right));
    await refreshModelChoices().catch(() => undefined);
  } catch (error) {
    loadError.value = error instanceof Error ? error.message : translate("No se pudo leer Creative Studio");
  }
}

async function save() {
  saving.value = true;
  try {
    const payload: Record<string, Profile> = {};
    for (const role of roles) {
      const profile: Profile = { ...profiles[role] };
      const key = modelKeys[role];
      if (key) {
        try {
          const [providerId, modelId] = JSON.parse(key) as [string, string];
          profile.providerId = providerId;
          profile.modelId = modelId;
        } catch { throw new Error(translate("Selección de modelo inválida en") + " " + roleLabels[role]); }
      } else {
        delete profile.providerId;
        delete profile.modelId;
      }
      if (thinkingLevels[role]) profile.thinkingLevel = thinkingLevels[role];
      else delete profile.thinkingLevel;
      if (!profile.skills?.length) delete profile.skills;
      if (!profile.instructions?.trim()) delete profile.instructions;
      if (profile.enabled === undefined) delete profile.enabled;
      payload[role] = profile;
    }
    await http({ method: "PUT", url: "/api/settings/creativeStudio/save", data: { creativeStudio: { enabled: enabled.value, profiles: payload } } });
    ElMessage.success(translate("Creative Studio guardado"));
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : translate("No se pudo guardar Creative Studio"));
  } finally { saving.value = false; }
}

onMounted(() => { void load(); });
</script>

<style scoped lang="scss">
.creativeStudio {
  display: flex;
  flex-direction: column;
  gap: 16px;

  .studioHeader {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;

    .studioTitle { font-weight: 600; }
  }

  .roleList {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .roleCard {
    .roleHeader {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;

      .roleInfo {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
      }
    }

    .roleBody {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 12px;

      .roleRow {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;

        .rowLabel {
          min-width: 56px;
          color: var(--el-text-color-secondary);
        }

        .skillSelect { flex: 1; min-width: 220px; }
      }
    }
  }

  .studioActions {
    display: flex;
    justify-content: flex-end;
  }
}
</style>
