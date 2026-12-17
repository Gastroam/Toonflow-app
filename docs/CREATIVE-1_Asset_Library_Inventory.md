# CREATIVE-1.F — Inventario propuesto de recursos creativos locales (CC0)

> Evaluación selectiva de la biblioteca de `kmilo93sd/agent-video-editor` @ `8e32c0aff64c445ef1e2b87bc04408a34d68c973` (MIT código/textos; biblioteca declarada **CC0 1.0** con evidencia por fichero en su `library/LICENSES.md`: Kenney 58 efectos, OpenGameArt 23 efectos + 15 músicas, 32 generados dedicados a CC0; revisado el 2026-10-04 leyendo cada página de origen). **No se ha copiado ningún fichero** en esta fase: esto es la propuesta de incorporación, para aprobación del propietario. Sin gestor nuevo: los recursos aprobados entrarían como activos del workspace/proyecto (la biblioteca de assets existente de ToonFlow), igual que cualquier medio adoptado.

## 1. Efectos sonoros (113 ficheros WAV mono 48 kHz, normalizados a −22 LUFS)

Categorías y utilidad para nuestras rutas (R1–R5). Selección propuesta marcada ★ (subset inicial sugerido; el resto queda en catálogo consultable en origen):

| Categoría | Nº | Propuesta |
|---|---:|---|
| transition (whoosh, slide, sweep, page-turn…) | 18 | ★ whoosh-soft, whoosh-short, slide-1/2, sweep-long — transiciones motivadas de motion graphics y montaje |
| appear (pop, appear/disappear, modal) | 12 | ★ pop-1/2, appear, disappear — entradas de gráficos/tipografía |
| click (mouse, soft, tap, toggle…) | 12 | ★ click-soft, tap, toggle — UI/tutoriales, indicadores |
| typing (key-press, scroll, keyboard…) | 9 | ★ key-press, scroll — tutoriales de pantalla |
| notification (alert-soft, question…) | 11 | ★ alert-soft — avisos puntuales; resto: uso publicitario puntual |
| success (chime, check-mark…) | 7 | ★ check-mark, success-soft — cierres de paso/progreso |
| error (error-1…buzz-soft) | 5 | ★ error-soft — solo cuando el contenido lo pide (nunca por defecto) |
| impact (dry-thud, impact-soft…) | 5 | ★ dry-thud, impact-soft-1 — golpes suaves; el resto, según género |
| stinger (calm-pad, serious-low, energetic-hit…) | 14 | ★ stinger-serious-low, stinger-calm-pad — acentos de apertura/cierre |
| office (coins, cash-register…) | 17 | Descartar salvo encargo comercial concreto |
| ambience | 3 | ★ ambience-room-tone-30s (cama bajo cortes), ambience-office-hvac-45s según escenario |

Total propuesto inicial: ~25 efectos. Criterio: reutilizables entre géneros, transitorios limpios a −22 LUFS medidos (útiles para la fórmula de ganancia de `editorialDirection.md` §4 sin re-medir), cero riesgo Content ID (CC0 verificado por fichero en origen).

## 2. Músicas (15 pistas MP3 estéreo 48 kHz, −16 LUFS)

`music-contemplation`, `music-calm-loop`, `music-ambient-piano`, `music-emotional-piano-loop`, `music-lofi-*` (×4), `music-cozy-acoustic`, `music-ambient-piano`, `music-energetic-22s`, `music-energetic-jazz-funk`, `music-funky-house`, `music-happy-clap-17s`, `music-inspiring-orchestral`, `music-tension-22s`, `music-tension-soft`.

Propuesta: **ninguna por defecto**. Flow Music sigue siendo la ruta musical de producción (cama por Cue Sheet con presupuesto propio). Estas pistas solo entrarían como recurso puntual cuando el propietario apruebe una cama concreta sin generación — se propone catalogarlas, no incorporarlas en bloque. Ojo: música CC0 descargada de terceros — verificar en el momento de uso que el fichero concreto es el CC0 de la biblioteca (origen registrado por fichero en su `catalog.json`), no una obra homónima.

## 3. Recursos gráficos (26, CC0 en origen)

HTML/SVG con variables CSS `--gfx-*` pensados para HyperFrames (descartado como motor). Adaptables a React/SVG/CSS/Remotion **cuando exista necesidad concreta** en un proyecto; no se copian ahora. Candidatos por utilidad en nuestras rutas:

- **Callouts de atención** (R1/R5 divulgación): `circle-hand-drawn`, `ring-highlight`, `box-highlight`, `arrow-hand-drawn`, `underline-marker`, `spotlight-dim` — como patrones de diseño para reimplementar en SVG propio cuando un clip los necesite.
- **Texto**: `lower-third`, `chapter-card`, `key-chips` — patrones de jerarquía ya cubiertos en parte por nuestras referencias de tipografía; útil como checklist visual.
- **Progreso/estado**: `progress-bar`, `step-counter`, `checkmark`, `cross` — tutoriales y explicadores paso a paso.
- Descartar por ahora: `subscribe-prompt` (CTA de plataforma ajeno a nuestros encargos), `end-screen` (formato de plataforma), `countdown` (salvo encargo), overlays `film-grain`/`light-leak` (ya producibles con CSS/SVG propios si un look los pide).

## 4. Catálogo de memes (59 referencias, sin media)

Solo referencia interpretativa (qué significa cada formato, riesgo Content ID, cómo recrear el chiste con gráficos propios). **No se incorpora ningún meme ni media de terceros**: la regla de la casa sigue siendo recrear el gesto con recursos propios o licenciar. Se conserva como conocimiento en la evaluación externa; no requiere assets.

## 5. Reglas de incorporación si se aprueba el subset

1. Copiar solo los ficheros aprobados, dentro del workspace del proyecto que los usa (nunca enlazados desde fuera), con su evidencia de licencia (CC0 + origen por fichero de `library/LICENSES.md` upstream) registrada en el documento del proyecto.
2. Medir antes de usar (LUFS/true peak reales del fichero en nuestro pipeline); los valores del catálogo de origen son referencia, no garantía tras cualquier transcodificación.
3. Nada «NC», nada sin licencia escrita, nada de Freesound/Pixabay sin verificación fichero a fichero en la página del autor (cuenta y términos).
4. Los recursos gráficos se reimplementan en React/SVG/CSS del proyecto cuando se necesitan; no se importan snippets HyperFrames.

## 6. Incorporación CREATIVE-1a (autorizada por el propietario)

El subset ampliado quedó incorporado en `packages/assets/soundLibrary/` (59 efectos SFX CC0: transiciones/whoosh/risers/descendentes, impactos, stingers, ambientes, foley de objetos y materiales —papel/libro/lápiz/reloj—, sonidos de interfaz/UI, tecleo, notificaciones/éxito/error), con `catalog.json` (origen, licencia, duración, canales, sample rate, loudness y true peak medidos localmente por fichero, sha256) y `LICENSE.md` (procedencia CC0 1.0 por fichero desde el `LICENSES.md` upstream). Nombres de fichero convertidos a `lowerCamelCase` por las normas del repo, conservando `upstreamId` en el catálogo. Las 15 pistas musicales CC0 quedan solo catalogadas (`musicCatalog`, sin copiar): Flow Music sigue siendo la ruta musical. Adopción: copiar el fichero al workspace de la producción y referenciarlo desde la Cue Sheet; nunca rutas absolutas externas. Sin gestor nuevo: se usa la capacidad de assets/archivos existente.
