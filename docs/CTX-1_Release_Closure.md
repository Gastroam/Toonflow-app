# CTX-1 — Release Closure (RC1)

> Gate H.1 preparation only. **La instalación activa NO ha sido sustituida.** Pendiente de confirmación explícita del propietario (Parte C).

## 1. Candidato congelado

| Campo | Valor |
|---|---|
| Branch | `feature/ctx-1-agent-context-reliability` |
| SHA (HEAD verificado) | `2cdbddb83e92a9ad083f77561a0845d6172d2691` |
| Tag local | `ctx-1-context-reliability-rc1` (anotado, apunta al SHA anterior) |
| Working tree | limpio en la verificación previa al tag |

El tag se creó sobre el SHA exacto autorizado. Este documento de cierre se commitea después como registro; no forma parte del código del candidato ni lo modifica.

## 2. Artefacto desktop RC1

Construido con `bun run package:desktop` (exit 0) desde el candidato congelado, sin cambios funcionales adicionales.

| Campo | Valor |
|---|---|
| App / canal | Toonflow 2.0.0 · `stable` · linux-x64 |
| Build code (hash electrobun) | `3cbov8onmgiee` |
| `.deb` | `build/desktop/artifacts/linuxX64/toonflow-2.0.0-linux-x64.deb` (44.840.444 bytes) |
| SHA-256 `.deb` | `56a3f616130fa02599d3319f05f9fd407b05d354a663a425961c4132009b4058` |
| `.tar.zst` (update bundle) | `stable-linux-x64-toonflow.tar.zst` — SHA-256 `8d8988eefcd304d2faac5ae43b227fe498ed9a75fdd13ba831a9e7a20cbfe0b3` |
| Versiones | Bun runtime 1.4.5 · Pi SDK 0.85.1 (parche pinneado, sin cambios) · presupuestos CTX-1.2 sin recalibrar |

Copia preservada fuera del repo: `/tmp/opencode/ctx1-rc1-backup/toonflow-2.0.0-linux-x64.deb` (+ `.sha256`).

## 3. Instalación activa identificada y respaldo (Parte B)

- **Sin instalación `.deb` de sistema**: no existe `/opt/toonflow` ni paquete `toonflow` en dpkg. La instalación activa en uso es el bundle `stable` del repo (`build/desktop/app/stable-linux-x64/toonflow`, versión 2.0.0, build anterior `1wrva41xk6pv9`) con datos en `data/` del repo (790 MB; última actividad Dec 16 11:04). Existe además `~/Downloads/toonflow-2.0.12-linux-x64.deb` como referencia.
- **Respaldo verificado** en `/tmp/opencode/ctx1-rc1-backup/` (copia, sin tocar el original):
  - `data/` — 318 archivos, 826.535.333 bytes: conteo y tamaño **idénticos** al origen; `settings.json` con hash coincidente.
  - Conteos preservados: proveedores 2 · skills 5 · workspaces 1 · memorias 1 · ext 5 · nodes 10 · tools 13 · agents 1.
  - `previousApp/` — bundle anterior (rollback de aplicación) · `localShare/` — WebKit/localstorage de la app.
- **Rollback preparado**: (1) cerrar la app; (2) restaurar `data/` desde el respaldo si hubo migración de datos; (3) restaurar el bundle anterior o reinstalar el `.deb` previo. Sin borrados en ningún paso.

## 4. Verificación de arranque aislado

Artefacto nuevo lanzado en instancia aislada (HOME/XDG/datos temporales fuera del repo, Xvfb): instalación electrobun completada y **pantalla de acceso alcanzada**; el diálogo «Release notes» muestra «Toonflow v2.0.0 · Build code 3cbov8onmgiee», coincidente con el artefacto. Capturas en `docs/ctx1Rc1Shots/` (`rc1-boot.png`, `rc1-login.png`). La instalación y los datos reales no se tocaron.

## 5. Procedimiento de instalación (requiere confirmación del propietario)

1. Cerrar la app activa.
2. Confirmar el respaldo de §3 (ya verificado).
3. Instalar: `sudo dpkg -i build/desktop/artifacts/linuxX64/toonflow-2.0.0-linux-x64.deb` (instala en `/opt/toonflow`; los datos del repo `data/` se conservan y el bundle anterior queda en el respaldo).
4. Ejecutar el smoke test de la Parte C (abajo). Operaciones con proveedores reales/créditos requieren autorización independiente.
5. Si algo falla: rollback según §3 (cerrar, restaurar bundle anterior y/o `data/` desde el respaldo) y reabrir.

## 6. Smoke test post-instalación (Parte C) — PENDIENTE de autorización

Arranque correcto · home sin publicidad · apertura de proyectos existentes · conversaciones anteriores · configuración de modelos · skills y MCP · indicador de contexto · compactación manual y continuidad. **No ejecutado todavía**: se realizará solo tras la confirmación explícita del propietario para sustituir la instalación activa.

## 7. Limitaciones aceptadas

- K29: mensaje retenido individual sobredimensionado (persistencia + error 409 explícito, sin anuncio falso de recuperación).
- Q1–Q4: evaluación semántica con modelos reales pendiente de autorización separada.
- Subpruebas desktop NOT RUN declaradas en CTX-1.7a §4/§6 (automática y cancelación en GUI, tema claro en desktop).
- Clamp general de pi-ai en generación normal con ventanas diminutas (preexistente, fuera de alcance).
- Tooling de desarrollo (`dev:*` con `--filter`) fuera del alcance corregido en CTX-1.7a.

## 8. Release notes (resumen RC1)

- Resolución de límites por campo con procedencia (explícito → tabla exacta → Pi → consenso → fuzzy → fallback).
- Compactación adaptativa y acotada (máx. 64 peticiones HTTP por operación; sin truncamiento silencioso del original).
- Preservación semántica en resúmenes (idioma predominante; afirmaciones verificadas/reportadas/estimadas/pendientes).
- Consistencia de identidad/ventana por modelo en sesión e indicador de contexto con umbral adaptativo.
- Publicidad de la home eliminada por completo.
- Correcciones de cierre: presupuesto del resumidor en payload durante la compactación; scripts raíz de typecheck/build funcionales.

## 9. Estado

- RC1 preparado y verificado en aislamiento. **Detenido antes de sustituir la instalación activa**, en espera de confirmación explícita del propietario. Sin publicación, sin merge, sin llamadas pagadas.
