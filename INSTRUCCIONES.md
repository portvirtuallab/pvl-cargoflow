# PVL CargoFlow v2 · Cómo subirlo a GitHub y ponerlo en marcha

Tiempo total: unos 30 minutos. No hace falta usar la terminal; todo se hace desde el navegador.

Qué hay en esta carpeta:

| Archivo / carpeta | Qué es |
|---|---|
| `index.html` | Laboratorio CargoFlow (Academia, Mesa de cotización, Carga y viaje, Misiones, Click & Cargo, Formadores) |
| `playhaulier.html` | Nueva web pública de Play Haulier (servicios, red, flota, cotización, seguimiento) |
| `assets/` | Código, estilos, textos EN/ES, datos de rutas y la tarifa |
| `backend/Code.gs` | Servidor de la base de datos y el correo (Google Apps Script) |
| `backend/SETUP.md` | Guía detallada del servidor |
| `.nojekyll` | Archivo vacío que necesita GitHub Pages para servir la carpeta `assets` tal cual. **No lo borres.** |

---

## PASO 1 · Crear el repositorio (2 min)

1. Entra en <https://github.com> con la cuenta de PVL.
2. Arriba a la derecha: **+ → New repository**.
3. Rellena:
   - **Repository name:** `pvl-cargoflow`
   - **Public** (GitHub Pages gratis solo funciona con repositorios públicos)
   - No marques "Add a README".
4. Pulsa **Create repository**.

## PASO 2 · Subir los archivos (3 min)

1. Descomprime `pvl-cargoflow-v2.zip` en tu ordenador.
2. En la página del repositorio recién creado, pulsa el enlace **"uploading an existing file"**.
3. Abre la carpeta descomprimida, **selecciona todo su contenido** (no la carpeta, sino lo que hay dentro: `index.html`, `playhaulier.html`, `assets`, `backend`, `.nojekyll`, `README.md`, `INSTRUCCIONES.md`) y arrástralo a la página.
   - En Mac, `.nojekyll` está oculto: en el Finder pulsa **Cmd + Mayús + .** para verlo.
   - En Windows: Explorador → Vista → marcar **Elementos ocultos**.
4. Abajo, en "Commit changes", escribe `CargoFlow v2` y pulsa **Commit changes**.
5. Comprueba que en el repositorio ves las carpetas `assets` y `backend`, y el archivo `.nojekyll`.

## PASO 3 · Activar GitHub Pages (2 min)

1. En el repositorio: **Settings → Pages** (menú de la izquierda).
2. En **Build and deployment → Source**, elige **Deploy from a branch**.
3. **Branch:** `main` y carpeta `/ (root)` → **Save**.
4. Espera 1–2 minutos y recarga la página. Arriba saldrá: *"Your site is live at…"*

Tus direcciones serán (cambia `TU-USUARIO` por la cuenta de GitHub):

- Laboratorio: `https://TU-USUARIO.github.io/pvl-cargoflow/`
- Web Play Haulier: `https://TU-USUARIO.github.io/pvl-cargoflow/playhaulier.html`

✅ **En este momento ya funciona todo en modo vista previa**: las cotizaciones se calculan y se ve el correo en pantalla, pero todavía no se guardan en ninguna hoja ni se envían.

## PASO 4 · Conectar la base de datos y el correo (10 min)

Resumen (el detalle está en `backend/SETUP.md`):

1. Crea una Google Sheet nueva con la cuenta de PVL: *PVL CargoFlow – Quotations DB*.
2. **Extensiones → Apps Script**.
3. Borra lo que haya en `Código.gs` y pega todo `backend/Code.gs`.
4. Pulsa **+ → Secuencia de comandos**, llámalo `Tariff` y pega todo `assets/tariff.js`.
5. Guarda (💾). Arriba, en el desplegable de funciones, elige **setup** y pulsa **Ejecutar**. Acepta los permisos (Google avisará de "app no verificada": **Configuración avanzada → Ir a … (no seguro)**; es tu propio script).
6. Vuelve a la hoja: verás las pestañas `Courses`, `Quotes`, `Lines`, `Worksheets` y `Settings`.
7. En **Courses**, añade una fila por centro: `PIN | Centro | Curso | email del formador | TRUE`.
   Ejemplo: `4521 | CIFP Plaiaundi | Transporte y Logística 2º | ilopez@plaiaundi.com | TRUE`.
   Desactiva la fila de demo `0000` (pon `FALSE`) cuando lo abras a alumnos.
8. En Apps Script: **Implementar → Nueva implementación → ⚙ → Aplicación web**
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario**
   - **Implementar** → copia la **URL de la aplicación web** (acaba en `/exec`).

## PASO 5 · Pegar la URL en CargoFlow (2 min)

1. En GitHub, abre `assets/data.js` → icono del lápiz ✏️ (**Edit this file**).
2. Busca esta línea:
   ```js
   backend: { url: "" },
   ```
   y pega tu URL entre las comillas:
   ```js
   backend: { url: "https://script.google.com/macros/s/AKfy…/exec" },
   ```
3. **Commit changes**. En 1–2 minutos estará publicado.

**Prueba:** abre la web, haz una cotización con el PIN de un curso y tu email. Debe:
- aparecer una fila en `Quotes` y otra por partida en `Lines`;
- llegarte el correo, con el formador del curso en copia;
- poder buscarse en **Seguimiento** de la web de Play Haulier con la referencia y el email.

En CargoFlow → **Formadores → Base de datos de cotizaciones** verás el indicador en verde ("Conectada a Google Sheet"). Para listar las cotizaciones de un curso, usa la **clave del formador** que está en la hoja, pestaña `Settings → trainerKey`.

## PASO 6 · Ponerlo dentro del Google Site de Play Haulier (5 min)

En <https://sites.google.com/playpcs.com/playhaulier> (modo edición):

1. **Opción A, recomendada: sustituir la web antigua por la nueva.** En la página **Home** → **Insertar → Insertar** → pestaña **Por URL** → pega
   `https://TU-USUARIO.github.io/pvl-cargoflow/playhaulier.html?embed=1`
   → **Página completa** → ajusta el marco a todo el ancho y unos 2.000 px de alto.
2. **Opción B: solo la herramienta.** En las páginas **Haulier Calculator** o **Simulation**, inserta igual:
   `https://TU-USUARIO.github.io/pvl-cargoflow/?embed=1#calculator`
   (`?embed=1` oculta el pie de página para que quede integrado; `#calculator` abre directamente la mesa de cotización).
3. **Publicar** el sitio.

Direcciones útiles para compartir con los centros:

| Para | Dirección |
|---|---|
| Mesa de cotización directa | `…/pvl-cargoflow/#calculator` |
| Hoja de trabajo / simulador | `…/pvl-cargoflow/#simulator` |
| Formadores (tarifa y base de datos) | `…/pvl-cargoflow/#trainer` |
| Web en español | `…/pvl-cargoflow/playhaulier.html?lang=es` |

---

## Cambios habituales más adelante

- **Cambiar la tarifa para todos:** CargoFlow → Formadores → Tarifa → ajusta → **Exportar JSON** → pégalo en la hoja, `Settings → tariff`. El servidor calcula con esa tarifa desde ese momento. (Lo que se guarda en "Guardar tarifa" solo afecta al navegador del formador.)
- **Añadir un centro:** una fila nueva en `Courses`. No hay que tocar GitHub.
- **Añadir una ruta:** edita `assets/data.js` → `routes` (en el propio archivo están las instrucciones).
- **Cambiar el código del servidor:** después de editar `Code.gs`, **Implementar → Gestionar implementaciones → ✏️ → Versión: Nueva versión → Implementar**. La URL no cambia.
- **Actualizar archivos de la web:** en GitHub, **Add file → Upload files** y arrastra los archivos nuevos: se sustituyen los que tienen el mismo nombre.

## Si algo no va

| Síntoma | Solución |
|---|---|
| La web sale sin estilos | Falta `.nojekyll` o la carpeta `assets` no se subió entera. |
| "No se ha podido enviar: el PIN del curso no está activo" | El PIN no está en `Courses` o tiene `FALSE` / fecha caducada. |
| "No se ha podido enviar: HTTP 401/403" | La implementación no está en "Cualquier usuario". Crea una nueva implementación. |
| No llega el correo | Mira la carpeta de spam; revisa el límite diario de Gmail (100/día gratis, 1.500/día Workspace). |
| El indicador del formador sigue en amarillo | La URL de `data.js` no acaba en `/exec` o no se ha publicado aún (espera 2 min y recarga con Ctrl+F5). |
