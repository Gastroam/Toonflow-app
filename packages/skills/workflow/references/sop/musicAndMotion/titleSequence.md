# Cabecera de marca

Un solo criterio: **la segunda pieza la usa tal cual, sin mover un píxel.** Se entregan activos reutilizables: cabecera, evolución de logo, cierre, transición y marca de esquina. Se hace bien una vez y cada pieza posterior ahorra el trabajo.

## 1. Cuándo aplica / no aplica

- Aplica: aperturas y cierres fijos de marca, programa, cuenta o serie.
- No aplica: apertura de evento único → `documentariesAndEvents/eventOpening.md`; avance → `trailer.md`; el estilo visual de toda la pieza (se fija en el segundo paso del flujo); póster animado → `animatedPoster.md`.
- **Criterio en una frase: ¿sirve cambiando de pieza?** Si no, estás haciendo una obra, no un activo.

## 2. Preguntas de arranque

Una a la vez.

1. **¿Hay manual de marca?** Logo vectorial, tipografía, valores de color, margen de seguridad. — Si no, primero una página de "norma mínima" (tamaño mínimo del logo, margen de seguridad, tres valores de color principal).
2. **¿Dónde se usa**: cabecera, cierre, transición, marca de esquina, o todo?
3. **¿Hace falta identidad sonora? ¿Cuánto dura?**
4. **¿Qué proporciones? ¿Hay panorámica?**
5. **¿Quién puede usarlo y cómo? ¿Hace falta una guía de uso?**

Si no se puede responder, valores conservadores: cabecera de 4 s, cierre en tres rangos, proporciones horizontal/vertical/cuadrada, identidad sonora ≤ 3 s; se puede revertir.

## 3. Especificaciones

| Pieza | Duración | ¿Dónde se usa? | Cómo se hace |
|---|---|---|---|
| Cabecera | 4 s | Aperturas de programa y cuenta habituales | La base de material se puede generar; el logo se compone vectorial |
| Cabecera · imagen de marca | 8 s | Pieza de marca, acto de lanzamiento | Techo de 8 s; más, el espectador la salta |
| Cierre · corto | 1,5 s | Material de redes hasta 30 s | Más corto que el mínimo de generación; solo animación y composición vectorial |
| Cierre · estándar | 3 s | Videos de más de 30 s | Igual |
| Cierre · cine | 5 s | Pieza de marca, contenido narrativo, documental | El material se puede generar; logo vectorial |

| Elemento | Valor de partida | Nota |
|---|---|---|
| Proporciones | Juego de horizontal, vertical y cuadrada; cada una reordenada | Sin recortar bordes |
| Zona segura | ≥ 5 % en los cuatro lados; evitar la barra de información inferior | |
| Identidad sonora | ≤ 3 s, audio aparte | Sin mezclar con otros sonidos |

## 4. Estructura

Cabecera:

| Segmento | Porcentaje | 4 s | 8 s | Qué debe lograr |
|---|---|---|---|---|
| Disparo | 0–10% | 0–0,4 s | 0–0,8 s | Un movimiento o un sonido que agarre la atención; no sale primero el logo |
| Construcción | 10–60% | 0,4–2,4 s | 0,8–4,8 s | La gráfica se despliega desde el centro; salen el color de marca y la tipografía |
| Congelado | 60–85% | 2,4–3,4 s | 4,8–6,8 s | El logo completo, quieto, para que se vea |
| Cierre | 85–100% | 3,4–4 s | 6,8–8 s | Cola para fundido con el cuerpo del video; sin corte a negro seco |

Cierre: aparición 0–20 % (el logo emerge del color de marca o el key visual) → congelado 20–80 % (totalmente legible, el tiempo suficiente) → fundido 80–100 % (fundido con el cuerpo, sin borde duro); los rangos de 1,5 / 3 / 5 s con los mismos porcentajes.

Cuatro restricciones duras: la animación nace del centro; la identidad sonora en el mismo fotograma que la imagen; la transición exclusiva de la marca se usa una vez por pieza, sin repetir; los tres rangos de cierre se hacen de una vez.

## 5. Lista de activos

| Activo | ¿Necesario? | Criterio de calidad |
|---|---|---|
| Manual de marca | Obligatorio | Logo vectorial (con versión monocromo), valores de color principal y secundario, tipografía, tamaño mínimo y margen de seguridad |
| Identidad sonora | Obligatoria | ≤ 3 s, audio aparte |
| Proyecto plantilla | Obligatorio | Con texto editable y colores reemplazables; que el cliente también pueda editar |
| Lista de salidas por tamaño | Obligatoria | Nombre de archivo, duración y formato por proporción |
| Guía de uso | Obligatoria | Quién puede usarlo, cómo y qué no se puede hacer (estirar, cambiar color, añadir sombra) |

La cabecera casi no depende de generación; depende de animación. La generación solo hace bases de material (metal, papel, vidrio) y ambiente de fondo, **sin ningún texto ni marca** — el logo que dibuje el modelo saldrá mal; el logo final siempre se compone vectorial.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 6 | No storyboard; tabla fotograma a fotograma: en qué fotograma llega el logo a qué posición y cuánto se detiene |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1 | Sin placas de personaje ni escenario; proyecto plantilla y estilo de animación de los tres rangos de duración |
| S4 | [Luz y color](../../methods/lightingAndColor.md) 4, 5, 6; [Actuación y movimiento](../../methods/actingAndMovement.md) 11; [Redacción de prompts](../../methods/promptWriting.md) 2 | El clip de material solo escribe estilo, iluminación y comportamiento físico del material; el color de marca en proporciones; la descripción del material como constante, reutilizable entre piezas |
| S5 | [Generación y revisión](../../methods/generationAndRevision.md) 1 | Primero la maestra horizontal; cuando se detenga bien, derivar las demás proporciones |
| S6 | [Sonido](../../methods/sound.md) 3 | La identidad sonora alineada al fotograma; error ≤ 1 fotograma |

El texto de estilo se congela en el segundo paso del flujo; una marca, un solo congelado; reutilizable entre piezas.

De esta categoría no se usan: historia y dramaturgia, segmentación y armado, y la parte de actuación de actuación y movimiento.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Recibir el manual (si no, hacer la norma mínima); fijar rangos | Norma + especificaciones |
| S1 | Tabla fotograma a fotograma | Tabla fotograma a fotograma |
| S2 | Inventario de logo vectorial, tipografía e identidad sonora | Tabla de material |
| S3 | Proyecto plantilla y estilo de animación | Estilos |
| S4 | Prompts de material y ambiente de fondo | Prompts de material |
| S5 | Clip de material generado + animación compuesta; maestra horizontal → demás proporciones | Cada pieza por proporción |
| S6 | Identidad sonora alineada al fotograma; sonoridad alineada | Versión con sonido |
| S7 | Versión con fondo transparente y con fondo; guía de uso; registro de versiones | Paquete de entrega |

## 8. Lista de verificación

- [ ] Cabecera de 4 s (imagen de marca 8 s), sin pasar de 8 s
- [ ] Los tres rangos de cierre presentes
- [ ] Las tres proporciones maquetadas por separado; logo y texto sin cortar
- [ ] Logo sin estirar, sin cambiar color, sin sombra; margen de seguridad ≥ 5 % en los cuatro lados
- [ ] Identidad sonora en el mismo fotograma que la imagen
- [ ] La versión con fondo transparente sobre cualquier color, sin bordes sucios
- [ ] Los clips generados sin texto ni marca; el cierre corto sin pasar por generación
- [ ] Guía de uso adjunta

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| El logo sale estirado | Sin proporción bloqueada | Bloquear proporción; escalar según la zona segura |
| La animación opaca a la marca | Demasiados movimientos | Reducir a 1–2 movimientos; dejar el logo quieto el tiempo suficiente |
| Solo una proporción | Por ahorrar | Las tres proporciones de una vez |
| El sonido va detrás de la imagen | Sin alinear fotograma | Primero el sonido; después el cierre de la imagen |
| Cada pieza hay que rehacerla | Sin plantilla | Convertir en proyecto plantilla con guía de uso |
| La marca de esquina pelea con los subtítulos | La posición no evita la zona de subtítulos | Esquina superior derecha; evitar subtítulos inferiores y la interfaz de la plataforma |
| Al cambiar la música, la identidad sonora queda tapada | Identidad y música en la misma pista | Identidad en pista aparte; la música del cuerpo entra después de terminar la cabecera |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Tenemos una cuenta de cocina; queremos una cabecera para cada episodio."
- Valores: manual de marca: color principal naranja, secundario gris oscuro; cabecera de 4 s + cierre en tres rangos; identidad sonora: 2,5 s de "chisporroteo" al echar en la sartén; proporciones horizontal, vertical y cuadrada.

Tabla fotograma a fotograma (producto del S1; 4 s = 120 fotogramas a 30 fps):

| Fotograma | Segmento | Qué pasa |
|---|---|---|
| 0–12 | Disparo | La identidad sonora arranca en el fotograma 0; en el centro del cuadro se enciende una llama |
| 12–72 | Construcción | La llama se despliega desde el centro hasta un círculo naranja; el nombre del programa cayendo letra a letra |
| 72–102 | Congelado | El logo completo, quieto |
| 102–120 | Cierre | El círculo se encoge a la esquina superior derecha y se convierte en marca de esquina; fundido con el cuerpo |

La generación solo hace una base de material: primer plano de la textura de una sartén de hierro, luz cálida desde arriba a la izquierda, sin ningún texto ni marca en el cuadro; logo, nombre de programa y marca de esquina se componen vectorial.

El error más fácil: dejar que el modelo genere "la cabecera con logo". El texto y el logo saldrán mal; al modelo solo se le pide material.
