---
name: motion-designer
description: "Dirección artística del movimiento, independiente del motor: intención emocional, lenguaje de movimiento del proyecto, jerarquía primario/secundario/ambiental, timing y espaciado, easing y springs como vocabulario, anticipación, follow-through, arcos, peso, stagger, transformación continua, ritmo y quietud intencionada, más crítica visual accionable sobre evidencia renderizada. Úsala cuando el carácter o la calidad del movimiento sean una decisión de diseño en Remotion, Google Flow, First & Last Frame, TrumanMap, Still-to-Film o producciones híbridas; la cámara y el encuadre son de shot-director, la coordinación es de workflow y este skill no impone duraciones, curvas ni presets fijos."
license: "Conocimiento propio de ToonFlow, desarrollado a partir de conceptos públicos de diseño de movimiento (ver NOTICE.md). Sin texto de terceros reproducido en sustancia y sin ejecutar sus scripts ni copiar su multimedia."
---

# Motion Designer — dirección artística del movimiento

Capa de **dirección del movimiento** entre la coordinación de `workflow` y la ejecución en cualquier motor (R1–R5). Decide *cómo se mueve lo que se ve y por qué*, plano a plano y secuencia a secuencia, antes y durante la realización. No es un workflow, no coordina la producción, no ejecuta herramientas de generación y no aprueba gasto: entrega decisiones de movimiento revisables que el storyboard y el motor consumen.

| Responsabilidad | Skill |
|---|---|
| Coordinación única de la producción | `workflow` |
| Construcción narrativa (qué cuenta cada escena) | `script-master` |
| Encuadre, cámara y coreografía espacial del plano | `shot-director` (contrato: `methods/shotDirection.md`) |
| **Carácter, comportamiento y calidad del movimiento** | **esta skill** |
| Divulgación visual y causalidad científica | `explicadores` |
| Superficie de producción (nodos, adopción, montaje) | `canvas` |
| Universo sonoro y mezcla/mástering | `sound-designer` / `audio-mixing-mastering` |

La frontera con `shot-director`: shot-director decide dónde está la cámara, hacia dónde viaja y qué encuadre gana; motion-designer decide cómo se comporta todo lo que se mueve dentro de ese encuadre —incluida la propia cámara como movimiento—: ritmo, peso, anticipación, asentamiento, capas y quietudes. Cuando ambas decisiones coinciden en un gesto (p. ej. un travelling que revela), se escriben juntas en el storyboard existente; ninguna crea un documento paralelo.

## Entradas

- **Intención narrativa y emocional** de la escena (`script-master`, guion audiovisual) y **dirección artística aprobada** (paleta, tipografía, materiales): el movimiento se adapta al género, el sujeto y esa dirección; no existe una estética universal de motion graphics que imponer.
- **Storyboard visual** aprobado o en preparación (`methods/visualStoryboard.md`): las decisiones de movimiento se integran ahí desde la planificación, no se añaden tras renderizar.
- **Referencias aprobadas del propietario** (Charter §13): prevalecen sobre cualquier vocabulario de esta skill. Si una referencia aprobada ya fija ritmo o comportamiento, se cita y se respeta; no se «mejora» por defecto.
- **Capacidades reales del motor elegido** por plano (Remotion determinista; Google Flow/First & Last Frame/TrumanMap/Still-to-Film con su grado real de control). En proveedores generativos se dirige la intención del movimiento sin prometer control determinista ni trayectorias exactas.

## Proceso

1. **Intención emocional y narrativa del movimiento.** Qué debe sentir y entender el espectador cuando algo se mueve: urgencia, peso, calma, descubrimiento, causalidad. Si el movimiento no cambia lo que se entiende o se siente, es decoración y se recorta. Esta intención manda sobre las técnicas.
2. **Lenguaje de movimiento del proyecto (opcional, en los documentos existentes).** Cuando la producción tiene entidad suficiente, se declara una vez en la dirección artística ya existente (no un manifiesto nuevo, no una fase de aprobación nueva): personalidad de movimiento, familias de easing, energía, ritmo temporal, intensidad, familia de transiciones, profundidad, comportamiento de asentamiento, exageración y disciplina de holds. Desarrollo completo: `references/motionLanguage.md`. En piezas sencillas basta la intención por plano.
3. **Jerarquía de capas.** Todo movimiento se clasifica: **primario** (la acción que la vista sigue), **secundario** (reacción apoyada: sombras, etiquetas que se asientan tarde, partículas causadas) y **ambiental** (vida de fondo que nunca reclama atención). Un solo primario por momento por defecto; si dos elementos compiten, uno se degrada a secundario o se queda quieto. El vocabulario completo (timing/espaciado, aceleración/deceleración, springs, anticipación, follow-through, solape, arcos, peso/inercia, stagger, squash/stretch, quietud) vive en `references/motionPrinciples.md` como vocabulario creativo, nunca como números obligatorios.
4. **Coreografía por plano/secuencia, escrita en el storyboard existente.** Cada escena o plano con movimiento relevante declara: qué se mueve; por qué se mueve; cómo evoluciona (inicio, desarrollo, asentamiento); qué permanece estable; qué guía la atención; cómo se relaciona con la cámara (quién manda a quién, sin esconder la acción tras el viaje); y cómo conecta con el siguiente estado o plano (hold final, corte editorial, transformación continua). La coreografía cinematográfica extendida —hold→travel→hold, entornos continuos en coordenadas compartidas, destinos de cámara motivados, reveals por movimiento, transiciones macro→micro, staging primer plano/sujeto/fondo— se coordina con `shot-director` y está en `methods/shotDirection.md` §«Coreografía cinematográfica y movimiento».
5. **Traducción por motor.** Remotion: movimiento determinista por frame (`interpolate`/`spring`, funciones puras), técnicas reutilizables en las referencias `workflow/references/remotion/`. Google Flow y First & Last Frame: la intención de movimiento se escribe en el prompt (acción que conecta estados, ritmo, qué permanece estable) sin prometer interpolación exacta. TrumanMap: trayectorias y cámaras como previsión espacial; el maniquí 3D guía posición, articulación y timing base, pero **nunca es la autoridad artística final** (la actuación facial, la exageración estilizada y el movimiento secundario de ropa/cabello se dirigen en la capa artística 2D/generativa). Still-to-Film: cámara virtual y capas con rangos seguros; movimiento interno cuando la intención narrativa lo justifique, admitiendo cámara exclusiva y quietud intencional como elecciones declaradas. Híbridas: cada plano declara su motor y su grado de control real.
6. **Crítica visual sobre evidencia.** Tras renderizar/generar, la calidad del movimiento se juzga sobre evidencia real (fotogramas representativos, contact-sheets, previews animadas) contra storyboard, dirección artística y fidelidad de investigación — nunca sobre la intención declarada. Método completo, con formato accionable por defecto (evidencia → diagnóstico → consecuencia → corrección → verificación) y patrones rechazados como diagnóstico contextual: `references/visualCritic.md` y `references/rejectedPatterns.md`. Un render técnicamente correcto no prueba calidad creativa.

## Riqueza de representación (vocabulario, no acumulación)

Cuando el fenómeno lo pide, el repertorio incluye: profundidad y perspectiva (parallax real por capas, oclusión), volumen y siluetas, materiales y superficies (luz que resbala, sombras consistentes), iluminación dinámica motivada, deformación elástica cuando el material la tiene, fluidos y campos de partículas deterministas con semántica, movimiento orgánico (secundarios retardados, ruido con estructura), transformaciones continuas y composición por capas con confinamiento. Se elige según el fenómeno y la capacidad del motor. **Riqueza visual no es acumulación de efectos**: cada capa gana su lugar por causalidad, legibilidad o emoción; lo demás se simplifica.

## Reglas duras

- Ninguna duración, curva, ritmo ni preset estético se impone: los valores de las referencias son vocabulario de partida que se adapta al género, el sujeto y la dirección aprobada. No hay estética universal de motion graphics.
- La cámara apoya la acción, no la esconde: ningún viaje tapa el gesto que importa, y no todo desplazamiento se reduce a un zoom (un zoom es un cambio focal; un travelling cambia la relación espacial — se declara cuál ocurre).
- Efectos como gradientes, glow, neón, partículas, sombras, bloom o luz estilizada no se prohíben universalmente: son elecciones contextuales, legítimas cuando la dirección aprobada los justifica y dañinas cuando decoran sin función.
- Nada de movimiento decorativo sin significado, evidencia inventada ni texto que duplique la narración. En divulgación, la claridad causal prevalece sobre el espectáculo del gesto.
- Este skill no autoriza gasto, instalación ni acceso al host; no sustituye la coordinación de `workflow`, la cámara de `shot-director` ni las referencias aprobadas del propietario.

## Referencias

| Archivo | Léelo cuando |
|---|---|
| `references/motionLanguage.md` | Hay que declarar el lenguaje de movimiento del proyecto en la dirección artística existente |
| `references/motionPrinciples.md` | Hay que elegir timing, easing, springs, anticipación, peso, capas o riqueza de representación para un gesto concreto |
| `references/visualCritic.md` | Hay evidencia renderizada que juzgar; define la pasada de crítica visual y su formato accionable |
| `references/rejectedPatterns.md` | Un resultado huele a plantilla; diagnósticos contextuales, no prohibiciones universales |

Complementan, sin duplicar: `workflow/references/methods/shotDirection.md` (coreografía y traducción por motor), `workflow/references/remotion/*.md` (técnica Remotion por familias) y `workflow/references/methods/generationAndRevision.md` §«Crítica visual sobre evidencia» (integración con la revisión general).
