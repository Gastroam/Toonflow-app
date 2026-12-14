# Plantilla de SOP

Al añadir o modificar un SOP de categoría, escríbelo con esta plantilla. Durante la producción no hace falta leer este archivo.

El SOP solo escribe **los valores y desviaciones de esta categoría**. Las prácticas generales se citan siempre desde `references/methods/`; no se repiten: sin luz de borde en la lámina, diez pruebas, condiciones del relevo de fotograma final, cómo se escriben los negativos, escalera de parada… todo eso ya está escrito completo en la metodología; el SOP solo escribe «qué valores toma esta categoría aquí y en qué se diferencia de la práctica general».

## Estructura fija

```markdown
# {nombre de la subcategoría}

{Dos o tres frases: qué entrega esta categoría; una frase de criterio.}

## 1. Aplicable / No apliclicable

- Aplicable: …
- No apliclicable: … → a qué SOP va; lo que no pertenece a esta skill, indicarlo
- **Criterio en una frase**: …

## 2. Preguntas obligatorias al empezar

Una a vez, en orden, las conocidas se saltan; como máximo cinco preguntas; tras cada una escribe «—qué decide». Solo se preguntan cosas que afectan al contenido, la estructura y la producción de la pieza.
Última frase: el valor conservador que se anota cuando no se puede responder, y que se puede descartar. El valor conservador solo se anota en valores de especificación (duración, relación, número de piezas, versión); la dirección que define de qué va la pieza (historia, tesis, estilo visual) si no se puede preguntar, se dan dos versiones para que elija el usuario; no se decide por él.

## 3. Especificaciones

| Elemento | Valor de partida | Nota |
Solo se escriben los números que deciden la estructura: duración, episodios o piezas, segmentos, caracteres, versión.
No se escriben el límite de duración del modelo ni el número de referencias (se cita la «capacidad» de las reglas de estructura); no se fija el formato (el formato va por preferencia del proyecto; solo se escribe lo que esta categoría exige del formato, como «la vertical hay que recomponer»).

## 4. Estructura

| Tramo | Duración | Proporción | Qué debe completar este tramo |
Una tabla de duración de referencia; los intervalos se encajan de extremo a extremo, de 0 al 100 %; las demás duraciones se convierten por proporción en una frase.
Tres restricciones duras.

## 5. Lista de recursos

| Tipo | Cantidad | Hay que hacer lámina | Nota |
Una frase clara: qué se genera, qué se usa con material real, qué nunca se genera.

## 6. Invocación de metodología

Los siguientes archivos están en `references/methods/`.
| Fase | Leer | Cómo lo usa esta categoría |
Se lista por S1 / S2–S3 / S4 / S5 / S6; en «leer» se llega al apartado; en «cómo lo usa» solo los valores o desviaciones de esta categoría.
Última frase: los métodos que esta categoría no usa.

## 7. Flujo de producción

| Fase | Qué hace esta categoría | Resultado |
Las ocho filas de S0–S7 están. Si esta categoría no hace algo en una fase, escribe «no lo hace» y el motivo.

## 8. Lista de aceptación

- [ ] Ítems comprobables; los números coinciden con las secciones 3 y 4.

## 9. Fallos frecuentes y arreglos

| Síntoma | Causa | Arreglo |
Solo los propios de esta categoría; los fallos generales (cambio de cara, eje cruzado, luz plana, deriva de labios…) no se escriben, van a [Generación y retrabajo](../methods/generationAndRevision.md), apartado 2.

## 10. Ejemplo

Frase de apertura: el ejemplo solo demuestra el uso; no es una plantilla; el contenido del proyecto se escribe según lo real.
- Requisito: una frase con las palabras textuales del usuario
- Valores fijados: las especificaciones decididas tras las preguntas de la sección 2
- Frase: cómo cae el criterio de esta categoría en este ejemplo
- Estructura aterrizada: según la duración de referencia de la sección 4, escribe tramo por tramo qué imágenes y sonido lleva esta pieza de verdad
- Primer entregable: el producto clave de S1 o S4 de esta categoría (cabecera de prompt, ficha de plano, tabla de pruebas, tabla de tiempos, tarjeta de pasos…), solo un fragmento
- Lo más fácil de fallar: dónde es más probable que se caiga este ejemplo y la contramedida
```

## Reglas de escritura

1. **No repitas la metodología.** Antes de querer escribir una regla general, comprueba si está en la metodología; si está, cita en la sección 6; si no está, primero complétala en la metodología y después cita.
2. **Un mismo número, un solo valor.** En las secciones 3, 4, 7 y 8 los números del mismo ítem deben coincidir; los intervalos de código de tiempo se encajan de extremo a extremo.
3. **Real y generado por separado.** En categorías donde la autenticidad prima (documental, promocional, e-commerce, competiciones), deja claro qué solo rellena la generación; no usar caras generadas, lecturas ni escenas reales para hacer pasar por real.
4. **El ejemplo debe coincidir con los números de este archivo.** Los códigos de tiempo de la sección 10 caen en los intervalos de la sección 4; las especificaciones en el rango de la sección 3; los prompts que aparezcan en el ejemplo obedecen las reglas de estructura del modelo elegido.
5. **Lenguaje llano.** Escribe en el tono de `references/responseStyle.md` para quien ejecuta; no escribas «la presente solución», «dimensión», «cadena de cierre».
