import { mkdir, rm } from "@toonflow/file";
import { dirname } from "node:path";
import { createWorkspaceFfmpeg } from "@/utils/ffmpeg";
import { lockWorkspaceFiles, resolveWorkspacePath } from "@/utils/workspace/files";

/**
 * GF-MUS-4: cinematic soundtrack production contract.
 *
 * Creative direction (themes, leitmotifs, bible) lives in project documents;
 * the cue sheet below is the production registry that links storyboard
 * timing to real assets. Flow Music generation itself stays in the existing
 * audio node/provider path — this module never calls a provider, sends no
 * generation and spends nothing. Mixing runs locally through FFmpeg.
 */

export type MusicCueSource = "score" | "diegetic" | "ambience" | "sfx" | "dialogue" | "narration" | "silence";

export type MusicCue = {
  /** Stable identifier, unique within the sheet; renames of scenes must reuse it. */
  id: string;
  scene: string;
  sequence?: string;
  /** Planned timeline position (from storyboard/edit plan). */
  plannedStartSeconds: number;
  plannedEndSeconds: number;
  /** Verified position measured on the real media file, when known. Distinct from planned. */
  verifiedStartSeconds?: number;
  verifiedEndSeconds?: number;
  /** Narrative function: what the cue does in the story, in words. */
  function: string;
  themeId?: string;
  source: MusicCueSource;
  composition: {
    assetId?: string;
    /** Workspace-relative path of the approved original asset. */
    path?: string;
    version?: string;
    reused?: boolean;
  };
  prompt?: string;
  /** Entry/exit points inside the asset, in seconds. */
  assetInSeconds?: number;
  assetOutSeconds?: number;
  volumeDb?: number;
  fadeInSeconds?: number;
  fadeOutSeconds?: number;
  /** Name of the mix layer this cue belongs to (overlapping layers are allowed). */
  layer?: string;
  approvalStatus: "proposed" | "approved" | "rejected";
  generationStatus: "not-needed" | "pending" | "generated" | "reused" | "failed";
};

export type MusicCueSheet = {
  version: 1;
  production: string;
  cues: MusicCue[];
};

export type SoundtrackAssetStatus = "candidate" | "adopted" | "discarded";

/** Registry entry for one generated/imported composition file. The workspace
 * file library remains the storage; this record is the cue sheet's view of it. */
export type SoundtrackAsset = {
  assetId: string;
  version: string;
  path: string;
  provider?: string;
  model?: string;
  prompt?: string;
  requestedSeconds?: number;
  effectiveSeconds?: number;
  sha256?: string;
  status: SoundtrackAssetStatus;
};

function invalid(message: string): never {
  throw Object.assign(new Error(message), { status: 400 });
}

function finiteNumber(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isFinite(value)) invalid(`MusicCueSheet: ${field} must be a finite number`);
  return value as number;
}

/** Validate an untrusted cue-sheet document (workspace JSON written by the
 * agent/user). Timing edits are allowed without touching assets; silence
 * cues must carry no asset path. No cue count limit is imposed. */
export function validateMusicCueSheet(value: unknown): MusicCueSheet {
  if (!value || typeof value !== "object" || Array.isArray(value)) invalid("MusicCueSheet: document must be an object");
  const sheet = value as Record<string, unknown>;
  if (sheet.version !== 1) invalid("MusicCueSheet: version must be 1");
  if (typeof sheet.production !== "string" || !sheet.production.trim()) invalid("MusicCueSheet: production is required");
  if (!Array.isArray(sheet.cues)) invalid("MusicCueSheet: cues must be an array");
  const ids = new Set<string>();
  const cues = sheet.cues.map((raw, index) => {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) invalid(`MusicCueSheet: cues[${index}] must be an object`);
    const cue = raw as Record<string, unknown>;
    const id = cue.id;
    if (typeof id !== "string" || !id.trim()) invalid(`MusicCueSheet: cues[${index}].id is required`);
    if (ids.has(id)) invalid(`MusicCueSheet: duplicate cue id ${id}`);
    ids.add(id);
    if (typeof cue.scene !== "string" || !cue.scene.trim()) invalid(`MusicCueSheet: cue ${id} scene is required`);
    const start = finiteNumber(cue.plannedStartSeconds, `cue ${id} plannedStartSeconds`);
    const end = finiteNumber(cue.plannedEndSeconds, `cue ${id} plannedEndSeconds`);
    if (start < 0 || end <= start) invalid(`MusicCueSheet: cue ${id} end must be after start`);
    const sources: MusicCueSource[] = ["score", "diegetic", "ambience", "sfx", "dialogue", "narration", "silence"];
    if (!sources.includes(cue.source as MusicCueSource)) invalid(`MusicCueSheet: cue ${id} source is invalid`);
    const composition = (cue.composition && typeof cue.composition === "object" && !Array.isArray(cue.composition)
      ? cue.composition as Record<string, unknown> : {});
    if (cue.source === "silence" && composition.path) invalid(`MusicCueSheet: silence cue ${id} must not reference an asset`);
    const assetIn = cue.assetInSeconds === undefined ? undefined : finiteNumber(cue.assetInSeconds, `cue ${id} assetInSeconds`);
    const assetOut = cue.assetOutSeconds === undefined ? undefined : finiteNumber(cue.assetOutSeconds, `cue ${id} assetOutSeconds`);
    if (assetIn !== undefined && assetIn < 0) invalid(`MusicCueSheet: cue ${id} assetInSeconds must be >= 0`);
    if (assetOut !== undefined && assetIn !== undefined && assetOut <= assetIn) invalid(`MusicCueSheet: cue ${id} assetOutSeconds must be after assetInSeconds`);
    if (!["proposed", "approved", "rejected"].includes(String(cue.approvalStatus))) invalid(`MusicCueSheet: cue ${id} approvalStatus is invalid`);
    if (!["not-needed", "pending", "generated", "reused", "failed"].includes(String(cue.generationStatus))) invalid(`MusicCueSheet: cue ${id} generationStatus is invalid`);
    return {
      ...cue,
      id, plannedStartSeconds: start, plannedEndSeconds: end,
    } as unknown as MusicCue;
  });
  return { version: 1, production: sheet.production, cues };
}

export type SoundtrackMixTrackKind = "music" | "diegetic" | "ambience" | "sfx" | "dialogue" | "narration";

export type SoundtrackMixTrack = {
  /** Workspace-relative audio file (approved originals are read, never overwritten). */
  path: string;
  kind: SoundtrackMixTrackKind;
  /** Timeline placement of the track entry, in seconds. */
  startSeconds?: number;
  assetInSeconds?: number;
  assetOutSeconds?: number;
  volumeDb?: number;
  fadeInSeconds?: number;
  fadeOutSeconds?: number;
  /** Duck this track under the dialogue/narration bus (sidechain). */
  duckUnderDialogue?: boolean;
};

export type SoundtrackMixSpec = {
  /** Optional video whose picture (and, by default, native audio) is preserved. */
  videoPath?: string;
  preserveNativeAudio?: boolean;
  tracks: SoundtrackMixTrack[];
  /** Integrated loudness target (LUFS I) chosen for the delivery format; omitted = no loudnorm. */
  loudnessTargetI?: number;
  loudnessTruePeakDb?: number;
  /** Workspace-relative derived output; existing files are overwritten by explicit render only. */
  outputPath: string;
};

function num(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

async function probeDuration(command: { ffprobe: (path: string, cb: (err: Error | null, data: { format?: { duration?: string } }) => void) => unknown }, path: string): Promise<number> {
  const data = await new Promise<{ format?: { duration?: string } }>((resolve, reject) =>
    command.ffprobe(path, (err, result) => err ? reject(err) : resolve(result)));
  const duration = Number(data.format?.duration);
  if (!Number.isFinite(duration) || duration <= 0) invalid(`Cannot probe duration of ${path}`);
  return duration;
}

/**
 * Render a soundtrack mix locally with FFmpeg: per-track trim/volume/fades,
 * placement, optional sidechain ducking under dialogue, bus mix, and
 * optional loudnorm for the chosen delivery target. Derived outputs only —
 * source assets are opened read-only. Native video audio is preserved
 * unless preserveNativeAudio is explicitly false.
 */
export async function renderSoundtrackMix(cwd: string, spec: SoundtrackMixSpec, signal?: AbortSignal): Promise<{ outputPath: string }> {
  signal?.throwIfAborted();
  if (!spec.tracks.length && !spec.videoPath) invalid("SoundtrackMix: provide at least one track or a video");
  const factory = await createWorkspaceFfmpeg(cwd, signal);
  const command = factory();
  const video = spec.videoPath ? (await resolveWorkspacePath(cwd, spec.videoPath)).path : undefined;
  const tracks = await Promise.all(spec.tracks.map(async track => ({
    track,
    path: (await resolveWorkspacePath(cwd, track.path)).path,
    duration: await probeDuration(factory as never, (await resolveWorkspacePath(cwd, track.path)).path),
  })));
  const output = (await resolveWorkspacePath(cwd, spec.outputPath, true)).path;
  const release = lockWorkspaceFiles([output, ...tracks.map(t => t.path), ...(video ? [video] : [])]);
  try {
    signal?.throwIfAborted();
    if (video) command.input(video);
    for (const { path } of tracks) command.input(path);
    const inputIndex = (i: number) => (video ? i + 1 : i);
    const segments: string[] = [];
    const dialogueLabels: string[] = [];
    const ducked: Array<{ index: number; label: string }> = [];
    const plainLabels: string[] = [];
    tracks.forEach(({ track, duration }, i) => {
      const parts: string[] = [];
      const inPoint = track.assetInSeconds ?? 0;
      const outPoint = track.assetOutSeconds ?? duration;
      if (track.assetInSeconds !== undefined || track.assetOutSeconds !== undefined) {
        if (inPoint < 0 || outPoint <= inPoint || outPoint > duration + 0.05) invalid(`SoundtrackMix: track ${track.path} trim outside asset`);
        parts.push(`atrim=start=${num(inPoint)}:end=${num(outPoint)}`, "asetpts=PTS-STARTPTS");
      }
      const trimmedDuration = outPoint - inPoint;
      if (track.fadeInSeconds) parts.push(`afade=t=in:st=0:d=${num(track.fadeInSeconds)}`);
      if (track.fadeOutSeconds) {
        if (track.fadeOutSeconds >= trimmedDuration) invalid(`SoundtrackMix: fadeOut longer than track ${track.path}`);
        parts.push(`afade=t=out:st=${num(trimmedDuration - track.fadeOutSeconds)}:d=${num(track.fadeOutSeconds)}`);
      }
      if (track.volumeDb) parts.push(`volume=${num(track.volumeDb)}dB`);
      if (track.startSeconds) parts.push(`adelay=${Math.round(track.startSeconds * 1000)}:all=1`);
      parts.push("pan=stereo|c0=c0|c1=c0", "aresample=48000");
      const label = `t${i}`;
      segments.push(`[${inputIndex(i)}:a]${parts.join(",")}[${label}]`);
      if (track.kind === "dialogue" || track.kind === "narration") dialogueLabels.push(label);
      else if (track.duckUnderDialogue) ducked.push({ index: i, label });
      else plainLabels.push(label);
    });
    const mixInputs: string[] = [];
    if (video && spec.preserveNativeAudio !== false) {
      segments.push(`[0:a]pan=stereo|c0=c0|c1=c0,aresample=48000[native]`);
      mixInputs.push("native");
    }
    if (dialogueLabels.length) {
      if (dialogueLabels.length === 1) segments.push(`[${dialogueLabels[0]}]anull[dialogueRaw]`);
      else segments.push(`${dialogueLabels.map(l => `[${l}]`).join("")}amix=inputs=${dialogueLabels.length}:normalize=0[dialogueRaw]`);
      if (ducked.length) {
        // One asplit keeps an untapped dialogue copy for the final mix.
        const outs = ["dialogue", ...ducked.map(d => `sc${d.index}`)];
        segments.push(`[dialogueRaw]asplit=${outs.length}${outs.map(o => `[${o}]`).join("")}`);
        ducked.forEach(d => segments.push(`[${d.label}][sc${d.index}]sidechaincompress=threshold=0.02:ratio=4:attack=200:release=800:makeup=1[duck${d.index}]`));
      } else {
        segments.push(`[dialogueRaw]anull[dialogue]`);
      }
      mixInputs.push("dialogue", ...ducked.map(d => `duck${d.index}`));
    }
    mixInputs.push(...plainLabels);
    if (!mixInputs.length) invalid("SoundtrackMix: resulting mix would be empty");
    segments.push(`${mixInputs.map(l => `[${l}]`).join("")}amix=inputs=${mixInputs.length}:normalize=0:duration=longest[mix]`);
    if (spec.loudnessTargetI !== undefined) {
      segments.push(`[mix]loudnorm=I=${num(spec.loudnessTargetI)}:TP=${num(spec.loudnessTruePeakDb ?? -1.5)}:LRA=11[mixed]`);
    } else {
      segments.push(`[mix]anull[mixed]`);
    }
    command.complexFilter(segments.join(";"));
    await mkdir(dirname(output), { recursive: true });
    const run = async (cmd: typeof command, target: string) => {
      const stderrTail: string[] = [];
      cmd.on("stderr", (line: string) => { stderrTail.push(line); if (stderrTail.length > 20) stderrTail.shift(); });
      await new Promise<void>((resolve, reject) => {
        cmd.save(target).on("error", (error: Error) => reject(new Error(`${error.message} :: ${stderrTail.join(" | ").slice(-600)}`))).on("end", () => resolve());
      });
    };
    if (!video) {
      command.map("[mixed]");
      command.audioCodec(output.endsWith(".mp3") ? "libmp3lame" : "aac");
      await run(command, output);
    } else {
      // fluent-ffmpeg map() always brackets its argument (filter labels only),
      // so a copied video stream cannot be mapped in the filtered pass.
      // Render the mix audio-only first, then remux video copy + mixed audio.
      const mixedAudio = `${output}.mix.m4a`;
      try {
        command.map("[mixed]").audioCodec("aac");
        await run(command, mixedAudio);
        signal?.throwIfAborted();
        const remux = factory();
        remux.input(video).input(mixedAudio);
        remux.outputOption("-map", "0:v", "-map", "1:a");
        remux.videoCodec("copy").audioCodec("copy");
        await run(remux, output);
      } finally {
        await rm(mixedAudio, { force: true }).catch(() => {});
      }
    }
    return { outputPath: output };
  } finally {
    release();
  }
}
