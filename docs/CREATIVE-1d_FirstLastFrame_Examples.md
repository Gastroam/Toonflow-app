# CREATIVE-1d — Tres ejemplos documentales de planificación First & Last Frame

Ejemplos de planificación (sin ejecutar ninguna generación facturable). Las capacidades citadas son las de las fichas `formatRules/omni.md` y `formatRules/veo.md` en el momento de escribir esto; en ejecución real se reconsultan el catálogo efectivo y el modo del nodo. Definición: `workflow/references/methods/visualStoryboard.md` §7–§9.

## Ejemplo 1 — Acción cinematográfica con fotograma inicial y final

**Plano**: una viajera con maleta roja cruza un andén vacío bajo la lluvia y llega a la puerta iluminada de una cafetería. Dirección: travelling lateral que la sigue; un solo movimiento principal.

| Campo | Definición |
|---|---|
| Técnica | First & Last Frame (los dos estados definen el plano: lejos de la puerta → junto a la puerta) |
| Estado inicial | Plano general fijo de referencia: andén mojado, la viajera pequeña a la izquierda con la maleta roja, puerta de la cafetería encendida al fondo a la derecha, lluvia diagonal |
| Estado final | Plano medio: la viajera llega a la puerta y levanta la mano hacia el picaporte; maleta roja en el mismo lado; la lluvia y el reflejo de neón continúan |
| Acción que conecta | Camina de izquierda a derecha por el andén, esquiva un charco con medio paso líquido, se detiene ante la puerta y levanta la mano |
| Movimiento de sujeto | Desplazamiento continuo a pie, ritmo constante; el medio paso del charco es el único acento |
| Movimiento de cámara | Travelling lateral lento que la sigue y se detiene cuando ella se detiene; sin zoom |
| Continuidad espacial | Misma línea de andén, misma puerta al fondo-derecha, misma dirección de lluvia y de luz; el eje no se cruza |
| Duración | 6 s (dentro del alcance cualificado de Omni `startEndRequired` a 6 s/720p/16:9 según su ficha; si el modelo elegido difiere, su límite real manda) |
| Identidad / estable | Misma viajera (ropa oscura, gorro), maleta roja siempre en su mano derecha, paleta azul/neón, lluvia constante |
| Transformaciones permitidas | Solo el avance y el gesto final; nada cambia de ropa, fondo ni hora |
| Criterio de aceptación | Se reconocen ambos estados; la acción se completa sin saltos ni teletransporte; la maleta no cambia de mano; la cámara se detiene con ella |

**Prompt (dirige la transición, no describe dos fotos)**: «La viajera camina a ritmo constante de izquierda a derecha por el andén mojado, maleta roja en la mano derecha, esquiva un charco con medio paso líquido mientras la cámara la sigue en travelling lateral lento; al llegar a la puerta encendida de la cafetería se detiene, la cámara se detiene con ella y levanta la mano hacia el picaporte. Lluvia diagonal constante y reflejos de neón en el suelo durante todo el trayecto; ni su ropa ni la luz cambian.»

Nota: los estados son compatibles para una acción física continua (misma trayectoria, apoyos coherentes); no se promete trayectoria determinista fotograma a fotograma.

## Ejemplo 2 — Secuencia de varios clips con continuidad por fotograma compartido

**Secuencia**: tres clips generativos encadenados (R2) de una misma acción continua: una cocinera saca una bandeja del horno, cruza la cocina y la deja sobre la mesa.

| Clip | Técnica | Fotograma inicial efectivo | Fotograma final efectivo | Papel del fotograma compartido |
|---|---|---|---|---|
| A | I2V | Viñeta aprobada: cocinera ante el horno cerrado, mano en el tirador | Diseñado: bandeja a medio salir, vapor, giro iniciado hacia su derecha | — |
| B | First & Last Frame | **Último fotograma real extraído del clip A adoptado** (herramientas multimedia existentes), no una imagen «parecida» reimaginada | Diseñado: bandeja sobre la mesa a medio apoyar, manos aún en los bordes | El final real de A es el inicio de B: misma identidad, luz del horno y posición de la bandeja |
| C | First & Last Frame | **Último fotograma real extraído del clip B adoptado** | Diseñado: manos retiradas, bandeja estable sobre la mesa, cocinera se gira hacia cámara | El final real de B es el inicio de C |

Verificación en cada unión (antes de montar): identidad de la cocinera sin saltos, misma luz cálida del horno y exposición, continuidad del movimiento (la bandeja no cambia de altura entre A→B ni B→C) y del vapor. En el montaje, el fotograma compartido no se duplica: B empieza donde A terminó y la secuencia no repite ese instante como tiempo extra (los handles de corte se declaran en el Sequence Assembly).

## Ejemplo 3 — Previsualización TrumanMap convertida en referencias para Google Flow

**Escena**: mercado callejero al atardecer; un repartidor cruza entre puestos buscando una dirección.

1. **TrumanMap (R3)**: whitebox del mercado con puestos, calles y rutas; bloqueo del personaje y de la cámara; dos capturas de cámara fijan la geografía (encuadre inicial amplio, encuadre final medio junto al puesto de flores). Esto es previsión espacial — no es el acabado artístico.
2. **Fotogramas acabados para Flow**: a partir de esas dos capturas se preparan inicial/final **visualmente acabados** (materiales de los puestos, luz cálida de atardecer, paleta, detalle del personaje) reutilizando el encuadre y el blocking exactos de TrumanMap. Si generarlos cuesta, se declaran como tales y requieren su propia autorización de consumo; aprobar la previsión TrumanMap no los autoriza.
3. **Generación (R2)**: First & Last Frame con ambos fotogramas acabados, conectados como entradas reales del Video Generation Node (`startEndRequired` configurado; orden verificado: primero = inicial, segundo = final). El prompt dirige la transición: «el repartidor avanza entre los puestos girando la cabeza hacia los rótulos, la cámara lo sigue en travelling corto y se detiene cuando frena ante el puesto de flores». Referencia de identidad del repartidor solo si el modo elegido admite R2V **en lugar de** fotogramas — nunca mezclados en el mismo modo si el modelo no lo admite.
4. **Comparación**: el clip resultante se compara contra las capturas TrumanMap (geografía/cámara) y contra los fotogramas acabados (estados); una desviación de geografía se corrige en la capa de previsión, no re-generando a ciegas.
