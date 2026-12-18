import { t } from "@/lib/i18n";
import { readFile } from "@toonflow/file";
import { join } from "node:path";
import { DefaultResourceLoader, SettingsManager, type ToolDefinition } from "@earendil-works/pi-coding-agent";
import { buildSystemPrompt } from "@/agent/runtime/prompt";
import { loadAgentSkills } from "@/agent/skills";
import { resolveWorkspacePath } from "@/utils/workspace/files";
import { isMemoryEnabled, readDocument } from "@/utils/personalization";
import conf from "@/utils/conf";
import { getRuntimePlatform } from "@/lib/platform";

// ACT: CTX-2 — adaptive budgets from resolved effective capacities, tiered for
// 256K–2M production windows: recent context and summary budget grow with the
// window instead of saturating at 32K/8K, while small windows keep CTX-1 floors.
// summaryMaxTokens also bounds the summarizer output besides Pi's 0.8·reserve.
export type CompactionPolicy = { reserveTokens?: number; keepRecentTokens?: number; summaryMaxTokens?: number };

export function agentCompactionSettings(contextWindow: number, maxTokens: number, policy?: CompactionPolicy) {
  if (!Number.isSafeInteger(contextWindow) || contextWindow <= 0 || !Number.isSafeInteger(maxTokens) || maxTokens <= 0) {
    throw Object.assign(new Error("模型配置无效：上下文窗口和最大输出必须是正整数"), { status: 400 });
  }
  for (const value of Object.values(policy ?? {})) {
    if (value !== undefined && (!Number.isSafeInteger(value) || value <= 0)) {
      throw Object.assign(new Error("模型配置无效：压缩策略必须是正整数"), { status: 400 });
    }
  }
  // CTX-2 completion: no fixed summarizer ceiling — budgets derive from the
  // effective capacity and the configured policy (owner overrides win, still
  // bounded by the model's own output maximum and the reserve geometry).
  const reserveTokens = policy?.reserveTokens ?? Math.min(Math.floor(contextWindow / 4), 131072, Math.max(16384, Math.floor(contextWindow / 8)));
  const keepRecentTokens = policy?.keepRecentTokens ?? Math.min(Math.floor(contextWindow / 4), 262144, Math.max(32768, Math.floor(contextWindow / 8)));
  const summaryMaxTokens = Math.min(maxTokens, policy?.summaryMaxTokens ?? Math.min(Math.floor(reserveTokens * 0.8), Math.floor(contextWindow / 8)));
  // 16 是当前协议中最高的最小输出要求（Responses）；低于它不存在可执行的摘要生成。
  if (reserveTokens < 1 || keepRecentTokens < 1 || summaryMaxTokens < 16) {
    throw Object.assign(new Error("模型配置无效：上下文窗口过小，无法计算有效的压缩预算"), { status: 400 });
  }
  return { reserveTokens, keepRecentTokens, summaryMaxTokens };
}

export async function createAgentResources(cwd: string, tools: ToolDefinition[], settings = SettingsManager.inMemory(), instructions = "", skillNames?: string[]) {
  const savedPrompt = conf.get("settings", {}).agentSystemPrompt;
  const systemPrompt = typeof savedPrompt === "string" ? savedPrompt : undefined;
  const agentDir = join(cwd, ".agent");
  const { path: agentsPath } = await resolveWorkspacePath(cwd, "AGENTS.md");
  const agentsContent = await readFile(agentsPath, "utf8").catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return "";
    throw new Error(t`读取工作区 AGENTS.md 失败：${error.message}`, { cause: error });
  });
  const [globalAgents, memory] = await Promise.all([readDocument("agents"), isMemoryEnabled() ? readDocument("memory") : { content: "" }]);
  const loaded = loadAgentSkills(cwd);
  // Creative Studio (paso 0): un perfil con skills declaradas restringe el
  // directorio de esta sesión a esas skills (las no listadas no se inyectan);
  // sin lista, el directorio completo como hasta ahora.
  const skills = skillNames?.length
    ? { ...loaded, skills: loaded.skills.filter(skill => skillNames.includes(skill.name)) }
    : loaded;
  const sdkSkills = tools.some(tool => tool.name === "skillOperator")
    ? { ...skills, skills: skills.skills.map(skill => ({ ...skill, disableModelInvocation: true })) }
    : skills;
  const resourceLoader = new DefaultResourceLoader({
    cwd,
    agentDir,
    settingsManager: settings,
    noExtensions: true,
    noSkills: true,
    noPromptTemplates: true,
    noThemes: true,
    // ACT: 仅自动载入工作区根目录的 AGENTS.md，关闭 SDK 向父目录和其他指令文件的自动扫描。
    noContextFiles: true,
    agentsFilesOverride: () => ({ agentsFiles: agentsContent.trim() ? [{ path: agentsPath, content: agentsContent.replace(/^\uFEFF/, "") }] : [] }),
    // ACT: 技能正文按需读取；每个会话独立创建 loader，避免 SDK 的会话绑定互相覆盖。
    skillsOverride: () => sdkSkills,
    systemPrompt: "",
    systemPromptOverride: () => [buildSystemPrompt({ systemPrompt, tools, skills: skills.skills, platform: getRuntimePlatform().os }), instructions].filter(Boolean).join("\n\n"),
    appendSystemPrompt: [
      globalAgents.content.trim() ? `## Normas globales de colaboración (AGENTS.md)\n${globalAgents.content}` : "",
      memory.content.trim() ? `## Memoria global a largo plazo\nPreferencias y hechos guardados entre conversaciones; verifica a qué proyecto pertenecen antes de usarlos y da prioridad a lo que el usuario pida en esta ronda.\n<global_memory>\n${memory.content}\n</global_memory>` : "",
    ].filter(Boolean),
  });
  await resourceLoader.reload();
  return { agentDir, settingsManager: settings, resourceLoader };
}
