/**
 * Shared FFmpeg filter-graph builder for soundtrack mixes (GF-MUS-4/4a).
 * Pure string construction used by both the server renderer
 * (renderSoundtrackMix) and the Soundtrack canvas node, so previews,
 * renders and qualifications all compose audio the same way.
 *
 * Inputs are assumed in order: optional base video first, then one audio
 * input per track. Callers probe durations and own file confinement.
 */

export type SoundtrackGraphTrackKind = "music" | "diegetic" | "ambience" | "sfx" | "dialogue" | "narration";

export type SoundtrackGraphTrack = {
  kind: SoundtrackGraphTrackKind;
  /** Full asset duration in seconds (probed by the caller). */
  duration: number;
  startSeconds?: number;
  assetInSeconds?: number;
  assetOutSeconds?: number;
  volumeDb?: number;
  fadeInSeconds?: number;
  fadeOutSeconds?: number;
  duckUnderDialogue?: boolean;
};

export type SoundtrackGraphInput = {
  hasVideo: boolean;
  preserveNativeAudio: boolean;
  tracks: SoundtrackGraphTrack[];
  loudnessTargetI?: number;
  loudnessTruePeakDb?: number;
};

function num(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

export function buildSoundtrackGraph(input: SoundtrackGraphInput): { segments: string[]; trackInputIndexes: number[] } {
  const segments: string[] = [];
  const trackInputIndexes = input.tracks.map((_, i) => (input.hasVideo ? i + 1 : i));
  const dialogueLabels: string[] = [];
  const ducked: Array<{ index: number; label: string }> = [];
  const plainLabels: string[] = [];
  input.tracks.forEach((track, i) => {
    const parts: string[] = [];
    const inPoint = track.assetInSeconds ?? 0;
    const outPoint = track.assetOutSeconds ?? track.duration;
    if (track.assetInSeconds !== undefined || track.assetOutSeconds !== undefined) {
      if (inPoint < 0 || outPoint <= inPoint || outPoint > track.duration + 0.05) {
        throw new Error(`SoundtrackMix: track ${i} trim outside asset`);
      }
      parts.push(`atrim=start=${num(inPoint)}:end=${num(outPoint)}`, "asetpts=PTS-STARTPTS");
    }
    const trimmedDuration = outPoint - inPoint;
    if (track.fadeInSeconds) parts.push(`afade=t=in:st=0:d=${num(track.fadeInSeconds)}`);
    if (track.fadeOutSeconds) {
      if (track.fadeOutSeconds >= trimmedDuration) throw new Error(`SoundtrackMix: fadeOut longer than track ${i}`);
      parts.push(`afade=t=out:st=${num(trimmedDuration - track.fadeOutSeconds)}:d=${num(track.fadeOutSeconds)}`);
    }
    if (track.volumeDb) parts.push(`volume=${num(track.volumeDb)}dB`);
    if (track.startSeconds) parts.push(`adelay=${Math.round(track.startSeconds * 1000)}:all=1`);
    parts.push("pan=stereo|c0=c0|c1=c0", "aresample=48000");
    const label = `t${i}`;
    segments.push(`[${trackInputIndexes[i]}:a]${parts.join(",")}[${label}]`);
    if (track.kind === "dialogue" || track.kind === "narration") dialogueLabels.push(label);
    else if (track.duckUnderDialogue) ducked.push({ index: i, label });
    else plainLabels.push(label);
  });
  const mixInputs: string[] = [];
  if (input.hasVideo && input.preserveNativeAudio !== false) {
    segments.push(`[0:a]pan=stereo|c0=c0|c1=c0,aresample=48000[native]`);
    mixInputs.push("native");
  }
  if (dialogueLabels.length) {
    if (dialogueLabels.length === 1) segments.push(`[${dialogueLabels[0]}]anull[dialogueRaw]`);
    else segments.push(`${dialogueLabels.map(l => `[${l}]`).join("")}amix=inputs=${dialogueLabels.length}:normalize=0[dialogueRaw]`);
    if (ducked.length) {
      const outs = ["dialogue", ...ducked.map(d => `sc${d.index}`)];
      segments.push(`[dialogueRaw]asplit=${outs.length}${outs.map(o => `[${o}]`).join("")}`);
      ducked.forEach(d => segments.push(`[${d.label}][sc${d.index}]sidechaincompress=threshold=0.02:ratio=4:attack=200:release=800:makeup=1[duck${d.index}]`));
    } else {
      segments.push(`[dialogueRaw]anull[dialogue]`);
    }
    mixInputs.push("dialogue", ...ducked.map(d => `duck${d.index}`));
  }
  mixInputs.push(...plainLabels);
  if (!mixInputs.length) throw new Error("SoundtrackMix: resulting mix would be empty");
  segments.push(`${mixInputs.map(l => `[${l}]`).join("")}amix=inputs=${mixInputs.length}:normalize=0:duration=longest[mix]`);
  if (input.loudnessTargetI !== undefined) {
    segments.push(`[mix]loudnorm=I=${num(input.loudnessTargetI)}:TP=${num(input.loudnessTruePeakDb ?? -1.5)}:LRA=11[mixed]`);
  } else {
    segments.push(`[mix]anull[mixed]`);
  }
  return { segments, trackInputIndexes };
}
