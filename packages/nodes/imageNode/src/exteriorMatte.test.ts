import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { extractExteriorMatte } from "./exteriorMatte";

const ffmpegPath = "ffmpeg";
const ffprobePath = "ffprobe";
const pilotRefDir = resolve(import.meta.dir, "../../../../data/workspaces/animeFbf1aPilot");

function decodeImageRgba(imagePath: string) {
  const probeRaw = execFileSync(ffprobePath, [
    "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", imagePath,
  ], { encoding: "utf8" }).trim();
  const [wStr, hStr] = probeRaw.split(",");
  const width = Number(wStr);
  const height = Number(hStr);
  const raw = execFileSync(ffmpegPath, [
    "-v", "error", "-i", imagePath, "-f", "rawvideo", "-pix_fmt", "rgba", "pipe:1",
  ], { maxBuffer: 64 * 1024 * 1024 });
  return { data: new Uint8ClampedArray(raw), width, height };
}

describe("extractExteriorMatte", () => {
  test("preserves enclosed interior whites while clearing exterior white background", () => {
    const width = 40;
    const height = 40;
    const buf = new Uint8ClampedArray(width * height * 4);
    buf.fill(255); // White background & interior

    // Draw dark outline box (10..29, 10..29) enclosing white interior
    for (let y = 10; y <= 29; y++) {
      for (let x = 10; x <= 29; x++) {
        if (x === 10 || x === 29 || y === 10 || y === 29) {
          const i = (y * width + x) * 4;
          buf[i] = 20; buf[i + 1] = 20; buf[i + 2] = 20; buf[i + 3] = 255;
        }
      }
    }
    // Add antialiased grey pixel outside outline at (9, 15)
    const aaIdx = (15 * width + 9) * 4;
    buf[aaIdx] = 212; buf[aaIdx + 1] = 212; buf[aaIdx + 2] = 212; buf[aaIdx + 3] = 255;

    const result = extractExteriorMatte(buf, width, height, { tolerance: 32, featherBand: 24 });
    expect(result.width).toBe(width);
    expect(result.height).toBe(height);
    // Exterior corner is transparent
    expect(result.data[3]).toBe(0);
    // Interior white at (20, 20) is preserved opaque
    const centerAlpha = result.data[(20 * width + 20) * 4 + 3];
    expect(centerAlpha).toBe(255);
    // Antialiased edge pixel has partial alpha
    expect(result.data[aaIdx + 3]).toBeGreaterThan(0);
    expect(result.data[aaIdx + 3]).toBeLessThan(255);
    expect(result.metrics.bbox).toEqual({ xMin: 9, yMin: 10, xMax: 29, yMax: 29, width: 21, height: 20 });
  });

  test("rejects small or unsuitable inputs", () => {
    expect(() => extractExteriorMatte(new Uint8ClampedArray(10 * 10 * 4), 10, 10)).toThrow();
    expect(() => extractExteriorMatte(new Uint8ClampedArray(20 * 20 * 4), 20, 20)).toThrow(/transparent/);
  });

  test("qualifies on isolated copy of ANIME-FBF-1a D01_a1.jpg and rejects roomFrontalBg.jpg", () => {
    const tempDir = mkdtempSync(join(tmpdir(), "truman-matte-qual-"));
    try {
      const charCopy = join(tempDir, "D01_a1.jpg");
      const bgCopy = join(tempDir, "roomFrontalBg.jpg");
      copyFileSync(join(pilotRefDir, "drawings/v1Twos/D01_a1.jpg"), charCopy);
      copyFileSync(join(pilotRefDir, "assets/refs/roomFrontalBg.jpg"), bgCopy);

      const charImg = decodeImageRgba(charCopy);
      const res = extractExteriorMatte(charImg.data, charImg.width, charImg.height, { tolerance: 32, featherBand: 24 });
      expect(res.width).toBe(charImg.width);
      expect(res.height).toBe(charImg.height);
      expect(res.metrics.perimeterUniformityPct).toBeGreaterThan(95);
      expect(res.metrics.foregroundCoveragePct).toBeGreaterThan(5);
      expect(res.metrics.foregroundCoveragePct).toBeLessThan(50);
      expect(res.metrics.transparentPixels).toBeGreaterThan(res.metrics.foregroundPixels);

      const bgImg = decodeImageRgba(bgCopy);
      expect(() => extractExteriorMatte(bgImg.data, bgImg.width, bgImg.height)).toThrow(/not uniform/);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
