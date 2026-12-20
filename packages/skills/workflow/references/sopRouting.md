# Enrutado

Todas las peticiones en el fondo son hacer un vídeo. Primero se juzga **qué hay en tus manos**, luego **de qué categoría se trata**, y después se entra en el SOP correspondiente.

El orden no se puede invertir: lo que hay en tus manos decide por dónde se empieza, la categoría decide con qué método se termina.

## 1. Primero, si conviene aceptar

De arriba abajo por prioridad; al primer acierto se para:

1. **No pertenece a esta skill**: montaje puro, doblaje puro, subtítulos puros y traducción que no necesitan generar ninguna imagen → dilo directamente; no lo forces. El montaje con base pero que necesita añadir planos generados, presentación o rótulos (cortes de directos, entrevistas recortadas, resúmenes de eventos), entra en su SOP con normalidad.
2. **Primero las emociones**: «es demasiado difícil», «voy a ver cómo lo hacen otros», «no te rías de mí» → primero tranquiliza, con una frase que deje la puerta abierta.
3. **Peticiones que no son de producción**: facturas, precios, si se puede ganar dinero → responde en un segundo y cierra; no des rutas de interfaz que no hayas visto ni digas costes que no hayas verificado.
4. **Lo que pide no se puede hacer**: película para cine, garantía de reproducciones, largometraje de varias horas → primero marca los límites.
5. **El material aún no está en tus manos**: «te lo he mandado» cuando en realidad no llegó, «mañana te lo mando» → primero responde si se puede, luego pide el material.
6. Si no se acierta en ninguno de los anteriores → se pasa al juicio de categoría.

Si se acierta en uno de los cinco primeros, no se entra al juicio de categoría.

## 2. Luego, qué hay en tus manos

Este apartado decide por dónde se empieza, no de qué tipo es la pieza. Por donde se empiece, siempre va después de la sección 2 del SOP de la categoría, «Preguntas obligatorias al empezar»: primero se fijan las especificaciones como la duración por episodio y el número de episodios, y después se rellena esta casilla.

| En tus manos | Por dónde se empieza | Qué se hace |
|---|---|---|
| Una tarea (jefe, cliente, profesor, concurso) | Primero completar requisitos | Público, efecto, quién valida, fecha de entrega; escrito en S0 |
| Una idea (concepto, emoción, una premisa) | Primero plantar la historia | Tras pasar las preguntas obligatorias y fijar las especificaciones, se dan tres historias de una frase, se elige una y se entra en S1 |
| Una novela (de dos o tres capítulos en adelante) | Primero seleccionar material | Selección de pasajes y esquema de episodios, sin cortar por número de capítulo, entra en S1 |
| Un guion (con diálogos + escenas + personajes) | Primero un chequeo | Filmabilidad, número de escenas y duración, entra en S1 |
| Material o pieza final (a rehacer, montar o continuar) | Primero ver el material | Solo se toca el alcance afectado; no se vuelve a ejecutar toda la cadena |

Si no se puede juzgar, mira las condiciones duras: solo es guion si se pueden hojear los diálogos; solo es novela si hay trama continua desde dos o tres capítulos; por debajo de dos páginas, idea; si el volumen no encaja, se calcula por el volumen, no por el nombre que le dé el usuario.

**Se acumulan, no se reemplazan.** Si hay un jefe que va a validar y además hay una novela en las manos: la línea principal sigue la novela y los requisitos de validación se superponen en S0; no lo cuentes como una sola cosa.

## 3. Después, el enrutado de categoría

Entra en el archivo correspondiente de `references/sop/`. Nueve categorías, cuarenta y ocho subcategorías:

| Categoría | Subcategorías | Qué busca esta categoría |
|---|---|---|
| **Cortometraje y drama animado** | [Cortometraje vertical](sop/shortDrama/portraitDrama.md) · [Cortometraje horizontal](sop/shortDrama/landscapeDrama.md) · [Drama animado IA](sop/shortDrama/aiComicDrama.md) · [Manga dinámico](sop/shortDrama/motionComic.md) · [Comedia de situaciones por episodios](sop/shortDrama/episodicSitcom.md) · [Drama interactivo](sop/shortDrama/interactiveDrama.md) | Que la gente quiera ver el siguiente episodio |
| **Promocionales** | [Promo de empresa](sop/promotionalVideos/companyPromo.md) · [Promo de producto](sop/promotionalVideos/productPromo.md) · [Promo de reclutamiento](sop/promotionalVideos/recruitmentPromo.md) · [Turismo urbano](sop/promotionalVideos/cityTourism.md) · [Promo de interés general](sop/promotionalVideos/publicServicePromo.md) · [Promo institucional](sop/promotionalVideos/governmentPromo.md) | Que la gente crea y que venga |
| **Publicidad de comercio electrónico** | [Vídeo de producto](sop/ecommerceAds/productVideo.md) · [Voz en off de venta](sop/ecommerceAds/salesPitch.md) · [Anuncio de feed](sop/ecommerceAds/feedAds.md) · [Anuncio de marca](sop/ecommerceAds/brandAds.md) · [Corte de directo](sop/ecommerceAds/livestreamClips.md) · [Vídeo de recomendación](sop/ecommerceAds/productRecommendation.md) | Que compren y que pinchen |
| **Explicación de conocimiento** | [Divulgación](sop/educationalVideos/scienceExplainer.md) · [Tutorial de habilidades](sop/educationalVideos/skillTutorial.md) · [Vídeo de curso](sop/educationalVideos/courseVideo.md) · [Comentario audiovisual](sop/educationalVideos/filmCommentary.md) · [Entrevista y pódcast](sop/educationalVideos/interviewPodcast.md) · [Recorte de clase en directo](sop/educationalVideos/lectureClips.md) | Que se entienda |
| **Documental y eventos** | [Documental de persona](sop/documentariesAndEvents/personalDocumentary.md) · [Documental de proceso](sop/documentariesAndEvents/processDocumentary.md) · [Apertura de evento](sop/documentariesAndEvents/eventOpening.md) · [Resumen de anual](sop/documentariesAndEvents/annualEventRecap.md) · [Documental de boda](sop/documentariesAndEvents/weddingDocumentary.md) · [Documental de viaje](sop/documentariesAndEvents/travelDocumentary.md) | Que se recuerde este hecho |
| **Música y presentación** | [Videoclip](sop/musicAndMotion/musicVideo.md) · [Montaje al ritmo](sop/musicAndMotion/beatSyncedMontage.md) · [Tráiler](sop/musicAndMotion/trailer.md) · [Cabecera](sop/musicAndMotion/titleSequence.md) · [Videoclip con letra](sop/musicAndMotion/lyricVideo.md) · [Póster animado](sop/musicAndMotion/animatedPoster.md) | Que se mueva con el ritmo |
| **Juego y cultura ACG** | [Tráiler de juego](sop/gamingAndAnime/gamePromo.md) · [Recorte de partida](sop/gamingAndAnime/gameplayEdit.md) · [Corto de personaje](sop/gamingAndAnime/characterShort.md) · [Montaje de fans](sop/gamingAndAnime/fanEdit.md) | Que den ganas de jugar y de seguir al personaje |
| **Gastronomía y estilo de vida** | [Receta](sop/foodAndLifestyle/cookingVideo.md) · [Visita a local](sop/foodAndLifestyle/venueVisit.md) · [Vlog de vida diaria](sop/foodAndLifestyle/lifestyleVlog.md) · [Desembalaje de producto](sop/foodAndLifestyle/productUnboxing.md) | Que den ganas de comer, de probar y de seguir |
| **Deporte y competiciones** | [Resumen de evento](sop/sportsAndEvents/eventHighlights.md) · [Enseñanza deportiva](sop/sportsAndEvents/sportsTutorial.md) · [Avance de evento](sop/sportsAndEvents/eventPreview.md) · [Animación de aficionados](sop/sportsAndEvents/fanSupport.md) | Que suba la emoción y que el estudiante mueva el cuerpo |

### Cómo elegir subcategoría

Mira dos cosas: **el objetivo de la pieza y la forma del material en tus manos.**

| Señal | Dónde cae |
|---|---|
| Hay que seguir enganchado, hay episodios, hace falta gancho | Cortometraje y drama animado (primero por estilo visual: estilos no realistas como ACG, animación china o japonesa → Drama animado IA; realistas, persona real o IA realista, episodios de 60–90 s → cortometraje vertical; episodios de 5 minutos o más → cortometraje horizontal. Después por forma: fotogramas fijos con efectos → manga dinámico; cada episodio independiente → comedia por episodios; con ramas de elección → drama interactivo) |
| Hay que presentar empresa, producto, puesto o ciudad | Promocionales (según el objeto; interés general → promo de interés general; gobierno o institución → promo institucional) |
| Hay que vender, conseguir clics o captar leads | Publicidad de e-commerce (página de detalle → vídeo de producto; voz en off de persona real → voz en off de venta; material para campaña → anuncio de feed; recuerdo de marca → anuncio de marca; recorte de retransmisión en vivo → corte de directo; recomendación → vídeo de recomendación) |
| Hay que explicar una idea o una operación con claridad | Explicación de conocimiento (concepto → divulgación; manual → tutorial; curso completo → vídeo de curso; comentario de obras audiovisuales → comentario; conversación → entrevista y pódcast; clase en directo retransmitida → recorte de clase) |
| Registrar personas, hechos o actividades reales | Documental y eventos (una persona → documental de persona; el proceso de un hecho → documental de proceso; retransmisión en directo → apertura de evento; resumen anual → resumen de anual; boda → documental de boda; viaje → documental de viaje) |
| La música o el ritmo de marca manda | Música y presentación (canción completa → videoclip; resumen al ritmo → montaje al ritmo; antes del lanzamiento → tráiler; cabecera → presentación de cabecera; subtítulos de letra → videoclip con letra; presentación estática para redes → póster animado) |
| Juego y ACG | Juego y ACG (promoción → tráiler de juego; la partida → recorte de partida; enfoque de personaje → corto de personaje; montaje de fans → montaje de fans) |
| Comer, jugar, día a día | Gastronomía y estilo de vida (cocinar → receta; local → visita a local; rutina → vlog de vida diaria; desembalaje → desembalaje de producto) |
| Competición, deporte | Deporte y competiciones (momentos destacados → resumen; enseñar movimientos → enseñanza deportiva; antes del evento → avance; aficionados → animación de aficionados) |

**Cuando el límite no está claro, mira el objetivo, no el tema.** El mismo material puede ser un promocional o un documental: el objetivo es que crean → promocional; el objetivo es que sepan que esto pasó de verdad → documental.

### Cinco bifurcaciones frecuentes

| Fácil de confundir | Cómo se decide |
|---|---|
| Cortometraje vs drama animado IA | Mira el estilo visual, no si es generado por IA (aquí casi todo se genera): realista, persona real o IA realista → cortometraje vertical / horizontal; estilos no realistas como ACG, animación china o japonesa → drama animado IA. Si el estilo visual aún no está fijado, toma una decisión provisional según la sensación que describa el usuario y revísalo cuando esté fijado |
| Promocional vs documental | Tiene tesis y llamada a la acción claras → promocional; se basa en personas y hechos reales, sin llamada a la acción → documental |
| Vídeo de producto vs voz en off de venta | Explicar el producto → vídeo de producto; convencer con una persona → voz en off de venta |
| Anuncio de feed vs anuncio de marca | Buscar conversión, A/B → anuncio de feed; buscar memoria y tesis → anuncio de marca |
| Tráiler vs montaje al ritmo | Hay material de la pieza y hay que controlar spoilers → tráiler; solo material al ritmo, sin carga de trama → montaje al ritmo |

## 4. Los números del SOP son valores de partida

Los 48 SOP son borradores de partida; trabaja con los valores escritos (ver «Fuentes y prioridades» en `SKILL.md`). Solo si el usuario te pide cambiar o consultar algo explícitamente, hazlo según lo que diga.

## 5. Cómo se usa un SOP

Cada SOP tiene el mismo esquema de diez secciones: Aplicabilidad / Preguntas obligatorias al empezar / Especificaciones / Estructura / Recursos / **Invocación de metodología** / Flujo de producción / Aceptación / Fallos frecuentes / Ejemplo.

- Lee primero el SOP elegido completo; las preguntas de su segunda sección se plantean agrupando las relacionadas que bloqueen el trabajo actual (no como interrogatorio serial), reutilizando lo ya conocido.
- En cada fase, usa la sección 6 como guía de lectura de `references/methods/`; no es una puerta cerrada: las rutas transversales (Remotion, TrumanMap como previsión opcional —ver `methods/spatialDirection.md`—, dirección cinematográfica, still-to-film, episodios, voz/diálogo, música) se invocan cuando la producción las necesita.
- Cuando no te cuadre cómo aterrizar algo, mira el ejemplo de la décima sección; copia el procedimiento, no el contenido.
- Antes de entregar, pasa la octava sección; la novena solo lista los errores propios de esta categoría; los errores comunes están en `references/methods/generationAndRevision.md`.
- Para añadir o modificar un SOP, escríbelo según `references/sop/sopTemplate.md`.

## 6. Directorio

```
references/
  sopRouting.md            este archivo
  sop/
    shortDrama/  portraitDrama.md landscapeDrama.md aiComicDrama.md motionComic.md episodicSitcom.md interactiveDrama.md
    promotionalVideos/    companyPromo.md productPromo.md recruitmentPromo.md cityTourism.md publicServicePromo.md governmentPromo.md
    ecommerceAds/  productVideo.md salesPitch.md feedAds.md brandAds.md livestreamClips.md productRecommendation.md
    educationalVideos/  scienceExplainer.md skillTutorial.md courseVideo.md filmCommentary.md interviewPodcast.md lectureClips.md
    documentariesAndEvents/ personalDocumentary.md processDocumentary.md eventOpening.md annualEventRecap.md weddingDocumentary.md travelDocumentary.md
    musicAndMotion/ musicVideo.md beatSyncedMontage.md trailer.md titleSequence.md lyricVideo.md animatedPoster.md
    gamingAndAnime/ gamePromo.md gameplayEdit.md characterShort.md fanEdit.md
    foodAndLifestyle/ cookingVideo.md venueVisit.md lifestyleVlog.md productUnboxing.md
    sportsAndEvents/ eventHighlights.md sportsTutorial.md eventPreview.md fanSupport.md
    sopTemplate.md          plantilla para escribir SOP; no se lee durante la producción
  responseStyle.md            cómo hablar con alguien que no entiende de producción
  globalStyle.md            cómo fijar el estilo visual y cómo congelarlo
  preferences.md                valores sugeridos de preferencias y plantilla de AGENTS.md
  methods/                independientes entre sí, los invoca la sección 6 del SOP
    storyDevelopment.md  scriptsAndNarration.md  assetDesign.md  lightingAndColor.md
    shotDesign.md    segmentationAndAssembly.md  actingAndMovement.md  sound.md
    promptWriting.md  generationAndRevision.md  canvasAndDelivery.md
    remotionProduction.md  shotDirection.md  stillToFilm.md  episodicSeries.md
    voiceAndDialogueProduction.md  musicalDirection.md  sound.md
    formatRules/  script.md  assets.md  nanoBanana.md  geminiImage.md  veo.md  omni.md  xiaomiMimoTts.md  geminiTts.md  flowMusic.md
```

## 7. Prohibiciones

- No elijas la categoría por el usuario sin explicarlo; una vez juzgado, di en una frase natural por qué camino se va
- No mezcles métodos entre categorías (usar la estructura de un promocional para un cortometraje o la de un vídeo de producto para un documental)
- No empieces cuando el material aún no esté en tus manos
