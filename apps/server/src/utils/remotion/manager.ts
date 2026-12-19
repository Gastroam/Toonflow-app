import { constants } from "node:fs";
import { createHash, randomUUID } from "node:crypto";
import { dirname, join, relative, resolve, sep } from "node:path";
import { z } from "zod";
import { access, mkdir, readdir, readFile, realpath, rm, stat, writeAtomic, writeFile } from "@toonflow/file";
import { createNativeExecContext, getNativeExecutionManager, readNativeExecutionPolicy } from "@/utils/nativeExecution/manager";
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
    identity: z.string().min(1).max(128).optional(),
    outputPath: z.string().min(1).max(4096),
    kind: z.enum(["media", "still"]),
    frameRange: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]).optional(),
    frame: z.number().int().nonnegative().optional(),
    status: z.string().min(1).max(64),
    startedAt: z.string().max(64).optional(),
  })).max(512),
  studio: z.strictObject({ jobId: z.string().min(1).max(128), port: z.number().int().positive(), startedAt: z.string().min(1) }).optional(),
  managedScripts: z.record(z.string(), z.string()).optional(),
});

const renderScriptSource = `// Generado por ToonFlow (REM-1). No editar a mano: se regenera con cada proyecto.
import { bundle } from "@remotion/bundler";
import { ensureBrowser, getCompositions, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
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
// ACT (ELV-1 §H): un output ya adoptado nunca se sobrescribe en silencio;
// sin --force el render se declara reutilizado y no se toca el fichero.
if (existsSync(output) && opt("--force", "false") !== "true") {
  console.log("OUTPUT-EXISTS " + output);
  process.exit(0);
}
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
// ACT (NEX-REM-1a §C): un render normal NUNCA descarga el navegador. Solo un
// job de aprovisionamiento explícito (TOONFLOW_PROVISION_BROWSER=1, con red
// autorizada por política) puede llamar a ensureBrowser() sin ruta previa.
function findLocalBrowser() {
  const root = join(projectDir, "node_modules", ".remotion", "chrome-headless-shell");
  if (!existsSync(root)) return undefined;
  const stack = [root];
  while (stack.length) {
    const dir = stack.pop();
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const full = join(dir, entry.name);
      if (entry.isFile() && entry.name === "chrome-headless-shell") return full;
      if (entry.isDirectory()) stack.push(full);
    }
  }
  return undefined;
}
const localBrowser = findLocalBrowser();
if (!localBrowser && process.env.TOONFLOW_PROVISION_BROWSER !== "1") {
  throw new Error("Chromium de Remotion no aprovisionado en este proyecto: ejecuta el aprovisionamiento explícito con red autorizada antes de renderizar (el render no descarga navegadores)");
}
await ensureBrowser(localBrowser ? { browserExecutable: localBrowser } : undefined);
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

// ACT (NEX-REM-1a §C): único punto que descarga el navegador, y solo cuando un
// job de aprovisionamiento explícito lo pide con red autorizada por política.
const provisionBrowserScriptSource = `// Generado por ToonFlow (REM-1). Aprovisionamiento explícito de Chromium.
import { ensureBrowser } from "@remotion/renderer";
const status = await ensureBrowser();
console.log("BROWSER " + JSON.stringify(status));
if (status.type === "no-browser" || status.type === "version-mismatch") process.exit(2);
`;

// ACT (NEX-REM-1b §A): scripts que ToonFlow regenera en proyectos existentes.
// Hashes de versiones gestionadas anteriores conocidas (render.mjs v1, el de
// ensureBrowser() incondicional) para reconocer proyectos ya creados sin
// sobrescribir modificaciones del usuario.
const previousRenderScriptHashes = new Set([
  "69107d65801860fcd70aa25040bd3bbee79be62374553c85f5e6e2ce01669213",
]);

function sha256Text(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

const managedScriptDefinitions = [
  { relative: "scripts/render.mjs", source: renderScriptSource, previousHashes: previousRenderScriptHashes },
  { relative: "scripts/provision-browser.mjs", source: provisionBrowserScriptSource, previousHashes: new Set<string>() },
];

function managedScriptHashes(): Record<string, string> {
  return Object.fromEntries(managedScriptDefinitions.map(definition => [definition.relative, sha256Text(definition.source)]));
}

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

  private manifestLocks = new Map<string, Promise<unknown>>();

  // ACT (ELV-1 §A3): mutaciones de manifiesto serializadas por proyecto —
  // renders concurrentes no pierden historial ni se pisan entre sí.
  private withManifestLock<T>(projectId: string, operation: () => Promise<T>): Promise<T> {
    const previous = this.manifestLocks.get(projectId) ?? Promise.resolve();
    const next = previous.then(operation, operation);
    this.manifestLocks.set(projectId, next.catch(() => undefined));
    return next;
  }

  private async mutateManifest<T>(projectId: string, mutator: (manifest: RemotionProjectManifest) => T | Promise<T>): Promise<T> {
    return this.withManifestLock(projectId, async () => {
      const manifest = await this.readManifest(projectId);
      const result = await mutator(manifest);
      await this.writeManifest(manifest);
      return result;
    });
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
    // ACT (ELV-1 §A2): el lockfile forma parte de la identidad de revisión.
    for (const file of ["remotion.config.ts", "package.json", "package-lock.json", "scripts/render.mjs"]) {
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
      managedScripts: managedScriptHashes(),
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
    await writeProjectFile(join(dir, "scripts", "provision-browser.mjs"), provisionBrowserScriptSource);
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

  private async findLocalChromium(dir: string): Promise<string | undefined> {
    const root = join(dir, "node_modules", ".remotion", "chrome-headless-shell");
    const stack = [root];
    while (stack.length) {
      const current = stack.pop()!;
      let names: string[];
      try { names = await readdir(current); } catch { continue; }
      for (const name of names) {
        const full = join(current, name);
        try {
          const info = await stat(full);
          if (info.isFile() && name === "chrome-headless-shell") {
            await access(full, constants.X_OK);
            return full;
          }
          if (info.isDirectory()) stack.push(full);
        } catch { /* entrada no inspeccionable */ }
      }
    }
    return undefined;
  }

  private chromiumProbeCache = new Map<string, boolean>();

  // ACT (NEX-REM-1b §B): el binario del proyecto NUNCA se inspecciona/ejecuta
  // en el host sin restricciones. La capacidad de lanzamiento se verifica con
  // un job del Native Execution Manager: Node (ya autorizado) lanza
  // `chromium --version` como hijo dentro del sandbox — el mismo camino que
  // usará el render. Fallo de proceso, salida vacía o error ⇒ false.
  private async chromiumLaunchable(projectId: string, dir: string, chromium: string): Promise<boolean> {
    let stamp = "";
    try { const info = await stat(chromium); stamp = `${info.size}:${Math.round(info.mtimeMs)}`; } catch { return false; }
    const cacheKey = `${projectId}\0${chromium}\0${stamp}`;
    const cached = this.chromiumProbeCache.get(cacheKey);
    if (cached !== undefined) return cached;
    let ok = false;
    try {
      const nodePath = await this.findTool("node");
      if (nodePath) {
        const probeScript = `import { execFileSync } from "node:child_process"; const out = execFileSync(${JSON.stringify(chromium)}, ["--version"], { encoding: "utf8", timeout: 10000 }); if (!out.trim()) process.exit(3); console.log(out.trim());`;
        const ctx = createNativeExecContext(this.workspace, true);
        const result = await ctx.run({
          cwd: join("remotion", projectId),
          command: nodePath,
          args: ["--input-type=module", "-e", probeScript],
          timeoutMs: 20_000,
        });
        ok = result.job.status === "succeeded" && result.stdoutTail.trim().length > 0;
      }
    } catch { ok = false; }
    if (this.chromiumProbeCache.size >= 64) this.chromiumProbeCache.clear();
    this.chromiumProbeCache.set(cacheKey, ok);
    return ok;
  }

  private async managedScriptStatus(projectId: string, manifest?: RemotionProjectManifest) {
    const dir = await this.projectDir(projectId);
    const current = await manifest ? manifest : await this.readManifest(projectId).catch(() => undefined);
    const files = [];
    for (const definition of managedScriptDefinitions) {
      const absolute = join(dir, definition.relative);
      let content: string | undefined;
      try { content = await readFile(absolute, "utf8"); } catch { content = undefined; }
      if (content === undefined) { files.push({ file: definition.relative, status: "missing" as const }); continue; }
      const hash = sha256Text(content);
      const currentHash = sha256Text(definition.source);
      const status = hash === currentHash ? "current" as const
        : hash === current?.managedScripts?.[definition.relative] || definition.previousHashes.has(hash) ? "outdated" as const
        : "modified" as const;
      files.push({ file: definition.relative, status });
    }
    return files;
  }

  async updateManagedScripts(projectId: string) {
    const manifest = await this.readManifest(projectId);
    const dir = await this.projectDir(projectId);
    const statuses = await this.managedScriptStatus(projectId, manifest);
    const updated: string[] = [];
    const backedUp: string[] = [];
    const skippedModified: string[] = [];
    const alreadyCurrent: string[] = [];
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    for (const entry of statuses) {
      const definition = managedScriptDefinitions.find(item => item.relative === entry.file)!;
      if (entry.status === "current") { alreadyCurrent.push(entry.file); continue; }
      if (entry.status === "modified") { skippedModified.push(entry.file); continue; }
      const absolute = join(dir, definition.relative);
      if (entry.status === "outdated") {
        const backupRelative = `${definition.relative}.toonflow-backup-${stamp}`;
        await writeAtomic(join(dir, backupRelative), await readFile(absolute, "utf8"), { exclusive: true });
        backedUp.push(backupRelative);
      }
      await writeAtomic(absolute, definition.source);
      updated.push(entry.file);
    }
    if (updated.length) {
      await this.mutateManifest(projectId, draft => {
        draft.managedScripts = { ...(draft.managedScripts ?? {}), ...Object.fromEntries(updated.map(file => [file, sha256Text(managedScriptDefinitions.find(item => item.relative === file)!.source)])) };
      });
    }
    return { projectId, updated, backedUp, skippedModified, alreadyCurrent };
  }

  async rollbackManagedScripts(projectId: string) {
    const dir = await this.projectDir(projectId);
    const scriptsDir = join(dir, "scripts");
    const restored: string[] = [];
    for (const definition of managedScriptDefinitions) {
      const base = definition.relative.split("/").pop()!;
      let names: string[] = [];
      try { names = await readdir(scriptsDir); } catch { names = []; }
      const backups = names.filter(name => name.startsWith(`${base}.toonflow-backup-`)).sort();
      const latest = backups[backups.length - 1];
      if (!latest) continue;
      const content = await readFile(join(scriptsDir, latest), "utf8");
      await writeAtomic(join(dir, definition.relative), content);
      restored.push(definition.relative);
    }
    if (restored.length) {
      await this.mutateManifest(projectId, draft => {
        draft.managedScripts = { ...(draft.managedScripts ?? {}) };
        for (const file of restored) delete draft.managedScripts![file];
      });
    }
    return { projectId, restored };
  }

  private async projectReadiness(projectId: string, workstationRenderReady: boolean) {
    const dir = await this.projectDir(projectId);
    // ACT: instalado usable = paquetes clave presentes, no solo el .bin.
    let dependenciesInstalled = false;
    try {
      await access(join(dir, "node_modules", ".bin", "remotion"), constants.X_OK);
      for (const pkg of ["remotion", "@remotion/renderer", "@remotion/bundler"]) {
        await stat(join(dir, "node_modules", ...pkg.split("/"), "package.json"));
      }
      dependenciesInstalled = true;
    } catch { /* sin instalar o incompleto */ }
    const blockers: string[] = [];
    let chromiumReady = false;
    if (!dependenciesInstalled) {
      blockers.push(`Dependencias no instaladas en el proyecto ${projectId}: instálalas con nativeRun y red autorizada por el propietario`);
    } else {
      const chromium = await this.findLocalChromium(dir);
      if (!chromium) blockers.push(`Chromium no aprovisionado en el proyecto ${projectId}: ejecuta el aprovisionamiento explícito con red autorizada`);
      else if (await this.chromiumLaunchable(projectId, dir, chromium)) chromiumReady = true;
      else blockers.push(`Chromium presente (${chromium}) pero no ejecutable dentro del Native Workspace: revisa autorización de Node, aislamiento y librerías del sandbox`);
    }
    const managedScripts = await this.managedScriptStatus(projectId);
    const managedBlockers = managedScripts
      .filter(entry => entry.status === "outdated" || entry.status === "modified")
      .map(entry => entry.status === "outdated"
        ? `Script gestionado desactualizado (${entry.file}): actualízalo con updateManagedScripts antes de renderizar`
        : `Script gestionado modificado por el usuario (${entry.file}): no se sobrescribe; revísalo o elimínalo para regenerarlo`);
    blockers.push(...managedBlockers);
    const managedReady = managedBlockers.length === 0;
    return {
      id: projectId, dependenciesInstalled, chromiumReady, managedReady, managedScripts,
      readyToRender: workstationRenderReady && dependenciesInstalled && chromiumReady && managedReady, blockers,
    };
  }

  async provisionBrowser(projectId: string) {
    const dir = await this.projectDir(projectId);
    try { await stat(join(dir, "scripts", "provision-browser.mjs")); }
    catch { await writeProjectFile(join(dir, "scripts", "provision-browser.mjs"), provisionBrowserScriptSource); }
    const nodePath = await this.findTool("node");
    if (!nodePath) throw new Error("Node.js no encontrado en el host (nativeEnvironment); instálalo o autoriza su ruta");
    const previous = await this.projectReadiness(projectId, false);
    if (!previous.dependenciesInstalled) throw new Error(`Dependencias no instaladas en el proyecto ${projectId}: instálalas antes de aprovisionar el navegador`);
    const ctx = createNativeExecContext(this.workspace, true);
    return ctx.start({
      cwd: join("remotion", projectId),
      command: nodePath,
      args: [join(dir, "scripts", "provision-browser.mjs")],
      env: { TOONFLOW_PROVISION_BROWSER: "1" },
      allowNetwork: true,
    });
  }

  private async findTool(name: string): Promise<string | undefined> {
    const ctx = createNativeExecContext(this.workspace, true);
    const discovered = await ctx.discover();
    return discovered.tools.find(tool => tool.name === name)?.path;
  }

  /** ACT (ELV-1 §A2): identidad inmutable del render — revisión + composition + props efectivos + activos de entrada + parámetros. */
  private async renderIdentity(projectId: string, clipId: string, revision: string, kind: string, effectiveProps: Record<string, unknown>, options: { frame?: number; frameRange?: [number, number]; scale?: number; quality?: number; assetRefs?: string[]; timingPath?: string }): Promise<string> {
    const hash = createHash("sha256");
    hash.update(JSON.stringify({ projectId, clipId, revision, kind, props: effectiveProps, frame: options.frame ?? null, frameRange: options.frameRange ?? null, scale: options.scale ?? 1, quality: options.quality ?? null }));
    for (const ref of options.assetRefs ?? []) {
      const absolute = resolve(this.workspace, ref);
      if (!isWithin(this.workspace, absolute)) throw new Error(`assetRef fuera del workspace: ${ref}`);
      const info = await stat(absolute).catch(() => null);
      if (!info?.isFile()) throw new Error(`assetRef no existe o no es fichero: ${ref}`);
      hash.update(ref);
      hash.update(`${info.size}:${Math.round(info.mtimeMs)}`);
    }
    if (options.timingPath) {
      const absolute = resolve(this.workspace, options.timingPath);
      if (!isWithin(this.workspace, absolute)) throw new Error(`timingPath fuera del workspace: ${options.timingPath}`);
      const content = await readFile(absolute).catch(() => null);
      if (!content) throw new Error(`timingPath no existe: ${options.timingPath}`);
      hash.update(content);
    }
    return hash.digest("hex");
  }

  async render(projectId: string, clipId: string, options: {
    kind?: "media" | "still"; frame?: number; frameRange?: [number, number];
    inputProps?: Record<string, unknown>; outputPath?: string; mode?: NativeExecMode;
    concurrency?: number; scale?: number; quality?: number; assetRefs?: string[]; timingPath?: string; overwrite?: boolean }): Promise<NativeExecJobView> {
    const manifest = await this.readManifest(projectId);
    const clip = manifest.clips.find(entry => entry.id === clipId);
    if (!clip) throw new Error(`Composición no encontrada en ${projectId}: ${clipId}`);
    // ACT (corrección operativa): preflight de readiness ANTES de sincronizar el
    // Root o tocar el manifiesto. Un render denegado no crea job, no muta
    // production.json y devuelve UN error accionable recuperable.
    const readiness = await this.context().discover({ mode: options.mode });
    if (!readiness.nodePath) throw new Error("Node.js no encontrado en el host (nativeEnvironment); instálalo o autoriza su ruta");
    const effectiveMode = options.mode ?? readNativeExecutionPolicy().defaultMode;
    if (effectiveMode !== "trustedHost" && readiness.blockers.length) {
      throw new Error(`Render no iniciado: ${readiness.blockers.join(" · ")}`);
    }
    const projectState = readiness.projectReadiness?.find(project => project.id === projectId);
    if (projectState && projectState.managedReady === false) {
      const managedBlocker = projectState.blockers.find(blocker => blocker.includes("Script gestionado"));
      if (managedBlocker) throw new Error(`Render no iniciado: ${managedBlocker}`);
    }
    if (projectState && !projectState.dependenciesInstalled) {
      throw new Error(`Dependencias de Remotion no instaladas en el proyecto ${projectId}: instálalas con nativeRun (autorización de red del propietario) antes de renderizar`);
    }
    if (projectState && !projectState.chromiumReady) {
      throw new Error(`Chromium no aprovisionado o no utilizable en el proyecto ${projectId}: ejecuta el aprovisionamiento explícito con red autorizada antes de renderizar`);
    }
    const dir = await this.projectDir(projectId);
    await this.syncRoot(projectId);
    const revision = await this.revision(projectId);
    const kind = options.kind ?? "media";
    const extension = kind === "still" ? "png" : "mp4";
    const effectiveProps: Record<string, unknown> = { ...(clip.defaultProps ?? {}), ...(options.inputProps ?? {}) };
    if (options.assetRefs?.length) effectiveProps.assetRefs = options.assetRefs;
    if (options.timingPath) {
      const timingAbsolute = resolve(this.workspace, options.timingPath);
      const timingContent = await readFile(timingAbsolute).catch(() => null);
      if (!timingContent) throw new Error(`timingPath no existe: ${options.timingPath}`);
      // ACT (ELV-1 §J): el documento de timing viaja como prop si cabe; si no, como referencia.
      if (timingContent.byteLength <= 65_536) effectiveProps.timing = JSON.parse(timingContent.toString("utf8"));
      else effectiveProps.timingRef = options.timingPath;
    }
    const identity = await this.renderIdentity(projectId, clipId, revision, kind, effectiveProps, options);
    const outputPath = options.outputPath ?? join("remotion", projectId, "renders", `${clipId}-${identity.slice(0, 12)}${kind === "still" ? `-f${options.frame ?? 0}` : ""}.${extension}`);
    if (!isWithin(this.workspace, resolve(this.workspace, outputPath))) throw new Error(`outputPath fuera del workspace: ${outputPath}`);
    const nodePath = readiness.nodePath;
    const scriptArgs = [
      join(dir, "scripts", "render.mjs"),
      "--project", dir,
      "--clip", clipId,
      "--output", resolve(this.workspace, outputPath),
      "--kind", kind,
      "--revision", revision,
      "--props", JSON.stringify(effectiveProps),
    ];
    if (options.frame !== undefined) scriptArgs.push("--frame", String(options.frame));
    if (options.frameRange) scriptArgs.push("--frame-range", `${options.frameRange[0]}-${options.frameRange[1]}`);
    if (options.concurrency) scriptArgs.push("--concurrency", String(options.concurrency));
    if (options.scale) scriptArgs.push("--scale", String(options.scale));
    if (options.quality) scriptArgs.push("--quality", String(options.quality));
    if (options.overwrite) scriptArgs.push("--force", "true");
    const ctx = createNativeExecContext(this.workspace, true);
    const job = await ctx.start({
      mode: options.mode,
      cwd: join("remotion", projectId),
      command: nodePath,
      args: scriptArgs,
      env: { REMOTION_REVISION: revision },
      outputs: [outputPath],
    });
    await this.mutateManifest(projectId, manifest => {
      manifest.renders.push({
        jobId: job.id, clipId, revision, identity, outputPath, kind,
        frameRange: options.frameRange, frame: options.frame,
        status: job.status, startedAt: job.startedAt ?? new Date().toISOString(),
      });
      if (manifest.renders.length > 512) manifest.renders = manifest.renders.slice(-512);
    });
    return job;
  }

  async jobStatus(jobId: string, projectId?: string) {
    const ctx = createNativeExecContext(this.workspace, true);
    const status = await ctx.status(jobId);
    if (projectId) {
      await this.mutateManifest(projectId, manifest => {
        for (const record of manifest.renders) {
          if (record.jobId === jobId) record.status = status.job.status;
        }
        if (manifest.studio?.jobId === jobId && status.job.status !== "running" && status.job.status !== "queued") delete manifest.studio;
      }).catch(() => undefined);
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
    await this.mutateManifest(projectId, current => { current.studio = { jobId: job.id, port, startedAt: new Date().toISOString() }; });
    return { jobId: job.id, port, url: `http://localhost:${port}` };
  }

  // ACT (Carta §8): eliminación con confirmación explícita. Detiene Studio y
  // cancela trabajos del proyecto antes de borrar; la ruta real debe seguir
  // contenida en remotion/ y nunca toca nada fuera del directorio del proyecto.
  async removeProject(projectId: string, options: { confirm?: boolean; force?: boolean } = {}): Promise<{ removed: string }> {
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
    // ACT (ELV-1 §H): referencias externas (canvases, cue sheets, secuencias)
    // al proyecto se reportan antes de cualquier borrado destructivo.
    if (!options.force) {
      const needle = `remotion/${projectId}/`;
      const references: string[] = [];
      const scan = async (current: string, depth: number): Promise<void> => {
        if (depth > 6) return;
        const entries = await readdir(current).catch(() => [] as string[]);
        for (const entry of entries) {
          if (entry === "node_modules" || entry === ".toonflow" || entry === ".git") continue;
          const full = join(current, entry);
          if (full === dirReal || isWithin(dirReal, full)) continue;
          const info = await stat(full).catch(() => null);
          if (!info) continue;
          if (info.isDirectory()) await scan(full, depth + 1);
          else if (info.isFile() && info.size <= 2 * 1024 * 1024 && /\.(json|md|ts|tsx)$/.test(entry)) {
            const content = await readFile(full, "utf8").catch(() => "");
            if (content.includes(needle)) references.push(relative(this.workspace, full));
          }
        }
      };
      await scan(resolve(this.workspace), 0);
      if (references.length) {
        throw new Error(`El proyecto ${projectId} aún está referenciado por: ${references.join(", ")}. Actualiza esas referencias o usa force:true para eliminarlo igualmente`);
      }
    }
    await this.withManifestLock(projectId, async () => {
      await rm(dirReal, { recursive: true, force: true });
      try { await stat(dirReal); throw new Error(`La eliminación no se completó: ${dirReal}`); } catch (error) {
        if (error instanceof Error && error.message.startsWith("La eliminación")) throw error;
      }
    });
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
      await this.mutateManifest(projectId, current => { delete current.studio; }).catch(() => undefined);
      return { running: false };
    }
    return { running: true, jobId: manifest.studio.jobId, port: manifest.studio.port, url: `http://localhost:${manifest.studio.port}` };
  }

  async studioStop(projectId: string): Promise<void> {
    const manifest = await this.readManifest(projectId);
    if (!manifest.studio) return;
    const jobId = manifest.studio.jobId;
    const ctx = createNativeExecContext(this.workspace, true);
    await ctx.cancel(jobId).catch(() => undefined);
    await this.mutateManifest(projectId, current => { if (current.studio?.jobId === jobId) delete current.studio; }).catch(() => undefined);
  }

  /** Sonda real de duración y streams (ffprobe estructurado) para timing verificado. */
  private async probeClip(ffprobePath: string, absolute: string): Promise<{ duration: number; hasAudio: boolean }> {
    const { spawn } = await import("node:child_process");
    const output = await new Promise<string>((resolvePromise, rejectPromise) => {
      const child = spawn(ffprobePath, ["-v", "error", "-show_entries", "stream=codec_type:format=duration", "-of", "json", absolute], { windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
      let out = "";
      let err = "";
      child.stdout?.on("data", chunk => { out += String(chunk); });
      child.stderr?.on("data", chunk => { err += String(chunk); });
      child.on("error", rejectPromise);
      child.on("close", code => code === 0 ? resolvePromise(out) : rejectPromise(new Error(`ffprobe falló (${code}): ${err.slice(0, 300)}`)));
    });
    const parsed = JSON.parse(output) as { format?: { duration?: string }; streams?: { codec_type?: string }[] };
    const duration = Number(parsed.format?.duration);
    if (!Number.isFinite(duration) || duration <= 0) throw new Error(`Duración no válida detectada en ${absolute}`);
    return { duration, hasAudio: (parsed.streams ?? []).some(stream => stream.codec_type === "audio") };
  }

  async assembleSequence(request: {
    clips: {
      path: string; trimStartSeconds?: number; trimEndSeconds?: number;
      transitionOut?: "cut" | "fade" | "fadeblack" | "fadewhite" | "wipeleft" | "wiperight" | "smoothleft" | "smoothright" | "circleopen";
      transitionDurationSeconds?: number;
      audioOffsetSeconds?: number;
    }[];
    outputPath: string; width?: number; height?: number; fps?: number;
    transition?: "cut" | "xfade"; transitionDurationSeconds?: number; mode?: NativeExecMode;
    audioPolicy?: "retain" | "mute" | "separate";
  }): Promise<NativeExecJobView> {
    if (!request.clips.length) throw new Error("La secuencia necesita al menos un clip");
    const ffmpeg = await this.findTool("ffmpeg");
    const ffprobe = await this.findTool("ffprobe");
    if (!ffmpeg || !ffprobe) throw new Error("FFmpeg/FFprobe no encontrados en el host (nativeEnvironment)");
    const outputAbsolute = resolve(this.workspace, request.outputPath);
    if (!isWithin(this.workspace, outputAbsolute)) throw new Error(`outputPath fuera del workspace: ${request.outputPath}`);
    const workspaceReal = await realpath(this.workspace);
    // ACT (ELV-1 §A5): duraciones REALES probadas; trims validados contra ellas.
    type ClipTransition = "cut" | "fade" | "fadeblack" | "fadewhite" | "wipeleft" | "wiperight" | "smoothleft" | "smoothright" | "circleopen";
    interface ProbedClip {
      path: string; absolute: string; duration: number; hasAudio: boolean; trimStart: number; trimEnd: number;
      effective: number; globalStart: number; transitionOut?: ClipTransition; transitionDurationSeconds?: number;
      audioOffsetSeconds: number;
    }
    const probed: ProbedClip[] = [];
    for (const clip of request.clips) {
      const absolute = resolve(this.workspace, clip.path);
      const real = await realpath(absolute).catch(() => { throw new Error(`Clip no existe: ${clip.path}`); });
      if (!isWithin(workspaceReal, real)) throw new Error(`Clip fuera del workspace: ${clip.path}`);
      const info = await this.probeClip(ffprobe, absolute);
      const trimStart = clip.trimStartSeconds ?? 0;
      const trimEnd = clip.trimEndSeconds ?? info.duration;
      if (!(trimStart >= 0) || !(trimEnd > trimStart) || trimEnd > info.duration + 0.05) {
        throw new Error(`Trim inválido en ${clip.path}: [${trimStart}, ${trimEnd}] fuera de la duración real ${info.duration.toFixed(3)}s`);
      }
      probed.push({
        path: clip.path, absolute, duration: info.duration, hasAudio: info.hasAudio, trimStart,
        trimEnd: Math.min(trimEnd, info.duration), effective: Math.min(trimEnd, info.duration) - trimStart,
        globalStart: 0, transitionOut: clip.transitionOut, transitionDurationSeconds: clip.transitionDurationSeconds,
        audioOffsetSeconds: clip.audioOffsetSeconds ?? 0,
      });
    }
    const transition = request.transition ?? "cut";
    const defaultXfadeDuration = Math.max(0.05, request.transitionDurationSeconds ?? 0.5);
    const transitions: { atSeconds: number; durationSeconds: number; type: string }[] = [];
    const boundaries: { type: ClipTransition; duration: number }[] = [];
    let cursor = 0;
    probed.forEach((clip, index) => {
      if (index > 0) {
        const prev = probed[index - 1];
        const kind: ClipTransition = prev.transitionOut ?? (transition === "xfade" ? "fade" : "cut");
        const rawDur = prev.transitionDurationSeconds ?? defaultXfadeDuration;
        const maxSafe = Math.max(0.05, Math.min(prev.effective, clip.effective) - 0.05);
        const dur = kind === "cut" ? 0 : Math.min(Math.max(0.05, rawDur), maxSafe);
        boundaries.push({ type: kind, duration: dur });
        if (dur > 0) cursor -= dur;
        transitions.push({ atSeconds: cursor, durationSeconds: dur, type: kind === "fade" && !prev.transitionOut ? "xfade" : kind });
      }
      clip.globalStart = cursor;
      cursor += clip.effective;
    });
    const totalDuration = cursor;
    const hasAnyXfade = boundaries.some(b => b.type !== "cut");
    const hasAudioOffset = probed.some(c => Math.abs(c.audioOffsetSeconds) > 0.001);
    const audioPolicy = request.audioPolicy ?? "retain";
    const wantsAudio = audioPolicy !== "mute" && probed.length > 0;
    const args: string[] = ["-y", "-hide_banner", "-loglevel", "error"];
    const filters: string[] = [];
    const videoLabels: string[] = [];
    const audioLabels: string[] = [];
    const silentFor: number[] = [];
    probed.forEach((clip, index) => {
      args.push("-i", clip.absolute);
      const parts: string[] = [];
      if (clip.trimStart > 0 || clip.trimEnd < clip.duration) parts.push(`trim=start=${clip.trimStart}${clip.trimEnd < clip.duration ? `:end=${clip.trimEnd}` : ""}`, "setpts=PTS-STARTPTS");
      if (request.width || request.height) parts.push(`scale=${request.width ?? -2}:${request.height ?? -2}`);
      if (request.fps) parts.push(`fps=${request.fps}`);
      if (hasAnyXfade) parts.push("settb=AVTB", "format=yuv420p");
      filters.push(parts.length ? `[${index}:v]${parts.join(",")}[v${index}]` : `[${index}:v]null[v${index}]`);
      videoLabels.push(`v${index}`);
      if (wantsAudio) {
        if (clip.hasAudio) {
          const apart: string[] = [];
          if (clip.trimStart > 0 || clip.trimEnd < clip.duration) apart.push(`atrim=start=${clip.trimStart}${clip.trimEnd < clip.duration ? `:end=${clip.trimEnd}` : ""}`, "asetpts=PTS-STARTPTS");
          apart.push("aresample=48000", "aformat=sample_fmts=fltp:channel_layouts=stereo");
          filters.push(`[${index}:a]${apart.join(",")}[a${index}]`);
        } else {
          // Clip sin audio: su silencio se añade tras todos los clips (índices correctos).
          silentFor.push(index);
          filters.push(`[silence:${index}]atrim=end=${clip.effective.toFixed(3)},asetpts=PTS-STARTPTS,aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo[a${index}]`);
        }
        audioLabels.push(`a${index}`);
      }
    });
    // Inputs de silencio para clips sin audio, tras los inputs reales (índices secuenciales).
    silentFor.forEach((clipIndex, order) => {
      args.push("-f", "lavfi", "-i", "anullsrc=channel_layout=stereo:sample_rate=48000");
      const silenceIndex = probed.length + order;
      const replacement = filters.find(f => f.startsWith(`[silence:${clipIndex}]`));
      if (replacement) {
        const at = filters.indexOf(replacement);
        filters[at] = replacement.replace(`[silence:${clipIndex}]`, `[${silenceIndex}:a]`);
      }
    });
    let videoOut: string;
    let audioOut: string | undefined;
    if (videoLabels.length === 1) {
      videoOut = videoLabels[0];
      if (wantsAudio) audioOut = audioLabels[0];
    } else if (hasAnyXfade) {
      let current = videoLabels[0];
      let currentDuration = probed[0].effective;
      for (let index = 1; index < probed.length; index++) {
        const boundary = boundaries[index - 1];
        const out = index === probed.length - 1 ? "vout" : `vx${index}`;
        if (boundary.type === "cut") {
          filters.push(`[${current}][${videoLabels[index]}]concat=n=2:v=1:a=0[${out}]`);
          currentDuration += probed[index].effective;
        } else {
          const at = Math.max(0, currentDuration - boundary.duration);
          filters.push(`[${current}][${videoLabels[index]}]xfade=transition=${boundary.type}:duration=${boundary.duration.toFixed(3)}:offset=${at.toFixed(3)}[${out}]`);
          currentDuration = at + probed[index].effective;
        }
        current = out;
      }
      videoOut = current;
      if (wantsAudio && !hasAudioOffset) {
        let acurrent = audioLabels[0];
        for (let index = 1; index < probed.length; index++) {
          const boundary = boundaries[index - 1];
          const out = index === probed.length - 1 ? "aout" : `ax${index}`;
          if (boundary.type === "cut") {
            filters.push(`[${acurrent}][${audioLabels[index]}]concat=n=2:v=0:a=1[${out}]`);
          } else {
            filters.push(`[${acurrent}][${audioLabels[index]}]acrossfade=d=${boundary.duration.toFixed(3)}:c1=tri:c2=tri[${out}]`);
          }
          acurrent = out;
        }
        audioOut = acurrent;
      }
    } else {
      filters.push(`${videoLabels.map(label => `[${label}]`).join("")}concat=n=${videoLabels.length}:v=1:a=0[vout]`);
      videoOut = "vout";
      if (wantsAudio && !hasAudioOffset) {
        filters.push(`${audioLabels.map(label => `[${label}]`).join("")}concat=n=${audioLabels.length}:v=0:a=1[aout]`);
        audioOut = "aout";
      }
    }
    if (wantsAudio && hasAudioOffset && videoLabels.length > 1) {
      // J-cut / L-cut: coloca cada pista en la línea de tiempo global con su desplazamiento de audio y mezcla sin normalización destructiva.
      const delayedLabels: string[] = [];
      probed.forEach((clip, index) => {
        const startSec = Math.max(0, clip.globalStart + clip.audioOffsetSeconds);
        const delayMs = Math.round(startSec * 1000);
        const dLabel = `ad${index}`;
        filters.push(delayMs > 0 ? `[${audioLabels[index]}]adelay=${delayMs}|${delayMs}[${dLabel}]` : `[${audioLabels[index]}]anull[${dLabel}]`);
        delayedLabels.push(`[${dLabel}]`);
      });
      filters.push(`${delayedLabels.join("")}amix=inputs=${delayedLabels.length}:duration=longest:normalize=0,atrim=end=${totalDuration.toFixed(3)},asetpts=PTS-STARTPTS[aout]`);
      audioOut = "aout";
    }
    const separateAudioPath = audioPolicy === "separate" ? `${outputAbsolute.replace(/\.[^.]+$/, "")}.audio.m4a` : undefined;
    await mkdir(dirname(outputAbsolute), { recursive: true });
    if (separateAudioPath) await mkdir(dirname(separateAudioPath), { recursive: true });
    // Mapa de tiempos verificado (ofrece la fuente para narración/subtítulos/Soundtrack).
    const timingMap = {
      version: 1,
      outputPath: request.outputPath,
      audioPolicy,
      totalDurationSeconds: Math.round(totalDuration * 1000) / 1000,
      transitions,
      clips: probed.map(clip => ({
        path: clip.path, durationSeconds: Math.round(clip.duration * 1000) / 1000,
        trimStartSeconds: clip.trimStart, trimEndSeconds: Math.round(clip.trimEnd * 1000) / 1000,
        effectiveDurationSeconds: Math.round(clip.effective * 1000) / 1000,
        globalStartSeconds: Math.round(clip.globalStart * 1000) / 1000,
        hasAudio: clip.hasAudio,
      })),
    };
    const timingRelative = `${request.outputPath}.timing.json`;
    await writeProjectFile(resolve(this.workspace, timingRelative), JSON.stringify(timingMap, null, 2) + "\n");
    const scriptRelative = join(".toonflow", `sequence-${randomUUID().slice(0, 8)}.txt`);
    await writeProjectFile(resolve(this.workspace, scriptRelative), filters.join(";\n") + "\n");
    args.push("-filter_complex_script", resolve(this.workspace, scriptRelative), "-map", `[${videoOut}]`);
    if (audioOut && audioPolicy === "retain") args.push("-map", `[${audioOut}]`);
    args.push("-c:v", "libx264", "-pix_fmt", "yuv420p");
    if (audioOut) args.push("-c:a", "aac");
    args.push(outputAbsolute);
    if (separateAudioPath && audioOut) args.push("-map", `[${audioOut}]`, "-c:a", "aac", separateAudioPath);
    if (!audioOut) args.push("-an");
    const ctx = createNativeExecContext(this.workspace, true);
    const jobOutputs = [request.outputPath, timingRelative];
    if (separateAudioPath) jobOutputs.push(relative(this.workspace, separateAudioPath).split(sep).join("/"));
    return ctx.start({
      mode: request.mode,
      command: ffmpeg,
      args,
      outputs: jobOutputs,
    });
  }

  context(): RemotionContext {
    return {
      discover: async opts => {
        const ctx = createNativeExecContext(this.workspace, true);
        const discovered = await ctx.discover(opts);
        const policy = readNativeExecutionPolicy();
        const grant = policy.projectGrants[this.workspace];
        const node = discovered.tools.find(tool => tool.name === "node");
        const nodeBlockers: string[] = [];
        if (!node?.path) {
          nodeBlockers.push("Node.js no encontrado en el host: instálalo o revisa nativeEnvironment antes de construir la producción");
        } else if (!node.visibleInNativeWorkspace && node.path && policy.defaultMode !== "trustedHost") {
          const nodeReal = await realpath(node.path).catch(() => node.path as string);
          nodeBlockers.push(`Node.js instalado (${nodeReal}) pero NO visible dentro del Native Workspace: el propietario debe añadir su directorio (${dirname(nodeReal)}) a additionalBinds y su ruta exacta a trustedExecutables en Ajustes > Ejecución nativa; no hace falta exponer todo HOME ni usar Trusted Host`);
        } else if (!node.authorized) {
          nodeBlockers.push(`Node.js visible (${node.path}) pero sin autorización de ejecución: añade su ruta exacta a trustedExecutables en Ajustes > Ejecución nativa`);
        }
        // ACT (NEX-REM-1a §B/D): blockers de estación = puertas del manager
        // (habilitado/autorización/modo/aislamiento) + Node. La red solo bloquea
        // INSTALAR; un proyecto incompleto solo bloquea SU render.
        const blockers = [...(discovered.executionBlockers ?? []).map(blocker => `Ejecución nativa: ${blocker}`), ...nodeBlockers];
        const readyToCreateProject = discovered.enabled === true && discovered.ownerAuthorized === true;
        const networkAllowed = policy.allowNetwork || grant?.allowNetwork === true;
        const installBlockers = [...blockers, ...(networkAllowed ? [] : ["Red no autorizada para instalar dependencias en Native Workspace: actívala en la política global o en el grant del proyecto (solo para el paso de instalación)"])];
        const readyToInstallDependencies = readyToCreateProject && blockers.length === 0 && networkAllowed;
        const workstationRenderReady = blockers.length === 0;
        const projectReadiness = [];
        for (const project of await this.listProjects()) projectReadiness.push(await this.projectReadiness(project.id, workstationRenderReady));
        const projectsWithoutDependencies = projectReadiness.filter(project => !project.dependenciesInstalled).map(project => project.id);
        return {
          nodePath: node?.path,
          nodeVersion: node?.version,
          remotionVersion: REMOTION_VERSION,
          isolation: discovered.isolation,
          isolationUsable: discovered.isolationUsable ?? false,
          readyToCreateProject,
          readyToInstallDependencies,
          readyToRender: workstationRenderReady && (projectReadiness.length === 0 || projectReadiness.some(project => project.readyToRender)),
          blockers: workstationRenderReady ? [] : blockers,
          installBlockers,
          projectsWithoutDependencies,
          projectReadiness,
          tools: discovered.tools,
        };
      },
      provisionBrowser: projectId => this.provisionBrowser(projectId),
      updateManagedScripts: projectId => this.updateManagedScripts(projectId),
      rollbackManagedScripts: projectId => this.rollbackManagedScripts(projectId),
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
