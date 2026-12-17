# REM-2b — Qualification Evidence (KQ1–KQ7)

> Cualificación por escenarios representativos sobre fixtures y recursos existentes. Sin operaciones facturables nuevas: ningún KQ genera voz, música ni vídeo real; KQ5 reutiliza renders ya producidos en REM-2. Scripts persistentes en `/tmp/opencode/rem2b-residual/`.

## KQ1 — Scientific explainer (viaje del elemento héroe)

**Pieza de diseño**: «¿Cómo llega el agua a tu grifo?» (60 s objetivo, formato fijado en S0 según destino).
**Pregunta/tesis**: el agua sale del grifo porque una cadena de presión y gravedad la empuja desde el depósito hasta tu casa sin que nadie la empuje en el último tramo.

**Cadena causal (S1)**:
1. Lluvia y escorrentía llenan el embalse (gravedad almacena energía potencial).
2. Una turbina convierte el descenso en electricidad y abre el paso controlado.
3. La red de tuberías transmite presión; cada tramo pierde energía por fricción.
4. La torre/bomba **repone** la presión perdida — la red no «empuja» sola.
5. Al abrir el grifo, la presión atmosférica y la de la red empujan el agua fuera.

**Modelo visual único**: una gota-elemento héroe (azul, identidad constante) recorre estaciones: embalse → turbina → tubería → torre → casa → grifo. La cámara sigue a la gota; al final se aleja (pull-out) y se ve la red completa ya conocida por piezas. La presión se visualiza como densidad de partículas y como color del agua en la tubería (declara: ilustrativo).

**Storyboard por revelación (extracto)**:

| # | Paso causal | Disparo por palabra (TimingDocument) | Cámara | Técnica |
|---|---|---|---|---|
| 1 | El agua embalsada «quiere» bajar | «embalse», «gravedad» | Aéreo→descenso siguiendo la gota | Héroe + macro |
| 2 | La turbina deja pasar y genera | «turbina» | Interior: corte en sección de la turbina girando | Sección |
| 3 | La presión se pierde por fricción | «presión» | Travelling lateral con la gota; color del agua se atenúa | Héroe + partículas |
| 4 | La bomba repone la presión | «bomba», «presión» | Se aleja: torre y su depósito sobre la red | Héroe + comparativa antes/después |
| 5 | Abres el grifo y sale | «grifo» | Macro del grifo; la gota sale hacia cámara | Macro |
| 6 | Pull-out final: la red completa | «red» | Alejamiento continuo hasta ver embalse→casa | Revelación del sistema |

**Comparación con el planteamiento anterior** (SOP sin esta skill): antes, la pieza se habría montado como sucesión de planos correctos pero desconectados (embalse, tubería, grifo) sin elemento conductor ni pull-out de síntesis; el espectador vería piezas, no el sistema. Con la skill: una sola geografía, un héroe con identidad, disparos por palabra contra timing verificado y cierre de síntesis. La revisión triple (científica: fricción y reposición no omitidas; narrativa: cada paso «porque» el anterior; audiovisual: sincronía y jerarquía) queda registrada en S7.

## KQ2 — Alternative visual language (corte + comparativa)

**Pieza**: «¿Por qué estalla un globo?» — lenguaje distinto a KQ1, sin héroe viajero.
**Modelo**: corte en sección del globo (membrana elástica en capas) + comparativa en pantalla dividida (globo al sol / globo en sombra; globo poco inflado / sobreinflado) con la misma escala.
**Cadena**: el aire atrapado empuja la membrana → la goma cede estirándose → al pasar el límite, una microfisura corre más rápido de lo que la goma puede redistribuir → rotura. La comparativa muestra que el calor acelera las partículas del aire (densidad de puntos en la sección) y adelanta la rotura.
**Demostración**: la misma skill produce dos lenguajes visuales opuestos (viaje continuo vs sección+comparativa) elegidos por fenómeno; ningún patrón es obligatorio. La simulación de partículas se declara ilustrativa; la física afirmada (presión interna, límite elástico) es la parte validada.

## KQ3 — Cinematic sequence

**Secuencia**: interior noche — una detective vuelve a la oficina vacía; debe decidir si abre el sobre que condena a un inocente o lo destruye.
**Intención dramática**: el conflicto es interno con presión externa (el amanecer borra las cámaras). Estructura: entrada con consecuencia de la escena anterior (llega ya perdiendo), escalada (el sobre, el sonido del edificio que despierta, su mano que duda dos veces), clímax (elige abrir: el sonido ambiente se corta a silencio escrito), cola (el contenido no se ve; su cara sí — la decisión es el plano).
**Dirección**: composición con la puerta a su espalda (salida visible siempre: puede irse); escala de planos subiendo a primer plano solo en la duda; óptica con fondo desenfocado (el edificio es amenaza difusa); blocking: se sienta al fin junto a la ventana de luz pobre; actuación escrita en verbos (sostiene el sobre sin abrirlo, lo apoya, lo vuelve a coger); sonido: ambiente nocturno continuo, silencio escrito en el clímax, motivo musical de la serie ausente por decisión (su ausencia marca la gravedad). Sin diálogo: el subtexto manda.

## KQ4 — Episodic continuity pack

Dos episodios relacionados comparten, sin regenerar nada: **entorno** (la oficina de KQ3 como activo de S2 con estado nocturno adoptado), **personaje** (silueta/paleta/utilería de la detective fijados en S2), **perfil de voz** (documento `audio/voiceProfiles.json` con revisión y aprobación; la misma voz en ambos episodios, pronunciaciones fijadas en el perfil), **motivo musical** (`themeId` literal en la Musical Bible/Cue Sheet, reutilizado como registro de uso), y **registro de decisiones** (qué se aprobó en S3 de cada episodio en los documentos existentes). Corregir el episodio 2 no toca renders ni voces adoptados del 1: registros separados por clip/episodio, punteros adoptados intactos.

## KQ5 — Programmatic production (evidencia existente)

El clip programático se crea y revisa con las nuevas referencias usando contratos ya ejercitados en REM-2 Q1: proyecto compartido `modular`, clips independientes con identidad por revisión+props+timing, timing adoptado por `Clip1`/`Clip2` con identidad distinta frente al mismo clip sin timing, re-render selectivo sin invalidar los demás, y Studio como job gestionado. Las referencias nuevas (`composicionPropsAnimacion`, `svgDiagramasDatosParticulas`, `camaraTipografiaSubtitulos`, `renderStudioRevision`) describen exactamente ese flujo: composición pura por frame, props serializables, componentes compartidos, SVG/datos/partículas, cámara simulada y revisión no destructiva. Sin gasto nuevo: se reutilizan renders y registros de REM-2.

## KQ6 — Runtime discoverability

Script persistente `/tmp/opencode/rem2b-residual/load-qual.ts`: instalación limpia simulada en datos temporales (copias desde `packages/skills`), loader real `loadAgentSkills` + `createSkillContext`:

```
descubiertas: workflow,explicadores,canvas
explicadores presente: true | errores de carga: 0
scope explicadores: global
referencia legible: true (direccionVisual.md)
referencia Remotion workflow legible: true (camaraTipografiaSubtitulos.md)
método enriquecido legible: true (shotDesign.md con REM-2b)
externos ~/.agents en rutas: false
DONE
```

Las referencias nuevas se alcanzan por `skillOperator`/loader sin dependencia de `~/.agents/skills`. Validación estructural: frontmatter `name` = directorio y `description` presente en toda skill del repo (única excepción histórica preexistente: `workflow/old/SKILL.md`, con nombre `workflow` deliberado).

## KQ7 — Regression and conflicts

- Sin contradicciones con S0–S7: las ampliaciones se añaden como secciones de método dentro de las fases existentes; `explicadores` declara explícitamente que no es un segundo workflow.
- Sin autoridad de gasto nueva: `explicadores` y las referencias Remotion reiteran autorización por solicitud completa, presupuesto por operación y estados `submitting→unknown` sin reenvío; `npx remotion` aparece solo en contexto prohibitivo.
- Adopción intacta: regeneración≠adopción y versiones inmutables se reafirman donde aplican (sincronización, montaje).
- Ejecución nativa: todo el conocimiento Remotion remite al manager y a NEX-1; prohibido CLI directo y servidores paralelos.
- `git diff --check` en verde; estructura de skills validada (arriba); typecheck/build sin cambios de código (solo Markdown/JSON de skills).
