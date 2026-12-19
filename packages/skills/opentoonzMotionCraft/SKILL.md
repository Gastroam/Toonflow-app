---
name: opentoonzMotionCraft
description: "Craft profesional de animación 2D anime, rigging híbrido (cutout + cel swapping), calibración de piso/perspectiva, entorno multiplano (oversize BG + Book + satsuei) y composición en OpenToonz dentro de ToonFlow. Úsala junto con animeOpenToonz cuando el especialista Toonz Animator o el nodo opentoonzNode preparen assets, ensamblen rigs anatómicos, calibren caminatas/acting o integren luz y atmósfera en OpenToonz."
license: "Conocimiento propio de ToonFlow sobre rigging híbrido 2D, cel swapping y satsuei en OpenToonz; sin texto de terceros reproducido."
---

# Skill: opentoonzMotionCraft — Rigging Híbrido, Cel Swapping y Satsuei en OpenToonz

Esta skill complementa a `animeOpenToonz` (mecánica del motor, herramientas MCP y gate pre-render) con el **craft operativo de producción** validado en OpenToonz para lograr planos 2D con peso físico, anatomía coherente y atmósfera de anime japonés. Es exclusiva de OpenToonz y completamente independiente de `motionDesigner` (Remotion / motion graphics).

Consulta las referencias detalladas cuando necesites tablas exactas o recetas:
- `references/hybridRigBlueprint.md` — árbol anatómico de pegs, orden Z canónico, tabla de ciclo de 24 frames, fórmulas de zancada y convenciones de coordenadas MCP.
- `references/environmentAndSatsuei.md` — fondos *oversize*, separación multiplano (*Sky / BG / Book*), haces de luz (*kōsen*), polvo (*hokori*), `apply_look` e interpolación post-render.

---

## 1. Elección de técnica por tipo de plano (Regla de oro)

Antes de construir assets o tocar el xsheet, clasifica el plano:

| Tipo de plano / acción | Técnica óptima | Por qué |
| --- | --- | --- |
| Caminata lateral o 3/4, plano general/medio, diálogo con *moving hold* | **Rig Híbrido** (cutout jerárquico + *cel swapping* en pies, ojos, boca y manos + props secundarios) | Mantiene 100% la consistencia del diseño, evita patinaje y permite iterar timing y cámara en segundos. |
| Giro completo de cuerpo, agacharse, empujar puerta, impacto o primer plano expresivo | **Familia *Genga* frame-by-frame** (3–8 poses completas *on-twos*, alfa limpio con ORMBG) | Nunca fuerces un rig cutout a hacer perspectivas que sus piezas no tienen. |

---

## 2. Calibración de escenario y línea de piso (Antes de armar el rig)

La causa #1 de que un plano se vea «pegado» o «flotando» es improvisar la altura o la `y` en pantalla sin medir el fondo.

1. **Mide el BG sobre cuadrícula (`1280×720`)**:
   - Localiza la línea exacta de apoyo arquitectónico (p. ej. base de muros/puertas/patas de muebles) y la franja real del pasillo/suelo **delante** de esos elementos donde caminará el personaje (`y_soles`).
   - Verifica la **escala humana real** comparando la altura del personaje contra puertas, marcos o mobiliario del fondo (p. ej. si una puerta/cubículo mide `448 px`, un adulto cercano al frente debe medir `~420–445 px`).
   - Ubica los **puntos focales narrativos** del fondo (cerraduras, carteles, objetos clave) para definir la posición exacta de parada `x_stop` sin taparlos.
2. **Pre-aterriza el rig en `1280×720`**:
   - Coloca las piezas del rig ensamblado directamente con las suelas en `y = y_soles` y fija el pivote de `PEG_<CHAR>_ROOT` en `(centerX, y_soles)` — **nunca** en el centro del lienzo `(640, 360)`.
   - Así el root opera siempre con `y = 0` y `scale = 1.0`: escalar o trasladar en X jamás despegará los pies del suelo.

---

## 3. Anatomía, orden Z y jerarquía de pegs (Cero extremidades sueltas)

Al despiezar una hoja de personaje en 3/4 (p. ej. mirando hacia la **derecha**):

- **Regla NEAR vs FAR (crítica)**:
  - Si el personaje mira a la **derecha**: su lado **izquierdo en pantalla** es el lado **NEAR** (más cercano a cámara → va **DELANTE** del torso); su lado **derecho en pantalla** es el lado **FAR** (más lejano → va **DETRÁS** del torso). Si mira a la izquierda, se invierte exactamente.
  - Nunca pongas el brazo FAR delante del torso ni el NEAR detrás.
- **Limpieza de juntas y solapes**:
  - Retira los óvalos oscuros de corte en hombros/rodillas/codos rellenándolos con el tono base de la prenda (en el hombro NEAR difumina suavemente el borde interno para fundirlo con el torso; el hombro FAR queda oculto de forma natural detrás del torso).
  - Mantén `13–16 px` de solape real en rodillas y codos, y mete la parte superior de los muslos detrás de la pelvis del torso (`~30–36 px`) para que jamás se abra un hueco al abrir la zancada.
  - En props agarrados (maletín, taza, herramienta), coloca el prop **justo detrás** del antebrazo/mano (`COL_ARM_NEAR_F`) y delante del torso/piernas, con su pivote en el punto exacto de agarre dentro de los dedos.
- **Jerarquía anatómica obligatoria** (ver diagrama completo en `references/hybridRigBlueprint.md`):
  - `PEG_ROOT` (en el suelo) → `PEG_SHADOW` (hijo directo de `ROOT`, **nunca** de `PELVIS`, para que la sombra no rebote arriba/abajo) + `PEG_PELVIS` (bob vertical).
  - `PEG_PELVIS` → piernas (`LEG_FAR_T → LEG_FAR_L`, `LEG_NEAR_T → LEG_NEAR_L`), props de cintura (`PEG_KEYS`) y `PEG_TORSO`.
  - `PEG_TORSO` → `PEG_HEAD`, `PEG_ARM_FAR_U → PEG_ARM_FAR_F` y `PEG_ARM_NEAR_U → PEG_ARM_NEAR_F → PEG_PROP`.
  - **Prohibido** colgar brazos o cabeza de `PEG_PELVIS`/`PEG_BODY_BOB`: si el torso se inclina, los hombros y el cuello se despegan.

---

## 4. Biblioteca mínima de *Cel Swapping* (Lo que quita la rigidez)

Un rig con 1 solo dibujo por extremidad siempre se verá rígido en los pies y sin vida en el rostro. Importa múltiples cels en la misma columna (`opentoonz_import_image` con `frame: 1, 2, 3...`) y alterna con `opentoonz_set_exposure`:

1. **Pies / Piernas bajas (mínimo 3 cels por pierna)**:
   - `d1` (*flat*): pie apoyado plano en el suelo (contacto estable y parada).
   - `d2` (*push_off / passing*): talón levantado / punta flexionada impulsando atrás o colgando relajada en el aire.
   - `d3` (*heel_strike*): punta ligeramente levantada justo al apoyar el talón en contacto.
   - Asegúrate de que **ambas botas** apunten en la misma dirección 3/4 de la marcha (evita botas frontales rígidas caminando de lado).
2. **Ojos / Parpadeo en `COL_HEAD` (o `COL_EYES` hijo de `PEG_HEAD`)**:
   - 3 cels: `d1` (abierto), `d2` (semi-cerrado), `d3` (cerrado) con trazo fino acorde al grosor de línea original.
   - Expón un parpadeo natural de `4–5 frames` (`d2(1) d3(2–3) d2(1)`) cada `72–110` frames y otro al llegar a un beat de detención o reacción.
3. **Boca y manos (cuando el plano lo pide)**:
   - Boca: 4–5 fonemas (`cerrada`, `semi`, `A`, `O`, `tensión`) para `opentoonz_lip_sync`.
   - Manos: 2–3 swaps (`relajada`, `agarrando`, `accionando`).

---

## 5. Física de caminata, acción secundaria y *timing*

1. **Zancada calibrada al desplazamiento (cero patinaje)**:
   - Calcula el desplazamiento por paso a partir del largo real de pierna `L` y el ángulo de paso `θ`: `dx_paso ≈ 2 · L · sin(θ)`.
   - Ritmo estándar a 24 fps: caminata tranquila `12 frames/paso` (`24 f` por ciclo completo L+R); caminata ágil `8–10 frames/paso`.
   - En perspectiva 3/4, compensa el sesgo lateral de las caderas (reduce unos grados el cruce interno del contacto cercano) para evitar un cruce en «X» antinatural y limita el retroceso del brazo FAR (`≥ -6°`) para que no desaparezca por completo tras el torso.
2. **Peso y acción secundaria**:
   - **Bob en `PEG_PELVIS`**: baja en *recoil* (`+5 a +6 px`), sube en *passing/high* (`-2 a -4 px`).
   - **Props colgantes / llaves / pelo (`+2 a +3 frames` de retraso)**: oscilan desfasados respecto al paso y amortiguan en `2–3` oscilaciones decrecientes al detenerse el cuerpo.
   - **Sombra viva (`PEG_SHADOW`)**: anima `scale_x` con la apertura de zancada (`~1.12` en contacto abierto, `~0.86` en *passing*, `~0.96` en parada).
   - **Desaceleración y beat de acting**: frena en `10–14 frames` con `interp: "ease"` y cierra con un *moving hold* vivo (exhalación en torso/pelvis + giro leve de cabeza hacia el punto focal + parpadeo).

---

## 6. Entorno Multiplano, *Book* y *Satsuei*

Convierte un fondo estático en un espacio cinematográfico en 4 capas (detalle en `references/environmentAndSatsuei.md`):

1. **`BG_OVERSIZE`**: genera o recorta el fondo al menos `1.06×` (`1360×765` para paneos cortos) o `1.3×–2.5×` (*Yoko-kan*/*Tate-kan*) para paneos largos sin revelar bordes vacíos.
2. **Capas *Book* (`FG_OVERLAY`)**: cuando el personaje pasa detrás de un elemento cercano (lavabo, marco, arbusto), recorta ese elemento en una capa superior delante del personaje con parallax `1.2–1.5`.
3. **Atmósfera (`FX_SUNBEAMS` y `FX_DUST`)**: coloca haces de luz diagonales alineados a las ventanas del BG **por encima** del personaje (baja opacidad) y motas de polvo en `PEG_DUST` derivando lentamente (`~20–30 px` en 5 s).
4. **Cámara y Look**: aplica un paneo/deriva suave con `opentoonz_camera_move` (`parallax: 1` uniforme entre `BG`, `SHADOW` y personaje para cero deriva del suelo) y `opentoonz_apply_look` sutil (`anime_satsuei` o `ghibli` a `strength: 0.25–0.35`).

---

## 7. Gate visual obligatorio antes de renderizar

**Nunca lances `opentoonz_render` a ciegas.** Antes de renderizar el MP4:
1. Revisa el ensamblaje estático del rig sobre el fondo (`preview_on_bg` + zoom con marcadores de pivotes) verificando cuello, hombros, agarre de props y contacto de suelas.
2. Genera `opentoonz_preview_frame` en al menos 5 puntos clave: **contacto R**, **passing**, **contacto L**, **mitad del recorrido** y **parada final**.
3. Confirma visualmente: cero flotación sobre el suelo, cero huecos en juntas, cero cruce en X, punto focal del guion sin obstruir y cero bordes negros en cámara.
4. Ejecuta `opentoonz_validate_scene` (`issues: none`) y solo entonces `opentoonz_render` con `targetRelativePath` adoptado al workspace.
