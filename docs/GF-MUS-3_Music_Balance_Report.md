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

## Estado

- Sin publicar, sin empaquetar, sin sustituir instalaciones (global gflow sigue en 0.118.0). Sin cambios en la política contable MUS-B.1/GF-MUS-2 (los manifests sin `cost` siguen requiriendo reconciliación cuando el cargo no se puede confirmar desde manifest/reply).
