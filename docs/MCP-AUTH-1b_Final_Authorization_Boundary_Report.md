# MCP-AUTH-1b — Final Authorization Boundary and Interactive Qualification

> Rama `feature/mcp-auth-1-native-oauth`, baseline `00639770`. Sin dependencias nuevas, sin gestor paralelo, sin autenticar en nombre del propietario, sin gasto, sin publicar infraestructura, sin merge ni empaquetado. Detenido en **MCP-AUTH-1b — Owner Interactive Authentication Acceptance Gate**.

## A. Separación acceso vs. operación (corrección del modelo)

La allowlist de 1a era acceso permanente a la herramienta; este cierre añade el segundo nivel que faltaba, sin framework de facturación nuevo:

- **Acceso (standing)**: `authorizedTools` — la herramienta puede listarse para el agente. Obligatoria y sin sustitutos (1a).
- **Operación (consecuente)**: `operationAuthorizedTools` — segunda lista explícita. Toda herramienta **no clasificable como solo lectura** (sin `readOnlyHint`, o con `destructiveHint`/`openWorldHint`) exige además estar en esta lista para ejecutarse; las herramientas ocultas por este filtro ni siquiera se exponen al agente.
- Las anotaciones remotas **no** son prueba de inocuidad: solo determinan el tier por defecto (fail-closed). Una herramienta mal anotada como `readOnlyHint` sigue dependiendo de tu revisión explícita en «Test connection» antes de autorizarla; y nada de esto convierte el login OAuth en autorización de gasto.
- Verificación en tres momentos: al crear las herramientas del agente, **antes** de invocar (error preciso si revocaste el tier a mitad de turno) y **otra vez tras conectar**. Las importaciones limpian ambas listas.
- Una sesión de solo autenticación con exposición OFF sigue siendo posible y es el punto de partida recomendado.

## B. Binding criptográfico y ciclo atómico

- `resource` es ahora **obligatorio** para reutilizar: binding ausente o distinto ⇒ sin tokens (fail-closed); verificado manipulando la entrada (resource distinto y ausente ⇒ denegado; restaurado ⇒ reutilizable).
- La propiedad de secuencia se verifica **dentro** de la operación serializada del almacén (`saveMcpOAuthEntry(..., expectedSeq)` comprueba la secuencia antitumba dentro de la cola), además del chequeo previo en el provider: una escritura obsoleta encolada antes de una desconexión es rechazada al ejecutarse (verificado).
- Los fallos de borrado al cambiar identidad o al eliminar el conector ya no se silencian: la operación falla visible (500) con la credencial intacta y reintentable (verificado en 1a y conservado).
- `invalidateCredentials` ya no resucita entradas borradas concurrentemente (solo actúa si la entrada existe) y distingue los cuatro alcances.

## C. Revocación desde metadata validada

El endpoint de revocación procede únicamente de metadata de autorización validada por el SDK (en login se captura de la metadata ya validada por `discoverOAuthServerInfo`; en desconexión, si no está capturado, se re-descubre con validación de issuer). Si el issuer descubierto no coincide con el ligado a la credencial, **no se envía el token a ningún sitio** (verificado manipulando el issuer: revocación rechazada sin llamada al AS, borrado local efectivo). El resultado distingue `revokedRemotely` de `localDeleted` y la UI lo muestra. El estado del conector tras reinicio es exacto: el listado espera la carga del almacén (`primeMcpOAuthStore`) antes de serializar — verificado en subproceso fresco con los mismos datos (`connected` + scopes concedidos persisten).

## D. Evidencia de regresión (conservada y ampliada)

Las 57 aserciones previas se preservaron intactas y se re-ejecutaron sobre el código nuevo: **17/17** (`qual.ts`) y **40/40** (`qual2.ts`). Nueva suite `qual3.ts`: **20/20** (tier de operación y su revocación en turno activo, binding manipulado/ausente, escritura obsoleta rechazada dentro de la cola, revocación a issuer no verificado sin enviar el token, persistencia tras reinicio en subproceso). Total: **77 aserciones en verde**.

Evidencia archivada durablemente **fuera de `/tmp`** en `~/Desktop/ToonFlow-LATAM/incident-backups/mcp-auth-evidence-2026-12-17/` (suites + logs de esta corrida). Conflicto de política sin resolver (no se enmendó `AGENTS.md`): el repo prohíbe módulos de prueba en el árbol y no tiene infraestructura de tests en estos paquetes; la suite persiste fuera del repo, lista para vendorizar si el propietario lo autoriza. Verificaciones: **funcionales** = las tres suites sobre fixtures locales AS+MCP; **tipos** = `apps/server`, `packages/mcp`, `apps/web` en verde; **inspección de fuente** = la semántica de revalidación tras conectar y la no-sustitución del tier de operación por ningún modo de exposición.

## E. Preparación de publicación CIMD

`oauth/` en la raíz del repo contiene **únicamente** `client-metadata.json` (preparado para ser la raíz de una rama `gh-pages` dedicada; verificado: JSON válido, `client_id` == URL propuesta, puerto fijo documentado **39217**, `token_endpoint_auth_method: "none"`). No se creó ninguna rama de publicación ni se habilitó Pages. El código mantiene compatibilidad con puerto efímero (defecto) y con puerto fijo vía `TOONFLOW_MCP_OAUTH_CALLBACK_PORT=39217`. El endpoint de ElevenLabs quedó corregido en toda la documentación (`https://api.eelevenlabs.io/v1/mcp`; había una errata `eelevenlabs` en dos informes, ya subsanada).

**Publicación propuesta (cuando autorices):**

```bash
git checkout --orphan gh-pages
git rm -rf .            # en la rama temporal, sin tocar tu trabajo
mkdir -p oauth && cp oauth/client-metadata.json oauth/client-metadata.json  # desde la rama de trabajo
git add oauth/client-metadata.json && git commit -m "oauth: CIMD client metadata"
git push origin gh-pages
# Settings → Pages → Deploy from branch → gh-pages / (root)
curl -s https://gastroam.github.io/Toonflow-app/oauth/client-metadata.json
```

## F. Instrucciones exactas para tu sesión interactiva (solo autenticación)

1. Publica el CIMD (§E) y verifica la URL (200, mismo JSON).
2. Confirma el candidato en ejecución: `cat data/desktopRuntime.json` + `ps -p <pid> -o cmd` debe corresponder a esta rama/build.
3. Conector nuevo: nombre `ElevenLabs`, URL `https://api.eelevenlabs.io/v1/mcp`, método **OAuth**, scopes **en blanco** (sin invención: lo concedido lo decide la pantalla de consentimiento del AS y quedará visible como `grantedScopes`), exposición **OFF**.
4. «浏览器登录» en la tarjeta → completa el consentimiento en ElevenLabs (cuenta/workspace; revisa los permisos listados: ElevenLabs no ofrece scopes granulares de solo lectura, así que la pantalla puede mostrar permisos amplios de workspace — por eso la exposición sigue OFF y la allowlist vacía: el OAuth no expone nada por sí solo).
5. La tarjeta debe pasar a «已登录（OAuth）» mostrando el alcance concedido real.
6. «测试连接» para descubrir el inventario (sin exponerlo al agente). No marques ninguna herramienta; en particular ninguna de generación/gestión/destructivas.
7. Reinicia la app: la tarjeta debe seguir «signed in» con los mismos scopes (persistencia).
8. «断开»: debe reportar revocación en el servidor (o «revocación no confirmada» si el AS no responde, con el borrado local efectivo en cualquier caso).
9. Intenta reconectar/test sin login: debe exigir autorización fresca (error accionable, sin baile automático).

Si el AS rechaza el redirect efímero, relanza la app con `TOONFLOW_MCP_OAUTH_CALLBACK_PORT=39217` y repite desde el paso 4 (el documento ya anuncia ese puerto). Ningún paso realiza generaciones ni operaciones facturables.

## Rollback

Revert del commit: la capacidad sigue tras `auth` opcional; los conectores legados no cambian; el almacén es borrable sin tocar `conf`. Sin migraciones.

## Detenido en

**MCP-AUTH-1b — Owner Interactive Authentication Acceptance Gate.** Frontera final separada (acceso ≠ operación), binding y secuencia verificados dentro de la escritura serializada, revocación solo a AS validado, 77 aserciones en verde archivadas durablemente, CIMD preparado sin publicar y guión interactivo listo. La autenticación real con ElevenLabs la ejecuta el propietario. Sin gasto, sin merge ni empaquetado.
