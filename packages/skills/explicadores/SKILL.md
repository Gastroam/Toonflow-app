---
name: explicadores
description: "Produce vídeos explicativos completos dentro de ToonFlow: divulgación visual, piezas 'cómo funciona' y 'por qué ocurre', faceless explainers y mecanismos narrados. Aplica cadena causal rigurosa, elemento visual conductor con viaje continuo, revelación progresiva, tipografía cinética y sincronización por palabra con timing verificado; integra con workflow (S0–S7) y canvas sin segundo workflow ni motor externo. Úsala cuando se pida un explicador audiovisual, una explicación técnica animada o continuar una producción divulgativa."
---

# Explicadores · producción divulgativa nativa de ToonFlow

Versión propia del estudio (REM-2b). Es una **metodología creativa especializada**, no un segundo workflow: la columna vertebral sigue siendo `workflow` (S0–S7) con su SOP `scienceExplainer.md` para el rigor, y `canvas` para las operaciones reales. Esta skill aporta el lenguaje visual y el ritmo propios del género explicativo.

## Cuándo activarla (y cuándo no)

- Sí: «explica cómo funciona X», «por qué ocurre Y», divulgación animada, mecanismo narrado, comparativa visual.
- No: tutorial operativo/paso a paso de software (SOP de tutorial), curso completo (SOP de curso), ficción con personajes que eligen (dramaturgia general). La frontera: si hay un fenómeno que entender, es explicador; si hay una tarea que ejecutar, es tutorial.

## Contrato de producción (10 criterios, se fijan en S0/S1)

1. **Pregunta o tesis clara** en una frase: la pieza entera responde una sola pregunta.
2. **Cadena causal rigurosa**: cada afirmación se sostiene en la anterior («porque» explícito); hechos, inferencias y simplificaciones se distinguen.
3. **Modelo visual comprensible**: un modelo mental coherente —principal, con complementarios solo si se declaran— que el espectador pueda repetir con sus palabras.
4. **Progresión de revelaciones** (recomendación adaptable): por defecto el modelo se construye por capas antes de mostrar el sistema completo; el formato puede empezar por el conjunto y bajar al detalle cuando la pregunta lo pida.
5. **Relación narración–animación declarada**: por defecto cada palabra-clave dispara o acompaña el cambio visual que nombra, según el nivel de sincronía que la evidencia de timing realmente soporta (palabra, frase o bloque).
6. **Estrategia de cámara**: qué se sigue, cuándo se aleja, cuándo se entra a macro — decidida en S4, registrada en el storyboard.
7. **Ritmo editorial**: densidad de información por minuto adecuada a la audiencia; respiros donde la causalidad cambia de fase.
8. **Jerarquía visual**: un foco principal por plano por defecto, con el resto como contexto atenuado; varios focos simultáneos son válidos cuando el usuario o el diagrama los pide.
9. **Continuidad**: el sistema tiene geografía estable; los objetos mantienen identidad y posición entre clips salvo transformación declarada.
10. **Revisión triple**: científica (exactitud), narrativa (causalidad) y audiovisual (ritmo, legibilidad, sincronía) antes de adoptar.

Prohibido: sucesión de tarjetas desconectadas, texto decorativo sin función, animaciones que no explican nada, cambios de plano arbitrarios, sacrificar precisión por espectacularidad. Toda simulación se declara **ilustrativa** o **validada**: la ilustrativa simplifica y se dice; jamás se presenta una simplificación como medición.

**Requisitos firmes** (no negociables ni por estética): rigor científico, coherencia causal, honestidad de evidencia, integridad de activos adoptados, respeto a las referencias del usuario (soberanía: ver «Reglas de ejecución») y autorizaciones operativas.

**Recomendaciones adaptables** (valen cuando sirven a esta pieza; el usuario y el fenómeno pueden apartarlas): elemento héroe y su viaje, pull-out final, modelo visual único, revelación progresiva, tipografía cinética, una-sola-forma, número de focos simultáneos, cantidad de rótulos, sincronización exacta palabra→acción, duración de cada clip, ritmo editorial y estrategia de cámara. Se admiten varias preguntas subordinadas, modelos visuales complementarios y estrategias narrativas distintas en una misma producción; ninguna estética genérica se impone a todas las piezas.

## Técnicas visuales (elegir por fenómeno, nunca por obligación)

La selección se justifica en S1/S4 según fenómeno, narrativa, audiencia y formato. Ninguna es requisito universal. El carácter del movimiento (timing, peso, anticipación, asentamiento, capas) es responsabilidad de la skill `motion-designer`; esta skill conserva la causalidad y el rigor: el movimiento explica, y su calidad se juzga sobre la evidencia contra el storyboard (`workflow/references/methods/visualStoryboard.md` §10 y la crítica visual de `generationAndRevision.md`):

- **Viaje del elemento héroe**: un elemento (fotón, gota, célula, electrón, paquete) recorre el sistema por estaciones; la cámara lo sigue y al final se aleja para revelar el conjunto. Ideal para procesos con flujo.
- **Continuidad de una sola forma**: un mismo elemento morfea entre estados (molécula→célula→tejido) sin cortes; ideal para cambios de escala y transformación.
- **Corte en sección / vista explosionada**: separar capas o piezas para ver dentro; ideal para anatomía de objetos y máquinas.
- **Reconstrucción cinematográfica**: volver a montar un evento en el tiempo (antes→durante→después); ideal para fenómenos históricos o accidentales.
- **Visualización comparativa**: dos estados/lugares/magnitudes en el mismo marco con escala honesta; ideal para «cuánto» y «dónde».
- **Macro a micro**: zoom semántico por niveles (planeta→región→estructura→partícula) con ancla visual constante.
- **Partículas y flujo**: campos de partículas para difusión, presión, probabilidad; declarando qué representa cada partícula.
- **Tipografía cinética al servicio de la causalidad**: las palabras aparecen cuando se nombran y se transforman cuando el fenómeno cambia (por defecto; el texto decorativo sin función pertenece a la lista de prohibiciones firmes de arriba).
- **Animación causal de mecanismos**: diagramas que se mueven como la máquina real (engranajes, palancas, circuitos), con la física visible en el orden correcto.

Detalle operativo de cada técnica (cuándo usarla, cómo construirla con Remotion, errores típicos): `references/direccionVisual.md`.

## Flujo S0–S7 (resumen; el detalle manda en `workflow`)

- **S0**: pregunta/tesis, audiencia, formato y duración objetivo se fijan con el usuario. Sin imponer duración, aspecto, resolución, fps ni loudness universales: los dicta el destino (plataforma/proyecto).
- **S1**: cadena causal escrita primero como texto (sin imágenes); modelo visual único elegido de la tabla de técnicas con su justificación.
- **S2**: inventario: elementos del sistema, activo visual recurrente (el héroe), fuentes del rigor (qué se afirma y con qué respaldo).
- **S3**: se adoptan los componentes visuales reutilizables (héroe, estaciones, gráficos) antes de animarlos.
- **S4**: storyboard por revelación: cada clip = un paso causal (o una transformación), con su ventana de narración y su disparo por palabra. Antes de implementar definitivamente los clips del alcance, su intención visual se presenta como **storyboard visual** (style frames, diagramas/esquemas SVG, composiciones estáticas de calibración o referencias aprobadas reutilizadas; definición canónica en `workflow/references/methods/visualStoryboard.md`): en divulgación, cada viñeta debe poder leerse como el paso causal que enseña, con la evidencia/esquema honesto ya visible. Los stills de revisión posteriores se comparan contra esa intención, no la sustituyen.
- **S5**: producción por clips independientes (programáticos, generativos o híbridos según el fenómeno); reutilizar lo adoptado sin regenerar.
- **S6**: narración continua cuando corresponda (no una voz por clip visual); sincronizar por timing verificado; subtítulos desde el documento canónico. Detalle: `references/sincronizacionYVoz.md`.
- **S7**: revisión triple y entrega por versiones; el montaje y la mezcla no regeneran clips aprobados. Detalle: `references/montajeYEntrega.md`.

## Reglas de ejecución (heredadas de workflow/canvas, no negociables)

- Las cuatro decisiones se confirman por separado: especificación, aceptación de contenido, **autorización de consumo** (proveedor, modelo, prompt íntegro, referencias, unidades y topes) y adopción del medio. Un «continúa» ambiguo no autoriza gasto.
- Nada se afirma generado/sincronizado/exportado sin comprobarlo (duración medida, hash, timing verificado).
- Reutilizar resultados válidos y adoptados antes que regenerar; una corrección localiza el clip afectado y no invalida el resto.
- Donde no haya capacidad real (proveedor no configurado, evidencia de timing ausente), se declara y se detiene: no se sustituye en silencio ni se inventa sincronía.
- **Soberanía de referencias**: las referencias creativas que el usuario conectó/asignó en el canvas prevalecen sobre las técnicas y defaults de esta skill (política canónica en `workflow/references/methods/assetDesign.md`). Si una referencia del usuario fija el lenguaje visual (p. ej. corte en sección en vez de viaje del héroe), se produce con ese lenguaje; la técnica de esta skill se adapta o cede, y la discrepancia con evidencia factual se señala sin corregir en silencio.

## Navegación

- Dirección visual y técnicas: `references/direccionVisual.md`
- Narración, sincronización por palabra y subtítulos: `references/sincronizacionYVoz.md`
- Montaje, continuidad, mezcla y entrega: `references/montajeYEntrega.md`
- Rigor científico y SOP: `workflow/references/sop/educationalVideos/scienceExplainer.md`
- Técnica Remotion: `workflow/references/remotion/` (composición, SVG/datos, cámara/tipografía, render/Studio)
