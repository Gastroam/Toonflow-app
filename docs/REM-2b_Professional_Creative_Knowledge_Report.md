# REM-2b — Professional Creative Knowledge Integration

> Rama `feature/rem-2-integrated-production-pipelines` desde `76133642`. Documentos rectores: auditoría, registro, arquitectura y plan REM-2a. Sin operaciones facturables, sin modificar instalaciones externas ni personalizaciones del propietario, sin MEM-1, sin merge ni empaquetado. Detenido en **REM-2b — Professional Creative Knowledge Acceptance**.

## 1. Índice de conocimiento audiovisual incorporado

| Bloque | Destino en el repo | Contenido |
|---|---|---|
| Explainer (completo) | `packages/skills/explicadores/` (nueva, propia) | Metodología S0–S7 especializada: contrato de 10 criterios, técnicas visuales elegidas por fenómeno, sincronía por palabra, montaje/entrega |
| Remotion técnico | `workflow/references/remotion/` (4 referencias nuevas) | Composición/props/animación; SVG/diagramas/datos/partículas; cámara/tipografía/subtítulos; render/Studio/revisión no destructiva |
| Storytelling/episódico | `storyDevelopment.md`, `scriptsAndNarration.md` (ampliaciones REM-2b) | Arco por métodos que se agotan, conflicto en capas, subtexto operativo, continuidad como contrato, escaleta, adaptación |
| Dirección cinematográfica y de arte | `shotDesign.md`, `lightingAndColor.md`, `actingAndMovement.md`, `assetDesign.md` (ampliaciones) | Jerarquía de composición, escala de planos, óptica/profundidad, identidad cromática, subtexto corporal, identidad por silueta |
| Voz, música y sonido | `voiceAndDialogueProduction.md`, `musicalDirection.md`, `sound.md` (ampliaciones) | Interpretación, pronunciación como activo, narración documental, leitmotivs, sonido diegético, silencio narrativo, inteligibilidad |
| Edición y entrega | `segmentationAndAssembly.md`, `canvasAndDelivery.md` (ampliaciones) | Selección por criterio, ritmo por acción, transiciones justificadas, aceptación por destino |
| Rutas | `remotionProduction.md` | Enlace a las 4 referencias técnicas (progressive disclosure) |
| Preservados | `canvas`, `v118workflow`, storyboardTeam (runtime) | Sin cambios funcionales |

Total nuevo: `explicadores` (SKILL.md + 3 referencias, ~19,6 KB) + 4 referencias Remotion (~12,2 KB) + ~122 líneas de ampliaciones en 11 métodos existentes.

## 2. La skill `explicadores` (la excepción autorizada)

Versión **propia y original** en `packages/skills/explicadores`, escrita desde principios generales y del conocimiento evaluado en REM-2a — no es copia de la instalada del propietario (que no se tocó) ni de ninguna skill externa. Aporta la fuerza que faltaba: viaje del elemento héroe con reveal final, continuidad de una sola forma, tipografía cinética funcional, corte en sección/vista explosionada, comparativa con escala honesta, macro→micro, partículas con semántica y reconstrucción cinematográfica — como menú justificado por fenómeno, nunca como requisito. Sin duración/aspecto/fps/loudness universales. Coordinada con workflow y canvas; las cuatro decisiones (especificación, contenido, consumo, adopción) se confirman por separado.

## 3. Registro de fuentes y licencias (§L)

| Fuente consultada en REM-2a | Uso en REM-2b | Base |
|---|---|---|
| `explainer-engaging`, `explainer-high-energy`, `motion-broll` (locales, sin licencia declarada) | Conceptos creativos (viaje continuo, beat/tipografía, una-sola-forma) expresados en redacción propia; su ejecución externa descartada | Conocimiento general, sin copia de expresión protegida; atribución conceptual en la auditoría |
| Skills Remotion locales = upstream remotion-dev (licencia no establecida) | **No redistribuidas**: las referencias técnicas se escribieron desde la documentación pública/API general | Documentación oficial (remotion.dev) es la referencia citada en cada fichero |
| elevenlabs/skills (MIT), cinematic-skills (MIT), drama-skills (MIT), gflow-skills (MIT), agentes-video-editing (MIT), ECC (MIT) | Solo principios ya reflejados en métodos propios (licencias de audio primero, shot design, short-drama) | MIT permite uso con atribución; REM-2b no copia texto |
| `explicadores` instalado del propietario (sin licencia declarada) | Su estructura S0–S7 se respeta; la versión repo es redacción propia reforzada, conviviendo sin tocar la suya | No se modifica la instalación del propietario |
| `videos-explicativos-claude` | **Sigue pendiente** de suministro; registrado como fuente futura, sin bloquear nada | — |

Ningún instalador ni script externo fue ejecutado.

## 4. Matriz de correspondencia conocimiento → herramientas nativas

| Conocimiento | Herramienta/contrato nativo |
|---|---|
| Elemento héroe, morphing, diagramas, datos, partículas | Remotion Clip Node (componentes del proyecto compartido) vía referencias `workflow/references/remotion/` |
| Sincronía por palabra, fonemas con evidencia | TimingDocument canónico + ElevenLabs (presupuesto por operación); disparos por palabra en el clip |
| Narración continua y diálogo por bloques | Audio Generation Node + sesión de diálogo (versiones candidatas, REM-2 §B) |
| Secuencia, trims, transiciones | Sequence Assembly (orden explícito, políticas de audio) |
| Música, ambientes, ducking, mezcla | Soundtrack Node + Cue Sheet (Flow Music como ruta musical) |
| Storyboard y decisiones | S4 + documentos de producción existentes (sin MEM-1) |
| Render/Studio/ revisión | Manager Remotion + jobs NEX-1; CLI directo prohibido |

## 5. Contexto y descubrimiento (§J)

Huella nueva total ~31,8 KB (~8k tokens) repartida en 8 ficheros; carga progresiva: el agente lee el SKILL.md focalizado (~7,3 KB: propósito, activación, responsabilidades, navegación) y **una** referencia por tarea (~2,4–5,3 KB). Las ampliaciones de métodos se leen con el método de su fase, como hasta ahora. Verificado con el loader real (KQ6): `explicadores`, `workflow` y sus referencias Remotion se descubren y leen sin depender de `~/.agents/skills`. Sin límite artificial de referencias; sin duplicar el workflow.

## 6. Antes / después (explainer)

- **Antes**: SOP correcto pero plano (cadena causal sin lenguaje visual específico) y una skill instalada procesal sin motor creativo.
- **Ahora**: la misma cadena causal con modelo visual único justificado, elemento conductor con geografía estable, disparos por palabra contra timing verificado, pull-out de síntesis y revisión triple. KQ1/KQ2 (evidencia) muestran dos lenguajes opuestos saliendo de la misma skill.

## 7. Sincronización repo ↔ runtime (§K) — plan, no aplicación

Mecanismos existentes revisados: `utils/skills/files.ts` (instalar/mover/guardar/orden/habilitar), rutas `skills/install|setEnabled|...`, inicialización con fichero `initialized`, y copia instalada en `data/skills`. Procedimiento propuesto para cuando el propietario lo autorice:

1. **Comparar** por skill: hash del SKILL.md del repo frente al instalado (hoy workflow/canvas/v118 difieren; `explicadores` repo es nuevo frente a la copia del propietario).
2. **Clasificar**: si el hash instalado coincide con la última versión empaquetada conocida ⇒ actualización limpia; si difiere (personalización) ⇒ conflicto: no se toca.
3. **Respaldar** el árbol `data/skills` completo (con fecha) antes de aplicar nada.
4. **Aplicar selectivamente** por skill: copiar versión nueva, conservar `disabledSkills` y el orden (`.toonflowOrder.json`); `explicadores`: la del propietario se preserva y la del repo se instala con otro nombre solo si el propietario lo decide (evitar colisión de nombre con personalización viva).
5. **Verificar** con el loader (mismo procedimiento que KQ6) y revertir desde el respaldo si algo falla (restaurar árbol, sin tocar settings).

En REM-2b **no se aplicó** ningún paso sobre `data/`: esto es el plan.

## 8. Cualificación (resumen; detalle en `docs/REM-2b_Qualification_Evidence.md`)

KQ1 explainer de viaje continuo y KQ2 de sección+comparativa diseñados con storyboard y disparos; KQ3 secuencia cinematográfica con intención/subtexto/silencio; KQ4 continuidad episódica sobre documentos existentes; KQ5 clip programático reutilizando la evidencia REM-2 Q1 con las referencias nuevas; KQ6 descubrimiento por loader real sin dependencias externas; KQ7 sin contradicciones con S0–S7, gasto, adopción ni ejecución nativa (grep: `npx remotion` solo en contexto prohibitivo). Sin operaciones facturables.

## Detenido en

**REM-2b — Professional Creative Knowledge Acceptance**. Pendiente solo de tu revisión: el empaquetado final de `explicadores` (paquete propio ya creado en repo; su instalación en runtime queda para el procedimiento §7 cuando lo autorices) y el bundle `videos-explicativos-claude` cuando lo aportes.
