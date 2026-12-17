import { spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { basename, join, sep } from "node:path";
import { z } from "zod";
import { readFile, realpath, stat, writeAtomic } from "@toonflow/file";
import { isEnabled as isMultiTenantEnabled } from "@/utils/multiTenant/mode";
import { getRuntimePlatform } from "@/lib/platform";

// ACT (ELV-1 §I): documento canónico de timing audiovisual, independiente del
// proveedor. Distingue alineación verificada de estimaciones, conserva
// confianza/incertidumbre y valida contra la duración real medida del audio.

export const timingWordSchema = z.strictObject({
  text: z.string().min(1).max(512),
  startSeconds: z.number().finite().nonnegative(),
  endSeconds: z.number().finite().nonnegative(),
  speakerId: z.string().max(256).optional(),
  confidence: z.number().min(0).max(1).optional(),
  /** Pérdida reportada por el proveedor (forced alignment); no es una confianza inventada. */
  loss: z.number().finite().nonnegative().optional(),
});

export const timingDocumentSchema = z.strictObject({
  version: z.literal(1),
  id: z.string().min(1).max(256),
  audio: z.strictObject({
    path: z.string().min(1).max(4096),
    sha256: z.string().regex(/^[a-f0-9]{64}$/).optional(),
    durationSeconds: z.number().finite().positive(),
  }),
  language: z.string().max(64).optional(),
  transcript: z.strictObject({
    original: z.string().max(2_000_000),
    normalized: z.string().max(2_000_000),
  }),
  words: z.array(timingWordSchema).max(200_000),
  normalizedWords: z.array(timingWordSchema).max(200_000).optional(),
  characters: z.array(z.strictObject({
    text: z.string().min(1).max(8),
    startSeconds: z.number().finite().nonnegative(),
    endSeconds: z.number().finite().nonnegative(),
    confidence: z.number().min(0).max(1).optional(),
  })).max(1_000_000).optional(),
  segments: z.array(z.strictObject({
    speakerId: z.string().min(1).max(256),
    text: z.string().min(1).max(100_000),
    startSeconds: z.number().finite().nonnegative(),
    endSeconds: z.number().finite().nonnegative(),
  })).max(10_000).optional(),
  uncertainIntervals: z.array(z.strictObject({
    startSeconds: z.number().finite().nonnegative(),
    endSeconds: z.number().finite().nonnegative(),
    reason: z.string().max(512).optional(),
  })).max(10_000).optional(),
  source: z.strictObject({
    type: z.enum(["elevenlabs-scribe", "elevenlabs-forced-alignment", "elevenlabs-tts-timestamps", "manual"]),
    modelId: z.string().max(200).optional(),
    providerRequestId: z.string().max(256).optional(),
    verified: z.boolean(),
  }),
  revision: z.number().int().positive().default(1),
  provenance: z.strictObject({
    createdAt: z.string().min(1),
    generator: z.string().min(1).max(256),
  }),
});

export type TimingDocument = z.infer<typeof timingDocumentSchema>;
export type TimingWord = z.infer<typeof timingWordSchema>;

const EPSILON = 0.05;

export function validateTimingDocument(doc: TimingDocument): string[] {
  const errors: string[] = [];
  const duration = doc.audio.durationSeconds;
  let previousEnd = 0;
  doc.words.forEach((word, index) => {
    if (!Number.isFinite(word.startSeconds) || !Number.isFinite(word.endSeconds)) errors.push(`word[${index}] no finito`);
    if (word.endSeconds < word.startSeconds) errors.push(`word[${index}] end < start`);
    if (word.startSeconds < previousEnd - EPSILON) errors.push(`word[${index}] solapa con la anterior o está desordenado`);
    if (word.endSeconds > duration + EPSILON) errors.push(`word[${index}] excede la duración medida (${duration}s)`);
    previousEnd = Math.max(previousEnd, word.endSeconds);
  });
  for (const segment of doc.segments ?? []) {
    if (segment.endSeconds < segment.startSeconds || segment.endSeconds > duration + EPSILON) errors.push(`segmento ${segment.speakerId} fuera de rango`);
  }
  for (const interval of doc.uncertainIntervals ?? []) {
    if (interval.endSeconds < interval.startSeconds || interval.endSeconds > duration + EPSILON) errors.push("intervalo incierto fuera de rango");
  }
  return errors;
}

export async function probeAudioDuration(ffprobePath: string, absolutePath: string): Promise<number> {
  const output = await new Promise<string>((resolvePromise, rejectPromise) => {
    const child = spawn(ffprobePath, ["-v", "error", "-show_entries", "format=duration", "-of", "json", absolutePath], { windowsHide: true, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout?.on("data", chunk => { out += String(chunk); });
    child.on("error", rejectPromise);
    child.on("close", code => code === 0 ? resolvePromise(out) : rejectPromise(new Error(`ffprobe falló (${code})`)));
  });
  const duration = Number((JSON.parse(output) as { format?: { duration?: string } }).format?.duration);
  if (!Number.isFinite(duration) || duration <= 0) throw new Error(`Duración de audio no válida: ${absolutePath}`);
  return duration;
}

export function findFfprobe(): string {
  if (isMultiTenantEnabled() || !getRuntimePlatform().local) throw new Error("La medición local de duración requiere estación local");
  return "/usr/bin/ffprobe";
}

export interface TimingWordInput { text: string; start: number; end: number; speakerId?: string; confidence?: number; loss?: number }

export async function buildTimingDocument(workspace: string, input: {
  audioPath: string;
  language?: string;
  transcriptOriginal: string;
  transcriptNormalized?: string;
  words: TimingWordInput[];
  characters?: { text: string; start: number; end: number; confidence?: number }[];
  normalizedWords?: TimingWordInput[];
  segments?: { speakerId: string; text: string; start: number; end: number }[];
  source: TimingDocument["source"];
  generator: string;
}): Promise<TimingDocument> {
  const absolute = join(workspace, input.audioPath);
  // ACT (cierre §5): el audio referenciado debe residir realmente dentro
  // del workspace (ruta real contenida) antes de medirlo o fecharlo.
  const workspaceReal = await realpath(workspace).catch(() => workspace);
  const audioReal = await realpath(absolute).catch(() => absolute);
  if (audioReal !== workspaceReal && !audioReal.startsWith(workspaceReal + sep)) throw new Error(`El audio escapa del workspace: ${input.audioPath}`);
  const bytes = await readFile(absolute);
  const info = await stat(absolute);
  if (!info.isFile()) throw new Error(`El activo de audio no es un fichero: ${input.audioPath}`);
  const durationSeconds = await probeAudioDuration(findFfprobe(), absolute);
  const words = input.words
    .filter(word => word.text.trim().length > 0)
    .map(word => ({
      text: word.text,
      startSeconds: Math.round(word.start * 1000) / 1000,
      endSeconds: Math.round(word.end * 1000) / 1000,
      ...(word.speakerId ? { speakerId: word.speakerId } : {}),
      ...(word.confidence !== undefined ? { confidence: Math.min(1, Math.max(0, word.confidence)) } : {}),
      ...(word.loss !== undefined ? { loss: word.loss } : {}),
    }));
  // Intervalos inciertos: huecos > 1s entre palabras consecutivas (posible silencio no transcrito).
  const uncertainIntervals: { startSeconds: number; endSeconds: number; reason: string }[] = [];
  for (let i = 1; i < words.length; i++) {
    if (words[i].startSeconds - words[i - 1].endSeconds > 1) {
      uncertainIntervals.push({ startSeconds: words[i - 1].endSeconds, endSeconds: words[i].startSeconds, reason: "gap" });
    }
  }
  if (words.length && words[0].startSeconds > 1) uncertainIntervals.push({ startSeconds: 0, endSeconds: words[0].startSeconds, reason: "leading-gap" });
  const audioHash = createHash("sha256").update(bytes).digest("hex");
  const doc = timingDocumentSchema.parse({
    version: 1,
    id: `${basename(input.audioPath)}-${audioHash.slice(0, 8)}`,
    audio: { path: input.audioPath, sha256: audioHash, durationSeconds: Math.round(durationSeconds * 1000) / 1000 },
    language: input.language,
    transcript: { original: input.transcriptOriginal, normalized: input.transcriptNormalized ?? input.transcriptOriginal },
    words,
    normalizedWords: input.normalizedWords?.filter(w => w.text.trim().length > 0).map(w => ({
      text: w.text,
      startSeconds: Math.round(w.start * 1000) / 1000,
      endSeconds: Math.round(w.end * 1000) / 1000,
      ...(w.speakerId ? { speakerId: w.speakerId } : {}),
      ...(w.loss !== undefined ? { loss: w.loss } : {}),
    })),
    characters: input.characters?.map(c => ({ text: c.text, startSeconds: c.start, endSeconds: c.end, confidence: c.confidence })),
    segments: input.segments?.map(s => ({ speakerId: s.speakerId, text: s.text, startSeconds: s.start, endSeconds: s.end })),
    uncertainIntervals: uncertainIntervals.length ? uncertainIntervals : undefined,
    source: input.source,
    revision: 1,
    provenance: { createdAt: new Date().toISOString(), generator: input.generator },
  });
  const errors = validateTimingDocument(doc);
  if (errors.length) throw new Error(`Documento de timing inválido: ${errors.slice(0, 5).join("; ")}`);
  return doc;
}

export function timingPathFor(workspace: string, doc: TimingDocument): string {
  const stem = basename(doc.audio.path).replace(/\.[^.]+$/, "");
  return join(workspace, "audio", "timings", `${stem}.${(doc.audio.sha256 ?? "nohash").slice(0, 8)}.timing.json`);
}

export async function writeTimingDocument(workspace: string, doc: TimingDocument): Promise<string> {
  const path = timingPathFor(workspace, doc);
  const { mkdir } = await import("@toonflow/file");
  await mkdir(join(workspace, "audio", "timings"), { recursive: true });
  // ACT (cierre §5): nunca sobrescribir un documento de timing ya adoptado.
  // Contenido equivalente (salvo revision/provenance) reutiliza el fichero;
  // contenido distinto se guarda como revisión nueva junto al anterior.
  const existingRaw = await readFile(path, "utf8").catch(() => null);
  if (existingRaw === null) {
    await writeAtomic(path, JSON.stringify(doc, null, 2) + "\n", { exclusive: true });
    return path;
  }
  let existing: TimingDocument | null = null;
  try { existing = timingDocumentSchema.parse(JSON.parse(existingRaw) as unknown); } catch { existing = null; }
  const stripVolatile = (value: TimingDocument) => ({ ...value, revision: 1, provenance: { ...value.provenance, createdAt: "" } });
  if (existing && JSON.stringify(stripVolatile(existing)) === JSON.stringify(stripVolatile(doc))) return path;
  // ACT (REM-2): si la revisión candidata ya existe (corridas anteriores),
  // se comparan contenidos y se avanza al siguiente hueco libre.
  let revision = (existing?.revision ?? doc.revision) + 1;
  for (let attempt = 0; attempt < 50; attempt++, revision++) {
    const revisedPath = path.replace(/\.timing\.json$/, `.r${revision}.timing.json`);
    const revisedRaw = await readFile(revisedPath, "utf8").catch(() => null);
    if (revisedRaw === null) {
      await writeAtomic(revisedPath, JSON.stringify({ ...doc, revision }, null, 2) + "\n", { exclusive: true });
      return revisedPath;
    }
    let revisedExisting: TimingDocument | null = null;
    try { revisedExisting = timingDocumentSchema.parse(JSON.parse(revisedRaw) as unknown); } catch { revisedExisting = null; }
    if (revisedExisting && JSON.stringify(stripVolatile(revisedExisting)) === JSON.stringify(stripVolatile(doc))) return revisedPath;
  }
  throw new Error(`No se encontró revisión libre para el documento de timing de ${doc.audio.path} (50 intentos)`);
}

function formatTimestamp(seconds: number, vtt: boolean): string {
  const clamped = Math.max(0, seconds);
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const secs = Math.floor(clamped % 60);
  const ms = Math.floor((clamped - Math.floor(clamped)) * 1000);
  const pad = (n: number, w = 2) => String(n).padStart(w, "0");
  return `${vtt || hours > 0 ? `${pad(hours)}:` : ""}${pad(minutes)}:${pad(secs)}${vtt ? "." : ","}${pad(ms, 3)}`;
}

export function exportSubtitles(doc: TimingDocument, format: "srt" | "vtt", options: { offsetSeconds?: number; clipStartSeconds?: number; clipEndSeconds?: number } = {}): string {
  const offset = options.offsetSeconds ?? 0;
  const startBound = options.clipStartSeconds ?? 0;
  const endBound = options.clipEndSeconds ?? doc.audio.durationSeconds;
  const lines: string[] = format === "vtt" ? ["WEBVTT", ""] : [];
  let index = 1;
  // Frases por segmento de hablante si existen; si no, palabras agrupadas por pausa > 0.8s.
  const cues: { start: number; end: number; text: string }[] = [];
  if (doc.segments?.length) {
    for (const segment of doc.segments) cues.push({ start: segment.startSeconds, end: segment.endSeconds, text: segment.text });
  } else {
    let current: TimingWord[] = [];
    const flush = () => { if (current.length) cues.push({ start: current[0].startSeconds, end: current.at(-1)!.endSeconds, text: current.map(w => w.text).join(" ") }); current = []; };
    for (const word of doc.words) {
      if (current.length && word.startSeconds - current.at(-1)!.endSeconds > 0.8) flush();
      current.push(word);
    }
    flush();
  }
  for (const cue of cues) {
    if (cue.end <= startBound || cue.start >= endBound) continue;
    const start = Math.max(cue.start, startBound) - startBound + offset;
    const end = Math.min(cue.end, endBound) - startBound + offset;
    if (end <= start) continue;
    if (format === "srt") lines.push(String(index++));
    lines.push(`${formatTimestamp(start, format === "vtt")}${format === "vtt" ? " --> " : " --> "}${formatTimestamp(end, format === "vtt")}`);
    lines.push(cue.text, "");
  }
  return lines.join("\n");
}

/** Mapea palabras del tiempo global a tiempo local de clip (recorta y desplaza). */
export function localizeTiming(doc: TimingDocument, range: { globalStartSeconds: number; globalEndSeconds: number }): TimingWord[] {
  return doc.words
    .filter(word => word.endSeconds > range.globalStartSeconds && word.startSeconds < range.globalEndSeconds)
    .map(word => ({
      ...word,
      startSeconds: Math.max(0, word.startSeconds - range.globalStartSeconds),
      endSeconds: Math.max(0, word.endSeconds - range.globalStartSeconds),
    }));
}
