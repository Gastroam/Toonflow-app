import { createToolConfig } from "@toonflow/tools-scaffold";

await createToolConfig({
  name: "nativeExecution",
  displayName: "原生执行 Native Execution",
  description: "在真实工作区内发现工具链并执行本机程序/长任务：结构化执行、显式 shell、后台持久化任务、分页日志与取消。Native Workspace 使用 bubblewrap 真实隔离；Trusted Host 仅所有者显式启用。",
  author: "Toonflow",
  github: "https://github.com/HBAI-Ltd/Toonflow-app",
  prompt: `先用 nativeEnvironment 发现真实工具链（bun/node/python/uv/ffmpeg/git 的路径与版本），不要猜测路径。
路由选择：技能脚本验证用 sandbox；媒体处理用 ffmpeg/ffprobe 专用工具；外部服务用 MCP；真实构建、本地应用与长 render 用 nativeRun/nativeJobStart。
结构化执行优先使用 command+args，不要把参数拼成字符串。只有任务明确需要 shell 语法时才用 shellScript，且必须先有所有者授权；不要通过 shell 绕过模式、路径或授权限制。
Native Workspace 是 bubblewrap 真实隔离（仅工作区可见、默认无网络、环境脱敏）。basename 授权只对系统工具链生效；授权解释器（node/bun/python/bash）等于授权任意代码。需要工作区外二进制时，报告缺口请所有者配置 additionalBinds/trustedExecutables，或显式启用 Trusted Host；不要假装隔离而实际在宿主上运行。Trusted Host 网络与文件系统不受限制，jobs 会如实标记 networkUnrestricted。
长任务用 nativeJobStart，再用 nativeJobStatus 轮询与 nativeJobLogs 分页读日志（禁止整读大日志）。interrupted 表示上次进程被中断、结果未知：先核对产物与外部状态，不要自动重跑。
用 outputs 声明期望产物并核对宿主校验结果，再用既有节点/资产工具把产物连入画布。不要直接编辑画布 JSON。`,
  configRules: [],
}, import.meta.url);
