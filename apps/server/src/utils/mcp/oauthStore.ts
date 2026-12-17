import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { constants } from "node:fs";
import { dirname, join } from "node:path";
import { access, chmod, lstat, mkdir, readFile, writeAtomic } from "@toonflow/file";
import conf from "@/utils/conf";

// ACT (MCP-AUTH-1 §E): las credenciales OAuth viven SOLO en este almacén
// sellado del host (AES-256-GCM, clave propia del dominio MCP en fichero 0600
// o env TOONFLOW_MCP_OAUTH_SECRET), indexadas por servidor y ligadas al emisor
// que las emitió. Nunca en conf.mcpServers (exportable), logs, canvas ni
// entornos NEX-1. Limitación honesta: clave y sellos comparten usuario de SO;
// esto protege frente a divulgación accidental/respaldos, no frente a un
// proceso ya comprometido bajo el mismo usuario. En escritorio no hay keychain
// transversal disponible sin dependencias nuevas (decisión MCP-AUTH-1 §5).

export interface McpOAuthEntry {
  issuer?: string;
  resource?: string;
  clientInformation?: Record<string, unknown>;
  tokens?: Record<string, unknown>;
  discoveryState?: Record<string, unknown>;
  revocationEndpoint?: string;
  grantedScopes?: string;
  updatedAt: string;
}

const keyFileName = "mcpOAuth.key";
const storeFileName = "mcpOAuth.json";

function dataDirectory() {
  return dirname(conf.path);
}

function decodeKey(value: string): Buffer | null {
  if (!/^[A-Za-z0-9+/]{43}=$/.test(value)) return null;
  const key = Buffer.from(value, "base64");
  return key.length === 32 && key.toString("base64") === value ? key : null;
}

let keyPromise: Promise<Buffer> | undefined;
async function getKey(): Promise<Buffer> {
  keyPromise ??= (async () => {
    const configured = process.env.TOONFLOW_MCP_OAUTH_SECRET;
    if (configured !== undefined) {
      const key = decodeKey(configured.trim());
      if (!key) throw new Error("TOONFLOW_MCP_OAUTH_SECRET 无效：必须是 32 字节 Base64");
      return key;
    }
    const path = join(dataDirectory(), keyFileName);
    try {
      const info = await lstat(path);
      if (!info.isFile() || info.isSymbolicLink()) throw new Error("MCP OAuth 密钥文件无效");
      if (process.platform !== "win32" && (info.mode & 0o077) !== 0) throw new Error("MCP OAuth 密钥文件权限必须为 0600");
      const key = decodeKey((await readFile(path, "utf8")).trim());
      if (!key) throw new Error("MCP OAuth 密钥文件无效");
      return key;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
      await mkdir(dataDirectory(), { recursive: true });
      const key = randomBytes(32);
      try {
        await writeAtomic(path, `${key.toString("base64")}\n`, { exclusive: true, mode: 0o600 });
      } catch (writeError) {
        if ((writeError as NodeJS.ErrnoException).code !== "EEXIST") throw writeError;
        return getKeyFromExisting(path);
      }
      return key;
    }
  })();
  return keyPromise;
}

async function getKeyFromExisting(path: string): Promise<Buffer> {
  const key = decodeKey((await readFile(path, "utf8")).trim());
  if (!key) throw new Error("MCP OAuth 密钥文件无效");
  return key;
}

function seal(key: Buffer, payload: Record<string, unknown>): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload), "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64"), cipher.getAuthTag().toString("base64"), encrypted.toString("base64")].join(".");
}

function open(key: Buffer, sealed: string): Record<string, unknown> | undefined {
  const parts = sealed.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return undefined;
  try {
    const decipher = createDecipheriv("aes-256-gcm", key, Buffer.from(parts[1]!, "base64"));
    decipher.setAuthTag(Buffer.from(parts[2]!, "base64"));
    const data = Buffer.concat([decipher.update(Buffer.from(parts[3]!, "base64")), decipher.final()]);
    const parsed: unknown = JSON.parse(data.toString("utf8"));
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed as Record<string, unknown> : undefined;
  } catch { return undefined; }
}

type SealedStore = Record<string, string>;

let cache: Map<string, McpOAuthEntry> | undefined;
let loadPromise: Promise<Map<string, McpOAuthEntry>> | undefined;
let writeQueue: Promise<void> = Promise.resolve();
// ACT (MCP-AUTH-1a §D): secuencia por servidor incrementada al borrar; un
// provider creado antes de una desconexión no puede resucitar credenciales
// guardando tokens de un refresco tardío (comparación en el provider).
const sequences = new Map<string, number>();

export function credentialSeq(serverId: string): number {
  return sequences.get(serverId) ?? 0;
}

async function loadStore(): Promise<Map<string, McpOAuthEntry>> {
  if (cache) return cache;
  loadPromise ??= (async () => {
    const entries = new Map<string, McpOAuthEntry>();
    try {
      await access(join(dataDirectory(), storeFileName), constants.F_OK);
    } catch { cache = entries; return entries; }
    const key = await getKey();
    // ACT: si el fichero quedó legible por grupo/otros, se restringe a 0600
    // (la próxima persistencia también escribe con 0600).
    try {
      const info = await lstat(join(dataDirectory(), storeFileName));
      if (process.platform !== "win32" && (info.mode & 0o077) !== 0) await chmod(join(dataDirectory(), storeFileName), 0o600).catch(() => undefined);
    } catch { /* el parseo siguiente reporta el problema real */ }
    const raw: unknown = JSON.parse(await readFile(join(dataDirectory(), storeFileName), "utf8"));
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      for (const [serverId, sealedValue] of Object.entries(raw as SealedStore)) {
        if (typeof sealedValue !== "string") continue;
        const plain = open(key, sealedValue);
        if (plain) entries.set(serverId, plain as unknown as McpOAuthEntry);
      }
    }
    cache = entries;
    return entries;
  })();
  return loadPromise;
}

async function persist(): Promise<void> {
  const store: SealedStore = {};
  const key = await getKey();
  for (const [serverId, entry] of cache ?? []) store[serverId] = seal(key, entry as unknown as Record<string, unknown>);
  await writeAtomic(join(dataDirectory(), storeFileName), `${JSON.stringify(store, null, 2)}\n`, { mode: 0o600 });
}

/** Carga perezosa para listados síncronos; dispara la carga si aún no ocurrió. */
export function peekMcpOAuthEntry(serverId: string): McpOAuthEntry | undefined {
  void loadStore().catch(() => undefined);
  return cache?.get(serverId);
}

export async function getMcpOAuthEntry(serverId: string): Promise<McpOAuthEntry | undefined> {
  return (await loadStore()).get(serverId);
}

export async function saveMcpOAuthEntry(serverId: string, patch: Partial<Omit<McpOAuthEntry, "updatedAt">>, expectedSeq?: number): Promise<McpOAuthEntry> {
  const run = async () => {
    // ACT (MCP-AUTH-1b §B): la propiedad de la secuencia se verifica DENTRO de
    // la operación serializada, no solo antes de encolar: una desconexión o
    // reemplazo que entró en la cola antes invalida escrituras obsoletas.
    if (expectedSeq !== undefined && credentialSeq(serverId) !== expectedSeq) {
      throw new Error("credential store changed (disconnected or deleted): refusing stale save");
    }
    const store = await loadStore();
    const entry: McpOAuthEntry = { ...store.get(serverId), ...patch, updatedAt: new Date().toISOString() };
    for (const key of Object.keys(patch) as (keyof typeof patch)[]) {
      if (patch[key] === undefined) delete entry[key];
    }
    store.set(serverId, entry);
    await persist();
    return entry;
  };
  const result = writeQueue.then(run, run);
  writeQueue = result.then(() => undefined, () => undefined);
  return result;
}

export async function deleteMcpOAuthEntry(serverId: string): Promise<void> {
  const run = async () => {
    const store = await loadStore();
    const previous = store.get(serverId);
    const previousSeq = credentialSeq(serverId);
    sequences.set(serverId, previousSeq + 1);
    if (!store.delete(serverId)) return;
    try {
      await persist();
    } catch (error) {
      // ACT: si la persistencia falla, la credencial SIGUE vigente en memoria
      // y en disco, y la secuencia se revierte (nada cambió para el llamador).
      store.set(serverId, previous!);
      sequences.set(serverId, previousSeq);
      throw error;
    }
  };
  const result = writeQueue.then(run, run);
  writeQueue = result.then(() => undefined, () => undefined);
  await result;
}
