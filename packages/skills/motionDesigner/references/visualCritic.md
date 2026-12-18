# Crítica visual sobre evidencia

> Pasada distinta de la revisión técnica y de la generación: juzga la **evidencia renderizada** (qué se ve) contra la intención aprobada. Un render que decodifica, dura lo declarado y llega a tiempo puede ser creativamente vacío; esa diferencia es exactamente lo que esta pasada existe para detectar. Se integra en la revisión existente (`methods/generationAndRevision.md` §0 y §«Crítica visual sobre evidencia»); no es un subproceso obligatorio ni una puerta de puntuación.

## Qué se inspecciona

Siempre evidencia, nunca la intención declarada ni explicaciones del constructor:

- **Fotogramas representativos** de cada estado clave (apertura, destinos de cámara, asentamientos, hold final), **contact-sheets** (varios instantes en una imagen, a tamaño de destino) y, cuando el ritmo importa, **preview animada**: un still no prueba ritmo, continuidad de acción ni ausencia de saltos.
- Comisariado proporcional: se revisan los instantes que deciden (arranque, reveals por movimiento, comparaciones, cierre) y los límites entre clips, no cada frame.

## Contra qué se juzga

1. **Storyboard visual aprobado** (intención de imagen por escena): ¿lo renderizado es la intención aprobada o una derivación no declarada?
2. **Dirección artística y lenguaje de movimiento** del proyecto: paleta, tipografía, materiales, familias de easing/transición declaradas.
3. **Fidelidad de investigación**: hechos, datos, identidades y superficies reales visibles; nada inventado presentado como evidencia.
4. **Especificidad del sujeto**: ¿esta pieza podría ser de cualquier tema cambiando el título? (ver `rejectedPatterns.md`).
5. **Composición y jerarquía**: un foco por momento, uso del espacio del formato, legibilidad en el dispositivo destino.
6. **Legibilidad del destino**: el momento clave se entiende en el primer vistazo y a tamaño real de consumo; el texto esencial no se pierde.
7. **Calidad del movimiento**: intención por gesto, peso, anticipación/asentamiento, capas primario/secundario/ambiental.
8. **Causalidad narrativa**: cada movimiento revela, causa, escala, reemplaza o cambia un estado; el que no, sobra o se reescribe.
9. **Continuidad**: geografía, identidad, dirección de pantalla y ritmo entre planos y entre motores.
10. **Ritmo editorial**: respiros, holds y cortes donde la idea cambia; sin meseta de eventos idénticos.
11. **Artefactos técnicos visibles como creativos**: textos cortados, sincronía rota, saltos de identidad, elementos que flotan sin causa.

## Formato accionable por defecto (sin puntuaciones)

Cada defecto creativo relevante se anota en cinco partes; un defecto sin las cinco no está diagnosticado, solo señalado:

1. **Evidencia visual**: instante o rango exacto y qué se ve («frame ~48–70: las tres tarjetas entran a la vez y el ojo no sabe dónde mirar»).
2. **Diagnóstico**: qué principio o intención falla («sin stagger ni primario; simultaneidad total»).
3. **Consecuencia perceptiva o narrativa**: qué pierde el espectador («la comparación que abre el plano nunca se registra»).
4. **Corrección propuesta**: qué cambiar, en qué capa (palabras, referencia, parámetro, contenido — escalera de `generationAndRevision.md` §2).
5. **Criterio de verificación**: cómo se comprobará el arreglo («en el nuevo contact-sheet, a tamaño destino, la tarjeta-héroe es lo primero visible en ≤1 s»).

**No se imponen puntuaciones ni umbrales numéricos en esta pasada.** (La triage de muestras de generación de `generationAndRevision.md` §1 sigue existiendo para su ámbito; esta crítica no le añade otra escala ni una media que «apruebe» la pieza.) El veredicto es cualitativo y por defecto: qué pasa a retrabajo, qué se acepta con defecto declarado, y qué bloquea la adopción por romper la intención aprobada.

## Independencia: condicionada, nunca fingida

- Cuando la infraestructura disponible soporta revisión independiente (otra sesión/agente sin el contexto de construcción, con acceso a la misma evidencia y a la intención aprobada), el crítico juzga **solo la evidencia**: ignora las explicaciones de quien construyó, y su informe sigue el formato anterior.
- Cuando no la soporta, la misma persona que construyó hace la pasada **explícita y declarada como no independiente**: «revisión realizada por el constructor sobre la evidencia X; independencia no disponible». Está prohibido disfrazar una auto-aprobación de crítica independiente o inventar un subproceso que no ocurrió.

## Cuándo no aplica / proporcionalidad

- En una muestra de calibración el criterio es el del tramo que cubre; en una pieza sencilla basta la evidencia de los instantes clave. La profundidad sigue a lo que cuesta equivocarse.
- La crítica visual no sustituye las dimensiones técnica ni auditiva (`generationAndRevision.md` §0), ni la verificación Canvas-First de adopción. Las tres se anotan por separado.
