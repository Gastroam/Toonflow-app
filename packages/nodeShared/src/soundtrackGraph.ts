/**
 * Shared FFmpeg filter-graph builder for soundtrack mixes (GF-MUS-4/4a, CREATIVE-1a).
 * Pure string construction used by both the server renderer
 * (renderSoundtrackMix) and the Soundtrack canvas node, so previews,
 * renders and qualifications all compose audio the same way.
 *
 * Inputs are assumed in order: optional base video first, then one audio
 * input per track. Callers probe duration AND channel count per source and
 * own file confinement. Channel layout policy (CREATIVE-1a):
 * - mono sources are panned to stereo with an equal-power law (center by
 *   default, total power preserved — no involuntary gain change);
 * - stereo sources keep both channels; `pan` acts as balance (center is
 *   untouched, extremes attenuate the opposite channel to silence);
 * - multichannel sources are downmixed explicitly by FFmpeg's standard
 *   rematrix (`aformat=channel_layouts=stereo`), never by discarding
 *   channels arbitrarily; a per-cue pan on multichannel sources is applied
 *   as balance after the downmix.
 *
 * Every track is trimmed to its timeline window: the audible span is
 * min(assetOut-assetIn, endSeconds-startSeconds) so a long asset never
 * bleeds past its cue window and a short asset is never extended.
 * Silence windows gate only the layers their mode names (see
 * SoundtrackSilenceMode) with a short smooth ramp; they never mute the
 * whole mix indiscriminately.
 */

export type SoundtrackGraphTrackKind = "music" | "diegetic" | "ambience" | "sfx" | "dialogue" | "narration";

export type SoundtrackSilenceMode = "all" | "music" | "ambience" | "effects" | "nonVoice";

export type SoundtrackSilenceWindow = {
  startSeconds: number;
  endSeconds: number;
  mode: SoundtrackSilenceMode;
};

export type SoundtrackGraphTrack = {
  kind: SoundtrackGraphTrackKind;
  /** Full asset duration in seconds (probed by the caller). */
  duration: number;
  /** Probed channel count of the source (1=mono, 2=stereo, >2 multichannel). */
  channels?: number;
  startSeconds?: number;
  /** Timeline window end; when set, the track is trimmed to the window. */
  endSeconds?: number;
  assetInSeconds?: number;
  assetOutSeconds?: number;
  volumeDb?: number;
  fadeInSeconds?: number;
  fadeOutSeconds?: number;
  duckUnderDialogue?: boolean;
  /** -1 (left) .. 1 (right). Mono: pan law; stereo: balance. Default 0 = original presentation. */
  pan?: number;
};

export type SoundtrackGraphInput = {
  hasVideo: boolean;
  preserveNativeAudio: boolean;
  /** Whether the base video actually carries an audio stream (probed). */
  hasNativeAudio?: boolean;
  /** Probed channel count of the native audio, when present. */
  nativeChannels?: number;
  tracks: SoundtrackGraphTrack[];
  silenceWindows?: SoundtrackSilenceWindow[];
  loudnessTargetI?: number;
  loudnessTruePeakDb?: number;
};

function num(value: number): string {
  return String(Math.round(value * 1000) / 1000);
}

function clampPan(pan: number | undefined): number {
  if (pan === undefined) return 0;
  if (!Number.isFinite(pan)) throw new Error("SoundtrackMix: pan must be a finite number");
  return Math.max(-1, Math.min(1, pan));
}

/** Mono → stereo gains under an equal-power pan law (power preserved). */
function monoPanGains(pan: number): [number, number] {
  const angle = (pan + 1) * Math.PI / 4;
  return [Math.cos(angle), Math.sin(angle)];
}

/** Stereo balance gains: center untouched, extremes silence the opposite side. */
function stereoBalanceGains(pan: number): [number, number] {
  if (pan < 0) return [1, Math.cos(-pan * Math.PI / 2)];
  if (pan > 0) return [Math.cos(pan * Math.PI / 2), 1];
  return [1, 1];
}

function formatPanFilter(channels: number | undefined, pan: number): string {
  const count = channels ?? 2;
  if (count === 1) {
    const [left, right] = monoPanGains(pan);
    return `pan=stereo|c0=${num(left)}*c0|c1=${num(right)}*c0`;
  }
  if (count === 2) {
    if (pan === 0) return `anull`;
    const [left, right] = stereoBalanceGains(pan);
    return `pan=stereo|c0=${num(left)}*c0|c1=${num(right)}*c1`;
  }
  // Multichannel: explicit standard downmix to stereo, then balance.
  const downmix = "aformat=channel_layouts=stereo";
  if (pan === 0) return downmix;
  const [left, right] = stereoBalanceGains(pan);
  return `${downmix},pan=stereo|c0=${num(left)}*c0|c1=${num(right)}*c1`;
}

const silenceRampSeconds = 0.05;

function silenceGateFilter(window: SoundtrackSilenceWindow): string {
  const start = num(window.startSeconds);
  const end = num(window.endSeconds);
  const ramp = silenceRampSeconds;
  const clamp01 = (expr: string) => `max(0\\,min(1\\,${expr}))`;
  // Gain 1 outside, smooth 50 ms ramps at both edges, 0 inside the window.
  const expr = `if(lt(t\\,${start})\\,${clamp01(`(${start}-t)/${ramp}`)}\\,if(gt(t\\,${end})\\,${clamp01(`(t-${end}+${ramp})/${ramp}`)}\\,${clamp01(`(t-${end}+${ramp})/${ramp}`)}))`;
  return `volume=volume='${expr}':eval=frame`;
}

function silenceAffectsKind(mode: SoundtrackSilenceMode, kind: SoundtrackGraphTrackKind): boolean {
  switch (mode) {
    case "all": return true;
    case "music": return kind === "music" || kind === "diegetic";
    case "ambience": return kind === "ambience";
    case "effects": return kind === "sfx" || kind === "diegetic";
    case "nonVoice": return kind !== "dialogue" && kind !== "narration";
  }
}

export function buildSoundtrackGraph(input: SoundtrackGraphInput): { segments: string[]; trackInputIndexes: number[] } {
  const segments: string[] = [];
  const trackInputIndexes = input.tracks.map((_, i) => (input.hasVideo ? i + 1 : i));
  const dialogueLabels: string[] = [];
  const ducked: Array<{ index: number; label: string; endSeconds: number }> = [];
  const plainLabels: string[] = [];
  const windows = (input.silenceWindows ?? []).filter(window => window.endSeconds > window.startSeconds);
  input.tracks.forEach((track, i) => {
    const parts: string[] = [];
    const inPoint = track.assetInSeconds ?? 0;
    let outPoint = track.assetOutSeconds ?? track.duration;
    if (inPoint < 0 || outPoint <= inPoint || outPoint > track.duration + 0.05) {
      throw new Error(`SoundtrackMix: track ${i} trim outside asset`);
    }
    const startSeconds = track.startSeconds ?? 0;
    if (track.endSeconds !== undefined) {
      const windowDuration = track.endSeconds - startSeconds;
      if (windowDuration <= 0) throw new Error(`SoundtrackMix: track ${i} window end must be after start`);
      outPoint = Math.min(outPoint, inPoint + windowDuration);
    }
    // Always trim explicitly so the audible span matches the cue window,
    // even when assetOutSeconds is absent on a long asset.
    parts.push(`atrim=start=${num(inPoint)}:end=${num(outPoint)}`, "asetpts=PTS-STARTPTS");
    const trimmedDuration = outPoint - inPoint;
    if (track.fadeInSeconds) parts.push(`afade=t=in:st=0:d=${num(track.fadeInSeconds)}`);
    if (track.fadeOutSeconds) {
      if (track.fadeOutSeconds >= trimmedDuration) throw new Error(`SoundtrackMix: fadeOut longer than track ${i}`);
      parts.push(`afade=t=out:st=${num(trimmedDuration - track.fadeOutSeconds)}:d=${num(track.fadeOutSeconds)}`);
    }
    if (track.volumeDb) parts.push(`volume=${num(track.volumeDb)}dB`);
    if (track.startSeconds) parts.push(`adelay=${Math.round(track.startSeconds * 1000)}:all=1`);
    for (const window of windows) {
      if (silenceAffectsKind(window.mode, track.kind)) parts.push(silenceGateFilter(window));
    }
    parts.push(formatPanFilter(track.channels, clampPan(track.pan)), "aresample=48000");
    const label = `t${i}`;
    segments.push(`[${trackInputIndexes[i]}:a]${parts.join(",")}[${label}]`);
    if (track.kind === "dialogue" || track.kind === "narration") dialogueLabels.push(label);
    else if (track.duckUnderDialogue) ducked.push({ index: i, label, endSeconds: startSeconds + trimmedDuration });
    else plainLabels.push(label);
  });
  const mixInputs: string[] = [];
  const hasNativeAudio = input.hasVideo && input.hasNativeAudio !== false;
  if (hasNativeAudio && input.preserveNativeAudio !== false) {
    const nativeParts = [formatPanFilter(input.nativeChannels, 0)];
    for (const window of windows) {
      // Native audio counts as already-rendered sound: only a full
      // silence or a non-voice silence gates it. IMPORTANT: nonVoice on
      // native audio silences the WHOLE native track, including any
      // baked-in dialogue — voices inside a native track are not
      // separable, so nonVoice never promises to preserve them.
      if (window.mode === "all" || window.mode === "nonVoice") nativeParts.push(silenceGateFilter(window));
    }
    nativeParts.push("aresample=48000");
    segments.push(`[0:a]${nativeParts.join(",")}[native]`);
    mixInputs.push("native");
  }
  if (dialogueLabels.length) {
    if (dialogueLabels.length === 1) segments.push(`[${dialogueLabels[0]}]anull[dialogueRaw]`);
    else segments.push(`${dialogueLabels.map(l => `[${l}]`).join("")}amix=inputs=${dialogueLabels.length}:normalize=0[dialogueRaw]`);
    if (ducked.length) {
      const outs = ["dialogue", ...ducked.map(d => `sc${d.index}`)];
      segments.push(`[dialogueRaw]asplit=${outs.length}${outs.map(o => `[${o}]`).join("")}`);
      // Extend ONLY the sidechain control signal (silence) to each ducked
      // track's own end: sidechaincompress stops when its control input
      // ends, which would otherwise truncate longer music at the end of
      // the voice. The dialogue bus itself is never padded or trimmed, so
      // narration and master durations are unchanged when voice is
      // shorter, and gain recovers (silence control) after the voice.
      ducked.forEach(d => {
        segments.push(`[sc${d.index}]apad,atrim=end=${num(d.endSeconds)}[scp${d.index}]`);
        segments.push(`[${d.label}][scp${d.index}]sidechaincompress=threshold=0.02:ratio=4:attack=200:release=800:makeup=1[duck${d.index}]`);
      });
    } else {
      segments.push(`[dialogueRaw]anull[dialogue]`);
    }
    mixInputs.push("dialogue", ...ducked.map(d => `duck${d.index}`));
  } else {
    // No dialogue/narration: duck-flagged tracks play normally (never dropped).
    mixInputs.push(...ducked.map(d => d.label));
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
