---
name: opentoonzCharacterCrafting
description: "Creación y preparación de personajes 2D anime en 360° listos para OpenToonz dentro de ToonFlow: pack modular de 5 vistas (Front, 3/4, Side, 3/4 Back, Back), despiece anatómico sin óvalos de corte, normalización de proporciones contra el turnaround, matting seguro para ropa blanca, cabello en 2 capas, faldas, vistas traseras y biblioteca de sustituciones (ojos, bocas lip-sync, manos, calzado y giros intermedios). Úsala con Toonz Animator o al preparar cualquier personaje nuevo antes de animar en OpenToonz."
license: "Conocimiento propio de ToonFlow sobre diseño de packs 360°, despiece modular y hojas de sustitución para OpenToonz; sin texto de terceros reproducido."
---

# Skill: opentoonzCharacterCrafting — Personajes 360° y Packs de Sustitución para OpenToonz

Esta skill gobierna la **creación y preparación de personajes animables** antes de pasar a `opentoonzMotionCraft` (animación y *satsuei*) y `animeOpenToonz` (motor MCP y gate). Su objetivo es que cada personaje nazca con todas las vistas 360°, piezas limpias y *swaps* faciales/manuales necesarios para elegir cualquier plano o ángulo de cámara sin improvisar ni romper consistencia.

Referencias técnicas complementarias:
- `references/characterSetteiAndTurnaround.md` — flujo canónico de Biblioteca (`data/assets/`), metodología opcional en 2 etapas (*Settei* → *Turnaround 5V* con `{{ref 1}}`) y plantillas originales preservadas.
- `references/sheetPromptTemplates.md` — plantillas de prompts probadas en ToonFlow (`googleFlow/nano3`) para las 4–5 hojas del pack 360°.
- `references/anatomyAndBackViews.md` — orden Z exacto para las 5 vistas (`Front`, `3/4 Front`, `Side`, `3/4 Back`, `Back`), jerarquía para faldas/cabello en 2 capas y algoritmo de *matting* exterior.

---

## 1. Arquitectura estándar del Pack 360° por personaje

Con **5 vistas base** + espejo horizontal (`scale_x: -1` en OpenToonz) se cubren los **8 ángulos de 360°** con un coste mínimo y coherencia total:

1. **`<CHAR>-TURNAROUND-5V`** (Hoja maestra de identidad y proporciones):
   - 5 vistas alineadas en la misma línea horizontal de ojos, hombros, cintura, dobladillo y suelas: `Front (0°)` · `3/4 Front (45°)` · `Side (90°)` · `3/4 Back (135°)` · `Back (180°)`.
   - **Regla estricta**: pose A-pose neutra, brazos ligeramente separados del torso (**nunca cruzados** ni tapando la cintura), expresión neutra, fondo blanco `#FFFFFF` sólido y sin sombras en el suelo.
2. **`<CHAR>-RIG-34`** (Despiece principal 3/4 frente):
   - 11–14 piezas separadas en 3 filas limpias sobre `#FFFFFF` plano, rectas y verticales.
   - **Prohibido**: óvalos oscuros de sección transversal en los cortes de hombros, codos, caderas o rodillas. Todos los extremos articulares deben ir **redondeados y rellenos** en el tono de piel o tela correspondiente para solapar `12–16 px` sin costura.
   - **Calzado consistente**: especificar explícitamente que **ambos zapatos/botas apunten hacia la misma dirección 3/4** (los modelos de imagen tienden a espejar simétricamente el segundo pie; si ocurre, espeja la pierna inferior en preproceso).
3. **`<CHAR>-RIG-34-BACK`** (y opcional `RIG-FRONT` / `RIG-SIDE` según el guion):
   - Despiece trasero (`HEAD_BACK`, `TORSO_BACK`, `SKIRT_BACK`/pantalón, brazos y piernas en vista trasera) para planos sobre el hombro y salidas de cuadro alejándose de cámara.
4. **`<CHAR>-SWAPS-SHEET`** (Hoja unificada de sustituciones):
   - **6 pares de ojos + cejas**: neutro abierto, semi-parpadeo, cerrado, mirada lateral, ceño serio/tenso, sorprendido.
   - **6 bocas (*lip-sync*)**: cerrada neutra, semi-abierta, `A`, `E/I`, `O/U`, tensión/exhalación.
   - **6 manos**: relajada, puño, señalando, agarrando prop/herramienta, sosteniendo papel/objeto delicado, palma abierta/duda.
   - **3 posiciones de calzado por ángulo**: `d1` apoyado plano (*flat*), `d2` impulso con talón levantado (*push-off*), `d3` contacto de talón (*heel-strike*).
5. **Posiciones intermedias (*Turn Breakdowns* / *Genga*)**:
   - Para giros de cámara/cuerpo entre vistas (`Front ↔ 3/4 ↔ Side ↔ 3/4 Back ↔ Back`), usa 1 cel intermedio de *breakdown* cada 45° expuesto *on-twos* (`2–3 frames`).
   - Para acciones fuera del plano del rig (agacharse, arrodillarse, empujar una puerta), genera una familia *genga* de 3–4 poses completas en lugar de deformar el cutout.

---

## 2. Reglas críticas de preparación técnica (Lecciones validadas)

### A. *Matting* seguro para personajes con ropa blanca
- **NUNCA** uses *chroma-key* global de blanco sobre un personaje que viste camisa blanca, calcetines blancos o *uwabaki*: perforará la ropa.
- Usa siempre **flood-fill exterior desde los bordes `#FFFFFF`** mediante `imageNode` `removeBackground(mode: "exteriorFlood")` / `exteriorMatte` (preserva regiones interiores cerradas y reporta métricas, pero ten en cuenta que **los huecos de fondo cerrados —p. ej. entre brazo y torso— también permanecen opacos** y requieren revisión o ORMBG en fondos complejos).
- Cuando prepares poses *frame-by-frame* desde un clip `白模视频.mp4` CFR verificado de TrumanMap, extrae las referencias con `ffmpeg.extractFrames` (p. ej. `step: 2` *on-twos*, sin duplicación artificial; los frames idénticos legítimos del origen se conservan, y el manifiesto distingue `sourceFrameIndex` base 0 de la numeración secuencial `%04d.png` base 1) y combina en `imageGenerationNode` el turnaround canónico (`{{ref 1}}`), la pose TrumanMap (`{{ref 2}}`) y dibujos vecinos aprobados.

### B. Normalización de proporciones contra el Turnaround (Obligatorio)
- Al generar hojas de despiece en grid (`3×4`), los modelos de imagen agrandan automáticamente piezas pequeñas (cabeza, antebrazos, manos) para llenar cada celda.
- **Nunca escales todas las piezas por un factor único sin verificar**: compara siempre el ensamblaje armado contra `<CHAR>-TURNAROUND-5V` y ajusta factores por grupo anatómico (p. ej. cabeza `~0.85–0.90×`, antebrazos `~0.74–0.80×` si sobresalen por debajo de medio muslo, falda `~1.05×`).

### C. Anatomía por tipo de vestuario
- **Uniforme escolar / falda + cabello medio/largo** (Yumi, Mika, Rina):
  - **Cabello en 2 capas**: `COL_HAIR_BACK` detrás del torso/hombros (`PEG_HAIR_BACK` hijo de `PEG_HEAD`, retraso `+2f`) y `COL_HEAD` (rostro + flequillo) delante.
  - **Falda plisada (`COL_SKIRT`)**: capa independiente en `PEG_SKIRT` (hijo de `PEG_PELVIS`) colocada **delante de ambos muslos** (`~40–45 px` de solape) para que las piernas oscilen limpias por debajo y la falda tenga vaivén `+2f`.
  - **Manga corta**: el codo es piel descubierta; exige solape redondeado de piel (`14 px`) sin contorno negro en el borde de unión.
- **Overol / pantalón + props pesados** (Kurosawa):
  - Muslos metidos detrás de la pelvis del torso (`~35 px` de solape).
  - Props de cinturón (llaves, funda) extraídos a su propio peg (`PEG_KEYS` hijo de `PEG_PELVIS`) con péndulo `+2f`.
  - Props de mano (maletín, linterna) hijos de `PEG_ARM_NEAR_F`, colocados en Z **detrás** de la mano cercana y delante del torso/piernas.
- **Cuello continuo**: el torso incluye cuello extendido (o la cabeza lleva cuello largo) metido dentro del cuello de la camisa para que rotar la cabeza `±10°` nunca muestre un corte blanco.

---

## 3. Estándar de verificación del personaje antes de animar

Un personaje queda «aprobado para producción» solo tras pasar estos 5 puntos:
1. **5 vistas 360°** consistentes en identidad y líneas guía (`TURNAROUND-5V`).
2. **Ensamblaje estático (`preview_on_bg` + zoom con pivotes)** verificado contra la altura real de arquitectura del escenario y con proporciones fieles al turnaround.
3. **Matting limpio** sin halos blancos ni agujeros en ropa/calcetines/calzado.
4. **Swaps mínimos activos**: 3 cels de calzado por pierna + 3 cels de parpadeo en rostro (más bocas/manos cuando haya diálogo o interacción con objetos).
5. **Clip de prueba de 3–4 s** en OpenToonz (`validate_scene` sin errores) confirmando contacto de suelo, cero huecos en juntas y acción secundaria viva (falda, cabello o props).
