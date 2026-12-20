<template>
  <nodeSkeleton
    v-bind="nodeProps"
    :titleDetail="resolution"
    :processing="processingState"
    :topVisible="node.selected && !rendering"
    topWidth="max-content"
    :downloadUrl="previewUrl"
    :downloadName="outputFile?.url.split(/[\\/]/).at(-1)"
    :mediaAspect="activeMediaAspect"
    @fullscreen="player?.enterFullscreen()">
    <template #topActions>
      <el-button
        :icon="IconPlayerPlay"
        text
        :disabled="!canRender"
        :title="canRender ? 'Renderizar en OpenToonz' : 'Selecciona un modelo con setOpenToonzConfig para renderizar'"
        aria-label="Renderizar en OpenToonz"
        @click.stop="renderShot">Renderizar</el-button>
      <mediaToolMenu ref="toolMenu" :tools="actions?.tools ?? []" :source="outputFile" sourceKind="video" :disabled="rendering || actions?.processing" @select="actions?.openTool($event)" />
    </template>
    <template #topRightActions>
      <el-dropdown trigger="click" placement="bottom-end" :disabled="rendering || actions?.processing || !player?.ready || player?.capturing" @command="player?.captureFrame($event)">
        <el-button :icon="IconPhotoScan" :loading="player?.capturing" :disabled="rendering || actions?.processing || !player?.ready || player?.capturing" text title="Capturar fotograma" aria-label="Capturar fotograma" />
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="current" :icon="IconPhotoScan">Capturar fotograma actual</el-dropdown-item>
            <el-dropdown-item command="first" :icon="IconPlayerSkipBack">Capturar primer fotograma</el-dropdown-item>
            <el-dropdown-item command="last" :icon="IconPlayerSkipForward">Capturar último fotograma</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </template>
    <mediaNodePreview v-model:resolution="resolution" :src="previewUrl" class="videoContent nopan" :inert="rendering">
      <videoPlayer
        v-if="previewUrl"
        :key="outputIdentityKey"
        ref="player"
        :src="previewUrl"
        preload="metadata"
        @loadedmetadata="onVideoMetadata" />
      <div v-else class="videoEmpty" role="img" aria-label="Sin plano renderizado">
        <icon-movie :size="48" stroke="1.25" aria-hidden="true" />
      </div>
      <div v-if="errorText && !rendering" class="errorBanner nodrag nopan nowheel" role="alert" @pointerdown.stop @mousedown.stop @dblclick.stop>
        <span class="errorMessage">{{ errorText }}</span>
        <el-button class="errorClose" :icon="IconX" text circle title="Cerrar aviso" aria-label="Cerrar aviso" @click.stop="errorText = ''" />
      </div>
    </mediaNodePreview>
  </nodeSkeleton>
  <videoActions ref="actions" :file="outputFile" :src="previewUrl" :disabled="rendering" />
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, shallowRef, watch } from "vue";
import { ElButton, ElDropdown, ElDropdownMenu, ElDropdownItem, ElMessage } from "element-plus";
import { IconMovie, IconPlayerPlay, IconPhotoScan, IconPlayerSkipBack, IconPlayerSkipForward, IconX } from "@tabler/icons-vue";
import mediaNodePreview from "@toonflow/node-shared/mediaNodePreview";
import videoPlayer from "@toonflow/node-video/videoPlayer";
import { findNodeModel, getNodeModelKey, nodeSkeleton, nodeTools, useNode, useNodeInputs, z, type NodeAiModel, type NodeHandle } from "@toonflow/nodes-scaffold/runtime";
import { useMediaToolResult } from "@toonflow/node-shared/mediaTools";
import mediaToolMenu from "@toonflow/node-shared/mediaToolMenu";
import videoActions from "@toonflow/node-video/videoActions";

defineOptions({
  inheritAttrs: false,
  icon: IconMovie,
  handles: [
    { id: "script", type: "target", dataType: "STRING", label: "Guion" },
    { id: "ref", type: "target", dataType: "IMAGE", label: "Referencia" },
    { id: "video", type: "source", dataType: "VIDEO", label: "Video" },
  ] satisfies NodeHandle[],
});

const { id, node, nodeProps, outputs, files, ai, updateNodeInternals } = useNode({ label: "OpenToonz 2D" });
const { getTargetValues } = useNodeInputs();

const data = computed(() => node.data as { model?: string; timing?: string; look?: string; direction?: string });
data.value.timing ??= "twos";
data.value.look ??= "cel_bloom";
data.value.direction ??= "";
data.value.model ??= "";

const timing = computed({ get: () => data.value.timing ?? "twos", set: value => { data.value.timing = value; } });
const look = computed({ get: () => data.value.look ?? "cel_bloom", set: value => { data.value.look = value; } });
const direction = computed({ get: () => data.value.direction ?? "", set: value => { data.value.direction = value; } });
const modelKey = computed({ get: () => data.value.model ?? "", set: value => { data.value.model = value; } });

const models = shallowRef<NodeAiModel[]>([]);
const modelsLoading = ref(false);
const rendering = ref(false);
const statusText = ref("");
const errorText = ref("");
const player = ref<InstanceType<typeof videoPlayer>>();
const resolution = ref("");
const decodedAspect = ref(0);
const decodedAspectKey = ref("");
let cancelController: AbortController | undefined;

const outputFile = computed(() => outputs.value.video?.dataType === "VIDEO" ? outputs.value.video.value : undefined);
const { preview } = useMediaToolResult(node.id, "video");
const actions = ref<InstanceType<typeof videoActions>>();
const activeFile = computed(() => outputFile.value ?? preview.value);
const previewUrl = files.useFileUrl(() => activeFile.value, error => { errorText.value = `No se pudo leer el video: ${error instanceof Error ? error.message : String(error)}`; });
const outputIdentityKey = computed(() => `${activeFile.value?.url ?? ""}:${previewUrl.value}`);
const activeMediaAspect = computed(() => (previewUrl.value && decodedAspectKey.value === outputIdentityKey.value && decodedAspect.value > 0 ? decodedAspect.value : 0));
watch(outputIdentityKey, () => {
  decodedAspect.value = 0;
  decodedAspectKey.value = "";
}, { flush: "sync" });
const canRender = computed(() => !rendering.value && Boolean(findNodeModel(models.value, modelKey.value)));
const processingState = computed(() => rendering.value
  ? { text: statusText.value || "Renderizando en OpenToonz…", cancel: cancelRender }
  : false);

function matchesMediaSource(element: HTMLVideoElement | HTMLImageElement, expectedSrc: string) {
  if (!expectedSrc) return false;
  const resolvedExpected = new URL(expectedSrc, document.baseURI).href;
  return element.currentSrc
    ? element.currentSrc === resolvedExpected
    : element.getAttribute("src") === expectedSrc;
}

const onVideoMetadata = computed(() => {
  const boundKey = outputIdentityKey.value;
  return (event: Event) => { void resizeVideo(event, boundKey); };
});

async function resizeVideo(event: Event, expectedKey: string) {
  if (expectedKey !== outputIdentityKey.value) return;
  const video = event.currentTarget as HTMLVideoElement | null;
  const currentPlayer = player.value;
  if (!video || !currentPlayer || !(currentPlayer.$el instanceof Element) || !currentPlayer.$el.contains(video)) return;
  if (!matchesMediaSource(video, currentPlayer.previewSrc)) return;
  if (!video.videoWidth || !video.videoHeight) return;
  decodedAspect.value = video.videoWidth / video.videoHeight;
  decodedAspectKey.value = expectedKey;
  await nextTick();
  updateNodeInternals();
}

onMounted(() => { void loadModels(); });

async function loadModels() {
  if (modelsLoading.value) return;
  modelsLoading.value = true;
  try {
    models.value = await ai.getModels();
    if (!findNodeModel(models.value, modelKey.value) && models.value.length) {
      modelKey.value = getNodeModelKey(models.value[0]!);
    }
  } catch (error) {
    errorText.value = `No se pudieron cargar los modelos: ${error instanceof Error ? error.message : String(error)}`;
  } finally {
    modelsLoading.value = false;
  }
}

function readScriptInput(): string {
  for (const value of getTargetValues(id, "script")) {
    if (value.dataType === "STRING" && typeof value.value === "string" && value.value.trim()) return value.value.trim();
  }
  return "";
}

function readRefInput(): { url: string; mimeType: string } | undefined {
  for (const value of getTargetValues(id, "ref")) {
    if (value.dataType === "IMAGE" && value.value && typeof value.value === "object" && "url" in value.value && value.value.url) {
      return { url: String(value.value.url), mimeType: String(("mimeType" in value.value && value.value.mimeType) || "image/png") };
    }
  }
  return undefined;
}

async function imageToDataUrl(url: string, mimeType: string) {
  const buffer = await files.getWorkspaceFiles().read(url);
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return `data:${mimeType || "image/png"};base64,${btoa(binary)}`;
}

const opentoonzToolNames = [
  "opentoonz_info", "opentoonz_scene_context", "opentoonz_create_scene", "opentoonz_list_scenes",
  "opentoonz_set_scene_settings", "opentoonz_add_layer", "opentoonz_set_parent", "opentoonz_set_pivot", "opentoonz_draw",
  "opentoonz_import_image", "opentoonz_import_svg", "opentoonz_set_exposure", "opentoonz_set_keyframe",
  "opentoonz_camera_move", "opentoonz_camera_follow", "opentoonz_follow_through", "opentoonz_animate_action",
  "opentoonz_contact_sheet", "opentoonz_set_layer", "opentoonz_clear_keyframes", "opentoonz_remove_look",
  "opentoonz_physics_bounce", "opentoonz_physics_jump", "opentoonz_lip_sync", "opentoonz_blink",
  "opentoonz_preview_frame", "opentoonz_validate_scene", "opentoonz_render", "opentoonz_style_guide",
  "opentoonz_list_looks", "opentoonz_apply_look", "opentoonz_anatomy_reference", "opentoonz_build_character",
  "opentoonz_ink_layer", "opentoonz_paint", "opentoonz_walk_cycle", "opentoonz_add_peg",
];

const opentoonzRequiredSkills = [
  "animeOpenToonz",
  "opentoonzMotionCraft",
  "opentoonzCharacterCrafting",
  "opentoonzEnvironmentCrafting",
  "opentoonzSatsueiAndFx",
  "opentoonzDirectingAndEmotion",
];

const systemPrompt = `Eres el director de animación 2D de este nodo OpenToonz. Produces UN plano anime completo con las herramientas opentoonz_* (OpenToonz real vía tcomposer), a 24 fps.
Antes de crear o modificar la escena, lee tus skills asignadas con skillOperator(action="read", name="animeOpenToonz"), skillOperator(action="read", name="opentoonzMotionCraft") y, según la tarea, skillOperator(action="read", name="opentoonzCharacterCrafting") (personajes 360°/swaps), skillOperator(action="read", name="opentoonzEnvironmentCrafting") (escenarios seccionados 2.35:1, capas Book y props), skillOperator(action="read", name="opentoonzSatsueiAndFx") (satsuei, looks, FX, opacidad y color script) y skillOperator(action="read", name="opentoonzDirectingAndEmotion") (cámara, follow_through, transiciones, POVs y lenguaje emocional). Si ensamblas movimiento desde un shotSheet, lee también skillOperator(action="read", name="animeOpenToonz", path="references/motionConstruction.md"); si trabajas con rigs híbridos, cel swapping o entorno multiplano/satsuei, consulta references/hybridRigBlueprint.md y references/environmentAndSatsuei.md en opentoonzMotionCraft.
Flujo mínimo obligatorio: crea la escena con el nombre indicado; añade capas en orden BG → MG → CHAR → FG; dibuja o importa contenido en cada capa (draw, import_image, import_svg); fija la exposición en el xsheet con set_exposure según el timing pedido (twos = cada dibujo dura 2 frames, ones = 1 frame por dibujo, threes = 3 frames);keyframea cámara/personajes con set_keyframe/camera_move si la dirección lo pide; llama opentoonz_validate_scene; si algo sale mal, corrígelo con opentoonz_preview_frame antes de renderizar. Nunca renderices una escena vacía.
Renderiza al final con opentoonz_render pasando exactamente el targetRelativePath indicado y la cadence del nodo (obligatoria), para que el MP4 quede adoptado en el workspace tras superar el gate pre-render. Las escenas .tnz y los niveles .pli quedan en el proyecto sandbox para edición manual posterior en OpenToonz.
Ensambla ESTRICTAMENTE desde el shotSheet (hoja de exposición, ver skill §6 y references/motionConstruction.md): importa las poses listadas, expone según el chart, aplica la secundaria y la cámara declarados, reparte la traslación entre poses (nunca un dibujo único desplazado >30 px) y no re-hagas el timing ni improvises otro. Pasa el texto íntegro de la hoja como parámetro shotSheet en opentoonz_validate_scene y en opentoonz_render: el gate compara journal vs sheet (SHEET_MISMATCH). Sin shotSheet, rechaza cualquier beat de locomoción o acting: no renderices, no traduzcas un dibujo único como sustituto y devuélvelo indicado en tu resumen (qué beat falta y qué hoja necesitas); si falta una familia mínima de la hoja, igual: no renderices.
Trabaja con pasos pequeños y termina con un resumen de una o dos frases.`;

async function postSingleAgent(path: string, body: unknown, signal: AbortSignal) {
  const response = await fetch(`/api/singleAgent/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-toonflow-workspace": "1" },
    body: JSON.stringify(body),
    signal,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.code !== 200) {
    throw new Error(`singleAgent/${path} falló (HTTP ${response.status}): ${typeof result?.message === "string" ? result.message : "error desconocido"}`);
  }
  return result.data as any;
}

async function runOpenToonzAgent(input: {
  directory: string;
  providerId: string;
  modelId: string;
  prompt: string;
  systemPrompt: string;
  images: { type: "image"; mimeType: string; data: string }[];
  signal: AbortSignal;
  onStatus(message: string): void;
}) {
  const created = await postSingleAgent("create", {
    directory: input.directory,
    systemPrompt: input.systemPrompt,
    skills: opentoonzRequiredSkills,
    tools: [{ plugin: "opentoonz", names: opentoonzToolNames }],
  }, AbortSignal.timeout(20000));
  const sessionId = typeof created?.sessionId === "string" ? created.sessionId : "";
  if (!sessionId) throw new Error("El host no devolvió una sesión de agente válida");
  let completed = false;
  try {
    const startRun = (withImages: boolean) => fetch("/api/singleAgent/run", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-toonflow-workspace": "1" },
      body: JSON.stringify({
        sessionId,
        runId: crypto.randomUUID(),
        providerId: input.providerId,
        modelId: input.modelId,
        prompt: input.prompt,
        ...(withImages && input.images.length ? { images: input.images } : {}),
      }),
      signal: input.signal,
    });
    let response = await startRun(true);
    if (response.status === 400 && input.images.length) {
      // ACT: hosts antiguos sin campo images rechazan el run; se reintenta sin adjuntos.
      await response.clone().json().catch(() => null);
      response = await startRun(false);
    }
    if (!response.ok || !response.body) {
      const error = await response.json().catch(() => null);
      throw new Error(`No se pudo iniciar el agente (HTTP ${response.status}): ${typeof error?.message === "string" ? error.message : "error desconocido"}`);
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let pending = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      pending += decoder.decode(value, { stream: !done });
      let end: number;
      while ((end = pending.indexOf("\n")) >= 0) {
        const line = pending.slice(0, end).trim();
        pending = pending.slice(end + 1);
        if (!line) continue;
        const event = JSON.parse(line);
        if (!event || typeof event.type !== "string") continue;
        if (event.type === "error") throw new Error(typeof event.message === "string" && event.message ? event.message : "El agente de OpenToonz falló");
        if (event.type === "tool" && event.tool?.status === "running" && typeof event.tool.name === "string") {
          input.onStatus(`OpenToonz: ${event.tool.name}`);
        }
        if (event.type === "clientTool") throw new Error("El agente pidió una herramienta de cliente que este nodo no registra");
        if (event.type === "complete") completed = true;
      }
    }
    if (!completed) throw new Error("La sesión del agente terminó sin completar el render");
  } finally {
    await postSingleAgent("control", { sessionId, action: "close" }, AbortSignal.timeout(15000)).catch(() => undefined);
  }
}

const timingDescriptions: Record<string, string> = {
  twos: "on 2s (cada dibujo dura 2 frames; diálogo y acción normal)",
  ones: "on 1s (un dibujo por frame; sakuga y acción rápida)",
  threes: "on 3s (cada dibujo dura 3 frames; holds y diálogo pausado)",
};

const lookDescriptions: Record<string, string> = {
  cel_bloom: "cel_bloom: sombras duras de dos tonos, halo luminoso suave",
  ghibli_diffusion: "ghibli_diffusion: acuarela difusa, fondos atmosféricos, línea suave",
  tv_sharp: "tv_sharp: línea nítida, color plano de serie TV, contraste alto",
};

function setOutput(url: string, mimeType: string) {
  const value = url.replaceAll("\\", "/").trim();
  if (!value || value.startsWith("/") || value.split("/").includes("..")) {
    throw new Error(`La salida debe ser una ruta relativa al workspace: ${url}`);
  }
  if (!mimeType.toLowerCase().startsWith("video/")) throw new Error(`mimeType debe ser video/*: ${mimeType}`);
  outputs.value.video = { dataType: "VIDEO", value: { url: value, mimeType } };
  return { url: value, mimeType };
}

async function startRender(externalSignal?: AbortSignal) {
  if (rendering.value) throw new Error("Ya hay un render en curso en este nodo");
  const model = findNodeModel(models.value, modelKey.value) ?? (await loadModels(), findNodeModel(models.value, modelKey.value));
  if (!model) throw new Error("Selecciona primero un modelo para el agente interno");
  const script = readScriptInput();
  const directionText = direction.value.trim();
  if (!script && !directionText) {
    throw new Error("Conecta un texto a la entrada Guion o escribe la dirección del plano");
  }
  const ref = readRefInput();
  const { directory } = await files.getWorkspaceFiles().list();
  const controller = new AbortController();
  cancelController = controller;
  const signal = externalSignal ? AbortSignal.any([externalSignal, controller.signal]) : controller.signal;
  rendering.value = true;
  errorText.value = "";
  statusText.value = "Conectando con el agente de OpenToonz…";
  try {
    const timestamp = Date.now();
    const sceneName = `shot_${timestamp}`;
    const targetRelativePath = `assets/${id}/shot_${timestamp}.mp4`;
    const images = ref ? [{ type: "image" as const, mimeType: ref.mimeType, data: (await imageToDataUrl(ref.url, ref.mimeType)).split(",", 2)[1] ?? "" }] : [];
    const prompt = [
      `Produce el plano en la escena nueva "${sceneName}" (24 fps).`,
      `Timing: ${timingDescriptions[timing.value] ?? timing.value}.`,
      `Look: ${lookDescriptions[look.value] ?? look.value}.`,
      script ? `Guion del plano:\n${script}` : undefined,
      directionText ? `Dirección del plano:\n${directionText}` : undefined,
      ref ? `Hay una imagen de referencia adjunta a esta petición y también en el workspace en ${ref.url}: úsala como referencia visual del plano (personaje/ambiente) e impórtala a su capa con opentoonz_import_image pasando exactamente esa ruta relativa (el puente la resuelve contra el workspace); no la uses como fondo final salvo que la dirección lo pida.` : undefined,
      `Al renderizar pasa exactamente targetRelativePath="${targetRelativePath}", cadence="${timing.value}" (obligatorio: el gate pre-render lo verifica contra el xsheet real) y, si el personaje vive en capas con nombre claro (CHAR…), characterLayers con esos nombres. Corrige cualquier violación RENDER_BLOCKED antes de rendirte: el gate no se negocia.`,
      /SHOT_SHEET/.test(`${script ?? ""}\n${directionText}`) ? `La petición incluye un SHOT_SHEET: es el contrato de movimiento del plano. Ensambla solo desde su chart (poses, exposiciones, traslación repartida, secundaria, cámara, look), valida con opentoonz_validate_scene pasando shotSheet con el texto íntegro de la hoja, y renderiza pasándolo también como shotSheet. La cadence de la hoja debe coincidir con la del nodo ("${timing.value}"); si no coincide, detente y dilo en tu resumen en vez de improvisar otro timing. Reporta en tu resumen final el estado (sheet recibido, blocking validado, violaciones SHEET_MISMATCH si las hubo) y los artefactos producidos.` : `La petición NO incluye SHOT_SHEET: si el plano contiene beats de locomoción o acting con personaje, recházalos sin renderizar y pide la hoja en tu resumen; solo procede sin hoja en planos sin personaje en movimiento.`,
    ].filter(Boolean).join("\n\n");
    await runOpenToonzAgent({
      directory,
      providerId: model.providerId,
      modelId: model.modelId,
      prompt,
      systemPrompt,
      images,
      signal,
      onStatus: message => { statusText.value = message; },
    });
    const fileName = targetRelativePath.split("/").at(-1)!;
    const { entries } = await files.getWorkspaceFiles().list(`assets/${id}`);
    if (!entries.some(entry => entry.type === "file" && entry.name === fileName)) {
      throw new Error(`El agente terminó pero no adoptó el render en ${targetRelativePath}`);
    }
    const adopted = setOutput(targetRelativePath, "video/mp4");
    statusText.value = "Plano renderizado";
    ElMessage.success("Plano renderizado en OpenToonz");
    return adopted;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    errorText.value = message;
    statusText.value = "";
    throw error;
  } finally {
    rendering.value = false;
    if (cancelController === controller) cancelController = undefined;
  }
}

function cancelRender() {
  cancelController?.abort(new Error("Render cancelado por el usuario"));
}

async function renderShot() {
  try {
    await startRender();
  } catch { /* el error ya quedó en errorText */ }
}

function getConfig() {
  const selected = findNodeModel(models.value, modelKey.value);
  return {
    config: {
      model: modelKey.value,
      providerId: selected?.providerId ?? "",
      modelId: selected?.modelId ?? "",
      timing: timing.value,
      look: look.value,
      direction: direction.value,
    },
    rendering: rendering.value,
    statusText: statusText.value,
    errorText: errorText.value || undefined,
    outputs: outputs.value,
    models: models.value.map(item => ({
      key: getNodeModelKey(item),
      providerId: item.providerId,
      providerLabel: item.providerLabel,
      modelId: item.modelId,
      label: item.label,
    })),
  };
}

nodeTools.register({
  name: "getOpenToonzConfig",
  description: "Lee la configuración actual del nodo OpenToonz 2D (modelo, timing, look, dirección), el estado de render/error, la salida VIDEO y los modelos disponibles.",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    if (!models.value.length) await loadModels();
    signal?.throwIfAborted();
    return getConfig();
  },
});

nodeTools.register({
  name: "setOpenToonzConfig",
  description: "Actualiza la configuración del nodo OpenToonz 2D (model o providerId+modelId, timing twos/ones/threes, look cel_bloom/ghibli_diffusion/tv_sharp, direction) sin iniciar render.",
  parameters: z.strictObject({
    model: z.string().min(1).optional(),
    providerId: z.string().min(1).optional(),
    modelId: z.string().min(1).optional(),
    timing: z.enum(["twos", "ones", "threes"]).optional(),
    look: z.enum(["cel_bloom", "ghibli_diffusion", "tv_sharp"]).optional(),
    direction: z.string().max(20000).optional(),
  }).refine(args => (args.providerId === undefined) === (args.modelId === undefined), "providerId y modelId deben proporcionarse juntos"),
  async execute(args, { signal }) {
    signal?.throwIfAborted();
    if (rendering.value) throw new Error("Hay un render en curso; espera o detén el render antes de cambiar la configuración");
    if (args.model !== undefined || args.modelId !== undefined) {
      if (!models.value.length) await loadModels();
      signal?.throwIfAborted();
      if (rendering.value) throw new Error("Hay un render en curso; espera o detén el render antes de cambiar la configuración");
      const choice = args.modelId !== undefined
        ? findNodeModel(models.value, { providerId: args.providerId ?? "", modelId: args.modelId })
        : findNodeModel(models.value, args.model!);
      if (!choice) throw new Error("Selecciona un modelo válido devuelto por getOpenToonzConfig");
      modelKey.value = getNodeModelKey(choice);
    }
    if (args.timing !== undefined) timing.value = args.timing;
    if (args.look !== undefined) look.value = args.look;
    if (args.direction !== undefined) direction.value = args.direction;
    return getConfig();
  },
});

nodeTools.register({
  name: "renderOpenToonzScene",
  description: "Renderiza el plano 2D de este nodo OpenToonz con el agente interno y las herramientas opentoonz_*: usa el guion conectado, la referencia, el timing y el look configurados, adopta el MP4 en assets/<nodeId>/shot_<ts>.mp4 y lo asigna a la salida VIDEO. Devuelve { url, mimeType }.",
  parameters: z.strictObject({}),
  async execute(_args, { signal }) {
    signal?.throwIfAborted();
    return startRender(signal);
  },
});

nodeTools.register({
  name: "setOpenToonzOutput",
  description: "Asigna un video existente del workspace a la salida VIDEO de este nodo OpenToonz sin renderizar (url relativa, ej. assets/<nodeId>/shot_<ts>.mp4). Devuelve { url, mimeType }.",
  parameters: z.strictObject({
    url: z.string().trim().min(1),
    mimeType: z.string().trim().min(1).default("video/mp4"),
  }),
  execute({ url, mimeType }) {
    return setOutput(url, mimeType);
  },
});
</script>

<style scoped lang="scss">
.videoContent {
  &[inert] :deep(.playerControls) { visibility: hidden; }
  .nodeSkeleton.resized & {
    height: 100%;
    min-height: 0;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    --nodeMediaHeight: 100%;

    .videoEmpty { min-height: 0; height: 100%; }
  }

  position: relative;
  display: grid;
  place-items: center;
  min-height: 144px;
  overflow: hidden;
  border-radius: var(--el-border-radius-base);

  .videoEmpty {
    display: grid;
    place-items: center;
    min-height: 144px;
    color: var(--el-text-color-placeholder);
  }

  .errorBanner {
    position: absolute;
    left: 8px;
    right: 8px;
    bottom: 8px;
    z-index: 2;
    display: flex;
    align-items: flex-start;
    gap: 6px;
    max-height: calc(100% - 16px);
    padding: 6px 8px;
    overflow: auto;
    border: 1px solid color-mix(in srgb, var(--el-color-danger) 45%, transparent);
    border-radius: var(--el-border-radius-base);
    background: color-mix(in srgb, var(--el-bg-color-overlay) 92%, transparent);
    color: var(--el-color-danger);
    font-size: 12px;
    line-height: 1.4;

    .errorMessage {
      flex: 1;
      min-width: 0;
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }

    .errorClose {
      flex: none;
      width: 20px;
      height: 20px;
      margin: 0;
      padding: 0;
      color: inherit;
    }
  }
}
</style>
