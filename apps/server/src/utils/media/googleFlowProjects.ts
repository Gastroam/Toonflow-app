import { basename, dirname, join, resolve } from "node:path";
import { mkdir, readFile, realpath, writeAtomic } from "@toonflow/file";
import conf from "@/utils/conf";

export type GoogleFlowProjectMode = "auto" | "existing" | "independent";

export type GoogleFlowProjectBinding = {
  id: string;
  label: string;
  profile: string;
  home: string;
  createdAt: string;
  source: "created" | "existing";
};

export type GoogleFlowProjectCreationState = {
  state: "creating" | "uncertain";
  label: string;
  profile: string;
  home: string;
  startedAt: string;
  error?: string;
};

export type GoogleFlowWorkspaceProjectConfig = {
  mode: GoogleFlowProjectMode;
  activeProjectId: string | null;
  bindings: GoogleFlowProjectBinding[];
  pendingCreation: GoogleFlowProjectCreationState | null;
};

export type GoogleFlowProjectResolution =
  | { kind: "independent" }
  | { kind: "reuse"; projectId: string; binding: GoogleFlowProjectBinding | null }
  | { kind: "create"; projectName: string };

const flowProjectIdPattern = /^[A-Za-z0-9-]{1,128}$/;
const projectStoreFileName = "googleFlowProjects.json";

let storeLock = Promise.resolve();

function failProject(message: string, status = 409, code?: string): never {
  throw Object.assign(new Error(message), { status, ...(code ? { code } : {}) });
}

function emptyWorkspaceConfig(): GoogleFlowWorkspaceProjectConfig {
  return { mode: "independent", activeProjectId: null, bindings: [], pendingCreation: null };
}

export function isValidFlowProjectId(value: string): boolean {
  return flowProjectIdPattern.test(value.trim());
}

async function storeFilePath(): Promise<string> {
  const dir = await realpath(dirname(conf.path)).catch(() => dirname(conf.path));
  await mkdir(dir, { recursive: true, mode: 0o700 });
  return join(dir, projectStoreFileName);
}

async function canonicalWorkspaceKey(directory: string): Promise<string> {
  const trimmed = directory.trim();
  if (!trimmed) failProject("Se requiere un directorio de workspace válido", 400, "INVALID_WORKSPACE");
  return realpath(trimmed).catch(() => resolve(trimmed));
}

async function readStore(): Promise<Record<string, GoogleFlowWorkspaceProjectConfig>> {
  const path = await storeFilePath();
  try {
    const raw = await readFile(path, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    return parsed as Record<string, GoogleFlowWorkspaceProjectConfig>;
  } catch (error) {
    if ((error as NodeJS.ErrnoException)?.code === "ENOENT") return {};
    throw error;
  }
}

async function withStoreLock<T>(fn: (store: Record<string, GoogleFlowWorkspaceProjectConfig>) => Promise<{ result: T; changed: boolean }>): Promise<T> {
  let release!: () => void;
  const previous = storeLock;
  storeLock = new Promise<void>(resolveNext => { release = resolveNext; });
  await previous;
  try {
    const store = await readStore();
    const { result, changed } = await fn(store);
    if (changed) {
      await writeAtomic(await storeFilePath(), JSON.stringify(store, null, 2), { mode: 0o600 });
    }
    return result;
  } finally {
    release();
  }
}

function normalizeConfig(raw?: Partial<GoogleFlowWorkspaceProjectConfig> | null): GoogleFlowWorkspaceProjectConfig {
  if (!raw || typeof raw !== "object") return emptyWorkspaceConfig();
  const mode: GoogleFlowProjectMode = raw.mode === "auto" || raw.mode === "existing" || raw.mode === "independent"
    ? raw.mode
    : "independent";
  const bindings = Array.isArray(raw.bindings)
    ? raw.bindings.filter((item): item is GoogleFlowProjectBinding => (
      Boolean(item)
      && typeof item.id === "string"
      && isValidFlowProjectId(item.id)
      && typeof item.profile === "string"
      && typeof item.home === "string"
    ))
    : [];
  const activeProjectId = typeof raw.activeProjectId === "string" && isValidFlowProjectId(raw.activeProjectId)
    ? raw.activeProjectId
    : null;
  const pendingCreation = raw.pendingCreation
    && (raw.pendingCreation.state === "creating" || raw.pendingCreation.state === "uncertain")
    && typeof raw.pendingCreation.label === "string"
    && typeof raw.pendingCreation.profile === "string"
    && typeof raw.pendingCreation.home === "string"
    ? raw.pendingCreation
    : null;
  return { mode, activeProjectId, bindings, pendingCreation };
}

export async function getWorkspaceFlowProjectConfig(directory: string): Promise<GoogleFlowWorkspaceProjectConfig> {
  const key = await canonicalWorkspaceKey(directory);
  const store = await readStore();
  return normalizeConfig(store[key]);
}

export async function saveWorkspaceFlowProjectConfig(
  directory: string,
  patch: {
    mode?: GoogleFlowProjectMode;
    activeProjectId?: string | null;
    bindProject?: { id: string; label?: string; profile: string; home: string; source?: "created" | "existing" };
    removeProjectId?: string;
    clearPendingCreation?: boolean;
  },
): Promise<GoogleFlowWorkspaceProjectConfig> {
  const key = await canonicalWorkspaceKey(directory);
  return withStoreLock(async store => {
    const current = normalizeConfig(store[key]);
    let next: GoogleFlowWorkspaceProjectConfig = {
      ...current,
      bindings: [...current.bindings],
    };

    if (patch.mode) next.mode = patch.mode;

    if (patch.bindProject) {
      const id = patch.bindProject.id.trim();
      if (!isValidFlowProjectId(id)) failProject(`ID de proyecto Flow inválido: ${id}`, 400, "INVALID_FLOW_PROJECT_ID");
      const existing = next.bindings.find(item => item.id === id);
      if (existing && (existing.home !== patch.bindProject.home || existing.profile !== patch.bindProject.profile)) {
        failProject(
          `El proyecto ${id} ya está vinculado a otro perfil/home (${existing.profile} @ ${existing.home}).`,
          409,
          "FLOW_PROJECT_IDENTITY_MISMATCH",
        );
      }
      const entry: GoogleFlowProjectBinding = {
        id,
        label: patch.bindProject.label?.trim() || existing?.label || id,
        profile: patch.bindProject.profile,
        home: patch.bindProject.home,
        createdAt: existing?.createdAt || new Date().toISOString(),
        source: patch.bindProject.source ?? existing?.source ?? "existing",
      };
      next.bindings = existing
        ? next.bindings.map(item => item.id === id ? entry : item)
        : [...next.bindings, entry];
      if (patch.activeProjectId === undefined) next.activeProjectId = id;
    }

    if (patch.removeProjectId) {
      next.bindings = next.bindings.filter(item => item.id !== patch.removeProjectId);
      if (next.activeProjectId === patch.removeProjectId) next.activeProjectId = null;
    }

    if (patch.activeProjectId !== undefined) {
      if (patch.activeProjectId === null || patch.activeProjectId === "") {
        next.activeProjectId = null;
      } else {
        const id = patch.activeProjectId.trim();
        if (!isValidFlowProjectId(id)) failProject(`ID de proyecto Flow inválido: ${id}`, 400, "INVALID_FLOW_PROJECT_ID");
        if (!next.bindings.some(item => item.id === id)) {
          failProject(`El proyecto ${id} no está vinculado a este workspace; vincúlalo primero.`, 400, "FLOW_PROJECT_NOT_BOUND");
        }
        next.activeProjectId = id;
      }
    }

    if (patch.clearPendingCreation) next.pendingCreation = null;
    if (next.mode === "existing" && !next.activeProjectId) {
      failProject("El modo «existing» requiere seleccionar un proyecto Flow vinculado.", 400, "FLOW_PROJECT_REQUIRED");
    }

    store[key] = next;
    return { result: next, changed: true };
  });
}

function assertIdentityMatches(binding: GoogleFlowProjectBinding, slot: { home: string; profile: string }) {
  if (binding.home !== slot.home || binding.profile !== slot.profile) {
    failProject(
      `El proyecto Flow vinculado «${binding.label}» (${binding.id}) pertenece a ${binding.profile || "(defecto)"} @ ${binding.home}, `
      + `pero el entorno activo es ${slot.profile || "(defecto)"} @ ${slot.home}. `
      + "Revincula un proyecto del perfil activo o cambia al modo independiente; no se creó ningún proyecto sustituto.",
      409,
      "FLOW_PROJECT_IDENTITY_MISMATCH",
    );
  }
}

export async function resolveWorkspaceFlowProjectForSlot(
  directory: string | undefined,
  slot: { home: string; profile: string },
  explicitProjectId?: string,
): Promise<GoogleFlowProjectResolution> {
  if (!directory) return { kind: "independent" };
  const config = await getWorkspaceFlowProjectConfig(directory);
  if (explicitProjectId) {
    const id = explicitProjectId.trim();
    if (!isValidFlowProjectId(id)) failProject(`ID de proyecto Flow inválido: ${id}`, 400, "INVALID_FLOW_PROJECT_ID");
    const known = config.bindings.find(item => item.id === id) ?? null;
    if (known) assertIdentityMatches(known, slot);
    return { kind: "reuse", projectId: id, binding: known };
  }
  if (config.mode === "independent") return { kind: "independent" };

  const active = config.activeProjectId
    ? config.bindings.find(item => item.id === config.activeProjectId) ?? null
    : null;
  if (config.mode === "existing") {
    if (!active) {
      failProject(
        "El workspace está en modo «existing», pero no hay un proyecto Flow vinculado accesible. Selecciona uno existente o cambia de modo.",
        409,
        "FLOW_PROJECT_MISSING",
      );
    }
    assertIdentityMatches(active, slot);
    return { kind: "reuse", projectId: active.id, binding: active };
  }

  // mode === "auto"
  if (active) {
    assertIdentityMatches(active, slot);
    return { kind: "reuse", projectId: active.id, binding: active };
  }
  if (config.pendingCreation) {
    failProject(
      `La creación inicial del proyecto Flow «${config.pendingCreation.label}» quedó en estado «${config.pendingCreation.state}». `
      + "Para evitar proyectos duplicados, no se reintentó automáticamente. Verifica en Google Flow y revincula el proyecto creado o limpia el estado pendiente.",
      409,
      "FLOW_PROJECT_CREATION_UNCERTAIN",
    );
  }
  const projectName = `toonflow-${basename(await canonicalWorkspaceKey(directory))}`.slice(0, 64);
  return { kind: "create", projectName };
}

export async function markFlowProjectCreationStarted(
  directory: string,
  slot: { home: string; profile: string },
  label: string,
): Promise<void> {
  const key = await canonicalWorkspaceKey(directory);
  await withStoreLock(async store => {
    const current = normalizeConfig(store[key]);
    store[key] = {
      ...current,
      pendingCreation: {
        state: "creating",
        label,
        profile: slot.profile,
        home: slot.home,
        startedAt: new Date().toISOString(),
      },
    };
    return { result: undefined, changed: true };
  });
}

export async function markFlowProjectCreationSucceeded(
  directory: string,
  slot: { home: string; profile: string },
  projectId: string,
  label: string,
): Promise<GoogleFlowProjectBinding> {
  const key = await canonicalWorkspaceKey(directory);
  return withStoreLock(async store => {
    const current = normalizeConfig(store[key]);
    const binding: GoogleFlowProjectBinding = {
      id: projectId,
      label,
      profile: slot.profile,
      home: slot.home,
      createdAt: new Date().toISOString(),
      source: "created",
    };
    const bindings = current.bindings.some(item => item.id === projectId)
      ? current.bindings
      : [...current.bindings, binding];
    store[key] = {
      ...current,
      activeProjectId: projectId,
      bindings,
      pendingCreation: null,
    };
    return { result: binding, changed: true };
  });
}

export async function markFlowProjectCreationUncertain(
  directory: string,
  slot: { home: string; profile: string },
  label: string,
  error: unknown,
): Promise<void> {
  const key = await canonicalWorkspaceKey(directory);
  const message = error instanceof Error ? error.message : String(error);
  await withStoreLock(async store => {
    const current = normalizeConfig(store[key]);
    store[key] = {
      ...current,
      pendingCreation: {
        state: "uncertain",
        label,
        profile: slot.profile,
        home: slot.home,
        startedAt: current.pendingCreation?.startedAt || new Date().toISOString(),
        error: message.slice(0, 500),
      },
    };
    return { result: undefined, changed: true };
  });
}

export function isFlowProjectUnavailableError(error: unknown): boolean {
  const text = error instanceof Error ? error.message : String(error);
  return /project.*(not found|does not exist|missing|deleted|inaccessible|no longer exists)|unknown project|no such project/i.test(text);
}

export function extractFlowProjectIdFromReply(payload: Record<string, unknown>): string | null {
  for (const key of ["flow_project_id", "project_id", "projectId"]) {
    const value = payload[key];
    if (typeof value === "string" && isValidFlowProjectId(value)) return value.trim();
  }
  return null;
}
