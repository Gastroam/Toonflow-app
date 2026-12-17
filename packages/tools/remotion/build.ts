import { createToolConfig } from "@toonflow/tools-scaffold";

await createToolConfig({
  name: "remotion",
  displayName: "Remotion 程序化生产",
  description: "在共享 Remotion 项目中创建、预览与渲染独立 clip，并通过序列组装形成完整生产；全部执行走 Native Execution 授权边界。",
  author: "Toonflow",
  github: "https://github.com/HBAI-Ltd/Toonflow-app",
  prompt: `基本生产单位是独立 clip（常用约 5–6 秒，仅创作默认）。多个 clip 共享一个 Remotion 项目（remotion/<项目id>/，依赖只装一次），每个 clip 在 production.json 注册为独立 composition（组件路径、分辨率、fps、帧数、默认 props、渲染修订）。

流程：remotionDiscover 确认 Node 与隔离状态 → remotionCreateProject 建共享项目 → 用工作区工具编写 clip 组件（src/clips/）并登记 production.json（组件须真实存在）→ remotionSyncRoot 生成 Root.tsx → remotionRenderClip 渲染单个 clip 或 still（优先 nativeWorkspace；不要自动切 trustedHost，缺授权时报告所有者处理）→ sequenceAssemble 按显式顺序组装（重排/替换不重生成）→ 连接 Soundtrack Node 做音频后期。何时用 Remotion：程序化动画、片头字幕、图表与可复现片段；何时用生成视频（Omni/Veo）：实拍感运动与不可程序化内容；两者都可作为 clip 在同一序列中混排。

修订管理：改单个 clip 只重渲染它；改共享组件导致 revision 变化时，旧输出标记为可能过期，不静默覆盖已采用结果。全局旁白/字幕时间戳通过全局帧偏移或 props 映射进 clip 本地时间，不要假设 clip 边界等于叙事边界。

完整长篇 composition 仅用于连续动画或导入项目；不要把整部生产塞进一个巨型 composition 节点。不要在 ToonFlow 界面上下文执行组合代码。`,
  configRules: [],
}, import.meta.url);
