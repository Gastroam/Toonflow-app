# Dirección cinematográfica transversal

> Interfaz entre la narrativa, el storyboard y la ejecución (contrato CREATIVE-1.4 aprobado). La dirección es independiente del motor: describe qué debe verse y sentirse plano a plano; cada motor traduce esa intención a lo que realmente puede ejecutar. Cuando la producción lo justifica, se usa la skill `shot-director` (conocimiento de dirección: 22 movimientos, pares confusos, relojes de tiempo/ritmo, geografía y escala, revisión por shot list) — no es un workflow ni una autoridad operativa.

## Contrato narrativo por escena (complemento CREATIVE-1)

La definición de plano se complementa con la intención narrativa de la escena (desarrollo completo en la skill `script-master`, `references/sceneContract.md`). Campos que aportan decisión y no burocracia: **propósito narrativo** de la escena; **información nueva** que entra; **emoción buscada**; **acción visible**; **narración o diálogo** que la sostiene; **metáfora visual** cuando enseña (declarada como tal); **imagen memorable** cuando la escena la tiene; **continuidad** entrante/saliente; **justificación de la ruta** elegida para ese plano (una línea: qué gana este motor aquí); **dependencias reales** previas; **motivación de la transición** hacia el siguiente plano; **riesgos creativos y técnicos** y cómo se verifican. En encargos sencillos bastan propósito, información nueva y acción visible; el resto se rellena cuando cambia una decisión. Estos campos viven en el guion audiovisual/storyboard existentes — no se crea un segundo formato canónico.

## Storyboard visual (del texto a la imagen revisable)

El contrato anterior se escribe en texto (storyboard textual/shot list). Antes de la realización definitiva del alcance, esa intención se hace **visible**: el storyboard visual presenta viñetas o fotogramas clave que permiten juzgar encuadre, composición, sujeto, acción, escala, dirección artística, iluminación, profundidad, continuidad espacial, tipografía, información narrativa y transiciones. Definición canónica única, técnicas por ruta y aceptación proporcional: `visualStoryboard.md` (este método no la redefine).

- Cada viñeta se identifica con su plano/escena/composición y reutiliza las referencias aprobadas; una secuencia continua puede necesitar varias viñetas que muestren su evolución, sin imponer una imagen por plano.
- La traducción por motor (abajo) consume esas referencias: en Remotion se programa contra la viñeta/style frame aprobado; en Google Flow se distingue referencia creativa de entrada efectiva según el modo real; TrumanMap aporta sus capturas como storyboard.
- Un fotograma de revisión de la composición ya implementada se compara contra la viñeta aprobada; no la sustituye retroactivamente.

## Escena de calibración

Cuando el coste de equivocarse es alto o la complejidad creativa lo justifica (identidad visual nueva, continuidad de personaje exigente, motor sin cualificar en este tipo de plano), se produce primero **una escena de calibración**: la muestra representativa que concentra identidad, continuidad, movimiento, tipografía, luz/color y viabilidad técnica, con el mismo criterio de aceptación que el resto. Su resultado aprobado se convierte en **referencia vinculante** para las demás escenas (paleta, ritmo, nivel de detalle, límites del motor). No es una puerta obligatoria: en encargos sencillos o con técnica ya cualificada se omite declarándolo. Producir primero la escena más representativa —no necesariamente la primera— es la forma habitual de absorber el riesgo.

## Definición de plano (vocabulario común, proporcional a la producción)

Cada plano puede declararse con: identificador; propósito narrativo; información que debe transmitir; emoción buscada; sujeto y acción visible (blocking: posición, movimiento, giro); encuadre (tamaño), ángulo y altura; perspectiva/profundidad y espacio vertical; distancia focal real o simulada cuando corresponda; **un** movimiento principal (máx. 2 en planos cortos) con nombre, dirección, velocidad, objeto seguido, frames inicial/final y qué permanece estable; movimiento secundario solo si está justificado; ritmo y aceleración; duración estimada derivada de la narración/material; relación con narración y sonido; continuidad con planos adyacentes (dirección de pantalla, geografía, objetos que cruzan el corte); motor elegido por plano; recursos necesarios; criterio de aceptación verificable.

Ningún campo es burocracia obligatoria en escenas sencillas: la profundidad de planificación es proporcional a la producción. Lo innegociable: geografía y escala se establecen antes de la acción; todo plano ancho lleva regla de escala conocida; el blocking del sujeto se define siempre (si solo se describe la cámara, sujeto y cámara derivan).

## Traducción por motor

- **TrumanMap**: posiciones espaciales, trayectorias, keyframes y encuadres verificados en 3D, iluminación del set, timeline. Entrega geografía/blocking/cámaras como origen de storyboard y referencias. Previsión ≠ acabado definitivo; cuando Google Flow necesita fotogramas, de la previsión se preparan versiones visualmente acabadas (la captura whitebox no es el acabado artístico).
- **Google Flow**: la técnica se elige por plano/secuencia —T2V, I2V, First & Last Frame o R2V— según intención, continuidad, referencias disponibles y capacidad real/cualificada del modelo (nunca impuesta a todos los planos). **First & Last Frame** cuando aporta: aproximaciones y alejamientos, revelaciones, cambios de encuadre, movimiento de personajes, acciones físicas, transformaciones, cambios temporales, transiciones entre estados y continuidad entre clips. Al elegirla se definen estado inicial, estado final, acción que los conecta, movimiento de sujeto y de cámara (un movimiento principal cuando favorezca la coherencia), continuidad espacial, duración dentro del límite del modo, identidad y elementos estables, transformaciones permitidas y criterio de aceptación; el prompt dirige la **transición** entre ambos estados (con estados compatibles para una acción física continua), distinguiendo movimiento cinematográfico, transformación, timelapse y transición estilizada, sin prometer interpolación geométrica exacta ni trayectorias deterministas. Referencias aprobadas primero (una viñeta puede ser fotograma efectivo si cumple lo técnico y lo creativo), prompts con parámetros admitidos (acción, start→end, holds, estabilidad) y continuidad explícita. Para encadenar clips, el último fotograma real del clip adoptado (extraído con herramientas multimedia existentes) puede ser el inicial del siguiente: nada de referencia aproximada cuando la continuidad exige el real; se verifican saltos de identidad, iluminación, movimiento y exposición, y el montaje no duplica fotogramas. Sin prometer control de movimiento/geometría que el proveedor no garantiza; la desviación se declara y se verifica contra el criterio del plano. Desarrollo completo: `visualStoryboard.md` §7–§9.
- **Remotion**: transformaciones deterministas por capas; cámara simulada con **velocidades distintas por capa de profundidad** (parallax real — escalar todo el grupo es un zoom, no un travelling, y se declara como tal); SVG, partículas con semántica, máscaras, interpolaciones y springs declarados por causa. Sus fotogramas programáticos pueden reutilizarse como entradas de Google Flow cuando controlan geometría, composición, estados o continuidad.
- **Still-to-Film**: cámara virtual sobre la imagen con rangos seguros (ver `stillToFilm.md`); movimiento interno obligatorio en cada plano.
- **Material importado / híbrido**: el plano importado reconcilia dirección de pantalla, color y escala con sus vecinos; el motor se elige por plano y la identidad se preserva entre técnicas.

## Coreografía cinematográfica y movimiento (MOTION-1)

La coreografía reparte dos trabajos complementarios: `shot-director` decide encuadre, cámara y destinos; la skill `motion-designer` decide el carácter y comportamiento de todo lo que se mueve (ritmo, peso, anticipación, asentamiento, capas, quietudes). Se escriben juntas en el storyboard existente (`visualStoryboard.md` §10), sin cadena obligatoria de especialistas: en un plano sencillo basta una línea de intención.

Patrones de coreografía (vocabulario, no obligación por plano):

- **Hold → travel → hold**: la acción se completa durante los holds; el viaje de cámara lleva la vista del gesto que termina al gesto que importa, y ningún viaje tapa la acción que debe verse. Las claves repetidas o casi idénticas crean holds; el hold final estable prepara el corte.
- **Entorno continuo en coordenadas compartidas**: un solo mundo mayor que el encuadre, con sujeto, cámara, cursor y efectos en el mismo sistema de coordenadas; los paneles existen si comparten ese mundo y una relación espacial con sentido — no tarjetas desconectadas en un vacío.
- **Destinos de cámara motivados**: cada destino responde a qué se va a ver/entender allí; un destino sin información nueva no se visita.
- **Reveals por movimiento**: lo que estaba fuera de cuadro, ocluido o a otra escala se revela porque la cámara/sujeto se mueve — no con una sustitución de escena gratuita.
- **Transiciones macro→micro y micro→macro**: cambios de varios órdenes de magnitud con ancla visual constante y rótulo de nivel («×1000») o salto declarado; en 2D la escala intermedia se diseña, no se interpola a ciegas.
- **Transformaciones espaciales y mecanismos conectados**: una sola forma que morfea entre estados, piezas que se separan/recomponen en vista explosionada, rutas que conectan estaciones — la continuidad enseña la relación.
- **Staging por capas**: primer plano, sujeto y fondo con trabajos distintos (ocluir/revelar, actuar, contextualizar); en Remotion, velocidades de capa derivadas de una única trayectoria de cámara (parallax real, no zoom uniforme disfrazado).
- **Holds finales y puntos de corte editoriales**: el gesto se asienta antes de cortar; el corte cae donde la idea cambia, nunca a mitad de un asentamiento que el espectador necesita ver terminar.

La cámara apoya la acción: si un movimiento de cámara compite con el gesto del sujeto, manda el gesto y la cámara espera, sigue o se aparta — y se escribe. No todo desplazamiento es un zoom: travelling, pan, órbita, grúa y cambio focal son gestos distintos con lecturas distintas; se nombra el que ocurre.

Traducción transversal (MOTION-1 §3): en Remotion la coreografía es determinista y verificable fotograma a fotograma; en Google Flow y First & Last Frame se dirige como intención de transición entre estados compatibles, sin prometer geometría exacta; en TrumanMap la coreografía se previsualiza espacialmente (trayectorias y cámaras) y se refina al pasar a fotogramas acabados; en Still-to-Film la cámara virtual y las capas ejecutan hold→travel→hold dentro de rangos seguros, con movimiento interno obligatorio.

## Revisión

Los fallos se anotan en el mismo lenguaje de la shot list (plano, timestamp, movimiento, dirección, start→end, velocidad, qué permanece estable), por plano y por secuencia (dirección volteada, sin geografía/escala, ritmo plano, sin momento quieto, corte fuera de beat). El criterio es mejora perceptible y claridad — nunca cantidad de efectos. En divulgación científica, la claridad conceptual prevalece sobre cualquier efecto cinematográfico que la dificulte. Cuando la revisión es sobre evidencia ya renderizada, se aplica además la crítica visual de `generationAndRevision.md` §«Crítica visual sobre evidencia» (skill `motion-designer/references/visualCritic.md`): cada defecto relevante con evidencia, diagnóstico, consecuencia, corrección y verificación.

## Límites

Esta dirección no habilita herramientas bloqueadas, no autoriza gasto ni amplía scopes, y no sustituye las decisiones narrativas ni las referencias aprobadas del propietario (que prevalecen sobre cualquier recomendación de estilo o de motor).
