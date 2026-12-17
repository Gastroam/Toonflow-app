import { z } from "zod";
import type { ToolPlugin } from "@toonflow/tools-scaffold/runtime";
import {
  nativeEnvironmentSchema, nativeJobListSchema, nativeJobLogsSchema,
  nativeJobStartSchema, nativeJobStatusSchema, nativeRunSchema,
} from "./schema";

const configSchema = z.strictObject({});

function textResult(details: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(details) }], details };
}

const plugin: ToolPlugin = {
  validateConfig: config => configSchema.parse(config),
  createTools(context) {
    if (!context.nativeExec) return [];
    const exec = context.nativeExec;
    const guidelines = [
      "执行路由：技能附带 JS/Python 脚本验证→sandbox；媒体处理→ffmpeg/ffprobe 专用工具；真实本地程序/构建/长 render → nativeRun/nativeJobStart；外部服务→MCP；系统其余操作不要绕过这些工具。",
      "先用 nativeEnvironment 发现真实工具链与版本，不要假设 bun/node/python/ffmpeg 路径。结构化执行用 command+args；只有明确需要 shell 语法时才用 shellScript（需所有者 allowShell）。",
      "Native Workspace（bwrap）是真实隔离：仅工作区文件可见、无网络（除非策略授权）、环境已脱敏；需要工作区外二进制时先用 list/status 报错信息报告所有者处理（additionalBinds/trustedExecutables/trustedHost），不要试图绕过。basename 授权只对系统工具链生效；解释器（node/bun/python/bash）一旦获授权即可在该模式边界内执行任意代码，请把解释器授权理解为代码执行授权。",
      "Trusted Host 以当前系统用户真实权限运行：其网络与文件系统访问不受限制（allowNetwork=false 在该模式不是保护），环境脱敏也不保护用户可读的凭据文件；仅在所有者显式启用后使用，jobs 会标记 networkUnrestricted。",
      "长任务用 nativeJobStart 后轮询 nativeJobStatus/nativeJobLogs（分页读取，禁止一次读取日志全文）；结果未知（interrupted）时不要自动重跑，先核对供应商/文件系统状态。",
      "outputs 声明期望产物，结束时由宿主校验真实存在与大小；再用既有节点/资产工具把产物连入 canvas（如 Soundtrack 节点），不要直接编辑 canvas JSON。",
    ];
    return [{
      name: "nativeEnvironment",
      label: "原生环境发现",
      description: "发现本机实际安装的 bun、node、npm、npx、python3、uv、uvx、ffmpeg、ffprobe、git 的可执行路径与版本，并返回原生执行是否已启用（只读，不执行项目代码）。",
      parameters: z.toJSONSchema(nativeEnvironmentSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params, signal) {
        const request = nativeEnvironmentSchema.parse(params);
        signal?.throwIfAborted();
        return exec.discover({ recheck: request.recheck === true }).then(textResult);
      },
    }, {
      name: "nativeRun",
      label: "原生执行（前台）",
      description: "在当前工作区以结构化 command+args（或显式 shellScript）真实执行本机程序，返回退出码、信号、耗时与有限尾部输出。受所有者策略、模式与可执行文件授权约束；无策略授权时直接拒绝且不执行。",
      parameters: z.toJSONSchema(nativeRunSchema, { io: "input", target: "draft-07" }),
      executionMode: "sequential",
      promptGuidelines: guidelines,
      execute(_id, params, signal) {
        return exec.run(nativeRunSchema.parse(params), signal).then(textResult);
      },
    }, {
      name: "nativeJobStart",
      label: "原生任务启动（后台）",
      description: "启动长时间原生任务（如渲染/构建），立即返回 jobId；之后用 nativeJobStatus 轮询、nativeJobLogs 分页读取日志、nativeJobCancel 取消。任务状态持久化，进程被中断后状态为 interrupted 且不会自动重跑。",
      parameters: z.toJSONSchema(nativeJobStartSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        return exec.start(nativeJobStartSchema.parse(params)).then(textResult);
      },
    }, {
      name: "nativeJobStatus",
      label: "原生任务状态",
      description: "查询持久化任务状态、退出码/信号、时长、日志字节数与声明产物的真实存在状态，并附有限尾部输出。",
      parameters: z.toJSONSchema(nativeJobStatusSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const { jobId } = nativeJobStatusSchema.parse(params);
        return exec.status(jobId).then(textResult);
      },
    }, {
      name: "nativeJobLogs",
      label: "原生任务日志",
      description: "分页读取任务日志：可用 offsetBytes+limitBytes 顺序翻页，或 tailBytes 读取末尾片段。不要一次读取整份大日志。",
      parameters: z.toJSONSchema(nativeJobLogsSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const parsed = nativeJobLogsSchema.parse(params);
        if (parsed.offsetBytes !== undefined && parsed.tailBytes !== undefined) throw new Error("offsetBytes 与 tailBytes 不能同时使用");
        return exec.logs(parsed.jobId, { offsetBytes: parsed.offsetBytes, limitBytes: parsed.limitBytes, tailBytes: parsed.tailBytes }).then(textResult);
      },
    }, {
      name: "nativeJobCancel",
      label: "原生任务取消",
      description: "取消正在运行的原生任务：向进程组发送 SIGTERM，3 秒后 SIGKILL。已中断的历史任务不可取消、不可自动重跑。",
      parameters: z.toJSONSchema(nativeJobStatusSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        const { jobId } = nativeJobStatusSchema.parse(params);
        return exec.cancel(jobId).then(textResult);
      },
    }, {
      name: "nativeJobList",
      label: "原生任务列表",
      description: "列出宿主管理的原生任务（可按工作区/状态过滤），含状态、时长、命令与日志大小；历史的 interrupted 任务表示上次进程被中断、结果未知。",
      parameters: z.toJSONSchema(nativeJobListSchema, { io: "input", target: "draft-07" }),
      promptGuidelines: guidelines,
      execute(_id, params) {
        return exec.list(nativeJobListSchema.parse(params)).then(textResult);
      },
    }];
  },
};

export default plugin;
