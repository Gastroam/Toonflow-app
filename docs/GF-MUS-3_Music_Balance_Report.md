# GF-MUS-3 — Flow Music Balance Tool & Double-Balance Chip

> Decisión del propietario tras GF-MUS-2: mostrar los créditos restantes de Flow Music en el mismo chip de saldo que los de vídeo (`Google Flow (Local) 378 Flow video credits`), sin depender del precio por generación. El candidato congelado del piloto (`7c9e04f2…` en `gflow-reconciled/`) **no se modificó**.

## Candidato gflow GF-MUS-3

- Ubicación: `~/Desktop/ToonFlow-LATAM/gflow-mus3/`, rama `feature/gfmus3-music-balance`, HEAD `208636494738f8e0fcfde9ca733c4cb099c3130c` (limpio), entorno `uv sync --frozen` (Python 3.13.13).
- Nueva herramienta MCP de solo lectura `gflow_get_music_credits`: valida/refresca la sesión musical guardada del perfil y lee `GET /__api/billing/credits` de Flow Music (misma maquinaria que el preflight de generación, refactorizada a `_fetch_balance_tokens` sin cambiar su comportamiento). Devuelve `{authenticated, credits, tokens, unit: "Flow Music credits"}`; sin sesión usable ⇒ `authenticated: false`; sin balance parseable ⇒ `credits: null`. Registrada también bajo `--no-spend` (verificado: `gflow_generate_audio` sigue fuera en ese modo).
- Cualificación offline: lectura con transporte falso (600 tokens ⇒ 50 créditos), ruta sin sesión, y suites existentes `tests/services/test_flow_music_generator.py` + `tests/auth/test_flow_music_auth.py` (43 passed) y `tests/mcp/test_audio_generate.py` + `test_capabilities.py` (62 passed).
- Verificación real de solo lectura (una lectura de billing contra la cuenta del propietario): `authenticated: true`, **10 555 créditos** (126 660 tokens). Sin generación ni gasto.

## ToonFlow (`88d9ee78` sobre `848b2e65`)

- `ProviderBalance` gana el eje opcional `musicBalance` (mismo patrón que `keyBalance`); el esquema de validación de saldo lo acepta sin romper proveedores existentes.
- `getBalance` del proveedor Google Flow adjunta el saldo musical **best-effort**: solo con `musicCommand`/`musicProfile`/`musicHome` configurados y el gate `TOONFLOW_GFLOW_MUSIC_AUTHORIZED=1`; cualquier fallo (sin sesión, ejecutable antiguo sin la herramienta) omite el campo y el saldo de vídeo queda intacto. Cualificado con MCP falso: autorizado+herramienta ⇒ `musicBalance` presente; gate apagado o herramienta ausente ⇒ omitido sin error.
- El chip del canvas muestra `378 Flow video credits · N Flow Music credits` cuando hay segundo eje. El precio por generación del nodo de audio (`5 Flow Music credits/song`) no se tocó: sigue siendo la referencia del cap, no el saldo.
- La identidad congelada del candidato musical en el readiness pasa de `7c9e04f2…` a `20863649…` (nuevo candidato limpio): el readiness con el ejecutable GF-MUS-3 devuelve `authUnknown` ✔. El candidato anterior queda intacto para el expediente del piloto.
- `typecheck` raíz ✔, `build` raíz ✔, `git diff --check` ✔.

## Para usarlo

Apunta `musicCommand` al ejecutable GF-MUS-3 (`~/Desktop/ToonFlow-LATAM/gflow-mus3/.venv/bin/gflow`) en los ajustes del proveedor —no se tocó la configuración real del propietario— manteniendo tu perfil/home musicales y el gate activado en el entorno del servidor. Sin el gate, el chip muestra solo el saldo de vídeo, igual que antes.

## Revisión `estimated_cost` vs `cost` y política B (`8a006e42`)

- `estimated_cost` es el precio **esperado** (fijo: 5 para Flow Music, devuelto también como `expected_cost` en el dry-run que ToonFlow ya exige); se estampa en el manifest pero no mide nada. `cost` es el **medido** por delta de billing dentro de gflow, y es `null` cuando la lectura posterior falta o el delta es menor que el precio de una canción (el caso del piloto GF-MUS-2: débito real confirmado por el propietario, lectura posterior demasiado temprana).
- Política B (aprobada por el propietario): ToonFlow lee el saldo musical antes del envío real y, solo cuando el manifest no trae `cost` y no hay discrepancia manifest/reply, confirma el gasto por **delta medido** (relecturas acotadas 0/+5/+10/+15 s por si el débito tarda en reflejarse; delta ≥ 60 tokens ⇒ coste medido en créditos, techo aplicado igual). Sin delta confirmable ⇒ `unknown-cost` como antes. `resumeTask` acepta la procedencia guardada confirmada por delta cuando el manifest no trae coste (ambas fuentes presentes deben coincidir; cualquier coste declarado debe caber en el cap).
- Cualificación offline (MCP falso con débito diferido una relectura): delta presente ⇒ éxito `staged` con `spent=5`; sin delta ⇒ `unknown-cost` y resume bloqueado; `status=error` con delta ⇒ `charged-error` recuperable sin nuevas llamadas; discrepancia manifest/reply ⇒ sigue bloqueando (regresión intacta); ruta feliz con `cost` en manifest ⇒ sin cambios. `typecheck`/`build` raíz ✔.
- Sin herramienta de saldo en el ejecutable (candidato anterior), la lectura previa devuelve vacío y el comportamiento es exactamente el estricto anterior.

## Estado

- Sin publicar, sin empaquetar, sin sustituir instalaciones (global gflow sigue en 0.118.0). La política contable se refuerza con medición real por delta; la estimación (`estimated_cost`) nunca confirma gasto por sí sola.
