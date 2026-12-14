# Podcast de entrevista

Se entrega **la cadena de juicios recortada de una conversación**: por qué piensa así, qué lo sacó a relucir, y bajo qué condiciones él mismo lo retractaría. Criterio: quien no escuchó el original, viendo solo este corte, ¿sabe decir un juicio del invitado y su premisa? Si solo recuerdas una frase dura, el corte falló. El eje es la relación de dos personas; la información está en las preguntas de seguimiento, no en la voz en off.

## 1. Cuándo aplica / no aplica

- Aplica: conversaciones largas de dos o más personas, entrevistas a invitados, mesas redondas; cortes de opinión recortados de un directo o una grabación.
- No aplica: exposición individual → `scienceExplainer.md` / `courseVideo.md` / `lectureClips.md`; pieza de persona con el entrevistado como material → `documentariesAndEvents/personalDocumentary.md`; venta por conexión en vivo → `ecommerceAds/`; diálogo de ficción → `shortDrama/`.
- **Premiso**: la línea principal es la edición; la generación solo rellena planos vacíos y gráficos — si el usuario solo quiere edición pura sin generación, según `sopRouting.md` 1 se declara el límite.

## 2. Preguntas de arranque

Una a la vez; a cada una, dos opciones concretas.

1. **¿Para quién?** "¿Quiero escuchar cómo piesta esta persona o una cosa concreta?" — lo primero corta opiniones, lo segundo corta argumentos.
2. **¿Cuántas pistas de material?** "¿Grabado en pistas separadas o una sola mezcla?" — con la mezcla solo se puede usar por bloques; el corte de salto rompe el audio.
3. **¿Una larga o una serie de cortas?** "¿Versión completa de20–60 minutos o cortes de opinión de30–60 segundos?"

Si dicen "tú verás", se cierra así: dos personas en pistas separadas, corte de45 s, palabras textuales conservadas; se puede revertir.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
|---|---|---|
| Duración de la larga | 20–60 min | Si no cabe en un episodio, se divide en dos por "pregunta" |
| Duración del corte | 30–60 s | Tipo gancho,30 s; tipo sustancia,45–60 s |
| Rendimiento de cortes | 1 corte cada6–8 min de original | De60 min salen7–10; menos de7, volver a S2 a recortar, no rellenar |
| Subtítulos | Fijos durante toda la pieza; palabras clave resaltadas en el corte | Legible en silencio |
| Cámaras | Principal en plano medio + contraataque + primer plano de manos y mesa | Con una sola cámara, zoom digital de hasta1.15× para falso contraataque |
| Disciplina de edición | No recortar las condiciones limitantes dejando solo la conclusión; no presentar hipótesis como hecho; la primera frase del corte debe sostenerse en el original | |

## 4. Estructura

La larga se divide por "preguntas", no por tiempo; cada título de capítulo es una pregunta que se puede buscar:

| Segmento | Porcentaje | Qué debe lograr |
|---|---|---|
| Arranque frío | 0–3% | La frase textual más informativa o una contraargumentación |
| Quién es | 3–6% | Solo la ficha necesaria para entender lo que sigue |
| Primera pregunta | 6–25% | Devolverlo a la situación concreta: qué podía elegir y qué no |
| Preguntas de seguimiento | 25–55% | Una capa más de costo o un contraejemplo — la frontera entre entrevista y charla |
| Giro | 55–75% | Se retracta una vez de algo suyo, o admite algo desfavorable |
| Vuelta al presente | 75–92% | Qué práctica suya de hoy cambió esa experiencia |
| Cierre | 92–100% | Una frase suya, sin resumen del presentador |

Corte de60 segundos:

| Segmento | Duración | Porcentaje | Qué debe lograr |
|---|---|---|---|
| Gancho | 0–3 s | 0–5% | Conclusión o frase textual contraintuitiva; se habla de inmediato |
| Identidad | 3–9 s | 5–15% | Quién y desde qué posición habla; se resuelve con un subtítulo |
| Pregunta de seguimiento | 9–51 s | 15–85% | Una pregunta de seguimiento + la razón y el costo que da; sin pregunta de seguimiento, volver al original y recortar de nuevo |
| Destino | 51–60 s | 85–100% | Una frase que se puede repetir, o "versión completa en la página" |

Tres restricciones duras: en el primer segundo del corte alguien está hablando; los subtítulos solo añaden identidad, nunca causalidad; lo que la larga borró no revive en el corte (ambas versiones comparten una "lista de borrados").

## 5. Lista de activos

| Activo | ¿Necesario? | Placa | Descripción |
|---|---|---|---|
| Vista principal del lugar | Obligatoria | Sí (solo si se va a generar plano vacío) | Quién se sienta dónde, de dónde viene la luz, qué hay de fondo; reutilizable entre emisiones |
| Personas en pantalla | Obligatorias | **Sin placa** | Personas reales solo filmadas; no se generan |
| Barra de identidad / tarjeta de cita | Obligatoria | Especificación gráfica | Un solo formato en toda la pieza |
| Tarjeta de palabra clave | Si hay cortes | Especificación gráfica | Máximo6 palabras por pantalla |
| Planos vacíos e inserciones de mesa | Para transiciones | No | Prioridad a lo filmado el mismo día |
| Transcripción | Obligatoria | — | Códigos de tiempo frase a frase para elegir tramos según el texto |

**No se hacen imágenes probatorias**: chats, documentos, historias clínicas y sentencias con material real o no se hacen; generar una captura "que parezca real" es el fallo más grave de esta categoría.

## 6. Invocación de metodología

Todos los archivos están en `references/methods/`.

| Fase | Leer | Cómo se usa en esta categoría |
|---|---|---|
| S1 | [Guion y voz en off](../../methods/scriptsAndNarration.md) 1, 4, 5, 8 | No se escribe guion; se escribe "lista de preguntas + tabla de capítulos": una pregunta por capítulo, ordenada por la cadena de seguimiento |
| S2–S3 | — | Solo vista principal del lugar (si hace falta rellenar) y plantilla de tarjetas de subtítulo; sin placas de personaje |
| S4 | [Luz y color](../../methods/lightingAndColor.md) 7; [Redacción de prompts](../../methods/promptWriting.md) 2 | Prompts solo para planos vacíos e inserciones de mesa; misma luz y misma temperatura que el set; cada entrada marcada "relleno" o "inserción", sin hacerse pasar por material del set |
| S5 | [Lienzo y entrega](../../methods/canvasAndDelivery.md) 3 | La línea principal es la edición: alinear multicámara, cortes de salto, quitar muletillas y pausas largas |
| S6 | [Sonido](../../methods/sound.md) 9; [Guion y voz en off](../../methods/scriptsAndNarration.md) 6 | Sonido original sin doblar; sonoridad uniforme; palabras clave resaltadas, sin textos de efecto a pantalla completa |

De esta categoría no se usan: historia y dramaturgia, la parte de personajes del diseño de activos, y actuación y movimiento.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Entregable |
|---|---|---|
| S0 | Definir forma de entrega (larga + cuántos cortes) | Especificaciones |
| S1 | Lista de preguntas + tabla de capítulos + candidatos a corte | Tabla de capítulos + tramos candidatos (con códigos de tiempo) |
| S2 | Inventario de personas, lugar y material antiguo; elegir tramos candidatos sobre la transcripción | Tabla de material |
| S3 | Vista principal del lugar, plantilla de tarjetas de subtítulo | Plantillas |
| S4 | Prompts de planos vacíos y animaciones gráficas (puede quedar vacío) | Lista de planos de relleno |
| S5 | Edición de la larga → cortes | Larga + cortes |
| S6 | Subtítulos, sonoridad, palabras clave | Mezcla + subtítulos |
| S7 | Larga y cortes verificados por separado; adjuntar lista de borrados | Pieza final + anexo |

## 8. Lista de verificación

- [ ] Larga de20–60 min; cada título de capítulo es una pregunta
- [ ] La primera frase del arranque frío se sostiene en el original
- [ ] Cortes de30–60 s; de60 min salen7–10
- [ ] En cada corte alguien habla desde el primer segundo y en6 s se sabe de qué habla
- [ ] Tras cada pregunta de seguimiento hay una capa de costo o un contraejemplo
- [ ] Ninguna voz en off resume por el invitado
- [ ] Subtítulos cotejados palabra por palabra con la transcripción

## 9. Fallos comunes y solución

| Síntoma | Causa | Solución |
|---|---|---|
| La larga parece transcripción de audio | Montaje por tiempo | Una pregunta por capítulo; borrar saludos y repeticiones |
| Al abrir el corte no se sabe de qué habla | Empieza a media frase | Conclusión en3 s; identidad en3–9 s con un subtítulo |
| El sentido salió torcido | La frase del gancho no se sostiene sin contexto | Cambiar el gancho o añadir la premisa justo después |
| En vertical queda media cara | Recorte centrado directo | Pantalla dividida arriba/abajo o foco que sigue; reordenar según la posición |
| El corte de salto rompe el audio | Una sola pista mezclada | Sin saltos; tapar el corte con planos de inserción y tarjetas |
| El presentador habla más que el invitado | La pregunta de seguimiento se volvió discurso | Dejar solo la pregunta de seguimiento; borrar el resto |

## 10. Ejemplo

El ejemplo solo muestra el uso; no es una plantilla. El contenido del proyecto se escribe con lo real.

- Necesidad: "Grabamos una conversación de60 minutos; el invitado es médico rural con20 años de oficio."
- Valores: dos personas en pistas separadas; larga de45 minutos +8 cortes; palabras textuales conservadas.
- Frase: al terminar puedes decir "rechazó tres veces irse a la ciudad, y el costo fue ver a su hija cuatro veces al año".

Tabla de capítulos (una pregunta por capítulo):

| Capítulo | Título-pregunta | Código de tiempo del original |
|---|---|---|
| 1 | ¿Cuántos kilómetros camina en un día un médico de pueblo? | 00:03:20–00:11:40 |
| 2 | ¿Por qué rechazó tres veces el hospital de la ciudad? | 00:11:40–00:24:10 |
| 3 | ¿Cuándo pensó en dejarlo? | 00:24:10–00:36:00 |
| 4 | ¿Qué hace primero cada día ahora? | 00:36:00–00:44:30 |

Corte de60 s (del capítulo2):0–3 s "Rechacé tres veces irme a la ciudad.";3–9 s subtítulo "Médico rural,20 años de oficio";9–51 s el presentador pregunta "¿por qué la tercera también?" y él da el costo: "Ese año en el pueblo solo quedaba un médico, mi hija estudia en la ciudad, y la veía cuatro veces al año.";51–60 s destino "versión completa en la página".

El error más fácil: recortar solo "Rechacé tres veces irme a la ciudad" sin la premisa; suena a alarde. Justo después del gancho, añadir "ese año en el pueblo solo quedaba un médico".
