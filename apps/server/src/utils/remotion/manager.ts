import { constants } from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { dirname, join, relative, resolve } from "node:path";
import { z } from "zod";
import { access, mkdir, readdir, readFile, realpath, rm, stat, writeAtomic, writeFile } from "@toonflow/file";
import { createNativeExecContext, getNativeExecutionManager } from "@/utils/nativeExecution/manager";
import { isWithin } from "@/utils/workspace/files";
import type {
  NativeExecJobView, NativeExecMode, RemotionClipEntry, RemotionContext, RemotionProjectManifest,
} from "@toonflow/tools-scaffold/runtime";

// ACT: REM-1 host service. One shared Remotion project per production (deps and
// bundle installed once, reused by every clip node); each clip is an independent
// composition registered in production.json. All execution goes through the
// NEX-1 Native Execution Manager — no parallel process management here.

export const REMOTION_VERSION = "4.0.550";

const clipEntrySchema = z.strictObject({
  id: z.string().min(1).max(128).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/),
  component: z.string().min(1).max(1024),
  exportName: z.string().min(1).max(128).optional(),
  width: z.number().int().positive().max(16384),
  height: z.number().int().positive().max(16384),
  fps: z.number().positive().max(480),
  durationInFrames: z.number().int().positive().max(10_000_000),
  defaultProps: z.record(z.string(), z.unknown()).optional(),
});

const manifestSchema = z.strictObject({
  version: z.literal(1),
  id: z.string().min(1).max(128),
  name: z.string().min(1).max(256),
  remotionVersion: z.string().min(1).max(64),
  createdAt: z.string().min(1),
  clips: z.array(clipEntrySchema).max(512),
  renders: z.array(z.strictObject({
    jobId: z.string().min(1).max(128),
    clipId: z.string().min(1).max(128),
    revision: z.string().min(1).max(128),
    outputPath: z.string().min(1).max(4096),
    kind: z.enum(["media", "still"]),
    frameRange: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]).optional(),
    frame: z.number().int().nonnegative().optional(),
    status: z.string().min(1).max(64),
    startedAt: z.string().max(64).optional(),
  })).max(512),
  studio: z.strictObject({ jobId: z.string().min(1).max(128), port: z.number().int().positive(), startedAt: z.string().min(1) }).optional(),
});

const renderScriptSource = `// Generado por ToonFlow (REM-1). No editar a mano: se regenera con cada proyecto.
import { bundle } from "@remotion/bundler";
import { ensureBrowser, getCompositions, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const index = args.indexOf(name);
  return index >= 0 && args[index + 1] !== undefined ? args[index + 1] : fallback;
};
const projectDir = opt("--project");
const clipId = opt("--clip");
const output = opt("--output");
const kind = opt("--kind", "media");
const revision = opt("--revision", "dev");
const inputProps = JSON.parse(opt("--props", "{}"));
const entryPoint = join(projectDir, "src", "index.ts");
const bundleDir = join(projectDir, ".remotion-bundle", revision);
const marker = join(bundleDir, ".toonflow-bundle-marker.json");

let serveUrl;
if (existsSync(marker)) {
  serveUrl = bundleDir;
  console.log("BUNDLE-REUSE " + revision);
} else {
  console.log("BUNDLE-START " + revision);
  serveUrl = await bundle({ entryPoint, outDir: bundleDir, webpackOverride: (config) => config });
  mkdirSync(bundleDir, { recursive: true });
  writeFileSync(marker, JSON.stringify({ revision, at: new Date().toISOString() }));
  console.log("BUNDLE-DONE " + revision);
}
await ensureBrowser();
const compositions = await getCompositions(serveUrl, { inputProps });
const composition = await selectComposition({ serveUrl, id: clipId, inputProps });
console.log("COMPOSITION " + JSON.stringify({ id: composition.id, width: composition.width, height: composition.height, fps: composition.fps, durationInFrames: composition.durationInFrames }));
mkdirSync(dirname(output), { recursive: true });
let lastPct = -1;
const onProgress = ({ progress }) => {
  const pct = Math.floor(progress * 100);
  if (pct !== lastPct) { lastPct = pct; console.log("PROGRESS " + pct); }
};
const frameOpt = opt("--frame");
const rangeOpt = opt("--frame-range");
const concurrency = Number(opt("--concurrency", "0")) || undefined;
const scale = Number(opt("--scale", "1")) || 1;
const quality = Number(opt("--quality", "0")) || undefined;
const shared = { composition, serveUrl, inputProps, onProgress, chromiumOptions: {}, concurrency, scale, quality };
if (kind === "still") {
  // ACT: en Remotion 4.0.x renderStill usa "output" (renderMedia usa outputLocation).
  await renderStill({ ...shared, output, frame: frameOpt === undefined ? 0 : Number(frameOpt) });
} else {
  const withOutput = { ...shared, outputLocation: output };
  await renderMedia({
    ...withOutput,
    codec: "h264",
    frameRange: rangeOpt ? rangeOpt.split("-").map(Number) : undefined,
    overwrite: true,
  });
}
console.log("RENDER-DONE " + output);
`;

const exampleClipSource = `import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const ExampleClip: React.FC<{ title: string; accent: string }> = ({ title, accent }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scale = spring({ frame, fps, config: { damping: 14 } });
  const opacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#0e0e16", alignItems: "center", justifyContent: "center", fontFamily: "sans-serif" }}>
      <div style={{ transform: \`scale(\${scale})\`, opacity, color: "white", fontSize: 72, fontWeight: 700 }}>{title}</div>
      <div style={{ marginTop: 24, color: accent, fontSize: 28 }}>ToonFlow REM-1</div>
    </AbsoluteFill>
  );
};
`;

function templatePackageJson(name: string): string {
  return JSON.stringify({
    name,
    private: true,
    version: "0.1.0",
    description: "ToonFlow Remotion production project (REM-1). Dependencies are project-local; install with the owner's authorization via Native Execution.",
    scripts: {
      studio: "remotion studio src/index.ts",
      "sync-root": "node scripts/syncRoot.mjs",
    },
    dependencies: {
      "@remotion/bundler": REMOTION_VERSION,
      "@remotion/cli": REMOTION_VERSION,
      "@remotion/renderer": REMOTION_VERSION,
      react: "19.2.0",
      "react-dom": "19.2.0",
      remotion: REMOTION_VERSION,
    },
    devDependencies: {
      "@types/react": "19.2.7",
      "@types/react-dom": "19.2.3",
      typescript: "5.9.3",
    },
  }, null, 2) + "\n";
}

const templateTsconfig = JSON.stringify({
  compilerOptions: {
    target: "ES2022",
    module: "ESNext",
    moduleResolution: "bundler",
    jsx: "react-jsx",
    strict: true,
    esModuleInterop: true,
    skipLibCheck: true,
    forceConsistentCasingInFileNames: true,
    lib: ["DOM", "ES2022"],
  },
  include: ["src", "remotion.config.ts"],
}, null, 2) + "\n";

const templateConfig = `import { Config } from "@remotion/cli/config";

// ToonFlow REM-1 project config. Chromium downloads on first render
// (ensureBrowser) into node_modules/.remotion by default.
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
`;

async function writeProjectFile(path: string, content: string) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
}

class RemotionManager {
  constructor(private workspace: string) {}

  get projectsRoot() { return join(this.workspace, "remotion"); }

  private async projectDir(projectId: string): Promise<string> {
    if (!/^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/.test(projectId)) throw new Error(`ID de proyecto Remotion inválido: ${projectId}`);
    const dir = join(this.projectsRoot, projectId);
    const workspaceReal = await realpath(this.workspace).catch(() => resolve(this.workspace));
    let dirReal = dir;
    try { dirReal = await realpath(dir); } catch { /* aún no existe: validar el padre */ }
    if (!isWithin(workspaceReal, dirReal)) throw new Error(`El proyecto Remotion escapa del workspace: ${projectId}`);
    return dir;
  }

  private manifestPath(projectId: string) {
    return this.projectDir(projectId).then(dir => join(dir, "production.json"));
  }

  async readManifest(projectId: string): Promise<RemotionProjectManifest> {
    const path = await this.manifestPath(projectId);
    const parsed = manifestSchema.safeParse(JSON.parse(await readFile(path, "utf8")));
    if (!parsed.success) throw new Error(`production.json inválido en ${projectId}: ${parsed.error.issues[0]?.message ?? "schema"}`);
    return parsed.data;
  }

  private async writeManifest(manifest: RemotionProjectManifest) {
    const path = await this.manifestPath(manifest.id);
    await writeAtomic(path, JSON.stringify(manifest, null, 2) + "\n");
  }

  /** Hash de revisión: código fuente + config + package.json (sin node_modules ni salidas). */
  async revision(projectId: string): Promise<string> {
    const dir = await this.projectDir(projectId);
    const hash = createHash("sha256");
    const walk = async (current: string): Promise<void> => {
      const entries = await readdir(current).catch(() => [] as string[]);
      for (const entry of entries.sort()) {
        if (entry === "node_modules" || entry === ".remotion-bundle" || entry === "renders") continue;
        const full = join(current, entry);
        const info = await stat(full).catch(() => null);
        if (!info) continue;
        if (info.isDirectory()) await walk(full);
        else if (info.isFile()) {
          hash.update(relative(dir, full));
          hash.update(await readFile(full));
        }
      }
    };
    await walk(join(dir, "src")).catch(() => undefined);
    for (const file of ["remotion.config.ts", "package.json", "scripts/render.mjs"]) {
      const content = await readFile(join(dir, file)).catch(() => null);
      if (content) { hash.update(file); hash.update(content); }
    }
    return hash.digest("hex");
  }

  async syncRoot(projectId: string): Promise<RemotionProjectManifest> {
    const manifest = await this.readManifest(projectId);
    const dir = await this.projectDir(projectId);
    const imports: string[] = [];
    const compositions: string[] = [];
    for (const [index, clip] of manifest.clips.entries()) {
      if (!clip.component.startsWith("src/")) throw new Error(`Clip ${clip.id}: component debe estar bajo src/ (${clip.component})`);
      const absolute = join(dir, clip.component);
      try { await stat(absolute); } catch { throw new Error(`Clip ${clip.id}: componente no existe: ${clip.component}`); }
      const exportName = clip.exportName ?? "Clip";
      const fromSrc = `./${relative(join(dir, "src"), absolute).replace(/\.(tsx|ts)$/, "")}`;
      const alias = `Clip${index}`;
      imports.push(`import { ${exportName} as ${alias} } from "${fromSrc}";`);
      compositions.push(`      <Composition id="${clip.id}" component={${alias} as never} durationInFrames={${clip.durationInFrames}} fps={${clip.fps}} width={${clip.width}} height={${clip.height}}${clip.defaultProps ? ` defaultProps={${JSON.stringify(clip.defaultProps)} as never}` : ""} />`);
    }
    const source = `// Generado por ToonFlow (production.json es la fuente de verdad). No editar a mano.\nimport React from "react";\nimport { Composition } from "remotion";\n${imports.join("\n")}\n\nexport const Root: React.FC = () => {\n  return (\n    <>\n${compositions.join("\n")}\n    </>\n  );\n};\n`;
    await writeProjectFile(join(dir, "src", "Root.tsx"), source);
    return manifest;
  }

  async createProject(request: { id?: string; name?: string }): Promise<RemotionProjectManifest> {
    const id = request.id ?? `project-${randomUUID().slice(0, 8)}`;
    const dir = await this.projectDir(id);
    try { await stat(join(dir, "production.json")); throw new Error(`Ya existe un proyecto Remotion con id ${id}`); } catch (error) {
      if (error instanceof Error && error.message.startsWith("Ya existe")) throw error;
    }
    const manifest: RemotionProjectManifest = {
      version: 1,
      id,
      name: request.name ?? id,
      remotionVersion: REMOTION_VERSION,
      createdAt: new Date().toISOString(),
      clips: [{
        id: "ExampleClip",
        component: "src/clips/ExampleClip.tsx",
        exportName: "ExampleClip",
        width: 1280,
        height: 720,
        fps: 30,
        durationInFrames: 150,
        defaultProps: { title: "Hola REM-1", accent: "#7c5cff" },
      }],
      renders: [],
    };
    await mkdir(join(dir, "src", "clips"), { recursive: true });
    await mkdir(join(dir, "scripts"), { recursive: true });
    await mkdir(join(dir, "renders"), { recursive: true });
    await writeProjectFile(join(dir, "package.json"), templatePackageJson(`toonflow-remotion-${id}`));
    await writeProjectFile(join(dir, "tsconfig.json"), templateTsconfig);
    await writeProjectFile(join(dir, "remotion.config.ts"), templateConfig);
    await writeProjectFile(join(dir, "src", "index.ts"), `import { registerRoot } from "remotion";\nimport { Root } from "./Root";\n\nregisterRoot(Root);\n`);
    await writeProjectFile(join(dir, "src", "clips", "ExampleClip.tsx"), exampleClipSource);
    await writeProjectFile(join(dir, "scripts", "render.mjs"), renderScriptSource);
    await this.writeManifest(manifest);
    await this.syncRoot(id);
    return manifest;
  }

  async listProjects(): Promise<{ id: string; name: string; clips: number }[]> {
    const root = this.projectsRoot;
    let entries: string[] = [];
    try { entries = await readdir(root); } catch { return []; }
    const projects: { id: string; name: string; clips: number }[] = [];
    for (const entry of entries) {
      try {
        const manifest = await this.readManifest(entry);
        projects.push({ id: manifest.id, name: manifest.name, clips: manifest.clips.length });
      } catch { /* no es un proyecto REM-1 */ }
    }
    return projects.sort((a, b) => a.id.localeCompare(b.id));
  }

  private async findTool(name: string): Promise<string | undefined> {
    const ctx = createNativeExecContext(this.workspace, true);
    const discovered = await ctx.discover();
    return discovered.tools.find(tool => tool.name === name)?.path;
  }

  async render(projectId: string, clipId: string, options: {
    kind?: "media" | "still"; frame?: number; frameRange?: [number, number];
    inputProps?: Record<string, unknown>; outputPath?: string; mode?: NativeExecMode;
    concurrency?: number; scale?: number; quality?: number }): Promise<NativeExecJobView> {
    const manifest = await this.readManifest(projectId);
    const clip = manifest.clips.find(entry => entry.id === clipId);
    if (!clip) throw new Error(`Composición no encontrada en ${projectId}: ${clipId}`);
    await this.syncRoot(projectId);
    const dir = await this.projectDir(projectId);
    const revision = await this.revision(projectId);
    const kind = options.kind ?? "media";
    const extension = kind === "still" ? "png" : "mp4";
    const outputPath = options.outputPath ?? join("remotion", projectId, "renders", `${clipId}-${revision.slice(0, 8)}${kind === "still" ? `-f${options.frame ?? 0}` : ""}.${extension}`);
    if (!isWithin(this.workspace, resolve(this.workspace, outputPath))) throw new Error(`outputPath fuera del workspace: ${outputPath}`);
    const nodePath = await this.findTool("node");
    if (!nodePath) throw new Error("Node.js no encontrado en el host (nativeEnvironment); instálalo o autoriza su ruta");
    const scriptArgs = [
      join(dir, "scripts", "render.mjs"),
      "--project", dir,
      "--clip", clipId,
      "--output", resolve(this.workspace, outputPath),
      "--kind", kind,
      "--revision", revision,
      "--props", JSON.stringify({ ...(clip.defaultProps ?? {}), ...(options.inputProps ?? {}) }),
    ];
    if (options.frame !== undefined) scriptArgs.push("--frame", String(options.frame));
    if (options.frameRange) scriptArgs.push("--frame-range", `${options.frameRange[0]}-${options.frameRange[1]}`);
    if (options.concurrency) scriptArgs.push("--concurrency", String(options.concurrency));
    if (options.scale) scriptArgs.push("--scale", String(options.scale));
    if (options.quality) scriptArgs.push("--quality", String(options.quality));
    const ctx = createNativeExecContext(this.workspace, true);
    const job = await ctx.start({
      mode: options.mode,
      cwd: join("remotion", projectId),
      command: nodePath,
      args: scriptArgs,
      env: { REMOTION_REVISION: revision },
      outputs: [outputPath],
    });
    manifest.renders.push({
      jobId: job.id, clipId, revision, outputPath, kind,
      frameRange: options.frameRange, frame: options.frame,
      status: job.status, startedAt: job.startedAt ?? new Date().toISOString(),
    });
    await this.writeManifest(manifest);
    return job;
  }

  async jobStatus(jobId: string, projectId?: string) {
    const ctx = createNativeExecContext(this.workspace, true);
    const status = await ctx.status(jobId);
    if (projectId) {
      const manifest = await this.readManifest(projectId).catch(() => null);
      if (manifest) {
        let changed = false;
        for (const record of manifest.renders) {
          if (record.jobId === jobId && record.status !== status.job.status) { record.status = status.job.status; changed = true; }
        }
        if (manifest.studio?.jobId === jobId && status.job.status !== "running" && status.job.status !== "queued") { delete manifest.studio; changed = true; }
        if (changed) await this.writeManifest(manifest);
      }
    }
    return status;
  }

  async cancel(jobId: string, projectId?: string) {
    const ctx = createNativeExecContext(this.workspace, true);
    const job = await ctx.cancel(jobId);
    if (projectId) await this.jobStatus(jobId, projectId).catch(() => undefined);
    return job;
  }

  async studioStart(projectId: string, options: { port?: number; mode?: NativeExecMode } = {}): Promise<{ jobId: string; port: number; url: string }> {
    const manifest = await this.readManifest(projectId);
    if (manifest.studio) {
      const current = await this.studioStatus(projectId);
      if (current.running) return { jobId: current.jobId!, port: current.port!, url: current.url! };
      delete manifest.studio;
    }
    const dir = await this.projectDir(projectId);
    const studioBin = join(dir, "node_modules", ".bin", "remotion");
    try { await access(studioBin, constants.X_OK); } catch {
      throw new Error(`Remotion Studio no instalado en ${projectId}: faltan dependencias. Instálalas primero con Native Execution (autorización de red/ejecutable correspondiente)`);
    }
    const port = options.port ?? 3000;
    const ctx = createNativeExecContext(this.workspace, true);
    const mode = options.mode ?? "nativeWorkspace";
    const job = await ctx.start({
      mode,
      cwd: join("remotion", projectId),
      command: studioBin,
      args: ["studio", "src/index.ts", `--port=${port}`, "--no-open"],
      // ACT: en Native Workspace el loopback exige compartir red del host solo
      // para 127.0.0.1; la autorización de red de la política sigue mandando.
      allowNetwork: mode === "nativeWorkspace" ? true : undefined,
    });
    manifest.studio = { jobId: job.id, port, startedAt: new Date().toISOString() };
    await this.writeManifest(manifest);
    return { jobId: job.id, port, url: `http://localhost:${port}` };
  }

  // ACT (Carta §8): eliminación con confirmación explícita. Detiene Studio y
  // cancela trabajos del proyecto antes de borrar; la ruta real debe seguir
  // contenida en remotion/ y nunca toca nada fuera del directorio del proyecto.
  async removeProject(projectId: string, options: { confirm?: boolean } = {}): Promise<{ removed: string }> {
    if (options.confirm !== true) throw new Error(`Eliminar el proyecto Remotion ${projectId} requiere confirmación explícita (confirm: true)`);
    const manifest = await this.readManifest(projectId).catch(() => null);
    if (!manifest) throw new Error(`Proyecto Remotion no encontrado: ${projectId}`);
    await this.studioStop(projectId).catch(() => undefined);
    const dir = await this.projectDir(projectId);
    const dirReal = await realpath(dir);
    const ctx = createNativeExecContext(this.workspace, true);
    const jobs = await ctx.list({ limit: 200 }).catch(() => []);
    for (const job of jobs) {
      if ((job.status === "running" || job.status === "queued") && isWithin(dirReal, job.cwd)) {
        await ctx.cancel(job.id).catch(() => undefined);
      }
    }
    await new Promise(resolvePromise => setTimeout(resolvePromise, 400));
    await rm(dirReal, { recursive: true, force: true });
    try { await stat(dirReal); throw new Error(`La eliminación no se completó: ${dirReal}`); } catch (error) {
      if (error instanceof Error && error.message.startsWith("La eliminación")) throw error;
    }
    return { removed: projectId };
  }

  async studioStatus(projectId: string): Promise<{ running: boolean; jobId?: string; port?: number; url?: string }> {
    const manifest = await this.readManifest(projectId);
    if (!manifest.studio) return { running: false };
    const ctx = createNativeExecContext(this.workspace, true);
    const jobs = await ctx.list({ limit: 200 }).catch(() => []);
    const job = jobs.find(entry => entry.id === manifest.studio!.jobId);
    const running = job?.status === "running" || job?.status === "queued";
    if (!running) {
      delete manifest.studio;
      await this.writeManifest(manifest);
      return { running: false };
    }
    return { running: true, jobId: manifest.studio.jobId, port: manifest.studio.port, url: `http://localhost:${manifest.studio.port}` };
  }

  async studioStop(projectId: string): Promise<void> {
    const manifest = await this.readManifest(projectId);
    if (!manifest.studio) return;
    const ctx = createNativeExecContext(this.workspace, true);
    await ctx.cancel(manifest.studio.jobId).catch(() => undefined);
    delete manifest.studio;
    await this.writeManifest(manifest);
  }

  async assembleSequence(request: {
    clips: { path: string; trimStartSeconds?: number; trimEndSeconds?: number }[];
    outputPath: string; width?: number; height?: number; fps?: number;
    transition?: "cut" | "xfade"; transitionDurationSeconds?: number; mode?: NativeExecMode;
  }): Promise<NativeExecJobView> {
    if (!request.clips.length) throw new Error("La secuencia necesita al menos un clip");
    const ffmpeg = await this.findTool("ffmpeg");
    if (!ffmpeg) throw new Error("FFmpeg no encontrado en el host (nativeEnvironment)");
    const outputAbsolute = resolve(this.workspace, request.outputPath);
    if (!isWithin(this.workspace, outputAbsolute)) throw new Error(`outputPath fuera del workspace: ${request.outputPath}`);
    const workspaceReal = await realpath(this.workspace);
    const args: string[] = ["-y", "-hide_banner", "-loglevel", "error"];
    const filters: string[] = [];
    const normalized: string[] = [];
    let offset = 0;
    const transition = request.transition ?? "cut";
    const xfadeDuration = Math.max(0.05, request.transitionDurationSeconds ?? 0.5);
    request.clips.forEach((clip, index) => {
      const absolute = resolve(this.workspace, clip.path);
      if (!isWithin(workspaceReal, absolute)) throw new Error(`Clip fuera del workspace: ${clip.path}`);
      args.push("-i", absolute);
      const parts: string[] = [];
      if (clip.trimStartSeconds || clip.trimEndSeconds !== undefined) {
        parts.push(`trim=start=${clip.trimStartSeconds ?? 0}${clip.trimEndSeconds !== undefined ? `:end=${clip.trimEndSeconds}` : ""}`, "setpts=PTS-STARTPTS");
      }
      if (request.width || request.height) parts.push(`scale=${request.width ?? -2}:${request.height ?? -2}`);
      if (request.fps) parts.push(`fps=${request.fps}`);
      filters.push(`[${index}:v]${parts.length ? parts.join(",") + "," : ""}`.replace(/,$/, "") + `[v${index}]`);
      normalized.push(`v${index}`);
      const duration = (clip.trimEndSeconds ?? 0) - (clip.trimStartSeconds ?? 0);
      offset += Number.isFinite(duration) && duration > 0 ? duration : 0;
    });
    let outputLabel: string;
    if (normalized.length === 1) outputLabel = normalized[0];
    else if (transition === "xfade") {
      let current = normalized[0];
      let currentOffset = 0;
      // ACT: offsets xfade acumulados aproximados desde trims declarados; sin
      // duración declarada se usa 0 y el filtro falla de forma accionable.
      const durations = request.clips.map(clip => Math.max(0, (clip.trimEndSeconds ?? 0) - (clip.trimStartSeconds ?? 0)));
      for (let index = 1; index < normalized.length; index++) {
        const at = Math.max(0, currentOffset + durations[index - 1] - xfadeDuration * index);
        const out = index === normalized.length - 1 ? "vout" : `vx${index}`;
        filters.push(`[${current}][${normalized[index]}]xfade=transition=fade:duration=${xfadeDuration}:offset=${at.toFixed(3)}[${out}]`);
        current = out;
        currentOffset = at;
      }
      outputLabel = current;
    } else {
      filters.push(`${normalized.map(label => `[${label}]`).join("")}concat=n=${normalized.length}:v=1:a=0[vout]`);
      outputLabel = "vout";
    }
    await mkdir(dirname(outputAbsolute), { recursive: true });
    const scriptRelative = join(".toonflow", `sequence-${randomUUID().slice(0, 8)}.txt`);
    await writeProjectFile(resolve(this.workspace, scriptRelative), filters.join(";\n") + "\n");
    args.push("-filter_complex_script", resolve(this.workspace, scriptRelative), "-map", `[${outputLabel}]`, "-an", "-c:v", "libx264", "-pix_fmt", "yuv420p", outputAbsolute);
    const ctx = createNativeExecContext(this.workspace, true);
    return ctx.start({
      mode: request.mode,
      command: ffmpeg,
      args,
      outputs: [request.outputPath],
    });
  }

  context(): RemotionContext {
    return {
      discover: async () => {
        const ctx = createNativeExecContext(this.workspace, true);
        const discovered = await ctx.discover();
        const node = discovered.tools.find(tool => tool.name === "node");
        return {
          nodePath: node?.path,
          nodeVersion: node?.version,
          remotionVersion: REMOTION_VERSION,
          isolation: discovered.isolation,
          tools: discovered.tools,
        };
      },
      createProject: request => this.createProject(request),
      listProjects: () => this.listProjects(),
      getProject: async projectId => {
        const manifest = await this.readManifest(projectId);
        const revision = await this.revision(projectId);
        const studio = await this.studioStatus(projectId).catch(() => ({ running: false }));
        return { ...manifest, revision, studioRunning: studio.running };
      },
      syncRoot: projectId => this.syncRoot(projectId),
      removeProject: (projectId, options) => this.removeProject(projectId, options),
      render: (projectId, clipId, options = {}) => this.render(projectId, clipId, options),
      jobStatus: async (jobId, projectId) => {
        if (projectId) return this.jobStatus(jobId, projectId);
        for (const project of await this.listProjects()) {
          const manifest = await this.readManifest(project.id).catch(() => null);
          if (manifest?.renders.some(record => record.jobId === jobId)) return this.jobStatus(jobId, project.id);
        }
        return this.jobStatus(jobId);
      },
      cancel: async (jobId, projectId) => {
        if (projectId) return this.cancel(jobId, projectId);
        for (const project of await this.listProjects()) {
          const manifest = await this.readManifest(project.id).catch(() => null);
          if (manifest?.renders.some(record => record.jobId === jobId)) return this.cancel(jobId, project.id);
        }
        return this.cancel(jobId);
      },
      studioStart: (projectId, options) => this.studioStart(projectId, options),
      studioStop: projectId => this.studioStop(projectId),
      studioStatus: projectId => this.studioStatus(projectId),
      assembleSequence: request => this.assembleSequence(request),
    };
  }
}

export function createRemotionContext(workspace: string): RemotionContext {
  return new RemotionManager(workspace).context();
}

export { RemotionManager };
export type { NativeExecJobView, NativeExecMode };
