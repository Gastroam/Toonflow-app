export interface ExteriorMatteOptions {
  /** Color distance threshold (0-255) from detected perimeter background. Default 32. */
  tolerance?: number;
  /** Additional soft-edge distance band (0-80) for antialiased boundary pixels. Default 24. */
  featherBand?: number;
  /** Minimum fraction (0-1) of perimeter pixels matching background color. Default 0.7. */
  minPerimeterUniformity?: number;
}

export interface ExteriorMatteBbox {
  xMin: number;
  yMin: number;
  xMax: number;
  yMax: number;
  width: number;
  height: number;
}

export interface ExteriorMatteMetrics {
  width: number;
  height: number;
  backgroundColor: [number, number, number];
  perimeterUniformityPct: number;
  foregroundPixels: number;
  transparentPixels: number;
  semiTransparentPixels: number;
  foregroundCoveragePct: number;
  bbox: ExteriorMatteBbox | null;
  warnings: string[];
}

export interface ExteriorMatteResult {
  data: Uint8ClampedArray<ArrayBuffer>;
  width: number;
  height: number;
  metrics: ExteriorMatteMetrics;
}

function colorDistance(data: Uint8ClampedArray, offset: number, bg: [number, number, number]): number {
  const dr = data[offset]! - bg[0];
  const dg = data[offset + 1]! - bg[1];
  const db = data[offset + 2]! - bg[2];
  return Math.max(Math.abs(dr), Math.abs(dg), Math.abs(db));
}

function detectPerimeterBackground(data: Uint8ClampedArray, width: number, height: number): {
  bg: [number, number, number];
  alreadyTransparentPct: number;
} {
  const rSamples: number[] = [];
  const gSamples: number[] = [];
  const bSamples: number[] = [];
  let transparentCount = 0;
  let totalPerimeter = 0;

  const sample = (x: number, y: number) => {
    const idx = (y * width + x) * 4;
    totalPerimeter++;
    if (data[idx + 3]! < 250) {
      transparentCount++;
      return;
    }
    rSamples.push(data[idx]!);
    gSamples.push(data[idx + 1]!);
    bSamples.push(data[idx + 2]!);
  };

  for (let x = 0; x < width; x++) {
    sample(x, 0);
    if (height > 1) sample(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    sample(0, y);
    if (width > 1) sample(width - 1, y);
  }

  const alreadyTransparentPct = totalPerimeter ? (transparentCount / totalPerimeter) * 100 : 0;
  if (!rSamples.length) {
    return { bg: [255, 255, 255], alreadyTransparentPct };
  }
  rSamples.sort((a, b) => a - b);
  gSamples.sort((a, b) => a - b);
  bSamples.sort((a, b) => a - b);
  const mid = Math.floor(rSamples.length / 2);
  return {
    bg: [rSamples[mid]!, gSamples[mid]!, bSamples[mid]!],
    alreadyTransparentPct,
  };
}

/**
 * Removes an exterior uniform background via perimeter flood-fill while preserving
 * enclosed interior whites (e.g. white shirts, socks, shoes) and reporting matte metrics.
 * Note: enclosed background regions (such as gaps between an arm and torso) are unreachable
 * from the perimeter and remain opaque by design.
 */
export function extractExteriorMatte(
  source: Uint8ClampedArray,
  width: number,
  height: number,
  options: ExteriorMatteOptions = {},
): ExteriorMatteResult {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width < 16 || height < 16) {
    throw new Error("Exterior matte requires an image of at least 16x16 pixels.");
  }
  if (source.length !== width * height * 4) {
    throw new Error("Invalid RGBA buffer length for exterior matte.");
  }

  const tolerance = options.tolerance ?? 32;
  const featherBand = options.featherBand ?? 24;
  const minUniformity = options.minPerimeterUniformity ?? 0.7;
  if (tolerance < 1 || tolerance > 150) throw new Error("tolerance must be between 1 and 150.");
  if (featherBand < 0 || featherBand > 80) throw new Error("featherBand must be between 0 and 80.");

  const { bg, alreadyTransparentPct } = detectPerimeterBackground(source, width, height);
  if (alreadyTransparentPct > 5) {
    throw new Error("Image perimeter already contains alpha transparency (>5%); use ORMBG or removeMatte instead.");
  }

  const totalPixels = width * height;
  let nonOpaqueCount = 0;
  for (let pos = 0; pos < totalPixels; pos++) {
    if (source[pos * 4 + 3]! < 250) nonOpaqueCount++;
  }
  if (nonOpaqueCount / totalPixels > 0.01) {
    throw new Error("Source artwork already contains partial transparency (>1% non-opaque pixels); exterior flood-fill rejected.");
  }

  let matchingPerimeter = 0;
  let opaquePerimeter = 0;
  const checkPerimeter = (x: number, y: number) => {
    const idx = (y * width + x) * 4;
    if (source[idx + 3]! < 250) return;
    opaquePerimeter++;
    if (colorDistance(source, idx, bg) <= tolerance) matchingPerimeter++;
  };
  for (let x = 0; x < width; x++) {
    checkPerimeter(x, 0);
    if (height > 1) checkPerimeter(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    checkPerimeter(0, y);
    if (width > 1) checkPerimeter(width - 1, y);
  }

  const uniformity = opaquePerimeter ? matchingPerimeter / opaquePerimeter : 0;
  if (uniformity < minUniformity) {
    throw new Error(
      `Perimeter background is not uniform (${(uniformity * 100).toFixed(1)}% < ${(minUniformity * 100).toFixed(0)}%); use ORMBG for complex backgrounds.`,
    );
  }

  const exteriorMask = new Uint8Array(totalPixels);
  const queue = new Int32Array(totalPixels);
  let head = 0;
  let tail = 0;

  const trySeed = (x: number, y: number) => {
    const pos = y * width + x;
    if (exteriorMask[pos]) return;
    const idx = pos * 4;
    if (source[idx + 3]! < 250 || colorDistance(source, idx, bg) <= tolerance) {
      exteriorMask[pos] = 1;
      queue[tail++] = pos;
    }
  };

  for (let x = 0; x < width; x++) {
    trySeed(x, 0);
    trySeed(x, height - 1);
  }
  for (let y = 1; y < height - 1; y++) {
    trySeed(0, y);
    trySeed(width - 1, y);
  }

  while (head < tail) {
    const pos = queue[head++]!;
    const x = pos % width;
    const y = (pos - x) / width;
    if (x > 0) trySeed(x - 1, y);
    if (x + 1 < width) trySeed(x + 1, y);
    if (y > 0) trySeed(x, y - 1);
    if (y + 1 < height) trySeed(x, y + 1);
  }

  const output = new Uint8ClampedArray(new ArrayBuffer(source.length));
  output.set(source);
  let foregroundPixels = 0;
  let transparentPixels = 0;
  let semiTransparentPixels = 0;
  let xMin = width;
  let yMin = height;
  let xMax = -1;
  let yMax = -1;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pos = y * width + x;
      const idx = pos * 4;
      if (exteriorMask[pos]) {
        output[idx] = 0;
        output[idx + 1] = 0;
        output[idx + 2] = 0;
        output[idx + 3] = 0;
        transparentPixels++;
        continue;
      }

      const touchesExterior =
        (x > 0 && exteriorMask[pos - 1] === 1) ||
        (x + 1 < width && exteriorMask[pos + 1] === 1) ||
        (y > 0 && exteriorMask[pos - width] === 1) ||
        (y + 1 < height && exteriorMask[pos + width] === 1);

      if (touchesExterior && featherBand > 0) {
        const dist = colorDistance(source, idx, bg);
        if (dist < tolerance + featherBand) {
          const alphaNorm = Math.max(0.05, Math.min(1, (dist - tolerance) / featherBand));
          output[idx + 3] = Math.round(alphaNorm * 255);
          for (let c = 0; c < 3; c++) {
            const decontaminated = (source[idx + c]! - (1 - alphaNorm) * bg[c]!) / alphaNorm;
            output[idx + c] = Math.max(0, Math.min(255, Math.round(decontaminated)));
          }
          semiTransparentPixels++;
        }
      }

      if (output[idx + 3]! > 0) {
        foregroundPixels++;
        if (x < xMin) xMin = x;
        if (x > xMax) xMax = x;
        if (y < yMin) yMin = y;
        if (y > yMax) yMax = y;
      } else {
        transparentPixels++;
      }
    }
  }

  const foregroundCoveragePct = (foregroundPixels / totalPixels) * 100;
  if (foregroundPixels === 0 || foregroundCoveragePct < 1) {
    throw new Error(
      `Exterior matte produced a nearly empty foreground (${foregroundCoveragePct.toFixed(2)}% coverage); aborting to prevent adopting an unusable asset.`,
    );
  }
  if (foregroundCoveragePct > 95) {
    throw new Error(
      `Exterior matte left >95% of the image opaque (${foregroundCoveragePct.toFixed(2)}% coverage); flood-fill was blocked near the border.`,
    );
  }
  const warnings: string[] = [];
  if (xMax >= 0 && (xMin === 0 || yMin === 0 || xMax === width - 1 || yMax === height - 1)) {
    warnings.push("Foreground subject touches the image perimeter; verify edge continuity.");
  }

  return {
    data: output,
    width,
    height,
    metrics: {
      width,
      height,
      backgroundColor: bg,
      perimeterUniformityPct: Number((uniformity * 100).toFixed(2)),
      foregroundPixels,
      transparentPixels,
      semiTransparentPixels,
      foregroundCoveragePct: Number(foregroundCoveragePct.toFixed(2)),
      bbox: xMax >= 0 ? { xMin, yMin, xMax, yMax, width: xMax - xMin + 1, height: yMax - yMin + 1 } : null,
      warnings,
    },
  };
}
