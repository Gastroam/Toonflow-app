# CREATIVE-1.7 — Plan de implementación y cualificación creativa

> Secuencia propuesta tras la puerta CREATIVE-1.0–1.5 (Owner Creative Architecture Review). Cada fase requiere autorización explícita del propietario antes de ejecutarse. Sin nuevo gestor de producción, sin nuevo motor cinematográfico, sin dependencias no autorizadas, sin compatibilidad legada innecesaria.

## 0. Cualificación documental/estructural (casos de planificación)

Antes de tocar skills, el nuevo planteamiento debe permitir planificar correctamente, sobre papel:

1. Explicador científico completamente programático (R1).
2. Cortometraje cinematográfico mediante Google Flow (R2).
3. Previsualización espacial mediante TrumanMap (R3).
4. Narrativa híbrida TrumanMap + Google Flow (R5 = R3→R2 por plano).
5. Documental con material importado y Remotion (R5 = importado + R1).
6. Motion graphics sin generación audiovisual externa (R1).

Verificación por caso (checklist del contrato): el agente identifica el tipo de producción y el material recibido como decisiones separadas; selecciona la ruta apropiada sin obligar un motor específico; activa únicamente las skills relevantes; puede combinar tecnologías por plano; respeta referencias aprobadas (Charter §13); reconoce capacidades bloqueadas; no inicia gasto sin autorización; reutiliza assets existentes; no pide aprobaciones redundantes; no inventa resultados ni capacidades. Cualificación inicial documental y estructural: **no** se producen seis vídeos ni suites artificiales. Estos seis casos se documentan como planes de shot list (contrato CREATIVE-1.4) en la fase siguiente a la aprobación, no en esta puerta.

## 1. Saneamiento previo (bloqueante, barato)

Antes de incorporar conocimiento nuevo, resolver lo que hoy impide que el conocimiento cargue o se lea bien (auditoría F1, F11, F9b):

1. **Deriva runtime/repo (F1)**: forzar la resiembra de skills desde el repo (o mecanismo equivalente con revisión registrada) para que `workflow`/`canvas`/`explicadores`/`v118workflow` cargados sean los del repo; verificar por hash o inventario tras el cambio.
2. **Colisión `workflow/old/` (F11)**: retirar el legacy del árbol escaneable como skill (preservarlo fuera de `packages/skills/workflow/` o renombrar su frontmatter) para que nunca compita con `name: workflow`.
3. **Índices al día (F9b)**: lista de lectura obligatoria y directorio de routing alineados con los ficheros reales (Flow Music, router Remotion, método ElevenLabs) — o dejar de ser listas cerradas.

## 2. Incorporación de conocimiento externo (solo lo aprobado en la evaluación)

1. **`shot-director`** (MIT): incorporar como referencia de conocimiento de dirección transversal en la capa de coordinación/dirección, conservando `LICENSE`/`NOTICE.md` y la atribución a Adrian Punk. Adaptación: su marco «prompt para generador IA» se traduce a shot list + salidas por motor (contrato CREATIVE-1.4); sin scripts (no los tiene). No se instala como skill ejecutable con autoridad: es conocimiento.
2. **`still-to-film`** (MIT): adapt-transform selectivo — parámetros de cámara virtual y rangos seguros, regla «algo vivo en cada frame», pipeline animatic→look-test→finish y QA (contact sheet, flash scan, frame 0 = cover) como conocimiento en la ruta R4. Rechazado: `prep_plate.py`, plantilla HyperFrames/CDN, ejemplo Blender, `ROADMAP.md` como compromiso. Sin PyTorch/HF/Blender/HyperFrames.
3. **Remotion upstream 4.0.550**: sin licencia para textos — nada verbatim. Reescribir en nuestras referencias (redacción propia): animación editable inline/perceptual-scale, media actual (`<Video>`/`<Audio>`), TransitionSeries y timing-props, catálogo de efectos y color, fuentes y texto medido, audio avanzado; campos `Caption`/`parseSrt` como conceptos junto al TimingDocument. Rechazado: create/elements/upgrade/docs/license como instrucciones (auto-install, CLI directo, red externa, gasto).

## 3. Evolución de skills propias (una sola coordinación)

1. **`workflow`**: separar material recibido de tipo de producción en el encargo; graduar proceso y aprobaciones por decisión irreversible/gasto (una sola cadencia, sin interrogatorio serial); alcanzar las rutas por §6 (Remotion, TrumanMap como origen de previs, ElevenLabs con sus modos de sincronización); duraciones derivadas de narración/material; firme-vs-adaptable en todo el texto; paso obligatorio de «subir calidad para el final» tras borradores a baja especificación.
2. **`storyboard`**: una sola definición con puerta graduada (mini-fragmento de prueba → storyboard completo solo cuando coste/serialidad lo justifica); sin duración uniforme ni cantidad fija de planos.
3. **`explicadores`**: sin cambios de fondo salvo retirar la duplicación S0–S7 cuando `workflow` incorpore la distinción de rutas; mantener recomendación adaptable y no-obligación de Remotion.
4. **`canvas`**: manual operativo únicamente (sin cadencia de aprobación propia ni método paralelo de producción).
5. **`v118workflow`**: se conserva como pipeline episódico exprés del propietario; deja de competir como coordinación general.
6. **Charter**: actualizar §9 si el backbone deja de ser uniforme por obligación (decisión del propietario en la revisión de arquitectura; F13).

## 4. Piloto CREATIVE-REM-1 (línea especializada, tras §1–§3 o en paralelo si se autoriza)

Según `CREATIVE-REM-1_Pilot_Shot_Design.md`: fotogramas representativos de las 3 variantes (explosión inicial, transferencia binaria, ignición de capa) → aceptación creativa del propietario → clips completos en composiciones separadas → comparación original/variante → solo las técnicas demostradas pasan a las referencias generales de Remotion. Sin regenerar locución ni música; sin gasto externo; el original intacto.

## 5. Orden sugerido y puertas

| Fase | Contenido | Puerta |
|---|---|---|
| 0 | Cualificación documental de los 6 casos (§0) | Propietario aprueba planes |
| 1 | Saneamiento de carga e índices (§1) | Verificación por inventario/hash |
| 2 | Conocimiento externo aprobado (§2) | Propietario aprueba incorporación |
| 3 | Evolución de skills propias (§3) | Aceptación de uso real (único tester) |
| 4 | Piloto CREATIVE-REM-1 (§4) | Aceptación de fotogramas, luego de clips |

Preservado en todo el plan: MCP-MEDIA-2a, GF-MUS-4b, ELV-1 y NEX-REM; producciones, recursos, preferencias y decisiones creativas existentes. Sin generaciones facturables en fases 0–2; la primera generación de cada ruta nueva sigue siendo del propietario.
