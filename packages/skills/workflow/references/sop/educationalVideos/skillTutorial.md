# Tutorial de habilidad

Se entrega **algo que otra persona siguiendo los pasos puede reproducir**. Criterio: apagando la narración y mirando solo la imagen, ¿se puede seguir? Si no, algún paso no tiene resultado visible. El enemigo del tutorial es saltar pasos; así que cada paso se escribe como trío: **qué se hace (acción) → en qué se convierte (resultado visible) → cómo sabes que salió bien (criterio de verificación)**.

## 1. Cuándo aplica / no aplica

- Aplica: uso de software, manualidades, reparación, maquillaje, cocina, manejo de equipos, técnica de movimientos; contenido con inicio y fin claros y que permite verificar "¿se logró?".
- No aplica: explicar principios y mecanismos → `scienceExplainer.md`; curso con clases, capítulos y tareas → `courseVideo.md`; solo muestra del producto terminado → `ecommerceAds/productVideo.md`; solo registra el proceso sin enseñar a reproducir → `documentariesAndEvents/processDocumentary.md`; enseñanza de gestos deportivos → `sportsAndEvents/sportsTutorial.md`.
- **Premiso: primero definir el producto terminado** — cómo se ve cuando está hecho y con qué se juzga que se logró. Si esto no está claro, ningún paso tendrá criterio de verificación.

## 2. Preguntas de arranque

Una a la vez; a cada una, dos opciones concretas.

1. **¿Qué sabrás hacer al terminar?** "¿Cambiar un grifo solo o preparar un café de filtro estable?" — La definición del producto delimita los pasos.
2. **¿Qué tiene en la mano y qué le falta?** — Decide si se suma lista de materiales y alternativas.
3. **¿Cuál es el paso más difícil?** "¿No se afloja, no alinea o no calcula la proporción?" — La dificultad decide el reparto de tiempo.
4. **¿Se filma en primer plano de manos o cuerpo completo?** "¿Cenital de manos o lateral de cuerpo completo?" — Los dos no se mezclan.
5. **¿Hay riesgo o costo de fallo?** "¿Se puede quemar, cortocircuitar o arruinar el material?" — Si hay, aviso previo y demostración de error obligatorios.

Si dicen "tú verás", se cierra así: un producto verificable, cenital de manos, 5 pasos, con demostración de error, 90 segundos; se puede revertir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración | 60–180 s | Si hay muchos pasos, se divide en episodios; no se comprime con aceleraciones |
| Duración de paso | 9–18 s | Pasar de 18 s, dividir en dos; menos de 9 s, fusionar con el vecino |
| Número de pasos | Versión de90 s: 3–6 pasos | Duración del tramo ÷ duración de paso; pasar de6, dividir episodio |
| Cámaras | Fijas primero; una cámara por paso | El movimiento de cámara solo para seguir la acción |
| Subtítulos | Una línea de instrucción + una línea de verificación por paso | Se puede seguir en silencio |
| Velocidad | Solo se aceleran espera y repetición, marcando el factor | Las acciones clave a velocidad normal |
| Seguridad | Operaciones peligrosas (electricidad, fuego, altura, químicos, cuchillas) con aviso previo; no se omite el paso de seguridad | |

## 4. Estructura

Base de 90 segundos; el tramo de pasos admite 3–6:

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Producto primero | 0–9 s | 0–10% | Primero cómo queda terminado + una frase de "en N pasos" |
| Lista de materiales | 9–18 s | 10–20% | Herramientas, materiales y alternativas desplegados de una vez |
| Pasos 1–N | 18–72 s | 20–80% | El trío en cada paso; los pasos difíciles con dos cámaras o cámara lenta |
| Demostración de error | 72–81 s | 80–90% | El paso que más se falla, equivocado una vez a la vista, y después cómo se rescata |
| Verificación y extensión | 81–90 s | 90–100% | Cómo se juzga que se logró; "hasta aquí se puede parar" o "el siguiente paso es…" |

Ejemplo de trío: "apretar en sentido antihorario hasta el fondo → la válvula ya no gotea → pasar un papel por el contorno y no queda humedad".

Tres restricciones duras: cada paso con resultado visible y criterio de verificación; el paso más difícil con primer plano o cámara lenta; los tramos peligrosos sin acelerar.

## 5. Lista de activos

| Activo | ¿Necesario? | ¿Placa obligatoria? | Descripción |
|---|---|---|---|
| Manos / operador | Obligatorio | Sí (puede ser solo mano y antebrazo) | Las mismas manos, los mismos puños; sin cambios entre planos |
| Mesa / superficie de trabajo | Obligatoria | Sí (versión aparte para cenital) | Material, color de fondo y bordes fijos |
| Herramientas | Obligatorias | Placa de herramienta clave | Modelo, color y desgaste consistentes |
| Material | Obligatorias | Una variante por estado: antes, durante y después | El valor del tutorial está en el cambio; los estados deben distinguirse |
| Producto terminado | Obligatorio | Sí | El mismo objeto al inicio y al final |
| Demostración de error | Si hay tramo de error | Placa de variante | Misma composición que la versión correcta, para comparar |

Los tutoriales de software van con grabación de pantalla real como línea principal; sin generar interfaces. Los de objeto real priorizan el material filmado; la generación rellena esquemas y ángulos difíciles de filmar.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 2, 4, 5 | Producir tarjetas de pasos: una línea de acción + una de resultado visible + una de criterio; si un paso no llena tres líneas, aún no está claro |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1, 3 (utilería), 7 (variantes); [Luz y color](../../methods/lightingAndColor.md) 3, 6 | El material en tres estados con variantes; luz uniforme en la mesa, sin sombras duras que tapen la zona de trabajo |
| S4 | [Segmentación y armado](../../methods/segmentationAndAssembly.md) 4, 8; [Diseño de planos](../../methods/shotDesign.md) 2, 4, 7; [Actuación y movimiento](../../methods/actingAndMovement.md) 5, 10 | Un paso, un plano; dentro del plano, tres tiempos "entra → opera → se detiene en el resultado"; en el cenital, escribir a fuego de qué lado entra la mano y dónde arranca; el cenital lleva altura ("40 cm sobre la mesa, perpendicular"); por defecto, cámara fija |
| S5 | [Generación y revisión](../../methods/generationAndRevision.md) 1 | Primero el paso más difícil; cuando se vea claro, sumar los fáciles |
| S6 | [Sonido](../../methods/sound.md) 9; [Guion y voz en off](../../methods/scriptsAndNarration.md) 4, 6 | Locución un paso una frase; cada frase ≤ 20 caracteres; pausa de 0,3–0,5 s entre frases; las cifras clave (temperatura, duración, proporción) en una pantalla sola |

De esta categoría no se usan: historia y dramaturgia.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Primero definición del producto + criterio; revisar la ruta de la versión actual de la herramienta o el software | Especificaciones |
| S1 | Tarjetas de pasos → guion de locución | Tarjetas + guion |
| S2 | Inventario de manos, mesa, herramientas, material en tres estados y producto | Tabla de activos |
| S3 | Mesa y manos primero en placa; material en tres estados | Activos adoptados |
| S4 | Un paso, un plano; cámara fija definida antes de empezar | Prompts de storyboard |
| S5 | Paso difícil primero; después los fáciles; grabación de pantalla y generación ensambladas | Montaje inicial |
| S6 | Subtítulos de instrucción, pantalla de cifras clave, locución | Versión mezclada |
| S7 | Lista del punto 8 + prueba de seguimiento (que alguien que nunca lo hizo lo haga; anotar en qué paso se atasca) | Pieza final |

## 8. Lista de verificación

- [ ] En los primeros 9 s: producto terminado y "en N pasos"
- [ ] Lista de materiales completa; faltantes con alternativa
- [ ] Cada paso con resultado visible y criterio de verificación
- [ ] 3–6 pasos, 9–18 s cada uno
- [ ] El paso más difícil con primer plano o cámara lenta
- [ ] Hay demostración de error y rescate
- [ ] Cámara estable, sin movimientos sin sentido
- [ ] Operaciones peligrosas con aviso previo; el paso de seguridad no se omitió
- [ ] Viendo en silencio se puede seguir; cifras clave en subtítulos
- [ ] En la prueba de seguimiento nadie se atasca en el mismo paso

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| El espectador se atasca en el paso 3 | El autor lo dio por "evidente" y saltó | Sumar la acción intermedia; dividir un paso en dos; sumar "cómo saber que salió bien" |
| Las manos aparecen y desaparecen | La posición inicial no estaba escrita | En cada plano: por dónde entra la mano, posición inicial, dirección de salida |
| La mesa salta | No hay placa de mesa o cambia el fondo por plano | Hacer la placa de mesa; fijar la mesa en todo el episodio |
| Los pasos correctos pero distinto resultado | Faltan temperatura, fuerza, modelo | Escribir las condiciones implícitas como cifras en subtítulo |
| Hubo un accidente | Sin aviso, solo se mostró lo correcto | Aviso previo + demostración de error + rescate |
| Nadie lo termina | Detalles aplanados | Línea principal de 3–6 pasos por episodio; lo avanzado en episodio aparte |
| La herramienta cambia en cámara | Varios rodajes, herramienta equivocada | Placa de herramienta con modelo y color fijos; para reforzar, la misma pieza |
| El espectador compra el accesorio equivocado | Sin modelo ni medida | En la lista: modelo, medida y cómo verificarlo |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Enseñar a cambiar la válvula de un grifo que gotea."
- Valores: producto terminado "al cerrar, la salida no gotea en 1 minuto"; cenital de manos; 4 pasos; una demostración de error; 90 segundos.
- Frase: apagando el sonido y mirando solo la imagen, también se termina el cambio.

Tarjeta de pasos (producto del S1; tramo de pasos 18–72 s, 4 pasos de unos 13 s):

| Paso | Qué se hace | En qué se convierte | Cómo se sabe que salió bien |
|---|---|---|---|
| 1 | Cerrar la llave de paso bajo el lavabo | Al abrir el grifo, el chorro se adelgaza y se corta | Al máximo, ya no sale agua |
| 2 | Sacar la tapa decorativa de la manija, aflojar el tornillo, quitar la manija | Se ve la tuerca de latón de la válvula | La tuerca queda completa a la vista, sin taparla la manija |
| 3 | Con llave, girar en sentido antihorario para sacar la válvula vieja | Se extrae la válvula | Vieja y nueva juntas, con dientes y longitud iguales |
| 4 | Montar la nueva válvula, apretar en sentido horario, montar la manija, abrir la llave | El grifo sale con normalidad | Al cerrar, en 1 minuto la salida no tiene gotas |

De 0–9 s primero el producto: primer plano del grifo cerrado, subtítulo "1 minuto sin gotas, 4 pasos"; de 72–81 s demostración de error: apretar la tuerca sin cerrar la llave, salpica el agua, y se vuelve a apretar cerrando primero la llave.

El error más fácil: en la lista de materiales solo "compra una válvula". Hay que decir cómo verificar el modelo: contar los dientes de la vieja y medir el largo antes de comprar.
