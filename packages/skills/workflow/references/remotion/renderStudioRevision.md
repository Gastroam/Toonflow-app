# Remotion técnico IV — render independiente, Studio y revisión no destructiva

Cómo se opera dentro de ToonFlow: todo pasa por el Remotion manager nativo y los jobs de NEX-1 (Trusted Host o Native Workspace según política autorizada). Nada de CLI directo por el agente. **Canvas-First**: el render se dispara/asocia desde el Remotion Clip Node de la composición (o se reconcilia con él en la misma ronda vía `adoptRender` cuando el lote corrió por el manager); un still/vídeo suelto en `renders/` sin nodo no está entregado en el lienzo.

## 1. Render por clip independiente

- Cada clip se renderiza solo (`remotionRenderClip`): la identidad de la salida = revisión de código + props + activos + parámetros; cambiar uno no invalida los demás.
- Las salidas adoptadas no se sobrescriben: un re-render con cambios produce fichero nuevo (identidad nueva); el anterior queda disponible.
- El render queda registrado en `production.json` (clip, revisión, identidad, salida, estado) y reflejado en la salida del Remotion Clip Node (la carga del nodo restaura el último render correcto del registro). Un render interrumpido se marca y no se relanza solo: primero se comprueba si el artefacto existe y es válido. Un artefacto válido creado fuera del registro se asocia al nodo con `adoptRender`, sin regenerar ni copiar.
- Rendimiento: `useCurrentFrame()` se consume en el componente más pequeño que necesita el frame; si lo consume un padre común, todo su subárbol se re-renderiza por frame. Las capas estáticas (fondos, estrellas fijas) no deben depender del frame. Si un clip tarda demasiado, se simplifica su representación (menos capas/partículas, stills en vez de vídeo donde baste) antes que escalar recursos.
- Revisión temporal antes que render completo: se renderizan stills en los frames clave (inicio, momento de cambio, cierre) y se revisan en secuencia; un still aislado no valida movimiento ni continuidad (lección AT2026lck).
- **Esos stills son fotogramas de revisión de una composición ya implementada**: se comparan contra el storyboard visual aprobado (`methods/visualStoryboard.md`) y no sustituyen la previsualización previa. Una composición estática de calibración declarada antes de la implementación sí puede ejercer de previsualización; una vez implementada la composición definitiva, sus stills pasan a ser revisión.

## 2. Paso previo interno (sin gasto)

El manager prepara el bundle del proyecto compartido una vez y reutiliza la selección de composición por clip. Para el agente esto significa: no hay «servidor de previsualización» que levantar a mano ni builds sueltos por clip; el coste de bundle se paga una vez por proyecto.

## 3. Studio como job gestionado

- Studio se abre como trabajo NEX-1 en localhost gestionado por la casa (arranque/parada/estado por las herramientas nativas), nunca como proceso lanzado por el agente fuera de política.
- En Studio se revisa y se ajustan props; la adopción de un cambio de props ocurre al re-renderizar y adoptar la salida, no por haberlo visto en preview.

## 4. Revisión no destructiva

- Cambiar un componente compartido: el registro identifica los clips que lo usan; se re-renderizan solo esos y sus salidas anteriores permanecen.
- Ajustes de timing/props: nueva identidad de render; la comparación antes/después se hace entre ficheros adoptados.
- Cancelar un render confirma el vaciado del grupo de procesos antes de declarar cancelación efectiva (contrato NEX-1).
- Borrar un proyecto exige confirmación explícita y escaneo de referencias externas (canvases, cue sheets, sidecars): si hay referencias, se listan y se detiene.

## 5. Qué NO hacer

No `npx remotion render/studio` por libre; no instalar dependencias globales (van por proyecto, con lockfile); no copiar el proyecto a carpetas paralelas «para probar»; no mezclar salidas de dos revisiones en un mismo ensamblado sin declararlo.
