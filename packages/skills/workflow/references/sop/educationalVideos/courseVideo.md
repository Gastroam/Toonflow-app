# Video de curso

Se entrega **una estructura que se puede terminar**: capítulo → sección → punto de conocimiento. La unidad mínima es "una lección". Criterio: al terminar esta lección, ¿se pasa su comprobación y se enlaza con la siguiente? Los cursos mueren por colapso de estructura — tres puntos de conocimiento en una lección, duración que supera la atención, sin repaso, sin puntos de control.

## 1. Cuándo aplica / no aplica

- Aplica: cursos sistemáticos con planificación de clases, MOOC, capacitación interna, cursos de pago, transmisión de conocimiento con tareas y exámenes; lección individual de 5–15 minutos.
- No aplica: una pieza que explica un principio → `scienceExplainer.md`; una pieza que enseña una operación → `skillTutorial.md`; recortar un directo ya emitido → `lectureClips.md`; publicidad de captación → `promotionalVideos/`.
- **Premiso: primero hace falta una frase de "al terminar sabrás hacer X".** Si no se puede escribir, los capítulos se ordenarán según el índice del libro de texto y el alumno se perderá.

## 2. Preguntas de arranque

Una a la vez; a cada una, dos opciones concretas.

1. **¿Al terminar qué sabrás hacer?** "¿Elaborar un balance por tu cuenta o aprobar el capítulo2 de un examen?" — Decide el orden de capítulos y la forma de evaluación.
2. **¿Cuánto dura cada lección y cuántas hay?** "¿Microclases de 6–8 minutos o curso sistemático de 12–15?" — Decide cuántos puntos de conocimiento entran en cada lección.
3. **¿Hay apuntes o presentaciones listas?** — Decide desde dónde arranca S2.
4. **¿Sale el instructor en pantalla?** "¿El instructor siempre a la vista o solo voz + diapositivas?" — Decide el volumen de activos y posproducción.
5. **¿Cómo se comprueba que se aprendió?** "¿Test en clase, tarea o grabación de práctica?" — Sin puntos de control, es solo una recopilación de videos largos.

Si dicen "tú verás", se cierra así: lección de 8 minutos, instructor + diapositivas, 2–3 puntos por lección, un punto de control cada 6 minutos; se puede revertir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración de lección | 5–15 min (ejemplo 8 min) | Pasar de 15 min obliga a dividir lección |
| Carga semanal | 1–2 horas | Si se pasa, se reparte por semanas |
| Ciclo del curso | ≤ 15 semanas | Si se pasa, se divide en dos cursos |
| Cabecera / cierre | ≤ 10 s cada una | La cabecera con nombre de curso, número de clase y docente; el cierre con la productora |
| Puntos de control | Intervalo ≤ 6 min | En la versión de 8 min, en 3:00 (pregunta) y 6:00 (test) |
| Subtítulos | Archivo de subtítulos independiente, una línea por pantalla; en horizontal ≤ 20 caracteres por línea; tasa de error ≤ 1 % | No se queman en la imagen |

## 4. Estructura

Lección de 8 minutos:

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Objetivo de la lección | 0:00–0:24 | 0–5% | En una frase, qué sabrás hacer al terminar |
| Repaso de la anterior | 0:24–0:48 | 5–10% | Un gancho de vuelta a la conclusión anterior; también se entiende si eres alumno nuevo |
| Puntos de conocimiento 1–3 | 0:48–4:48 | 10–60% | 80 segundos por punto: qué es → por qué → ejemplo; entre punto y punto, transición con "y con esto podemos…" |
| Demostración / ejercicio | 4:48–6:00 | 60–75% | Un proceso completo recorrido de punta a punta; la frontera entre "sé hacerlo" y "lo oí" |
| Punto de control | 6:00–6:24 | 75–80% | Una pregunta o un test; con tiempo para pensar |
| Resumen | 6:24–7:36 | 80–95% | Tres puntos como máximo; uno por uno contra el objetivo; sin contenido nuevo |
| Avance de la próxima | 7:36–8:00 | 95–100% | Qué resuelve la próxima lección y por qué hace falta |

La cabecera no ocupa tiempo de la tabla de estructura; se añade antes del objetivo. Si hay menos de 3 puntos, cada uno sigue con80 s y el tiempo libre va a la demostración. A nivel de capítulo: la primera lección del capítulo solo hace el "mapa" (qué resuelve el capítulo y en cuántas lecciones); la última hace repaso general + test de capítulo.

Tres restricciones duras: 2–3 puntos por lección; intervalo de puntos de control ≤ 6 min; en todo el curso la misma plantilla de diapositivas, la misma imagen del instructor y la misma nomenclatura de términos.

## 5. Lista de activos

| Activo | ¿Necesario? | ¿Placa obligatoria? | Descripción |
|---|---|---|---|
| Imagen del instructor | Si sale en pantalla | Sí (placa de personaje) | Instructor real, filmado; instructor digital: placa de personaje, sin cambiar de cara en todo el curso |
| Plantilla de diapositivas | Obligatoria | Especificación gráfica | Posición de título, número de página, colores, tipografía y lenguaje de diagramas: todo congelado |
| Gráficos / esquemas | Según el punto | Especificación gráfica | Unidades, escalas y fuente escritas en la gráfica |
| Plantilla de cabecera y cierre | Obligatoria | Plantilla gráfica + de animación | Se hace una vez y se reutiliza en todo el curso |
| Estilo de subtítulos | Obligatoria | Norma | Tamaño de letra, ancho de línea, posición |

Diapositivas, esquemas, fórmulas y diagramas de flujo se hacen con gráficos y animación; no entran al canal de generación; la generación solo se ocupa del plano del instructor (cuando es digital) y de imágenes reales y de esquema.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 2, 4, 5 | Primero el mapa del curso (índice de tres niveles: capítulo, lección, punto), después el guion de la lección; crear glosario; un solo nombre para todo el curso |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 2, 4; [Luz y color](../../methods/lightingAndColor.md) 7 | Congelar primero plantilla de diapositivas y cabecera/cierre; una sola paleta y base de luminosidad para todo el curso, sin reajustar por lección |
| S4 | [Segmentación y armado](../../methods/segmentationAndAssembly.md) 2, 8, 10; [Diseño de planos](../../methods/shotDesign.md) 2, 4; [Sonido](../../methods/sound.md) 4, 5 | El plano del instructor fijo "plano medio, a la altura de los ojos, luz suave", sin cambios en todo el curso; posición inicial escrita a fuego; un plano por unidad semántica en la locución; el bloque de timbre no cambia ni una palabra |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 4, 5 | Primero la primera lección completa como plantilla y verificación; después producción en serie |
| S6 | [Sonido](../../methods/sound.md) 9; [Guion y voz en off](../../methods/scriptsAndNarration.md) 6 | Archivo de subtítulos independiente; volumen de cabecera y cierre alineado con el cuerpo |

De esta categoría no se usan: historia y dramaturgia, y los grupos de actuación y movimiento.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Definir "al terminar sabrás hacer", número total de lecciones, duración y forma de evaluación; los cuatro faltantes no entran a S1 | Especificaciones |
| S1 | Mapa del curso → guion de la lección | Mapa + guion de la primera lección |
| S2 | Inventario de instructor, diapositivas, gráficos y plantillas | Tabla de activos |
| S3 | Congelar plantilla de diapositivas y de cabecera/cierre; placa del instructor | Activos adoptados |
| S4 | Planos del instructor y de diapositivas por separado; en una lección, máximo 2 tipos de cámara | Storyboard |
| S5 | Primera lección completa → verificación → producción en serie | Primera lección + el resto |
| S6 | Archivo de subtítulos, términos unificados, niveles de sonoridad alineados | Subtítulos + mezcla |
| S7 | Lista del punto 8 + prueba de ver dos lecciones seguidas (¿enlazan? ¿cansan?) | Curso completo |

## 8. Lista de verificación

- [ ] El curso entero tiene una frase de "al terminar sabrás hacer"
- [ ] El índice de tres niveles está completo, sin saltos de numeración
- [ ] Cada lección con 2–3 puntos, los siete segmentos completos y los destinos iguales a la tabla de estructura
- [ ] Puntos de control cada ≤ 6 minutos
- [ ] Lección de 5–15 min; lo que pase se dividió
- [ ] Cabecera y cierre ≤ 10 s cada uno; subtítulos en archivo independiente con tasa de error ≤ 1 %
- [ ] Imagen del instructor, plantilla de diapositivas, colores, tipografía y términos consistentes en todo el curso
- [ ] Gráficas y citas con fuente clara

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| El alumno se cae en la lección 3 | No hay repaso y las lecciones no enlazan | Sumar repaso en cada lección; al inicio del capítulo, lección de mapa |
| Una lección metió tres cosas | Se cortó según el índice del libro | Dividir lección; punto de control cada 6 min |
| Se entiende pero no se sabe hacer | Falta demostración o ejercicio | Sumar un proceso completo, con un punto fácil de fallar |
| Cada lección parece un curso distinto | Plantilla y colores sin congelar | Congelar plantilla y paleta; cambiar solo el contenido |
| Un término, un nombre cada rato | No hay glosario | Crear glosario; subtítulos y locución sincronizados |
| En la grabación de pantalla el texto se ve diminuto | Se grabó pantalla completa a resolución original | Antes de grabar, ampliar la interfaz al125–150 %; planos de acercamiento en las zonas clave |
| El ejercicio y el punto usan datos distintos | Material improvisado | Todo el ejercicio con el mismo archivo de práctica, descargable por el alumno |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Capacitación interna: curso de tablas dinámicas de Excel para personal nuevo de finanzas,6 lecciones en total."
- Valores: 8 min por lección, instructor a la vista + diapositivas en pantalla, 2–3 puntos por lección; evaluación con test corto en clase.
- Mapa del curso: capítulo 1 Ordenar datos (lecciones 1–2) / capítulo 2 Tablas dinámicas (lecciones 3–5) / capítulo 3 Repaso general y test (lección 6).

Lección 3 "Primera tabla dinámica":

| Tiempo | Segmento | Qué se pone |
|---|---|---|
| 0:00–0:24 | Objetivo | "Al terminar, en30 segundos harás una tabla de gastos resumida por departamento." |
| 0:24–0:48 | Repaso | "La vez pasada ordenamos la hoja en una fila por registro — hoy usamos esa misma hoja." |
| 0:48–4:48 | Puntos 1–3 | Insertar tabla dinámica / arrastrar campos a filas y valores / cambiar el modo de resumen; 80 s cada uno; a3:00 pregunta oral: "¿qué diferencia hay entre ponerlo en 'valores' y en 'filas'?" |
| 4:48–6:00 | Demostración / ejercicio | Recorrer completo un registro de gastos de200 filas; a propósito, primero se arrastra el importe a "filas" y se corrige |
| 6:00–6:24 | Punto de control | "¿Dónde va el campo para ver cuánto gasta cada persona al mes?" Pausa de10 s |
| 6:24–7:36 | Resumen | Tres puntos, contra el objetivo |
| 7:36–8:00 | Avance | "La hoja original se actualizó, ¿cómo cambia la tabla dinámica?" |

El error más fácil: colarse a explicar el formato condicional y las gráficas. Son puntos de otra lección; meterlos hace que esta se pase.
