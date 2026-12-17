import { z } from "zod";

const modeSchema = z.enum(["nativeWorkspace", "trustedHost"]).optional()
  .describe("执行模式：nativeWorkspace=bubblewrap 真实隔离（默认）；trustedHost=真实用户权限，仅所有者启用后可用");

const runRequestSchema = z.strictObject({
  mode: modeSchema,
  cwd: z.string().min(1).max(1024).optional().describe("工作区相对目录，默认 '.'；必须是工作区内目录"),
  command: z.string().min(1).max(4096).optional().describe("要执行的可执行文件（裸名走 PATH，相对路径必须在工作区内）"),
  args: z.array(z.string().max(8192)).max(512).optional().describe("结构化参数数组，不使用 shell 拼接"),
  shellScript: z.string().min(1).max(20000).optional().describe("显式 shell 脚本（bash -lc）；需要所有者授权 allowShell，与 command 互斥"),
  input: z.string().max(65536).optional().describe("写入进程 stdin 的文本"),
  env: z.record(z.string().min(1).max(128), z.string().max(4096)).optional().describe("附加环境变量；疑似密钥的键名会被拒绝"),
  timeoutMs: z.number().int().positive().max(24 * 60 * 60 * 1000).optional().describe("可选超时 ms；不填不设超时（长任务改用 nativeJobStart）"),
  allowNetwork: z.boolean().optional().describe("请求网络访问；还需策略授权，默认无网络"),
  outputs: z.array(z.string().min(1).max(4096)).max(64).optional().describe("期望产生的工作区相对文件路径，结束后由宿主校验存在与大小"),
});

export const nativeRunSchema = runRequestSchema;
export const nativeJobStartSchema = runRequestSchema;

export const nativeJobStatusSchema = z.strictObject({
  jobId: z.string().min(1).max(128).describe("任务 ID"),
});

export const nativeJobLogsSchema = z.strictObject({
  jobId: z.string().min(1).max(128).describe("任务 ID"),
  offsetBytes: z.number().int().nonnegative().optional().describe("起始字节偏移；与 tailBytes 二选一"),
  limitBytes: z.number().int().positive().max(262144).optional().describe("返回上限字节，默认 32768"),
  tailBytes: z.number().int().positive().max(262144).optional().describe("读取末尾 N 字节（与 offsetBytes 互斥）"),
});

export const nativeJobListSchema = z.strictObject({
  workspace: z.string().min(1).max(4096).optional().describe("工作区绝对路径过滤（缺省为当前项目）"),
  status: z.enum(["queued", "running", "succeeded", "failed", "cancelled", "interrupted"]).optional(),
  limit: z.number().int().positive().max(200).optional().default(50),
});

export const nativeEnvironmentSchema = z.strictObject({
  recheck: z.boolean().optional().describe("强制重新探活隔离与工具链（忽略缓存；例如修复 AppArmor 后）"),
}).describe("发现本机工具链与版本（只读，不执行项目代码）");

export type NativeRunRequest = z.infer<typeof nativeRunSchema>;
