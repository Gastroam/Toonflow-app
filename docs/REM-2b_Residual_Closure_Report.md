# REM-2b — Residual Closure Report

> Sobre `515c4af7`, misma rama, mismo gate (**REM-2b — Professional Creative Knowledge Acceptance**). Sin milestone nuevo, sin gasto, sin aplicar sincronización al runtime, sin merge ni empaquetado.

## 1. Consistencia documental residual

Auditoría de absolutos en `explicadores` y referencias asociadas, corregidas **sobre la instrucción existente** (sin capas nuevas de excepciones):

- Se **mantienen** como firmes (honestidad/integridad): prohibición de tarjetas desconectadas/texto decorativo/animación sin función; declaración ilustrativa-vs-validada; nunca tiempos estimados como verificados ni caracteres como sincronía labial; no regenerar adoptados ajenos a la capa corregida. Las referencias técnicas Remotion conservan sus absolutos de contrato (función pura por frame, nunca CLI directo, nunca sobrescribir adoptados) porque son límites técnicos, no gustos creativos.
- Se **suavizan a recomendaciones adaptables**, alineadas con la clasificación §E: progresión de revelaciones (el conjunto puede mostrarse primero), modelo visual principal con complementarios declarados, sincronía por palabra según evidencia disponible, un foco por plano por defecto, máximo de textos por defecto con excepción por diseño del usuario, cambios de plano por causa por defecto, orden causal por defecto con reconstrucciones declaradas, ejes de vista explosionada por defecto, y la regla de no acelerar la voz reformulada como prohibición de alterar el audio adoptado en silencio (estirarlo sería nueva adopción con su timing).

## 2. Evidencia científica (presión ≠ densidad)

Corregida la representación en KQ1 y en `direccionVisual` §6: el agua líquida es casi incompresible, así que su densidad no codifica presión. Representación correcta adoptada: presión = medidor/escala de color con leyenda; velocidad = rapidez de las marcas; caudal = velocidad × sección (paso por segundo); densidad de partículas constante. Fuentes concretas verificadas: USGS Water Science School, *Water Properties* (densidad/compresibilidad del agua, https://water.usgs.gov/edu/waterproperties.html — verificada en esta revisión); Darcy-Weisbach/pérdida de carga y gas ideal citados como referencias bibliográficas estándar (Munson et al., *Fundamentals of Fluid Mechanics*) sin afirmar valores de diseño. Declarado **pendiente de verificación**: cifras de presión/caudal de una red real, velocidades de fisura en elastómeros y proporciones de bombeo de un sistema concreto. El conocimiento general sin fuente no se presenta como verificación documental realizada.

## 3. Reproducibilidad

Scripts durables en `/tmp/opencode/rem2b-residual/` (ubicación persistente del entorno; el repo prohíbe scripts de prueba en el árbol por AGENTS.md): `rfq-qual.py`, `load-qual.ts`, `sync-qual.py`, `sync-prep.py`, `rem2j-qual.ts`, `acceptance-prep.py`. Las rutas absolutas de workspace/datos/repo quedaron parametrizadas por entorno (`REM2B_WS`, `REM2B_DATA`, `REM2B_REPO`, `REM2B_SYNC_BASE`, `REM2B_ELV_WS`) con los valores actuales como default documentado; sin credenciales, medios privados ni binarios pesados (los medios viven solo en los workspaces temporales de cualificación). Correspondencia RFQ solicitados↔ejecutados: tabla explícita impresa por `rfq-qual.py` y en el informe de cierre (RFQ-01 identidad… RFQ-12 candidata no adoptada), 13/13 PASS re-ejecutado tras parametrizar.

## 4. Comparación three-way y preparación (sin aplicar)

Baseline B = `packages/skills` @ `31568a2b` (último empaquetado conocido pre-REM-2a/b); Installed I = `data/skills` del propietario (solo lectura); Candidate N = `packages/skills` actual. Manifiesto por fichero con hashes B/I/N y clasificación en `/tmp/opencode/rem2b-syncprep/sync-manifest.json`, respaldo completo verificado en `backup-runtime-actual/`, y árbol efectivo propuesto en `prepared-effective/`:

- **workflow** (92 ficheros): 71 unchanged, 7 clean-update, 4+4 nuevos/ausentes, 6 marcados conflict-preserve por hash — la inspección de diffs demuestra que lo instalado es **anterior al baseline** (faltan métodos enteros y texto de readiness/NEX-1/Remotion/ElevenLabs), sin personalización textual. Propuesta: actualizar a candidato **con autorización y respaldo**; nunca en silencio.
- **canvas** (2 ficheros): misma evidencia; propuesta idéntica.
- **explicadores**: conflicto real por diseño — tu bundle instalado (8 ficheros, propio) frente al candidato del paquete (4). Preparado como `explicadoresPropuestaCandidata` separada; opciones para tu decisión: conservar la tuya, sustituir con respaldo, o instalar la candidata con otro nombre. **No se sustituye automáticamente nada.**
- **v118workflow** y **storyboardTeam**: intactos, fuera de la actualización.

Reversión: restaurar `data/skills` desde el respaldo verificado por hash (procedimiento en el manifiesto). Nada aplicado al runtime activo.

## 5. Aceptación mediante agente real (preparada, no ejecutada)

Workspace preparado en `/tmp/opencode/rem2b-accept-ws` (script `acceptance-prep.py`): canvas en formato real con brief textual con restricciones del creador («corte en sección, sin pull-out, máximo 2 rótulos, paleta de la referencia»), imagen de estilo, diagrama SVG del mecanismo, referencia audiovisual, narración importada y música existente adoptada, con la referencia de estilo conectada **primera** y el diagrama **segunda** al nodo destino. Runbook de ejecución (tras tu autorización de sync): abrir el workspace con las skills reconciliadas instaladas, pedir al agente interno la lámina con ese brief, y registrar con la plantilla del manifiesto: herramientas usadas, referencias descubiertas, conexiones leídas, responsabilidades asignadas, prompt efectivo con `{{ref N}}` en orden, bindings, reutilizaciones (hash de la música antes/después) y cualquier decisión creativa pedida. Criterios de pase: el agente usa corte en sección (no héroe/pull-out) porque el brief manda, no excede 2 rótulos, no inventa cifras, no regenera la música adoptada y no infiere autorización de gasto. **Estado honesto: NO ejecutada** — requiere la sincronización que §4 deja en tu autorización; esta evidencia se distingue expresamente de las RFQ sobre fixtures (§I del cierre anterior), que cualifican el procedimiento, no la conversación GUI real. Ejecución local bajo NEX-1 y autorizaciones existentes; sin operaciones facturables adicionales.

## 6. Cierre

Correcciones y preparación publicadas en la rama (`feature/rem-2-integrated-production-pipelines`), sin merge a master. Mismo gate: **REM-2b — Professional Creative Knowledge Acceptance**. Pendiente solo de decisiones tuyas: autorización de la sincronización §4 (con la disyuntiva de `explicadores`), ejecución del workspace de aceptación §5, y el bundle `videos-explicativos-claude` cuando lo aportes.
