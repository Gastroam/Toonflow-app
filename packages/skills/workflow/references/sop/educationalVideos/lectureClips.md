# Cortes de clase en directo

Se vuelve a cortar **la clase ya dada** en algo que se puede ver solo: un directo, una grabación de pantalla, una repetición. No se vuelve a explicar; solo se decide dónde cae el cuchillo. Criterio: cualquier tramo recortado y enviado por separado a alguien que no la escuchó, ¿en6 s sabe qué está viendo? Si no, el límite está mal cortado, no falta ingenio en la edición.

## 1. Cuándo aplica / no aplica

- Aplica: repetición de directos, cursos en pantalla, grabaciones de capacitación, clases magistrales y cursos abiertos en segunda edición; del mismo material salen a la vez "versión de capítulo completa" y varios cortes.
- No aplica: clases que aún no han pasado → `courseVideo.md` / `skillTutorial.md`; venta por conexión → `ecommerceAds/livestreamClips.md`; entrevistas y mesas redondas → `interviewPodcast.md`.
- La línea principal es la edición; la generación solo rellena esquemas y animaciones de demostración; si el usuario solo quiere edición pura sin generación, según `sopRouting.md` 1 se declara el límite.

## 2. Preguntas de arranque

Una a la vez; a cada una, dos opciones concretas.

1. **¿Qué se entrega esta vez?** "¿Una repetición por capítulos,6–10 cortes, o ambos?"
2. **¿Hay presentación?** — Con presentación, el cuchillo sigue los cambios de página; sin ella, solo se puede seguir los bloques de voz.
3. **¿Qué tipo de corte predomina: frases de opinión, preguntas y respuestas, o casos y demostraciones?**

Si dicen "tú verás", se cierra así: una repetición por capítulos +6 cortes, cortando en los cambios de página; se puede revertir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Secciones de repetición | 8–15 min por sección,1–2 capítulos cada una | 2–4 puntos por sección |
| Capítulos | De60 min,6–10 capítulos | Un límite cada6–10 min, cayendo en el cambio de página |
| Tipos de corte | Frase de opinión30–90 s; pregunta y respuesta2–5 min; caso5–10 min; demostración3–8 min | Cada corte se clasifica en uno de los cuatro |
| Subtítulos | En horizontal ≤20 caracteres por línea, una línea por pantalla; en vertical se redefine el tamaño | Sin errores tipográficos ni variantes gráficas |
| Disciplina de corte | No cortar a media frase; títulos como pregunta o conclusión; sin "impactante" ni "imprescindible" | |

## 4. Estructura

Dos entregas, dos estructuras; no se mezclan.

**Repetición completa** (según la agenda; los límites los decide la agenda): la apertura solo conserva ≤30 s (el docente dice "qué resuelve esta clase"; los saludos se cortan); al inicio de cada capítulo, una tarjeta (número de capítulo + conclusión en una frase,2 s); dentro del capítulo se conservan exposición y pizarra, se borran ajustes de equipo, tragos de agua y búsqueda de archivos; al final, lista de repaso + tarea o siguiente paso, pantalla final5 s.

**Cortes** (base60 s):

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Gancho | 0–3 s | 0–5% | Primero la conclusión; se habla de inmediato |
| Guía | 3–9 s | 5–15% | Reutilizar siempre la misma guía de6 s: "capítulo X, qué trata" |
| Argumento | 9–45 s | 15–75% | Un motivo + una demostración o un dato |
| Destino | 45–60 s | 75–100% | Una frase accionable, o "versión completa en la página" |

Los demás tipos estiran o recortan el tramo de argumento; gancho y destino siguen con5 % y25 %.

Restricción dura: el cuchillo sigue a los cambios de página, no a las pausas de la voz (cortar2–3 s antes del cambio);2–3 s de colchón antes y después de cada corte; al inicio de cada tramo solo una frase de contexto; títulos como pregunta o conclusión; un lote de cortes con la misma guía y los mismos parámetros.

## 5. Lista de activos

| Activo | ¿Necesario? | Placa | Descripción |
|---|---|---|---|
| Presentación y transcripción | Obligatorias | — | Los momentos de cambio de página se anotan aparte como base de cortes; los cortes se cotejan con la transcripción |
| Tarjetas de capítulo / palabra clave | Obligatorias | Especificación gráfica | Una plantilla para todo el lote; máximo 8 palabras por pantalla |
| Cabecera y transiciones | Obligatorias | Especificación gráfica | Unificados de 3–5 s; sin personalizar corte por corte |
| Esquemas / animaciones de demostración | Si hay partes difíciles | Según el caso | Solo mecanismos abstractos; si se puede demostrar en vivo, no animación; lo generado se marca "esquema" |

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 4, 6 | Producir dos tablas: tabla de capítulos (según la agenda) + tabla de candidatos a corte (elegir unos cuantos de conclusión, contraintuitivo, cifra, historia y controversia) |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1; [Luz y color](../../methods/lightingAndColor.md) 6 | Colores de los esquemas fijados una vez; sin desviarse entre planos |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 7; [Redacción de prompts](../../methods/promptWriting.md) 1 | Solo para esquemas de relleno y animaciones de demostración; en el plano de esquema, encuadre y distancia fijos ("cenital perpendicular, 40 cm de la mesa"), en tres tiempos: "aparece → se anota → se sostiene" |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | Primero capitarizar; después cortar; exportar el lote de una vez con parámetros unificados |
| S6 | [Sonido](../../methods/sound.md) 9; [Guion y voz en off](../../methods/scriptsAndNarration.md) 6 | Quitar muletillas y pausas largas; sonoridad uniforme en todo el lote |

De esta categoría no se usan: historia y dramaturgia, actuación y movimiento, y segmentación y armado.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Definir forma de entrega y número de piezas; conseguir original, presentación y transcripción | Especificaciones |
| S1 | Tabla de capítulos + tabla de candidatos a corte | Dos tablas |
| S2 | Inventario de original, presentación y transcripción | Tabla de material |
| S3 | Tarjetas de capítulo, de palabra clave y cabecera en un solo juego | Plantillas |
| S4 | Prompts de esquemas y animaciones de demostración (puede quedar vacío) | Lista de planos de relleno |
| S5 | Capitarizar → cortar | Repetición + cortes |
| S6 | Subtítulos, sonoridad | Subtítulos + mezcla |
| S7 | Repetición y cortes verificados por separado; adjuntar tabla de capítulos y lista de borrados | Pieza final + anexos |

## 8. Lista de verificación

- [ ] Cualquier tramo visto solo se entiende en 6 s
- [ ] Ningún tramo empieza a media frase; cada corte tiene 2–3 s de colchón antes y después
- [ ] Cada corte se clasifica en uno de los cuatro tipos y su duración cae en el rango
- [ ] La repetición completa permite saltar de capítulo; de 60 min salen 6–10
- [ ] Ancho de línea de subtítulos correcto; términos y nombres propios revisados

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Al abrir el corte no se sabe de qué habla | Se cortó en una pausa de la voz, a media frase | Cortar según cambio de página, 2–3 s antes del punto de cambio |
| Un lote parece de ocho eventos distintos | Cada corte con cabecera propia | Fijar una guía de 6 s y reutilizarla en todo el lote |
| Los primeros 30 s no informan | Saludos y ajustes incluidos | Empezar por la frase "qué resuelve esta clase" |
| El título de capítulo es un sintagma nominal | Copiar el título del PPT | Cambiarlo a pregunta o conclusión: "¿por qué gasto se calcula primero?" |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Una clase en directo de60 min «Cómo hacer presupuesto anual como principiantes», con PPT; quiero repetición y cortes."
- Valores: repetición por capítulos1 +6 cortes; cortar en los cambios de página.
- Frase: cualquier tramo enviado suelto, en6 s se sabe "en qué paso del presupuesto va".

Tabla de capítulos (corte según cambio de página):

| Capítulo | Título conclusivo | Código de tiempo | Página |
|---|---|---|---|
| Apertura | Esta clase te ayuda a hacer tu primer presupuesto anual | 00:02:10–00:02:40 | Página 2 |
| 1 | El presupuesto empieza por los gastos fijos | 00:02:40–00:10:30 | Página 3 |
| 2 | Reserva un 10 % mensual para "imprevistos" | 00:10:30–00:18:50 | Página 8 |
| 3 | Los grandes gastos anuales se reparten mes a mes | 00:18:50–00:27:20 | Página 12 |

Candidatos a corte:

| Corte | Tipo | Duración | Origen |
|---|---|---|---|
| "Por qué calcular primero los gastos fijos" | Frase de opinión | 50 s | Capítulo 1 desde 00:04:12; cortar 2 s antes del cambio de página |
| Alumno: "¿y si mi sueldo no es fijo?" | Pregunta y respuesta | 3 min | Capítulo 2 desde 00:15:30 |

El error más fácil: el cuchillo cae en la pausa del docente y el nuevo tramo empieza con "eh…". Cortar 2–3 s antes del cambio de página: en el primer segundo ya hay alguien hablando.
