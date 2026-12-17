# Remotion técnico I — composición, props y animación

Conocimiento técnico original para el agente interno. Ejecución siempre vía Remotion Clip Node y el manager nativo (proyecto compartido por producción); nunca CLI directo fuera de NEX-1. Fuentes públicas: documentación oficial de Remotion (remotion.dev/docs) y principios generales de animación.

## 1. Anatomía de una composición

- Una **Composition** registra id estable, componente, duración en frames, fps y resolución (o función que los calcula desde props). En ToonFlow cada clip lógico es una Composition del proyecto compartido, registrada en `production.json`.
- El componente es una función pura de `frame` (y props): mismo frame ⇒ mismo píxel, siempre. Sin estado oculto, sin `Date.now`, sin aleatoriedad sin semilla.
- Composiciones anidadas con `<Sequence from durationInFrames>` para capas temporales; `layout="none"` cuando la capa no debe desplazar otras.

## 2. Tiempo y animación por frames

- Todo se deriva de `useCurrentFrame()` y `useVideoConfig().fps`. Los segundos se convierten a frames una vez, en el borde (props), nunca repartidos con números mágicos.
- **`interpolate(frame, [in, out], [a, b], easing)`**: lineal por defecto; usar easing nombrados (`Easing.inOut(Easing.cubic)`, `Easing.out`) según la física del gesto: entrar acelera y sale frena; el rebote NO es easing, es spring.
- **`spring({frame, fps, config})`**: movimiento con física (masa, rigidez, damping, overshoot). Para elementos que «llegan» con vida; para máquinas causales, easing determinista.
- Retardos honestos: un efecto que en la realidad tarda (propagación, reacción) se retrasa en frames; la compresión/extensión temporal se declara si el fenómeno la exige.

## 3. Props editables (el contrato con el canvas)

- Props serializables (JSON) con defaults razonables en el registro del clip: textos, colores, listas de datos, rutas de activos del workspace, y la ruta del TimingDocument cuando el clip se sincroniza por palabra.
- Un cambio de props = nueva identidad de render (el manager lo aplica); cambiar el código del componente también. Por eso re-renderizar un clip no toca a los demás, y cambiar un componente compartido marca revisión nueva solo en los clips que lo usan.
- Validar props en el borde: el componente no adivina; si falta un dato obligatorio, falla explícito en vez de renderizar basura.

## 4. Componentes reutilizables

- Extraer a `src/` compartido: primitivas visuales (elemento héroe, flechas, etiquetas), sistemas (paleta, tipografía, cámara simulada) y patrones (entrada de elemento, transformación de estado).
- Un componente compartido se diseña con props de variación acotadas; la especialización por clip vive en el clip, no forkando el componente.
- Al cambiar un compartido, el registro identifica clips afectados: se re-renderizan solo esos, y las salidas anteriores quedan como revisión anterior (nunca se sobrescriben).

## 5. Composición multimedia

- Capas de vídeo/imagen: `<OffthreadVideo>` / `<Img>` con rutas del workspace; el activo debe existir en el proyecto de producción antes de referenciarlo.
- El audio del timeline se declara en el ensamblado (Sequence Assembly), no se quema por clip salvo que el clip nazca con sonido propio adoptado.
- Mezclas de modos (blend) y máscaras con moderación: un efecto por frase visual; apilados ilegibles delatan falta de jerarquía.

## 6. Errores típicos

Animar con `setTimeout`/estado; aleatoriedad sin semilla (renders no reproducibles); easing espectacular en mecanismos causales; props con funciones/objetos no serializables; duraciones en segundos mezcladas con frames sin conversión única; componentes monolíticos de 800 líneas imposibles de revisar por clip.
