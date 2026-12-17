# ADS-1.0 — Advertisement Residue Audit

> Fase: **ADS-1.0** (auditoría de solo lectura, autorizada en Gate G tras el cierre de CTX-1.6). Estado: **detenido en Gate ADS-A — Advertisement Removal Scope Authorization**. No se eliminó ningún componente; no se modificó código. SHA definitivo de cierre de CTX-1.6: `e6d1ddb0a9c22df846c5c97d6ab0cf48975800d0`.

## 1. Resumen y origen del residuo

El propietario eliminó intencionalmente el método en el commit `c7e3d6d3` («remove getAdvertisements channel method and related types»): retiró `Channel.getAdvertisements`, el tipo `HomeAdvertisements` y la implementación en `toonflow.ts`. **No debe restaurarse.** Esa eliminación dejó residuo en cuatro capas:

1. **Endpoint servidor** que sigue llamando al método inexistente.
2. **Tipos y esquema Zod** huérfanos en el canal (el tipo singular `HomeAdvertisement` y el esquema `homeAdvertisement` ya no tienen productor).
3. **Allowlist MT** que aún autoriza la ruta pública del endpoint muerto.
4. **Maquinaria web completa** en la página principal: componentes, carga, modo de previsualización de desarrollo, temporizadores y acciones.

Consecuencia en producción hoy: el endpoint existe pero su handler invoca `source.getAdvertisements(...)` sobre un método que no existe en la interfaz ni en la clase, y la web carga los anuncios en un `try/catch` que solo registra `console.warn`. Es decir, **la publicidad ya está funcionalmente muerta desde `c7e3d6d3`**; el residuo es código, tipos, una ruta pública autorizada sin función y los dos únicos errores de typecheck del repo.

## 2. Inventario (tareas 1–3)

### 2.1 Servidor

| Elemento | Ubicación | Estado |
|---|---|---|
| Endpoint `GET /api/channel/community/getAdvertisements` | `apps/server/src/routes/channel/community/getAdvertisements.ts` (5 líneas, completo) | Residuo: llama a método inexistente |
| Registro de ruta | `apps/server/src/router.ts:50` (import `route48`) y `:288` (`app.use(...)`) | Generado automáticamente; se regenera con `bun run routes` tras borrar el archivo (no editar a mano) |
| Tipo `HomeAdvertisement` | `apps/server/src/utils/channel/types.ts:232-249` | Huérfano (el tipo plural `HomeAdvertisements` ya fue eliminado por el propietario) |
| Esquema `homeAdvertisement` (Zod, líneas 183-194) | `apps/server/src/utils/channel/toonflow.ts` | Huérfano: definido y no referenciado en ningún punto tras la eliminación del método |
| `advertisementSettingsPanels` (línea 181) | `toonflow.ts` | Solo lo usa el esquema huérfano (refine de `actionType:"settings"`). La lista espeja paneles legítimos de ajustes, que se conservan |
| Import de `HomeAdvertisement` (línea 5) | `toonflow.ts` | Sin uso tras retirar el esquema |
| Allowlist MT `communityReads` | `apps/server/src/utils/multiTenant/runtime.ts:20` | Incluye `"getAdvertisements"` → autoriza públicamente una ruta muerta; el resto de la lista (explore/sponsor) es legítimo |
| `advertisementColor` (línea 182) | `toonflow.ts` | **Compartido**: además del esquema huérfano, valida `tags[].color` de plugins en `getPlugins` (línea 559). No es exclusivo de anuncios |

### 2.2 Web — página principal

| Elemento | Ubicación | Estado |
|---|---|---|
| Componente de anuncio individual | `apps/web/src/pages/home/homeAdvertisement.vue` (312 líneas) | Residuo completo: render, HTML markdown sanitizado (`marked` + `DOMPurify`), modos texto/imagen, estilos `.homePromotion` |
| Componente carrusel/grupo | `apps/web/src/pages/home/homeAdvertisementCarousel.vue` (188 líneas) | Residuo: autoplay, pausa por hover/foco, `prefers-reduced-motion`, cierre manual, imágenes fallidas, estilos `.promotionGroup` |
| Usos en plantilla | `apps/web/src/pages/home/index.vue:4` (banner superior, `topPromotion`) y `:36` (sidebar, `sidebarPromotion` en `sidebarFooter`) | Residuo |
| Ref. de estado e importación | `index.vue:69` (tipos `HomeAdvertisement(s)` — el plural ya no existe: **error de typecheck web**), `:79` (componente), `:90` (`advertisements` ref) | Residuo |
| Carga `loadAdvertisements()` | `index.vue:131-204`; llamada en `onMounted:110-112` | Residuo: lee `GET /api/channel/community/getAdvertisements`; además contiene el **modo de previsualización dev** (`?advertisementPreview=text|image|web|carousel|stack`, solo `import.meta.env.DEV`) con slides, banners e imágenes SVG en data-URI generados en código (~70 líneas) |
| Acción `activateAdvertisement()` | `index.vue:206-~233` | Residuo: navegación web/path y apertura de panel de ajustes desde el anuncio |
| Estilos | `index.vue:315` (`.topPromotion` en la grid), `:331` y `:532` (`.sidebarPromotion { display:none }` en breakpoints) | Residuo |
| Temporizadores | Carrusel: intervalo de expiración de 1 s (`homeAdvertisementCarousel.vue:62-65`) y de `homeAdvertisement.vue:116`; listeners de `matchMedia (prefers-reduced-motion)` con limpieza en `onUnmounted` | Exclusivamente publicitarios |
| Assets | Ninguno local: las imágenes son URLs remotas (`imageUrl`) o data-URI SVG del preview. Sin ficheros de imagen propios | — |

### 2.3 Locales, estilos y configuración

Claves i18n cuyo único origen son los ficheros publicitarios (zhCn, espejadas en en/es): `播放轮播`, `暂停轮播`, `侧栏内容轮播`, `关闭横幅`, `首页横幅`, `首页广告响应格式不正确`, `加载首页广告失败` y `顶部横幅响应格式不正确` (esta última ya huérfana: su mensaje desapareció con la implementación eliminada en `c7e3d6d3`).

**No candidatas sin verificación literal a literal**: `作品、广告与赞助等社区内容。` (texto comunitario de ámbito general, no exclusivo de anuncios) y cualquier literal de los slides de preview que pueda coincidir con textos legítimos de exploración. En ADS-1.1 cada clave debe confirmarse sin consumidores antes de retirarla.

Configuración: no se encontró entrada de ajustes, flag ni variable de entorno específica de publicidad. El paquete `@toonflow/server/channel` mapea directamente a `utils/channel/types.ts` (`apps/server/package.json:16`), por lo que retirar el tipo afecta a los importadores web en el mismo cambio.

## 3. Mapa de dependencias (tarea 4)

| Dependencia | Usuario publicitario | Otros consumidores legítimos | Veredicto |
|---|---|---|---|
| `marked` + `DOMPurify` | Sanitiza el `content` del anuncio | `components/settings/panels/account/modelCatalog.vue`, `wallet.vue`, `lib/tiptapHost.ts` | **Conservar** (no tocar `package.json`) |
| `el-carousel` (Element Plus) | Carrusel de anuncios | Componente compartido de la librería UI | Conservar |
| `settingsDialog.openPanel()` | Abrir panel desde anuncio (`settings` action) | `homeAccount` (cuenta/about), `provide("openSettingsPanel")` en home y workspace | **Conservar**; solo se retira la llamada publicitaria |
| `pageLifetime` (AbortController) | Señal de la petición de anuncios | Flujos de apertura de workspace (`index.vue:240+`) | **Conservar** |
| `advertisementColor` (Zod) | Colores de `appearance` del anuncio | Validación de `tags` en `getPlugins` (`toonflow.ts:559`) | **Conservar** (renombre interno opcional en 1.1, sin cambio de comportamiento) |
| `channelRequest` (`@/lib/channelRequest`) | Handler del endpoint | Todas las rutas de canal | Conservar |
| `isExploreUrl` / `taskTimestamp` | Validación del esquema huérfano | Validaciones legítimas de explore | Conservar |
| Componentes `homeAdvertisement*`, `loadAdvertisements`, `activateAdvertisement`, preview dev, temporizadores, estilos de promoción | Todo | Ninguno fuera de la página principal | **Excluir** |

## 4. Lista exacta de candidatos a eliminar (tarea 7, para ADS-1.1)

**Servidor**
1. Borrar `apps/server/src/routes/channel/community/getAdvertisements.ts`; ejecutar `bun run routes` en `apps/server` (regenera `router.ts`: desaparecen import `route48` y montaje `/api/channel/community/getadvertisements`).
2. `utils/channel/types.ts`: borrar el tipo `HomeAdvertisement` (líneas 232-249).
3. `utils/channel/toonflow.ts`: borrar `advertisementSettingsPanels` (181) y el esquema `homeAdvertisement` (183-194); retirar `HomeAdvertisement` del import (línea 5). **Conservar `advertisementColor`** (línea 182, usado en 559).
4. `utils/multiTenant/runtime.ts:20`: retirar `"getAdvertisements"` de `communityReads` (conservar el resto de la lista).

**Web**
5. Borrar `apps/web/src/pages/home/homeAdvertisement.vue` y `homeAdvertisementCarousel.vue`.
6. `apps/web/src/pages/home/index.vue`: retirar import del carrusel (:79) y de tipos (:69); retirar `:4` y `:36` de plantilla; retirar ref `advertisements` (:90); retirar `loadAdvertisements()` completa (:131-204, incluye preview dev y la petición) y su llamada `onMounted` (:110-112; retirar también `onMounted` del import si queda sin uso); retirar `activateAdvertisement()` (:206-~233); retirar `.topPromotion` (:315) y `.sidebarPromotion` (:331, :532). **Conservar** `pageLifetime`, `settingsDialog`, `provide("openSettingsPanel")` y todo el resto de la página.
7. Locales (`zhCn/en/es`): retirar solo las claves confirmadas sin consumidores del §2.3, verificando literal a literal que ningún `.vue`/`.ts` las referencia tras los borrados 5-6.

**Sin cambios**: `package.json` (ninguna dependencia queda huérfana), `router.ts` a mano (solo por generador), Channel salvo lo anterior.

## 5. Funcionalidades legítimas protegidas (tarea 6)

- Interfaz `Channel` completa (`types.ts:288+`) salvo el método ya eliminado por el propietario — en particular **no restaurar `getAdvertisements`**: autenticación (captcha, SMS, registro, login, recuperación), plugins (get/existence/colectar/firmas/subir/actualizar/borrar), preview data, estadísticas de uso, tareas, consumo de puntos, subcuentas, wallet (órdenes, planes, presentación, actividad, bonus, códigos, pagos), datos de modelo, fuentes de proveedor (`getProviderSource`), vendors, y **todo el área community**: explore (proyectos, detalle, proceso, descarga, firmas, subida) y **`getSponsorList`/`Sponsor`** (consumido por el panel «about»).
- Rutas hermanas en `routes/channel/community/` y allowlist MT para explore/sponsor.
- `homeAccount`, paneles de ajustes y `openPanel`, navegación de la home (proyectos, explore, pluginMarket, TrumanMap, assets), `pageLifetime`.
- Dependencias `marked`/`DOMPurify` por sus consumidores de ajustes/TipTap.

## 6. Relación con los errores de typecheck actuales (tarea 5)

Son exactamente dos, ambos causados por el residuo que referencia lo eliminado en `c7e3d6d3`:

- Servidor: `src/routes/channel/community/getAdvertisements.ts(5,31): TS2339 Property 'getAdvertisements' does not exist on type 'Channel'`.
- Web: `src/pages/home/index.vue(69,34): TS2724 '"@toonflow/server/channel"' has no exported member named 'HomeAdvertisements'`.

La eliminación propuesta en §4 resuelve ambos **sin** restaurar el método ni el tipo plural. Los builds de producción pasan hoy pese al residuo porque el bundler no ejecuta typecheck; el endpoint, si se invocara, fallaría en tiempo de ejecución (método inexistente), y la home lo absorbe con un `console.warn`.

## 7. Plan mínimo ADS-1.1 (tarea 7) e impacto (tarea 9)

Orden propuesto para 1.1 (un único cambio servidor+web, porque comparten tipos):

1. Web primero en el mismo diff: borrar componentes, vaciar `index.vue` de la maquinaria (§4.5-6).
2. Servidor: borrar ruta, tipos y esquema (§4.1-3); ajustar `communityReads` (§4.4); `bun run routes`.
3. Locales: retirar claves confirmadas (§4.7) con grep de verificación.
4. Verificar: typecheck server y web **sin errores** (este es el criterio que distingue a 1.1), builds, `git diff --check`, y arranque de la home sin peticiones a la ruta eliminada (red/logs).

Impacto estimado sobre la página principal: desaparecen el banner superior (fila de la grid `.topPromotion`) y el bloque de promoción del `sidebarFooter`; la home conserva navegación, secciones y apertura de ajustes intactas. Ningún flujo legítimo consume anuncios (la carga ya falla en silencio). Se pierde el modo preview de desarrollo `?advertisementPreview=…`, herramienta exclusivamente publicitaria. Riesgo principal: referencias residuales a literales i18n o al tipo en importadores no inventariados — mitigado por typecheck completo y grep final.

## 8. Matriz de aceptación propuesta ADS-1.1 (tarea 8)

| ID | Criterio | Cómo se verifica |
|---|---|---|
| ADS01 | No existe `getAdvertisements` en ruta, cliente ni allowlist MT | grep en repo = 0 |
| ADS02 | No se restauró el método ni el tipo `HomeAdvertisements` en Channel | Inspección de `types.ts`/`toonflow.ts` vs `c7e3d6d3` |
| ADS03 | Typecheck server sin errores | `bun run typecheck` en `apps/server` |
| ADS04 | Typecheck web sin errores | `bun run typecheck` en `apps/web` |
| ADS05 | `router.ts` regenerado por `bun run routes`, sin ediciones manuales | Diff del generado coherente con el borrado |
| ADS06 | Componentes `homeAdvertisement*` eliminados; home sin maquinaria (carga, preview, temporizadores, estilos) | grep + inspección de `index.vue` |
| ADS07 | Tipo `HomeAdvertisement` y esquema huérfano eliminados; `advertisementColor` conservado y operativo | grep + typecheck |
| ADS08 | Home carga sin peticiones a la ruta eliminada y sin errores de consola por anuncios | Arranque/comprobación manual o red |
| ADS09 | Navegación, secciones y `openPanel` legítimos intactos | Inspección + typecheck |
| ADS10 | Explore, sponsors, plugin market, wallet y demás Channel intactos | grep de consumidores + typecheck |
| ADS11 | Sin dependencias retiradas de `package.json` | Diff limitado a los ficheros de §4 |
| ADS12 | Claves i18n publicitarias retiradas solo con 0 consumidores | grep por clave antes/después |
| ADS13 | Builds server y web OK; `git diff --check` limpio | Comandos |
| ADS14 | Sin cambios en CTX-1 (runtime de agente, presupuestos, Pi 0.85.1) | Diff acotado a §4 |
| ADS15 | Sin llamadas pagadas ni cambios en billing/autenticación/MT más allá de `communityReads` | Diff acotado |
| ADS16 | El servidor no expone la ruta eliminada (404 al invocarla) y la allowlist MT ya no la autoriza | Petición HTTP local / inspección de `runtime.ts` |

## 9. Estado final

- Auditoría de solo lectura completada: ningún fichero de código modificado por ADS-1.0; único entregable, este documento (y la fila de gates en el plan).
- Alcance de eliminación propuesto en §4, funcionalidades protegidas en §5, plan ADS-1.1 en §7 y aceptación en §8.
- Detenido en **Gate ADS-A**. No se inicia ADS-1.1 ni CTX-1.7 sin autorización explícita del propietario.
