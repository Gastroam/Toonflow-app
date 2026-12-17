# CREATIVE-1.J — Seis ejemplos breves de planificación

> Cualificación documental y estructural: planes de shot list (contrato `CREATIVE-1_Cinematic_Direction_Contract.md`) para seis tipos de producción. No son vídeos producidos. Verificación: las instrucciones efectivamente cargadas (tras el saneamiento P0: `workflow`, `canvas`, `explicadores`, `shot-director`) permiten identificar el tipo, elegir ruta y motor por plano, usar la dirección transversal, respetar referencias aprobadas, reconocer capacidades bloqueadas y mantener la autorización de gasto explícita — comprobado además con una conversación nueva vía el loader real de skills.

Convención: **Mov.** = movimiento principal (≤2 por plano); **Estable** = qué permanece fijo; cada plano declara motor y criterio de aceptación verificable.

## 1. Explicador científico programático (R1 — Remotion)

Encargo tipo AT2026lck: mecanismo astronómico, 80 s, 9:16, narración aprobada.

| # | Propósito / información | Encuadre · focal simulada | Acción (blocking) | Mov. | Estable | Motor | Aceptación |
|---|---|---|---|---|---|---|---|
| 1 | Establecer sistema y escala | General vertical · larga (aplana) | Enana abajo, compañera arriba; rótulo de escala | Static + reveal por capas | Geografía | Remotion | Ambos cuerpos y regla de escala legibles |
| 2 | Causa: la gravedad deforma y cede materia | Medio · normal | Compañera se deforma hacia el punto de desborde; partículas nacen ahí | Truck simulado siguiendo la corriente (parallax por capas) | Enana y eje binario | Remotion | El flujo nace en la superficie deformada y se sigue continuo |
| 3 | Efecto: la capa se calienta y arde en su base | Detalle · normal | Banda con gradiente de temperatura; frente que recorre la base | Push-in a la capa + rack a la banda | Estrella íntegra reconocible | Remotion | Un revisor señala calentamiento→frente→deflagración confinada |

Sincronización: modo 3 (por frases) o 4 si hay alineación verificada; nunca por palabra sin evidencia.

## 2. Cortometraje cinematográfico generativo (R2 — Google Flow)

| # | Propósito | Encuadre · focal (declarada en prompt) | Acción | Mov. en prompt | Estable | Motor | Aceptación |
|---|---|---|---|---|---|---|---|
| 1 | Mundo y personaje | General · 35 mm | Personaje entra en el escenario | Static (geografía primero) | Dirección de pantalla | Google Flow | Identidad y geografía coinciden con referencias |
| 2 | Encuentro | Medio · 50 mm | Dos personajes, blocking descrito | Track lateral lento | Eje 180° | Google Flow | Sin volteo de eje; caras reconocibles |
| 3 | Giro emocional | Primer plano · 85 mm | Reacción contenida, mirada fuera de cámara | Push in muy lento | Luz y vestuario | Google Flow | Emoción legible sin deformidades |

Límites declarados: sin control exacto de geometría/movimiento entre tomas; continuidad por referencias aprobadas y verificación contra criterio por plano.

## 3. Previsualización espacial TrumanMap (R3)

| # | Propósito | Cámara (3D) | Blocking | Mov. | Motor | Aceptación |
|---|---|---|---|---|---|---|
| 1 | Geografía del set | Cenital de previs | Posiciones de personajes/utilería | — (planta) | TrumanMap | Planta legible: entradas, ejes, distancias |
| 2 | Cobertura de la escena | 3 cámaras fijas (general, contraplano, detalle) | Cruces y miradas ensayados | Pedestal simulado en previs | TrumanMap | Los tres encuadres sin saltos de eje |
| 3 | Animática | Secuencia de keyframes | Acción completa en tiempo real | Tracking entre marcas | TrumanMap | Duración y ritmo legibles para aprobar storyboard |

Entrega: previsión aprobada (no acabado); encuadres y blocking pasan como referencias a R2/R1.

## 4. Ficción híbrida TrumanMap + Google Flow (R5 = R3→R2)

Mismo contenido del caso 3, producción definitiva: la previsión fija geografía y cámaras; cada plano generativo recibe la referencia de encuadre/blocking de TrumanMap.

| # | Propósito | Origen (previs) | Traducción generativa | Estable | Aceptación |
|---|---|---|---|---|---|
| 1 | Establecer | Cámara G1 de TrumanMap → still de referencia | Prompt: acción + static, 35 mm, misma geografía | Eje y posiciones | El frame generado coincide en geografía con la previs |
| 2 | Diálogo | Cámaras G2/G3 (180° respetado) | Shot–reverse–shot con referencias de identidad | Miradas y lados | Sin volteo; identidad continua |
| 3 | Clímax | Tracking ensayado en previs | FPV suave con waypoints declarados | Dirección de avance | Recorrido legible sin teleportes |

## 5. Documental con material importado (R5 = importado + R1)

| # | Propósito | Material | Tratamiento | Motor | Aceptación |
|---|---|---|---|---|---|
| 1 | Testimonio real | Clip importado | Sin tocar imagen; subtítulo quemado desde timing verificado | Importado + rótulos Remotion | Rostro y audio originales intactos |
| 2 | Explicar el proceso | Fotogramas del material real como placas | Still-to-Film: capas + movimiento interno declarado (sin zoom disfrazado) | R4 sobre material propio | Declarado como recreación, nunca como evidencia |
| 3 | Datos del relato | Cifras del guion aprobado | Gráfico programático con escala honesta | Remotion | Cifra final = narración; cero distorsión |

## 6. Motion graphics local (R1 sin generación externa)

| # | Propósito | Elementos | Mov. | Motor | Aceptación |
|---|---|---|---|---|---|
| 1 | Identidad / apertura | Logotipo y paleta del proyecto | Reveal por trazado (stroke) | Remotion | Frame 0 útil como portada |
| 2 | Información | Titulares y datos como props | Entradas por disparo (frase) | Remotion | Cada texto anclado a su elemento |
| 3 | Cierre / CTA | Tipografía cinética | Push-out final in-out | Remotion | Sistema completo encuadrado con margen |

Sin llamadas externas: todo local, re-renderizable por props.

## Verificación estructural

- Tipos y rutas: los seis casos se distinguen por género/objetivo/material y eligen motor por plano sin imponer uno global. ✔
- `shot-director` usable con cualquier motor (vocabulario de movimientos + revisión); en el caso 1 la claridad conceptual manda sobre el efecto. ✔
- Referencias aprobadas primero (Charter §13) en los casos 2, 4 y 5; capacidades bloqueadas se declaran (caso 2: control generativo limitado; caso 5: still-to-film declarado). ✔
- Sin gasto: ningún plan autoriza generación por sí mismo; cada lote/toma facturable requiere su autorización por operación en la interfaz. ✔
- La comprobación con el agente real (conversación nueva) se realizó sobre el loader efectivo: skills cargadas `workflow`, `canvas`, `explicadores`, `shot-director` (sin diagnósticos), runtime byte-idéntico al repo tras la sincronización P0.
