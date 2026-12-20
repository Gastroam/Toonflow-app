---
name: opentoonzEnvironmentCrafting
description: "Preparación de escenarios seccionados (multiplano) y elementos/props separados para OpenToonz dentro de ToonFlow: fondos ultrawide 2.35:1 (1692x720) para traveling y paneos, cielos independientes detrás de ventanas, conchas de habitación vacías (sin mobiliario), capas Book en primer plano, hojas de props/puertas/estados en #FFFFFF y estados de luz por hora del día. Úsala con Toonz Animator o al construir cualquier escenario nuevo antes de animar en OpenToonz."
license: "Conocimiento propio de ToonFlow sobre diseño de escenarios seccionados, fondos 2.35:1 y separación de elementos para OpenToonz; sin texto de terceros reproducido."
---

# Skill: opentoonzEnvironmentCrafting — Escenarios Seccionados y Elementos Aparte

Esta skill complementa a `opentoonzCharacterCrafting` (personajes 360°), `opentoonzMotionCraft` (animación y *satsuei*) y `animeOpenToonz` (motor MCP y gate). Su objetivo es producir **entornos modulares** en lugar de imágenes planas únicas, para poder mover la cámara, pasar personajes *detrás* de muebles/puertas, abrir cerraduras y reutilizar cada set en múltiples planos y horas del día.

Referencia detallada:
- `references/layeringAndProps.md` — orden Z de capas del set, reglas de parallax (cero deriva de pies), *matting* exterior para props blancos, recorte `2.35:1` sobre modelos `16:9` y checklist de aprobación.

---

## 1. Arquitectura seccionada de un escenario (5 tipos de pieza)

Nunca dependas de un solo JPG plano para una escena con actuación o cámara. Descompón cada locación en:

| Capa / Pieza | Qué contiene | Por qué va separada |
| --- | --- | --- |
| **`ENV-SKY-*`** | Cielo, nubes y horizonte lejano visible tras ventanas o exteriores. | Parallax lento (`0.3–0.5`); permite cambiar la hora del día (mañana/tarde/atardecer) sin redibujar el interior. |
| **`ENV-*-BASE`** | **Concha vacía** del cuarto/pasillo (suelo continuo, muros, ventanas, pizarrón/azulejos), **sin** muebles intermedios ni puertas móviles. | Permite insertar personajes y mobiliario en profundidad real (`Row Back → Char → Row Front`). |
| **`EL-*-FURNITURE` / `FG_BOOK`** | Pupitres, sillas, lavabos, marcos de puerta, escaleras, barandas sobre `#FFFFFF`. | Actúan como capas *Book* (oclusores) **delante** del personaje con parallax `1.1–1.4`. |
| **`EL-*-STATES` / `STORY-PROPS`** | Puertas en sus estados (cerrada roja/blanca, entreabierta, cara interna), relojes con agujas aparte, exámenes, horquillas, cubos, mochilas. | Permiten animar aperturas, giros de pestillo, intercambios de objetos y planos detalle con consistencia total. |
| **`FX_*` (en `opentoonzMotionCraft`)** | `FX_SUNBEAMS` (*kōsen*), `FX_DUST` (*hokori*) y tubos fluorescentes ON/OFF. | Integran iluminación atmosférica **por encima** de personajes y props. |

---

## 2. Estándar ultrawide `2.35:1` para cámara y *traveling*

- Todo escenario base (`ENV-*`) se entrega en **aspect ratio `2.35:1`** (`1692×720` para planos `1280×720`, o `2538×1080` para `1080p`): da **`+412 px` de margen horizontal** listo para *traveling*, paneo de seguimiento y reencuadres sin bordes vacíos.
- **Realidad del proveedor en ToonFlow**: si el modelo de imagen solo expone `16:9` (p. ej. `googleFlow/nano2` y `nano3` en el adaptador actual de ToonFlow, que devuelven placas `2720×1530`; `21:9` existe en `gflow 0.118.0` MCP pero aún no está expuesto en el adaptador), encuadra la acción en el **`75%` central vertical** y recorta a `2.35:1` (`2720×1157` → `1692×720`). Nunca estires ni hagas *upscale* artificial.
- Para recorridos largos de pasillo o calle (*Yoko-kan* `> 2.0×`), genera 2 placas `16:9` contiguas usando la primera como `{{ref 1}}` y únelas antes de recortar.

---

## 3. Reglas de generación y consistencia

1. **Misma referencia arquitectónica**: conecta siempre el master aprobado del set (`{{ref 1}}`) al generar su concha vacía, sus variaciones horarias y sus hojas de muebles/props.
2. **Hojas de elementos en `#FFFFFF` puro**: cero sombras en el suelo, cero etiquetas, cero flechas ni cuadrículas. Separa cada pieza con margen blanco generoso.
3. **Matting seguro para props blancos**: igual que en personajes, usa **flood-fill exterior desde los bordes** (no *chroma-key* global) para no perforar exámenes blancos, puertas grises claras, lavabos ni tizas.
4. **Regla de no-duplicación**: audita primero los nodos existentes del canvas (`ENV-*`, `ROOM-*`, `EL-*`) antes de generar. Solo produce las capas o estados que falten para cubrir los planos del guion.

---

## 4. Variantes lumínicas (Continuidad temporal)

Cuando el guion vuelve al mismo set en distintas horas (p. ej. baño `07:15` mañana azulada, `15:40` tarde naranja oblicua, `16:33` atardecer con fluorescente frío):
- Reutiliza **la misma concha geométrica** y los mismos `EL-*`/puertas.
- Cambia únicamente el `SKY-*`, el grade/`apply_look` y la capa `FX_SUNBEAMS` / fluorescente ON-OFF. Así las puertas, azulejos y proporciones nunca cambian entre escenas.
