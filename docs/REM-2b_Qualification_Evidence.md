# REM-2b — Qualification Evidence (KQ1–KQ7)

> Cualificación por escenarios representativos sobre fixtures y recursos existentes. Sin operaciones facturables nuevas: ningún KQ genera voz, música ni vídeo real; KQ5 reutiliza renders ya producidos en REM-2. Scripts persistentes en `/tmp/opencode/rem2b-residual/`.

## KQ1 — Scientific explainer (viaje del elemento héroe)

**Pieza de diseño**: «¿Cómo llega el agua a tu grifo?» (60 s objetivo, formato fijado en S0 según destino).
**Pregunta/tesis**: el agua sale del grifo porque una cadena de presión y gravedad la empuja desde el depósito hasta tu casa sin que nadie la empuje en el último tramo.

**Cadena causal (S1)**:
1. Lluvia y escorrentía llenan el embalse (gravedad almacena energía potencial).
2. Una turbina convierte el flujo en electricidad y la instalación controla el paso (varía por sistema: no toda red es así; el modelo de la pieza es un sistema bombeado representativo, declarado como tal).
3. La red de tuberías transmite presión; cada tramo pierde energía por fricción (pérdida de carga). En la visualización, presión, velocidad, caudal y densidad son magnitudes distintas y se representan por separado: la densidad del agua líquida es prácticamente constante (casi incompresible), así que **no** se usa la densidad de partículas para representar la presión.
4. La torre/bomba **repone** la presión perdida — la red no «empuja» sola.
5. Al abrir el grifo, la diferencia entre la presión de la red y la atmosférica en la salida empuja el agua fuera; bombas o un depósito elevado mantienen esa presión de red.

**Modelo visual único**: una gota-elemento héroe (azul, identidad constante) recorre estaciones: embalse → turbina → tubería → torre → casa → grifo. La cámara sigue a la gota; al final se aleja (pull-out) y se ve la red completa ya conocida por piezas. La presión se visualiza como densidad de partículas y como color del agua en la tubería (declara: ilustrativo).

**Storyboard por revelación (extracto)**:

| # | Paso causal | Disparo por palabra (TimingDocument) | Cámara | Técnica |
|---|---|---|---|---|
| 1 | El agua embalsada «quiere» bajar | «embalse», «gravedad» | Aéreo→descenso siguiendo la gota | Héroe + macro |
| 2 | La turbina deja pasar y genera | «turbina» | Interior: corte en sección de la turbina girando | Sección |
| 3 | La presión se pierde por fricción (pérdida de carga) | «presión» | Travelling con la gota; la presión se muestra con un medidor/escala de color con leyenda — **nunca** con la densidad de partículas: el agua líquida es casi incompresible y su densidad apenas cambia; la velocidad se lee en la rapidez de las marcas y el caudal en cuántas pasan por segundo con la sección dada | Héroe + medidor declarado |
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


## Revisión factual REM-2b (§H) — KQ1/KQ2

Cada afirmación material de los diseños KQ1/KQ2, con su tipo y fuente de conocimiento general (sin verificación de campo; si una afirmación concreta de una producción real no tuviera fuente, se marca **pendiente de verificación** y no se afirma):

| Afirmación (diseño) | Tipo | Fuente / matiz |
|---|---|---|
| El agua embalsada almacena energía potencial gravitatoria | Hecho general | Física básica / divulgación hidrológica estándar (p. ej. materiales educativos tipo USGS) |
| La turbina convierte el flujo en electricidad; hay compuertas de control | Hecho general, sistema-dependiente | Hidroelectricidad estándar; **no universal**: el modelo KQ1 es un sistema bombeado representativo y se declara como modelo, no como «la red» única |
| Las tuberías pierden presión por fricción (pérdida de carga) | Hecho general | Mecánica de fluidos estándar (pérdida de carga); la atenuación de color en la animación es **ilustrativa**, no una escala |
| Bombas/depósito elevado reponen la presión | Hecho general, sistema-dependiente | Redes reales combinan gravedad y bombeo en proporciones distintas; la pieza no afirma una proporción concreta |
| Al abrir el grifo sale agua por la diferencia de presión red–atmósfera | Hecho general (corregido en REM-2b) | La versión anterior («la atmosférica y la de la red empujan») era imprecisa: se corrigió a diferencia de presiones |
| ~~La densidad de partículas visualiza la presión~~ (retirado en esta revisión) | Representación **incorrecta** para agua líquida | El agua líquida es casi incompresible: su densidad varía muy poco con la presión en rangos domésticos/de red. La presión se representa con un medidor o escala de color con leyenda; la velocidad, con la rapidez de desplazamiento de las marcas; el caudal = velocidad × sección (cuántas marcas pasan por sección y tiempo) con densidad de partículas constante. Ver fuentes abajo. |
| El aire caliente ocupa más y presiona más en volumen sellado | Hecho general (aprox. gas ideal) | Termodinámica básica; en un globo la membrana elástica complica la relación volumen–presión: la comparativa sol/sombra es cualitativa |
| La goma cede estirándose y al pasar su límite una fisura se propaga | Hecho general con simplificación | Mecánica de materiales divulgativa; la velocidad de propagación comparada con redistribución es simplificación declarada, no medición |
| Grosor de membrana y densidades en la sección | Representación ilustrativa | No están a escala; se dice en pantalla si se produce («representación no a escala») |

Reglas aplicadas en la revisión: ninguna magnitud física se dibuja con escala falsa; toda simulación lleva su declaración (ilustrativa/validada); las referencias creativas del usuario pueden fijar estética y alcance, pero **no verifican** hechos — si una referencia contradice evidencia, se señala la discrepancia sin sustituirla en silencio; lo no verificado queda marcado pendiente.

## Fuentes concretas verificables (revisión §2)

- **Agua líquida casi incompresible / densidad**: U.S. Geological Survey, Water Science School, *Water Properties* (propiedades físicas: «Water Density» y «Water Compressibility»), https://water.usgs.gov/edu/waterproperties.html — página verificada en esta revisión. Uso en KQ1: justifica que la densidad de partículas NO represente la presión en líquido.
- **Pérdida de carga por fricción en tuberías**: ecuación de Darcy-Weisbach y pérdidas menores, texto estándar *Fundamentals of Fluid Mechanics* (Munson, Young & Okiishi) — referencia bibliográfica de mecánica de fluidos; afirmación usada solo cualitativamente («hay pérdida por fricción»), sin valores numéricos de diseño.
- **Presión en volumen sellado (KQ2)**: relación PV=nRT (gas ideal) como aproximación divulgativa; la membrana elástica del globo se declara simplificación, no medición.
- **Pendientes de verificación** (declaradas, no afirmadas): cualquier cifra concreta de presión/caudal de una red real, velocidades de propagación de fisura en elastómeros y proporciones de bombeo vs gravedad de un sistema concreto requerirían fuentes de ingeniería del sistema específico; KQ1/KQ2 no las aportan ni las necesitan para su tesis cualitativa.

