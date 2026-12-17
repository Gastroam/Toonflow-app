import type { SoundtrackGraphTrack, SoundtrackGraphTrackKind, SoundtrackSilenceMode, SoundtrackSilenceWindow } from "@toonflow/node-shared/soundtrackGraph";

export type { SoundtrackSilenceMode, SoundtrackSilenceWindow };

/** Client mirror of the server cue-sheet contract (utils/media/soundtrack.ts).
 * The workspace JSON document is canonical; this module only adapts it to the
 * timeline editor and to the shared mix graph. Server validation stays the
 * authority on save/render. */

export type MusicCueSource = "score" | "diegetic" | "ambience" | "sfx" | "dialogue" | "narration" | "silence";

export type MusicCue = {
  id: string;
  scene: string;
  sequence?: string;
  plannedStartSeconds: number;
  plannedEndSeconds: number;
  verifiedStartSeconds?: number;
  verifiedEndSeconds?: number;
  function: string;
  themeId?: string;
  source: MusicCueSource;
  composition: { assetId?: string; path?: string; version?: string; reused?: boolean };
  prompt?: string;
  assetInSeconds?: number;
  assetOutSeconds?: number;
  volumeDb?: number;
  /** Stereo pan/balance -1..1 (mono pan / stereo balance); omitted = source presentation. */
  pan?: number;
  /** Silence cues only: layers this intentional silence gates (default "music"). */
  silenceMode?: SoundtrackSilenceMode;
  fadeInSeconds?: number;
  fadeOutSeconds?: number;
  layer?: string;
  muted?: boolean;
  duckUnderDialogue?: boolean;
  approvalStatus: "proposed" | "approved" | "rejected";
  generationStatus: "not-needed" | "pending" | "generated" | "reused" | "failed";
};

export type MusicCueSheet = { version: 1; production: string; cues: MusicCue[] };

export const defaultLayers = ["narration", "dialogue", "ambience", "sfx", "diegetic", "score"] as const;

export function cueLayer(cue: MusicCue): string {
  if (cue.layer?.trim()) return cue.layer;
  switch (cue.source) {
    case "score": case "silence": return "score";
    case "diegetic": return "diegetic";
    case "ambience": return "ambience";
    case "dialogue": return "dialogue";
    case "narration": return "narration";
    case "sfx": return "sfx";
  }
}

/** Lane order: built-in layers first (stable workflow order), then custom
 * layer names in first-appearance order. No production-size limit. */
export function cueSheetLayers(sheet: MusicCueSheet): string[] {
  const layers = [...defaultLayers] as string[];
  for (const cue of sheet.cues) {
    const layer = cueLayer(cue);
    if (!layers.includes(layer)) layers.push(layer);
  }
  return layers;
}

export function cueDuration(cue: MusicCue): number {
  return Math.max(0, cue.plannedEndSeconds - cue.plannedStartSeconds);
}

export function sheetEndSeconds(sheet: MusicCueSheet): number {
  return sheet.cues.reduce((max, cue) => Math.max(max, cue.plannedEndSeconds, cue.verifiedEndSeconds ?? 0), 0);
}

export function validateCueSheet(sheet: MusicCueSheet): string[] {
  const errors: string[] = [];
  const ids = new Set<string>();
  for (const cue of sheet.cues) {
    if (!cue.id?.trim()) errors.push("cue sin id");
    else if (ids.has(cue.id)) errors.push(`id duplicado: ${cue.id}`);
    ids.add(cue.id);
    if (!cue.scene?.trim()) errors.push(`${cue.id}: escena requerida`);
    if (!(cue.plannedEndSeconds > cue.plannedStartSeconds) || cue.plannedStartSeconds < 0) errors.push(`${cue.id}: rango temporal inválido`);
    if (cue.source === "silence" && cue.composition?.path) errors.push(`${cue.id}: el silencio no referencia activo`);
    if (cue.assetOutSeconds !== undefined && cue.assetInSeconds !== undefined && cue.assetOutSeconds <= cue.assetInSeconds) errors.push(`${cue.id}: assetOut debe ser mayor que assetIn`);
    if (cue.pan !== undefined && (!Number.isFinite(cue.pan) || cue.pan < -1 || cue.pan > 1)) errors.push(`${cue.id}: pan fuera de rango -1..1`);
    if (cue.silenceMode !== undefined && cue.source === "silence" && !["all", "music", "ambience", "effects", "nonVoice"].includes(cue.silenceMode)) errors.push(`${cue.id}: silenceMode inválido`);
  }
  return errors;
}

export type CueAudibleOptions = { mutedLayers: ReadonlySet<string>; soloLayers: ReadonlySet<string> };

export function cueAudible(cue: MusicCue, options: CueAudibleOptions): boolean {
  if (cue.muted) return false;
  const layer = cueLayer(cue);
  if (options.mutedLayers.has(layer)) return false;
  if (options.soloLayers.size && !options.soloLayers.has(layer)) return false;
  return true;
}

const kindBySource: Record<Exclude<MusicCueSource, "silence">, SoundtrackGraphTrackKind> = {
  score: "music",
  diegetic: "diegetic",
  ambience: "ambience",
  sfx: "sfx",
  dialogue: "dialogue",
  narration: "narration",
};

/** Probed source facts the graph needs: duration and channel count. */
export type CueProbeInfo = { duration: number; channels: number };

/** Cues → mix tracks. Silence cues contribute no audio themselves (they
 * become gates via silenceWindowsFromSheet); rejected and path-less cues
 * are skipped. Each track carries its timeline window end so the graph
 * trims long assets to the cue window. */
export function cuesToMixTracks(
  sheet: MusicCueSheet,
  probes: ReadonlyMap<string, CueProbeInfo>,
  options: CueAudibleOptions,
): Array<SoundtrackGraphTrack & { cueId: string; path: string }> {
  const tracks: Array<SoundtrackGraphTrack & { cueId: string; path: string }> = [];
  for (const cue of sheet.cues) {
    if (cue.source === "silence" || cue.approvalStatus === "rejected") continue;
    const path = cue.composition?.path;
    if (!path) continue;
    if (!cueAudible(cue, options)) continue;
    const probe = probes.get(path);
    if (!probe) continue;
    tracks.push({
      cueId: cue.id,
      path,
      kind: kindBySource[cue.source],
      duration: probe.duration,
      channels: probe.channels,
      startSeconds: cue.plannedStartSeconds || undefined,
      endSeconds: cue.plannedEndSeconds,
      assetInSeconds: cue.assetInSeconds,
      assetOutSeconds: cue.assetOutSeconds,
      volumeDb: cue.volumeDb,
      pan: cue.pan,
      fadeInSeconds: cue.fadeInSeconds,
      fadeOutSeconds: cue.fadeOutSeconds,
      duckUnderDialogue: cue.duckUnderDialogue ?? cue.source === "score",
    });
  }
  return tracks;
}

/** Intentional-silence cues → gate windows. Default mode "music" withdraws
 * score/diegetic only (narration stays); a silence never mutes the whole
 * mix unless its mode explicitly says so. Caveat: "nonVoice" preserves
 * cue voices, but on conserved native audio it gates the entire native
 * track (baked dialogue is not separable) — see audio-mixing-mastering §7. */
export function silenceWindowsFromSheet(sheet: MusicCueSheet): SoundtrackSilenceWindow[] {
  return sheet.cues
    .filter(cue => cue.source === "silence" && cue.approvalStatus !== "rejected" && !cue.muted)
    .map(cue => ({
      startSeconds: cue.plannedStartSeconds,
      endSeconds: cue.plannedEndSeconds,
      mode: cue.silenceMode ?? "music",
    }));
}

export function emptyCueSheet(production: string): MusicCueSheet {
  return { version: 1, production: production.trim() || "untitled", cues: [] };
}

export function newCueId(sheet: MusicCueSheet): string {
  let n = sheet.cues.length + 1;
  while (sheet.cues.some(cue => cue.id === `cue-${String(n).padStart(3, "0")}`)) n++;
  return `cue-${String(n).padStart(3, "0")}`;
}
