import { createHash } from "node:crypto";
import { dirname, resolve } from "node:path";
import { lstat, mkdir, readFile, writeAtomic } from "@toonflow/file";
import { z } from "zod";
import conf from "@/utils/conf";

export const chatgptProviderId = "chatgpt";

const chatgptDir = resolve(dirname(conf.path), "chatgpt");
const hostFile = resolve(chatgptDir, "host.json");
const accountsFile = resolve(chatgptDir, "accounts.json");

export type ChatgptAccountStatusValue =
  | "connected"
  | "reauth_required"
  | "missing_plan_permission"
  | "disconnected";

const accountSchema = z.object({
  registrationId: z.string().min(1),
  label: z.string().min(1),
  clientId: z.string().min(1),
  issuer: z.string().url(),
  subject: z.string().min(1),
  email: z.string().optional(),
  accessToken: z.string().optional(),
  refreshToken: z.string().optional(),
  idToken: z.string().optional(),
  scopes: z.array(z.string()),
  expiresAt: z.number().optional(),
  earliestRefreshAt: z.number().optional(),
  updatedAt: z.number(),
  status: z.enum(["connected", "reauth_required", "missing_plan_permission", "disconnected"]).optional(),
});

const storeSchema = z.object({
  activeRegistrationId: z.string().min(1).optional(),
  accounts: z.array(accountSchema),
});

export type ChatgptAccount = z.infer<typeof accountSchema>;
type ChatgptStore = z.infer<typeof storeSchema>;

export type ChatgptAccountStatus = {
  registrationId: string;
  label: string;
  email?: string;
  active: boolean;
  connected: boolean;
  planUsageEnabled: boolean;
  status: ChatgptAccountStatusValue;
};

let storeQueue = Promise.resolve();
const refreshLocks = new Map<string, Promise<string>>();

function serializeStore<T>(action: () => Promise<T>): Promise<T> {
  const next = storeQueue.catch(() => undefined).then(action);
  storeQueue = next.then(() => undefined, () => undefined);
  return next;
}

async function assertSafePath(targetPath: string, expectDirectory: boolean) {
  const info = await lstat(targetPath).catch((error: NodeJS.ErrnoException) => {
    if (error.code === "ENOENT") return null;
    throw error;
  });
  if (!info) return false;
  if (info.isSymbolicLink()) throw new Error("ChatGPT 凭据路径不能是符号链接");
  if (expectDirectory && !info.isDirectory()) throw new Error("ChatGPT 凭据目录路径无效");
  if (!expectDirectory && !info.isFile()) throw new Error("ChatGPT 凭据文件路径无效");
  return true;
}

async function ensureChatgptDir() {
  const exists = await assertSafePath(chatgptDir, true);
  if (!exists) await mkdir(chatgptDir, { recursive: true, mode: 0o700 });
}

export async function getOrCreateHostId(): Promise<string> {
  return serializeStore(async () => {
    await ensureChatgptDir();
    if (await assertSafePath(hostFile, false)) {
      const parsed = z.object({ hostId: z.string().regex(/^urn:uuid:[0-9a-f-]+$/i) }).safeParse(
        JSON.parse(await readFile(hostFile, "utf8")),
      );
      if (parsed.success) return parsed.data.hostId;
    }
    const hostId = `urn:uuid:${crypto.randomUUID()}`;
    await writeAtomic(hostFile, JSON.stringify({ hostId }, null, 2), { mode: 0o600 });
    return hostId;
  });
}

async function readStoreUnlocked(): Promise<ChatgptStore> {
  await ensureChatgptDir();
  if (!(await assertSafePath(accountsFile, false))) return { accounts: [] };
  const raw = JSON.parse(await readFile(accountsFile, "utf8"));
  return storeSchema.parse(raw);
}

async function writeStoreUnlocked(store: ChatgptStore) {
  await ensureChatgptDir();
  await writeAtomic(accountsFile, JSON.stringify(store, null, 2), { mode: 0o600 });
}

export function deriveRegistrationId(issuer: string, subject: string, clientId: string): string {
  return createHash("sha256").update(`${issuer}\0${subject}\0${clientId}`).digest("hex").slice(0, 24);
}

export function hasPlanUsageScope(scopes: string[]): boolean {
  return scopes.includes("chatgpt.tokens.use.direct");
}

function resolveAccountStatus(account: ChatgptAccount): ChatgptAccountStatusValue {
  if (account.status === "reauth_required") return "reauth_required";
  if (account.status === "disconnected" || (!account.accessToken && !account.refreshToken)) return "disconnected";
  if (!hasPlanUsageScope(account.scopes)) return "missing_plan_permission";
  return "connected";
}

export async function getAccountStatuses(): Promise<ChatgptAccountStatus[]> {
  return serializeStore(async () => {
    const store = await readStoreUnlocked();
    return store.accounts.map(account => {
      const status = resolveAccountStatus(account);
      return {
        registrationId: account.registrationId,
        label: account.label,
        email: account.email,
        active: store.activeRegistrationId === account.registrationId,
        connected: status === "connected",
        planUsageEnabled: hasPlanUsageScope(account.scopes),
        status,
      };
    });
  });
}

export async function getActiveAccount(): Promise<ChatgptAccount | undefined> {
  return serializeStore(async () => {
    const store = await readStoreUnlocked();
    if (!store.activeRegistrationId) return undefined;
    return store.accounts.find(item => item.registrationId === store.activeRegistrationId);
  });
}

export async function getAccountByRegistrationId(registrationId: string): Promise<ChatgptAccount | undefined> {
  return serializeStore(async () => {
    const store = await readStoreUnlocked();
    return store.accounts.find(item => item.registrationId === registrationId);
  });
}

export async function upsertAccount(account: ChatgptAccount, activate = true): Promise<ChatgptAccount> {
  return serializeStore(async () => {
    const store = await readStoreUnlocked();
    const index = store.accounts.findIndex(item => item.registrationId === account.registrationId);
    const nextAccounts = [...store.accounts];
    if (index >= 0) nextAccounts[index] = account;
    else nextAccounts.push(account);
    const nextStore: ChatgptStore = {
      activeRegistrationId: activate ? account.registrationId : store.activeRegistrationId,
      accounts: nextAccounts,
    };
    await writeStoreUnlocked(nextStore);
    return account;
  });
}

export async function clearAccountTokens(registrationId: string, nextStatus: ChatgptAccountStatusValue = "disconnected") {
  return serializeStore(async () => {
    const store = await readStoreUnlocked();
    const index = store.accounts.findIndex(item => item.registrationId === registrationId);
    if (index < 0) return;
    const current = store.accounts[index]!;
    const updated: ChatgptAccount = {
      ...current,
      accessToken: undefined,
      refreshToken: undefined,
      idToken: undefined,
      expiresAt: undefined,
      earliestRefreshAt: undefined,
      status: nextStatus,
      updatedAt: Date.now(),
    };
    const nextAccounts = [...store.accounts];
    nextAccounts[index] = updated;
    const activeRegistrationId = nextStatus === "disconnected" && store.activeRegistrationId === registrationId
      ? undefined : store.activeRegistrationId;
    await writeStoreUnlocked({ activeRegistrationId, accounts: nextAccounts });
  });
}

export type RefreshTokenHandler = (account: ChatgptAccount, signal?: AbortSignal) => Promise<{
  accessToken: string;
  refreshToken?: string;
  idToken?: string;
  expiresAt?: number;
  earliestRefreshAt?: number;
}>;

let refreshHandler: RefreshTokenHandler | undefined;

export function setRefreshTokenHandler(handler: RefreshTokenHandler) {
  refreshHandler = handler;
}

export async function getValidAccessToken(registrationId?: string, signal?: AbortSignal): Promise<string> {
  signal?.throwIfAborted();
  const account = registrationId
    ? await getAccountByRegistrationId(registrationId)
    : await getActiveAccount();
  if (!account) throw Object.assign(new Error("请先连接 ChatGPT 账号"), { status: 401 });

  const status = resolveAccountStatus(account);
  if (status === "disconnected") throw Object.assign(new Error("ChatGPT 账号已断开连接，请重新授权"), { status: 401 });
  if (status === "reauth_required") throw Object.assign(new Error("ChatGPT 登录已失效，请重新授权"), { status: 401 });
  if (status === "missing_plan_permission") {
    throw Object.assign(new Error("当前 ChatGPT 账号未授予套餐使用权限，请在重新授权时允许套餐访问"), { status: 403 });
  }

  const now = Date.now();
  const refreshBufferMs = 60_000;
  if (account.accessToken && (!account.expiresAt || account.expiresAt - refreshBufferMs > now)) {
    return account.accessToken;
  }

  if (!account.refreshToken) {
    await clearAccountTokens(account.registrationId, "reauth_required");
    throw Object.assign(new Error("ChatGPT 会话缺少刷新令牌，请重新授权"), { status: 401 });
  }
  if (!refreshHandler) throw new Error("ChatGPT 令牌刷新器未初始化");

  const existingRefresh = refreshLocks.get(account.registrationId);
  if (existingRefresh) return existingRefresh;

  const refreshPromise = (async () => {
    const latest = await getAccountByRegistrationId(account.registrationId);
    if (!latest || resolveAccountStatus(latest) !== "connected" || !latest.refreshToken) {
      throw Object.assign(new Error("ChatGPT 账号已断开或需要重新授权"), { status: 401 });
    }
    const refreshed = await refreshHandler!(latest, signal);
    // 防止并发断开后被延迟返回的刷新响应复活账号
    const currentAfterRefresh = await getAccountByRegistrationId(account.registrationId);
    if (!currentAfterRefresh || currentAfterRefresh.status === "disconnected" || !currentAfterRefresh.refreshToken) {
      throw Object.assign(new Error("ChatGPT 账号已断开连接"), { status: 401 });
    }
    const updated: ChatgptAccount = {
      ...currentAfterRefresh,
      accessToken: refreshed.accessToken,
      refreshToken: refreshed.refreshToken ?? currentAfterRefresh.refreshToken,
      idToken: refreshed.idToken ?? currentAfterRefresh.idToken,
      expiresAt: refreshed.expiresAt ?? currentAfterRefresh.expiresAt,
      earliestRefreshAt: refreshed.earliestRefreshAt ?? currentAfterRefresh.earliestRefreshAt,
      status: "connected",
      updatedAt: Date.now(),
    };
    await upsertAccount(updated, false);
    return refreshed.accessToken;
  })();

  refreshLocks.set(account.registrationId, refreshPromise);
  try {
    return await refreshPromise;
  } finally {
    if (refreshLocks.get(account.registrationId) === refreshPromise) {
      refreshLocks.delete(account.registrationId);
    }
  }
}
