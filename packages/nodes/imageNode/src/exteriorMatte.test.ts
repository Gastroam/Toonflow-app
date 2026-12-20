import { describe, expect, test } from "bun:test";
import { copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { extractExteriorMatte } from "./exteriorMatte";

const pilotRefDir = resolve(import.meta.dir, "../../../../data/workspaces/animeFbf1aPilot");
const d01Path = join(pilotRefDir, "drawings/v1Twos/D01_a1.jpg");
const bgPath = join(pilotRefDir, "assets/refs/roomFrontalBg.jpg");

function decodeImageRgba(imagePath: string) {
  const probeRaw = execFileSync("ffprobe", [
    "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", imagePath,
  ], { encoding: "utf8" }).trim();
  const [wStr, hStr] = probeRaw.split(",");
  const width = Number(wStr);
  const height = Number(hStr);
  const raw = execFileSync("ffmpeg", [
    "-v", "error", "-i", imagePath, "-f", "rawvideo", "-pix_fmt", "rgba", "pipe:1",
  ], { maxBuffer: 64 * 1024 * 1024 });
  return { data: new Uint8ClampedArray(raw), width, height };
}

describe("extractExteriorMatte (synthetic regression suite)", () => {
  test("preserves enclosed interior whites, decontaminates antialiased edges, and preserves registration", () => {
    const width = 40;
    const height = 40;
    const buf = new Uint8ClampedArray(width * height * 4);
    buf.fill(255);

    for (let y = 10; y <= 29; y++) {
      for (let x = 10; x <= 29; x++) {
        if (x === 10 || x === 29 || y === 10 || y === 29) {
          const i = (y * width + x) * 4;
          buf[i] = 20; buf[i + 1] = 20; buf[i + 2] = 20; buf[i + 3] = 255;
        }
      }
    }
    const aaIdx = (15 * width + 9) * 4;
    buf[aaIdx] = 212; buf[aaIdx + 1] = 212; buf[aaIdx + 2] = 212; buf[aaIdx + 3] = 255;

    const result = extractExteriorMatte(buf, width, height, { tolerance: 32, featherBand: 24 });
    expect(result.width).toBe(width);
    expect(result.height).toBe(height);
    expect(result.data[3]).toBe(0);
    expect(result.data[(20 * width + 20) * 4 + 3]).toBe(255);
    expect(result.data[aaIdx + 3]).toBeGreaterThan(0);
    expect(result.data[aaIdx + 3]).toBeLessThan(255);
    expect(result.metrics.bbox).toEqual({ xMin: 9, yMin: 10, xMax: 29, yMax: 29, width: 21, height: 20 });
    expect(result.metrics.warnings).toHaveLength(0);
  });

  test("warns when subject touches image perimeter", () => {
    const width = 32;
    const height = 32;
    const buf = new Uint8ClampedArray(width * height * 4);
    buf.fill(255);
    // Dark block touching bottom edge (y = 20..31, x = 10..20)
    for (let y = 20; y < height; y++) {
      for (let x = 10; x <= 20; x++) {
        const i = (y * width + x) * 4;
        buf[i] = 30; buf[i + 1] = 30; buf[i + 2] = 30; buf[i + 3] = 255;
      }
    }
    const result = extractExteriorMatte(buf, width, height);
    expect(result.metrics.warnings.some(w => w.includes("perimeter"))).toBe(true);
  });

  test("rejects small, already-transparent, partially-transparent, nearly-empty, and blocked inputs", () => {
    expect(() => extractExteriorMatte(new Uint8ClampedArray(10 * 10 * 4), 10, 10)).toThrow();

    // Already transparent perimeter
    expect(() => extractExteriorMatte(new Uint8ClampedArray(20 * 20 * 4), 20, 20)).toThrow(/transparency/);

    // Partially transparent interior (>1% non-opaque)
    const partial = new Uint8ClampedArray(20 * 20 * 4).fill(255);
    for (let y = 5; y < 10; y++) {
      for (let x = 5; x < 10; x++) {
        partial[(y * 20 + x) * 4 + 3] = 128;
      }
    }
    expect(() => extractExteriorMatte(partial, 20, 20)).toThrow(/partial transparency/);

    // Nearly empty (blank white image -> 0 foreground pixels)
    const blank = new Uint8ClampedArray(20 * 20 * 4).fill(255);
    expect(() => extractExteriorMatte(blank, 20, 20)).toThrow(/nearly empty/);
  });

  test.if(existsSync(d01Path) && existsSync(bgPath))(
    "optional local qualification: isolated copy of ANIME-FBF-1a D01_a1.jpg vs roomFrontalBg.jpg",
    () => {
      const tempDir = mkdtempSync(join(tmpdir(), "truman-matte-qual-"));
      try {
        const charCopy = join(tempDir, "D01_a1.jpg");
        const bgCopy = join(tempDir, "roomFrontalBg.jpg");
        copyFileSync(d01Path, charCopy);
        copyFileSync(bgPath, bgCopy);

        const charImg = decodeImageRgba(charCopy);
        const res = extractExteriorMatte(charImg.data, charImg.width, charImg.height, { tolerance: 32, featherBand: 24 });
        expect(res.width).toBe(charImg.width);
        expect(res.height).toBe(charImg.height);
        expect(res.metrics.perimeterUniformityPct).toBeGreaterThan(95);
        expect(res.metrics.transparentPixels).toBeGreaterThan(res.metrics.foregroundPixels);

        const bgImg = decodeImageRgba(bgCopy);
        expect(() => extractExteriorMatte(bgImg.data, bgImg.width, bgImg.height)).toThrow(/not uniform/);
      } finally {
        rmSync(tempDir, { recursive: true, force: true });
      }
    },
  );
});
