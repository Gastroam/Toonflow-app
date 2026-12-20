import { describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { buildFrameExtractPlan, parseRationalFps } from "./frameSequence";

const shot6Path = resolve(import.meta.dir, "../../../../data/assets/分镜包-20261220-1316/第06镜/白模视频.mp4");

describe("frameSequence", () => {
  test("parses rational fps and validates bounds", () => {
    expect(parseRationalFps("24/1")).toBe(24);
    expect(parseRationalFps("24000/1001")).toBeCloseTo(23.976, 2);
    expect(() => buildFrameExtractPlan({
      totalFrames: 48, fps: 24, width: 1280, height: 536,
      startFrame: 0, endFrame: 48, step: 2, outputDir: "frames",
    })).toThrow(/exceeds/);
  });

  test("extracts exactly 24 on-twos frames from a 48-frame 24fps source without interpolation or duplicates", () => {
    const tempDir = mkdtempSync(join(tmpdir(), "truman-frames-qual-"));
    try {
      const clip48 = join(tempDir, "clip48.mp4");
      const outDir = join(tempDir, "out");
      mkdirSync(outDir);

      // Create an isolated 48-frame 24fps clip from Shot 6 without touching the original
      execFileSync("ffmpeg", [
        "-v", "error", "-y", "-i", shot6Path, "-frames:v", "48", "-c:v", "libx264", "-pix_fmt", "yuv420p", clip48,
      ]);

      const probeRaw = execFileSync("ffprobe", [
        "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate,nb_frames", "-of", "json", clip48,
      ], { encoding: "utf8" });
      const stream = JSON.parse(probeRaw).streams[0];
      expect(Number(stream.nb_frames)).toBe(48);
      const fps = parseRationalFps(stream.r_frame_rate);
      expect(fps).toBe(24);

      const plan = buildFrameExtractPlan({
        totalFrames: 48,
        fps,
        width: stream.width,
        height: stream.height,
        startFrame: 0,
        endFrame: 47,
        step: 2,
        outputDir: "out",
        prefix: "s6",
      });

      expect(plan.frames).toHaveLength(24);
      expect(plan.frames[0]).toEqual({
        outputIndex: 1,
        sourceFrameIndex: 0,
        timestampSeconds: 0,
        path: "out/s6_0001.png",
      });
      expect(plan.frames[23]).toEqual({
        outputIndex: 24,
        sourceFrameIndex: 46,
        timestampSeconds: Number((46 / 24).toFixed(6)),
        path: "out/s6_0024.png",
      });

      // Execute exact FFmpeg select filter inside tempDir
      execFileSync("ffmpeg", [
        "-v", "error", "-y", "-i", "clip48.mp4",
        "-vf", plan.selectFilter,
        "-fps_mode", "passthrough",
        "-start_number", "1",
        plan.outputPattern,
      ], { cwd: tempDir });

      const files = readdirSync(outDir).sort();
      expect(files).toHaveLength(24);
      expect(files[0]).toBe("s6_0001.png");
      expect(files[23]).toBe("s6_0024.png");

      // Verify exact dimensions and uniqueness (no duplicated frames in motion)
      const hashes = new Set<string>();
      for (const file of files) {
        const full = join(outDir, file);
        const dims = execFileSync("ffprobe", [
          "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", full,
        ], { encoding: "utf8" }).trim();
        expect(dims).toBe(`${stream.width},${stream.height}`);
        hashes.add(createHash("sha256").update(readFileSync(full)).digest("hex"));
      }
      expect(hashes.size).toBe(24);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
