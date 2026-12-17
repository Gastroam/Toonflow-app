import { createHash } from "node:crypto";
import { copyFile, cp, mkdir, readFile, readdir, rename, rmdir, stat, unlink, writeAtomic, writeFile } from "@toonflow/file";
import { dirname, join, resolve, sep } from "node:path";

// ACT (CREATIVE-1 P0): sincronización de directorios embarcado (skills/agentes)
// con manifiesto de hashes. La única fuente de verdad de lo embarcado es el
// directorio fuente del paquete; el manifiesto guarda el hash de cada fichero
// tal como fue instalado por última vez. En cada arranque:
// - fichero embarcado nuevo o ausente en destino → se copia;
// - destino intacto desde la instalación (hash == manifiesto) y fuente cambió
//   → se actualiza;
// - destino modificado por el propietario (hash != manifiesto) → se conserva
//   intacto y se avisa; jamás se sobrescribe;
// - fichero embarcado retirado de la fuente e intacto → se elimina; si el
//   propietario lo modificó, el fichero queda como suyo y sale del manifiesto.
// Sin manifiesto (primera migración) se adopta el estado actual como base y
// los ficheros embarcado obsoletos se actualizan a la fuente. Las skills
// propias del propietario (rutas no embarcadas) nunca se tocan.
const syncManifestName = ".toonflowSync.json";

async function hashFile(path: string): Promise<string | null> {
  try { return createHash("sha256").update(await readFile(path)).digest("hex"); }
  catch (error) { if ((error as NodeJS.ErrnoException).code === "ENOENT") return null; throw error; }
}

async function listShippedFiles(root: string, relative = ""): Promise<string[]> {
  const entries = await readdir(join(root, relative), { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (!entries) return [];
  const files: string[] = [];
  for (const entry of entries) {
    if (entry.isSymbolicLink()) continue;
    const path = relative ? `${relative}/${entry.name}` : entry.name;
    if (entry.isDirectory()) files.push(...await listShippedFiles(root, path));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

async function copyShippedFile(source: string, target: string) {
  await mkdir(dirname(target), { recursive: true });
  const temporary = `${target}.toonflow-tmp-${crypto.randomUUID()}`;
  try {
    await copyFile(source, temporary);
    await rename(temporary, target);
  } catch (error) {
    await unlink(temporary).catch(() => undefined);
    throw error;
  }
}

function isConfinedPath(root: string, relative: string): boolean {
  if (!relative || relative.startsWith("/") || relative.includes("\\")) return false;
  const resolved = resolve(root, relative);
  return resolved.startsWith(resolve(root) + sep);
}

async function syncShippedDirectory(targetDirectory: string, sourceDirectory: string) {
  // CREATIVE-1a §D: an absent/invalid source (or an invalid manifest) must
  // never delete installed content. Abort the whole sync instead: missing
  // source is logged and leaves the installed tree untouched.
  const sourceStat = await stat(sourceDirectory).catch(() => null);
  if (!sourceStat?.isDirectory()) {
    console.warn(`[skills] Directorio fuente ausente o inválido (${sourceDirectory}); no se sincroniza ni se elimina contenido instalado`);
    return;
  }
  const manifestPath = resolve(targetDirectory, syncManifestName);
  const rawManifest = await readFile(manifestPath, "utf8").catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  const bootstrap = rawManifest === null;
  let shipped: Record<string, string> = {};
  if (rawManifest !== null) {
    let parsed: { files?: Record<string, unknown> } | null = null;
    try { parsed = JSON.parse(rawManifest) as { files?: Record<string, unknown> }; }
    catch { parsed = null; }
    const entries = parsed?.files && typeof parsed.files === "object" && !Array.isArray(parsed.files)
      ? Object.entries(parsed.files) : null;
    if (!entries || entries.some(([relative, hash]) => typeof hash !== "string" || !isConfinedPath(targetDirectory, relative))) {
      console.warn("[skills] Manifiesto de sincronización inválido; no se escribe ni se elimina nada en esta pasada");
      return;
    }
    shipped = Object.fromEntries(entries) as Record<string, string>;
  }
  const sourceFiles = await listShippedFiles(sourceDirectory).catch(() => null);
  if (!sourceFiles || sourceFiles.some(relative => !isConfinedPath(sourceDirectory, relative))) {
    console.warn(`[skills] Listado del directorio fuente inválido (${sourceDirectory}); no se sincroniza`);
    return;
  }
  await mkdir(targetDirectory, { recursive: true });
  const nextShipped: Record<string, string> = {};
  for (const relative of sourceFiles) {
    const source = join(sourceDirectory, relative);
    const target = join(targetDirectory, relative);
    const sourceHash = await hashFile(source);
    if (!sourceHash) continue;
    const targetHash = await hashFile(target);
    const recorded = shipped[relative];
    if (targetHash === null) {
      await copyShippedFile(source, target);
      nextShipped[relative] = sourceHash;
    } else if (targetHash === sourceHash) {
      nextShipped[relative] = sourceHash;
    } else if (recorded !== undefined && targetHash !== recorded) {
      console.warn(`[skills] Se conserva la modificación del propietario en ${relative}; no se sobrescribe con la versión embarcada`);
      nextShipped[relative] = recorded;
    } else if (recorded === undefined && !bootstrap) {
      // Ruta creada por el propietario tras la instalación: suya, no embarcada.
      continue;
    } else {
      await copyShippedFile(source, target);
      nextShipped[relative] = sourceHash;
    }
  }
  const sourceSet = new Set(sourceFiles);
  const removedDirectories = new Set<string>();
  for (const [relative, recorded] of Object.entries(shipped)) {
    if (sourceSet.has(relative) || !isConfinedPath(targetDirectory, relative)) continue;
    const target = join(targetDirectory, relative);
    if (await hashFile(target) === recorded) {
      await unlink(target).catch((error: NodeJS.ErrnoException) => { if (error.code !== "ENOENT") throw error; });
      let directory = dirname(target);
      while (directory !== targetDirectory && directory.startsWith(targetDirectory)) {
        removedDirectories.add(directory);
        directory = dirname(directory);
      }
    }
  }
  for (const directory of [...removedDirectories].sort((a, b) => b.length - a.length)) {
    await rmdir(directory).catch(() => undefined);
  }
  await writeAtomic(manifestPath, JSON.stringify({ files: nextShipped }, null, 2) + "\n");
}

export default async function initializePlugins(targetDirectory: string, sourceDirectory: string, fileFilter?: RegExp | readonly string[], revision?: string) {
  if (!fileFilter && revision === undefined) return syncShippedDirectory(targetDirectory, sourceDirectory);
  const marker = resolve(targetDirectory, "initialized");
  const initialized = await readFile(marker, "utf8").catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (initialized !== null && (revision === undefined || initialized === revision)) return;

  const entries = await readdir(sourceDirectory, { withFileTypes: true }).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (!entries) return;
  await mkdir(targetDirectory, { recursive: true });
  const files = entries.filter(file => fileFilter
    ? file.isFile() && (fileFilter instanceof RegExp ? fileFilter.test(file.name) : fileFilter.includes(file.name))
    : file.isDirectory());
  if (!files.length && revision === undefined) return;
  for (const file of files) {
    const source = resolve(sourceDirectory, file.name);
    const target = resolve(targetDirectory, file.name);
    if (revision === undefined) {
      await cp(source, target, { recursive: true, force: false });
      continue;
    }
    // ACT: 版本同步仅覆盖匹配的内置单文件；同目录 rename 保留失败时的旧文件。
    const temporary = resolve(targetDirectory, `.pluginSync${crypto.randomUUID()}`);
    try {
      await copyFile(source, temporary);
      await rename(temporary, target);
    } catch (error) {
      await unlink(temporary).catch((cleanupError: NodeJS.ErrnoException) => {
        if (cleanupError.code !== "ENOENT") console.warn(`插件同步临时文件清理失败：${temporary}`, cleanupError);
      });
      throw error;
    }
  }
  // 同一构建只同步一次；安装器移除标记以支持同版本重装，构建变化支持升级和降级。
  await (revision === undefined ? writeFile(marker, "", { flag: "wx" }) : writeAtomic(marker, revision, { mode: 0o666 })).catch((error: NodeJS.ErrnoException) => {
    if (error.code !== "EEXIST") throw error;
  });
}
