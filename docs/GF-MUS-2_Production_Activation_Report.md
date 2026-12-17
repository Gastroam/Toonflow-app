# GF-MUS-2 — Flow Music Production Activation & Acceptance

> Rama `feature/gf-mus-2-production-activation` desde `origin/master` `25351c84` (CTX-2 fusionado; verificada por `git fetch`: CTX-2 `47ef00c4` es ancestro del merge).
> Sin publicar, sin empaquetar, sin sustituir la instalación activa de gflow 0.118.0 ni la de escritorio. Sin login real, sin red de generación y sin consumo en esta fase salvo el piloto D, pendiente de autorización.

## A. Entorno integrado ✔

- ToonFlow actualizado a `25351c847453eefce0250df9b5191679a869b7f7` en la rama indicada; árbol limpio al crearla.
- Candidato gflow persistente verificado: `~/Desktop/ToonFlow-LATAM/gflow-reconciled` @ `7c9e04f2554b2ad03bd6a7931e91dc788aee5bb0` (limpio), ejecutable `.venv/bin/gflow` versión 0.119.0, Python 3.13.13. La instalación global `gflow` sigue en 0.118.0, intacta.
- Capacidades comprobadas en el candidato (home temporal, sin sesión): `audio generate` con fuente Flow Music (`source = "flow-music"`, `--dry-run`, `--max-credits`, `--allow-public-clips`), herramienta MCP `gflow_generate_audio` en `src/gflow_cli/mcp/audio_tools.py`, y `auth login --music` presente. Correcciones GFIX preservadas en el linaje del candidato (selección de interfaz/navegación `7c9e04f2`, merge upstream `a0fae38e` sobre `4bc97c4c`).

## B. Preparación de activación musical ✔ (sin habilitar)

- Mecanismos existentes confirmados en el proveedor: `musicCommand`, `musicProfile`, `musicHome` (independientes), consentimiento `musicAllowPublicClips` solo desde la configuración del propietario, y gate independiente `TOONFLOW_GFLOW_MUSIC_AUTHORIZED=1`. Por defecto la música está `locked` (verificado: gate apagado ⇒ no autorizada).
- Condiciones de acceso documentadas en `docs/GF-MUS-2_Pilot_Protocol.md` §1: Flow Music es un servicio distinto de Google Flow con API interna no documentada; **no hay autorización de Google** para este transporte y el riesgo de cuenta/ToS lo asume el propietario. La autorización del propietario **no** se interpreta como autorización de Google; el login sería manual (`gflow auth login --music`) en el perfil musical independiente. En esta fase no se inició sesión alguna (home temporal: «No profiles found») ni se evadió control alguno.

## C. Verificación contable final ✔ (`0f4a6459`)

Defecto MUS-B.1 cerrado en la función común de contabilidad: la ruta `status=error` con composición cobrada no comparaba el gasto reportado por MCP con el del manifest. Nueva función única `musicCostDiscrepancy` (igualdad de importe, flag de lower-bound y unidad en créditos) reutilizada por ambas rutas (éxito y error); discrepancia ⇒ checkpoint `pending-reconciliation` sin admitir gasto, evidencia conservada en staging + manifest, y `resumeTask` bloquea la recuperación como éxito (409). Sin ampliar el sistema ni tocar componentes ajenos.

Evidencia offline (MCP falso en `/tmp`, cero red): igualdad 5=5 ⇒ `charged-error` recuperable; discrepancia 7≠5 ⇒ `pending-reconciliation`, manifest íntegro en disco, resume bloqueado con 0 llamadas nuevas; sobre-cap 10>5 en error ⇒ resume bloqueado por cap. `typecheck` raíz ✔, `build` raíz ✔, `git diff --check` ✔.

## D. Piloto de producción — PENDIENTE DE AUTORIZACIÓN

No ejecutado. Requiere, en este orden: (1) aceptación expresa del riesgo de acceso del §B por el propietario; (2) login manual del propietario en el perfil musical independiente (`musicHome`/`musicProfile` nuevos) y saldo ≥5; (3) configuración del propietario en ToonFlow (`musicCommand` absoluto al candidato, consentimiento de clips públicos) y `TOONFLOW_GFLOW_MUSIC_AUTHORIZED=1` solo para la ventana; (4) una composición instrumental de 30 s, cap 5, sin regeneraciones. El cap es presupuesto estimado, no garantía del cargo final del proveedor. Protocolo completo en `docs/GF-MUS-2_Pilot_Protocol.md`.

## E. Regresión audiovisual ✔ (offline)

El diff de C toca solo `apps/server/src/utils/media/googleFlow.ts` (contabilidad musical). Catálogo del proveedor intacto: Nano Banana 2/2 Lite/3 (imagen, texto/singleImage/multiReference), Veo 3.1 Lite (+Low Priority) y Omni 1.2 Flash (vídeo, mismos modos `imageReference:3`/`:7` y duraciones/resoluciones), TTS sin cambios (proveedores separados), CTX-2 fusionado sin tocar. Build raíz en verde. La reapertura de proyecto con activo musical real queda ligada al piloto D (aún no existe activo real).

## F. Preparación de workflows ✔ (condicional)

`packages/skills/workflow/references/methods/sound.md` §6 distingue ahora narración, diálogo, efectos, música ambiental y banda sonora, y reconoce Flow Music **solo cuando** el modelo esté habilitado y autorizado por el propietario, sin declarar stems, edición avanzada ni referencias musicales (el contrato actual es prompt de texto + duración, con presupuesto musical propio). Si el piloto no se autoriza/acepta, el texto sigue siendo condicional y el flujo anterior permanece vigente.

## Estado

- Candidato integrado: ToonFlow `25351c84` + `0f4a6459` (C) + esta preparación; gflow reconciliado `7c9e04f2…` sin modificar; instalación global 0.118.0 intacta.
- Detenido en la puerta D para decisión del propietario. GF-MUS-3 recomendado: capacidad musical permanente en producción (configuración guiada, readiness en canvas y consumo reconciliado visible) una vez aceptado el piloto.
