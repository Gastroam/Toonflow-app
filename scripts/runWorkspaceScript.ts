import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// ACT: CTX-1.7a — sustituye a `bun run --filter ...`, que en Bun 1.4.5 devuelve FileNotFound incluso con nombres correctos.
// Uso: bun scripts/runWorkspaceScript.ts <script> <dir|glob...> [--require]
// Sin --require se omiten los paquetes sin ese script (p. ej. typecheck en paquetes solo-assets); con --require su ausencia es un error.
const [scriptName, ...rest] = process.argv.slice(2);
const requireAll = rest.includes("--require");
const patterns = rest.filter(arg => arg !== "--require");
if (!scriptName || !patterns.length) throw new Error("uso: bun scripts/runWorkspaceScript.ts <script> <dir|glob...> [--require]");

function dirsFor(pattern: string): string[] {
  if (!pattern.includes("*")) return existsSync(join(pattern, "package.json")) ? [pattern] : [];
  return [...new Bun.Glob(`${pattern}/package.json`).scanSync()]
    .map(file => file.slice(0, -"/package.json".length))
    .sort();
}

const dirs = [...new Set(patterns.flatMap(dirsFor))].sort();
let failures = 0;
for (const dir of dirs) {
  const manifest = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as { name?: string; scripts?: Record<string, string> };
  if (!manifest.scripts?.[scriptName]) {
    if (requireAll) { console.error(`error: ${manifest.name ?? dir} no define el script "${scriptName}"`); failures++; }
    continue;
  }
  console.log(`$ bun run ${scriptName}  # ${manifest.name ?? dir}`);
  const result = spawnSync("bun", ["run", scriptName], { cwd: dir, stdio: "inherit", env: process.env });
  if (result.status !== 0) failures++;
}
if (failures > 0) { console.error(`error: ${failures} paquete(s) fallaron en "${scriptName}"`); process.exit(1); }
