export interface FrameExtractInput {
  totalFrames?: number;
  fps: number;
  avgFps?: number;
  width: number;
  height: number;
  startFrame?: number;
  endFrame?: number;
  step?: number;
  maxFrames?: number;
  outputDir: string;
  prefix?: string;
}

export interface ExtractedFrameEntry {
  outputIndex: number;
  sourceFrameIndex: number;
  timestampSeconds: number;
  path: string;
}

export interface FrameExtractPlan {
  startFrame: number;
  endFrame: number;
  step: number;
  width: number;
  height: number;
  fps: number;
  prefix: string;
  cleanDir: string;
  selectFilter: string;
  outputPattern: string;
  frames: ExtractedFrameEntry[];
}

export function parseRationalFps(rate: string | undefined): number {
  if (!rate) throw new Error("Missing video frame rate from ffprobe.");
  const parts = rate.split("/");
  if (parts.length === 2) {
    const num = Number(parts[0]);
    const den = Number(parts[1]);
    if (Number.isFinite(num) && Number.isFinite(den) && den > 0 && num > 0) {
      return num / den;
    }
  }
  const direct = Number(rate);
  if (Number.isFinite(direct) && direct > 0) return direct;
  throw new Error(`Invalid frame rate from ffprobe: ${rate}`);
}

/**
 * Verifies that the stream has a consistent constant frame rate (r_frame_rate vs avg_frame_rate)
 * before allowing deterministic frameIdx / fps timestamp mapping.
 */
export function assertVerifiedCfr(fps: number, avgFps: number | undefined): void {
  if (!Number.isFinite(fps) || fps <= 0) {
    throw new Error("Invalid source fps.");
  }
  if (avgFps === undefined || !Number.isFinite(avgFps) || avgFps <= 0) {
    throw new Error("Cannot verify constant frame rate: avg_frame_rate is missing or invalid.");
  }
  const relativeDiff = Math.abs(fps - avgFps) / fps;
  if (relativeDiff > 0.005) {
    throw new Error(
      `Variable or unverified frame rate detected (r_frame_rate=${fps.toFixed(4)}, avg_frame_rate=${avgFps.toFixed(4)}); timestamp mapping by frame index is rejected.`,
    );
  }
}

export function buildFrameExtractPlan(input: FrameExtractInput): FrameExtractPlan {
  const { fps, avgFps, width, height, outputDir } = input;
  assertVerifiedCfr(fps, avgFps);
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) {
    throw new Error("Invalid source video dimensions.");
  }

  const startFrame = input.startFrame ?? 0;
  const step = input.step ?? 1;
  const maxFrames = input.maxFrames ?? 120;
  if (!Number.isInteger(startFrame) || startFrame < 0) throw new Error("startFrame must be >= 0.");
  if (!Number.isInteger(step) || step < 1 || step > 24) throw new Error("step must be between 1 and 24.");
  if (!Number.isInteger(maxFrames) || maxFrames < 1 || maxFrames > 600) {
    throw new Error("maxFrames must be between 1 and 600.");
  }

  const defaultEnd = input.totalFrames && input.totalFrames > 0 ? input.totalFrames - 1 : startFrame;
  const endFrame = input.endFrame ?? defaultEnd;
  if (!Number.isInteger(endFrame) || endFrame < startFrame) {
    throw new Error("endFrame must be >= startFrame.");
  }
  if (input.totalFrames && input.totalFrames > 0 && endFrame >= input.totalFrames) {
    throw new Error(`endFrame (${endFrame}) exceeds source frame count (${input.totalFrames}).`);
  }

  const cleanDir = outputDir.replace(/\/+$/, "");
  if (!cleanDir || cleanDir.startsWith("/") || cleanDir.includes("..")) {
    throw new Error("outputDir must be a relative workspace directory.");
  }
  const prefix = (input.prefix ?? "frame").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!prefix) throw new Error("prefix must contain alphanumeric characters.");

  const frames: ExtractedFrameEntry[] = [];
  let outputIndex = 1;
  for (let frameIdx = startFrame; frameIdx <= endFrame; frameIdx += step) {
    if (frames.length >= maxFrames) {
      throw new Error(`Extraction exceeds maxFrames cap (${maxFrames}). Narrow the frame range or increase step.`);
    }
    frames.push({
      outputIndex,
      sourceFrameIndex: frameIdx,
      timestampSeconds: Number((frameIdx / fps).toFixed(6)),
      path: `${cleanDir}/${prefix}_${String(outputIndex).padStart(4, "0")}.png`,
    });
    outputIndex++;
  }

  if (!frames.length) {
    throw new Error("Frame selection produced 0 frames.");
  }

  const selectFilter = `select='between(n\\,${startFrame}\\,${endFrame})*not(mod(n-${startFrame}\\,${step}))'`;
  const outputPattern = `${cleanDir}/${prefix}_%04d.png`;

  return {
    startFrame,
    endFrame,
    step,
    width,
    height,
    fps,
    prefix,
    cleanDir,
    selectFilter,
    outputPattern,
    frames,
  };
}
