import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { z } from "zod";
import { mkdir, readFile, writeAtomic } from "@toonflow/file";
import { lockWorkspaceFiles } from "@/utils/workspace/files";

// ACT (ELV-1 §D): voice profiles are provider-independent project documents
// (audio/voiceProfiles.json), like the Cue Sheet. A profile points at a
// provider voice; it never silently substitutes another voice when the
// selected one is unavailable.

export const voiceProfileSchema = z.strictObject({
  id: z.string().min(1).max(128).regex(/^[A-Za-z0-9][A-Za-z0-9_-]*$/),
  name: z.string().min(1).max(256),
  character: z.string().max(256).optional(),
  providerId: z.string().min(1).max(96),
  voiceId: z.string().min(1).max(256),
  voiceName: z.string().max(256).optional(),
  language: z.string().max(64).optional(),
  accent: z.string().max(128).optional(),
  modelId: z.string().min(1).max(200),
  settings: z.strictObject({
    stability: z.number().min(0).max(1).optional(),
    similarityBoost: z.number().min(0).max(1).optional(),
    style: z.number().min(0).max(1).optional(),
    useSpeakerBoost: z.boolean().optional(),
    speed: z.number().min(0.25).max(4).optional(),
  }).optional(),
  performanceStyle: z.string().max(2000).optional(),
  pronunciationDictionaries: z.array(z.strictObject({ dictionaryId: z.string().min(1), versionId: z.string().min(1) })).max(3).optional(),
  revision: z.number().int().positive().default(1),
  approvalStatus: z.enum(["draft", "approved", "rejected"]).default("draft"),
  rightsNote: z.string().max(2000).optional(),
});

export type VoiceProfile = z.infer<typeof voiceProfileSchema>;

const profilesDocumentSchema = z.strictObject({
  version: z.literal(1),
  profiles: z.array(voiceProfileSchema).max(512),
});

export type VoiceProfilesDocument = z.infer<typeof profilesDocumentSchema>;

export function voiceProfilesPath(workspace: string): string {
  return join(workspace, "audio", "voiceProfiles.json");
}

export async function readVoiceProfiles(workspace: string): Promise<VoiceProfilesDocument & { revision: string }> {
  const path = voiceProfilesPath(workspace);
  try {
    const text = await readFile(path, "utf8");
    const parsed = profilesDocumentSchema.parse(JSON.parse(text));
    return { ...parsed, revision: createHash("sha256").update(text).digest("hex") };
  } catch {
    return { version: 1, profiles: [], revision: "" };
  }
}

export async function saveVoiceProfile(
  workspace: string,
  profileInput: z.input<typeof voiceProfileSchema>,
  expectedRevision?: string,
): Promise<VoiceProfilesDocument & { revision: string }> {
  const profile = voiceProfileSchema.parse(profileInput);
  const path = voiceProfilesPath(workspace);
  const release = lockWorkspaceFiles([path]);
  try {
    const current = await readVoiceProfiles(workspace);
    if (expectedRevision !== undefined && expectedRevision !== current.revision) {
      throw Object.assign(new Error("Conflicto de revisión: voiceProfiles.json cambió externamente; recarga antes de guardar"), { status: 409 });
    }
    const existing = current.profiles.find(item => item.id === profile.id);
    const saved = existing
      ? { ...profile, revision: existing.revision + 1 }
      : profile;
    const profiles = existing
      ? current.profiles.map(item => item.id === profile.id ? saved : item)
      : [...current.profiles, saved];
    const document = { version: 1 as const, profiles };
    const text = JSON.stringify(document, null, 2) + "\n";
    await mkdir(dirname(path), { recursive: true });
    await writeAtomic(path, text);
    return { ...document, revision: createHash("sha256").update(text).digest("hex") };
  } finally { release(); }
}

export async function deleteVoiceProfile(workspace: string, profileId: string, expectedRevision?: string): Promise<VoiceProfilesDocument & { revision: string }> {
  const path = voiceProfilesPath(workspace);
  const release = lockWorkspaceFiles([path]);
  try {
    const current = await readVoiceProfiles(workspace);
    if (expectedRevision !== undefined && expectedRevision !== current.revision) {
      throw Object.assign(new Error("Conflicto de revisión: voiceProfiles.json cambió externamente; recarga antes de guardar"), { status: 409 });
    }
    const document = { version: 1 as const, profiles: current.profiles.filter(item => item.id !== profileId) };
    const text = JSON.stringify(document, null, 2) + "\n";
    await mkdir(dirname(path), { recursive: true });
    await writeAtomic(path, text);
    return { ...document, revision: createHash("sha256").update(text).digest("hex") };
  } finally { release(); }
}

export async function resolveVoiceProfile(workspace: string, profileId: string): Promise<VoiceProfile> {
  const document = await readVoiceProfiles(workspace);
  const profile = document.profiles.find(item => item.id === profileId);
  if (!profile) throw new Error(`Perfil de voz no encontrado: ${profileId} (no se sustituye por otra voz)`);
  if (profile.approvalStatus === "rejected") throw new Error(`Perfil de voz rechazado, no utilizable: ${profileId}`);
  return profile;
}
