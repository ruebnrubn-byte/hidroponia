# Registro de riego · hidroponía

App web para registrar a diario el riego por bloque y válvula (colector, drenado, humedad, CE y pH), con resumen gerencial y alertas. Funciona **sin internet** en el celular y sincroniza con **Google Sheets** cuando hay conexión. Acceso libre: no pide código ni usuario.

**La app no trae datos de ninguna finca.** Todo vive en un solo archivo de Google Sheets: una pestaña **Valvulas** con todas las fincas, bloques, válvulas y goteros, y una pestaña **Registros <finca>** por cada finca. En el celular se elige la finca en la primera pantalla.

## Archivos

| Archivo | Para qué sirve |
|---|---|
| `index.html` | La app completa: pestañas **Registro**, **Resumen gerencial** y **Datos** (tabla por fecha, rango y bloque, con descarga a Excel). |
| `manifest.webmanifest`, `icono-192.png`, `icono-512.png` | Permiten instalarla en el celular como una app. |
| `sw.js` | Guarda la app en el celular para abrirla sin internet. |
| `apps-script/Codigo.gs` | Código que se pega en Google Sheets para recibir y entregar los datos. |
| `herramientas/crear_hoja_base.py` | Convierte un Excel "Riego diario" de una finca en filas para la hoja de Google (opcional). |

Aparte (no se sube a GitHub): `Riego_hidroponia_base.xlsx`, el libro inicial de la hoja de Google con la finca Piloto (pestaña *Registros Piloto* con los días 10 y 11 de diciembre).

---

## Paso 1 · Crear la hoja de Google y el receptor (10 minutos)

1. Sube `Riego_hidroponia_base.xlsx` a Google Drive y ábrelo. Menú **Archivo → Guardar como Hojas de cálculo de Google**. Trabaja sobre esa copia (la de Google, no el .xlsx).
   Trae las pestañas **Parametros**, **Valvulas** y **Registros Piloto**.
2. En esa hoja: **Extensiones → Apps Script**.
3. Borra lo que aparece, pega todo el contenido de `apps-script/Codigo.gs` y guarda (ícono de disquete).
4. Botón **Implementar → Nueva implementación**.
   - Tipo (engranaje): **Aplicación web**.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier persona**.
5. **Implementar** → acepta los permisos con tu cuenta (si aparece "Google no verificó esta app": *Configuración avanzada → Ir a …*).
6. Copia la **URL de la aplicación web** (termina en `/exec`).

> Si después cambias el código del script: **Implementar → Administrar implementaciones → editar → Versión: nueva**. Así la URL no cambia.

Para comprobar que quedó bien, abre la URL en el navegador: debe decir `"Receptor de riego activo"` y la lista de fincas.

### Agregar otra finca

En la misma hoja: una fila en **Parametros** (finca, cultivo, metas) y sus válvulas en **Valvulas** con el mismo nombre de finca. En el celular aparece en el selector **Finca** al sincronizar, y su pestaña **Registros <finca>** se crea sola con el primer registro.

## Paso 2 · Poner la URL en la app

Abre `index.html` y pega la URL en esta línea (cerca del inicio del código):

```js
const URL_SHEETS_DEFECTO = 'https://script.google.com/macros/s/XXXXXXXX/exec';
```

Así todos los celulares quedan conectados sin configurar nada. (También se puede pegar en la app con el botón **Configurar** junto al selector de finca, pero eso hay que hacerlo en cada celular).

## Paso 3 · Publicar en GitHub Pages

1. En GitHub: **New repository** → nombre, por ejemplo `riego-hidroponia` → **Public** → *Create*.
2. **Add file → Upload files** → arrastra todos los archivos y carpetas de este paquete → *Commit changes*.
3. **Settings → Pages** → *Source: Deploy from a branch* → Branch **main** / carpeta **/(root)** → *Save*.
4. En 1 o 2 minutos la app queda en `https://TU-USUARIO.github.io/riego-hidroponia/`.

## Paso 4 · Instalar en el celular del auxiliar

1. Abre el enlace en **Chrome** con internet (la primera vez debe haber conexión).
2. Menú ⋮ → **Agregar a la pantalla principal / Instalar app**.
3. Abre la app una vez con internet y elige la **finca** (si la hoja tiene una sola, se elige sola). Descarga válvulas y registros y queda lista para usarse sin señal.

---

## Cómo sincroniza

- Cada día que se guarda queda **pendiente** en el celular. Arriba a la derecha se ve el estado: *Sincronizado*, *1 día pendiente* o *Sin conexión*.
- Cuando hay internet sube lo pendiente solo (al guardar, al recuperar la señal y cada 5 minutos). También se puede tocar el estado o **Sincronizar con Sheets**.
- Al sincronizar, también **descarga lo que otros celulares subieron**, así el supervisor o el gerente ven los mismos datos y gráficas en su teléfono.
- Si dos celulares editan el mismo día, queda la versión guardada más recientemente.

El archivo de Google Sheets tiene estas pestañas:

- **Parametros**: una fila por finca con cultivo y metas de drenaje y ejecución. **Es obligatoria**: la app no trae metas; si faltan, avisa y no muestra colores ni alertas. Solo se cambian aquí, no desde el celular.
- **Papelera**: copia de los días que se borran o se cambian de fecha desde la app (debajo del calendario). Se crea sola. Para recuperar un día, copia sus filas de vuelta a **Registros <finca>**, sin las tres primeras columnas.
- **Valvulas**: todas las fincas, bloques, válvulas, goteros y programado (una fila por válvula). Se puede editar aquí o desde la app (Riego programado, No. goteros, Válvulas); los cambios hechos en un celular llegan a la hoja y a los demás celulares.
- **Registros <finca>**: una pestaña por finca, con una fila por válvula y día: colector (lisímetro), cama piloto, drenado, % drenaje, % ejecución, humedad, CE, pH, nota y quién diligenció. Si corriges un valor aquí, la app lo toma en la siguiente sincronización.

No cambies los nombres de las pestañas ni de las columnas: la app las busca por nombre. Si cambias el nombre de una finca, cámbialo también en su pestaña *Registros <finca>*.

## Carga inicial

`Riego_hidroponia_base.xlsx` trae la finca **Piloto** (9 bloques, 40 válvulas, goteros y programado del Excel *Riego_diario_11-12-26*) y los días **10 y 11 de diciembre de 2026**.
Lecturas de colector en 0 (#DIV/0! en el Excel) quedaron vacías con la nota "sin lectura de colector"; "seco" y "fumigación" (la "F" de humedad) quedaron en la columna nota.
Para cambiar el nombre "Piloto" usa **Editar → Buscar y reemplazar** en todas las hojas y renombra la pestaña *Registros Piloto*, antes de empezar a registrar.

## Cambios de configuración

En la app, pestaña **Registro → pantalla de ajustes**:

- **Riego programado**: L por cama de cada válvula (o volumen por pulso × pulsos).
- **No. goteros**: por válvula o por bloque completo.
- **Válvulas**: cultivo, goteros y añadir o quitar válvulas. El nombre de la finca y las metas de drenaje y ejecución se cambian en la hoja de Google.

Los cambios de configuración también se sincronizan a los demás celulares.

## Vista de PC
En pantallas de 760 px o más la app muestra una barra lateral con cuatro grupos: **Hoy** (Inicio, Pendientes), **Digitar** (Registro del día, CE y pH semanal, Calendario y fechas), **Análisis** (Resumen gerencial, Datos y Excel, Compartir) y **Ajustes** (Válvulas y goteros, Riego programado, Metas). El celular conserva su propia vista.
- En la tabla: Enter o ↓ baja, ↑ sube, ← → cambian de columna y **Deshacer** devuelve el último cambio.
- **Compartir** abre la imagen del resumen para copiarla, descargarla o enviarla.
- `montserrat.woff2` es la letra de esta vista (licencia SIL OFL); el celular no la descarga.
