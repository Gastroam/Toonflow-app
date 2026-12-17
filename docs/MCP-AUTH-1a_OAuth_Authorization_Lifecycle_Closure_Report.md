# MCP-AUTH-1a — OAuth Authorization and Lifecycle Closure

> Rama `feature/mcp-auth-1-native-oauth`, baseline `a53ae58b`. Sin gestor paralelo, sin dependencias nuevas, sin autenticar en nombre del propietario, sin gasto, sin cambios de visibilidad del repo, sin habilitar Pages, sin merge ni empaquetado. Detenido en **MCP-AUTH-1a — Owner Interactive Authentication Acceptance Gate**.

## A. Allowlist obligatoria por herramienta

`toolAllowed()` corregido: en conectores autenticados, `authorizedTools` ausente o vacío **deniega todo**; ningún modo de exposición lo sustituye (`readOnly`/`all` solo acotan además). Las anotaciones remotas (`readOnlyHint`…) son declaraciones no confiables: filtran la exposición inicial pero nunca autorizan. Los conectores sin OAuth conservan su comportamiento legado. La autorización se verifica al descubrir, **antes** de invocar y **otra vez tras establecer la conexión** asíncrona (relectura de la configuración vigente); revocar un permiso con un turno activo produce error de autorización preciso en la siguiente invocación (verificado). Las importaciones JSON/DXT normalizan los remotos autenticados a exposición OFF con allowlist vacía: importar nunca concede herramientas sin revisión del propietario.

## B. Operaciones consecuentes

Autenticación ≠ autorización de gasto. Una herramienta remota solo ejecuta si el propietario la incluyó explícitamente en la allowlist de ese conector (esa inclusión es la autorización de operación para esa herramienta concreta); no hay clasificación genérica confiable de operaciones remotas, así que el defecto es cerrado: sin allowlist no hay ejecución posible, y ninguna anotación («gratis», «readOnly») reduce ese requisito. Los controles nativos de producción (solicitud completa + topes, gates ELV-1) quedan intactos y no son alcanzados por credenciales MCP. En la suite, `fixture_delete` (con `readOnlyHint: true` mentiroso) y `fixture_generate` **nunca** fueron invocadas.

## C. Scopes: hallazgo y corrección

Inspección del SDK 2.0.0 instalado: `determineScope()` pide, cuando no hay scope explícito, **todos** los `scopes_supported` del PRM (en ElevenLabs: los 13, incluidos `image_video_generation` y `flows`), y puede añadir `offline_access`. Eso contradice el mínimo privilegio. Corrección: el flujo interactivo se orquesta ahora con primitivas del SDK (`discoverOAuthServerInfo`, `registerClient`/`startAuthorization`, `exchangeAuthorization`) en lugar de `auth()`:

- Con scopes configurados por el propietario: se piden exactamente esos.
- Sin scopes configurados: la petición de autorización **no lleva `scope`** (provider-managed): lo concedido lo decide el AS en su pantalla de consentimiento. Verificado en fixture: la authorize URL no contiene `scope`, y los `grantedScopes` reales del token quedan registrados y visibles en la tarjeta.
- Sin step-up automático: el transporte usa `onInsufficientScope: "throw"`; un 403 `insufficient_scope` pasa el conector a estado `scopeRequired` (con re-consentimiento manual, sin ampliación silenciosa).

Limitación documentada (ElevenLabs): su PRM no expone un conjunto granular de solo lectura; los scopes son gruesos (p. ej. `user_read`, `convai_write`, `flows`…). La restricción efectiva en la app sigue siendo la allowlist por herramienta (OFF por defecto), no el scope. No se inventó ningún nombre de scope específico: los únicos nombres usados en pruebas son los del fixture local y los configurados por el propietario.

## D. Ciclo de vida y cancelación

La sesión ya no se elimina al recibir el callback: el listener se cierra pero la sesión sigue registrada y cancelable durante el intercambio; un flag de cancelación + identidad de sesión impiden que operaciones obsoletas guarden credenciales. Cobertura verificada: cancelar durante el intercambio, desconectar durante el intercambio, identidad cambiada (URL nueva ⇒ credenciales ligadas invalidadas), sesión anterior superada por un login nuevo (su listener ya no responde), refresh tardío tras desconexión (secuencia antitumba en el almacén), timeout de sesión acotado (configurable `TOONFLOW_MCP_OAUTH_SESSION_TIMEOUT_MS`, 1 s–10 min), colisión de puerto fijo con error accionable rápido (`TOONFLOW_MCP_OAUTH_CALLBACK_PORT`), y mensaje del navegador ya neutro («Returning to ToonFlow…») sin afirmar éxito antes del intercambio.

## E. Aislamiento y persistencia de credenciales

Almacén AES-256-GCM conservado, ahora con: binding a `(servidor, emisor, recurso)` verificado antes de cada reutilización; fichero de almacén restringido a 0600 si quedó abierto; invalidación independiente correcta (`discovery` solo limpia discoveryState; `client` limpia cliente **y** tokens ligados; `tokens` solo tokens; `verifier` solo PKCE); fallos de borrado/persistencia **no silenciosos** (la desconexión falla visible y la credencial permanece intacta, con rollback de caché y secuencia). HTTPS obligatorio para conectores OAuth remotos (el esquema lo rechaza salvo loopback explícito, usado solo por fixtures locales). Verificado: ni el almacén en disco, ni el listado, ni los errores contienen tokens en claro.

## F. Revocación

El endpoint de revocación sale del discovery validado (PRM → metadata del AS) o del capturado en el login. La desconexión distingue y devuelve ambos resultados: `revokedRemotely` y `localDeleted`; la UI muestra «desconectado y revocado» vs «credenciales locales eliminadas; revocación remota no confirmada». El borrado local es efectivo aunque la revocación remota falle (verificado con AS devolviendo 500), y la reconexión posterior exige autorización fresca (sin tokens ⇒ rechazo accionable inmediato, sin baile interactivo desde el agente).

## G. Publicación CIMD y callback

Preparado el contenido mínimo publicable: directorio raíz `oauth/` con **solo** `client-metadata.json` (sin el resto de la documentación del repo), listo para ser raíz de la rama `gh-pages` o para servirse si Pages se activa sobre esa raíz. No se habilitó Pages ni se cambió visibilidad. El documento anuncia el puerto fijo **39217** para la cualificación CIMD controlada inicial; el código por defecto escucha en puerto efímero (el AS debe aceptar loopback efímero según RFC 8252; si no, basta fijar `TOONFLOW_MCP_OAUTH_CALLBACK_PORT=39217`). Endpoint correcto único en las instrucciones: `https://api.eelevenlabs.io/v1/mcp`.

**Procedimiento de publicación propuesto (para el propietario, cuando autorice):**

1. Crear rama `gh-pages` conteniendo solo `oauth/client-metadata.json` en su raíz (p. ej. `git checkout --orphan gh-pages`, copiar ese fichero a `oauth/client-metadata.json`, commit y push).
2. Settings → Pages → desplegar desde rama `gh-pages`, raíz.
3. Verificar `https://gastroam.github.io/Toonflow-app/oauth/client-metadata.json` (200 y `client_id` idéntico a la URL).
   Alternativa: Pages desde `/docs` (expondría toda la carpeta de documentación; no recomendada).

## H. Cualificación persistente

Conflicto normativo declarado: `AGENTS.md` prohíbe añadir módulos de prueba/frameworks al proyecto y el repo no tiene infraestructura de tests en sus paquetes; por tanto la suite se mantiene durable fuera del árbol (mismo patrón persistente de las fases anteriores), en `/tmp/opencode/mcpauth-residual/` (`qual.ts` + `qual2.ts` + logs), con los escenarios 1a intactos y ejecutables en cualquier momento. Si el propietario levanta la restricción, ambos ficheros se vendorizan tal cual.

Resultados (fixtures locales, sin cuentas reales ni gasto):

- `qual.ts` (MCP-AUTH-1): **17/17 PASS** — sin cambios de expectativas.
- `qual2.ts` (MCP-AUTH-1a): **40/40 PASS** — HTTP no-loopback rechazado; CIMD sin DCR con `client_id` = URL del documento; DCR cuando el AS no soporta CIMD; provider-managed sin `scope` en la petición y con `scopesSupported` presentados; scope explícito exacto; allowlist ausente/vacía deniega todo; anotaciones no confiables ignoradas para autorizar; revocación en turno activo; importación sin concesiones; `insufficient_scope` ⇒ `scopeRequired`; refresh tras caducar access con **rotación** de refresh persistida; refresh fallido deniega; cancelación y desconexión durante el intercambio sin resurrección; identidad de conector; sesión obsoleta; `state` e `iss` inválidos sin intercambio; timeout; colisión de puerto; revocación remota 500 con borrado local efectivo; fallo de borrado local visible con credencial intacta; redacción; legado stdio/SSE/headers por esquema y conexión.

## I. Interfaz de escritorio

Verificada por tipos y por la suite a nivel de manager/rutas (la GUI de Electrobun no es conducible desde este entorno: la pulsación real queda para la aceptación del propietario). Cubierto en UI: creación OAuth (método/scopes/CIMD/exposición), apertura del navegador solo tras clic (puente existente), estado pendiente con polling, cancelación, presentación de scopes solicitados al iniciar y concedidos en la tarjeta, descubrimiento sin exposición, autorización por herramienta con checkboxes, desconexión con resultado distinguido, y textos nuevos registrados en los locales `en`/`es` (45 claves nuevas; el resto de idiomas usa su fallback habitual, igual que el resto del panel).

**Instrucciones finales para el login real del propietario** (solo cuando autorice publicar el CIMD):

1. Publicar según §G y verificar la URL del documento.
2. Añadir conector: nombre «ElevenLabs», URL `https://api.eelevenlabs.io/v1/mcp`, método OAuth, scopes en blanco, exposición OFF.
3. «浏览器登录» → completar el consentimiento en ElevenLabs (cuenta/workspace; revisar los permisos que liste la pantalla) → la tarjeta debe pasar a «已登录（OAuth）» mostrando el alcance concedido real.
4. Si el AS rechaza el redirect efímero: relanzar la app con `TOONFLOW_MCP_OAUTH_CALLBACK_PORT=39217` y repetir (el documento ya anuncia ese puerto).
5. «测试连接» para descubrir herramientas **sin exponerlas**; autorizar una a una solo las que decida, empezando por ninguna de generación.

## Rollback

Revert del commit: la capacidad queda detrás de `auth` opcional y los conectores legados no cambian. El almacén (`mcpOAuth.json`/`mcpOAuth.key`) es borrable sin tocar `conf`. Sin migraciones.

## Detenido en

**MCP-AUTH-1a — Owner Interactive Authentication Acceptance Gate.** Autorización por herramienta obligatoria, scopes sin invención ni ampliación automática, ciclo de vida cancelable de principio a fin, credenciales ligadas y revocación distinguida, CIMD preparado sin publicar, y 57 aserciones de regresión en verde (17 + 40). La aceptación interactiva (publicación CIMD + login real) espera tu autorización expresa. Sin gasto, sin merge ni empaquetado.
