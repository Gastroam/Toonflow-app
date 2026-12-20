import { describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createFfmpeg } from "@toonflow/ffmpeg";
import { executeRemoteFfmpeg } from "@toonflow/ffmpeg/remote";
import plugin from "./index";
import { assertVerifiedCfr, buildFrameExtractPlan, parseRationalFps } from "./frameSequence";

const shot6Path = resolve(import.meta.dir, "../../../../data/assets/分镜包-20261220-1316/第06镜/白模视频.mp4");

async function createNativeFfmpegTool(cwd: string) {
  const factory = createFfmpeg(cwd);
  type ExecArgs = Parameters<typeof executeRemoteFfmpeg>;
  const tools = await plugin.createTools({
    cwd,
    config: {},
    executeFfmpeg: (request: ExecArgs[1], emit: ExecArgs[2], signal: ExecArgs[3]) =>
      executeRemoteFfmpeg(factory, request, emit, signal),
  } as unknown as Parameters<typeof plugin.createTools>[0]);
  const extractTool = tools.find((t: { name: string }) => t.name === "extractFrames");
  if (!extractTool) throw new Error("extractFrames tool not registered");
  return extractTool;
}

describe("frameSequence & extractFrames native tool", () => {
  test("parses rational fps, enforces CFR, and validates bounds", () => {
    expect(parseRationalFps("24/1")).toBe(24);
    expect(parseRationalFps("24000/1001")).toBeCloseTo(23.976, 2);
    expect(() => assertVerifiedCfr(24, 19.5)).toThrow(/Variable or unverified frame rate/);
    expect(() => assertVerifiedCfr(24, undefined)).toThrow(/avg_frame_rate/);
    expect(() => buildFrameExtractPlan({
      totalFrames: 48, fps: 24, avgFps: 24, width: 160, height: 90,
      startFrame: 0, endFrame: 48, step: 2, outputDir: "frames",
    })).toThrow(/exceeds/);
  });

  test("qualifies registered extractFrames tool via ToonFlow native FFmpeg execution on synthetic 48f 24fps clip", async () => {
    const tempDir = mkdtempSync(join(tmpdir(), "truman-native-ffmpeg-"));
    try {
      const clip48 = join(tempDir, "synthetic48.mp4");
      const outDir = join(tempDir, "frames");
      mkdirSync(outDir);

      // Clean-checkout-compatible synthetic 48-frame 24fps CFR clip
      execFileSync("ffmpeg", [
        "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=160x90:rate=24:duration=2",
        "-c:v", "libx264", "-pix_fmt", "yuv420p", clip48,
      ]);

      const extractTool = await createNativeFfmpegTool(tempDir);
      const result = await extractTool.execute("call-1", {
        path: "synthetic48.mp4",
        outputDir: "frames",
        prefix: "syn",
        startFrame: 0,
        endFrame: 47,
        step: 2,
      }, new AbortController().signal, undefined, {} as never);

      const details = result.details as {
        extractedCount: number;
        width: number;
        height: number;
        fps: number;
        frames: Array<{ outputIndex: number; sourceFrameIndex: number; timestampSeconds: number; path: string }>;
      };

      expect(details.extractedCount).toBe(24);
      expect(details.width).toBe(160);
      expect(details.height).toBe(90);
      expect(details.fps).toBe(24);
      expect(details.frames).toHaveLength(24);
      expect(details.frames[0]).toEqual({ outputIndex: 1, sourceFrameIndex: 0, timestampSeconds: 0, path: "frames/syn_0001.png" });
      expect(details.frames[23]).toEqual({ outputIndex: 24, sourceFrameIndex: 46, timestampSeconds: Number((46 / 24).toFixed(6)), path: "frames/syn_0024.png" });

      const diskFiles = readdirSync(outDir).sort();
      expect(diskFiles).toHaveLength(24);
      const hashes = new Set(diskFiles.map(f => createHash("sha256").update(readFileSync(join(outDir, f))).digest("hex")));
      expect(hashes.size).toBe(24);

      // Stale-file protection: re-running into the same directory with same prefix must reject
      await expect(extractTool.execute("call-2", {
        path: "synthetic48.mp4",
        outputDir: "frames",
        prefix: "syn",
        startFrame: 0,
        endFrame: 47,
        step: 2,
      }, new AbortController().signal, undefined, {} as never)).rejects.toThrow(/已存在同前缀序列帧/);

      // Cancellation: aborted signal must reject and not return a manifest
      const cancelledDir = join(tempDir, "cancelled");
      mkdirSync(cancelledDir);
      const ac = new AbortController();
      ac.abort(new Error("User cancelled"));
      await expect(extractTool.execute("call-3", {
        path: "synthetic48.mp4",
        outputDir: "cancelled",
        prefix: "syn",
      }, ac.signal, undefined, {} as never)).rejects.toThrow();
      expect(readdirSync(cancelledDir)).toHaveLength(0);

      // Missing outputDir must reject cleanly
      await expect(extractTool.execute("call-4", {
        path: "synthetic48.mp4",
        outputDir: "doesNotExist",
        prefix: "syn",
      }, new AbortController().signal, undefined, {} as never)).rejects.toThrow(/输出目录不存在/);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  test.if(existsSync(shot6Path))("optional local qualification: Shot 6 48f interval via native extractFrames", async () => {
    const tempDir = mkdtempSync(join(tmpdir(), "truman-shot6-qual-"));
    try {
      const clip48 = join(tempDir, "shot6_48.mp4");
      mkdirSync(join(tempDir, "out"));
      execFileSync("ffmpeg", [
        "-v", "error", "-y", "-i", shot6Path, "-frames:v", "48", "-c:v", "libx264", "-pix_fmt", "yuv420p", clip48,
      ]);
      const extractTool = await createNativeFfmpegTool(tempDir);
      const res = await extractTool.execute("qual-1", {
        path: "shot6_48.mp4",
        outputDir: "out",
        prefix: "s6",
        startFrame: 0,
        endFrame: 47,
        step: 2,
      }, new AbortController().signal, undefined, {} as never);
      const details = res.details as { extractedCount: number; width: number; height: number };
      expect(details.extractedCount).toBe(24);
      expect(details.width).toBe(1280);
      expect(details.height).toBe(536);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
