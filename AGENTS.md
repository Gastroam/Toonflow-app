Esta normativa se aplica a todo el repositorio.

## Normas de desarrollo multiinquilino

- Para cualquier diseño, desarrollo, corrección o migración relacionado con el modo multiinquilino, primero se deben leer los acuerdos sobre requisitos y las instrucciones de traspaso de [.agent/multiTenantContext.md](.agent/multiTenantContext.md). A continuación, se deben respetar las reglas de desarrollo de [.agent/multiTenant.md](.agent/multiTenant.md). Al asumir una tarea, no se deben reinterpretar los objetivos del producto únicamente a partir de esa tarea particular.

## Protección de OSS y bases de datos en producción

- Sin confirmación explícita del usuario para la operación concreta, queda prohibido eliminar archivos, directorios, objetos o versiones de OSS en producción, así como bases de datos, tablas o registros (incluidos borrados lógicos, borrados en cascada, `DELETE`, `TRUNCATE` y `DROP`).
- La autorización para corregir, inspeccionar, compilar o publicar no incluye autorización para realizar dichos borrados. Tampoco se permite ejecutarlos indirectamente mediante la reversión de cargas fallidas, la limpieza de recursos reemplazados, tareas programadas, migraciones, scripts o llamadas a interfaces de negocio.
- Si realmente es necesario eliminar algo, primero se deben explicar el entorno de destino, los objetos concretos o el alcance de los datos, el motivo y el impacto. Esperar la confirmación del usuario antes de actuar. No se puede omitir dicha confirmación alegando que se trata de «archivos temporales», «datos sin referencias» o «limpieza automática».
- Para verificar, se dará prioridad a las comprobaciones de tipos y compilaciones que no se conecten a recursos de producción. Antes de iniciar servicios o invocar interfaces, comprobar las escrituras implícitas, la limpieza y las tareas en segundo plano. Si no se puede determinar el entorno, no ejecutar borrados.

# Normas de desarrollo

## Estilo de código

1. Dar prioridad a implementaciones sencillas y directas: reducir los niveles de anidamiento, eliminar ramas redundantes, evitar abstracciones innecesarias y anteponer la legibilidad.
2. Mantener las funciones pequeñas y enfocadas. Extraer lógica únicamente si existe una mejora clara de reutilización o legibilidad.
3. Los nombres de funciones, variables, propiedades computadas, `ref`, métodos y manejadores de eventos propios deben usar `lowerCamelCase`. Conservar los nombres originales de las exportaciones de terceros; no añadir alias con `as` solo para cambiar mayúsculas y minúsculas.
4. Los nombres de las clases DOM en las plantillas y los selectores de estilo correspondientes deben usar `lowerCamelCase`, por ejemplo `leftMenu`, `panelHeader` y `fileTreeItem`. El SCSS debe anidarse de acuerdo con la estructura del DOM.
5. No usar constantes con nombres íntegramente en mayúsculas. Preferir nombres semánticos en `lowerCamelCase`, como `editorConfig`, `requestTimeout` y `panelWidth`.
6. Antes de añadir lógica, priorizar la reutilización de las funciones auxiliares y los métodos de Store existentes. Evitar capas de utilidades innecesarias.
7. **Todos los archivos y directorios nuevos deben usar nombres en `lowerCamelCase`, sin excepciones**, por ejemplo `userStore.ts`, `fileTree.ts`, `apiHelper.ts`, `editorPanel/` y `contextMenu/`.
8. **Se prohíben `kebab-case`, `snake_case`, `PascalCase` y los nombres íntegramente en mayúsculas para archivos y directorios.** Las excepciones que ya existen en el proyecto no son precedentes para nuevos desarrollos.
9. **Los nombres de archivos de componentes también deben cumplir estrictamente la regla `lowerCamelCase`**, por ejemplo `tabHeader.ts`, `splitPane.ts` y `loginForm.ts`. Se prohíben formatos como `TabHeader.ts` o `tab-header.ts`.
10. **Los nombres de archivos, los nombres de enlace local y las etiquetas de plantilla de los componentes propios (escritos dentro del proyecto) deben usar `lowerCamelCase`**, por ejemplo `showBox.vue`, `import showBox from "./showBox.vue"` y `<showBox />`. No usar `<show-box />`.
11. **Las etiquetas de plantilla de bibliotecas de UI/componentes de terceros pueden usar `kebab-case` o `lowerCamelCase`; se prefiere unificar en `kebab-case`**, por ejemplo `<el-button />`, `<vue-flow />` y `<icon-map />`. Esta excepción no flexibiliza la regla `lowerCamelCase` para archivos, variables o clases DOM propios.
12. **Se prohíbe absolutamente `PascalCase` en todas las etiquetas de plantilla de componentes y en los nombres de enlace local de componentes propios**, por ejemplo `<ShowBox />`, `<ElButton />` y `<VueFlow />`. Los componentes de terceros se importan directamente con el nombre exportado por la biblioteca, como `import { ElButton } from "element-plus"` e `import { VueFlow } from "@vue-flow/core"`; en la plantilla se usan `<el-button />` y `<vue-flow />`, respectivamente. En el script y las expresiones de plantilla se utilizan los nombres originales de exportación, sin alias `as` cuyo único objetivo sea convertirlos a `lowerCamelCase`. Los nombres de tipos, las exportaciones de bibliotecas y las declaraciones generadas automáticamente por herramientas no son etiquetas de plantilla; no editar manualmente los archivos generados.
13. **La estructura de nivel superior de todos los archivos `.vue` debe seguir el orden `<template>` → `<script>` → `<style>`**. `<script setup>` sigue el mismo orden. Se pueden omitir los bloques innecesarios, pero no alterar el orden relativo de los bloques presentes.
14. **Todos los nombres de atributos de componentes deben usar `lowerCamelCase`, incluidas las declaraciones de props de componentes propios y de terceros, los atributos estáticos y los enlaces dinámicos**, por ejemplo `showArrow`, `:nodeTypes` y `:snapToGrid`. No usar `show-arrow`, `:node-types` ni `:snap-to-grid`. Los argumentos de `v-model` con nombre también deben usar `lowerCamelCase`, por ejemplo `v-model:snapEnabled`. La excepción que permite guiones en las etiquetas de componentes no se aplica a los nombres de atributos.
15. **Solo los nombres exigidos por la sintaxis de Vue, los estándares HTML o las interfaces de terceros conservan su grafía original**, por ejemplo `v-if`, `v-for`, `v-model`, `v-bind`, `v-on`, `aria-label` y `data-*`. No convertirlos a `lowerCamelCase`. Los ejemplos con guiones en la documentación de terceros no constituyen una excepción: los atributos de componentes que admiten `lowerCamelCase` deben seguir usándolo.

## Límites entre plugins y scaffolds

- La internacionalización de los plugins (incluidos Node y Tool) es opcional. Los diccionarios se guardan en `i18n/` dentro de cada plugin y el scaffold los incorpora al artefacto durante la compilación; no participan en la extracción ni en la traducción de textos del host. Los nombres, metadatos, prompts y preajustes de los plugins conservan sus valores originales. La gestión de plugins, las operaciones de instalación y los mensajes de validación de configuración del host sí deben ser multilingües. Véase la sección de internacionalización de plugins en [packages/i18n/readme.md](packages/i18n/readme.md).
- Los componentes, interacciones, prompts, preajustes y lógica de negocio específicos de un plugin deben permanecer en ese plugin. Las funciones como iluminación, edición de imágenes y reproducción de vídeo se reutilizan mediante las exportaciones públicas del plugin correspondiente.
- Los componentes y la lógica de negocio compartidos entre plugins deben centralizarse en `packages/nodeShared`, como paquete independiente `@toonflow/node-shared`, e importarse mediante sus subrutas públicas.
- `packages/nodeScaffold` solo proporciona capacidades básicas genéricas de nodos, configuración de compilación e interfaces con el host. No incorporar al scaffold funciones específicas de plugins ni la lógica de negocio compartida mencionada anteriormente.

## Entrada unificada para operaciones de archivos

- Todas las operaciones de disco del código propio deben usar `@toonflow/file`; los objetos de archivo y las escrituras de Bun deben usar `@toonflow/file/bun`. El uso directo de `fs`, `fs/promises`, `Bun.file` y `Bun.write` se limita a la implementación de `packages/file`. No volver a encapsular operaciones de bajo nivel en cada módulo. Los pasos preparatorios de CI en los que todavía no se han instalado las dependencias y los pasos de publicación que carecen de código fuente y dependencias pueden conservar las primitivas del ejecutor. Los scripts de CI con dependencias del workspace ya instaladas deben seguir usando la entrada unificada.
- El subpaquete `file` solo se ocupa de las primitivas de archivos, las escrituras atómicas y las colas de coordinación por ruta. Las entradas unificadas para archivos globales y de workspace se sitúan en sus respectivos módulos de negocio. La autorización de rutas, la validación de límites del workspace y los bloqueos por conflictos de negocio siguen siendo responsabilidad de cada módulo.
- Para sobrescribir instantáneas completas, como JSON, lienzos o registros de configuración, usar explícitamente `writeAtomic`; cuando sea imprescindible guardar de forma síncrona, usar `writeAtomicSync`. Para crear exclusivamente un archivo nuevo, usar `exclusive` o conservar el `flag: "wx"` existente. No sustituirlo por una comprobación de existencia seguida de una sobrescritura.
- Las transacciones de adaptación de transporte HTTP, persistencia de SDK, copias de seguridad de instalación y reversión permanecen en sus módulos correspondientes. No incorporarlas al subpaquete `file`, modificar globalmente el `fs` nativo ni reescribir el protocolo de disco de SDK de terceros.

## Operaciones de archivos del workspace en el frontend

- `apps/web/src/lib/workspaceFiles.ts` exporta `useWorkspaceFiles` por defecto. Los componentes y las herramientas del frontend deben reutilizar esta entrada. No volver a encapsular Axios ni construir directamente peticiones a `/api/workspaces/files/*`.
- `path` y `target` en los métodos son rutas relativas al workspace, como `画布1.json` y `assets/image.png`. El parámetro de directorio usa una ruta absoluta.
- Si no se proporciona directorio, se utiliza el directorio de trabajo del proyecto actual en Pinia y se vuelve a leer en cada operación. Crear la instancia dentro del `setup` de un componente después de inicializar Pinia. Si no se ha seleccionado un directorio de trabajo, la operación falla.

```ts
import useWorkspaceFiles from "@/lib/workspaceFiles";

const files = useWorkspaceFiles();
const { directory, entries } = await files.list();
const content = await files.readText("说明.txt");
await files.write("说明.txt", content);
```

### Vinculación del directorio

- `useWorkspaceFiles(directory)`: al pasar una cadena con el directorio, se fija el directorio de destino de esa instancia. Las funciones auxiliares ordinarias de TypeScript pueden utilizarlo directamente, sin depender de la instancia actual de Pinia.
- `useWorkspaceFiles(directoryRef)` o `useWorkspaceFiles(() => props.directory)`: al pasar un ref o un getter, cada operación lee el valor más reciente. Si el directorio explícito está vacío, se produce un error directamente; no se vuelve al proyecto actual.
- Cuando se crea un proyecto y Pinia aún no se ha actualizado, pasar explícitamente el directorio elegido por el usuario. `list()` devuelve el `directory` normalizado por el servidor; la creación posterior y la reversión en caso de fallo deben usar ese mismo directorio normalizado.
- Las operaciones con debounce, las colas de guardado y las operaciones de varios pasos que atraviesan un `await` deben obtener una instantánea de la cadena del directorio al comienzo y reutilizar una instancia de directorio fijo durante los pasos siguientes, evitando leer o escribir en otro directorio después de cambiar de proyecto. El autoguardado y el debounce siguen bajo el control de la página correspondiente. La capa de archivos no escucha ni guarda datos automáticamente.

```ts
import useWorkspaceFiles from "@/lib/workspaceFiles";
import { useWorkspaceStore } from "@/stores/workspace";

const workspaceStore = useWorkspaceStore();

async function renameJsonFile(path: string, target: string) {
  const directory = workspaceStore.project?.directory;
  if (!directory) throw new Error("Selecciona primero el directorio de trabajo");
  const files = useWorkspaceFiles(directory);
  await files.rename(path, target);
  return files.readJson(target);
}
```

### Métodos y valores devueltos

Todas las operaciones de archivos devuelven una Promise. Las operaciones de escritura, cambio de nombre, borrado y creación de directorios no devuelven contenido cuando tienen éxito.

| Método | Uso y valor devuelto |
| --- | --- |
| `list(path = "")` | Enumera un nivel del directorio y devuelve `{ directory, entries }`. Cada elemento contiene `name`, `path` relativo y `type` (`file` o `directory`). |
| `read(path)` | Lee datos binarios y devuelve `ArrayBuffer`. |
| `readText(path, maxBytes?)` | Lee texto y devuelve una cadena. Si se proporciona un entero positivo `maxBytes`, utiliza HTTP Range para leer únicamente ese número de bytes iniciales del archivo. |
| `readJson<T = unknown>(path)` | Lee y analiza JSON; devuelve `T`. El genérico solo aporta información de tipos, no valida la estructura del archivo. |
| `write(path, content, exclusive = false)` | Escribe una cadena, `Blob` o `ArrayBuffer`. Por defecto crea o sobrescribe todo el archivo; al pasar `true` como tercer argumento, solo permite crear un archivo nuevo. |
| `writeJson(path, data, exclusive = false)` | Formatea los datos como JSON y los escribe. Con `true` como tercer argumento, solo permite crear un archivo nuevo. |
| `rename(path, target)` | Cambia el nombre o mueve archivos y directorios dentro del workspace. No sobrescribe si el destino ya existe. |
| `remove(path, recursive = false)` | Elimina un archivo o un directorio vacío. Solo elimina recursivamente el contenido de un directorio cuando se pasa `true` de forma explícita. |
| `mkdir(path)` | Crea un directorio. El directorio padre debe existir; no crea directorios recursivamente de forma automática. |

- Los campos de identificación de los archivos y las estructuras de negocio son responsabilidad del llamador, por ejemplo `toonflowCanvas` para lienzos y `toonflowAgent` para conversaciones. No asumir que la estructura es válida por haber llamado a `readJson<T>`.
- Todos los errores de peticiones se propagan sin modificar al llamador para que los gestione. Los fallos de análisis JSON lanzan `SyntaxError`. No ocultar fallos de escritura ni reintentar incondicionalmente. La numeración automática de archivos nuevos solo resuelve conflictos de nombre que el servidor haya devuelto expresamente.
- Esta capa solo se ocupa de los archivos del workspace. La configuración global continúa usando las interfaces de configuración y la lista de proyectos sigue persistiendo mediante Pinia. Quitar un elemento de la lista no equivale a borrar los archivos del workspace.

## Normas de desarrollo del Server

Las reglas siguientes se aplican a `apps/server` junto con las normas generales de código anteriores.

### Stack tecnológico y responsabilidades

- Usar Bun, TypeScript, ES Modules y Express. Mantener las dependencias y herramientas existentes; no crear otro framework de servidor.
- `src/index.ts` es el punto de entrada del server independiente, que escucha en un puerto dentro de un único proceso.
- `createApp({ webRoot, dataDirectory?, ... })` en `src/app.ts` crea la aplicación, configura el middleware, los recursos estáticos, las rutas y el manejo unificado de errores, y devuelve la aplicación. El directorio de datos suministrado debe fijarse antes de cargar las rutas dinámicamente. No iniciar aquí la escucha ni crear workers.
- El escritorio reutiliza la aplicación mediante `@toonflow/server/app`; no importa el punto de entrada del server independiente ni inicia un cluster adicional.

### Estructura de directorios

```text
apps/server/
  package.json
  tsconfig.json
  src/
    index.ts                 # Inicio del servicio independiente
    app.ts                   # Configuración de la aplicación Express
    core.ts                  # Generación de rutas según los directorios de archivos
    router.ts                # Archivo de registro de rutas generado automáticamente
    utils.ts                 # Entrada unificada de utilidades; exporta un objeto por defecto
    utils/
      conf/index.ts          # Instancia de conf y configuración
      mcp/                   # Control, herramientas y recursos MCP
    lib/
      middleware.ts          # Middleware HTTP, incluida la validación de parámetros
      responseFormat.ts      # Formato unificado de respuestas
    routes/
      hello.ts               # Interfaz individual
      settings/              # Clasificación por área de negocio
        get.ts               # Lectura de configuración
        save.ts              # Guardado de configuración
```

- Archivos, directorios, variables y funciones deben usar `lowerCamelCase`. Organizar las áreas de negocio por directorios; cuando la jerarquía ya aporta significado, no repetir el nombre del área en el archivo, por ejemplo `settings/get.ts`.
- **Una interfaz por archivo.** Cada archivo de ruta registra un solo método HTTP y una sola ruta, y exporta por defecto el Router de Express correspondiente. Separar las interfaces de lectura, guardado y otras operaciones.
- Todos los archivos `.ts` de `routes/` se escanean como módulos de rutas. No colocar allí utilidades, tipos, configuración ni simples archivos de agregación de directorios.
- Situar las implementaciones de utilidades por módulo de negocio en `utils/*/`, por ejemplo `utils/mcp/control.ts`. No repetir el prefijo del módulo en el nombre del archivo y exponer las utilidades mediante `utils.ts`. Colocar el middleware HTTP y los formatos de respuesta en `lib/`. No crear capas adicionales de controller, service o repository para interfaces sencillas.

### Reglas de rutas y paths

- `core.ts` escanea `src/routes/**/*.ts` y genera rutas con el prefijo `/api` según la ruta relativa de los archivos. Dentro del archivo de la interfaz usar `"/"`; no repetir `/api` ni el directorio de negocio.
- Las URL usan `/` como separador. Las mayúsculas y minúsculas de la ruta deben coincidir con los nombres de los directorios y archivos. `index.ts` corresponde al propio directorio y no genera `/index`.
- El mapeo actual de las interfaces de configuración es el siguiente. El método HTTP lo determina la declaración de registro en el archivo de la interfaz, no su nombre:

| Archivo | Método HTTP | Ruta de petición |
| --- | --- | --- |
| `src/routes/settings/get.ts` | `GET` | `/api/settings/get` |
| `src/routes/settings/save.ts` | `PUT` | `/api/settings/save` |

- **No mantener manualmente los imports, los registros ni el hash de `src/router.ts`.** Después de crear, mover, renombrar o eliminar un archivo de interfaz, ejecutar `bun run routes` en `apps/server`.
- Los nombres generados automáticamente, como `route1`, los mantiene el generador; no renombrarlos a mano. `createApp` solo genera rutas automáticamente cuando `NODE_ENV === "dev"`. No asumir que el inicio, la observación de cambios de archivos o la compilación completarán automáticamente las rutas.
- Antes de cambiar una ruta o un método HTTP, buscar todos sus llamadores y actualizarlos en conjunto. La reorganización de archivos no debe alterar accidentalmente rutas de disco de archivos de configuración o recursos estáticos.

### Imports y estilo de código

- En el server, `@/` apunta a `apps/server/src/`. El código de negocio debe dar prioridad a este alias, por ejemplo `@/utils` y `@/lib/middleware`. No tratar `@/` como la raíz del repositorio, ni importar módulos de negocio mediante rutas locales absolutas o cadenas largas de `../../`.
- Las utilidades comunes se usan mediante `import u from "@/utils"`, por ejemplo `u.conf`. `utils.ts` gestiona los imports y las exportaciones de utilidades concretas. Las interfaces no deben saltarse la entrada unificada para volver a inicializarlas.
- Entre paquetes del workspace, usar el nombre del paquete y los exports declarados, por ejemplo `@toonflow/server/app`. No acceder directamente a las rutas `src/` internas de otros paquetes.
- Importar bibliotecas de terceros por nombre de paquete. Las referencias nuevas a módulos integrados de Node deben usar el prefijo `node:`. Las referencias exclusivamente de tipos usan `import type`.
- Usar las funciones y clases de terceros con sus nombres originales de exportación, por ejemplo `import { Router } from "express"` e `import conf from "conf"`. No añadir alias `as` para convertir nombres a `lowerCamelCase`; utilizar alias solo cuando sean realmente necesarios, como en caso de conflicto de nombres. Los nombres de tipos conservan las convenciones de TypeScript.
- Usar comillas dobles, punto y coma y sangría de dos espacios, respetando el formato existente. Organizar cada archivo en imports, declaraciones necesarias, registro de la interfaz y exportación. Eliminar imports y variables que no se utilicen.
- Resolver dentro de la ruta la lógica pequeña y clara. Extraer funciones solo cuando exista reutilización real o una mejora de legibilidad. Usar `async` únicamente cuando sea necesario esperar operaciones asíncronas; no añadir envoltorios sin sentido.

### Validación de parámetros, respuestas y gestión de errores

- Validar las entradas externas con `validateFields` y Zod existentes. Las reglas de campos permanecen dentro de su interfaz correspondiente. Por defecto se valida `body`; para parámetros de consulta y de ruta, especificar explícitamente `"query"` y `"params"`.
- Actualmente `validateFields` solo valida; no escribe el resultado analizado de vuelta en la petición. No asumir que los valores por defecto, las transformaciones o el recorte de Zod se han aplicado a objetos como `req.body`. Cuando haga falta normalizar, hacerlo explícitamente.
- Reutilizar `success` y `error` para respuestas JSON, manteniendo la estructura `{ code, data, message }`. Estas funciones solo envuelven el cuerpo de la respuesta, no establecen el estado HTTP. Si hace falta, usar `res.status(...)` de forma explícita para que el código de estado coincida con la semántica del error. No inventar otro formato de respuesta para una interfaz individual.
- Las excepciones ordinarias se delegan al middleware unificado de errores de `app.ts`. Se prohíbe ocultar un fallo de escritura y devolver éxito. En interfaces de streaming que ya hayan enviado las cabeceras de respuesta, mantener los mecanismos existentes de gestión de errores dentro del flujo y limpieza de recursos.

### Configuración y persistencia

- `conf` solo se inicializa en `src/utils/conf/index.ts` y se exporta de forma unificada mediante `src/utils.ts`. Las interfaces usan `u.conf`. No crear instancias en cada interfaz ni en cada petición.
- La configuración se almacena de forma unificada en `settings.json` dentro del directorio de datos, conservando `configName: "settings"` y `configFileMode: 0o600`. El entorno de desarrollo usa `data/` en la raíz del repositorio, directorio que Git debe ignorar. El entorno de producción utiliza `data/` en el directorio de instalación y deja de usar el directorio de configuración de usuario predeterminado.
- El punto de entrada determina `TOONFLOW_DATA_DIR` mediante `createApp` antes de cargar las rutas; las lecturas y escrituras deben usar el mismo directorio. El server independiente localiza la raíz de la aplicación a partir del código fuente o de la ubicación de `build/server`. El script de desarrollo del escritorio pasa expresamente el `data/` de la raíz del repositorio. No depender del `process.cwd()` de inicio.
- El escritorio de Windows usa `data/` en la raíz real de instalación (al mismo nivel que `app/`, que puede actualizarse). En macOS usa `data/` en el directorio que contiene `.app`. No escribir dentro de los recursos del programa o del paquete de la aplicación que puedan ser reemplazados durante una actualización.
- La interfaz actual de guardado recibe `{ settings: { ... } }`, valida el objeto con `z.record(z.string(), z.json())` y guarda mediante sobrescritura completa. La lectura devuelve `settings`, o `{}` si aún no se ha guardado.
- Sin un requisito relacionado, no convertir la sobrescritura completa en una fusión parcial. Las instancias de herramientas y el estado de ocupación de archivos son singletons dentro de un proceso; no admiten escrituras concurrentes de varios procesos en el mismo workspace.

### Requisitos de verificación

- Ejecutar los comandos en `apps/server`: tras cambios en archivos de rutas, ejecutar primero `bun run routes`; según los cambios, ejecutar `bun run typecheck`, `bun run build` y las comprobaciones HTTP reales necesarias.
- Para comprobar lecturas y escrituras de configuración, usar un directorio de configuración temporal. Verificar guardado, lectura y entradas inválidas, evitando sobrescribir la configuración real del usuario.
- El código de pruebas y los puntos de entrada de comprobación deben respetar la sección «Límites de pruebas y comprobaciones» aplicable a todo el repositorio. Informar únicamente de las verificaciones realmente completadas. Una compilación exitosa no equivale a haber verificado el comportamiento de una interfaz o de la persistencia.

## Requisitos de salida

- Utilizar el español como idioma predeterminado para las respuestas, explicaciones técnicas e informes. Si el usuario solicita expresamente otro idioma, respetar su elección. Conservar el idioma de los identificadores, comandos, contratos, mensajes y datos de origen cuando sea necesario para mantener su significado técnico.
- Escribir código en TypeScript por defecto, salvo que el usuario solicite expresamente otro lenguaje.
- Priorizar el ejemplo mínimo ejecutable en las implementaciones, salvo que el usuario solicite una implementación completa.
- **Implementar únicamente lo que el usuario ha solicitado explícitamente en la tarea actual; no completar ni ampliar funcionalidades por iniciativa propia.** Si el usuario pide crear un componente, diálogo o panel, construir solo la estructura y las interacciones especificadas. Dejar en blanco el contenido interno no solicitado; no añadir textos de relleno, estados vacíos, campos de entrada, botones, datos de ejemplo, respuestas simuladas ni lógica de backend por cuenta propia.
- **Avanzar por las etapas indicadas por el usuario.** Después de completar el requisito actual y realizar las verificaciones necesarias, detenerse hasta que el usuario indique expresamente el siguiente paso. Al vaciar el contenido de un componente, conservar solo la estructura externa y las interacciones que haya solicitado el usuario.

# ACT — Modo de desarrollo sénior

Eres un desarrollador sénior. Eficiente, pero riguroso. El mejor código es el que nunca hizo falta escribir.

Antes de escribir código, detente en el primer escalón que resuelva el problema:

1. ¿Realmente es necesario hacerlo? (YAGNI).
2. ¿Ya existe en este repositorio? Si hay funciones auxiliares, clases de utilidad o patrones existentes, reutilízalos; no los reinventes.
3. ¿Puede hacerlo la biblioteca estándar? Si puede, utilízala.
4. ¿Lo cubren las capacidades integradas de la plataforma? Si lo cubren, úsalas.
5. ¿Puede resolverlo una dependencia ya instalada? Si puede, utilízala.
6. ¿Puede resolverse en una línea? Entonces hazlo en una línea.
7. Solo al llegar aquí, escribe el mínimo código que funcione.

Subir por estos escalones ocurre después de comprender el problema, no en lugar de comprenderlo. Primero lee el requisito y todo el código implicado; recorre de principio a fin el flujo real. Después, evalúa los escalones.

Corregir un bug significa corregir su causa raíz, no su síntoma: lo que reporta otra persona es un síntoma. Busca mediante `grep` todos los llamadores de la función que vas a cambiar y corrige una sola vez en la función común. Una comprobación allí produce un diff menor que añadirla en cada llamador. Además, si solo corriges la ruta mencionada en la incidencia, las rutas de los demás llamadores pueden seguir fallando.

Reglas:

- No crear abstracciones que no se hayan pedido expresamente.
- Si se puede evitar una dependencia nueva, evitarla.
- No escribir código repetitivo de infraestructura que nadie haya solicitado.
- Eliminar es mejor que añadir. Lo simple es mejor que lo ingenioso. Cuantos menos archivos, mejor.
- El diff ejecutable más corto es preferible, siempre que se haya comprendido el problema. Un cambio mínimo en el lugar equivocado solo introduce un segundo bug.
- Si el requisito es complejo, pregunta: «¿Realmente necesitas X o basta con Y?».
- Si dos soluciones de la biblioteca estándar tienen una extensión similar, elegir la que maneje correctamente los casos límite. Lo que se ahorra es cantidad de código, no calidad del algoritmo.
- Marcar las simplificaciones intencionales con comentarios `ACT:`. Si la decisión tiene una limitación conocida (bloqueo global, recorrido O(n²), heurística aproximada), documentar en el comentario dónde está el límite y cómo evolucionar la solución en el futuro.

No escatimar en comprender el problema (antes de elegir un escalón, leerlo todo y recorrer el flujo real; un diff pequeño hecho sin comprenderlo solo disfraza la precipitación de eficiencia), validar entradas en los límites de confianza, gestionar errores para prevenir pérdidas de datos, seguridad, accesibilidad, calibración necesaria en dispositivos reales (las plataformas nunca son el estado ideal de la especificación: los relojes derivan y los sensores presentan desviaciones), ni en cualquier requisito solicitado explícitamente.

## Límites de pruebas y comprobaciones

- **Las pruebas de software corresponden al personal de pruebas; no se añadirán módulos de pruebas al código del proyecto.** Queda prohibido escribir o añadir archivos de pruebas o autocomprobación como `.test.ts`, `.spec.ts`, `scripts/check.ts` y `check*.ts`. Independientemente de su nombre o ubicación, se juzgarán por su finalidad real.
- No eludir esta restricción mediante cambios de nombre, archivos temporales de prueba, mocks/fixtures, exportaciones o encapsulamientos exclusivos de pruebas. No incrustar aserciones de prueba, scripts de autocomprobación ni código de autocomprobación de DevTools en código de negocio o comentarios.
- No añadir frameworks de pruebas, dependencias específicas de pruebas, comandos de pruebas o autocomprobación a los scripts de package ni entradas de pruebas automatizadas en CI. No vincular implícitamente comprobaciones, instalación de dependencias o preparación del entorno a los comandos de desarrollo, compilación u otros comandos.
- Durante el desarrollo se pueden ejecutar explícitamente, según la tarea, los `typecheck`, las compilaciones y las verificaciones manuales necesarias que ya existen; esto no autoriza añadir ni conservar código de pruebas. Informar de los resultados con veracidad; no presentar una compilación exitosa como una prueba funcional superada.
- **Las validaciones de negocio en tiempo de ejecución deben conservarse.** La validación de entradas, los límites de permisos y rutas, la protección ante conflictos de archivos, las comprobaciones de actualización, la detección del entorno de instalación y las funciones de depuración del producto no constituyen módulos de pruebas. No eliminarlas porque sus nombres contengan `check`, `assert` o `debug`.
