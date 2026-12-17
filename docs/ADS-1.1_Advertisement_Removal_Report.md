# ADS-1.1 — Advertisement Removal & Legacy Cleanup — Report

> Fase: **ADS-1.1** (autorizada en Gate ADS-A). Estado: **detenido en Gate ADS-B — Advertisement Removal & Clean Baseline Qualification**. No se inició CTX-1.7.

## 1. Bases

| Elemento | Valor |
|---|---|
| Baseline CTX-1.6 | `e6d1ddb0a9c22df846c5c97d6ab0cf48975800d0` |
| Baseline documental ADS-1.0 | `7857f90c613476ff781419f48c0efd6459860686` |
| Referencia | `docs/ADS-1.0_Advertisement_Residue_Audit.md` (§4 lista exacta, §8 matriz) |
| Diff ADS-1.1 | 31 ficheros: 3 borrados, `router.ts` regenerado, `index.vue`/`toonflow.ts`/`types.ts`/`runtime.ts` editados y 23 locales (−7 claves c/u). Sin `package.json` ni lockfile |

## 2. Cambios ejecutados

**Parte A — Frontend.** Borrados `homeAdvertisement.vue` y `homeAdvertisementCarousel.vue`. En `pages/home/index.vue`: fuera los dos usos en plantilla (banner y sidebar), el tipo importado, el componente, la ref `advertisements`, `onMounted` de carga (y su import), `loadAdvertisements()` completa —incluido el modo preview dev `?advertisementPreview=` con slides/SVG— y `activateAdvertisement()`. Estilos: fuera `.topPromotion`/`.sidebarPromotion`; la grid pasa a una sola fila (`grid-template-rows: minmax(0, 1fr)`) y se retiran los `grid-row: 2` de sidebar, página y panel de assets (auto-placement en la fila única): sin filas vacías ni espacios reservados. Conservados navegación, secciones, `pageLifetime`, `settingsDialog`/`openPanel` y el resto de la página.

**Parte B — Backend.** Borrada la ruta `getAdvertisements.ts`; `router.ts` regenerado con `bun run routes` (única ruta desaparecida del conjunto: verificado por comparación de rutas antes/después; el resto solo se renumera por el generador). Borrados el tipo `HomeAdvertisement`, el esquema Zod `homeAdvertisement`, `advertisementSettingsPanels` y su import en `toonflow.ts`; retirada solo la entrada `getAdvertisements` de `communityReads` en `multiTenant/runtime.ts`. **`advertisementColor` conservado intacto** (sigue validando `tags` de plugins). No se restauró `Channel.getAdvertisements` ni `HomeAdvertisements`.

**Parte C — Locales y dependencias.** Confirmados 0 consumidores en el código restante para 7 claves (`播放轮播`, `暂停轮播`, `侧栏内容轮播`, `关闭横幅`, `首页横幅`, `首页广告响应格式不正确`, `顶部横幅响应格式不正确`) y retiradas de los 23 locales (161 entradas). La octava candidata, `加载首页广告失败`, no existía como clave. Marked, DOMPurify, Element Plus, `channelRequest`, `pageLifetime` y `openPanel` sin tocar.

## 3. Matriz ADS01–ADS16

Métodos: **E**jecutada, **I**nspección estática, **N**OT RUN declarado.

| ID | Criterio | Método | Resultado |
|---|---|---|---|
| ADS01 | Sin `getAdvertisements`/`HomeAdvertisement*`/`advertisementPreview` en runtime | E (grep) | 0 coincidencias en `apps/server/src`, `apps/web/src`, locales |
| ADS02 | No restaurados método ni tipo plural | I | Interfaz `Channel` sin ambos; esquema y tipo singular eliminados |
| ADS03 | Typecheck servidor sin errores | E | **0 errores** (antes: 1 error TS2339 heredado) |
| ADS04 | Typecheck web sin errores | E | **0 errores** (antes: 1 error TS2724 heredado) |
| ADS05 | `router.ts` regenerado, no editado a mano | E | `bun run routes`; comparación de rutas: solo desaparece la publicitaria |
| ADS06 | Componentes y maquinaria eliminados de la home | E+I | Ficheros borrados; grep sin `loadAdvertisements`/`activateAdvertisement`/preview |
| ADS07 | Tipo/esquema eliminados; `advertisementColor` operativo | E | Definición y uso en `getPlugins` intactos (líneas 181/546); typecheck limpio |
| ADS08 | Home sin peticiones publicitarias | E | Bundle construido (`build/web`) sin la cadena `getAdvertisements`; código fuente sin la petición. Captura visual de la app completa: **NOT RUN** (la app no se asienta bajo Chrome headless: DOM solo shell tras 30 s) |
| ADS09 | Navegación, secciones y `openPanel` legítimos intactos | I+E | `provide("openSettingsPanel")` y usos de cuenta/about presentes; typecheck limpio |
| ADS10 | Explore, sponsors, plugin market, wallet y resto de Channel intactos | E+I | 7 rutas community registradas (explore ×6 + sponsors); `getSponsorList` en la interfaz |
| ADS11 | Sin dependencias retiradas | I | `package.json`/lockfile sin cambios en el diff |
| ADS12 | Claves i18n solo con 0 consumidores | E | grep por clave en código restante = 0 antes de retirar (23 locales × 7) |
| ADS13 | Builds y diff-check | E | Build server OK, build web OK, `git diff --check` exit 0 |
| ADS14 | Sin cambios en superficie CTX-1 | I | Diff sin `patches/`, `agent/runtime`, `utils/ai`, presupuestos ni singleAgent |
| ADS15 | Sin llamadas pagadas; billing/auth intactos | I+E | Cambios acotados a §2; MT solo pierde la entrada muerta de `communityReads` |
| ADS16 | Endpoint eliminado no operativo ni autorizado | E (HTTP local) | `GET /api/channel/community/getAdvertisements` → **404** en servidor local temporal; ruta legítima `getSponsorList` → 403 del guard de origen de `channelRequest` (registrada y alcanzable, no 404) |

## 4. Typecheck antes/después

| Paquete | Antes de ADS-1.1 | Después |
|---|---|---|
| `apps/server` | 1 error — `getAdvertisements.ts(5,31) TS2339` | **0 errores** |
| `apps/web` | 1 error — `home/index.vue(69,34) TS2724 HomeAdvertisements` | **0 errores** |

Ambos errores heredados del baseline de canal quedan resueltos por eliminación del residuo, sin restaurar la API retirada por el propietario.

## 5. Integridad CTX-1 (Parte E)

- El diff no toca el parche de Pi 0.85.1, resolución de capacidades, presupuestos adaptativos, compactación, estadísticas, identidades, memoria, skills/MCP, TrumanMap, facturación ni formato JSONL (verificado por lista de ficheros del diff).
- **Prueba de humo ejecutada**: compactación manual con proveedor simulado HTTP local (modelo 262144, historial sintético de 1,4M chars): la compactación persiste y las estadísticas conservan identidad, `compactionThresholdTokens=229376`, `remainingTokens` y `ready:true`; la recarga de sesión es consistente.

## 6. Limitaciones pendientes

1. **Captura visual de la home completa: NOT RUN.** Chrome headless no asienta el arranque de la app (el DOM queda en shell tras 30 s; el primer intento con `--virtual-time-budget` no completaba por la actividad continua de la SPA). La distribución se verificó por análisis estático de la grid (fila única, sin elementos placeholder) y el bundle carece de la petición publicitaria. Queda como comprobación visual pendiente para una cualificación posterior con la app real.
2. **Ruta legítima de sponsors**: la verificación HTTP llegó al guard de origen 403 de `channelRequest` (no se emuló el origen de página de ToonFlow); suficiente para probar registro y alcance, sin llamadas externas.
3. Las referencias históricas a publicidad en informes y commits no son residuo de runtime y se conservan.

## 7. Estado final

- Working tree: cambios de ADS-1.1 enumerados en §1 más este informe y la fila de gates del plan; sin publicar, fusionar ni desplegar.
- Detenido en **Gate ADS-B**. No se inicia CTX-1.7 sin autorización explícita.
