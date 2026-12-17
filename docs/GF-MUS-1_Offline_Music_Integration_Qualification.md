# GF-MUS-1 — Offline Music Integration Qualification

> Gate MUS-B. Integración offline únicamente: **sin llamadas reales de generación, sin login automatizado, sin consumo de créditos, sin sustituir la instalación activa**.
> La generación musical queda **deshabilitada por defecto** y bloqueada hasta la autorización de acceso correspondiente.

## 1. Baseline gflow autorizada (persistente)

| Campo | Valor |
|---|---|
| Repositorio | `Gastroam/gflow-cli` |
| Rama | `feature/gfix-3-upstream-flow-music` |
| SHA exacto | `7c9e04f2554b2ad03bd6a7931e91dc788aee5bb0` |
| Copia persistente | `~/Desktop/ToonFlow-LATAM/gflow-reconciled/` (fuera de `/tmp`; working tree limpio) |
| Ancestros verificados | custom `6967165f…` ✅ · upstream `4bc97c4c…` ✅ |
| Entorno | `uv sync --frozen --extra dev` reconstruido en la copia persistente |
| Ejecutable absoluto | `/home/aleks/Desktop/ToonFlow-LATAM/gflow-reconciled/.venv/bin/gflow` (versión efectiva 0.119.0) |
| Intactos | checkout original del propietario, instalación activa 0.118.0, perfiles personales |

## 2. Integración en ToonFlow (commit `b5408a1a`)

Reutiliza el adaptador existente `apps/server/src/utils/media/googleFlow.ts` (3 archivos: `googleFlow.ts`, `generation.ts`, `schemas.ts`). Sin activar `GFLOW_CLI_AGENT_CENTRIC_COMPOSER` ni tocar la selección de interfaz ni los controles de consumo.

- **Modelo**: `flow-music` (`type:"audio"`, modo texto) con reglas `seconds` (0.5–600, defecto 30), `musicMaxCredits` (obligatorio) y `allowPublicClips` (switch, defecto apagado). Separado del TTS: el modelo de música no usa voz/velocidad/tono/idioma; esos campos de otros proveedores no se ven afectados.
- **Autorización independiente**: `TOONFLOW_GFLOW_MUSIC_AUTHORIZED=1` (además del proveedor habilitado y local/no-MT). Sin ella, generación y catálogo quedan `locked` — verificado ejecutando la cualificación sin la variable.
- **Presupuesto separado**: créditos de música (fijos 5/canción = 60 tokens) con cap propio `musicMaxCredits`; dry-run previo obligatorio que debe estimar exactamente 5 y caber en el cap antes de la llamada real. El saldo/precios de vídeo no se mezclan (`getPrice` de audio devuelve unidad propia).
- **Consentimiento**: sin `allowPublicClips=true` explícito se rechaza siempre, también en dry-run.
- **Transporte**: `withGflowMcp` existente (`gflow mcp run`, `--no-spend` en lecturas/agentes — la herramienta ni se registra ahí), con **ejecutable y perfil independientes opcionales** (`musicCommand`, `musicProfile` en la configuración del proveedor; MUS29).
- **Plan seguro**: TOML construido en servidor en el staging de la tarea (prompt escapado, una pista `source="flow-music"`, confinamiento por `GFLOW_CLI_OUTPUT_DIR`).
- **Validación**: MP3 confinado al staging (sin symlinks, ≤100 MB), mime audio, ffprobe (stream de audio + duración) y duración coherente con lo pedido (±10 %/2 s); `manifest.json` obligatorio con `source="flow-music"` — la URL pública del manifest no se descarga ni se registra.
- **Recuperación**: `saveTaskData`/`resumeTask` extendidos a `mediaType:"audio"` vía staging+manifest; si el resultado no está staged se falla 409 **sin reenviar** (sin regeneración automática ni doble cargo). Coste desconocido: el cap se aplica sobre la estimación del dry-run y el resultado solo se acepta con manifiesto y archivo verificados.

## 3. Cualificación offline ejecutada

Sin red ni generación real: ejecutable `gflow` falso (servidor MCP stdio simulado en `/tmp`, fuera del repo) registrado como `musicCommand`, datos temporales fuera del repo, host desktop simulado. Resultados:

- Happy path (dry-run + llamada al falso): `1 asset audio/mpeg (12.943 bytes)` ✅
- Cap 4 < 5: rechazado ✅ · Sin consentimiento: rechazado ✅ · Sin cap de música: rechazado ✅ · Duración 601: rechazada ✅
- Sin `TOONFLOW_GFLOW_MUSIC_AUTHORIZED`: bloqueado por defecto ✅
- `getPrice` audio: `5 Flow Music credits/song` con unidad separada ✅
- `bun run typecheck` (server) ✅ · `bun run build` (raíz) ✅ exit 0

## 4. Matriz MUS01–MUS30

Leyenda: **E** = ejecutado offline · **S** = inspección estática · **P** = pendiente de prueba real (no declarado compatible).

| ID | Requisito | Estado | Evidencia |
|---|---|---|---|
| MUS01 | Inventario gflow activo | E+S | GF-MUS-0 §1 (0.118.0, ruta, uv tool) |
| MUS02 | Baseline reconciliada persistente | E | §1 (SHA, ancestros, frozen sync) |
| MUS03 | `auth login --music` disponible | E (help) | candidato reconciliado; login real **P** |
| MUS04 | `source="flow-music"` | E | fake MCP + tests upstream 126 |
| MUS05 | `gflow_generate_audio` MCP | E | contrato ejercido contra fake |
| MUS06 | Dry-run sin sesión/consumo | E | dry-run del proveedor antes de la llamada real |
| MUS07 | Validación de duración | E | 601 rechazado; rango 0.5–600 en código |
| MUS08 | Límite de créditos estimado | E | cap 4 rechazado; estimación exacta 5 exigida |
| MUS09 | Consentimiento URLs públicas | E | rechazo sin `allowPublicClips` |
| MUS10 | `--no-spend` excluye la herramienta | E+S | tests upstream `test_no_spend`; `withGflowMcp` sin cambios |
| MUS11 | Reutilización de `withGflowMcp` | E | fake MCP stdio real del adaptador |
| MUS12 | Ejecutable/perfil/home independientes | E | `musicCommand`/`musicProfile` ejercidos |
| MUS13 | Modelo lógico musical | S+E | modelo `flow-music` en catálogo |
| MUS14 | Plan TOML seguro confinado | E+S | plan en staging; escape TOML |
| MUS15 | Presupuesto musical separado | E | unidad y cap propios; precio separado |
| MUS16 | Validación MP3/manifest/duración/rutas | E | ffprobe + manifest en happy path |
| MUS17 | Recuperación de archivos | S | patrón staging/`resumeTask` espejo de vídeo; **P** en vivo |
| MUS18 | Consumo desconocido | S | estimación acotada + manifiesto verificable; nunca 0 |
| MUS19 | Cancelación | S | `AbortSignal` existente propagado al cliente MCP |
| MUS20 | Compatibilidad con nodo de audio | S | schema aditivo (`seconds`); reglas vía `generationSettings`; TTS intacto |
| MUS21 | Capacidades a workflows/skills | S | catálogo con readiness por modelo (música `locked` sin su gate) |
| MUS22 | Bloqueos locales preservados | E+S | deshabilitado por defecto verificado; gates intactos |
| MUS23 | Quick Flows → Projects preservado | E | suite GFIX-3.0: 3.387 passed en el mismo SHA |
| MUS24 | Variantes de selectores preservadas | E | fallback GFIX-1.2 cualificado en GFIX-3.0 |
| MUS25 | Interfaz/compositor sin regresiones | E | ídem (transports completos) |
| MUS26 | T2V/I2V/R2V | E (offline) | ídem; compatibilidad real **P** |
| MUS27 | Imágenes a resolución original | E (offline) | GFIX-2.1a + #2104 en la suite |
| MUS28 | Protecciones del agent-centric | S+E | sin cambios en esa superficie; suite en verde |
| MUS29 | Ejecutable experimental independiente | E | fake coexistente tipo `musicCommand`; persistente §1 |
| MUS30 | Sin regresiones Google Flow previas | S+E | diff limitado a audio aditivo; build/typecheck en verde |

Compatibilidad audiovisual **real**: no declarada — todo lo ejecutado es offline/simulado (MUS17, MUS26 reales pendientes de cuenta y autorización).

## 5. Estado

- Candidato ToonFlow: implementación `b5408a1a` + este informe. Candidato gflow: `7c9e04f2554b2ad03bd6a7931e91dc788aee5bb0` (persistente, §1).
- **Detenido en Gate MUS-B.** Sin generación real, sin login, sin consumo, sin merge/publicación, sin tocar CTX-1 RC1 (tag intacto en `2cdbddb8`). La habilitación en vivo requiere resolver la autorización de acceso a Flow Music y una orden expresa de generación acotada.

## 6. Addendum Gate MUS-B — cierre de evidencia (commit `141bbf38`)

Revisión final offline sobre `b5408a1a` detectó y corrigió dos defectos demostrados (sin ampliar alcance; `git diff b5408a1a..141bbf38` = solo `googleFlow.ts` + este informe):

1. **Aislamiento por `GFLOW_CLI_HOME`**: la música compartía el home por defecto. Ahora `musicHome` (configuración del proveedor) pasa `GFLOW_CLI_HOME` solo a las llamadas de música, junto a `musicCommand`/`musicProfile` independientes. Evidencia: el fake MCP registró `home=/tmp/opencode/gfmus1-gflow-home`, `profile=mus-test` en ambas llamadas.
2. **Consentimiento del propietario**: `allowPublicClips` per-request era fijable por un agente vía `node:setConfig`. Ahora el consentimiento vive únicamente en la configuración del proveedor (`musicAllowPublicClips`, solo editable por el propietario); el valor per-request se ignora. Evidencia: con el consentimiento desactivado en configuración, una petición con `allowPublicClips:true` en `other` fue rechazada; con él activo, la generación procedió.
3. **Conservación del staging ante consumo desconocido**: tras enviar la llamada con cargo, un fallo ya no borra el staging (plan/manifest/evidencia) — solo se limpia en fallos pre-submit. Evidencia ejecutada: manifest `elevenlabs` ⇒ rechazado con staging conservado; MP3 inválido ⇒ rechazado (mime/ffprobe) con staging conservado; cancelación durante la llamada ⇒ error propagado sin falso éxito y staging conservado (los directorios de staging crecieron 1→2→3→4 en cada escenario).
4. **Recuperación sin nueva generación**: `resumeTask` sobre los datos capturados (`saveTaskData`) devolvió el mismo asset con **0 llamadas nuevas** al fake.
5. **Imagen/vídeo/TTS intactos**: el diff completo es aditivo en rutas de audio (más la línea de readiness por modelo); typecheck de server y `bun run build` raíz en verde en `141bbf38`.

Protocolo piloto listo para GF-MUS-2 en `docs/GF-MUS-2_Pilot_Protocol.md` (sin ejecutar).

## 7. Addendum GF-MUS-1a — contratos finales (commit `bfd11002`)

Correcciones de contrato demostradas en la revisión final, cualificadas por la ruta completa `tasks.start → provider → MCP (fake con estructuras reales) → manifest → asset → workspace`:

- **F1**: `validateMusicRequest` lee el prompt de `text` (contrato real de `prepareRequest`), no solo de `prompt`. Ruta completa ejercida: MP3 importado a `assets/music/*.mp3` en el workspace temporal.
- **F2**: manifest real con `sounds` como **objeto indexado por ID** (distinto del array del informe MCP); validación de identidad, `source`, estado, archivo, `requested/delivered_seconds` y `sha256` del archivo. Fixtures generados ejecutando el serializador real del candidato reconciliado (`_write_manifest`/`payload`) con un `Provenance` simulado.
- **F3**: respuesta MCP procesada (`status=error` ⇒ fallo; `spent`/`spent_is_lower_bound`): consumo desconocido ⇒ error explícito 409 con staging conservado y `musicProvenance` (coste conocido/desconocido, estimado, duración entregada, sha256 — **sin** `public_url` ni credenciales) persistida en el checkpoint antes de limpiar; cargo sobre el cap ⇒ error 409 análogo; `resumeTask` reaplica manifest+archivo y **no** reenvía (verificado: 0 llamadas reales nuevas en la recuperación).
- **F4**: readiness distinguida y ejecutada: `unconfigured` (falta comando/home/perfil), `locked` (sin autorización de música), `incompatible` (ejecutable 0.118.0 detectado por `--version` local), `authUnknown` (configurado+compatible+autorizado; la autenticación no se sondea contra el servicio real).
- **F5**: nodo de audio con controles musicales diferenciados (sin idioma/muestreo/formato para Flow Music; duración objetivo, coste estimado y presupuesto musical visibles; MP3 efectivo; nota de adaptación local por recorte/loop; consentimiento solo en configuración del proveedor). TTS intacto para los demás modelos.
- **F6**: ruta completa offline ejecutada (prompt vía API, manifest real, importación, rechazos, consumo conocido/desconocido/sobre-cap, cancelación sin reenvío, procedencia persistida, readiness). `typecheck` raíz + `build` raíz exit 0; `git diff --check` limpio.

## 8. Addendum MUS-B.1 — cierre de recuperación final (commit `3492bf01`)

Correcciones puntuales sobre la revisión MUS-B.1, sin ampliar alcance:

- **R1**: presupuesto (`musicMaxCredits`) y duración solicitada se persisten en el checkpoint **antes** del envío. `resumeTask` ya no convierte estados `unknown-cost`/`over-cap`/`pending-reconciliation` en éxito: tras validar manifest+archivo, responde 409 de reconciliación pendiente conservando la evidencia. Las respuestas `status=error` con composición cobrada y guardada se procesan aparte: se valida y persiste su procedencia (`charged-error`) y se conserva el staging; solo si el coste es conocido y ≤cap la recuperación posterior puede entregar el activo. El consumo del informe MCP se contrasta con el manifest (cantidad, unidad `credits` y condición de límite inferior): cualquier discrepancia ⇒ estado de reconciliación pendiente, sin regenerar ni eliminar archivos.
- **R2**: la recuperación valida el manifest contra la **duración persistida en la tarea** (nunca contra el propio manifest); identidad, procedencia, archivo y sha256 se mantienen.
- **R3**: identidad del ejecutable piloto — cuando el binario vive en un checkout git, la readiness exige HEAD exacto `7c9e04f2554b2ad03bd6a7931e91dc788aee5bb0` y árbol limpio (sin sistema general de fingerprinting). Verificado: ejecutable del candidato persistente ⇒ `authUnknown`; ejecutable de otro checkout git ⇒ `incompatible`.

Pruebas afectadas ejecutadas (ruta completa offline, fake con estructuras reales): recuperación válida con consumo conocido ≤cap ✔ · recuperación automática con consumo desconocido ⇒ 409 pendiente ✔ · tras sobre-cap ⇒ 409 pendiente ✔ · `status=error` con composición cobrada ⇒ 409 con evidencia y recuperación posterior del activo a coste conocido ✔ · discrepancia manifest↔MCP ⇒ pendiente sin éxito ✔ · manifest con duración solicitada ≠ tarea (incl. manipulado post-guardado) ⇒ rechazado en generación y en recuperación ✔ · **0 solicitudes nuevas** en toda recuperación ✔. `typecheck`, `build` y `git diff --check` en verde.
