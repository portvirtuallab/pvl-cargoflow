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
