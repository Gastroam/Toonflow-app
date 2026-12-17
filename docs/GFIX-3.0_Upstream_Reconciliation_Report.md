# GFIX-3.0 — Custom gflow Upstream Reconciliation & Flow Music Preservation

> Reconciliación experimental sin sustituir el fork propio ni la instalación activa.
> Estado: detenido en **Gate GFIX-3A** — GF-MUS-1 solo podrá reanudarse con este candidato aprobado.

## 1. Baselines e inventario propio (Parte A)

| Campo | Valor |
|---|---|
| Fork propio | `github.com/Gastroam/gflow-cli`, `develop` = `6967165f5dca3c72af2e3df674ec338127e4ae4e` |
| Checkout local | `~/Desktop/ToonFlow-LATAM/gflow-cli/` — **limpio** (sin modificaciones no publicadas), intacto tras esta fase |
| Ancestro común | `12a2914acbbf63a8e4a7f7cb052652a123cbff2e` |
| Delta propio sobre el ancestro | **5 commits, 9 archivos** (+362/−42) |
| Candidato upstream | `4bc97c4c9f5cc00b050706a4071b57167ea1079a` (38 commits sobre el ancestro) |
| Instalación activa | `gflow 0.118.0` (uv tool) — **no modificada** |

Correcciones propias únicas frente al ancestro (las GFIX anteriores ya venían incorporadas en el ancestro vía upstream):

| Fix | Commits | Ámbito |
|---|---|---|
| GFIX-1.2 + GFIX-1.4b | `6b9edad4` (+merge `0a93557c`) | Navegación Quick Flows → Projects gallery en el compositor migrado; selector del tab medido en vivo (variantes sin `role=tab` y ligadura `.google-symbols`); creación de proyectos legacy/migrada |
| GFIX-2.1a | `71b32e18` + `4124acb8` (+merge `6967165f`) | Recuperación de imagen a resolución original: `=s0` para URLs `/asb/` bare y con tamaño (`_full_size_src`) |

## 2. Reconciliación (Parte B)

Rama experimental `feature/gfix-3-upstream-flow-music` en worktree independiente (`/tmp/opencode/gfix3-work`, clon aislado; el checkout del propietario no se tocó). Fusión del candidato upstream sobre la baseline propia, con resolución manual por archivo (sin `ours`/`theirs` indiscriminados; sin activar transportes experimentales ni relajar controles de consumo).

**Conflictos**: solo 4 archivos, todos en las zonas solapadas. Registro de resoluciones:

| Archivo | Conflicto | Resolución y evidencia |
|---|---|---|
| `api/transports/_mc_common.py` | Selectores del botón/tab de proyectos: fork (GFIX-1.2) vs upstream #2092/#2134 | Se adopta la estructura upstream (`PROJECTS_TAB` role=tab medido, `PROJECTS_HOME_READY`, `select_projects_tab`) y se conserva el aporte propio como **fallback acotado**: `PROJECTS_GALLERY_TAB` (formas genéricas medidas: botón plano y `.google-symbols`) solo si el selector role=tab no encuentra nada; constantes `LEGACY/HOME_NEW_PROJECT_BUTTON` conservadas. Los selectores siguen acotados a los contenedores de galería (nunca el upload de Quick Flows) |
| `api/transports/migrated_composer.py` | `_open_projects_gallery` (fork) vs reestructura upstream (#2121 consent, #2134 walkthrough, #2014 errores tipados) | Se adopta el flujo upstream completo (`mark_home_walkthrough_seen`, espera `PROJECTS_HOME_READY`, dismiss de consentimiento, `select_projects_tab`), que subsume la navegación propia con más casos (walkthrough, consentimiento, errores pre-Create tipados). La función propia se retira por equivalencia superior |
| `api/transports/_mc_submit_observe.py` | `_full_size_src` (fork) vs `_full_size_media_url` upstream #2104 | Equivalentes: la función upstream delega en `_full_size_src`, que normaliza bare y con tamaño (GFIX-2.1a). Se adopta el nombre upstream con comentario cruzado; comportamiento propio preservado |
| `auth/verification.py` | Ancla de verificación de workspace | Se adopta `PROJECTS_HOME_READY` upstream (superconjunto del ancla propia botón+tab) |

Commit de fusión: `a0fae38e`, más un commit de ajuste del fallback: `7c9e04f2` (ver §3). **Delta neto del candidato reconciliado sobre el upstream `4bc97c4c`: 10 archivos, +353/−32** — las correcciones propias quedan absorbidas sin duplicar las equivalentes upstream (#2092, #2104, #2123, #2138, #2139 verificados en el historial fusionado).

Matriz de equivalencia por fix propio:

| Fix propio | Estado |
|---|---|
| GFIX-1.2/1.4b navegación y proyectos | **Sustituida por implementación superior upstream** (#2092 tab medido, #2134 walkthrough, #2121 consent) **con adaptación manual**: fallback a las formas de tab medidas en el fork |
| GFIX-2.1a resolución original `=s0` | **Equivalente en upstream** (#2104 delega en la función propia `_full_size_src`); **conservada** vía esa delegación |
| Resto de capacidades audiovisuales | **Conservadas** (ya presentes en el ancestro; sin cambios propios adicionales que fusionar) |

## 3. Regresión offline (Parte C)

Entorno con `uv sync --frozen --extra dev` sobre el worktree reconciliado. Sin generaciones reales ni login.

- **Primera pasada**: 3.376 passed, 11 failed — todos por mi primera versión del fallback (asumía `count()` en el locator del tab; las fakes del path de timeouts no lo exponen) y por el hash de contrato de `select_projects_tab`. Corregido con probe defensivo (fallback solo cuando `count()` existe y vale 0; en caso contrario se mantiene el path upstream `get_attribute`, que es la sonda tipada) y actualizando el hash fijado en `migrated_composer_contract.json`.
- **Pasada final**: `tests/api/transports/` + `tests/auth/` + MCP audio/no-spend + Flow Music (generator, sound plan, CLI, BDD) → **3.387 passed, 184 skipped, 0 failed** (exit 0). Cubre: selección de interfaz legacy/migrada/agent-centric, navegación y creación de proyectos, text/image/reference-to-video, modelos y modos, recuperación de imágenes originales (direct_http), autenticación, MCP y no-spend, Flow Music, presupuestos y consumo desconocido (lower-bound).
- **Pruebas GFIX**: `test_migrated_project_gallery.py` **adaptada** (justificado: el flujo `create_project` upstream espera sobre `PROJECTS_HOME_READY`; el fake combina ahora botón/tab upstream y mantiene las aserciones GFIX de no-click al upload, idiomas ES/EN, galería vacía, aterrizajes de auth/acceso denegado y no-reenvío tras tab). `test_direct_http.py` (GFIX-2.1a) pasa sin cambios. Ninguna prueba eliminada.

## 4. Candidato coexistente (Parte D)

| Campo | Valor |
|---|---|
| SHA candidato | **`7c9e04f2554b2ad03bd6a7931e91dc788aee5bb0`** (merge `a0fae38e` + fix `7c9e04f2`) |
| Rama | `feature/gfix-3-upstream-flow-music` (solo en el clon aislado; sin push ni merge) |
| Ejecutable coexistente | `/tmp/opencode/gfix3-work/.venv/bin/gflow` |
| Versión efectiva | `0.119.0` (la del candidato upstream; los parches propios no se han versionado) |
| Dependencias | `uv.lock` fusionado sin cambios de resolución (`uv sync --frozen` limpio) |
| Flow Music | ✅ `gflow auth login --music` presente; dry-run en seco con HOME temporal: `planned`, `expected_cost 5`, `spent 0` |
| Instalación activa | Intacta (`gflow 0.118.0`); `develop` propio intacto (`6967165f`, working tree limpio) |

## 5. Estado

- Fork propio **preservado e integrado** con el candidato upstream incl. Flow Music, sin perder correcciones GFIX y sin controles relajados (no-spend, consentimiento de URLs públicas y caps intactos en el código fusionado).
- **Detenido en Gate GFIX-3A.** Sin merge a `develop`, sin publicación, sin sustituir el gflow activo, sin tocar ToonFlow runtime ni CTX-1 RC1. GF-MUS-1 queda suspendido hasta la aprobación de este candidato por el propietario.
