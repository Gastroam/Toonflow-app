# Prompts de activos y generación de imágenes

Los activos base y derivados se completan en `Lienzos/activos.json`. Para nodos, conexiones, generación y estados, ver [canvasOperations.md](canvasOperations.md).

## Entradas y preparación

- Usa la lista de activos, descripción, estilo y alcance de generación de esta vez ya confirmados; coteja los nodos reales de activo y las imágenes existentes.
- Antes de ejecutar, lee las secciones de categoría, variante, plantilla de prompt y validación del [Método de diseño de activos](knowledge/assetDesign.md); después las reglas comunes y la rama elegida de [Estilos de arte y reglas visuales](knowledge/visualStyles.md); releé del lienzo de activos los "acuerdos visuales del proyecto" confirmados y materialízalos en el diseño concreto de esta vez; sin solo añadir etiqueta de estilo.
- La identidad, la edad, la ropa habitual y el mundo del personaje salen del guion confirmado y del diseño de activos; no apliques la estética fija de un estilo antiguo.
- Lee las capacidades del modelo de imagen actual, proporciones disponibles, resolución y límite de imágenes de referencia; con parámetros ya confirmados en este alcance, reutiliza la autorización.
- Los parámetros o cambios de alcance sin confirmar se muestran y confirman primero; no interpretes la confirmación del prompt como autorización de generación ilimitada.
- Los activos derivados deben leer su imagen padre confirmada y usarla como entrada real de imagen; escribir solo la ruta en texto no cuenta como referencia vinculada.

## Método de diseño

| Activo | Contenido de imagen | Requisito verificable |
|---|---|---|
| Personaje base | Primer plano facial, más tres vistas completas de cuerpo entero: frontal, lateral y espalda | Reutiliza el método de cuatro ángulos de la mayoría de estilos antiguos; "guion-ciber" completa la ficha sobre la semilla facial antigua. Identidad, peinado, complexión y ropa coherentes; el cuerpo entero sin cortar pies ni cabeza; cara clara |
| Escenario base | Normalmente una vista principal de imagen única; "guion-ciber" usa cuatro direcciones2×2 (frente/derecha/atrás/izquierda) con el mismo punto central | Sujeto espacial claro, profundidad legible; sin personajes, siluetas ni contornos humanos. En "guion-ciber" la estructura de cuatro direcciones, la altura del punto de vista y la luz del mundo coherentes; otros estilos no componen multi-vista |
| Utilería base | Según estilo, bodegón suelto o frontal-lateral-espalda con detalle; "cine realista urbano" usa por defecto foto de objeto única | Material, relación de tamaño y función reconocibles; sin manos ni cuerpo que sujeten o lleven; el bodegón fotográfico tiene superficie real y sombra proyectada |
| Personaje derivado | La imagen padre conserva la identidad; solo cambia el cambio de vestuario, transformación o forma confirmado | Viejo y nuevo reconocibles como la misma identidad; el alcance del cambio coincide con la lista |
| Escenario derivado | La imagen padre conserva la estructura espacial y la disposición; cambia el horario confirmado; "guion-ciber" mantiene las cuatro direcciones | Lugar, disposición del sujeto y mobiliario clave continuos; el cambio de horario claro; en la variante de cuatro direcciones el horario cambia en las cuatro; no solo en una casilla |
| Variantes añadidas explícitamente | Diseño de clima/cámara/estado de escenario, estado de utilería, etc. solo cuando el usuario ya lo confirmó aparte | Usa el método de conocimiento correspondiente y bloquea lo que no cambia; que la biblioteca tenga plantilla no amplía el alcance de generación por defecto |

Las vistas múltiples del personaje y las cuatro direcciones de escenario de "guion-ciber" son material de reconocimiento del activo; no equivalen a la proporción de la pieza final; elige proporción de imagen de activo según la capacidad actual. Para el manejo cuando el método de cuatro direcciones no cabe con claridad en el modelo, ver [Escenario de cuatro direcciones](knowledge/assetDesign.md#configuración-de-cuatro-direcciones-de-escenario-guion-ciber).
Los prompts escriben por separado sujeto, estructura/material, estilo necesario y prohibiciones; evita que palabras de estilo largas tapen el propio activo.
Personaje, escenario y utilería se concretan con las tarjetas y plantillas de diseño del conocimiento; conserva las diferencias de rama: piel natural/poquitos granos del cine real, huellas manuales de arcilla o bloques planos de color. Usa palabras negativas independientes solo si el modelo actual las admite y revisa conflictos entre positivo y negativo.
La iluminación y el tono se confirman de forma unificada en los activos de escenario; los storyboard posteriores los reutilizan; sin definir una base visual nueva por plano.

## Confirmación de prompt y generación

1. Escribe en el lienzo de activos las decisiones de diseño de cada ítem (reconocimiento central, paleta/fuente/material/forma de exhibición), el prompt final, el origen de la imagen de referencia y los parámetros de esta vez; vincula la versión del acuerdo visual; el contenido ya confirmado se reutiliza primero.
2. Relee y muestra prompts y alcance de generación; sin confirmación, detente aquí; con autorización explícita existente, no pidas la misma licencia otra vez.
3. Crea o actualiza el nodo de generación de imagen y sus entradas reales de referencia con la información en tiempo real de las herramientas de nodo; sin inventar campos de plugin.
4. Lanza solo los pendientes dentro del alcance confirmado; conserva imágenes adoptadas y candidatos existentes; sin rehacer todo por defecto.
5. Registra el identificador real de tarea/nodo y el estado `generando`; que la solicitud se lance no significa que la imagen esté bien.
6. Consulta el estado final con las herramientas en tiempo real y releé el resultado; en fallo, reporta solo el ítem y el motivo; tras acotar el alcance de corrección, decide el reintento.
7. Cambiar a otro lienzo no cancela la tarea; ubica el nodo original con el registro y consulta; sin relanzar la misma tarea pendiente.

## Validación y confirmación de imágenes

- Ve de verdad las imágenes exitosas; revisa los requisitos de la tabla, la coherencia de estilo, la identidad de referencia y los defectos explícitos; sin juzgar la calidad solo por el prompt.
- Valida por categoría según el archivo de conocimiento: vistas, material, fuente de luz y cambio de estado; "claro" no se malinterpreta como eliminar todos los poros reales, pliegues de ropa, texturas manuales o granos fotográficos intencionales.
- Relee para confirmar que la imagen quedó guardada y es accesible, y que el resultado corresponde al ítem de activo y a la relación padre-hijo.
- Muestra cada candidato y los problemas encontrados; deja que el usuario elija adoptar, rehacer en parte o dejar; las versiones no elegidas siguen siendo candidatos.
- Tras confirmar el usuario, registra la referencia real de la imagen adoptada, su alcance y su estado de confirmación; el lienzo del episodio solo referencia estos activos.
- Esta fase termina en la validación de activos; sin generar storyboard ni video automáticamente; después el flujo principal avanza paso a paso.

## Criterios de finalización

Cada ítem del alcance confirmado tiene una imagen real legible y un estado claro, o se listan explícitamente los ítems fallidos/omitidos.
Los activos derivados son trazables hasta el activo padre y la entrada real de la imagen padre; los activos reutilizados no se sobrescribieron sin querer.
El origen completo del método está en los mapeos de diseño y generación de activos de [sourceMap.md](sourceMap.md).
