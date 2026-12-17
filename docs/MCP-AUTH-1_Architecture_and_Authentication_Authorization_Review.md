# MCP-AUTH-1 — Architecture and Authentication Authorization Review

> Rama `feature/mcp-auth-1-native-oauth` desde master `38ff450e48c1ae46759b4ec0d55d2071e5ba4bfa`. Fase única: revisión de arquitectura y compatibilidad. **Sin implementación, sin merge, sin empaquetado, sin credenciales creadas, sin gasto.** La autorización interactiva en vivo la ejecuta el propietario cuando se apruebe la fase siguiente.

## Resumen ejecutivo

- El conector MCP actual no tiene OAuth: `packages/mcp/src/client.ts` crea los transportes HTTP/SSE solo con `requestInit.headers` estáticos. El error del propietario (`OAuth bearer token required for the hosted MCP`) se reproduce en vivo con un `initialize` sin token (abajo).
- El SDK instalado ya es el correcto: `@modelcontextprotocol/client@2.0.0` exacto (bun.lock) trae la superficie OAuth completa (`OAuthClientProvider`, `auth()`, discovery RFC 8414/9728, PKCE, `registerClient`, refresh, revocación). **No hace falta dependencia nueva.**
- ElevenLabs (verificado en vivo, solo GET públicos de discovery): AS `https://api.us.elevenlabs.io` con `client_id_metadata_document_supported: true`, **sin `registration_endpoint`** → no hay DCR; PKCE `S256` único; grants `authorization_code` + `refresh_token`; `token_endpoint_auth_methods_supported: ["none","client_secret_post","private_key_jwt"]`; endpoint de revocación presente; `authorization_response_iss_parameter_supported: true`.
- Consecuencia: el único camino sin pre-registro ajeno es **CIMD**, y CIMD exige hospedar el documento de metadatos del cliente en una **URL HTTPS pública** (`client_id` = esa URL). Esa URL es un activo de despliegue del proyecto (propiedad del propietario del fork), no algo que la app pueda inventarse en tiempo de ejecución. **Esta es la decisión que bloquea la implementación.**
- Upstream (`HBAI-Ltd/Toonflow-app@28b90183`) usa el mismo SDK 2.0.0 y su `client.ts` tampoco pasa `authProvider`: la capacidad no existe ni en el fork ni en upstream; no hay implementación upstream que comparar ni portar.

## A. Auditoría de la arquitectura MCP actual

| Pieza | Estado |
|---|---|
| `packages/mcp/src/client.ts` | `connectMcpServer(server)`: stdio → `StdioClientTransport`; sse/http → transportes con solo `requestInit: { headers }`. Sin `authProvider`, sin manejo de 401 como auth (el 401 cae como error genérico de conexión, redactado por `getMcpError`). Esquema `mcpServerSchema`: `stdio {command,args,env,cwd}` o `http/sse {url,headers}`. `Client({name:"toonflow",version:"0.0.0"})`, timeout 15 s. |
| `packages/mcp/package.json` | `@modelcontextprotocol/client` y `/core` **`^2.0.0`**; versión exacta instalada **2.0.0** (bun.lock, entrada con sha512). Dependencias del SDK client: `jose`, `pkce-challenge` (OAuth/PKCE ya transitivamente presentes). |
| `apps/server/src/utils/mcp/servers.ts` | Gestor único existente (no hay otro): conexiones cacheadas por revisión de configuración (`connections` Map), estados `connected/error`, `listMcpServers()` desde `conf`, guardado con validación, importación JSON/DXT con lista blanca de campos, cierre al guardar/quitar/cambiar. `createMcpAgentTools()` expone **todas** las herramientas de cada servidor habilitado al agente (única excepción conductual: guideline de texto para Google Flow `--no-spend`). Sin estados de autenticación. |
| `apps/server/src/routes/mcp/servers/` | Una interfaz por archivo (`list, save, remove, setEnabled, test, importJson, importDxt, inspectDxt`), todas tras `isLocalWorkspaceRequest` (salvo `list`, que recorta campos si no puede gestionar). `test` conecta y lista herramientas sin persistir. |
| `apps/web/.../mcpServers.vue` | Editor con transporte (stdio/http/sse), URL, headers JSON en «más ajustes», botón «测试连接» (test conexión) con lista de herramientas, habilitar/eliminar. Sin campo de autenticación, sin estados OAuth. Textos literales en chino (deuda i18n preexistente en este panel). |
| Persistencia | `conf` (`settings.json`, `configFileMode 0o600`): `mcpServers: SavedMcpServer[]`. Los headers/secrets actuales ya viven ahí en claro dentro del fichero 0600 (igual que las claves de proveedores en `mediaProviderConfigs`). |
| Superficie SDK 2.0.0 (verificada en los `.d.mts` instalados) | `OAuthClientProvider` completo: `redirectUrl`, `clientMetadataUrl` (CIMD), `clientMetadata`, `state()`, `clientInformation()/saveClientInformation()`, `tokens()/saveTokens()` **por emisor** (`ctx.issuer`, SEP-2352), `redirectToAuthorization(url)`, `saveCodeVerifier()/codeVerifier()`, `invalidateCredentials(scope)`, `validateResourceURL()`, `prepareTokenRequest()`. Función `auth(provider, options) → 'AUTHORIZED' \| 'REDIRECT'`; `refreshAuthorization`, `registerClient`, `discoverOAuthProtectedResourceMetadata`, `discoverOAuthServerInfo`, `exchangeAuthorization`, `startAuthorization`, `validateAuthorizationResponseIssuer`. Transportes HTTP y SSE aceptan `authProvider`; sin provider-interactivo, un 401 lanza `UnauthorizedError`. El SDK ejecuta el discovery completo (PRM → AS metadata → registro/CIMD → PKCE → redirect → intercambio → refresh) si el provider persiste por emisor. |

### Mecanismos existentes reutilizables (escritorio)

| Necesidad | Mecanismo actual | Reuso para OAuth |
|---|---|---|
| Abrir el navegador del sistema | Web: `window.open` interceptado por el host Electrobun → `Utils.openExternal` (desktop, `openLink`); también mensaje `__electrobunSendToHost({type:"openExternal"})`. El servidor **no** abre navegadores por sí mismo. | El flujo lo inicia un clic del propietario en la UI; la ruta devuelve la authorization URL y el frontend la abre por el puente existente. Nunca desde una invocación de herramienta del agente. En servidor sin desktop: URL visible/copiable. |
| Callback / deep link | Esquema propio `toonflow://` registrado (Electrobun `open-url`, cola de instalaciones, `parseInstallUrl` estricto). Servidor Express local en `127.0.0.1:<puerto>` (3000 por defecto) con rutas `/api/...`. | Dos vías posibles (ver diseño): loopback HTTP dedicado durante el flujo, o subruta `toonflow://oauth/callback?code&state&iss` encolada como las instalaciones. El loopback es la recomendación BCP para apps nativas y la que usan los ejemplos del SDK. |
| Almacenamiento seguro de secretos | `conf` 0600 en claro (precedente: headers MCP, claves de proveedores); patrón AES-GCM con clave 0600 en `packages/multiTenant/models/secret.ts` (`createModelSecret().seal/open`, clave por fichero o env, `writeAtomic` exclusivo). | Propuesta: almacén host-side separado del exportable, sellado AES-GCM con el patrón existente (clave propia `mcpOAuth.key` 0600 en el directorio de datos), indexado por `(serverId, issuer)`. No reutilizar el secreto multiinquilino (acoplaría dominios). |
| Autorización local para gestionar | `isLocalWorkspaceRequest` en todas las rutas de gestión MCP; `list` recorta a `id,name,transport,enabled,status,toolCount` para no gestores. | Las rutas OAuth nuevas heredan exactamente ese gate. Tokens jamás en la respuesta de `list`, ni para gestores: solo estado (`authStatus`, scopes concedidos si el AS los devuelve, expiraciones). |
| i18n | Plantillas `t\`\`` en servidor extraídas a `packages/i18n` (`bun run extract`); web usa `@toonflow/i18n/vue` en partes. | Mensajes nuevos con `t\`\`` en servidor y `translate` en web; la extracción cubre es/en (y el resto de locales del pipeline existente). |
| Login interactivo previo | Ninguno en la app: Google Flow se autentica con herramienta externa (`gflow` con perfil propio del propietario); los proveedores de medios usan API key host-side (gate ELV-1). | No hay precedente de callback OAuth que extender: se construye dentro del conector MCP existente, sin gestor paralelo. |

### Comparación con upstream

`HBAI-Ltd/Toonflow-app@28b90183`: mismo `@modelcontextprotocol/client@^2.0.0`; `packages/mcp/src/client.ts` idéntico en `connectMcpServer` (sin `authProvider`). El diff fork↔upstream en el área MCP se concentra en `apps/server/src/utils/mcp/servers.ts` (+42 líneas: guideline Google Flow y ajustes LATAM). **Conclusión: OAuth no existe en upstream; no hay nada que portar. La implementación será propia del fork, sobre el SDK ya instalado.**

## B. Compatibilidad oficial (especificación y ElevenLabs en vivo)

Fuentes: docs oficiales de ElevenLabs (MCP server y Hosted MCP), especificación MCP 2026-07-28 (`authorization`, `client-registration`), docs del SDK TS v2 (`clients/oauth`), y sondeos GET públicos de discovery (sin credenciales, sin llamadas facturables, sin tools).

**Evidencia en vivo (2026-12-17):**

```json
// GET https://api.elevenlabs.io/.well-known/oauth-protected-resource/v1/mcp
{ "resource": "https://api.elevenlabs.io/v1/mcp",
  "authorization_servers": ["https://api.us.elevenlabs.io"],
  "scopes_supported": ["convai_read","convai_write","text_to_speech","speech_history_read","flows","image_video_generation","voice_generation","ads_read","ads_write","user_read","pronunciation_dictionaries_read","pronunciation_dictionaries_write","webhooks_write"],
  "bearer_methods_supported": ["header"] }

// GET https://api.us.elevenlabs.io/.well-known/oauth-authorization-server
{ "issuer": "https://api.us.elevenlabs.io",
  "authorization_endpoint": "https://elevenlabs.io/app/oauth/authorize",
  "token_endpoint": "https://api.us.elevenlabs.io/v1/oauth/token",
  "revocation_endpoint": "https://api.us.elevenlabs.io/v1/oauth/revoke",
  "response_types_supported": ["code"],
  "grant_types_supported": ["authorization_code","refresh_token"],
  "code_challenge_methods_supported": ["S256"],
  "token_endpoint_auth_methods_supported": ["none","client_secret_post","private_key_jwt"],
  "authorization_response_iss_parameter_supported": true,
  "client_id_metadata_document_supported": true }
```

- Sin token: `POST /v1/mcp initialize` → **401** `WWW-Authenticate: Bearer resource_metadata="https://api.elevenlabs.io/.well-known/oauth-protected-resource"` y cuerpo `{"detail":"OAuth bearer token required for the hosted MCP."}`. Es exactamente el error reportado por el propietario. Nótese: el challenge **no** trae `scope` → la estrategia de scopes manda pedir el mínimo necesario (ver §G: no pedir scopes de generación por defecto).
- OIDC Discovery en el AS (`/.well-known/openid-configuration`) → 404: solo RFC 8414. El SDK del cliente soporta ambas vías; aquí manda 8414.
- Registro de cliente: **CIMD sí** (`client_id_metadata_document_supported`), **DCR no** (no hay `registration_endpoint`; la spec 2026-07-28 además depreca DCR a favor de CIMD). Pre-registro: no existe client_id público legítimo de la app que podamos usar; la spec prohíbe suplantar el de otra aplicación. Las docs de ElevenLabs lo confirman («No client registration is needed for clients that support hosted client metadata (CIMD)»; en Claude se detecta «Anthropic's hosted client metadata», es decir, Anthropic hospeda el suyo).
- PKCE: solo `S256`. Recurso/audiencia: `resource` = `https://api.elevenlabs.io/v1/mcp` (RFC 8707, el SDK lo deriva del PRM). Refresh: grant presente; el cliente debe persistir refresh y usar `refreshAuthorization` (el SDK lo hace vía provider). Revocación: endpoint presente (`/v1/oauth/revoke`, método `none` aplicable a cliente público).

### El requisito de despliegue CIMD (decisión del propietario)

CIMD exige un documento JSON **público por HTTPS** cuya URL sea exactamente el `client_id`, con al menos `{client_id, client_name, redirect_uris}`. Para una app distribuida, ese documento lo hospeda el proyecto, no cada instalación. Opciones legítimas:

1. **Página estática del repo** (p. ej. `https://gastroam.github.io/Toonflow-app/oauth/client-metadata.json` vía GitHub Pages, si se habilita): coste cero, versionado con el repo; requiere habilitar Pages en el repo del fork (decisión de infraestructura del propietario; el dominio `api.toonflow.net` de upstream **no** es del fork y no puede asumirse).
2. Cualquier HTTPS estático bajo control del proyecto (dominio propio del fork/LATAM si existe).

Segunda incógnita que solo resuelve la prueba en vivo del propietario: si el AS de ElevenLabs acepta `redirect_uris` loopback con **puerto efímero** (`http://127.0.0.1:<puerto>/callback`, permitido por el BCP de apps nativas RFC 8252 §7.3 cuando el AS lo soporta) o exige coincidencia exacta con un puerto fijo registrado en el documento. El diseño contempla ambas (ver §C), pero la elección final depende de esa comprobación; no se asume.

## C. Diseño del conector nativo (propuesta, sin implementar)

Extender el gestor existente; ningún manager paralelo, ningún código ElevenLabs-específico en el conector.

**Configuración (retrocompatible, aditiva).** En la rama http/sse del esquema se añade un campo opcional:

```ts
auth: z.object({
  type: z.literal("oauth"),
  clientMetadataUrl: z.url().optional(),   // CIMD del proyecto; si el AS no lo soporta, error claro
  scopes: z.array(z.string()).max(32).optional(), // mínimo; por defecto: ninguno/«user_read»
}).optional()
```

Sin `auth` → comportamiento actual intacto (sin cabecera, o con headers estáticos). Con `auth.type === "oauth"` → el transporte recibe un `OAuthClientProvider` host-side persistente. `auth` y los headers son mutuamente excluyentes en la validación (evita que un token OAuth y un header compitan). stdio queda fuera de OAuth (la spec lo excluye; credenciales por entorno, como hoy).

**Provider host-side** (en `apps/server/src/utils/mcp/`, junto al gestor; el paquete `@toonflow/mcp/client` solo acepta el provider ya construido):

- `redirectUrl`: URL loopback de la sesión de autorización en curso (ver abajo).
- `clientMetadata`: `{ client_name: "ToonFlow", redirect_uris: [...], grant_types: ["authorization_code","refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none", application_type: "native" }`; `clientMetadataUrl` = URL pública aprobada (decisión §B). Sin `client_secret` (cliente público; el AS acepta `none`).
- `clientInformation()/tokens()/save*()` leen/escriben el almacén sellado por `(serverId, issuer)`; nunca en `conf.mcpServers`, nunca en el JSON exportable/importable (la importación rechaza campos desconocidos: `auth` entrará en la lista blanca sin credenciales).
- `redirectToAuthorization(url)`: **no** abre navegador por sí solo en invocaciones del agente. Registra la authorization URL en la sesión OAuth pendiente; el frontend la abre tras el clic explícito del propietario (puente `openExternal` existente). Si no hay sesión interactiva pendiente, `auth()` devuelve `REDIRECT` y la conexión marca estado `authRequired` sin lanzar nada.
- `invalidateCredentials(scope)`: borra del almacén según alcance (el SDK lo invoca ante credenciales rechazadas); marca estado `expired/revoked` para la UI.
- `validateResourceURL`: delega en el `resource` del PRM cacheado por servidor; rechaza cualquier divergencia (anti-confused-deputy).

**Sesión de autorización (corta, de un solo uso).** Al pulsar «Iniciar sesión»: se genera `{sessionId, state, codeVerifier(ref), issuer esperado, resource, expiresAt ≤ 10 min}`, se arranca el discovery (`auth()` primer tramo), se persiste solo en memoria del proceso + verifier sellado temporal, y se abre el navegador. Callback: validación de `state` (constante, un solo uso), `iss` contra el emisor registrado (RFC 9207, comparación exacta de cadena), `code` presente una sola vez; intercambio mediante el SDK; al completar, se invalida la sesión y se cierra el listener. Cancelación: la UI cancela la sesión (listener abajo, verifier borrado). Concurrencia: una sesión por servidor; un segundo intento reemplaza/cancela el anterior con estado visible. Reinicio de la app: las sesiones en memoria mueren (el verifier temporal se pierde: el flujo simplemente caduca); los tokens persistentes sobreviven sellados.

**Callback loopback.** Listener HTTP efímero en `127.0.0.1` (solo `127.0.0.1`, solo durante la sesión, solo rutas `/callback` exactas, `Connection: close`, respuesta mínima «puedes cerrar esta pestaña»). Puerto: efímero si el AS acepta puerto variable (comprobar en vivo); si no, puerto fijo documentado en el CIMD. Alternativa de reserva: `toonflow://oauth/callback?...` por el protocolo ya registrado, con la misma validación; se prefiere loopback (los documentos CIMD de ejemplo y el SDK asumen loopback; el esquema propio lo puede reclamar cualquier app local, mitigado por state+PKCE pero menos limpio).

**Estados de conexión.** Se amplía `ServerState` con `authStatus: "none" | "required" | "pending" | "connected" | "expired" | "revoked" | "failed"` y `grantedScopes?` (solo si el token response los trae). Un 401 con provider OAuth dispara el camino `auth()`/refresh del SDK; un 401 sin OAuth-configurado se reporta como `authRequired` accionable («este servidor requiere OAuth; inicia sesión») **sin** reintentar con otro método ni tratarlo como incompatibilidad de transporte. `insufficient_scope` (403 del AS) → estado `scopeRequired` con los scopes del challenge; la UI ofrece re-consentir (step-up con unión de scopes, límite de reintentos); nunca auto-escala desde el agente.

## D. Experiencia de escritorio (propuesta)

En la tarjeta existente del servidor y en el editor, solo cuando `auth.type === "oauth"` (o cuando el test detecta challenge OAuth):

- Método de autenticación visible: `Sin autenticación / Cabecera estática / OAuth (navegador)`.
- Estado: «Requiere inicio de sesión» (tag), «Conectado (OAuth)» con scopes concedidos si constan, «Caducada — vuelve a iniciar sesión», «Revocada».
- Acciones: **Iniciar sesión con el navegador** (abre `openExternal`), **Cancelar autorización** (durante el flujo), **Reconectar**, **Desconectar** (revoca en el AS si hay endpoint + borra del almacén + cierra conexión), además de las actuales habilitar/editar/eliminar.
- Progreso: «Esperando autorización en el navegador…» con cancelación; nunca automático al abrir la app ni al guardar: solo por clic.
- Todos los textos nuevos vía i18n existente (`t\`\`` servidor / `translate` web). Sin claves ni tokens en la UI.

## E. Seguridad de credenciales (propuesta)

| Riesgo | Medida |
|---|---|
| Tokens en logs/contexto/herramientas/canvas/workspace | El almacén OAuth vive **solo** en el proceso servidor, sellado (AES-GCM, clave 0600 separada, patrón `multiTenant/models/secret.ts` generalizado a un módulo propio de credenciales MCP, no acoplado a multiinquilino). `getMcpError` ya redacta secretos de headers: se extiende la redacción a tokens OAuth y a `code`/verifier. `listMcpServers` jamás serializa credenciales (ni siquiera al gestor local). |
| Exportación/importación de conectores | El esquema importable no admite campos de credenciales; `auth` solo lleva `type/clientMetadataUrl/scopes`. Exportar un conector OAuth no filtra nada. |
| Fuga a otros endpoints/redirects | Tokens ligados a `(serverId, issuer, resource)`; el SDK solo los adjunta al transporte de ese servidor; `validateResourceURL` rechaza resources ajenos; sin forward en redirects ajenos (el transporte no sigue redirects cross-origin con el header: comportamiento del SDK + `requestInit` sin credenciales manuales). |
| Callback falso / CSRF local | `state` aleatorio de un solo uso comparado en tiempo constante; `iss` exacto; expiración corta; listener solo en loopback y solo durante la sesión; cualquier otra ruta del listener responde 404. |
| PKCE/códigos en disco | Verifier solo en memoria de la sesión (el provider lo guarda en el almacén temporal de sesión, no persistente); código de autorización de un solo uso, consumido al instante. |
| Ejecución nativa (NEX-1) | Nada de tokens en entornos de jobs: el almacén no se monta ni se pasa por env; las variables MCP existentes de stdio tampoco se alteran. |
| Borrado | Desconectar = revocación best-effort en el AS + borrado del almacén + invalidación de la conexión cacheada. Eliminar servidor = mismo borrado. |

## F. Ciclo de vida de conexión (propuesta)

| Evento | Comportamiento |
|---|---|
| Guardar servidor OAuth sin sesión | Se guarda la configuración; estado `authRequired`; la conexión del agente **no** toca red hasta que haya token o el propietario inicie sesión (evita 401 ruidosos en cada conversación; el gestor registra el estado y, como hoy con errores, informa sin romper otras herramientas). |
| Primera autorización | Discovery (PRM→AS) → CIMD (sin registro: el AS lee el documento público) → PKCE S256 → navegador → callback validado → intercambio → tokens sellados → conexión y `tools/list`. |
| Reconexión / reinicio de app | Tokens persistentes; el transporte adjunta el access token; si caduca, el SDK refresca con el refresh token (`refreshAuthorization`). Sin refresh válido → `expired`/`revoked`, se pide re-login por UI. |
| Step-up de scopes | 403 `insufficient_scope` → estado `scopeRequired`; re-consentimiento solo por clic; unión de scopes previos + desafiados; máximo 2 intentos por operación antes de error permanente visible. |
| Modificar URL/headers/auth | `saveMcpServer` ya cierra la conexión al cambiar la revisión; además se invalida el binding si cambia emisor/resource: credenciales de otro emisor no se reutilizan nunca (la spec lo exige). Cambiar solo el nombre no invalida tokens. |
| Deshabilitar / eliminar / apagar | Deshabilitar: no se conecta (tokens intactos). Eliminar: borra credenciales (revocación best-effort antes). Apagado: sesiones de autorización canceladas; conexiones cerradas por el camino actual (`closeMcpServers`). |
| Errores distinguibles | `authRequired` (401 sin token), `authFailed` (intercambio/callback rechazado), `scopeRequired` (403 insufficient_scope), error de conexión ordinario. Ninguno se degrada a otro método en silencio. |

## G. Preservación de producción (ELV-1 / REM-2)

- OAuth del MCP **no** autoriza gasto ni ejecución de herramientas: es solo acceso a la cuenta/workspace. Los gates existentes (solicitud completa + topes para generar, `TOONFLOW_ELEVENLABS_AUTHORIZED=1` y `maxBillableUnits` por operación en el proveedor nativo) quedan intactos y no se tocan. Las credenciales MCP **no** sirven para la REST nativa (distinto emisor/audiencia/alcance; la spec prohíbe aceptar tokens ajenos): no se reutilizan en `elevenLabs.ts`.
- **Auditoría de exposición actual (hallazgo):** `createMcpAgentTools()` expone hoy **todas** las herramientas de todo servidor habilitado, incluidas las de generación si un servidor autenticado las tuviera. Antes de habilitar un MCP remoto autenticado hay que añadir control de exposición por servidor: propuesta mínima y aditiva — `toolExposure: "off" | "readOnly" | "all"` por servidor (defecto al crear un servidor OAuth: `readOnly` con lista de herramientas de solo lectura descubiertas por `test`, o directamente `off` hasta que el propietario lo active; nunca `all` por defecto para transporte remoto). Las herramientas de las categorías `.agent` de ElevenLabs (gestión de agentes, borrados, despliegues) y de generación quedan tras esa activación explícita, y aun así toda generación sigue rigiéndose por la solicitud completa de ToonFlow.
- Cookies/dominios: los enlaces de ficheros generados que devuelva la herramienta (`elevenlabsusercontent.com`, firmados ~2 h) son datos de contenido, no credenciales; no se persisten como secretos ni se adjuntan a peticiones sin la autorización de consumo correspondiente si hubiera que descargarlos.
- No se sustituye el proveedor nativo ElevenLabs, los perfiles de voz, las sesiones de diálogo, los TimingDocument ni Soundtrack: este trabajo es solo el conector MCP.

## H. Plan de cualificación (para la fase de implementación; sin ejecutar ahora)

Conforme a AGENTS.md (sin módulos de prueba en el repo; scripts durables fuera del árbol, fixtures y directorios temporales fuera del repo):

1. Compatibilidad sin autenticación: stdio (Google Flow `--no-spend`) y HTTP abierto sin cambios de comportamiento.
2. Headers estáticos: servidor con `Authorization` manual sigue conectando; OAuth y headers no coexisten.
3. Discovery OAuth: fixture local (PRM/AS falsos en loopback) → el cliente deriva issuer/endpoints/resource sin red externa.
4. Inicio de autorización en navegador: la URL lleva PKCE S256, `state`, `resource`, scopes mínimos; se abre solo tras clic.
5. Validación de callback: state erróneo, `iss` distinto, código repetido y callback fuera de sesión → rechazo sin intercambio.
6. Cancelación y expiración de sesión: cancelación por UI y caducidad de 10 min destruyen verifier y listener.
7. Intercambio y almacenamiento: tokens sellados por `(serverId, issuer)`; nada en `conf` exportable ni en logs (redacción verificada).
8. Reconexión y refresh: access token caducado con refresh válido → refresh transparente; sin refresh → estado `expired`.
9. Revocación y desconexión: Desconectar revoca/borra; el siguiente uso vuelve a `authRequired`.
10. Aislamiento y redacción: tokens no aparecen en agente, canvas, workspace, errores ni entornos NEX-1; un token de un servidor no se envía a otro.
11. Reinicio de aplicación: tokens persistentes sobreviven; sesiones en curso no.
12. Compatibilidad Google Flow MCP: la guideline `--no-spend` y el comportamiento stdio intactos.
13. **Autenticación ElevenLabs en vivo (propietario, GUI):** conectar `https://api.elevenlabs.io/v1/mcp`, completar el consentimiento en su cuenta/workspace, puerto loopback aceptado o fijo según el AS.
14. Descubrimiento de herramientas en solo lectura: `tools/list` sin ninguna generación; exposición por defecto bloqueada para generación/gestión destructiva hasta activación explícita.

**Rollback:** la capacidad es aditiva y detrás de `auth` opcional. Revertir = retirar el campo del esquema/proveedor y las rutas nuevas; los servidores existentes guardados sin `auth` no se ven afectados. El almacén sellado es borrable sin tocar `conf`. Sin migraciones destructivas (prohibidas además por las normas del repo).

## Evaluación de dependencias

Ninguna nueva. `@modelcontextprotocol/client@2.0.0` ya incluye discovery, PKCE (`pkce-challenge`), JWT (`jose`) y la máquina OAuth completa; `packages/multiTenant` aporta el patrón de sellado (se reutiliza el patrón, no el módulo acoplado); `crypto` de Node cubre state/verifier. Actualizar el SDK no es necesario para esta fase (la 2.0.0 instalada es la que trae CIMD); cualquier bump futuro sería una decisión separada con su propia cualificación.

## Decisiones que se solicitan al propietario (bloqueantes para implementar)

1. **URL pública del documento CIMD** del proyecto (¿GitHub Pages del repo del fork u otro HTTPS bajo su control?). Sin ella, ElevenLabs no puede validar al cliente: es el requisito de despliegue legítimo del protocolo.
2. **Puerto loopback**: ¿efímero (si el AS lo acepta, se comprueba en la primera prueba en vivo) o fijo registrado en el CIMD?
3. **Scopes por defecto**: propuesta mínima sin scopes de generación (como mucho `user_read` si el AS lo requiere para `tools/list`; si el AS exige scopes en el request, se piden solo los de lectura necesarios y el propietario ve la lista en el consentimiento).
4. **Exposición de herramientas por defecto** para servidores OAuth remotos: `off` hasta activación explícita (propuesta) frente a `readOnly`.

## Detenido en

**MCP-AUTH-1 — Architecture and Authentication Authorization Review.** Compatibilidad establecida: CIMD hospedado por el proyecto como único camino de registro ante ElevenLabs (sin DCR en su AS, verificado en vivo), SDK 2.0.0 suficiente sin dependencias nuevas, y diseño acotado al conector existente con credenciales selladas host-side y exposición de herramientas bloqueada por defecto. No se implementa hasta aprobar las cuatro decisiones anteriores. Sin merge, empaquetado, credenciales ni gasto.
