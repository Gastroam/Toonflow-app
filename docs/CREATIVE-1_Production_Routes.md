# CREATIVE-1.2/1.3/1.6 — Taxonomía de producciones, rutas y audio transversal

> Diseño para revisión del propietario (puerta CREATIVE-1.0–1.5). No modifica skills activas ni runtime. Complementa la auditoría (`CREATIVE-1_Existing_Skills_Audit.md`, hallazgos F1–F14) y el contrato de dirección (`CREATIVE-1_Cinematic_Direction_Contract.md`).

## 1. Principio rector

ToonFlow LATAM es un estudio audiovisual asistido por agentes con **varias rutas de realización**, no una aplicación centrada exclusivamente en Remotion, Google Flow ni TrumanMap. La clasificación de una producción es **orientativa y flexible**: sirve para elegir ruta, motor por plano y skills relevantes; nunca para forzar un pipeline. El agente debe reconocer tipos de producción adicionales sin modificar el runtime.

Dos ejes que hoy se confunden (ver auditoría §1.3) quedan separados:

- **Material recibido** (input): guion, imágenes, clips, captura de pantalla, audio, referencias del usuario, producción existente… Decide *por dónde se empieza*.
- **Tipo de producción deseada**: género, objetivo comunicativo, estilo visual, audiencia, formato de entrega, duración, técnica de realización. Decide *con qué se termina y cómo se dirige*.

A ello se suman, siempre consultados en tiempo real: **motores disponibles** (lo que el host realmente puede ejecutar ahora) y **presupuesto/restricciones** (autorizaciones del propietario; ninguna ruta gasta sin su OK por operación).

## 2. Taxonomía inicial (orientativa, no restrictiva)

| Familia | Ejemplos | Ruta principal orientativa |
|---|---|---|
| Divulgación | Ciencia, astronomía, fenómenos | Remotion o híbrida |
| Explicación técnica | Máquinas, mecanismos, procesos | Remotion / TrumanMap |
| Ficción cinematográfica | Cortometrajes, dramas | TrumanMap / Google Flow |
| Narrativa serial | Personajes y escenarios recurrentes | TrumanMap / Google Flow |
| Documental | Naturaleza, sociedad, historia | Híbrida |
| Recreación histórica | Eventos, ciudades, personajes | TrumanMap / Google Flow |
| Publicidad | Productos, marcas, servicios | Google Flow / Remotion |
| Motion graphics | Infografías, identidad, datos | Remotion |
| Visualización espacial | Arquitectura, interiores, escenarios | TrumanMap |
| Videoclip | Producción musical audiovisual | Híbrida |
| Tráiler | Cine, videojuegos, promociones | Híbrida |
| Tutorial | Procedimientos y demostraciones | Captura, Remotion o híbrida |
| Animación estilizada | Personajes y mundos ilustrados | Según estilo y requisitos |

La familia no impone motor: declara una **primera hipótesis de ruta** que el agente confirma contra capacidades reales, referencias aprobadas del usuario y el criterio de aceptación de cada plano.

## 3. Rutas de producción

### R1 — Animación programática (motor: Remotion)
Explicadores, diagramas, simulaciones visuales, motion graphics, tipografía cinética, gráficas, transformaciones, animación vectorial. Prioriza control temporal, reproducibilidad, precisión y reutilización de componentes. **No se limita a formas geométricas simples**: profundidad, parallax por capas, cámara simulada, partículas, SVG animado, máscaras y cinematografía programática son parte de la ruta (ver línea CREATIVE-REM-1).

### R2 — Producción generativa (motor: Google Flow)
Escenas fotorrealistas, interpretaciones humanas, entornos complejos, cinematografía generativa, narrativa emocional, acción difícil de representar mediante código. Usa referencias visuales y continuidad explícita (identidad de personaje/escenario, referencias aprobadas del usuario primero). **No promete control exacto de movimiento o geometría** cuando el proveedor no lo garantiza: se declara la limitación y se verifica contra el criterio de aceptación del plano.

### R3 — Producción espacial (motor: TrumanMap)
Construcción de escenarios, blocking de personajes, planificación de cámaras, geografía de escenas, continuidad espacial, animáticas y previsualización cinematográfica. Capacidad evaluada como **origen de storyboards y referencias para Google Flow** (encuadres, blocking y cámaras aprobados pasan como referencia, no como texto adivinado). Se distingue siempre **previsualización tridimensional** de acabado visual definitivo: el blanco/arcilla de previs no es el render final.

### R4 — Producción basada en imágenes (Still-to-Film)
Ilustraciones animadas, recreaciones documentales, narrativas basadas en imágenes: parallax, composición por capas, movimiento interno, máscaras, iluminación simulada, elementos procedurales integrados. Salvaguarda explícita: **que la pieza no se reduzca a una presentación de imágenes con zoom** (zoom 2D ≠ desplazamiento espacial; ver contrato de dirección). Sin dependencias adicionales sin necesidad demostrada.

### R5 — Producción híbrida
Cualquier combinación razonada de R1–R4, **seleccionable por secuencia o por plano**: TrumanMap fija la geografía → Google Flow interpreta cinematográficamente los personajes → Remotion explica un mecanismo interno → Still-to-Film anima una ilustración → las herramientas existentes (Sequence Assembly, Soundtrack) ensamblan. Se preservan identidad visual, narrativa, espacial y sonora entre técnicas; el plan de cada plano declara su motor y sus recursos.

Ninguna ruta es «la ruta por defecto» para toda producción. La selección se justifica plano a plano contra: propósito narrativo, capacidades reales del motor, referencias aprobadas, coste y criterio de aceptación.

## 4. Audio transversal (CREATIVE-1.6)

Las decisiones de audio son **independientes de la técnica visual**. Rutas contempladas, siempre tras consultar capacidades reales (readiness/autorización) antes de seleccionar:

- ElevenLabs MCP OAuth (ruta `elevenLabsMcp`: estimación + presupuesto en créditos por operación; sin alineación temporal — limitación declarada, no error).
- ElevenLabs API key nativa (ruta `elevenLabs`: caracteres por operación, perfiles de voz, alineación/timing cuando el proveedor la devuelve con evidencia válida).
- Gemini TTS y Xiaomi MiMo (según readiness configurada en cada momento).
- Flow Music (cama musical; presupuesto y conciliación propios GF-MUS-4b).
- Efectos sonoros, audio importado, narración humana.

Se distingue siempre **locución, diálogo, música, efectos, ambiente y alineación** como capas separadas con su propio presupuesto y estado.

**Modos de sincronización admitidos** (declarar cuál aplica; ninguno se inventa):

1. Audio provisional (guía de montaje).
2. Audio definitivo sin sincronización por palabra (montaje por frases/decisión editorial).
3. Sincronización por frases.
4. Sincronización por palabra **solo con evidencia válida** (alineación del proveedor verificada).
5. Subtítulos opcionales.
6. Producciones sin narración.

La ausencia de timestamps **no** implica que una narración sea inutilizable. No se inventa alineación temporal ni se invocan herramientas incompatibles con el audio disponible. (AUDIO-ALIGN-1 queda fuera de esta asignación.)

## 5. Qué cambia respecto al estado actual (sin tocar runtime en esta puerta)

- La capa de proceso deja de ser uniforme por obligación: la profundidad de planificación y las puertas de aprobación se gradúan por familia/ruta y por decisión irreversible o gasto, no por plantilla única (F5–F7).
- Remotion, TrumanMap y las rutas de audio ElevenLabs pasan de «huérfanas/invisibles» a rutas de primer nivel invocables desde el routing (F2, F3, F12).
- La duración deja de ser perfil impuesto por categoría: pasa a derivarse de la narración/material y del criterio de aceptación (F7). Los números de SOP quedan como valores creativos de partida, no como puertas.
- El material recibido y el tipo de producción deseada se registran como decisiones separadas en el encargo (S0), con las referencias aprobadas del propietario por encima de cualquier default (Charter §13).
