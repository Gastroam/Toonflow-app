# Notice and attributions — motion-designer

El conocimiento de esta skill es **propio de ToonFlow**, reescrito en español a partir de conceptos públicos de diseño de movimiento. No reproduce en sustancia textos de terceros, no instala sus ecosistemas, no ejecuta sus scripts y **no copia ninguna multimedia empaquetada** (previews, ejemplos en vídeo/GIF, logos ni assets). Las fuentes consultadas en lectura, en las revisiones fijadas, son:

## iart-ai/motion-skills

- Revisión: `eaa73411fc299ef205c89ada88f0d74f018378d1`
- Licencia: MIT — Copyright (c) 2026 iart.ai (ver texto del permiso al final).
- Conceptos adaptados y reescritos: principios de animación aplicados a pantalla (timing/espaciado, slow-in/slow-out, anticipación, follow-through, arcos, peso), capas de movimiento primario/secundario/ambiental, dirección de arte del movimiento y lenguaje de movimiento como especificación breve reutilizable, vocabulario de easing y springs, infografías animadas y gráficos con datos (divulgación progresiva, contadores que se asientan en el valor exacto). Los valores numéricos upstream (duraciones, curvas concretas en ms) se tratan como **vocabulario de partida**, no como reglas de este repositorio.
- **No incorporado**: scripts de ejecución (`contact-sheet.sh`, `probe-mp4.sh`, `render.mjs`, etc.), plantillas instalables, su gestor de skills ni su multimedia de showcase.

## Liamrjohnston/remotion-motion-graphics-skill

- Revisión: `b860c7921f2220b9e2a84e815ba0ae7b10858f08`
- Licencia: MIT — Copyright (c) 2026 Promptible (ver texto del permiso al final).
- Conceptos adaptados y reescritos: cámara cinematográfica como mundo continuo compartido (hold→travel→hold, destinos motivados, holds finales estables), crítica visual independiente sobre evidencia (contact-sheets, fotogramas), patrones rechazados como diagnóstico (layout genérico desconectado, movimiento decorativo, evidencia inventada, texto redundante) e inserts de terminal/software con activos auténticos. Sus prohibiciones estéticas absolutas (neón, glow, gradientes…) **no** se adoptan como reglas universales: en ToonFlow son diagnósticos contextuales frente a la dirección aprobada de cada pieza.
- **No incorporado**: su puerta de ejecución obligatoria (`promptible-gate.mjs`), puntuaciones con umbral (8/10, 8.5) como puerta de entrega, subproceso crítico obligatorio, intake de formato/superficie impuesto, ni ejemplos de referencia aprobados.
- **Multimedia empaquetada — verificada y excluida**: el repositorio empaqueta previews y ejemplos (`previews/`, `examples/`, assets de `skills/motion-graphics/assets/references/` en MP4/GIF/JPG) y logos de productos de terceros. La licencia MIT cubre el código/texto del repositorio, pero **no** acredita por sí sola la procedencia ni los derechos de esa multimedia y marcas de terceros; por tanto no se copia, incluye ni redistribuye ningún fichero multimedia, logo o captura de ambos repositorios. Cada activo real en una producción ToonFlow sigue viniendo del workspace del propietario o de fuentes autorizadas por operación, como hasta ahora.

## Textos de permiso (MIT)

> MIT License — Copyright (c) 2026 iart.ai
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions: The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.

> MIT License — Copyright (c) 2026 Promptible
> (Mismo texto de permiso que el anterior, con titularidad Promptible.)
