# Dirección visual del explicador

Cómo elegir y construir el lenguaje visual de la pieza. Escrito para producción con clips Remotion del proyecto compartido (componentes reutilizables), con la misma lógica aplicable a clips generativos cuando el fenómeno lo exija.

## 1. Elegir técnica por fenómeno, no por gusto

| Fenómeno | Técnica primaria | Por qué |
|---|---|---|
| Flujo/recorrido (circulación, red, proceso continuo) | Viaje del elemento héroe | El espectador entiende el sistema siguiendo un recorrido |
| Transformación de estado/materia | Una sola forma que morfea | La identidad se conserva mientras cambia la forma |
| Anatomía/interior de algo | Corte en sección o vista explosionada | Ver dentro exige abrir |
| Evento en el tiempo | Reconstrucción cinematográfica | Antes/durante/después con geografía estable |
| Comparar magnitudes o lugares | Visualización comparativa con escala común | La honestidad es la escala compartida |
| Escala extrema (cósmico→atómico) | Macro a micro con ancla constante | El zoom semántico necesita un hilo visual |
| Difusión, azar, presión | Partículas con semántica declarada | Cada partícula debe poder decir qué representa |
| Máquinas/mecanismos | Diagrama animado causal | El orden de movimiento ES la explicación |

Regla de oro: si al quitar la narración la animación sigue explicando, la técnica es correcta; si sin voz es solo decoración, está mal elegida.

## 2. El elemento héroe

- **Identidad única y reconocible**: forma simple, color propio que no se reutiliza para otra cosa, movimiento con física legible (acelera por causas, no por capricho).
- **Recorrido por estaciones**: el sistema se presenta como geografía (estaciones = subsistemas); cada estación se introduce cuando el héroe «llega», no antes.
- **Cámara que sigue y revela**: mientras viaja, encuadre cerrado sobre el héroe; al completar el recorrido, un alejamiento continuo (no corte) revela el sistema entero ya conocido por piezas. Ese pull-out es el momento de comprensión: se prepara, no se improvisa.
- **Transformaciones declaradas**: si el héroe cambia de forma (energía→calor, señal→luz), el cambio ocurre en pantalla, con causa visible, y su nueva identidad se mantiene después.

## 3. Continuididad una-sola-forma (morphing)

Un elemento que se transforma sin cortes obliga a diseñar bien los estados intermedios: interpolación entre formas (SVG path morph o crossfade con deformación), misma posición/escala de referencia, y color que migra gradualmente. Error típico: morphs como efecto entre escenas inconexas; aquí el morph ES el contenido (la materia cambiando de estado).

## 4. Cortes en sección y vistas explosionadas

- La sección se abre por la causa narrada («si cortáramos esto por la mitad…»), no como recurso de estilo.
- En vista explosionada, las piezas se separan **a lo largo de ejes reales de montaje** y conservan alineación; líneas guía o ejes tenues si ayudan (las guías puramente decorativas solo si son seña visual adoptada del proyecto).
- Al cerrar, las piezas vuelven: el espectador debe ver el objeto entero funcionando otra vez.

## 5. Diagramas causales animados

Un diagrama explica cuando el movimiento llega **en el orden causal**: entrada → mecanismo → salida, con retardos honestos (la señal tarda en propagarse si el fenómeno tarda). Flechas que aparecen antes que su causa, o recorridos instantáneos en fenómenos lentos, enseñan física falsa. Cuando el tiempo real es invisible (microsegundos), se declara la compresión temporal en pantalla («tiempo ×10⁶») en vez de fingir tiempo real.

## 6. Partículas con semántica

Cada partícula representa algo contable o se declara ambiente. Si son moléculas, su número y densidad importan (no decorar con «polvo mágico»): al aumentar concentración, aumenta densidad en pantalla. **Excepción física**: en un líquido casi incompresible (agua en tuberías) la densidad apenas cambia con la presión — la presión se representa con medidor/escala con leyenda, nunca con densidad de partículas; la velocidad se lee en la rapidez de las marcas y el caudal (velocidad × sección) en cuántas pasan por segundo. Semillas aleatorias fijas por clip para que el render sea reproducible y la revisión por frames compare lo mismo.

## 7. Tipografía cinética con función

- La palabra aparece **cuando la narración la nombra** (disparo por palabra desde el timing), en el lugar del fenómeno, no como rótulo inferior.
- Se transforma cuando el concepto cambia («energía» → «calor» al disiparse), enseñando la equivalencia.
- Texto decorativo prohibido: si una frase en pantalla no añade información que la voz no da (una cifra, un nombre, una etiqueta sobre el diagrama), se quita.
- Jerarquía: por defecto como máximo dos textos simultáneos fuera de diagramas etiquetados; etiquetas sobre el elemento en vez de listas flotantes, salvo que el diseño del usuario pida otra disposición.

## 8. Ritmo editorial del género

- Unidad de ritmo = paso causal, no segundo fijo: un clip por paso (o por transformación), con respiro cuando la consecuencia debe aterrizar.
- Los cambios de plano ocurren por causa (llega el héroe, cambia el estado, se revela el conjunto) por defecto; un cambio por variedad o ritmo es válido como decisión declarada del proyecto, no como deriva.
- El principio comprime la pregunta y el final devuelve la respuesta en el modelo visual completo, ya entendido.

## 9. Errores que delatan un mal explicador

Sucesión de tarjetas bonitas sin geografía común; zoom aleatorio sin ancla; partículas decorativas sin semántica; texto que repite la voz; flechas sin causa; «magia» donde debería haber mecanismo; escala rota en comparativas. Cada uno se corrige volviendo a la cadena causal de S1, no añadiendo efectos.
