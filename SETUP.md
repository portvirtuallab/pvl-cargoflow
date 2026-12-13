# PVL CargoFlow · base de datos de cotizaciones (Google Sheet + Apps Script)

Cada cotización que envía un alumno desde CargoFlow o desde la web de Play Haulier:

1. se valida con el **PIN del curso**;
2. se **recalcula en el servidor** con la tarifa guardada en la hoja (el alumno no puede cambiar las cifras);
3. se guarda en **Quotes** (una fila por cotización) y en **Lines** (una fila por partida);
4. se envía por **correo** al alumno, con el **formador del curso en copia**.

Las hojas de trabajo ("Tú calculas") se guardan en **Worksheets** con su puntuación.

## Puesta en marcha (unos 10 minutos)

1. Crea una Google Sheet nueva en la cuenta de PVL, por ejemplo *PVL CargoFlow – Quotations DB*.
2. Abre **Extensiones → Apps Script**.
3. Pega `Code.gs` en el archivo por defecto.
4. Crea un archivo nuevo `Tariff.gs` y pega **todo** `assets/tariff.js`.
5. Ejecuta la función **`setup`** una vez y acepta los permisos (Hojas de cálculo y Gmail).
   Se crean las pestañas `Courses`, `Quotes`, `Lines`, `Worksheets` y `Settings`.
6. En **Courses** añade una fila por centro/curso: PIN, centro, curso, email del formador, TRUE.
   (El PIN `0000` de demo se crea solo: desactívalo antes de abrirlo a los alumnos.)
7. **Implementar → Nueva implementación → Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
   Copia la URL que acaba en `/exec`.
8. En CargoFlow → **Trainers → Quotation database**, pega la URL. Para que la usen todos los alumnos,
   ponla también en `assets/data.js` → `backend.url` antes de subir a GitHub.
9. La clave del formador está en **Settings → trainerKey**: sirve para listar las cotizaciones de un curso desde CargoFlow.

## Tarifa

- En CargoFlow → Trainers → Tariff puedes elegir *Basic* (la minitarifa de aula) o *Zoned* (con zonas por km y recargo de combustible), o editar cada valor.
- **Export JSON** y pégalo en `Settings → tariff`. Desde ese momento el servidor calcula con esa tarifa.

## Límites a tener en cuenta

- Gmail permite unos **100 correos/día** con cuenta gratuita y **1.500/día** con Google Workspace.
- Si se cambia el código hay que crear una **nueva versión** de la implementación (Gestionar implementaciones → Editar → Nueva versión), la URL no cambia.
- Opcional: en lugar de la pestaña `Courses`, `course()` puede leer los PIN de la hoja existente *Control Access PVL (Responses)*.

## Kilómetros por carretera (Google Routes API)

Opcional. Sin esto, el alumno escribe los kilómetros a mano y CargoFlow los marca como
«introducida a mano»; todo lo demás funciona igual.

1. En Google Cloud, sobre el proyecto que quieras: **habilita la Routes API** y asegúrate de que
   el proyecto tiene **cuenta de facturación**. Cada consulta se factura.
2. Crea una **clave de API** y restríngela a la Routes API.
3. En el editor de Apps Script: **Configuración del proyecto → Propiedades del script → Añadir**
   - Propiedad: `ROUTES_API_KEY`
   - Valor: la clave
4. Vuelve a ejecutar `setup()` para que se cree la pestaña **Routes**, o créala a mano con las
   cabeceras `Pair · Km · Provider · Profile · Looked up · Notes`.
5. Crea una **nueva versión** de la implementación para que el cambio de código entre en vigor.

**La clave nunca va en la web.** CargoFlow se sirve desde GitHub Pages: cualquier clave puesta en
`assets/` es pública y cualquiera podría gastar el presupuesto de rutas del curso. Por eso quien
llama a Google es este script, y el navegador solo habla con el script.

**Caché.** Cada par origen-destino consultado se guarda en la pestaña `Routes` y las siguientes
veces sale de ahí sin volver a facturar. En clase se repiten muchísimo los mismos pares, así que
la caché es lo que mantiene el coste bajo. Para forzar una consulta nueva, borra esa fila.

**Perfil de camión: no disponible aquí.** La Routes API tiene modo `TRUCK`, pero Google lo
concede a clientes concretos y **solo en Estados Unidos continental y Japón**. Para rutas
europeas no se puede usar. Por eso pedimos perfil de coche (`DRIVE`) y CargoFlow lo enseña
etiquetado como *estimación didáctica*, no como enrutado real de camión.

**Ambigüedad.** El país viaja siempre con el nombre del punto (`Irun, ES`) y además como
`regionCode`, porque un nombre suelto se resuelve mal: Google resolvía «Toledo» a Ohio. Si aun
así la dirección no encaja del todo, la respuesta trae `partialMatch` y CargoFlow avisa al alumno
de que revise los nombres antes de enviar la oferta.

## Cargas completas (FCL) entre centros

El simulador de cargas completas vive en la misma hoja y el mismo Apps Script que el
grupaje. No necesita ninguna API: la red es de tipo hub y radio, así que cada centro
guarda un solo número —los kilómetros hasta el hub de su país— y cada par de hubs con
servicio guarda una fila. Veinte centros tienen ciento noventa pares posibles, pero solo
hay veintidós cifras que escribir.

1. En el editor de Apps Script, crea un archivo `Fcl.gs` y pega **todo** `assets/fcl.js`.
   Se ejecuta tal cual, igual que `Tariff.gs`.
2. Crea otro archivo `FclServer.gs` y pega **todo** `FclServer.gs` del repositorio.
3. Vuelve a ejecutar `setup()`. Aparecen tres pestañas nuevas: `Centres`, `Trunks` y
   `Fcl`, las dos primeras ya rellenas con la red de ejemplo.
4. Crea una versión nueva de la implementación para que la web use el código nuevo.

### Las dos pestañas que tocas tú

**`Centres`** — un centro por fila.

| Columna | Qué poner |
|---|---|
| Id | Tres letras, sin repetir. Es lo que guardan las demás pestañas. |
| City, Country code, Country name | Lo que ve el alumno. El código de país decide si hay aduana. |
| Role | `hub` si es la puerta de ese país, `hub-corr` si esa puerta es un corresponsal y no un centro nuestro, `wh` un almacén propio, `agent` un agente. |
| Km to its hub | Kilómetros por carretera hasta el hub de su propio país. El hub lleva 0. |
| Km to its terminal | Solo los hubs: el acarreo entre la ciudad y su terminal. |

Cada país necesita exactamente una fila cuyo rol empiece por `hub`. Si un país se queda
sin ella, deja de poder cotizarse y la herramienta lo dice, en vez de colgarlo del hub de
otro país.

**`Trunks`** — una fila por pareja de hubs con servicio, en cualquier sentido.

| Columna | Qué poner |
|---|---|
| From hub, To hub | Los `Id` de los dos hubs. |
| Mode | `road` o `sea`. |
| Road km | Solo en los de carretera. |
| Sailing nm, Sea rate | Solo en los marítimos: millas y flete de una unidad. |

Si dos hubs no tienen fila, la herramienta busca un tercer hub que los una y muestra el
transbordo. Si tampoco lo hay, avisa de que no hay servicio.

### Las tarifas

Están en `Settings`, en la clave `fclTariff`, como JSON. Cambia los números y deja la
forma. Si lo vacías o lo rompes, vuelve a los valores por defecto en vez de cobrar cero.

`perKm` es el precio del kilómetro, `legMin` el mínimo de un tramo corto de recogida,
entrega o acarreo, `trunkMin` el mínimo de un tramo troncal por carretera, `thcOrigin` y
`thcDest` la manipulación en cada terminal, `fuelPct` el recargo de combustible sobre la
carretera, `clearExport` y `clearImport` los despachos de aduana, y `marginPct` el margen.

Las cifras que ves son **costes**. El margen es lo que las convierte en el precio del
cliente, y las dos cosas se guardan por separado en la pestaña `Fcl` para que no se
confundan nunca.

### Lo que no se toca desde la hoja

Qué países son de la Unión y cómo se acredita el origen preferencial no son ajustes de
curso, son normativa, así que viven en `FclServer.gs`. La aduana no tiene casilla: sale
de los dos códigos de país. Mismo país, nada. Los dos en la Unión, nada. Si no, sí,
también entre dos terceros países.

### Lo que el alumno no puede falsear

El navegador calcula para enseñar el desglose, pero lo que se guarda lo vuelve a calcular
el servidor con la red y la tarifa del formador. El precio, los kilómetros y la lista de
documentos que viajan en la petición se descartan.
