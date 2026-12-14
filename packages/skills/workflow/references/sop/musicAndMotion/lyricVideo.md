# Video de letra (lyric video)

El sujeto de la imagen es **el texto en sí**: sin actores, sin escenario; el tamaño, el peso y la forma de aparecer son el encuadre y el movimiento de cámara. Criterio: pausado en cualquier fotograma, el texto se lee, la palabra coincide y no se sale de la zona.

## 1. Cuándo aplica / no aplica

- Aplica: versión oficial de letra de una canción; corte de estribillo de 15–30 s antes del lanzamiento; tarjeta de letra en vertical; derivados multi-proporción de la misma canción.
- No aplica: hay actuación y narrativa → `musicVideo.md`; hace falta sincronía de labios → `musicVideo.md`; material al ritmo → `beatSyncedMontage.md`; cabecera de marca → `titleSequence.md`.
- **Límite: que un estrofa entera llene la pantalla de una vez no es diseño.** El texto es el protagonista; el movimiento es puntuación.

## 2. Preguntas de arranque

Una a la vez.

1. **¿Toda la canción o un corte de estribillo?** — Decide la duración y el volumen de maquetación.
2. **¿Qué proporciones?** — Cada una se reordena, no se escala.
3. **¿Subtítulos bilingües?**
4. **¿Cuáles son las dos o tres palabras clave del estribillo que quieres que exploten?** — Deciden el nivel de énfasis.

Si dicen "tú verás", se cierra así: corte de estribillo de 27 s, vertical, un idioma; la completa se maqueta aparte; se puede revertir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Corte de estribillo | 15–30 s; a 100 BPM, unos 27 s | Una sola estrofa por corte |
| Canción completa | Sigue la canción; normalmente 3–5 min | |
| Altura de letra | Modo palabra: 18–28 % de la altura del cuadro (vertical), 22–32 % (horizontal); modo línea: 6–8 % / 7–9 % | Sin cambiar de rango dentro de la misma pieza |
| Ancho de línea | Vertical ≤ 24 caracteres; horizontal ≤ 20 | |
| Anticipación de entrada | Corte de texto, 1–2 fotogramas; deslizamiento o zoom, 3–5 fotogramas | Que aparezca después de la voz es la causa número uno de aspecto amateur |
| Contraste | Texto contra fondo ≥ 4,5:1; sobre material, ≥ 7:1 | Si no alcanza, fondo negro del 20–30 % o sombra |
| Zona segura | Vertical: texto entre 8–88 % horizontal y 15–75 % vertical; horizontal, margen 5 %; cuadrada, 6 % | Para que el texto al borde no quede tapado |
| Letra y maquetación | La letra sin cambiar ni una letra; puntuación, mayúsculas y estrofas repetidas conservadas | |

## 4. Estructura

Corte de estribillo base de 27 s (100 BPM, 11 compases):

| Segmento | Duración | Porcentaje | Qué debe hacer el texto |
|---|---|---|---|
| Título en su sitio | 0–2,4 s | 0–9% | Título y artista, letra pequeña, quietos |
| Estrofa verso a verso | 2,4–12 s | 9–44,4% | Un verso por línea, apareciendo verso a verso; tamaño estable |
| Estribillo palabra a palabra | 12–21,6 s | 44,4–80% | Las palabras clave a 1,6–2×; se permite cambiar color, invertir o caer con golpe |
| Último verso en su sitio | 21,6–27 s | 80–100% | La última línea completa1,5 s; cierre en el último pulso |

La completa sigue los segmentos de la canción: intro (título pequeño en su sitio) → estrofa (verso a verso) → estribillo (palabras clave agrandadas) → interludio (espacio en blanco o una sola palabra) → estribillo dos (más fuerte que la primera) → cierre (la última línea al menos1,5 s).

Tres restricciones duras: primero las palabras, después el diseño (código de tiempo palabra a palabra aprobado antes de maquetar); una o dos líneas por pantalla; solo tres niveles de énfasis — 0,5× (susurro), 1× (normal), 1,6–2× (acento del estribillo).

## 5. Lista de activos

| Activo | ¿Necesario? | Descripción |
|---|---|---|
| Letra original | Obligatoria | Sin cambiar ni una letra; puntuación, mayúsculas y estrofas repetidas conservadas |
| Tabla de código de tiempo palabra a palabra | Obligatoria | Palabra, punto de entrada, punto de salida, nivel de énfasis; verificada contra la onda |
| Tipografía | Obligatoria | La misma familia en todas las proporciones |
| Paleta | Obligatoria | Tres valores: fondo, color de letra y color de énfasis; sin cuarto |
| Material de fondo | Si se usa, unificado | Motes, partículas, planos vacíos; el mismo material sin dos correcciones de color |
| Primer fotograma de portada | Obligatoria | El primer fotograma es la portada |

**El texto no entra al modelo**: título, letra y marca de esquina van montados en posproducción. La generación solo hace textura de fondo (grano, papel, destellos, planos vacíos); una entrada por elemento; los tramos de bucle se hacen aparte.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | — | Tabla de tiempo de letra + tabla de segmentos + niveles de énfasis; primero las palabras, después el diseño |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1; [Luz y color](../../methods/lightingAndColor.md) 5, 6 | Un solo símbolo visual; dos fotogramas de referencia (estrofa y estribillo) para confirmar peso y contraste |
| S4 | [Luz y color](../../methods/lightingAndColor.md) 4; [Redacción de prompts](../../methods/promptWriting.md) 2, 4 | Prompts solo para material de fondo; el fondo solo una capa de textura, sin "sensación de imagen"; una sola capa de luz, que el brillo no se coma el texto; la descripción del fondo como constante, sin desviarse entre segmentos |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | Primero montar el corte de 27 s para validar el ritmo; después la completa; todas las entradas colgadas de la misma línea de tiempo maestra |
| S6 | [Sonido](../../methods/sound.md) 6 | Audio con master sin volver a procesar; subtítulos con el mismo código de tiempo que la imagen |

De esta categoría no se usan: historia y dramaturgia, la parte de personajes del diseño de activos, y actuación y movimiento.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Fijar duración, proporciones e idioma(s) | Especificaciones |
| S1 | Tabla de tiempo de letra + tabla de segmentos + niveles de énfasis | Tres tablas |
| S2 | Inventario de tipografía, paleta, material de fondo y portada | Tabla de material |
| S3 | Fotogramas de referencia (uno de estrofa, uno de estribillo) | Fotogramas de referencia |
| S4 | Prompts de material de fondo | Prompts de fondo |
| S5 | Validar con el corte → completa; reordenar cada proporción | Pieza final |
| S6 | Subtítulos alineados; en bilingüe, sin pasar el ancho de línea | Subtítulos |
| S7 | Verificación por proporción; portada | Paquete de entrega |

## 8. Lista de verificación

- [ ] Pausado en cualquier fotograma: el texto se lee, la palabra coincide, sin salir de la zona segura
- [ ] Corte de 15–30 s; completa de 3–5 min
- [ ] Contraste en rango; si no alcanzó, se añadió fondo de apoyo
- [ ] Cada entrada de texto no llega después del inicio de la voz
- [ ] Máximo dos líneas por pantalla; ancho de línea correcto
- [ ] La letra sin cambiar ni una letra
- [ ] Cada proporción reordenada, sin escalar

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| El texto va medio tiempo detrás del sonido | Código de tiempo sin calibrar | Verificar palabra por palabra contra la onda; entrada1–5 fotogramas antes |
| Una línea no se lee entera | Subió la frase completa | Dividir en dos líneas; cortar tras la puntuación y antes de la conjunción |
| En canción rápida, pantalla llena de palabras | Más de3 palabras por segundo en modo palabra | Cambiar a línea tipo karaoke, resaltando la palabra actual |
| El estribillo no estalla | Mismo tamaño y misma animación en toda la pieza | Palabras clave agrandadas; una inversión de color o una caída con golpe |
| Letra fina sobre motivo, ilegible | Letra demasiado fina, fondo muy cargado | Tipografía más gruesa + fondo negro |
| En vertical, el texto pega al borde | Maquetado con zona segura horizontal | Reordenar en vertical |
| Subtítulos bilingües, cuatro líneas apretadas | Dos líneas por idioma | Una línea por idioma; si se pasa, dividir pantalla |
| El fondo roba más que el texto | Fondo generado demasiado cargado | Dejar una sola capa de textura; oscurecer 20–30 % |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real; la letra es de muestra.

- Necesidad: "Sale mi canción nueva; primero un corte de letra del estribillo."
- Valores: corte de estribillo de 27 s; vertical; un idioma.

Tabla de código de tiempo palabra a palabra (producto del S1, extracto del estribillo):

| Palabra | Entrada | Salida | Énfasis |
|---|---|---|---|
| yo | 12,00 | 12,40 | 1× |
| no | 12,40 | 12,75 | 1× |
| vuelvo | 12,75 | 13,60 | 1,8×, invertido |
| a mirar | 13,60 | 14,20 | 1,8×, invertido |
| atrás | 14,20 | 14,90 | 0,5× |

Estructura concreta: 0–2,4 s título y artista en letra pequeña, quietos; 2,4–12 s estrofa, un verso por línea; 12–21,6 s estribillo palabra a palabra; "vuelvo a mirar" agrandado y cayendo con golpe; 21,6–27 s la última línea completa 1,5 s. Cada palabra aparece2 fotogramas antes del inicio de la voz.

Material de fondo: una capa de papel antiguo con destellos lentos; se genera un bucle de5 s y se oscurece un 25 %.

El error más fácil: subir el código de tiempo de la transcripción automática. La automática suele ir medio tiempo tarde; hay que verificar palabra por palabra contra la onda.
