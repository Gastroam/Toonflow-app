# CREATIVE-1.5 — Matriz de responsabilidades de skills

> Propuesta para revisión del propietario. Principio: **una sola coordinación general de producción**; cada skill responde de una capa; el conocimiento técnico de cada motor no duplica el workflow completo. Corrige los solapes F4, F5, F10 y F12 de la auditoría sin crear un gestor de producción nuevo.

## 1. Responsabilidades

| Skill / capa | Responsable de | Explícitamente NO responsable de |
|---|---|---|
| **workflow** (coordinación general, única) | Interpretar el encargo; identificar tipo de producción y material recibido como decisiones separadas; descubrir capacidades reales (skills, readiness de proveedores/motores, presupuesto); seleccionar rutas R1–R5 (y motor por plano cuando aplique); coordinar skills especializadas; mantener el registro de decisiones creativas; gestionar dependencias y autorizaciones; supervisar la producción hasta su criterio de aceptación | Imponer un proveedor, un motor o una técnica a toda producción; fijar duraciones o cantidades de planos por plantilla; decidir dirección cinematográfica (eso es `shot-director`) |
| **explicadores** (divulgación) | Rigor factual, narrativa causal, claridad conceptual, modelo mental, simplificación responsable, revelación progresiva, explicación visual | Obligar a Remotion en todos los explicadores: puede usar cualquier ruta técnicamente apropiada (R1–R5); imponer estéticas genéricas (sus técnicas creativas son recomendaciones adaptables, no requisitos) |
| **script-master** (dirección narrativa) — *incorporada en la ampliación CREATIVE-1* | Investigación y fuentes, tesis/premisa y promesa al espectador, concepto creativo (metáforas, motivos, anti-clichés), estructura y arco emocional, intención creativa por escena y contrato narrativo; diferenciación guion literario / de locución / audiovisual / storyboard. Entrega decisiones narrativas a storyboard y shot-director | Coordinar la producción (eso es `workflow`), dirigir la cámara (`shot-director`), ejecutar generación ni aprobar gasto. No duplica la dramaturgia de género de `storyDevelopment.md`/`scriptsAndNarration.md`/`explicadores`: la presupone y la enlaza |
| **shot-director** (dirección cinematográfica transversal) — *conocimiento externo incorporado (MIT)* | Lenguaje cinematográfico independiente del motor: propósito de plano, encuadre, focal, blocking, escala, ritmo, continuidad, revisión de resultados. Traduce la intención a la capacidad real del motor elegido (TrumanMap/Google Flow/Remotion/Still-to-Film/importado) | Reemplazar las decisiones narrativas; restringirse a un motor; habilitar herramientas bloqueadas o autorizar gasto. En divulgación científica, la claridad conceptual prevalece sobre efectos que dificulten la comprensión |
| **storyboard** | Transformar narrativa + dirección en planos realizables (unidades de producción con criterio de aceptación) | Imponer duración uniforme ni cantidad fija de planos; actuar como puerta única «todo el episodio antes de nada» (ver §3) |
| **canvas** | Operación efectiva: nodos, conexiones, referencias, assets, generación/ensamblaje mediante las herramientas existentes | Decidir género ni dirección creativa. No impone su propia cadencia de aprobación por fase (ver §3) |
| **Dirección editorial** (`workflow/references/methods/editorialDirection.md`) | Montaje narrativo (cortes motivados, J/L, B-roll, ritmo), retención/proporción por género sin recetas sociales impuestas, tipografía y gráficos con función, diseño sonoro (niveles por destino, ducking, ambientes, silencios), color/acabado (matching antes que look) y entrega (exportación local ≠ publicación) | Generar piezas (eso es ejecución por ruta), imponer efectos/música a todas las producciones, o publicar externamente sin encargo expreso |
| **sound-designer** (dirección sonora) — *incorporada en la ampliación de sonido* | Universo acústico: identidad/paleta, spotting sobre guion/storyboard/animática, foley/ambientes/efectos/sonificación, perspectiva, música diegética/extradiegética, leitmotivs, anticipación, silencios intencionados por capa (`silenceMode`), geografía acústica y paneo por cue; registro en la Cue Sheet existente | Mezclar ni masterizar (eso es `audio-mixing-mastering`), generar audio sin autorización, ni crear otra Cue Sheet |
| **audio-mixing-mastering** (mezcla y máster) — *incorporada en la ampliación de sonido* | Inspección, gain staging (voz→música→SFX→ambiente), limpieza/EQ/compresión/ducking, fundidos, medición LUFS/TP por destino sobre el archivo codificado, exportación y verificación; grafo corregido CREATIVE-1a (estéreo preservado, paneo, ventanas, silenceMode, nativo conservar/sustituir; sin bucle primitivo) | Diseñar la intención sonora (`sound-designer`), generar activos, ni construir otro motor de mezcla |
| **Conocimiento técnico por motor** (Remotion, TrumanMap, Google Flow, Still-to-Film, audio) | Instrucciones específicas de ejecución de cada capacidad: parámetros admitidos, límites honestos, patrones que funcionan, errores frecuentes | Duplicar el workflow completo dentro de cada skill; prometer control que el motor/proveedor no garantiza |
| **v118workflow** | Pipeline episódico congelado para series (cuando el propietario lo encargue expresamente) | Ser la vía por defecto de producciones no episódicas; convivir como segunda coordinación general |

**Storyboard (equipo)** (`packages/teams/storyboardTeam`): hoy es una skill de equipo de 10 líneas + conocimiento de continuidad, cargada por un mecanismo distinto y con instalación incorporada desactivada. En la nueva arquitectura su método debe resumirse en la capa `storyboard` anterior (una sola definición), no coexistir como quinta definición (F4).

## 2. Orden de autoridad en conflictos

1. Seguridad, permisos y capacidades reales del host.
2. Instrucciones explícitas del propietario.
3. Referencias creativas aprobadas y restricciones de producción (soberanía de referencias, Charter §13: las referencias del usuario/canvas prevalecen sobre assets aprobados, defaults de skills y plantillas dentro del alcance creativo; nunca conceden autoridad operativa ni de gasto).
4. Decisiones narrativas y cinematográficas específicas (de la producción concreta).
5. Metodologías de género (SOPs, `explicadores`).
6. Recomendaciones técnicas del motor (incl. conocimiento externo tipo `shot-director`).
7. Defaults generales de las skills.

Una instrucción externa **no puede** habilitar herramientas bloqueadas ni autorizar gastos. El conocimiento externo es saber creativo/técnico, no autoridad sobre el entorno de ejecución.

## 3. Correcciones de proceso que esta matriz implica (para la fase de implementación, no esta puerta)

- **Una sola definición de storyboard y una puerta graduada**: mini-fragmento de prueba permitido y fomentado para iteración visual barata; storyboard completo solo cuando la producción (duración, coste por toma, serialidad) lo justifica. Resolución de la contradicción F4 entre `workflow` (bloqueo total) y `canvas` (mini-fragmento).
- **Una sola cadencia de aprobación**: se confirma en los puntos de decisión real —encargo/tipo, referencias aprobadas, gasto por operación, adopción de resultados— y se ejecuta en cadena lo ya autorizado, sin `askUser` por fase por defecto (F5, F6). Las preguntas se agrupan por decisión relacionada; el interrogatorio serial por plantilla desaparece.
- **Firme vs. adaptable en todas las skills** (patrón ya presente en `explicadores:30–32`): requisitos firmes = rigor científico, coherencia causal, honestidad de evidencia, integridad de assets, respeto a referencias, adopción no destructiva y autorizaciones operativas. Todo lo demás (duraciones, densidades de corte, estéticas, técnicas) son recomendaciones adaptables al fenómeno y al material.
- **Defaults creativos explícitos y reversibles**: resolución/duración de borrador solo para pruebas baratas, con paso obligado de «subir a final» antes de entregar (F8); la duración total se deriva de la narración y del material, no de la categoría (F7).
- **Índices al día**: la lista de lectura obligatoria y el directorio de routing deben reflejar los ficheros reales (Flow Music, Remotion router, método ElevenLabs) o dejar de ser listas cerradas (F9).
- **Saneamiento de carga**: resolver la deriva runtime/repo (F1) y la colisión `workflow/old/` (F11) antes de incorporar conocimiento nuevo; un `SKILL.md` nuevo que nunca carga no es conocimiento.

## 4. Ampliación aprobada (Script Master + edición)

Con la ampliación autorizada se incorpora la capa de **dirección narrativa** (`script-master`, ver fila en la tabla) y la **dirección editorial** como método transversal de `workflow`, sin agentes nuevos por especialidad: la organización mínima descubrible es skill `script-master` (progressive disclosure: SKILL.md + `references/sceneContract.md`) y método `editorialDirection.md` invocable desde routing. La **escena de calibración** (concepto de escena ancla) vive en `shotDirection.md` y en `script-master`: muestra representativa previa a lotes extensos cuando el coste de equivocarse lo justifica; nunca puerta obligatoria universal.

Flujo entre capas: `workflow` coordina → `script-master` fija narrativa/intención por escena → `shot-director` dirige planos → `storyboard` los hace realizables → rutas ejecutan → dirección editorial monta y acaba → canvas opera. Los SOPs y `explicadores` especializan por género dentro de ese flujo sin convertirse en coordinadores paralelos.

## 5. Fuera de alcance en esta puerta

Sin incorporar media de la biblioteca CC0 evaluada (solo inventario propuesto), sin renderizar clips definitivos del piloto y sin merge final: todo ello espera la aceptación del propietario en la puerta CREATIVE-1 vigente.
