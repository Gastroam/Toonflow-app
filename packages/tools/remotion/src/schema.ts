import { z } from "zod";

const projectId = z.string().min(1).max(128).describe("Remotion 项目 ID（workspace remotion/ 下的目录名）");
const mode = z.enum(["nativeWorkspace", "trustedHost"]).optional()
  .describe("执行模式：优先 nativeWorkspace；不要自动改用 trustedHost");

export const remotionDiscoverSchema = z.strictObject({
  recheck: z.boolean().optional().describe("Forzar re-sondeo de aislamiento y herramientas (ignora cachés; p. ej. tras reparar bubblewrap/AppArmor fuera de la app)"),
});

export const remotionCreateProjectSchema = z.strictObject({
  id: z.string().min(1).max(128).optional().describe("项目 ID（缺省自动生成）"),
  name: z.string().min(1).max(256).optional(),
});

export const remotionListProjectsSchema = z.strictObject({});

export const remotionGetProjectSchema = z.strictObject({ project: projectId });

export const remotionSyncRootSchema = z.strictObject({ project: projectId });

export const remotionRemoveProjectSchema = z.strictObject({
  force: z.boolean().optional().describe("true elimina aun con referencias externas (canvases/Soundtrack/secuencias)"),
  project: projectId,
  confirm: z.literal(true).describe("必须为 true：明确确认删除该 proyecto（先停 Studio/cancela trabajos; 不可恢复）"),
});

export const remotionRenderSchema = z.strictObject({
  project: projectId,
  clip: z.string().min(1).max(128).describe("Composición/clip ID registrado en production.json"),
  kind: z.enum(["media", "still"]).optional().default("media"),
  frame: z.number().int().nonnegative().optional().describe("still: 帧号"),
  frameRange: z.array(z.number().int().nonnegative()).length(2).transform(range => range as [number, number]).optional().describe("media: [inicio, fin] inclusive"),
  inputProps: z.record(z.string(), z.unknown()).optional(),
  outputPath: z.string().min(1).max(4096).optional().describe("工作区相对输出路径（缺省为 renders/ 下按修订命名）"),
  mode,
  concurrency: z.number().int().positive().max(64).optional(),
  scale: z.number().positive().max(8).optional(),
  quality: z.number().int().min(1).max(100).optional(),
  assetRefs: z.array(z.string().min(1).max(4096)).max(256).optional().describe("Entrada de activos del workspace vinculados a este render (forman parte de su identidad)"),
  timingPath: z.string().min(1).max(4096).optional().describe("Documento de timing canónico a inyectar como prop (sincronización palabra–animación)"),
  overwrite: z.boolean().optional().describe("true permite sobrescribir un output explícito ya existente (por defecto se protege)"),
});

export const remotionJobStatusSchema = z.strictObject({
  jobId: z.string().min(1).max(128),
  project: projectId.optional(),
});

export const remotionStudioStartSchema = z.strictObject({
  project: projectId,
  port: z.number().int().min(1024).max(65535).optional(),
  mode,
});

export const remotionStudioProjectSchema = z.strictObject({ project: projectId });

export const remotionProvisionBrowserSchema = z.strictObject({ project: projectId });

export const remotionManageScriptsSchema = z.strictObject({
  project: projectId,
  action: z.enum(["update", "rollback"]).describe("update: actualiza scripts gestionados desactualizados con respaldo; rollback: restaura la última copia"),
});

export const assembleSequenceSchema = z.strictObject({
  clips: z.array(z.strictObject({
    path: z.string().min(1).max(4096).describe("工作区相对视频路径"),
    trimStartSeconds: z.number().nonnegative().optional(),
    trimEndSeconds: z.number().positive().optional(),
  })).min(1).max(512).describe("按顺序排列的片段（顺序来自显式数组，不来自画布坐标）"),
  outputPath: z.string().min(1).max(4096),
  width: z.number().int().positive().max(16384).optional(),
  height: z.number().int().positive().max(16384).optional(),
  fps: z.number().positive().max(480).optional(),
  transition: z.enum(["cut", "xfade"]).optional().default("cut"),
  transitionDurationSeconds: z.number().positive().max(10).optional(),
  audioPolicy: z.enum(["retain", "mute", "separate"]).optional().default("retain").describe("retain=conserva audio de los clips (silencio donde falta); mute=sin audio; separate=video + fichero de audio aparte"),
  mode,
});
