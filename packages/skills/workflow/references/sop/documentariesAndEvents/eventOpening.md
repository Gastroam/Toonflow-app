# Apertura de evento

La pieza de apertura que se emite en vivo: aniversario, lanzamiento, foro, entrega de premios, feria; va entre "se apagan las luces" y "habla el presentador". Es una **montaje de escenario**: solo funciona una noche, en una pantalla y en un momento exacto. Un solo criterio: en el hueco entre que se apagan las luces y que el presentador abre la boca, ¿la gente levanta la vista a la pantalla?

## 1. Cuándo aplica / no aplica

- Aplica: pieza principal de 3–6 minutos, más una corta de 90–120 segundos, para la pantalla grande del evento.
- No aplica: circulación posterior → `annualEventRecap.md`; narrativa de marca externa → `promotionalVideos/companyPromo.md`; estreno online → `promotionalVideos/productPromo.md`.
- **Criterio en una frase: fuera de esa pantalla y de ese momento, ¿la pieza necesita seguir valiendo?** Si no la necesita, es apertura de evento.

## 2. Preguntas de arranque

Una a la vez. Si se equivoca la1, todo lo demás es trabajo perdido.

1. **¿Cuál es la proporción física y los píxeles de esa pantalla?** Cifras concretas, no "alta definición". — El formato lo decide la pantalla; cubre el formato por defecto del proyecto.
2. **¿Cuántos segundos hay entre que se apagan las luces y la primera frase del presentador?** — Decide la duración.
3. **¿Quién reproduce en la sala, con qué equipo, y hay ensayo?**
4. **¿Hace falta versión con marca de agua? ¿Hay una segunda pantalla o transmisión en vivo?**
5. **¿Hay que "leer en voz alta" logros en la pieza** (cifras, premios, nombres)? **¿Quién firma la fuente?**

Los parámetros de pantalla no tienen valor conservador: si no se consiguen, no se empieza; el resto, si no se responde: principal de 4 min + corta de 105 s, juego de cuatro versiones + pista sin música; se puede revertir.

## 3. Especificaciones

| Versión | Marca de agua | Duración | Uso |
|---|---|---|---|
| Larga · con marca | Sí | 3–6 min | Emisión en pantalla principal |
| Larga · sin marca | No | 3–6 min | Retransmisión, repetición, reutilización |
| Corta · con marca | Sí | 90–120 s | Suplente cuando el guion se comprime |
| Corta · sin marca | No | 90–120 s | Material posterior al evento |
| Pista sin música | — | Igual que la larga | Ajuste de sonido en sala, cambio de tema |

| Elemento | Valor de partida | Nota |
|---|---|---|
| Formato | Lo decide la pantalla: 16:9, 32:9, 6:1 habituales | Verificar con la proporción real de visualización del archivo, no midiendo la ventana del reproductor |
| Pantalla de cierre | Último fotograma congelado 2–3 s | |
| Zona segura | Maquetada aparte según la proporción real de la pantalla | No reutilizar plantilla 16:9 |

## 4. Estructura

Base de 4 minutos para la pieza principal; con 3 o 6 minutos, la pantalla de cierre queda fija en los últimos 2–3 s, la diferencia se descuenta del segmento de ascenso y el resto escala en proporción:

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Arranque | 0–5 s | 0–2% | Un golpe fuerte + una imagen; que se sepa que "empezó" |
| Fijación de tono | 5–36 s | 2–15% | Aparece el texto o símbolo del tema; fija el tono de la noche (no es la presentación de la empresa) |
| Historia uno | 36–108 s | 15–45% | Material real + cifras: qué se logró este año, contado con personas y escenarios |
| Historia dos | 108–168 s | 45–70% | Segundo grupo de hechos: escala, avances, o un día en la vida de una persona |
| Ascenso | 168–238 s | 70–99% | Planos colectivos, cortes rápidos, música al máximo |
| Pantalla de cierre | 238–240 s | 99–100% | Texto del tema + logotipo, congelado; sin "gracias por ver" |

La corta dura105 s y su contenido sale de la larga, sin volver a rodar: arranque 0–3, tono 3–10, historia (una cifra + una persona) 10–45, ascenso 45–102, cierre 102–105.

Dos reglas: los tramos de material real cuentan historias y los gráficos fijan tono, alternando — todo material real se ve plano en pantallas ultrapanorámicas y todo gráfico queda vacío; la densidad de cortes la ancha la pantalla — en pantalla ultrapanorámica la mirada viaja en horizontal y se corta más lento que en 16:9 (aproximadamente un corte cada 20 s).

## 5. Lista de activos

- Tabla de parámetros de pantalla: dimensiones físicas, píxeles, proporción de visualización, brillo, modelo del reproductor — una tabla, firmada por el cliente
- Material real de sede y personas: planta, tienda, puestos de trabajo, gente de primera línea
- Cifras del año: cada cifra con fuente y responsable firmante
- Marca de agua de marca: versión con y sin; posición maquetada aparte según la proporción de la pantalla
- Música: pista musical principal + una pista sin música
- Imágenes generadas: solo para los tramos gráficos y planos de ambiente que el material real no alcanza a cubrir

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 2, 5, 7 | No se escribe tabla de planos; se escribe línea de tiempo de sala: luces fuera T+0, entra texto T+3 s, entra cierre, fin, sube el presentador |
| S2–S3 | [Diseño de activos](../../methods/assetDesign.md) 1 | Solo marca de agua y texto de tema (vectorial, zona segura maquetada a la proporción de la pantalla); sin placas de personaje |
| S4 | [Diseño de planos](../../methods/shotDesign.md) 3; [Segmentación y armado](../../methods/segmentationAndAssembly.md) 2; [Redacción de prompts](../../methods/promptWriting.md) 2 | El formato máximo de los modelos suele llegar a 21:9: en pantallas 32:9 o 6:1 se genera primero en21:9 y se amplía a los lados, o el tramo completo es real y gráfico; nunca recortar de un16:9 centrado y estirar; posición y tamaño del logotipo como constantes; cifras y lemas no se le generan al modelo |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3, 5 | Material real y gráficos se hacen por separado y se alternan en posproducción; el juego de versiones + pista se entrega completo de una vez |
| S6 | [Sonido](../../methods/sound.md) 9 | El volumen se calibra con la megafonía de la sala, no con audífonos |

De esta categoría no se usan: historia y dramaturgia, actuación y movimiento.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Lo primero: parámetros de pantalla y guion del evento; sin parámetros no se empieza | Tabla de parámetros + especificaciones |
| S1 | Línea de tiempo de sala | Línea de tiempo |
| S2 | Inventario de material real, cifras del año, marca de agua, música; lista de reproducción | Tabla de material + lista de reproducción |
| S3 | Marca de agua y texto de tema | Activos gráficos |
| S4 | Prompts de tramos gráficos y planos de ambiente de relleno | Lista de planos de relleno |
| S5 | Encuadre según la proporción de la pantalla; material real y gráficos alternados | Larga + corta |
| S6 | Música, efectos, volumen calibrado con la megafonía | Mezcla + pista sin música |
| S7 | Los cinco elementos completos; ensayo real una vez; un archivo por cada medio | Paquete de entrega |

El ensayo no es opcional: que no reproduzca, que el sonido salga solo del portátil y que al terminar el micrófono del presentador no vuelva — esos tres accidentes pasan todos los años.

## 8. Lista de verificación

- [ ] La proporción de visualización del archivo coincide con la de la pantalla
- [ ] Textos clave y logotipo dentro de la zona segura; el cuadro ultrapanorámico tiene su maquetación aparte
- [ ] Con las luces totalmente bajas se ve bien la imagen principal en los primeros3 s
- [ ] Principal de 3–6 min, corta de 90–120 s; ambas se entienden solas
- [ ] La pantalla de cierre se congela2–3 s, sin negro prematuro
- [ ] Los cinco elementos: larga y corta × con y sin marca + pista sin música
- [ ] El cuadro panorámico no está estirado; la costura de la ampliación no se nota
- [ ] Cada cifra tiene fuente y responsable firmante
- [ ] Ensayo real pasado: pantalla llena, volumen correcto, salida limpia al terminar

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| Personas y letras deformadas | Se estiró un16:9 para llenar | Rearmar a la proporción real de la pantalla |
| El texto pega a los bordes | Se usó la zona segura de16:9 | Redefinir zona segura a la pantalla panorámica; el cierre se maqueta aparte |
| Los primeros30 s son solo animación de logotipo | El logotipo está mal ubicado | Que aparezca un "hecho" dentro de los primeros15 s; el logotipo va al cierre |
| La pieza dura más que el guion del evento | No se dedujo la duración del guion | Borrar segmentos, nunca la pantalla de cierre |
| Se entrega una sola versión | No se hizo la matriz de versiones | Entregar el juego completo de una vez + pista sin música |
| En la apertura formal el sonido suena más bajo que en el ensayo | El ensayo fue con la sala vacía | Una sala llena absorbe sonido; dejar margen de volumen para sala llena y escuchar otra vez antes de empezar |
| Después del cierre el presentador no continúa | La línea de tiempo no se le dio al presentador | Escribir en la línea de tiempo "a los X segundos de terminar habla el presentador" y entregarla al presentador y al director |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real; los parámetros de pantalla son de muestra.

- Necesidad: "Pieza de apertura del aniversario; el escenario es una pantalla muy ancha."
- Valores: proporción de pantalla 6:1 (tabla de parámetros firmada por el cliente); de luces fuera a que hable el presentador,4 minutos; hay director en vivo y ensayo con un día de antelación.

Tabla de parámetros de pantalla (producto del S0):

| Elemento | Valor |
|---|---|
| Dimensiones físicas | 18 m × 3 m |
| Píxeles | 5760 × 960 |
| Proporción de visualización | 6:1 |
| Reprotor | Modelo según el organizador; probar un día antes |

Línea de tiempo de sala (producto del S1):

| Momento | Qué pasa |
|---|---|
| T+0 | Luces totalmente bajas |
| T+0,3 s | Un golpe de tambor; se enciende la imagen: un operario empuja la puerta de la planta |
| T+5 s | Aparece el texto del tema |
| T+36 s | Historia uno: este año se puso en marcha la primera línea totalmente automática |
| T+108 s | Historia dos: un día en la vida de una inspectora de calidad |
| T+168 s | Ascenso: cortes rápidos de la foto grupal, música al máximo |
| T+238 s | Cierre: texto del tema + logotipo, congelado |
| T+240 s | Pantalla negra; se abre el micrófono del presentador |

El fondo gráfico del segmento de tono se genera: primero en21:9 y luego se amplía a los lados hasta6:1; logotipo y texto de tema se componen en posproducción.

El error más fácil: tomar material16:9 y estirarlo hasta6:1. La gente queda achatada; hay que volver a encuadrar o ampliar a6:1.
