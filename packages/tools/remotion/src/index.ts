import { z } from "zod";
import type { ToolPlugin } from "@toonflow/tools-scaffold/runtime";
import {
  assembleSequenceSchema, remotionCreateProjectSchema, remotionDiscoverSchema,
  remotionGetProjectSchema, remotionJobStatusSchema, remotionListProjectsSchema,
  remotionManageScriptsSchema, remotionProvisionBrowserSchema, remotionRemoveProjectSchema, remotionRenderSchema, remotionStudioProjectSchema, remotionStudioStartSchema, remotionSyncRootSchema,
} from "./schema";

const configSchema = z.strictObject({});

function textResult(details: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(details) }], details };
}

const plugin: ToolPlugin = {
  validateConfig: config => configSchema.parse(config),
  createTools(context) {
    if (!context.remotion) return [];
    const remotion = context.remotion;
    const guidelines = [
      "架构（REM-1 修订）：基本生产单位是独立 clip（约 5–6 秒为常用创作默认，不是引擎限制）。多个 clip 共享同一个 Remotion 项目（依赖只装一次）；每个 clip 是 production.json 中注册的独立 composition。长篇连续动画才用完整 composition。",
      "流程：remotionDiscover 确认 Node → remotionCreateProject（共用项目）→ 用 workspace 工具写 clip 组件到 src/clips/ 并登记进 production.json → remotionSyncRoot → remotionRenderClip/Stills（优先 nativeWorkspace；不要自动切 trustedHost，缺授权就报告缺口）→ 在画布中优先用 Sequence Assembly 节点的 setSequence/assemble/getAssembleStatus 按显式顺序组装（可重排/替换而不重渲染；本 sequenceAssemble 工具只在没有画布/节点上下文时使用；若因未授权 ffmpeg/ffprobe 被阻挡，走节点触发的辅助配置对话框一次确认解决，绝不要改用通用 ffmpeg 工具绕过授权）→ 连接 Soundtrack Node 做音频后期。",
      "组合边界：Remotion clip、Omni/Veo clip 与导入视频是可互换的生产单元；组装只切拼接不重生成。音频后期归 Soundtrack，避免 Remotion 内嵌音频与后期音轨重复。",
      "修订：改一个 clip 只重渲染该 clip；改共享组件后用 remotionGetProject 的 revision 变化识别受影响 clip 并标记旧输出过期，不要静默认删已采用输出。全局时间轴映射到 clip 本地时用全局帧偏移/props，不要假设本地边界即叙事边界。",
      "不要在 ToonFlow 界面上下文执行组合代码；所有执行都在 NEX-1 授权的本地运行时内。缺依赖时用 nativeRun 安装（需所有者授权网络），不要改用全局安装。",
      "Readiness primero: remotionDiscover separa readyToCreateProject / readyToInstallDependencies / readyToRender (y projectReadiness por proyecto). Si readyToCreateProject=false, detente y reporta los blockers ANTES de crear el proyecto; si readyToInstallDependencies=false, no instales; un proyecto sin dependencias o sin Chromium solo bloquea SU render, no el de un proyecto ya cualificado. No reintentes renders denegados: el preflight falla sin efectos antes de tocar el manifiesto.",
    ];
    return [{
      name: "remotionDiscover",
      label: "Remotion 环境发现",
      description: "发现 Node.js 路径/版本、Remotion 集成版本与 Native Workspace 隔离状态（只读）。",
      parameters: z.toJSONSchema(remotionDiscoverSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params, signal) {
        const request = remotionDiscoverSchema.parse(params);
        signal?.throwIfAborted();
        return remotion.discover({ recheck: request.recheck === true }).then(textResult);
      },
    }, {
      name: "remotionCreateProject",
      label: "创建 Remotion 项目",
      description: "在当前工作区 remotion/<id>/ 创建共享 Remotion 项目脚手架（package.json 锁定 Remotion 版本、src、scripts/render.mjs、production.json 注册表与一个示例 clip）。不自动安装依赖。",
      parameters: z.toJSONSchema(remotionCreateProjectSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        return remotion.createProject(remotionCreateProjectSchema.parse(params)).then(textResult);
      },
    }, {
      name: "remotionListProjects",
      label: "Remotion 项目列表",
      description: "列出当前工作区已有的 Remotion 共享项目与 clip 数量。",
      parameters: z.toJSONSchema(remotionListProjectsSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        remotionListProjectsSchema.parse(params);
        return remotion.listProjects().then(textResult);
      },
    }, {
      name: "remotionGetProject",
      label: "读取 Remotion 项目",
      description: "读取 production.json 注册表：全部 clip（composition、分辨率、fps、帧数、默认 props）、渲染记录、当前源代码修订哈希与 Studio 状态。",
      parameters: z.toJSONSchema(remotionGetProjectSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        return remotion.getProject(remotionGetProjectSchema.parse(params).project).then(textResult);
      },
    }, {
      name: "remotionSyncRoot",
      label: "同步 Remotion Root",
      description: "按 production.json 重新生成 src/Root.tsx（登记全部 composition）。新增/改名 clip 组件后、渲染前调用。",
      parameters: z.toJSONSchema(remotionSyncRootSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        return remotion.syncRoot(remotionSyncRootSchema.parse(params).project).then(textResult);
      },
    }, {
      name: "remotionRemoveProject",
      label: "删除 Remotion 项目",
      description: "删除整个共享 Remotion 项目（confirm:true 必需）：先停 Studio 并取消其 trabajos; 不可恢复。无 confirm 直接拒绝。",
      parameters: z.toJSONSchema(remotionRemoveProjectSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = remotionRemoveProjectSchema.parse(params);
        return remotion.removeProject(request.project, { confirm: true, force: request.force }).then(textResult);
      },
    }, {
      name: "remotionRenderClip",
      label: "渲染 Remotion Clip",
      description: "以 Native Execution 后台工作启动单个 clip 的渲染（或 still 帧）：复用同修订 bundle，输出按修订命名、不覆盖已采用结果；返回 jobId，后续用 remotionJobStatus 轮询。",
      parameters: z.toJSONSchema(remotionRenderSchema, { io: "input", target: "draft-07" }),
      executionMode: "sequential",
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = remotionRenderSchema.parse(params);
        return remotion.render(request.project, request.clip, request).then(textResult);
      },
    }, {
      name: "remotionJobStatus",
      label: "Remotion 任务状态",
      description: "查询渲染/组装工作的持久化状态、退出结果与有限输出尾巴，并同步对应 render 记录状态。",
      parameters: z.toJSONSchema(remotionJobStatusSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = remotionJobStatusSchema.parse(params);
        return remotion.jobStatus(request.jobId, request.project).then(textResult);
      },
    }, {
      name: "remotionCancelRender",
      label: "取消 Remotion 任务",
      description: "取消正在运行的渲染/组装/Studio 工作（终止作用域并确认进程组清空）。",
      parameters: z.toJSONSchema(remotionJobStatusSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = remotionJobStatusSchema.parse(params);
        return remotion.cancel(request.jobId, request.project).then(textResult);
      },
    }, {
      name: "remotionProvisionBrowser",
      label: "配置 Remotion 浏览器",
      description: "Aprovisionamiento explícito del Chromium del proyecto (única operación que lo descarga; requiere red autorizada por la política del propietario). Los renders normales nunca descargan navegadores.",
      parameters: z.toJSONSchema(remotionProvisionBrowserSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = remotionProvisionBrowserSchema.parse(params);
        return remotion.provisionBrowser(request.project).then(textResult);
      },
    }, {
      name: "remotionManageScripts",
      label: "更新管理脚本",
      description: "Actualiza o revierte los scripts gestionados por ToonFlow (render.mjs/provision-browser.mjs) de un proyecto existente: con respaldo previo, idempotente, y nunca sobrescribe archivos modificados por el usuario (los reporta como skippedModified).",
      parameters: z.toJSONSchema(remotionManageScriptsSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = remotionManageScriptsSchema.parse(params);
        return (request.action === "rollback" ? remotion.rollbackManagedScripts(request.project) : remotion.updateManagedScripts(request.project)).then(textResult);
      },
    }, {
      name: "remotionStudioStart",
      label: "启动 Remotion Studio",
      description: "以受管后台工作启动 Remotion Studio 预览（localhost 端口），返回所有者可打开的 URL；预览与正式渲染是两种不同路径。",
      parameters: z.toJSONSchema(remotionStudioStartSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const request = remotionStudioStartSchema.parse(params);
        return remotion.studioStart(request.project, request).then(textResult);
      },
    }, {
      name: "remotionStudioStatus",
      label: "Remotion Studio 状态",
      description: "查询 Studio 是否在运行及其 jobId/端口/URL。",
      parameters: z.toJSONSchema(remotionStudioProjectSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        return remotion.studioStatus(remotionStudioProjectSchema.parse(params).project).then(textResult);
      },
    }, {
      name: "remotionStudioStop",
      label: "停止 Remotion Studio",
      description: "停止 Studio 工作并清理其进程（作用域整体结束，不留孤儿预览服务器）。",
      parameters: z.toJSONSchema(remotionStudioProjectSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        return remotion.studioStop(remotionStudioProjectSchema.parse(params).project).then(() => textResult({ stopped: true }));
      },
    }, {
      name: "sequenceAssemble",
      label: "序列组装",
      description: "按显式顺序拼接多个视频片段（Remotion/Omni/Veo/导入皆可）：可选 trim、分辨率/fps 归一化与 cut/xfade 转场；只做组装不重生成源片段，输出连回 Soundtrack Node 做音频后期。",
      parameters: z.toJSONSchema(assembleSequenceSchema, { io: "input", target: "draft-07" }),
      executionMode: "sequential",
      promptGuidelines: guidelines,
      execute(_id, params) {
        return remotion.assembleSequence(assembleSequenceSchema.parse(params)).then(textResult);
      },
    }];
  },
};

export default plugin;
