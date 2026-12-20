import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { SessionManager } from "@earendil-works/pi-coding-agent";
import type { ProviderTaskData } from "@toonflow/providers";
type MediaInput = NonNullable<Parameters<typeof validateVideoRequest>[0]["images"]>[number];
import u from "@/utils";
import { setRuntimeHost } from "@/lib/platform";
import {
  createProductionAuth,
  enterProductionAuthHistory,
  revokeProductionAuth,
} from "@/agent/runtime/productionAuth";
import {
  createGoogleFlowRuntimeProvider,
  type GoogleFlowMcpRunner,
  validateVideoRequest,
  withGoogleFlowProfileSlot,
} from "./googleFlow";

let tempDir: string;
let sampleMp4: Buffer;
let samplePng: Buffer;
let prevEnvAuth: string | undefined;
let prevProviderConf: unknown;

function makeVideoInput(mimeType = "video/mp4", data = sampleMp4): MediaInput {
  return { type: "binary", data, mimeType };
}

function makeImageInput(mimeType = "image/png", data = samplePng): MediaInput {
  return { type: "binary", data, mimeType };
}

function setupTestAuth(videoClips: number) {
  const history = SessionManager.inMemory();
  enterProductionAuthHistory(history, tempDir);
  const auth = createProductionAuth(history, {
    planHeading: "GF-V2V-1b test",
    caps: { videoClips, creditsVideo: 40 },
    scope: {},
  });
  return { history, auth };
}

beforeAll(() => {
  tempDir = mkdtempSync(join(tmpdir(), "gf-v2v-qual-"));
  const mp4Path = join(tempDir, "sample.mp4");
  const pngPath = join(tempDir, "sample.png");
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=160x90:rate=24:duration=1",
    "-c:v", "libx264", "-pix_fmt", "yuv420p", mp4Path,
  ]);
  execFileSync("ffmpeg", [
    "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=red:size=64x64:d=1", "-frames:v", "1", pngPath,
  ]);
  sampleMp4 = readFileSync(mp4Path);
  samplePng = readFileSync(pngPath);

  prevEnvAuth = process.env.TOONFLOW_GFLOW_GENERATION_AUTHORIZED;
  process.env.TOONFLOW_GFLOW_GENERATION_AUTHORIZED = "1";
  setRuntimeHost("desktop");
  const settings = (u.conf.get("settings", {}) as Record<string, unknown>) ?? {};
  const configs = (settings.mediaProviderConfigs as Record<string, unknown>) ?? {};
  prevProviderConf = configs.googleFlow;
  u.conf.set("settings", {
    ...settings,
    mediaProviderConfigs: { ...configs, googleFlow: { enabled: true, profile: "test-v2v" } },
  });
});

afterAll(() => {
  setRuntimeHost("server");
  if (prevEnvAuth === undefined) delete process.env.TOONFLOW_GFLOW_GENERATION_AUTHORIZED;
  else process.env.TOONFLOW_GFLOW_GENERATION_AUTHORIZED = prevEnvAuth;
  const settings = (u.conf.get("settings", {}) as Record<string, unknown>) ?? {};
  const configs = { ...((settings.mediaProviderConfigs as Record<string, unknown>) ?? {}) };
  if (prevProviderConf === undefined) delete configs.googleFlow;
  else configs.googleFlow = prevProviderConf;
  u.conf.set("settings", { ...settings, mediaProviderConfigs: configs });
  rmSync(tempDir, { recursive: true, force: true });
});

describe("GF-V2V-1b non-billable qualification", () => {
  test("1 & 2. accepts valid local video with 0 refs and with 1..5 ordered image refs", async () => {
    const calls: Array<{ name: string; args: Record<string, unknown> }> = [];
    const runMcp: GoogleFlowMcpRunner = async (opts, run) => {
      return run(async (name, args) => {
        calls.push({ name, args });
        writeFileSync(join(opts.stagingDir!, String(args.out_file)), sampleMp4);
        return { files: [String(args.out_file)], flow_media_id: "media-v2v-1", project_id: "proj-v2v-1" };
      });
    };

    const provider = createGoogleFlowRuntimeProvider(undefined, undefined, undefined, tempDir, { runMcp });
    const res0 = await provider.generateVideo({
      model: "omni_1_2_flash",
      prompt: "anime cel shading",
      mode: ["videoReference:1", "imageReference:5"],
      videos: [makeVideoInput()],
      images: [],
      ratio: "16:9",
      resolution: "720p",
      other: { maxCredits: 20 },
    });
    expect(res0).toHaveLength(1);
    expect(calls[0]!.name).toBe("gflow_edit_video");
    expect(calls[0]!.args.model).toBe("omni-1.2");
    expect(calls[0]!.args.count).toBe(1);
    expect(calls[0]!.args.max_credits).toBe(20);
    expect(calls[0]!.args.aspect).toBe("16:9");
    expect(calls[0]!.args.resolution).toBe("720p");
    expect(calls[0]!.args.reference_images).toBeUndefined();

    const res3 = await provider.generateVideo({
      model: "omni_1_2_flash",
      prompt: "keep Mika and Ren identity",
      mode: ["videoReference:1", "imageReference:5"],
      videos: [makeVideoInput()],
      images: [makeImageInput(), makeImageInput(), makeImageInput()],
      ratio: "16:9",
      resolution: "360p",
      other: { maxCredits: 20 },
    });
    expect(res3).toHaveLength(1);
    const refs = calls[1]!.args.reference_images as string[];
    expect(refs).toHaveLength(3);
    expect(refs[0]).toContain("ref_01.png");
    expect(refs[1]).toContain("ref_02.png");
    expect(refs[2]).toContain("ref_03.png");
  });

  test("3, 4, 5, 6, 7. rejects missing video, multiple videos, >5 images, audio, unsupported models/formats/duration, and mixed F&L", () => {
    // 3. Missing video in V2V mode
    expect(() => validateVideoRequest({
      model: "omni_1_2_flash", prompt: "edit", mode: ["videoReference:1", "imageReference:5"],
      videos: [], images: [makeImageInput()], other: { maxCredits: 10 },
    })).toThrow(/必须提供 1 个本地源视频/);

    // 4. Multiple videos
    expect(() => validateVideoRequest({
      model: "omni_1_2_flash", prompt: "edit", mode: ["videoReference:1", "imageReference:5"],
      videos: [makeVideoInput(), makeVideoInput()], other: { maxCredits: 10 },
    })).toThrow(/仅支持 1 个源视频/);

    // 5. >5 images
    expect(() => validateVideoRequest({
      model: "omni_1_2_flash", prompt: "edit", mode: ["videoReference:1", "imageReference:5"],
      videos: [makeVideoInput()], images: Array.from({ length: 6 }, () => makeImageInput()), other: { maxCredits: 10 },
    })).toThrow(/最多支持 5 张/);

    // 6. Audio inputs
    expect(() => validateVideoRequest({
      model: "omni_1_2_flash", prompt: "edit", mode: ["videoReference:1", "imageReference:5"],
      videos: [makeVideoInput()], audios: [{ type: "binary", data: Buffer.from("123"), mimeType: "audio/mpeg" }], other: { maxCredits: 10 },
    })).toThrow(/不支持参考音频/);

    // 7a. Unsupported model (veo_3_1_lite)
    expect(() => validateVideoRequest({
      model: "veo_3_1_lite", prompt: "edit", videos: [makeVideoInput()], other: { maxCredits: 10 },
    })).toThrow(/仅 Omni 1.2 Flash/);

    // 7b. Unsupported aspect & resolution & duration
    expect(() => validateVideoRequest({
      model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput()], ratio: "2.39:1", other: { maxCredits: 10 },
    })).toThrow(/画幅比例/);
    expect(() => validateVideoRequest({
      model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput()], resolution: "1080p", other: { maxCredits: 10 },
    })).toThrow(/360p 或 720p/);
    expect(() => validateVideoRequest({
      model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput()], duration: 4, other: { maxCredits: 10 },
    })).toThrow(/不支持单独指定输出时长/);

    // 7c. Mixed First & Last Frame
    expect(() => validateVideoRequest({
      model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput()], firstFrame: makeImageInput(), other: { maxCredits: 10 },
    })).toThrow(/首帧或尾帧/);
  });

  test("7d & 8. rejects unsupported video container (webm), missing/negative maxCredits, and enforces productionAuth cap", async () => {
const noopMcp: GoogleFlowMcpRunner = async (_opts, run) => run(async () => ({}));

    const provider = createGoogleFlowRuntimeProvider(undefined, undefined, undefined, tempDir, {
      runMcp: noopMcp,
    });

    await expect(provider.generateVideo({
      model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput("video/webm")],
      ratio: "16:9", other: { maxCredits: 10 },
    })).rejects.toThrow(/mp4\/mov\/m4v\/avi\/3gp/);

    expect(() => validateVideoRequest({
      model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput()], ratio: "16:9",
    }, true)).toThrow(/max_credits/);

    expect(() => validateVideoRequest({
      model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput()], ratio: "16:9", other: { maxCredits: -1 },
    }, true)).toThrow(/max_credits/);

    // ProductionAuth cap enforcement (videoClips: 0 -> rejected)
    setupTestAuth(0);
    await expect(provider.generateVideo({
      model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput()], ratio: "16:9", other: { maxCredits: 10 },
    })).rejects.toThrow();
  });

  test("9 & 10. enforces project binding and FIFO profile scheduler serialization", async () => {
    const order: string[] = [];
    let active = 0;
    let maxConcurrent = 0;
    const runMcp: GoogleFlowMcpRunner = async (opts, run) => {
      return run(async (_name, args) => {
        active++;
        maxConcurrent = Math.max(maxConcurrent, active);
        order.push(String(args.prompt));
        await new Promise(resolve => setTimeout(resolve, 20));
        active--;
        writeFileSync(join(opts.stagingDir!, String(args.out_file)), sampleMp4);
        return { files: [String(args.out_file)], project_id: "proj-bound" };
      });
    };
    const provider = createGoogleFlowRuntimeProvider(undefined, undefined, undefined, tempDir, { runMcp });

    // Unavailable bound project throws FLOW_PROJECT_UNAVAILABLE
    const failRunMcp: GoogleFlowMcpRunner = async (_opts, run) => {
      return run(async () => {
        throw Object.assign(new Error("Project not found"), { status: 404, gflowPayload: { error: "project not found" } });
      });
    };
    const failProvider = createGoogleFlowRuntimeProvider(undefined, undefined, undefined, tempDir, { runMcp: failRunMcp });
    await expect(failProvider.generateVideo({
      model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput()], ratio: "16:9", other: { maxCredits: 10, project: "missing-proj" },
    })).rejects.toThrow(/FLOW_PROJECT_UNAVAILABLE|不存在或 es inaccesible|不存在或不可访问|inaccesible/);

    // Serialized execution on same profile slot (never overlaps, no nested deadlock)
    await Promise.all([
      provider.generateVideo({ model: "omni_1_2_flash", prompt: "first", videos: [makeVideoInput()], ratio: "16:9", other: { maxCredits: 10 } }),
      provider.generateVideo({ model: "omni_1_2_flash", prompt: "second", videos: [makeVideoInput()], ratio: "16:9", other: { maxCredits: 10 } }),
    ]);
    expect(maxConcurrent).toBe(1);
    expect(order).toHaveLength(2);
  });

  test("11. handles cancellation and authorization revocation while queued", async () => {
    const ac = new AbortController();
    const noopMcp: GoogleFlowMcpRunner = async (_opts, run) => run(async () => ({}));
    const provider = createGoogleFlowRuntimeProvider(ac.signal, undefined, undefined, tempDir, { runMcp: noopMcp });
    ac.abort(new Error("aborted"));
    await expect(provider.generateVideo({
      model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput()], ratio: "16:9", other: { maxCredits: 10 },
    })).rejects.toThrow();

    // Revoke auth while queued behind active slot
    const { history, auth } = setupTestAuth(2);
    const provider2 = createGoogleFlowRuntimeProvider(undefined, undefined, undefined, tempDir, { runMcp: noopMcp });
    await withGoogleFlowProfileSlot({ key: `${process.env.HOME}/.config/gflow::test-v2v` }, async () => {
      const p = provider2.generateVideo({
        model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput()], ratio: "16:9", other: { maxCredits: 10 },
      });
      revokeProductionAuth(history, { id: auth.id, revision: auth.revision });
      await expect(p).rejects.toThrow();
    });
  });

  test("12 & 13. surfaces upload-rights consent (exit 46) and records uncertain-submission recovery without resubmitting", async () => {
    const taskEvents: ProviderTaskData[] = [];
    let submitCount = 0;

    // 12. Consent-required
    const consentMcp: GoogleFlowMcpRunner = async (_opts, run) => {
      return run(async () => {
        submitCount++;
        throw Object.assign(new Error("Upload terms not accepted"), {
          status: 502,
          gflowPayload: { next_action: "consent", remediation_hint: "Run gflow auth accept-upload-terms" },
        });
      });
    };
    const consentProvider = createGoogleFlowRuntimeProvider(undefined, async d => { taskEvents.push(d); }, undefined, tempDir, { runMcp: consentMcp });
    await expect(consentProvider.generateVideo({
      model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput()], ratio: "16:9", other: { maxCredits: 10 },
    })).rejects.toThrow(/gflow auth accept-upload-terms/);
    expect(submitCount).toBe(1);

    // 13. Uncertain-submission recovery
    const uncertainMcp: GoogleFlowMcpRunner = async (_opts, run) => {
      return run(async () => {
        submitCount++;
        throw Object.assign(new Error("Partial result"), {
          status: 502,
          gflowPayload: { pending_count: 1, partial: true, missing_media_ids: ["m-99"], fallback_files: ["/tmp/f.mp4"] },
        });
      });
    };
    const uncertainProvider = createGoogleFlowRuntimeProvider(undefined, async d => { taskEvents.push(d); }, undefined, tempDir, { runMcp: uncertainMcp });
    await expect(uncertainProvider.generateVideo({
      model: "omni_1_2_flash", prompt: "edit", videos: [makeVideoInput()], ratio: "16:9", other: { maxCredits: 10 },
    })).rejects.toThrow(/Partial result/);
    expect(submitCount).toBe(2); // No automatic resubmit
    const uncertainEvent = taskEvents.find(e => e.stage === "uncertain");
    expect(uncertainEvent).toBeDefined();
    expect(uncertainEvent!.pendingCount).toBe(1);
    expect(uncertainEvent!.missingMediaIds).toEqual(["m-99"]);
  });

  test("14. preserves existing t2v, i2v (First & Last Frame), and r2v validation", () => {
    const t2v = validateVideoRequest({ model: "veo_3_1_lite", prompt: "walk", mode: "text", ratio: "16:9", duration: 4, other: { maxCredits: 10 } });
    expect(t2v.gflowMode).toBe("t2v");

    const i2v = validateVideoRequest({
      model: "veo_3_1_lite", prompt: "walk", mode: "startEndRequired",
      firstFrame: makeImageInput(), lastFrame: makeImageInput(), ratio: "16:9", duration: 4, other: { maxCredits: 10 },
    });
    expect(i2v.gflowMode).toBe("i2v");

    const r2v = validateVideoRequest({
      model: "veo_3_1_lite", prompt: "walk", mode: ["imageReference:3"],
      images: [makeImageInput(), makeImageInput()], ratio: "16:9", duration: 8, other: { maxCredits: 10 },
    });
    expect(r2v.gflowMode).toBe("r2v");

    expect(() => validateVideoRequest({
      model: "omni_1_2_flash", prompt: "walk", mode: "startEndRequired",
      firstFrame: makeImageInput(), lastFrame: makeImageInput(), ratio: "16:9", duration: 12, other: { maxCredits: 10 },
    })).toThrow(/10 秒/);
  });
});
