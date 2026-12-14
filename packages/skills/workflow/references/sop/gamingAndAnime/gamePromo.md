# PV de juego

Una sola cosa: **que quieras jugar.** Si el material es de juego real o CG decide la credibilidad; el punto de venta se queda con uno solo para que quede en la memoria.

## 1. Cuándo aplica / no aplica

- Aplica: avance conceptual, avance de jugabilidad, avance de lanzamiento, avance de actualización, demostración de juego real; meta: reservar, agregar a deseos, descargar, volver al juego; 15–180 s.
- No aplica: el proceso de juego y los highlights → `gameplayEdit.md`; un solo personaje → `characterShort.md`; recortar obra existente → `fanEdit.md`; venta, captación de datos y pauta en feed → `ecommerceAds/`.
- **Criterio en una frase: al terminar, ¿sabes "cómo se juega" y "qué hago ahora"?** Solo ambiente y sin acción: primero sumar el juego núcleo y la llamada a la acción. Si el juego ni tiene una escena grabable, primero sacar el concepto y marcarlo "no es juego real".

## 2. Preguntas de arranque

Una a la vez; lo conocido se salta.

1. **¿Qué tipo de avance**: conceptual, demostración de jugabilidad, lanzamiento, actualización de versión o corto de 30 s? — Decide proporción, duración y ritmo.
2. **¿Qué se hace al terminar**: reservar, agregar a deseos, descargar, actualizar o solo recordar? — Decide los últimos 5 s.
3. **¿El material es de juego real, CG o ambos?** — Decide el reparto de imágenes.
4. **¿Cuál es el único juego núcleo o punto de venta que quieres destacar?** — Una pieza, un solo punto de venta.

Si dos veces responde "lo que sea", valor conservador: lanzamiento horizontal de 60 s; se puede revertir; si no sale el punto de venta, dar dos direcciones a elegir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración | Concepto 60–120 s; jugabilidad 60–180 s; lanzamiento 60 s; actualización 45 s; corto 30 s; tipo short 20–45 s | Elegir tramo según el uso del avance |
| Versiones | Máster horizontal y máster vertical uno cada uno | La vertical se reencuadra; la información clave al tercio central |
| Plano | Principal 1–3 s; highlight 0,5–1 s | El primer fotograma ya está en movimiento; en2 s, una frase que se entiende |

## 4. Estructura

Avance de lanzamiento de 60 segundos:

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Gancho | 0–3 s | 0–5% | El fotograma más duro de la pieza + una frase de 3–7 caracteres; sin explicar, sin logo |
| Mundo e identidad | 3–9 s | 5–15% | Dónde estás, quién eres, qué vas a hacer; en una frase |
| Bucle núcleo | 9–27 s | 15–45% | Lo que el jugador hará de verdad: pelear, correr, resolver, construir, sortear; un segmento, una acción |
| Escalada | 27–45 s | 45–75% | Enemigos más grandes, mapa más profundo, costo más alto; que "hay más" se vea |
| Pico | 45–54 s | 75–90% | El plano más caro de la pieza; la música en el pulso más pesado |
| Cierre | 54–60 s | 90–100% | Tarjeta de título + fecha + una instrucción de acción |

Versión de pauta de 30 s: gancho 0–3, bucle núcleo 3–9, pico 9–24 (el plano más caro, dos veces), cierre 24–30.

Variantes: concepto y jugabilidad alargan el bucle núcleo y comprimen la escalada; sin juego real, decir explícitamente "imágenes no son juego real"; la actualización se escribe desde la perspectiva del jugador viejo — "qué se añade, cuándo, por qué volver"; el tipo short solo conserva gancho, bucle núcleo y cierre.

Tres restricciones duras: una pieza, un solo punto de venta; que juego real y CG se distingan; los últimos 5 s dan "qué hago ahora".

## 5. Lista de activos

| Tipo | Cantidad | ¿Placa obligatoria? | Descripción |
|---|---|---|---|
| Protagonista / personaje clave | 1–3 | Si hay CG de relleno | Mismo diseño que el modelo del juego real; sin crear una segunda versión |
| Escenario principal | 2–4 | Si hay CG de relleno (máster) | Un lugar por segmento |
| Arma / utilería insignia | 1–2 | Según el plano | Solo si el primer plano debe ver la estructura |
| Logo y tarjeta de título | 1 juego | No | Archivo fuente vectorial; compuesto en posproducción; no se le entrega al modelo para dibujar |
| Música, efectos y tipografía | 1 tema + 6–10 + 1–2 | No | Ritmo y puntos de golpe claros |

Con juego real como base, sin placas nuevas; la generación solo rellena segmentos de CG y planos de ambiente que el juego real no puede grabar.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 2, 3 | Sin historia; lista de puntos de venta: un solo punto principal, el resto a apoyos; tabla de tiempos de 60 s |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 3 a 7 | Al sumar CG, la placa del personaje se alinea con el modelo del juego real; la identidad de la placa va antes que el estilo |
| S4 | [Segmentación y armado](../../methods/segmentationAndAssembly.md) 2, 3, 6, 7; [Diseño de planos](../../methods/shotDesign.md) 2, 7; [Actuación y movimiento](../../methods/actingAndMovement.md) 10, 11 | El número de piezas según el límite por uso del modelo; los highlights en pieza aparte para volver a correr; en las peleas, escribir los cinco tiempos del contacto y el impacto |
| S5 | [Generación y revisión](../../methods/generationAndRevision.md) 1 | Primero montar una versión muda para confirmar el ritmo; CG y juego real por separado |
| S6 | [Sonido](../../methods/sound.md) 6, 9 | La música primero; los cortes pegados al compás; los efectos solo suman lo que la imagen no tiene |

De esta categoría no se usan: historia y dramaturgia (salvo concepto con trama).

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Fijar duración y número de piezas; aclarar juego real o CG | Tabla de especificaciones |
| S1 | Lista de puntos de venta + tabla de tiempos | Tabla de puntos de venta + tabla de tiempos |
| S2 | Inventariar solo lo que entra en cuadro: captura, personajes, escenarios, logo, tipografía | Tabla de activos |
| S3 | Si hay CG de relleno, placas de personaje y escenario | Activos adoptados |
| S4 | Prompts de los segmentos de CG de relleno | Prompts pieza por pieza |
| S5 | Montaje mudo → generación → ensamblaje | Clips adoptados |
| S6 | Música, efectos, tarjeta de título | Versión mezclada |
| S7 | Verificación por separado de versiones y duraciones | Pieza final por versión |

## 8. Lista de verificación

- [ ] Duración según el punto 3
- [ ] En los 2 primeros s ya hay movimiento y una frase que se entiende; sin apertura con logo, sin pantalla negra
- [ ] La pieza entera vende un solo punto de venta; el espectador lo repite en una frase
- [ ] Los tramos de juego real y de no-real se distinguen
- [ ] Los últimos 5 s dan una acción clara
- [ ] En vertical no se cortó la mira, la barra de vida ni los subtítulos

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Al terminar no se sabe cómo se juega | Solo se apiló ambiente | Sumar un tramo de 12–18 s de "lo que harás de verdad" |
| El CG se toma por juego real | Sin distinción | Añadir marca de "no es juego real" o adelantar los tramos reales |
| En vertical se cortó la barra de vida | Recorte centrado | Reencuadrar en vertical |
| La música fuerte pero sin empuje | Los cortes no van al compás | Primero fijar tema y marcar pulsos; después colocar planos |
| El final se queda en ambiente | Sin llamada a la acción | Cierre fijo de tres: tarjeta de título, fecha, instrucción de acción |
| En la captura, la interfaz tapa al sujeto | La captura traía depuración y demás interfaces | Grabar una versión limpia dedicada, o tapar en posproducción |
| La fecha de lanzamiento, mal | Material de versión vieja | Confirmación escrita de la fecha final con el distribuidor |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real; el juego es de muestra.

- Necesidad: "Nuestro juego independiente «El Farolero» sale a la venta; queremos un avance de 60 s."
- Valores: juego real como base, con un CG de tormenta al inicio; al terminar, "agregar a deseos"; un solo punto de venta: "de noche repara las lámparas, de día recoges lo que la marea trajo; si la luz se apaga, el barco no vuelve".

| Tiempo | Segmento | Qué se pone |
|---|---|---|
| 0–3 s | Gancho | Una ola gigante golpea el faro; la luz parpadea pero no se apaga; subtítulo "la luz no se puede apagar" |
| 3–9 s | Mundo e identidad | Eres el último farolero de una isla desierta |
| 9–27 s | Bucle núcleo | Juego real: de noche subes a la torre a reparar la luz; de día recoges piezas en la playa |
| 27–45 s | Escalada | Tormenta más fuerte, menos piezas, aparece el primer barco a lo lejos |
| 45–54 s | Pico | Juego real: la luz se enciende de nuevo, el haz barre el mar, el barco se da la vuelta y fondea |
| 54–60 s | Cierre | Tarjeta de título + fecha de lanzamiento + "agregar a deseos" |

La ola gigante de 0–3 s es de CG generado, con la marca "no es juego real" en la esquina; a partir de 9 s, todo es juego real, marcado "imágenes de juego real".

El error más fácil: que el CG del inicio quede tan bonito que lo tomen por juego real. Marcálo claro y saca los tramos reales lo antes posible.
