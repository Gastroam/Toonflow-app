import type { ToolDefinition } from "@earendil-works/pi-coding-agent";
import type { Rule } from "@form-create/element-ui";
import type { BrowserFfmpegRequest, FfmpegFactory, FfmpegRemoteEvent } from "@toonflow/ffmpeg/types";
import type { Stats } from "@toonflow/file";
import type { LocalModelClient } from "@toonflow/plugin-server/localModelClient";
import { z } from "zod";
import { localModelDefinitionsSchema, type LocalModelDefinition } from "@toonflow/plugin-server/localModels";

export type { ToolDefinition } from "@earendil-works/pi-coding-agent";
export { localModelId, packLocalTensor, unpackLocalTensor } from "@toonflow/plugin-server/localModelClient";
export type { LocalModelDefinition, LocalModelItem, LocalModelRunRequest, LocalModelRunResult, LocalModelTensor, LocalModelTensorType } from "@toonflow/plugin-server/localModelClient";
export type { FfmpegFactory, FfmpegCommand, FfprobeData } from "@toonflow/ffmpeg/types";

export const asrRequestSchema = z.strictObject({
  path: z.string().min(1).max(4096).refine(path => !/^(?:[\\/]|[a-z][a-z\d+.-]*:)/i.test(path)
    && !path.replaceAll("\\", "/").split("/").includes(".."), "音频路径必须位于工作区内"),
  lang: z.string().min(1).max(100).optional(),
});

export const toolNameSchema = z.string().max(96).regex(/^[a-z][a-zA-Z0-9]*$/);
export const toolMetadataSchema = z.object({
  localModels: localModelDefinitionsSchema.optional(),
  name: toolNameSchema,
  version: z.string().trim().min(1).max(100).default(""),
  displayName: z.string().trim().min(1).max(100),
  description: z.string().max(2000),
  prompt: z.string().max(20000).default(""),
  readme: z.string().max(200000).default(""),
  components: z.array(z.string().max(96).regex(/^[a-z][a-zA-Z0-9_]*$/)).max(100)
    .refine(names => new Set(names).size === names.length, "工具组件名称不能重复").default([]),
  author: z.string().max(100),
  github: z.string().refine(value => !value || (URL.canParse(value) && new URL(value).origin === "https://github.com" && !new URL(value).username && !new URL(value).password)),
  configRules: z.array(z.record(z.string(), z.json())).max(100),
});

export interface ToolMetadata {
  localModels?: LocalModelDefinition[];
  name: string;
  version?: string;
  displayName: string;
  description: string;
  prompt?: string;
  readme?: string;
  components?: string[];
  author: string;
  github: string;
  configRules: Rule[];
}

export interface NodeToolInfo {
  nodeId: string;
  name: `node:${string}`;
  nodeLabel?: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface NodeToolCall {
  nodeId: string;
  name: `node:${string}`;
  args: Record<string, unknown>;
}

export interface NodeToolsContext {
  readonly tools: NodeToolInfo[];
  readonly version: number;
  list(nodeIds: string[], names?: string[]): IterableIterator<NodeToolInfo>;
  call(request: NodeToolCall, signal?: AbortSignal): Promise<unknown>;
}

export interface CanvasToolCall {
  name: string;
  args: Record<string, unknown>;
}

export interface CanvasInfo {
  id: string;
  tools: NodeToolInfo[];
}

export interface CanvasContext extends CanvasInfo {
  getNodeLabel?(nodeId: string): string | undefined;
  call(request: CanvasToolCall, signal?: AbortSignal): Promise<unknown>;
}

export interface MediaModel {
  rules?: Rule[];
  supportsPrice?: boolean;
  readiness?: "ready" | "locked" | "unconfigured" | "unknown" | "incompatible" | "authUnknown";
  readinessReason?: string;
  providerId: string;
  providerLabel: string;
  modelId: string;
  label: string;
  type: "image" | "video" | "audio";
  mode?: unknown;
  imageSizes?: string[];
  imageRatios?: string[];
  durationResolutionMap?: { duration: number[]; resolution: string[]; ratio?: string[] }[];
  audio?: boolean | "optional";
  voices?: { title: string; voice: string; category?: string; language?: string }[];
}

export interface MediaReference {
  path: string;
  mimeType: string;
}

/** referenceOrder[0] 对应 {{ref 1}}；媒体 index 为分类数组的零基下标。 */
export type VideoReference = { type: "image" | "video" | "audio"; index: number }
  | { type: "firstFrame" | "lastFrame" | "text" };

export interface MediaGenerationRequest {
  providerId: string;
  modelId: string;
  prompt: string;
  other?: Record<string, unknown>;
  outputDirectory?: string;
  images?: MediaReference[];
  videos?: MediaReference[];
  audios?: MediaReference[];
  firstFrame?: MediaReference;
  lastFrame?: MediaReference;
  /** 原引用顺序，媒体 index 为分类数组的零基下标。 */
  referenceOrder?: VideoReference[];
  ratio?: string;
  size?: string;
  resolution?: string;
  duration?: number;
  generateAudio?: boolean;
  voice?: string;
  speed?: number;
  volume?: number;
  pitch?: number;
  language?: string;
  format?: string;
  sampleRate?: number;
  mode?: "singleImage" | "startEndRequired" | "endFrameOptional" | "startFrameOptional" | "text"
    | (`${"image" | "video" | "audio"}Reference:${number}`)[];
}

export interface GeneratedMedia {
  path: string;
  mimeType: string;
  mediaType: "image" | "video" | "audio";
}

export interface MediaContext {
  listModels(): Promise<MediaModel[]>;
  generateImage(request: MediaGenerationRequest, signal?: AbortSignal): Promise<GeneratedMedia[]>;
  generateVideo(request: MediaGenerationRequest, signal?: AbortSignal): Promise<GeneratedMedia[]>;
  generateAudio(request: MediaGenerationRequest, signal?: AbortSignal): Promise<GeneratedMedia[]>;
}

export interface QuestionField {
  field: string;
  title: string;
  type: "input" | "textarea" | "radio" | "checkbox" | "select" | "inputNumber" | "switch";
  required?: boolean;
  options?: string[];
  placeholder?: string;
}

export interface QuestionRequest {
  title: string;
  question: string;
  options?: string[];
  fields?: QuestionField[];
}

export interface QuestionAnswer {
  answer: string;
  values?: Record<string, string | number | boolean | string[]>;
  skipped?: boolean;
}

export type ToolCall = {
  id: string;
  name: string;
  args?: Record<string, unknown>;
  status: "running" | "success" | "error" | "interrupted";
  result?: string;
  question?: QuestionRequest & { callId: string };
};

export interface QuestionContext {
  ask(toolCallId: string, request: QuestionRequest, signal?: AbortSignal): Promise<QuestionAnswer>;
}

export type SkillScope = "workspace" | "global";
export type SkillLocation = { name: string; scope?: SkillScope; path?: string };
export type SkillDocument = { name: string; scope: SkillScope; path: string; content: string };

export interface SkillContext {
  list(scope?: SkillScope): { name: string; description: string; scope: SkillScope; filePath: string; disableModelInvocation: boolean }[];
  read(request: SkillLocation, signal?: AbortSignal): Promise<SkillDocument>;
  create(request: SkillLocation & { content: string }, signal?: AbortSignal): Promise<Omit<SkillDocument, "content">>;
  update(request: SkillLocation & { content: string }, signal?: AbortSignal): Promise<Omit<SkillDocument, "content">>;
}

export interface ToolFiles {
  readFile(path: string, readOnly?: boolean, options?: { signal?: AbortSignal; maxBytes?: number }): Promise<Buffer>;
  access(path: string, readOnly?: boolean): Promise<void>;
  stat(path: string, readOnly?: boolean): Promise<Stats>;
  readdir(path: string, readOnly?: boolean, signal?: AbortSignal): Promise<string[]>;
  detectImageMimeType(path: string, readOnly?: boolean): Promise<string | null>;
  writeFile(path: string, content: string | Uint8Array, exclusive?: boolean): Promise<void>;
  mkdir(path: string, recursive?: boolean): Promise<void>;
  rename(path: string, target: string): Promise<void>;
  remove(path: string, recursive?: boolean): Promise<void>;
  copyFile(path: string, target: string, exclusive?: boolean): Promise<void>;
  importImage(url: string): Promise<{ path: string; mimeType: string }>;
}

export interface ToolContext {
  model: LocalModelClient & {
    register(definition: LocalModelDefinition): Promise<void>;
    update(definition: LocalModelDefinition): Promise<void>;
    remove(id: string): Promise<void>;
  };
  /** 平台要求模型请求统一路由时，阻止插件直接使用独立供应商凭据。 */
  requireDirectModelAccess?(): void;
  asr: {
    transcribe(path: string, options?: { lang?: string; signal?: AbortSignal }): Promise<string>;
  };
  assets?: { execute: ToolDefinition["execute"] };
  sandbox?: { execute: ToolDefinition["execute"] };
  nativeExec?: NativeExecContext;
  remotion?: RemotionContext;
  elevenLabs?: ElevenLabsContext;
  browser?: {
    execute(sessionId: string, args: Record<string, unknown>, config: Record<string, unknown>, signal?: AbortSignal,
      onUpdate?: Parameters<ToolDefinition["execute"]>[3]): ReturnType<ToolDefinition["execute"]>;
  };
  ffmpeg(signal?: AbortSignal): Promise<FfmpegFactory>;
  executeFfmpeg(request: BrowserFfmpegRequest, emit: (event: FfmpegRemoteEvent) => void, signal?: AbortSignal): Promise<void>;
  media?: MediaContext;
  canvas?: CanvasContext;
  question?: QuestionContext;
  skills?: SkillContext;
  cwd: string;
  config: Record<string, unknown>;
  files: ToolFiles;
  resolvePath(path: string, readOnly?: boolean): Promise<string>;
  writeFile(path: string, content: string): Promise<void>;
  sdk: Pick<typeof import("@earendil-works/pi-coding-agent"),
    "defineTool" | "createReadToolDefinition" | "createWriteToolDefinition" |
    "createEditToolDefinition" | "createLsToolDefinition" | "detectSupportedImageMimeTypeFromFile">;
}

export type NativeExecMode = "nativeWorkspace" | "trustedHost";

export interface NativeExecRequest {
  mode?: NativeExecMode;
  cwd?: string;
  command?: string;
  args?: string[];
  shellScript?: string;
  input?: string;
  env?: Record<string, string>;
  timeoutMs?: number;
  allowNetwork?: boolean;
  outputs?: string[];
}

export interface NativeExecJobView {
  id: string;
  workspace: string;
  mode: NativeExecMode;
  command: string;
  args: string[];
  shellScript?: string;
  cwd: string;
  status: "queued" | "running" | "succeeded" | "failed" | "cancelled" | "interrupted";
  pid?: number;
  exitCode?: number | null;
  signal?: string | null;
  startedAt?: string;
  endedAt?: string;
  durationMs?: number;
  logBytes: number;
  allowNetwork: boolean;
  /** 真实解析后的可执行文件路径与分类（system/userHome/project/external）。 */
  executablePath?: string;
  executableKind?: "system" | "userHome" | "project" | "external";
  /** Trusted Host 模式不限制网络，此标志如实标注（并非保护）。 */
  networkUnrestricted?: boolean;
  /** Unidad scope de systemd que contiene el árbol (frontera de terminación), si aplica. */
  scopeUnit?: string;
  persistError?: string;
  outputs: { path: string; exists: boolean; size?: number }[];
  error?: string;
}

export interface NativeExecContext {
  discover(opts?: { recheck?: boolean; mode?: NativeExecMode }): Promise<{ enabled: boolean; mode: string; ownerAuthorized?: boolean; executionReady?: boolean; executionBlockers?: string[]; tools: { name: string; path?: string; version?: string; usableInNativeWorkspace?: boolean; visibleInNativeWorkspace?: boolean; authorized?: boolean }[]; isolation?: string; isolationUsable?: boolean }>;
  run(request: NativeExecRequest, signal?: AbortSignal): Promise<{ job: NativeExecJobView; stdoutTail: string; stderrTail: string }>;
  start(request: NativeExecRequest): Promise<NativeExecJobView>;
  status(jobId: string): Promise<{ job: NativeExecJobView; stdoutTail: string; stderrTail: string }>;
  logs(jobId: string, options?: { offsetBytes?: number; limitBytes?: number; tailBytes?: number }): Promise<{ text: string; offsetBytes: number; nextOffsetBytes: number; totalBytes: number }>;
  cancel(jobId: string): Promise<NativeExecJobView>;
  list(options?: { workspace?: string; status?: string; limit?: number }): Promise<NativeExecJobView[]>;
}

export interface RemotionClipEntry {
  id: string;
  component: string;
  exportName?: string;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  defaultProps?: Record<string, unknown>;
}

export interface RemotionRenderRecord {
  jobId: string;
  clipId: string;
  revision: string;
  /** Immutable render identity: revision + composition + effective props + input assets + parameters. */
  identity?: string;
  outputPath: string;
  kind: "media" | "still";
  frameRange?: [number, number];
  frame?: number;
  status: string;
  startedAt?: string;
}

export interface RemotionProjectManifest {
  version: 1;
  id: string;
  name: string;
  remotionVersion: string;
  createdAt: string;
  clips: RemotionClipEntry[];
  renders: RemotionRenderRecord[];
  studio?: { jobId: string; port: number; startedAt: string };
  managedScripts?: Record<string, string>;
}

export interface RemotionContext {
  discover(opts?: { recheck?: boolean; mode?: NativeExecMode }): Promise<{
    nodePath?: string; nodeVersion?: string; remotionVersion: string; isolation?: string; isolationUsable?: boolean;
    /** La estación puede crear proyectos (andamiaje) con el agente. */
    readyToCreateProject: boolean;
    /** La estación puede instalar dependencias vía ejecución autorizada (Node visible/autorizado + red permitida por política). */
    readyToInstallDependencies: boolean;
    /** Existe al menos un proyecto listo para renderizar (o no hay proyectos y la estación está lista). */
    readyToRender: boolean;
    /** Bloqueos de estación para renderizar (no incluyen estado por proyecto). */
    blockers: string[];
    installBlockers?: string[];
    projectsWithoutDependencies?: string[];
    projectReadiness?: { id: string; dependenciesInstalled: boolean; chromiumReady: boolean; managedReady?: boolean; managedScripts?: { file: string; status: string }[]; readyToRender: boolean; blockers: string[] }[];
    tools: { name: string; path?: string; version?: string; usableInNativeWorkspace?: boolean; visibleInNativeWorkspace?: boolean; authorized?: boolean }[];
  }>;
  /** Aprovisiona el Chromium de Remotion del proyecto (única operación que descarga el navegador; requiere red autorizada por política). */
  provisionBrowser(projectId: string): Promise<NativeExecJobView>;
  /** Actualiza (con respaldo) los scripts gestionados desactualizados de un proyecto existente; nunca sobrescribe modificaciones del usuario. */
  updateManagedScripts(projectId: string): Promise<{ projectId: string; updated: string[]; backedUp: string[]; skippedModified: string[]; alreadyCurrent: string[] }>;
  /** Restaura la última copia de seguridad de los scripts gestionados. */
  rollbackManagedScripts(projectId: string): Promise<{ projectId: string; restored: string[] }>;
  createProject(request: { id?: string; name?: string }): Promise<RemotionProjectManifest>;
  listProjects(): Promise<{ id: string; name: string; clips: number }[]>;
  getProject(projectId: string): Promise<RemotionProjectManifest & { revision: string; studioRunning?: boolean }>;
  syncRoot(projectId: string): Promise<RemotionProjectManifest>;
  render(projectId: string, clipId: string, options?: { kind?: "media" | "still"; frame?: number; frameRange?: [number, number]; inputProps?: Record<string, unknown>; outputPath?: string; mode?: NativeExecMode; concurrency?: number; scale?: number; quality?: number; assetRefs?: string[]; timingPath?: string; overwrite?: boolean }): Promise<NativeExecJobView>;
  jobStatus(jobId: string, projectId?: string): Promise<{ job: NativeExecJobView; stdoutTail: string; stderrTail: string }>;
  cancel(jobId: string, projectId?: string): Promise<NativeExecJobView>;
  removeProject(projectId: string, options?: { confirm?: boolean; force?: boolean }): Promise<{ removed: string }>;
  studioStart(projectId: string, options?: { port?: number; mode?: NativeExecMode }): Promise<{ jobId: string; port: number; url: string }>;
  studioStop(projectId: string): Promise<void>;
  studioStatus(projectId: string): Promise<{ running: boolean; jobId?: string; port?: number; url?: string }>;
  assembleSequence(request: { clips: { path: string; trimStartSeconds?: number; trimEndSeconds?: number }[]; outputPath: string; width?: number; height?: number; fps?: number; transition?: "cut" | "xfade"; transitionDurationSeconds?: number; mode?: NativeExecMode; audioPolicy?: "retain" | "mute" | "separate" }): Promise<NativeExecJobView>;
}

export interface VoiceProfileInfo {
  id: string;
  name: string;
  character?: string;
  providerId: string;
  voiceId: string;
  voiceName?: string;
  language?: string;
  accent?: string;
  modelId: string;
  settings?: { stability?: number; similarityBoost?: number; style?: number; useSpeakerBoost?: boolean; speed?: number };
  performanceStyle?: string;
  pronunciationDictionaries?: { dictionaryId: string; versionId: string }[];
  revision: number;
  approvalStatus: "draft" | "approved" | "rejected";
  rightsNote?: string;
}

export interface ElevenLabsContext {
  discover(): Promise<{ models: { id: string; name: string; canDoTextToSpeech: boolean; maxCharacterLimit?: number }[]; voices: { voiceId: string; name: string; category?: string; labels: Record<string, string>; previewUrl?: string }[]; balance?: { charactersUsed: number; charactersLimit: number | null }; enabled: boolean }>;
  listVoiceProfiles(): Promise<{ profiles: VoiceProfileInfo[]; revision: string }>;
  getVoiceProfile(profileId: string): Promise<VoiceProfileInfo>;
  saveVoiceProfile(profile: Omit<VoiceProfileInfo, "revision"> & { revision?: number }, expectedRevision?: string): Promise<{ profiles: VoiceProfileInfo[]; revision: string }>;
  deleteVoiceProfile(profileId: string, expectedRevision?: string): Promise<{ profiles: VoiceProfileInfo[]; revision: string }>;
  transcribe(audioPath: string, options?: { language?: string; modelId?: string; diarize?: boolean; numSpeakers?: number; maxBillableUnits?: number }): Promise<{ timingPath: string; document: unknown }>;
  align(audioPath: string, transcript: string, options?: { maxBillableUnits?: number }): Promise<{ timingPath: string; document: unknown }>;
  timingFromTtsAlignment(audioPath: string): Promise<{ timingPath: string; document: unknown }>;
  recoverAudio(requestId: string, outputPath: string): Promise<{ path: string; bytes: number; requestId: string }>;
  exportSubtitles(timingPath: string, format: "srt" | "vtt", options?: { offsetSeconds?: number; clipStartSeconds?: number; clipEndSeconds?: number }): Promise<{ path: string; format: string }>;
}

export interface ToolPlugin {
  validateConfig(config: Record<string, unknown>): Record<string, unknown>;
  createTools(context: ToolContext): ToolDefinition[] | Promise<ToolDefinition[]>;
}
