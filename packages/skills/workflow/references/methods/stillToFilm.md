# Still-to-Film: técnicas compatibles con nuestras capacidades

> Adaptación selectiva (conocimiento MIT de `AustinZ21/cinematic-skills@0e5b3fe…`, skill `still-to-film`, reescrito aquí en nuestros términos). **No** incluye su infraestructura: sin HyperFrames, sin PyTorch/Transformers, sin Blender, sin descargas de modelos. Lo que sigue se ejecuta con Remotion/React/SVG/Canvas/CSS y los assets del workspace.

## Cuándo usarla

Ilustraciones animadas, recreaciones documentales, narrativas basadas en imágenes aprobadas (incluido material generado por otros proveedores como placas). Si la escena necesita verse desde otro lado, entrar un elemento nuevo en cuadro o deformación real, la técnica correcta es otra ruta (R2/R3) — decidirlo antes de animar.

## Principio rector

**El movimiento interno se usa cuando la intención narrativa lo justifica — no es obligatorio en cada plano.** Cuando lo hay, es real y causado (agua, brillo, polvo, vapor, energía que viaja, elementos que cruzan el plano); cuando no lo hay, son elecciones legítimas y declaradas la **cámara exclusiva** (el desplazamiento virtual es todo el gesto del plano) y la **quietud intencional** (la imagen se sostiene quieta como decisión de dirección: sostenida para dar tiempo de lectura, duelo, espera o contraste). Lo que sigue sin admitirse es el disfraz: una fotoquieta movida con zoom presentada como si tuviera vida interna. Si el plano no ganó movimiento interno ni una quietud/cámara declarada, se declara el plano como still honesto (fade a negro, corte) en vez de disfrazarlo de cine.

## Cámara virtual sobre imagen (parámetros y rangos seguros)

La imagen se trata como un plano con profundidad: el desplazamiento se descompone en zoom de lente (`lz`), avance simulado hacia la profundidad (`pz`, lo que convierte un zoom en dolly), desplazamiento lateral/vertical (`px`, `py`) y roll. Reglas duras aprendidas del dominio:

- `px`/`py` se mueven en rangos pequeños (±0,05 del ancho/alto como orden de magnitud); un pan grande o una órbita **no salen de un still**: agotan la imagen y delatan el truco.
- `pz` (avance con parallax) solo cuando hay mapa de profundidad o capas separadas que lo sostengan; en planos finos (anillos, cristal, gráficos) `pz = 0`.
- No recortar objetos grandes si el hueco no se rellena limpio: el hueco se rellena con capas del propio asset (fondo extendido, elementos procedurales) o el movimiento se reduce.
- Motion blur por muestreo de subframes cuando el movimiento es rápido; el easing de cámara va en la función de tiempo (log-zoom constante para acercamientos largos, `u²·³` para inmersiones), nunca jitter por frame.
- En vertical 9:16 se privilegian tilt/pedestal/crane simulados y la profundidad sobre truck/pan horizontales.

## Capas, profundidad y máscaras

- Orden de trabajo: fondo → elemento principal → primer plano, cada uno con su velocidad de cámara (parallax por capas, ver `shotDirection.md`).
- La profundidad puede venir de: capas separadas como assets (mejor), mapa de profundidad aportado como activo del workspace por el usuario/proveedor, o simplemente capas 2D con velocidades distintas (declarado como simplificación). **No** se estima profundidad ni se super-resuelve con modelos descargados en esta fase.
- Máscaras para el movimiento interno: agua/energía/vapor/sway se animan **dentro de una máscara** (la región donde el fenómeno vive), con crecimiento/erosión simples o trazado manual; el efecto nunca se desborda a regiones que no le corresponden.
- Sprites con alfa (polvo, destellos, partículas) se proyectan con la misma cámara que la placa: mismo `pz`/`px`, misma inercia.

## Pipeline mínimo (animatic antes que producción)

1. **Stills por beat** aprobados (referencias del usuario primero).
2. **Animatic** sobre la rejilla de beats/narración, en modo revisión: etiquetas de plano y reloj visibles para juzgar ritmo y continuidad antes de gastar render.
3. **Look test**: un plano a calidad final antes que el resto; si el look no convence, se corrige la técnica, no se renderiza todo.
4. Producción por planos adoptables (mismo contrato que el resto de rutas).
5. **Finish**: matching por plano (solo donde hay desajuste) + look global sobrio (sombras/luces, grano leve, viñeta), fundidos de audio en el ensamblado, y QA: contact sheet de la pieza, barrido de flashes/luma spikes por frame, frame 0 útil como portada, zona segura vertical respetada.

## Errores típicos

Zoom disfrazado de travelling; movimiento sin causa (todo deriva siempre); máscaras que se notan; huecos sin rellenar en los bordes al desplazar; grano/ruido como sustituto de textura; tratar la ilustración como evidencia científica (es recreación declarada, nunca observación).
