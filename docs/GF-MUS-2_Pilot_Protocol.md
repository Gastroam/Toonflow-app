# GF-MUS-2 — Pilot Protocol (PREPARED, NOT AUTHORIZED)

> Protocolo preparado en Gate MUS-B. **No ejecutar** sin autorización expresa del propietario (GF-MUS-2).
> Sin generación real realizada en esta fase.

## 1. Autorización de acceso aplicable a Flow Music (documentada antes de habilitar el transporte)

- Flow Music (`www.flowmusic.app`) es un servicio **distinto de Google Flow**, con autenticación propia (Supabase) y API interna **no documentada** (`/__api/producer/tool-call`, endpoints de billing/clips). Se rige por sus propios términos; el uso de la API interna —incluida la extracción de la clave pública del bundle— es una superficie reverse-engineered (ver `DISCLAIMER.md` de gflow-cli): inestable, sin SLA, revocable, con riesgo de cuenta/ToS asumido por el propietario.
- **No hay autorización de Google** para este transporte: es «unofficial» en el mismo sentido que el resto de gflow-cli. Habilitarlo requiere que el propietario acepte expresamente ese riesgo en GF-MUS-2.
- El inicio de sesión será **manual** por el propietario (`gflow auth login --music`); ningún agente iniciará sesión ni conservará sus tokens. La sesión queda en el perfil independiente configurado, no en ToonFlow.

## 2. Precondiciones (todas obligatorias)

1. Candidato gflow reconciliado persistente: `~/Desktop/ToonFlow-LATAM/gflow-reconciled` @ `7c9e04f2554b2ad03bd6a7931e91dc788aee5bb0`, ejecutable `.venv/bin/gflow`.
2. Configuración del proveedor en ToonFlow (solo propietario, en Ajustes):
   - `enabled = true` (Google Flow Local)
   - `musicCommand` = ejecutable absoluto del candidato (p. ej. el de §1) — **no** el `gflow` activo 0.118.0
   - `musicProfile` = perfil musical independiente (nombre nuevo, sin sesiones previas)
   - `musicHome` = directorio `GFLOW_CLI_HOME` independiente y vacío para música
   - `musicAllowPublicClips = true` (consentimiento del propietario, no inferible)
3. Entorno del servidor: `TOONFLOW_GFLOW_MUSIC_AUTHORIZED=1` puesto **solo** para la ventana del piloto.
4. Proyecto temporal nuevo en carpeta temporal (fuera de proyectos del propietario).
5. Saldo de créditos de música verificado por el propietario (≥5) antes de enviar.

## 3. Pasos del piloto (una sola composición)

1. **Login manual** (propietario): `gflow auth login --music --profile <musProfile>` con `GFLOW_CLI_HOME=<musicHome>`; verificar `gflow auth status` del perfil.
2. En ToonFlow (instancia/proyecto temporal), nodo de audio con modelo **Flow Music**, prompt genérico instrumental, p. ej.: «instrumental cinematográfico, cuerdas tensas y piano mínimo, sin voz».
3. Ajustes del modelo: `seconds = 30`, `musicMaxCredits = 5`.
4. Enviar **una** generación. Verificar en orden:
   - Precio mostrado: 5 créditos de música (unidad separada de vídeo).
   - Resultado en el canvas: reproducción del audio.
   - `manifest.json` del staging: `source="flow-music"`, coste 5, `public_url` presente (no compartirla).
   - Duración real ≈30 s (ffprobe de la propia verificación del proveedor).
   - Consumo: delta de créditos de música = 5 (lectura de billing del perfil).
5. Criterios de parada/aborto: estimación ≠5, cualquier error de manifiesto/validación, duración fuera de tolerancia, o consumo distinto de 5 ⇒ **detener**. Comportamiento efectivo verificado en GF-MUS-1a: el cargo se registra en el checkpoint de la tarea (`musicProvenance`, sin URLs públicas ni credenciales) **antes** de la limpieza normal del staging; si el consumo es desconocido o excede el cap, la generación no se presenta como éxito ordinario, el staging se conserva para inspección/reconciliación, y la recuperación (`resumeTask`/revisar tarea) aplica las mismas verificaciones de manifest/archivo **sin enviar una nueva generación**. No reintentar manualmente hasta reconciliar el consumo con el billing del perfil.
6. Cierre: retirar `TOONFLOW_GFLOW_MUSIC_AUTHORIZED` del entorno, decidir si se conserva el perfil musical o se elimina su sesión (`gflow auth logout` del perfil independiente), y registrar el resultado en el informe de cierre.

## 4. Fuera de alcance del piloto

Sin lotes, sin reintentos automáticos, sin habilitar el transporte en la instalación activa de forma permanente, sin compartir URLs públicas, sin usar el perfil para otros fines. El resultado del piloto alimenta la decisión de si Flow Music pasa a capacidad permanente del proveedor local.
