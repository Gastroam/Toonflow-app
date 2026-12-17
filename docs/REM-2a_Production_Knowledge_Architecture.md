# REM-2a — Production Knowledge Architecture

> Diseño propuesto (evaluación §E). No crea paquetes nuevos en esta fase: decide qué conocimiento merece skill/referencia propia y qué debe quedarse fuera. Preserva workflow, canvas, v118workflow y las skills de equipo del propietario.

## Principio organizador

El workflow S0–S7 sigue siendo la **única columna vertebral**. El conocimiento nuevo entra como (a) referencias acotadas dentro de los métodos existentes, (b) un único paquete reforzado (`explicadores`) por su identidad de producción completa, o (c) conocimiento experto **fuera del árbol** cuando la ejecución ya es nativa (Remotion). Nada de esto crea un segundo workflow, un segundo agente obligatorio ni un gestor paralelo.

## Disciplinas evaluadas

| Disciplina | Destino propuesto | Justificación |
|---|---|---|
| Storytelling | Referencias en `workflow` (storyDevelopment, scriptsAndNarration, shotDesign) | Es S1 destilado; como skill propia duplicaría el workflow |
| Dirección cinematográfica | Referencias en shotDesign + SOPs por formato | Ya vive en `shotDesign.md`, `lightingAndColor`, `actingAndMovement`; cinematic-skills aporta matiz, no estructura |
| Dirección de arte | Referencias en assetDesign + S2/S3 | El sistema visual se decide en S1–S3 con activos adoptados; design-and-templates es conocimiento de apoyo |
| Producción episódica | workflow (S0–S7) + documentos (Cue Sheet, perfiles, production.json) | La continuidad ya es contractual; drama-skills se referencia, no se duplica |
| Animación programática | `remotionProduction.md` + conocimiento experto local Remotion (fuera del árbol) | La ejecución es el manager nativo; importar 14 skills internas solo engordaría el contexto |
| Explainers científicos | SOP scienceExplainer **reforzado** + paquete `explicadores` rehabilitado | Identidad de producción completa (60–90 s, causal, narrado): justifica tratamiento especial, con la fuerza creativa de explainer-engaging/high-energy adaptada |
| Dirección de voz | `voiceAndDialogueProduction.md` | Perfiles, bloques y timing ya son el contrato; voice-builder lo enriquece |
| Diseño sonoro | musicalDirection + Cue Sheet (S6) | GF-MUS + Soundtrack ya cubren música/foley/ambiente; sound-effects solo aporta oficio |
| Edición audiovisual | contratos nativos (Sequence Assembly, Soundtrack, timing) + referencias de formato | capcut/descript/opus quedan fuera: no hay editor paralelo |
| Calidad de producción | checklist S7 (platform-specs adaptada) + criterio de fases del workflow | La aceptación por tipo (técnica/narrativa/continuidad/sonora/alcance) ya está definida en REM-2 §O |

## Estructura propuesta (progressive disclosure)

```
packages/skills/workflow/                 (preservado + ENHANCE acotado)
  references/methods/
    storyDevelopment.md        ← + storytelling-and-narrative (selectivo)
    scriptsAndNarration.md     ← + story-writer, idea-generation (selectivo)
    shotDesign.md              ← + scripting-and-storyboarding, shot-director (selectivo)
    voiceAndDialogueProduction.md ← + voice-builder (selectivo)
    musicalDirection.md        ← + ai-music-and-sound (selectivo, licencias)
    remotionProduction.md      ← sin cambios de alcance (ya REM-2 §G)
  references/sop/educationalVideos/
    scienceExplainer.md        ← reforzado: elemento héroe continuo, beat/tipografía,
                                  una-sola-forma, diagramas, ritmo editorial (ADAPT)
packages/skills/canvas/                   (preservado)
packages/skills/v118workflow/             (histórico, intacto)
data/skills/explicadores/                 (copia del propietario: intacta en REM-2a)
  → versión repo reforzada según Adaptation Plan (decisión de empaquetado en la revisión)
```

Reglas de carga: el agente descubre por `skillOperator` y lee solo la referencia de la fase en curso (≤2 por tarea). Las 56 skills candidatas en `~/.agents` y los 9 repos externos permanecen **fuera** del árbol efectivo: son biblioteca de referencia del propietario, no contexto inyectado.

## Mapeo conocimiento → contrato nativo (sustituciones)

- Viaje del elemento héroe / mecanismos animados → componentes Remotion (`src/clips/`, compartidos) renderizados por Clip Node.
- Beat-locked y tipografía cinética → props de clip + Soundtrack/Cue Sheet; la música solo entra con presupuesto/autorización existentes.
- Una-sola-forma (morphing) → componente compartido con interpolación por frame.
- Narración por palabra → TimingDocument canónico (evidencia ElevenLabs), nunca estimación presentada como verificada.
- Montaje/edición → Sequence Assembly (orden, trims, transiciones, políticas de audio) y Soundtrack (ducking, mezcla), sin editor externo.
- Datos/diagramas → clips de datos/diagrama del proyecto compartido (Mermaid solo como borrador de diseño si aplica, no como runtime).

## Lo que NO se crea

- Ninguna skill top-level nueva por disciplina (evita proliferación y duplicación S0–S7).
- Ningún sistema de memoria (MEM-1 sigue sin iniciar): la continuidad vive en documentos existentes.
- Ninguna dependencia obligatoria (ni Remotion CLI, ni SaaS de edición, ni proveedores musicales ajenos).
- Ningún bundling de contenido sin licencia establecida (remotion-dev, agentic-video, mayoría de locales): conocimiento reescrito y atribuido.

## Decisión pendiente en la revisión

1. ¿`explicadores` reforzado como paquete repo propio o como referencias dentro de `workflow`? (Recomendación: dentro de `workflow`; paquete solo si el propietario lo usa como unidad independiente en canvas.)
2. ¿Sincronizar alguna vez las copias repo↔runtime de workflow/canvas? (Fuera de REM-2a; hoy el runtime manda y no se toca.)
3. ¿Aporta el propietario el bundle `videos-explicativos-claude` para evaluarlo como fuente adicional del refuerzo?
