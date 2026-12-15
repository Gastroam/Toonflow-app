# Revisión de consistencia de instrucciones

Baseline: `7db4112c4379587d63f59ed96715f5323f33d83b`. Estado: pendiente de revisión del propietario, sin commit, publicación ni reinicio.

## Instrucciones resultantes

Se reutilizan decisiones y autorizaciones explícitas dentro de su alcance. Guion, storyboard y planificación autorizados pueden preceder al estilo; los medios dependientes esperan su aprobación. El lienzo nativo sigue como ruta predeterminada; las herramientas nativas directas requieren elección explícita y los mismos límites. Cada autorización cubre proveedor, modelo, cantidad, prompt literal, identidad y orden de referencias, parámetros, ejecuciones y topes aplicables; no autoriza reenvíos inciertos.

## Cambios revisables

- `apps/server/src/agent/runtime/prompt.ts`: elimina selección comercial predeterminada; incluye audio y solicitud completa; permite planificación previa y avance autorizado entre fases.
- `apps/server/src/utils/mcp/servers.ts`: adjunta la misma guía sin consumo a cada herramienta Google Flow reconocida por `gflow mcp run --no-spend`; conserva la deduplicación existente de `buildSystemPrompt`. La guía admite herramientas nativas directas explícitamente autorizadas.
- `packages/skills/workflow/SKILL.md` (4.4.0 → 4.4.1), preferencias, estilo global y estilo de respuesta: elimina reconfirmaciones y rondas artificiales; sustituye relecturas completas por verificación dirigida sin relajar igualdad literal; conserva aceptación creativa y gasto.
- `scienceExplainer.md`: preguntas solo pendientes y locución autorizada antes de S4–S5; S6 conserva mezcla y subtítulos.
- `canvas/references/videoProduction.md`: solicitud completa; fases autorizadas sin separación obligatoria; referencias múltiples, singleImage, fotogramas inicial/final o texto según capacidad real.
- `README.md`: sección breve específica del fork LATAM.
- `.agent/multiTenant.md` y `.agent/multiTenantContext.md`: las traducciones suministradas aparecieron durante la revisión; comparación binaria idéntica con las de `/home/aleks/Downloads/`. Se conservaron sin editar y sin cambios de arquitectura multiinquilino.

## Instalación efectiva inspeccionada

El proceso de escritorio observado (PID 1766021, puerto 32931) tiene `TOONFLOW_DATA_DIR` apuntando al `data/` de este checkout. `data/settings.json` no tiene `settings.agentSystemPrompt`; usa el prompt por defecto del binario cargado. `data/AGENTS.md` no existe: no hay instrucciones globales guardadas. La configuración no contiene lista de skills deshabilitadas.

Skills instaladas: workflow 4.4.0 al inicio, ahora 4.4.1; canvas 2.3.0; v118workflow se conserva; explicadores no declara versión. La copia instalada de cada uno de los seis documentos workflow/canvas afectados coincidía con el baseline antes de sincronizarla. Solo esos seis archivos se sincronizaron a `data/skills`; no se copiaron árboles completos ni preferencias. La compilación actualiza los artefactos de build, sin modificar el binario que ya ejecuta el escritorio.

Se inspeccionaron AGENTS de `/home/aleks/Videos/explainer-videos` (plantilla pendiente), `/home/aleks/Videos/dinos-dia` (estilo, Google Flow nano3/Omni y formato confirmados) y `data/workspaces/cxl31aQualification` (preferencias personalizadas confirmadas). `/home/aleks/Videos/explicador-video/AGENTS.md` no existe. No hay overrides `skill/` en estos directorios. Se conservaron todos sus contenidos y los identificadores legacy `画风`, `模型`, `画幅`, `生产偏好`; no se afirma compatibilidad para renombrarlos.

La skill personalizada `data/skills/explicadores/SKILL.md` solo existe en instalación ignorada por Git. Se modificaron tres párrafos: planificación antes de estilo con aprobación previa a medios dependientes; autorización de solicitud completa; locución autorizada como reloj maestro antes de S4–S5. Sus referencias y demás personalizaciones se conservaron. `references/vozYWhisper.md` ya describe procesamiento Whisper nativo y SRT por segmentos, sin inventar tiempos por palabra; no necesitaba cambios.

## Trazas existentes

Se compararon cuatro sesiones de explainer-videos, Sovereign y dinos-dia. Dos no contienen llamadas de herramientas. La sesión activa de explainer-videos tiene cuatro llamadas a skillOperator (listado y tres lecturas distintas), una pregunta que propone Toonflow comercial por defecto y una plantilla pendiente; esta propuesta contradice el criterio nuevo de descubrimiento neutral.

Dinos-dia tiene 17 llamadas a skillOperator, sin lecturas duplicadas del mismo recurso, cinco preguntas, 24 read, 59 nodeTools, nueve getNodeTools, 14 sandbox, 52 ffmpeg y cinco ffprobe. No toda repetición es redundancia: hay cambios de fase y recuperación. Cinco getConfig incluyen consultas repetidas de nodos de audio/vídeo; antes de repetir se debe comprobar si la configuración o el contexto cambió. Las exigencias previas de relectura literal y pausa por documento promovían llamadas y preguntas evitables.

Errores observados: nombre de herramienta malformado; generateAudio con una propiedad adicional no admitida; tres intentos FFmpeg con color interpretado como archivo; voice_tts MCP con ruta fuera del directorio permitido (charged: no). No se observó un error explícito de descubrimiento de proveedor: no se atribuyen esos errores a catálogo ausente. El uso directo de voz MCP es histórico; no prueba autorización nativa ni queda habilitado por estas correcciones. No se reprodujeron llamadas.

## Verificación y límites

Completados: typecheck de apps/server; build de apps/server (incluye build MCP); git diff --check; comparación de traducciones; cotejo previo y posterior de las seis copias instaladas. Sin servicios nuevos, llamadas de generación, modelos pagados, dependencias ni archivos de pruebas.

El escritorio activo conserva el código empaquetado anterior hasta una actualización/reinicio autorizado; los documentos instalados corregidos se leen en la siguiente carga pertinente. Las sesiones ya abiertas pueden conservar contexto antiguo. No se certifica comportamiento conversacional nuevo sin un turno real; no se ejecutó uno para evitar consumo. Tampoco se ejecutó Whisper, se descargaron pesos o se inventó alineación por palabra.

Las reglas históricas de workflow/old y v118workflow se conservan como versiones optativas; no deben mezclarse con workflow actual. Los SOP no revisados pueden conservar preguntas por etapas: para el flujo actual se aplica reutilización de decisiones y ausencia de rondas artificiales del SKILL principal. Las condiciones comerciales de reembolso del prompt permanecen limitadas a modelos Toonflow; no constituyen proveedor predeterminado. El contenido chino restante de .agent/apiRouterMap.md, apiRouterRoutes.md y multiTenantCoverage.md no tiene traducción suministrada localizada y queda fuera de estos dos reemplazos.
