<template>
  <el-dialog v-model="visible" :title="t`原生执行环境配置`" width="min(640px, 94vw)" alignCenter appendToBody :closeOnClickModal="false">
    <div v-loading="loading" class="setupBody">
      <p class="setupIntro">
        {{ t`此操作需要尚未授权的本机执行环境。下方仅列出缺失的授权；批准后将合并保存到现有原生执行策略，不会覆盖已有授权。` }}
      </p>
      <el-alert v-if="policyError" type="error" :closable="false" show-icon :title="`${t`已保存的策略无效：`}${policyError}`" />
      <p v-if="policyError" class="setupNote">
        {{ t`恢复方式：无效的已保存配置不会被静默保留或修复。确认保存后，将以本次新配置完整替换该无效配置（此前无效条目不会恢复）；在你确认之前，系统按空策略安全关闭原生执行。` }}
      </p>
      <template v-if="enableItem">
        <h4>{{ t`需要启用` }}</h4>
        <ul class="setupList">
          <li><code>Native Execution</code> — {{ t`当前未启用` }}</li>
        </ul>
      </template>
      <template v-if="missingBinds.length">
        <h4>{{ t`需要只读绑定目录（全局）` }}</h4>
        <p class="setupNote">{{ t`当前运行时中，这些绑定作用于整个应用而非单个项目；绑定为只读，仅限下列目录，不会开放整个主目录。` }}</p>
        <ul class="setupList">
          <li v-for="bind in missingBinds" :key="bind.dir">
            <code>{{ bind.dir }}</code> — {{ bind.tools.join(", ") }}
          </li>
        </ul>
      </template>
      <template v-if="missingExecutables.length">
        <h4>{{ t`需要授权可执行文件（本项目）` }}</h4>
        <p class="setupNote">{{ workspace ? `${t`工作区：`}${workspace}` : t`未指定工作区，将保存到受信任可执行文件（全局）` }}</p>
        <ul class="setupList">
          <li v-for="tool in missingExecutables" :key="tool.path">
            <code>{{ tool.path }}</code> — {{ tool.name }}
          </li>
        </ul>
      </template>
      <template v-if="notInstalled.length">
        <h4>{{ t`未检测到` }}</h4>
        <ul class="setupList">
          <li v-for="name in notInstalled" :key="name"><code>{{ name }}</code> — {{ t`未在主机上找到，需要先安装` }}</li>
        </ul>
      </template>
      <template v-if="remainingBlockers.length">
        <h4>{{ t`仍需处理（无法自动配置）` }}</h4>
        <ul class="setupList">
          <li v-for="(blocker, i) in remainingBlockers" :key="i">{{ blocker }}</li>
        </ul>
      </template>
      <p v-if="!loading && !enableItem && !missingBinds.length && !missingExecutables.length && !remainingBlockers.length" class="setupNote">
        {{ t`原生执行环境已就绪，没有缺失的授权。` }}
      </p>
    </div>
    <template #footer>
      <el-button @click="cancelSetup">{{ t`取消` }}</el-button>
      <el-button type="primary" :loading="saving" :disabled="loading || (!enableItem && !missingBinds.length && !missingExecutables.length)" @click="applyConfiguration">
        {{ t`配置并记住` }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { onMounted, onScopeDispose, ref } from "vue";
import { ElAlert, ElButton, ElDialog, ElLoading, vLoading } from "element-plus";
import { t } from "@toonflow/i18n/vue";
import http from "@/lib/http";
import { computeNativeSetupMissing, nativeSetupSatisfied, type NativeSetupMissing, type NativeSetupRequestDetail } from "@toonflow/node-shared/mediaCommands";

// CREATIVE-1c §C/D: assisted Native Execution setup. Triggered when a render
// is blocked by missing environment authorization (nodes dispatch
// "toonflow:native-setup-needed"). Shows ONLY the missing permissions with
// concrete paths/scopes, merges exclusively the approved ones into the
// existing persisted policy, revalidates, then emits
// "toonflow:native-setup-configured" so the blocked operation can continue
// when its previous state is certain (it never started).
type NativeMode = "nativeWorkspace" | "trustedHost";
interface ProjectGrant { mode?: NativeMode; executables?: string[]; allowAllExecutables?: boolean; allowShell?: boolean; allowNetwork?: boolean }
interface NativePolicy {
  enabled: boolean; trustedHostEnabled: boolean; defaultMode: NativeMode;
  allowShell: boolean; allowNetwork: boolean;
  trustedExecutables: string[]; envPassthrough: string[]; additionalBinds: string[];
  projectGrants: Record<string, ProjectGrant>;
}
interface DiscoveredTool { name: string; path?: string; version?: string; visibleInNativeWorkspace?: boolean; authorized?: boolean }

const visible = ref(false);
const loading = ref(false);
const saving = ref(false);
const workspace = ref<string | undefined>();
const policy = ref<NativePolicy | undefined>();
const policyError = ref<string | undefined>();
const enableItem = ref(false);
const missingBinds = ref<Array<{ dir: string; tools: string[] }>>([]);
const missingExecutables = ref<Array<{ name: string; path: string }>>([]);
const notInstalled = ref<string[]>([]);
const remainingBlockers = ref<string[]>([]);
const activeRequest = ref<NativeSetupRequestDetail | undefined>(undefined);
let lastMissing = ref<NativeSetupMissing | undefined>(undefined);



async function loadAssessment() {
  loading.value = true;
  try {
    const [policyResult, environmentResult] = await Promise.all([
      http<{ policy: NativePolicy; policyError?: string }>({ method: "GET", url: "/api/nativeExecution/get" }),
      http<{ environment: { enabled: boolean; mode: string; executionBlockers: string[]; tools: DiscoveredTool[] } }>({
        method: "GET",
        url: "/api/nativeExecution/environment",
        params: { ...(workspace.value ? { workspace: workspace.value } : {}), recheck: 1 },
      }),
    ]);
    policy.value = policyResult.policy;
    policyError.value = policyResult.policyError;
    const environment = environmentResult.environment;
    // Only the tools the originating operation requires are proposed
    // (adjustment 2); the manual wizard passes its own basic toolchain set.
    const missing = computeNativeSetupMissing(environment, activeRequest.value?.requiredTools);
    lastMissing.value = missing;
    enableItem.value = missing.enable;
    missingBinds.value = missing.binds;
    missingExecutables.value = missing.executables;
    notInstalled.value = missing.notInstalled;
    remainingBlockers.value = missing.blockers;
  } catch (error) {
    remainingBlockers.value = [error instanceof Error ? error.message : String(error)];
  } finally {
    loading.value = false;
  }
}

async function open(detail?: NativeSetupRequestDetail) {
  activeRequest.value = detail;
  workspace.value = detail?.workspace;
  visible.value = true;
  await loadAssessment();
}

function cancelSetup() {
  // Adjustment 3: cancelling discards the pending resume for exactly this
  // request; the originating node drops its retry and nothing revives it.
  if (activeRequest.value) {
    window.dispatchEvent(new CustomEvent("toonflow:native-setup-cancelled", { detail: { requestId: activeRequest.value.requestId } }));
  }
  activeRequest.value = undefined;
  visible.value = false;
}

async function applyConfiguration() {
  if (!policy.value) return;
  saving.value = true;
  try {
    const next: NativePolicy = {
      ...policy.value,
      enabled: policy.value.enabled || enableItem.value,
      additionalBinds: [...new Set([...policy.value.additionalBinds, ...missingBinds.value.map(bind => bind.dir)])],
      trustedExecutables: workspace.value ? policy.value.trustedExecutables : [...new Set([...policy.value.trustedExecutables, ...missingExecutables.value.map(tool => tool.path)])],
      projectGrants: { ...policy.value.projectGrants },
    };
    if (workspace.value && missingExecutables.value.length) {
      const existing = next.projectGrants[workspace.value] ?? {};
      next.projectGrants[workspace.value] = {
        ...existing,
        executables: [...new Set([...(existing.executables ?? []), ...missingExecutables.value.map(tool => tool.path)])],
      };
    }
    const result = await http<{ policy: NativePolicy }>({ method: "PUT", url: "/api/nativeExecution/save", data: { policy: next } });
    policy.value = result.policy;
    policyError.value = undefined;
    await loadAssessment();
    // Adjustment 4: resume only when revalidation against the ORIGINAL
    // request's required tools confirms satisfaction — never merely
    // because no (other) permissions happen to remain unlisted.
    const satisfied = lastMissing.value !== undefined && nativeSetupSatisfied(lastMissing.value) && !policyError.value;
    if (satisfied && activeRequest.value) {
      window.dispatchEvent(new CustomEvent("toonflow:native-setup-configured", { detail: activeRequest.value }));
      activeRequest.value = undefined;
      visible.value = false;
    }
  } catch (error) {
    remainingBlockers.value = [error instanceof Error ? error.message : String(error)];
  } finally {
    saving.value = false;
  }
}

function onSetupNeeded(event: Event) {
  const detail = (event as CustomEvent<NativeSetupRequestDetail>).detail;
  void open(detail);
}

onMounted(() => window.addEventListener("toonflow:native-setup-needed", onSetupNeeded));
onScopeDispose(() => window.removeEventListener("toonflow:native-setup-needed", onSetupNeeded));
</script>

<style scoped lang="scss">
.setupBody { display: flex; flex-direction: column; gap: 8px; min-height: 80px; }
.setupIntro, .setupNote { font-size: 13px; color: var(--el-text-color-secondary); line-height: 1.6; }
.setupBody h4 { margin: 6px 0 0; font-size: 13px; }
.setupList { margin: 0; padding-left: 18px; font-size: 13px; line-height: 1.7; }
.setupList code { font-family: monospace; word-break: break-all; }
</style>
