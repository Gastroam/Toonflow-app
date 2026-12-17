<template>
  <section class="settingSection" aria-labelledby="nativeExecutionTitle">
    <div class="settingHeader">
      <div class="settingInfo">
        <h3 id="nativeExecutionTitle">原生执行 Native Execution</h3>
        <p class="description">
          允许 Agent 在本机真实工作区执行程序与长任务（构建、渲染、本地应用）。
          默认关闭；策略只能在此处由所有者修改，Agent 工具无法更改。
          <template v-if="isolation">隔离状态：{{ isolation }}。</template>
        </p>
      </div>
      <div class="setupWizardRow">
        <el-button size="small" @click="openSetupWizard">{{ t`运行环境配置向导` }}</el-button>
        <el-switch v-model="policy.enabled" aria-label="启用原生执行" @change="save" />
      </div>
    </div>

    <el-alert v-if="policyError" type="error" :closable="false" show-icon :title="`${t`已保存的策略无效：`}${policyError}`" />
    <p v-if="policyError" class="description">{{ t`恢复方式：无效的已保存配置不会被静默保留或修复。确认保存后，将以本次新配置完整替换该无效配置（此前无效条目不会恢复）；在你确认之前，系统按空策略安全关闭原生执行。` }}</p>
    <div class="nativeRows" v-if="policy.enabled">
      <div class="nativeRow">
        <span>默认模式</span>
        <el-select v-model="policy.defaultMode" aria-label="默认执行模式" @change="save">
          <el-option label="Native Workspace（bubblewrap 隔离）" value="nativeWorkspace" />
          <el-option label="Trusted Host（真实用户权限）" value="trustedHost" />
        </el-select>
      </div>
      <p class="description">Trusted Host 以当前系统用户的真实权限运行（不会以 root 或自动提权运行），网络与用户文件系统不受限制、环境脱敏不保护凭据文件；仅在确有需要时开启。授权解释器（node/bun/python/bash）等于授权其在该模式边界内执行任意代码。</p>
      <div class="nativeRow">
        <span>允许 Trusted Host</span>
        <el-switch v-model="policy.trustedHostEnabled" aria-label="允许 Trusted Host" @change="save" />
      </div>
      <div class="nativeRow">
        <span>允许 Shell 脚本</span>
        <el-switch v-model="policy.allowShell" aria-label="允许 Shell 脚本" @change="save" />
      </div>
      <div class="nativeRow">
        <span>允许网络访问</span>
        <el-switch v-model="policy.allowNetwork" aria-label="允许网络访问" @change="save" />
      </div>

      <label class="nativeLabel">受信任可执行文件（每行一个名称或路径）</label>
      <el-input v-model="trustedExecutablesText" type="textarea" :rows="3" aria-label="受信任可执行文件" @change="syncListFields" />
      <label class="nativeLabel">Trusted Host 环境变量透传键（每行一个；疑似密钥的键会被忽略）</label>
      <el-input v-model="envPassthroughText" type="textarea" :rows="2" aria-label="环境变量透传" @change="syncListFields" />
      <label class="nativeLabel">Native Workspace 额外只读绑定目录（每行一个绝对路径）</label>
      <el-input v-model="additionalBindsText" type="textarea" :rows="2" aria-label="额外绑定目录" @change="syncListFields" />

      <div class="grantHeader">
        <strong>项目授权</strong>
        <el-button size="small" @click="addGrantVisible = !addGrantVisible">添加项目授权</el-button>
      </div>
      <div v-for="(grant, workspace) in policy.projectGrants" :key="workspace" class="grantRow">
        <span class="grantPath">{{ workspace }}</span>
        <span class="grantMeta">{{ grant.mode ?? policy.defaultMode }} · {{ grant.allowAllExecutables ? "全部可执行文件" : (grant.executables ?? []).join(", ") || "无指定可执行文件" }}{{ grant.allowShell ? " · Shell" : "" }}{{ grant.allowNetwork ? " · 网络" : "" }}</span>
        <el-button size="small" type="danger" link @click="removeGrant(String(workspace))">删除</el-button>
      </div>
      <div v-if="addGrantVisible" class="grantForm">
        <el-input v-model="grantForm.workspace" placeholder="项目工作区绝对路径" aria-label="项目工作区路径" />
        <el-select v-model="grantForm.mode" aria-label="项目执行模式">
          <el-option label="跟随默认模式" value="" />
          <el-option label="Native Workspace" value="nativeWorkspace" />
          <el-option label="Trusted Host" value="trustedHost" />
        </el-select>
        <el-input v-model="grantForm.executablesText" type="textarea" :rows="2" placeholder="可执行文件（每行一个）" aria-label="项目可执行文件" />
        <div class="nativeRow">
          <span>允许全部可执行文件</span>
          <el-switch v-model="grantForm.allowAllExecutables" aria-label="允许全部可执行文件" />
        </div>
        <div class="nativeRow">
          <span>允许 Shell</span>
          <el-switch v-model="grantForm.allowShell" aria-label="允许项目 Shell" />
        </div>
        <div class="nativeRow">
          <span>允许网络</span>
          <el-switch v-model="grantForm.allowNetwork" aria-label="允许项目网络" />
        </div>
        <el-button size="small" type="primary" :loading="saving" @click="addGrant">保存授权</el-button>
      </div>

      <div class="grantHeader">
        <strong>本机工具链</strong>
        <el-button size="small" :loading="loadingEnvironment" @click="loadEnvironment">刷新</el-button>
      </div>
      <div class="toolGrid" v-if="environmentTools.length">
        <span v-for="tool in environmentTools" :key="tool.name" class="toolItem">
          {{ tool.name }}<template v-if="tool.version"> · {{ tool.version.split(" ")[0] }}</template><template v-if="!tool.path"> · 未安装</template>
        </span>
      </div>

      <div class="grantHeader">
        <strong>原生任务</strong>
        <el-button size="small" :loading="loadingJobs" @click="loadJobs">刷新</el-button>
      </div>
      <div v-if="jobs.length === 0" class="description">暂无原生任务。</div>
      <div v-for="job in jobs" :key="job.id" class="jobRow">
        <el-tag size="small" :type="jobTagType(job.status)">{{ job.status }}</el-tag>
        <span class="jobCommand">{{ job.shellScript ? `bash: ${job.shellScript.slice(0, 60)}` : `${job.command} ${(job.args ?? []).join(" ").slice(0, 60)}` }}</span>
        <span class="jobMeta">{{ job.mode }} · {{ job.durationMs !== undefined ? `${Math.round(job.durationMs / 1000)}s` : "—" }} · 日志 {{ job.logBytes }} B</span>
        <el-button size="small" link @click="selectJob(job.id)">日志</el-button>
        <el-button v-if="job.status === 'running' || job.status === 'queued'" size="small" type="danger" link @click="cancelJob(job.id)">取消</el-button>
      </div>
      <pre v-if="selectedJobLogs" class="jobLogs">{{ selectedJobLogs }}</pre>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import { ElAlert, ElButton, ElMessage } from "element-plus";
import { t } from "@toonflow/i18n/vue";
import http from "@/lib/http";

type NativeMode = "nativeWorkspace" | "trustedHost";
interface ProjectGrant { mode?: NativeMode; executables?: string[]; allowAllExecutables?: boolean; allowShell?: boolean; allowNetwork?: boolean }
interface NativePolicy {
  enabled: boolean; trustedHostEnabled: boolean; defaultMode: NativeMode;
  allowShell: boolean; allowNetwork: boolean;
  trustedExecutables: string[]; envPassthrough: string[]; additionalBinds: string[];
  projectGrants: Record<string, ProjectGrant>;
}
interface NativeJob { id: string; status: string; mode: string; command: string; args: string[]; shellScript?: string; durationMs?: number; logBytes: number }
interface DiscoveredTool { name: string; path?: string; version?: string }

const defaultPolicy = (): NativePolicy => ({
  enabled: false, trustedHostEnabled: false, defaultMode: "nativeWorkspace",
  allowShell: false, allowNetwork: false,
  trustedExecutables: [], envPassthrough: [], additionalBinds: [], projectGrants: {},
});

const policy = reactive<NativePolicy>(defaultPolicy());
const policyError = ref<string | undefined>();

function openSetupWizard() {
  // Manual wizard = basic toolchain only (adjustment 2), never every discovered tool.
  window.dispatchEvent(new CustomEvent("toonflow:native-setup-needed", { detail: { operation: "manualWizard", requiredTools: ["node", "ffmpeg", "ffprobe"] } }));
}
const saving = ref(false);
const isolation = ref("");
const environmentTools = ref<DiscoveredTool[]>([]);
const loadingEnvironment = ref(false);
const jobs = ref<NativeJob[]>([]);
const loadingJobs = ref(false);
const selectedJobLogs = ref("");
const addGrantVisible = ref(false);
const trustedExecutablesText = ref("");
const envPassthroughText = ref("");
const additionalBindsText = ref("");
const grantForm = reactive({ workspace: "", mode: "" as "" | NativeMode, executablesText: "", allowAllExecutables: false, allowShell: false, allowNetwork: false });

function linesToList(text: string) { return text.split("\n").map(line => line.trim()).filter(Boolean); }
function listToLines(list: string[]) { return list.join("\n"); }

function applyPolicy(next: NativePolicy) {
  Object.assign(policy, { ...defaultPolicy(), ...next });
  trustedExecutablesText.value = listToLines(policy.trustedExecutables);
  envPassthroughText.value = listToLines(policy.envPassthrough);
  additionalBindsText.value = listToLines(policy.additionalBinds);
}

async function save() {
  saving.value = true;
  try {
    const result = await http<{ policy: NativePolicy }>({ method: "PUT", url: "/api/nativeExecution/save", data: { policy: { ...policy } } });
    applyPolicy(result.policy);
    ElMessage.success("原生执行策略已保存");
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : "策略保存失败");
    await loadPolicy();
  } finally { saving.value = false; }
}

async function syncListFields() {
  policy.trustedExecutables = linesToList(trustedExecutablesText.value);
  policy.envPassthrough = linesToList(envPassthroughText.value);
  policy.additionalBinds = linesToList(additionalBindsText.value);
  await save();
}

async function loadPolicy() {
  try {
    const result = await http<{ policy: NativePolicy; policyError?: string }>({ method: "GET", url: "/api/nativeExecution/get" });
    policyError.value = result.policyError;
    applyPolicy(result.policy);
  } catch { /* 远程/多租户模式下原生执行不可用，面板保持默认关闭状态 */ }
}

async function loadEnvironment() {
  loadingEnvironment.value = true;
  try {
    const result = await http<{ environment: { isolation?: string; tools: DiscoveredTool[] } }>({ method: "GET", url: "/api/nativeExecution/environment" });
    isolation.value = result.environment.isolation ?? "";
    environmentTools.value = result.environment.tools;
  } catch (error) { ElMessage.error(error instanceof Error ? error.message : "环境发现失败"); }
  finally { loadingEnvironment.value = false; }
}

async function loadJobs() {
  loadingJobs.value = true;
  try {
    const result = await http<{ jobs: NativeJob[] }>({ method: "GET", url: "/api/nativeExecution/jobs", params: { limit: 50 } });
    jobs.value = result.jobs;
  } catch { jobs.value = []; }
  finally { loadingJobs.value = false; }
}

async function selectJob(jobId: string) {
  try {
    const result = await http<{ logs: { text: string; totalBytes: number } }>({ method: "GET", url: "/api/nativeExecution/jobLogs", params: { jobId, tailBytes: 32768 } });
    selectedJobLogs.value = result.logs.text || "（无日志输出）";
  } catch (error) { ElMessage.error(error instanceof Error ? error.message : "日志读取失败"); }
}

async function cancelJob(jobId: string) {
  try {
    await http({ method: "POST", url: "/api/nativeExecution/jobCancel", data: { jobId } });
    await loadJobs();
  } catch (error) { ElMessage.error(error instanceof Error ? error.message : "取消失败"); }
}

function jobTagType(status: string) {
  return status === "succeeded" ? "success" : status === "running" ? "warning" : status === "failed" || status === "cancelled" ? "danger" : "info";
}

async function addGrant() {
  const workspace = grantForm.workspace.trim();
  if (!workspace) { ElMessage.error("请填写项目工作区绝对路径"); return; }
  policy.projectGrants = {
    ...policy.projectGrants,
    [workspace]: {
      ...(grantForm.mode ? { mode: grantForm.mode } : {}),
      executables: linesToList(grantForm.executablesText),
      allowAllExecutables: grantForm.allowAllExecutables,
      allowShell: grantForm.allowShell,
      allowNetwork: grantForm.allowNetwork,
    },
  };
  addGrantVisible.value = false;
  grantForm.workspace = "";
  grantForm.executablesText = "";
  await save();
}

async function removeGrant(workspace: string) {
  const next = { ...policy.projectGrants };
  delete next[workspace];
  policy.projectGrants = next;
  await save();
}

onMounted(async () => {
  await loadPolicy();
  if (policy.enabled) { await loadEnvironment(); await loadJobs(); }
});
</script>

<style lang="scss" scoped>
.nativeRows {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;

  .nativeRow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .nativeLabel { font-size: 13px; color: var(--el-text-color-regular); }
  .description { margin: 0; color: var(--el-text-color-secondary); font-size: 12px; line-height: 1.6; }

  .grantHeader {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 8px;
  }

  .grantRow, .jobRow {
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    font-size: 13px;
  }

  .grantPath { font-family: monospace; word-break: break-all; }
  .grantMeta, .jobMeta { color: var(--el-text-color-secondary); }
  .jobCommand { font-family: monospace; word-break: break-all; }

  .grantForm {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border: 1px solid var(--el-border-color);
    border-radius: 8px;
  }

  .setupWizardRow { display: flex; align-items: center; gap: 12px; }
  .toolGrid { display: flex; flex-wrap: wrap; gap: 6px 14px; font-size: 13px; }
  .jobLogs { max-height: 240px; overflow: auto; white-space: pre-wrap; word-break: break-all; font-size: 12px; background: var(--el-fill-color-light); padding: 10px; border-radius: 6px; }
}
</style>
