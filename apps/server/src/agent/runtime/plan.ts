import { z } from "zod";
import type { SessionManager, ToolDefinition } from "@earendil-works/pi-coding-agent";
import type { QuestionContext } from "@toonflow/tools-scaffold/runtime";
import type { AgentPlan, AgentProductionAuth } from "@/agent/runtime/types";
import { translateMessage } from "@/lib/i18n";
import { createProductionAuth, productionCapKeys, productionCapLabels, productionCapsSchema, productionScopeSchema, type ProductionCaps } from "@/agent/runtime/productionAuth";

export const planInstructions = "计划模式已开启。先了解用户的目标，可以读取资料、检查画布并提问。此阶段仅做探索和方案设计，不修改工作区、画布、素材或设置，不启动生成，也不委派这些操作。方案完整后单独调用 exit_plan_mode，用 Markdown 提交计划供用户评审。用户批准后才执行，要求继续规划时根据反馈修订。 Cuando el plan vaya a ejecutarse como producción (no solo como documento), incluye además el parámetro productionAuthorization con los topes por recurso propuestos (caps) y el alcance (scope: formato y duración en segundos): al aprobar, el propietario puede editar esas cifras en el diálogo y se crea una autorización de producción vigente para esa conversación; sin ese parámetro, la aprobación sigue siendo solo del plan, como hasta ahora. Nunca incluyas costes inventados: los topes de créditos solo van donde el proveedor los mide.";

export function readAgentPlan(history: SessionManager): AgentPlan {
  const entry = history.getBranch().findLast(item => item.type === "custom" && item.customType === "toonflowPlanMode");
  return { active: entry?.type === "custom" && entry.data === true };
}

export function setAgentPlan(history: SessionManager, active: boolean): AgentPlan {
  if (readAgentPlan(history).active !== active) history.appendCustomEntry("toonflowPlanMode", active);
  return { active };
}

const authorizationDraft = z.strictObject({
  scope: productionScopeSchema.optional(),
  caps: productionCapsSchema,
});
type AuthorizationDraft = z.infer<typeof authorizationDraft>;

const parameters = z.strictObject({
  plan: z.string().trim().min(1).max(64000).regex(/^#\s+\S/, "计划须以 Markdown 一级标题开头"),
  productionAuthorization: authorizationDraft.optional().describe("Opcional. Topes por recurso y alcance propuestos para una producción autónoma tras la aprobación; el propietario puede editar las cifras en el diálogo de revisión. Sin este campo, aprobar el plan no crea ninguna autorización."),
});

export function createPlanTool(
  history: SessionManager,
  question: QuestionContext | undefined,
  publish: (plan: AgentPlan) => void,
  publishProductionAuth?: (productionAuth: AgentProductionAuth | null) => void,
): ToolDefinition {
  return {
    name: "exit_plan_mode", label: "提交计划",
    description: "仅在计划模式中使用。用 Markdown 一级标题开头提交完整计划，等待用户批准；用户要求继续规划时按反馈修订后重新提交。productionAuthorization es opcional: si el plan se ejecutará como producción, propón topes por recurso y alcance; el propietario podrá editarlos al aprobar.",
    parameters: z.toJSONSchema(parameters, { io: "input", target: "draft-07" }),
    executionMode: "sequential",
    async execute(toolCallId, params, signal) {
      if (!readAgentPlan(history).active) throw new Error("当前对话未开启计划模式");
      if (!question) throw new Error("当前对话无法展示计划评审");
      const { plan, productionAuthorization } = parameters.parse(params);
      signal?.throwIfAborted();
      const fields = productionAuthorization
        ? [
            { field: "decision", title: translateMessage("评审结果"), type: "radio" as const, options: ["approve", "reject"], required: true },
            { field: "feedback", title: translateMessage("反馈"), type: "textarea" as const },
            ...capFields(productionAuthorization),
          ]
        : [
            { field: "decision", title: translateMessage("评审结果"), type: "radio" as const, options: ["approve", "reject"], required: true },
            { field: "feedback", title: translateMessage("反馈"), type: "textarea" as const },
          ];
      const answer = await question.ask(toolCallId, {
        title: translateMessage("计划评审"), question: plan, fields,
      }, signal);
      signal?.throwIfAborted();
      if (answer.values?.decision !== "approve") {
        const feedback = answer.values?.feedback;
        throw new Error(typeof feedback === "string" && feedback ? `用户要求继续规划。反馈：${feedback}` : "该计划尚未获批，请修订计划后重新提交。");
      }
      publish(setAgentPlan(history, false));
      const created = productionAuthorization ? createFromEditedAuthorization(history, productionAuthorization, answer.values, plan) : undefined;
      if (created) publishProductionAuth?.(created);
      return { content: [{ type: "text", text: created
        ? `用户已批准此计划，计划模式已关闭。已创建生产授权（生产自主模式）：${JSON.stringify({ scope: created.scope, caps: created.caps })}。在这些顶额内按既有规则推进；超出顶额、更换未授权供应商或需要新系统权限时仍然停下并请求确认。请开始执行已批准的计划。`
        : "用户已批准此计划，计划模式已关闭。请开始执行获批的计划。" }], details: { approved: true, productionAuth: created ?? null } };
    },
  };
}

function capFields(draft: AuthorizationDraft) {
  const fields: { field: string; title: string; type: "inputNumber" | "input"; placeholder: string }[] = productionCapKeys
    .filter(key => draft.caps[key] !== undefined)
    .map(key => ({ field: `auth_${key}`, title: productionCapLabels[key], type: "inputNumber" as const, placeholder: String(draft.caps[key]) }));
  if (draft.scope?.format !== undefined) fields.push({ field: "auth_format", title: "Formato de entrega", type: "input" as const, placeholder: draft.scope.format });
  if (draft.scope?.durationSeconds !== undefined) fields.push({ field: "auth_durationSeconds", title: "Duración final (segundos)", type: "inputNumber" as const, placeholder: String(draft.scope.durationSeconds) });
  return fields;
}

function createFromEditedAuthorization(
  history: SessionManager,
  draft: AuthorizationDraft,
  values: Record<string, string | number | boolean | string[]> | undefined,
  plan: string,
): AgentProductionAuth | undefined {
  const caps: ProductionCaps = {};
  for (const key of productionCapKeys) {
    if (draft.caps[key] === undefined) continue;
    const edited = values?.[`auth_${key}`];
    if (typeof edited === "number" && Number.isFinite(edited)) caps[key] = edited;
  }
  const format = typeof values?.auth_format === "string" && values.auth_format.trim() ? values.auth_format.trim() : draft.scope?.format;
  const duration = typeof values?.auth_durationSeconds === "number" ? values.auth_durationSeconds : draft.scope?.durationSeconds;
  if (!Object.keys(caps).length && format === undefined && duration === undefined) return undefined;
  const heading = plan.split("\n").find(line => line.startsWith("# "))?.replace(/^#\s+/, "").trim().slice(0, 200);
  return createProductionAuth(history, {
    caps,
    scope: { ...(format !== undefined ? { format } : {}), ...(duration !== undefined ? { durationSeconds: duration } : {}) },
    planHeading: heading || undefined,
  });
}
