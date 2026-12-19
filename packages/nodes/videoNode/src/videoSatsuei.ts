import { markMessages } from "@toonflow/i18n/vue";
import { IconBolt, IconBulb, IconSparkles, IconWind } from "@tabler/icons-vue";
import { choice, numeric, timeField, tool, videoFrameRate, type VideoJob } from "./videoToolJob";

const gradePresets = markMessages({
  none: "无预设",
  morning: "清晨冷调",
  afternoon: "午后暖阳",
  dusk: "黄昏蓝紫",
  fluorescentHorror: "冷绿荧光惊悚",
  memory: "柔和回忆",
  crimsonAccent: "冷灰暗红焦点",
});

const flashStyles = markMessages({
  invert: "反色冲击",
  bw: "高对比黑白",
  white: "纯白闪切",
});

const flickerLevels = markMessages({
  low: "偶发轻闪",
  medium: "不规则闪烁",
  intense: "高频故障闪",
});

const blurDirections = markMessages({
  horizontal: "水平甩镜",
  vertical: "垂直速移",
});

export const satsueiTools = markMessages([
  tool("画质与调色", "satsuei-grade", "动漫摄影后期（Satsuei）", [
    choice("preset", "色彩脚本预设", gradePresets),
    numeric("bloom", "高光溢光（Bloom）", 0.25, 0, 1, 0.05),
    numeric("vignette", "暗角强度", 0.2, 0, 1, 0.05),
    numeric("grain", "胶片颗粒", 4, 0, 20, 1),
    numeric("chromaticAberration", "色散偏移（像素）", 0, 0, 6, 1),
  ], { icon: IconSparkles, menuField: "preset" }),
  tool("画质与调色", "impact-flash", "冲击帧（Koma-uchi）", [
    timeField,
    choice("style", "冲击样式", flashStyles),
    numeric("frames", "持续帧数", 2, 1, 4, 1),
  ], { icon: IconBolt, menuField: "style" }),
  tool("画质与调色", "fluorescent-flicker", "荧光灯故障闪烁", [
    numeric("intensity", "闪烁压暗强度", 0.55, 0.1, 0.85, 0.05),
    choice("frequency", "闪烁密度", flickerLevels),
  ], { icon: IconBulb, menuField: "frequency" }),
  tool("画质与调色", "whip-blur", "方向动态模糊", [
    choice("angle", "模糊方向", blurDirections),
    numeric("strength", "模糊强度（像素）", 16, 2, 40, 1),
  ], { icon: IconWind, menuField: "angle" }),
]);

const presetFilters: Record<string, string> = {
  none: "",
  morning: "eq=brightness=0.02:contrast=1.04:saturation=0.92,colorbalance=rs=-0.06:gs=0.02:bs=0.10:rh=-0.03:bh=0.06",
  afternoon: "eq=brightness=0.02:contrast=1.06:saturation=1.08,colorbalance=rs=0.10:gs=0.04:bs=-0.08:rh=0.08:gh=0.03:bh=-0.05",
  dusk: "eq=brightness=-0.04:contrast=1.10:saturation=0.90,colorbalance=rs=0.04:gs=-0.04:bs=0.14:rm=0.06:bm=0.08",
  fluorescentHorror: "eq=brightness=-0.05:contrast=1.18:saturation=0.72,colorbalance=rs=-0.10:gs=0.10:bs=0.06:rh=-0.06:gh=0.08:bh=0.04",
  memory: "eq=brightness=0.05:contrast=0.90:saturation=0.84,colorbalance=rs=0.08:gs=0.05:bs=-0.04:rh=0.06:gh=0.04",
  crimsonAccent: "eq=brightness=-0.04:contrast=1.16:saturation=0.45,colorbalance=rs=0.08:gs=-0.05:bs=0.06:rm=0.04:gm=-0.04:bm=0.04",
};

function runSatsueiGrade(job: VideoJob) {
  const preset = presetFilters[job.s("preset")] ?? "";
  const bloom = job.n("bloom");
  const vignette = job.n("vignette");
  const grain = Math.round(job.n("grain"));
  const ca = Math.round(job.n("chromaticAberration"));

  const preSteps: string[] = [];
  if (preset) preSteps.push(preset);

  const postSteps: string[] = [];
  if (ca > 0) postSteps.push(`format=rgba,rgbashift=rh=${ca}:bh=-${ca},format=yuv420p`);
  if (vignette > 0) {
    const angle = (Math.PI / (5 - 2 * Math.min(1, vignette))).toFixed(4);
    postSteps.push(`vignette=angle=${angle}`);
  }
  if (grain > 0) postSteps.push(`noise=alls=${grain}:allf=u`);

  if (bloom <= 0) {
    const chain = [...preSteps, ...postSteps].join(",");
    if (!chain) throw new Error("请至少启用一个摄影后期参数");
    return job.filter(chain);
  }

  // ACT: 模拟 OpenToonz Bloom Iwa 的柔和溢光：先隔离高光再高斯模糊，以 screen 混合回原画面，避免死白裁切。
  const baseLabel = preSteps.length ? "[graded]" : "[0:v:0]";
  const graph: string[] = [];
  if (preSteps.length) graph.push(`[0:v:0]${preSteps.join(",")}[graded]`);
  const sigma = (10 + bloom * 18).toFixed(1);
  const opacity = (0.15 + bloom * 0.45).toFixed(3);
  graph.push(`${baseLabel}split[src][glowSrc]`);
  graph.push(`[glowSrc]eq=brightness=-0.38:contrast=2.1,gblur=sigma=${sigma}[glow]`);
  const blended = postSteps.length ? "[bloomed]" : "[v]";
  graph.push(`[src][glow]blend=all_mode=screen:all_opacity=${opacity}${blended}`);
  if (postSteps.length) graph.push(`[bloomed]${postSteps.join(",")}[v]`);
  return job.mp4(job.command(), graph, job.audio ? "0:a:0?" : "");
}

function runImpactFlash(job: VideoJob) {
  const fps = videoFrameRate(job.video)?.fps ?? 24;
  const start = Math.max(0, Math.min(job.duration, job.n("time")));
  const count = Math.max(1, Math.min(4, Math.round(job.n("frames"))));
  const end = Math.min(job.duration, start + count / fps);
  if (end <= start) throw new Error("冲击帧时间点超出视频时长");
  const enable = `between(t,${start.toFixed(4)},${end.toFixed(4)})`;
  const style = job.s("style");
  if (style === "invert") return job.filter(`negate=enable='${enable}'`);
  if (style === "bw") return job.filter(`eq=saturation=0:contrast=2.8:brightness=0.12:enable='${enable}'`);
  return job.filter(`eq=brightness=1:contrast=1:enable='${enable}'`);
}

function runFluorescentFlicker(job: VideoJob) {
  const intensity = job.n("intensity");
  const frequency = job.s("frequency");
  // ACT: 用非整数倍频率正弦乘积构造不规则脉冲，通过 eq(eval=frame) 按帧动态压暗，避免机械节拍感。
  const threshold = frequency === "intense" ? "0.42" : frequency === "medium" ? "0.62" : "0.78";
  const drop = (intensity * 0.65).toFixed(3);
  return job.filter(`eq=brightness='-${drop}*gt(sin(t*13.7)*sin(t*29.3),${threshold})':eval=frame`);
}

function runWhipBlur(job: VideoJob) {
  const strength = Math.max(2, Math.round(job.n("strength")));
  if (job.s("angle") === "horizontal") return job.filter(`gblur=sigma=${strength}:sigmaV=0.01`);
  return job.filter(`gblur=sigma=0.01:sigmaV=${strength}`);
}

export async function runSatsuei(id: string, job: VideoJob) {
  switch (id) {
    case "satsuei-grade": return runSatsueiGrade(job);
    case "impact-flash": return runImpactFlash(job);
    case "fluorescent-flicker": return runFluorescentFlicker(job);
    case "whip-blur": return runWhipBlur(job);
    default: throw new Error("未知的摄影后期操作");
  }
}
