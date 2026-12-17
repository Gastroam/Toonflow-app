# Contrato narrativo por escena (complemento CREATIVE-1.4)

> Campos narrativos que complementan el contrato de dirección (`workflow/references/methods/shotDirection.md`). No crean un formato canónico nuevo: se materializan en los documentos existentes (guion audiovisual, storyboard, canvas, `production.json`) sin incompatibilidades. Se rellenan los campos que la complejidad justifique; en encargos sencillos bastan propósito, información nueva y acción visible.

## Campos por escena

| Campo | Contenido |
|---|---|
| Propósito narrativo | Qué debe ser distinto al terminar la escena (comprensión, emoción, estado del personaje) |
| Información nueva | El hecho, la relación o la reacción que entra por primera vez |
| Emoción buscada | Tono dominante y su lugar en el arco |
| Acción visible | Qué hace el sujeto en pantalla (sin esto, la escena es decorado) |
| Narración / diálogo | Texto exacto o su puntero al guion de locución; a quién se oye |
| Metáfora visual | Solo cuando enseña algo no visible directamente; declarada como metáfora/esquema si podría leerse como realidad |
| Imagen memorable | El fotograma que debe quedar en memoria, si la escena lo tiene |
| Continuidad | Qué viene de la escena anterior y qué se deja preparado (geografía, identidad, sonido, objeto que cruza el corte) |
| Justificación de ruta | Por qué R1/R2/R3/R4/R5 **en esta escena** (una línea: qué gana esta ruta aquí — p. ej. «la precisión tipográfica es el mensaje», «física imposible de programar», «la previs fija la geografía»). Sin justificación, la ruta se revisa |
| Dependencias reales | Qué debe existir antes (referencia aprobada, previsión, audio adoptado, render previo) |
| Motivación de transición | Por qué se corta así (acción que continúa, información que cambia, tiempo que pasa, emoción que gira) |
| Riesgos creativos y técnicos | Qué puede salir mal (identidad que deriva, control que el motor no garantiza, coste por toma) y cómo se verifica |

## Campos estructurales útiles (opcionales)

- `emotionalBeat`: el latido emocional de la escena en el arco.
- `anchor` (escena de calibración): como máximo una por ruta/motor o por producción compleja; es la primera en producirse y su resultado aprobado gobierna al resto (ver SKILL §«Escena de calibración»).
- `dependsOn`: escenas o activos que deben estar aprobados antes (p. ej. un puente/ensamblado que referencia clips generados); no es una lista decorativa.
- Transición de ensamblado: `hardCut` por defecto; fundido solo con motivación (paso de tiempo/lugar/tema); **puente** (pieza intermedia, p. ej. Remotion entre dos clips generativos) solo cuando el cambio de motor o de mundo lo necesita y se declara.

## Conflictos de formato que se evitan expresamente

- No se introduce un segundo esquema canónico paralelo al storyboard/`production.json`: estos campos viven dentro de los documentos existentes (guion audiovisual y tabla de planos), no en un JSON nuevo que nadie más lee.
- No se copian taxonomías de proveedores ajenos: la justificación de ruta habla de **nuestras** rutas R1–R5 y de capacidades reales del host, nunca de catálogos de modelos externos ni de motores no instalados.
- Los campos no se rellenan por plantilla: un campo vacío en un encargo sencillo es correcto; un campo rellenado con ruido es un defecto.

## Atribuciones y límites de origen

Conceptos adaptados y reescritos en términos propios a partir del estudio de otros sistemas públicos de dirección de guion (en particular la idea de escena ancla/calibración, la justificación obligatoria de motor por escena y los campos de intención emocional/metáfora/transición de OpenCode Filmmaker, sin licencia declarada: solo se han tomado **conceptos**, nunca texto, prompts ni scripts). Nada de este contrato importa configuración de permisos, proveedores (PPQ u otros), motores (Manim u otros) ni formatos ajenos.
