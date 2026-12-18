# MOTION-1 — Advanced Motion Design & Visual Quality: auditoría, integración y ejemplos

> Rama `feature/motion-1-motion-design` desde master `49756564`. Alcance: conocimiento (skills/referencias) únicamente. Sin dependencias, motores, gestores, runtimes externos ni generaciones facturables. Sin tocar AT2026lck v1/v2 ni ninguna producción adoptada. Detenido en **MOTION-1 — Owner Review** (candidato en rama, sin integrar).

## A. Referencias externas — verificación

| Fuente | Revisión fijada | Licencia verificada | Qué se tomó | Qué NO se tomó |
|---|---|---|---|---|
| `iart-ai/motion-skills` | `eaa73411fc299ef205c89ada88f0d74f018378d1` | MIT (Copyright (c) 2026 iart.ai, LICENSE leído en la revisión) | Principios de animación a pantalla (timing/espaciado, slow-in/slow-out, anticipación, follow-through, arcos, peso), capas primario/secundario/ambiental, dirección de arte del movimiento y lenguaje como especificación breve, vocabulario easing/springs, infografía animada/gráficos (divulgación progresiva, contadores que se asientan) | Sus scripts (`contact-sheet.sh`, `probe-mp4.sh`, `render.mjs`…), plantillas, gestor `skills.sync`, multimedia de showcase. Sus valores numéricos (ms, curvas concretas) quedan como **vocabulario**, no reglas |
| `Liamrjohnston/remotion-motion-graphics-skill` | `b860c7921f2220b9e2a84e815ba0ae7b10858f08` | MIT (Copyright (c) 2026 Promptible, LICENSE leído en la revisión) | Cámara cinematográfica en mundo continuo (hold→travel→hold, coordenadas compartidas, destinos motivados, holds finales), crítica visual sobre evidencia (contact-sheets), patrones rechazados como diagnóstico, demos de terminal/software con activos auténticos, investigación de activos reales antes de inventar superficies | Su puerta `promptible-gate.mjs` obligatoria y sus veredictos `BUILD/DELIVERY AUTHORIZED`, sus puntuaciones-umbral (≥8/10, media ≥8.5), su subproceso de crítico obligatorio/independiente como requisito, su intake impuesto de formato/superficie, sus referencias aprobadas concretas y **toda su multimedia empaquetada** |

**Multimedia empaquetada — problema de procedencia resuelto por exclusión.** Ambos repos empaquetan medios (previews MP4/GIF ~21 MB y ~17 MB de ejemplos en el caso Liam; showcase y assets en iart, incluidos logos de productos de terceros en `assets/logos/`). La MIT del repositorio no acredita por sí sola derechos sobre marcas/medios de terceros contenidos en esos ficheros. Decisión: **no se copia ningún fichero multimedia, logo, captura ni plantilla**; solo conceptos reescritos en español. Atribución completa y texto de permiso en `packages/skills/motionDesigner/NOTICE.md`.

Clonación solo para lectura en `/tmp/opencode/motion1-ext/` (revisiones fijadas con `git checkout`): nada ejecutado, nada instalado.

## Auditoría interna previa (qué ya existía, qué faltaba)

| Área | Ya existía | Hueco que MOTION-1 cubre |
|---|---|---|
| Cámara/coreografía | `shotDirector` (22 movimientos, long take, waypoints); `shotDirection.md` por motor; `camaraTipografiaSubtitulos.md` §1 (cámara 2D, macro→micro, parallax) | Coreografía hold→travel→hold en coordenadas compartidas, destinos motivados, staging por capas y holds de corte como patrón explícito (`shotDirection.md` nueva sección) |
| Easing/springs | Mención técnica correcta en `composicionPropsAnimacion.md` §2 | Vocabulario artístico completo (capas, peso, anticipación, follow-through, arcos, stagger, simultaneidad, quietud) en `motionDesigner/references/motionPrinciples.md`, sin imponer números |
| Lenguaje del proyecto | Disperso entre `explicadores` (recomendaciones adaptables) y referencias Remotion | Declaración opcional única en documentos de dirección existentes (`motionLanguage.md`): personalidad, familias, energía, ritmo, transiciones, profundidad, asentamiento, exageración, holds |
| Crítica visual | `generationAndRevision.md` §0 (tres dimensiones) y §2 (triage); `shotDirector/references/review.md` (fallos de plano, texto) | Pasada sobre **evidencia renderizada** con formato accionable de 5 partes, sin puntuaciones ni subproceso obligatorio (`visualCritic.md` + integración en `generationAndRevision.md`) |
| Patrones rechazados | Dispersos («tarjetas desconectadas» en explicadores) | Catálogo diagnóstico contextual (`rejectedPatterns.md`) — incluido que gradientes/glow/neón/partículas **no** son prohibición universal |
| Técnicas Remotion | SVG/morph/partículas/máscaras, datos honestos, tipografía cinética (4 refs) | Path-following, infografía por jerarquía con frame estático primero, highlights editoriales por palabra, demos auténticas de software/terminal, profundidad por capas sin 3D gratuito (§6–§7 nuevos) |
| Integración storyboard | §1–§9 canónicos (CREATIVE-1d) | §10: las 7 decisiones de movimiento dentro de la viñeta existente, sin documento nuevo |

**Confirmación de responsabilidad distinta:** ningún documento existente decidía el carácter del movimiento como disciplina; la evidencia interna era técnica Remotion + moves de cámara. De ahí la skill nueva `motion-designer` (disciplina artística independiente del motor, como `shot-director` lo es de cámara), no una ampliación de `workflow` — que sigue siendo el único coordinador.

## B. Qué se creó / modificó

**Creado — `packages/skills/motionDesigner/`** (directorio `lowerCamelCase`; nombre de skill `motion-designer`, descripción entrecomillada como exigen las anteriores):

- `SKILL.md` — rol y fronteras con workflow/script-master/shot-director/explicadores/canvas/sonido; proceso en 6 pasos (intención → lenguaje opcional → jerarquía → coreografía en storyboard → traducción por motor → crítica); participación temprana vía `visualStoryboard.md` §10; riqueza de representación como vocabulario; reglas duras (sin duraciones/curvas/presets impuestos, cámara al servicio de la acción, efectos contextuales, sin gasto/instalación).
- `references/motionLanguage.md` — lenguaje de movimiento **opcional** dentro de la dirección artística existente: personalidad, familias de easing, energía, ritmo, simultaneidad, transiciones, profundidad, asentamiento, exageración, disciplina de holds; ejes calma↔kinética y suave↔nítido como preguntas, no presets; resumen easing/springs y jerarquía de capas.
- `references/motionPrinciples.md` — las tres preguntas previas, capas, timing/espaciado y simultaneidad, aceleración/easing/springs como vocabulario, anticipación, follow-through/solape, arcos, peso/inercia, squash&stretch y exageración acotados, pose-a-pose vs straight-ahead, ritmo/beat/quietud, riqueza de representación (profundidad/perspectiva, volumen/siluetas, materiales, iluminación dinámica, deformación, fluidos/partículas deterministas, orgánico, transformaciones, oclusión/capas) y tabla síntoma→vocabulario.
- `references/visualCritic.md` — evidencia (frames, contact-sheets, previews), 11 criterios de juicio, formato accionable de 5 partes por defecto, **sin puntuaciones ni subprocesos**, independencia condicionada y jamás fingida (§F).
- `references/rejectedPatterns.md` — layout genérico, movimiento sin significado (zoom inmotivado, easing de plantilla), evidencia inventada (UI/logos/métricas falsas), texto que estorba y «diapositivas disfrazadas»; explícitamente **sin** prohibiciones universales de gradiente/glow/neón/partículas/sombras/bloom (§G).
- `NOTICE.md` — atribuciones MIT con revisiones fijadas, qué se adaptó, qué se excluyó y la verificación/exclusión de multimedia empaquetada.

**Modificado (extensiones dirigidas, sin duplicar técnica):**

- `workflow/references/methods/visualStoryboard.md` — nuevo §10 (7 decisiones de movimiento en la viñeta) y `motion-designer` en la lista de skills que apuntan a la definición canónica.
- `workflow/references/methods/shotDirection.md` — nueva sección «Coreografía cinematográfica y movimiento» (hold→travel→hold, coordenadas compartidas, destinos motivados, reveals, macro↔micro, transformaciones, staging por capas, holds de corte; traducción R1–R5) y puntero en §Revisión a la crítica visual.
- `workflow/references/methods/generationAndRevision.md` — §«Crítica visual sobre evidencia» tras la revisión tridimensional: formato de 5 partes, independencia condicionada, sin puntuaciones nuevas.
- `workflow/references/methods/remotionProduction.md` — puntero a `motion-designer` en §Dirección (transversal R1–R5 incluida First & Last Frame, con control real de cada motor).
- `workflow/references/remotion/composicionPropsAnimacion.md` — nuevo §6 «Técnicas de movimiento reutilizables» (stroke reveals, path-following, partículas deterministas, máscaras/capas, morphing, infografías/datos, tipografía cinética/highlights, demos auténticas de software-terminal, profundidad sin 3D gratuito); renumerado Errores a §7.
- `workflow/references/remotion/camaraTipografiaSubtitulos.md` — coreografía hold→travel→hold en coordenadas compartidas en §1 y highlight editorial por palabra en §2.
- `workflow/references/remotion/svgDiagramasDatosParticulas.md` — nuevo §7 «Infografías animadas y divulgación progresiva» (frame estático primero, orden de revelado por jerarquía, stagger direccional, contadores que se asientan exactos, verificación a tamaño de destino).
- `workflow/SKILL.md` (una frase en §3), `explicadores/SKILL.md` (un párrafo en Técnicas visuales) y `shotDirector/SKILL.md` (nota de frontera cámara↔carácter): puentes de una línea, sin redefinir responsabilidades ajenas.

**No tocado:** código (nodos, servidor, managers), dependencias, `production.json`/formatos, canvas de ninguna producción, AT2026lck v1/v2, ni el resto de skills.

## C. Arquitectura de responsabilidades tras MOTION-1

| Capa | Responsable | Decide |
|---|---|---|
| Coordinación única | `workflow` | Ruta, fases, autorizaciones, aceptación |
| Narrativa | `script-master` | Qué cuenta cada escena y por qué |
| Cámara/encuadre | `shot-director` + `shotDirection.md` | Dónde está la cámara, destinos, geografía |
| **Movimiento** | **`motion-designer`** | **Carácter, comportamiento y calidad de todo lo que se mueve** |
| Divulgación causal | `explicadores` | Cadena causal y honestidad del modelo visual |
| Superficie | `canvas` | Nodos, adopción, montaje verificable |
| Sonido | `sound-designer` / `audio-mixing-mastering` | Universo sonoro y mezcla |

Sin cadena obligatoria de especialistas: las skills se invocan cuando la decisión existe, como hasta ahora. Rutas R1–R5 y Visual-First/Canvas-First intactas — MOTION-1 añade vocabulario y crítica dentro de ellas.

## I. Ejemplos de planificación (cualificación por escenarios)

### Ejemplo 1 — Mecanismo científico: turbina de vapor (divulgación, R1 Remotion)

- **Intención/emoción**: entender la cadena calor→vapor→giro→electricidad sin saltos; asombro contenido, nada de espectáculo que oculte la causa.
- **Qué se mueve / por qué**: el *primario* es el flujo de vapor (calentamiento por palabra clave del timing); el *secundario* son los álabes que giran con inercia (arrancan lento, velocidad de crucero, freno largo al cerrar el paso) y el generador que se asienta tarde; *ambiental*: deriva lenta de partículas de vapor confinado en la tubería (máscara = interior del tubo, opacidad por presión declarada como ilustrativa).
- **Lenguaje**: calma-precisa; entradas con desaceleración larga, sin overshoot (máquinas causales: easing determinista, no springs con rebote); holds de lectura tras cada transformación de energía; una sola transformación continua (caldera→turbina→generador en una sola geografía, cámara hold→travel→hold misma trayectoria) en vez de tarjetas por etapa.
- **Técnicas**: stroke-reveal del circuito de vapor en orden causal; path-following del pulso de presión por el tubo; etiquetas ancladas a su pieza; macro→micro al entrar al rotor con rótulo de nivel.
- **Criterio de crítica** (formato §F): evidencia contact-sheet en cada disparo por palabra; consecuencia a verificar: sin leer la narración, el orden de causas se entiende; defecto típico a cazar: rotor que arranca a velocidad plena (sin inercia) o vapor fuera de su máscara.

### Ejemplo 2 — Viaje cinematográfico continuo: de la calle al interior de una microfábrica (híbrido R3+R2, cámara primero)

- **Intención**: descubrir que la fábrica ocupa la calle entera; la escala se gana viajando, no con un zoom.
- **Coreografía**: un solo mundo en coordenadas compartidas (TrumanMap aporta blocking/cámaras): hold en la fachada con obreros entrando (acción completa en hold) → travel siguiendo a una operaria por la puerta (la cámara no tapa su gesto: va detrás y a su altura) → reveal del interior al cruzar el umbral (la pared oculta hasta pasarla: oclusión como revelador) → pull-out final en hold estable que encuadra calle+planta como un sistema, con rótulo de escala.
- **Movimiento** (`motion-designer`): primario = la operaria y su recorrido; secundario = puertas/sonido de maquinaria que responden a su paso; ambiental = grúas y tráfico lentos del mundo. Ritmo: holds de lectura entre destinos; un solo movimiento principal por tramo.
- **Motor**: TrumanMap previsión → fotogramas acabados a Google Flow por plano (First & Last Frame solo en el tramo umbral, donde hay dos estados que se conectan; T2V/I2V en el resto). Sin prometer geometría exacta en Flow: se verifica cada clip contra su criterio (geografía y escala reconocibles, sin teletransporte).
- **Criterio**: en cada destino, ¿se entiende dónde estamos en el mismo mundo? ¿El pull-out final muestra el sistema entero con margen? Defecto a cazar: dos «planos de fábrica» desconectados que podrían ser dos edificios distintos.

### Ejemplo 3 — Infografía animada con datos: emisiones por década (R1)

- **Intención**: que la magnitud y la comparación se lean sin narración; cero dramatización.
- **Diseño**: el frame final se aprueba primero (ejes desde cero, unidades, cifra destacada solo cuando la narración la nombra). Revelado por jerarquía: pregunta → ejes → serie década a década en stagger direccional (orden temporal = dirección del ojo) → comparación con la línea de referencia trazada al nombrarse.
- **Movimiento**: barras con crecimiento desde el eje y desaceleración; contadores con numérica tabular que se asientan **exactos** en el valor final, sincronizados con la altura; holds de lectura entre décadas; sin overshoot (dato grave: el rebote leería como juguete); divulgación progresiva en tres capas (total → por sector → consecuencia).
- **Criterio**: a tamaño de destino (móvil vertical) cada etiqueta se lee; el valor final del contador coincide con la barra y con el dato fuente; ningún eje truncado que infle la diferencia. Defecto a cazar: una década que «aparece» sin nombre ni unidad (evidencia a medias).

### Ejemplo 4 — Demo editorial de software: instalar y verificar una herramienta en terminal (R1 con activo auténtico)

- **Intención**: credibilidad total — el espectador debe poder repetir el gesto; nada de UI de pega.
- **Activo**: captura/grabación **real** de la terminal (suministrada o producida localmente en la sesión autorizada), con comandos, salidas y versiones reales; si no hay activo auténtico disponible, no se fabrica: se pide o la pieza se declara abstracta.
- **Coreografía**: mundo continuo: el terminal ocupa su sitio como objeto en la escena (sin tarjeta flotante en vacío); hold mientras el comando se teclea (tecleo real temporizado desde la captura, micro-movimiento como estado: cursor, progreso, check final), travel mínimo al resultado que importa (la línea de verificación), highlight editorial sobre la salida exacta por palabra, hold final estable legible para copiar. Tipografía de datos (fuente monoespaciada real del activo, nunca redibujada).
- **Movimiento**: primario = la salida del proceso (estado que cambia); secundario = cursor/progreso; ambiental = nada decorativo. Sin zoom de adorno: el acercamiento, si existe, es para leer la salida y vuelve.
- **Criterio**: cada carácter visible es real y repetible; ningún logo redibujado ni métrica inventada; la línea destacada se lee a tamaño de destino. Defecto a cazar: terminal genérica con comandos plausibles pero falsos (falla de evidencia, no de estilo).

## Limitaciones declaradas

1. **Conocimiento, no ejecución**: MOTION-1 no cambia ningún renderer ni cualifica ningún motor nuevo; la calidad se sigue verificando por producción (escena de calibración, crítica sobre evidencia). Los ejemplos anteriores son planes representativos, no renders producidos en esta fase (prohibidas generaciones en el alcance).
2. **Vocabulario numérico heredado**: las curvas/duraciones concretas citadas proceden del vocabulario público adaptado; la skill las etiqueta explícitamente como no obligatorias, pero un agente descuidado podría seguirlas como regla — se mitiga con la repetición en SKILL, lenguaje y principios, no con más burocracia.
3. **Independencia del crítico**: depende de la infraestructura de sesión en cada ejecución; la skill obliga a declarar la no-independencia cuando no existe, pero no puede crearla.
4. **Multimedia de referencia excluida** (ver §A): la skill gana el método (mundo continuo, evidencia, patrones) sin los ejemplos visuales de Liam; la calibración visual real sigue siendo el storyboard y las referencias aprobadas del propietario por proyecto.
5. **Posible solape residual** cámara↔movimiento en frases heredadas de `shotDirector/references/moves.md` («inercia natural»): se acota con la nota de frontera en su SKILL y el contrato en `shotDirection.md`; no se reescribe su vocabulario upstream.
6. **Superficie de mantenimiento**: una skill más en el catálogo; su descubrimiento se verifica en la cualificación, pero el router depende de la descripción — si en uso real no se activa cuando debe, el arreglo es ajustar esa descripción (única línea), no añadir más texto.

## Verificación (registrada en el commit)

- Descubrimiento: `loadAgentSkills` tras sincronizar el árbol a `data/skills` lista `motion-designer` entre las skills cargadas, con `diagnostics: []` (descripción entrecomillada: sin el problema histórico del `:` sin quotar).
- Sincronía: `data/skills` byte-idéntico a `packages/skills` en los ficheros tocados (sincronización manifest-based existente).
- Contradicciones/duplicación: grep de conceptos clave (`motion-designer`, hold→travel→hold, no puntuaciones) en `packages/skills` — punteros únicos, definiciones canónicas sin redefinir (storyboard, contrato).
- Conservación: AT2026lck v1/v2 intactos (hashes de `produccion/AT2026lck_v2_secuencia.mp4` y `AT2026lck_v2_final.mp4` idénticos antes/después; ningún fichero del workspace escrito). Rutas R1–R5 y Visual-First/Canvas-First sin cambios de contrato.
- Tipos: sin cambios de código; no aplica typecheck (solo Markdown de skills/docs).

Rollback: `git revert` del commit de la rama (una skill aditiva y referencias; ningún contrato existente cambia de significado).
