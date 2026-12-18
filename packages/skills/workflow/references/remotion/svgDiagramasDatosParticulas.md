# Remotion técnico II — SVG, diagramas, datos y partículas

Segunda referencia técnica original (ver `composicionPropsAnimacion.md` para composición/props/animación). Ejecución vía manager nativo; los activos viven en el workspace del proyecto.

## 1. SVG como material de construcción

- Formas, paths e iconos como SVG inline derivados de props: escalables sin pérdida a cualquier resolución de entrega y perfectos para diagramas que deben moverse por partes.
- Morphing entre estados: interpolar atributos simples (posición, escala, opacidad, longitud de path con `strokeDashoffset`) o paths compatibles punto a punto. El morph enseña transformación; úsalo solo cuando hay transformación real.
- Dibujo progresivo: `strokeDasharray/dashoffset` animados para trazar caminos (trayectorias, rutas, curvas) en el orden causal.

## 2. Diagramas técnicos y mecanismos

- Un diagrama animado es una máquina de estados visual: cada pieza se mueve cuando su causa llega (ver `explicadores/references/direccionVisual.md` §5).
- Etiquetas ancladas a la pieza (viven en su grupo transformado), no textos absolutos que desincronizan al mover la cámara.
- Capas: fondo neutro, estructura, elementos móviles, etiquetas — en ese orden de lectura; el color de acento se reserva a lo que se mueve o importa ahora.

## 3. Visualización de datos honesta

- Escalas con origen correcto según la magnitud (barras desde cero; líneas solo con contexto), ejes etiquetados con unidades, y la cifra destacada solo cuando la narración la nombra.
- Datos como props: el componente recibe la serie y dibuja; cambiar datos no toca código. Animación de barras = crecimiento desde el eje con easing de salida; conteo numérico sincronizado con la altura (el número final coincide con la barra final).
- Comparativas: misma escala para ambas series, leyenda mínima, y el momento de comparación en el mismo plano.
- NUNCA distorsionar para dramatizar: si la diferencia real es pequeña, la visualización dice «pequeña», no la infla.

## 4. Partículas con semántica

- Campo de partículas determinista: posición inicial desde semilla fija (función pura del índice), velocidad/región por props. Misma semilla ⇒ mismo render ⇒ revisión comparable.
- Cada partícula representa algo: molécula, fotón, paquete, persona en multitud. Su posición es una función pura de (índice, frame, semilla): trayectorias con velocidad y deceleración declaradas por partícula; nada de fuerzas simuladas con estado entre frames (no reproducible). La densidad en pantalla debe corresponder a la magnitud narrada — salvo en líquidos casi incompresibles, donde la presión no se codifica como densidad (ver `explicadores/references/direccionVisual.md` §6).
- Rendimiento: cientos de partículas con transforms simples rinden bien; miles exigen agrupar (puntos/sprites) o reducir. Si el render se atasca, se simplifica la representación, no se sube la máquina.

## 5. Máscaras y confinamiento de efectos

- Un efecto que debe ocurrir *solo* en una superficie o región (un flash en la capa de una estrella, un frente que recorre una banda) se confina con `clipPath`/`mask` SVG de esa región: el efecto se dibuja grande y la máscara recorta, nunca al revés. Sin máscara, los efectos «flotan» y la escena miente.
- Las máscaras con bordes duros delatan el truco: degradar el alfa en el borde (gradiente en la propia máscara) cuando el fenómeno es difuso (calor, glow, atmósfera).

## 6. Diagramas de flujo y procesos

Para procesos (no mecanismos físicos): nodos como tarjetas con estado (pendiente/activo/hecho) que se iluminan al paso de la narración, conectores que se trazan cuando la relación se nombra. El estado «hecho» persiste atenuado: el espectador ve el camino recorrido completo al final.

## 7. Infografías animadas y divulgación progresiva (MOTION-1)

- **El frame estático primero**: se diseña y se aprueba el estado final completo (jerarquía, etiquetas, cifras exactas) antes de animar nada; la animación es el camino desde el titular hasta ese frame, no una búsqueda de composiciones al vuelo.
- **La jerarquía manda el orden de revelado**: titular → estructura → elementos en orden causal → etiquetas y datos que los nombran. Cada nivel entra cuando la narración lo nombra, no en una cascada automática de adorno.
- **Stagger con dirección**: los grupos se revelan en cascada siguiendo la ruta del ojo (columna arriba-abajo, radial desde el foco, orden causal); si la cascada es demasiado larga para la unidad de ritmo, se acorta el offset o se escalona por distancia al origen.
- **Contadores que se asientan**: el número animado termina exactamente en el valor del dato (numérica tabular, sin decimales fantasma en el asentamiento) y sincronizado con la altura/posición que representa; una cifra que aterriza en otro valor es un dato falso.
- **Divulgación progresiva**: la información aparece por capas de comprensión (pregunta → modelo → detalle → consecuencia), cada capa con su respiro; el estado «hecho» persiste atenuado para que el camino recorrido siga visible al final.
- **Verificación a tamaño de destino**: ejes, unidades y etiquetas se comprueban en el tamaño real de consumo (p. ej. móvil vertical), no solo en el monitor de edición; lo ilegible a destino no está revelado, está escondido.
