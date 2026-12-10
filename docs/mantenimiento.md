# Mantenimiento de C3

## Trabajar en local y publicar

Arranca un servidor estático desde la raíz del repositorio:

```sh
python3 -m http.server
```

Abre [la portada](../index.html), [el mapa del sitio](../mapa-del-sitio.html) o [el campus en vivo](../cinematografico.html#contenido) bajo `http://localhost:8000/`. La portada y su menú funcionan sin JavaScript; para la película, los juegos y las herramientas necesitas JavaScript y el servidor HTTP. No hay compilación ni paquetes que instalar. [Créditos](../creditos.html) identifica al equipo y [Fuentes de identidad visual](../assets/identidad/FUENTES.md) registra la procedencia de los emblemas. La [portada en inglés](../english.html) enlaza a los mismos cuadernos en español.

Para migrar, exporta la rama `main` sin llevarte `.git`:

```sh
git archive --format=zip -o acatlan-sitio.zip main
```

Coloca los archivos en la raíz del repositorio de destino y configura GitHub Pages para publicar desde ahí. Conserva los datos, las herramientas, los recursos locales, el SVG del campus y `vendor/katex/`. El sitio usa rutas relativas; si cambia el dominio o la ruta pública, revisa también las URL absolutas de [sitemap.xml](../sitemap.xml). Mantén las redirecciones de [generador.html](../generador.html), [simulacion.html](../simulacion.html) y [mapa-pet.html](../mapa-pet.html) para no romper enlaces existentes.

Por verificar: rama y carpeta activas en GitHub Pages. No hay un flujo
de despliegue ni ajustes de Pages en los archivos del repositorio;
consulta la configuración del repositorio de destino.

## Actualizar las entregas y registrar un problema nuevo

Las cuatro entregas académicas tienen estos identificadores: `agua`, `basura`, `estacionamiento` y `fes_directo`. Cada ficha lee `data/<id>/resultados.json`. Si recibes un ZIP, sigue el [procedimiento de actualización](datos.md#incorporar-o-actualizar-una-entrega). Si cambia un cuaderno, actualiza su dirección tanto en el JSON como en ambas portadas. Si agregas o cambias rutas públicas, revisa el mapa del sitio y el sitemap.

**Orgánicos no es una quinta entrega académica.** Es una capa demostrativa y un minijuego de [composta](../juegos/composta.html), habilitado desde el campus en vivo. Modela aportes a seis acopios demostrativos y composta potencial; no acredita rutas reales, capacidad instalada ni producción medida. No tiene ficha `data/organicos/resultados.json` ni un Colab registrado.

Para incorporar una quinta entrega:

1. Define un identificador estable y prepara el JSON con la pregunta, la autoría, los resultados, sus unidades y supuestos, las fuentes y el cuaderno. Usa una ficha existente como ejemplo.
2. No supongas que el alta en el JSON actualiza todo. Busca primero las listas cerradas y las menciones al número de proyectos. Revisa qué archivos aplican a esa entrega: portada, ficha, película, vista del campus, respaldo y pruebas. Desde la raíz:

   ```sh
   git grep -n -E 'fes_directo|cuatro|organicos|composta' -- \
     index.html english.html mapa-del-sitio.html sitemap.xml \
     problema.html problema.js entregas.js cinematografico.html escenas.js \
     campus-vista.js campus-modos.js herramientas/compilar_respaldo.py \
     herramientas/probar_resiliencia.py
   ```

3. Usa el mismo identificador en los registros que correspondan. En la tabla, `<id>` es el identificador nuevo:

   | Registro | Archivo | Qué actualizar |
   |---|---|---|
   | `<id>` académico | `data/<id>/resultados.json` | Incluye `problema.id`, título, pregunta, autoría, resultados con unidades, supuestos, fuentes y Colab. |
   | `<id>` en fichas | `entregas.js`, `problema.js`, `problema.html` | Agrega a `problemIds` y `labels`; revisa el mensaje de selección y el enlace a `resultados.html#<id>` que construye `enlaceRespaldo`. |
   | URL de la ficha y Colab | `index.html`, `english.html`, `mapa-del-sitio.html`, `sitemap.xml` | Incluye los enlaces nuevos y actualiza las menciones a cuatro entregas donde corresponda. |
   | `<id>` en película o campus | `escenas.js`, `cinematografico.html`, `pelicula.js`, `campus-vista.js`, `campus-modos.js` | Si tiene escena o capa, registra `ESCENAS` y `ESCENAS_ORDEN`, su sección y animación; revisa `shots`, `SETUP` y los rótulos de orden en `pelicula.js`. En `campus-vista.js`, registra la categoría en `categories`; en `campus-modos.js`, revisa `archivos`, los controles y los enlaces a la ficha. |
   | Pines y geometría, si corresponde | `puntos.json` y `data/simulacion/ubicaciones.json` | Usa una categoría admitida por `categories`. La ubicación del pin no actualiza por sí sola la simulación; revisa los consumidores espaciales de la película y del motor. |
   | `<id>` en el respaldo académico | `herramientas/compilar_respaldo.py` | Agrega a `TEMAS` (que alimenta `FUENTES`) y `OBLIGATORIAS`. Extiende `invariantes` y el resumen de portada: hoy se desestructuran exactamente cuatro fichas y se validan valores de referencia concretos de FES, estacionamiento, agua y PET. Agrega validaciones para la quinta sin retirar las anteriores. Regenera [resultados.html](../resultados.html), [resultados.txt](../respaldo/resultados.txt) y el resumen de portada desde el compilador; no los edites a mano. |
   | `<id>` en pruebas de recuperación | `herramientas/probar_resiliencia.py` | Actualiza `IDS`, el orden y el número de bloques esperados (derivado de `len(IDS)`), y los Colab esperados. Conserva la prueba dirigida que altera el volumen de agua e incorpora una comprobación propia de la nueva entrega. |

No sustituyas cifras del cuaderno por las de un juego o por resultados de la jornada simulada.

## Herramientas del plano

- **[Generador de mapa de puntos](../herramientas/generador.html):** agrega puntos pulsando el plano o escribiendo X e Y. Exporta PNG para compartir una imagen y JSON para reutilizar los nombres y coordenadas. También se abre desde **Supuestos y herramientas** en el campus. Para capturar coordenadas en el mapa, usa [`?coords=1`](../cinematografico.html?coords=1).
- **[Generador de rejilla](../herramientas/rejilla.html):** descarga los costos crudos del plano, antes de conectarlo con la parada. Solo si cambiaste intencionalmente la geometría o los costos, valida las rutas y sustituye [`data/simulacion/rejilla.json`](../data/simulacion/rejilla.json). La simulación prefiere esta rejilla; si falta o sus dimensiones no sirven, vuelve a rasterizar el SVG.
- **[Compactar el SVG](../herramientas/redondear_mapa.py):** si necesitas procesar otra versión del plano, ejecuta el script sobre una copia del SVG: modifica el archivo que recibe. Verifica la forma del plano y las rutas antes de sustituir el original.

## Regenerar respaldos y recuperar una entrega

Tras cambiar intencionalmente los JSON académicos, regenera el respaldo y ejecuta las comprobaciones:

```sh
python3 herramientas/compilar_respaldo.py
python3 herramientas/compilar_respaldo.py --check
python3 herramientas/probar_resiliencia.py
python3 herramientas/compilar_respaldo.py --check --paquete ../C3-entrega-resiliente.zip
```

Guarda el ZIP fuera del repositorio. En una recuperación, extráelo en otra carpeta, verifica `SHA256SUMS` con `sha256sum -c SHA256SUMS` y abre `resultados.html` sin servidor, JavaScript ni conexión. El [respaldo en texto](../respaldo/resultados.txt) se lee en cualquier editor. El paquete restaura la entrega académica, no la película ni el sitio completo. Para estos últimos, recupera una revisión íntegra de Git. Véase [Resiliencia y pruebas de borrado](../RESILIENCIA.md).

## Lista previa a publicación

- [ ] Abre **todas** las páginas listadas en [`sitemap.xml`](../sitemap.xml) en el servidor local, conservando la consulta (por ejemplo, `?id=agua`); abre también los cuadernos y comprueba sus permisos con la cuenta prevista.
- [ ] Comprueba el menú, las fichas, los resultados estáticos, la película, la simulación, el generador y los juegos en escritorio y celular. Revisa la portada y el respaldo con JavaScript deshabilitado.
- [ ] Ejecuta `compilar_respaldo.py --check` y `probar_resiliencia.py`; guarda el ZIP fuera del repositorio.
- [ ] Una vez publicado, repite el recorrido en GitHub Pages y comprueba que los destinos del sitemap respondan con la rama y el contenido esperados.

## Pendientes comprobables

- **Calibrar la escala:** en [`escala.json`](../data/simulacion/escala.json), `a`, `b` y `distancia_m` siguen en `null`. Registra dos puntos del plano y una distancia conocida en metros. Mientras tanto, el campus usa el supuesto de 0.7 m por unidad y avisa que falta calibrar.
- **Validar ubicaciones:** [`ubicaciones.json`](../data/simulacion/ubicaciones.json) guarda posiciones de referencia sobre el plano, no mediciones de campo. Los acopios de Orgánicos son demostrativos y el punto C-4 de PET es una referencia, no una propuesta.
- **SVG:** la cifra anterior de 1.1 MB ya no describe el archivo: [`mapa_vectorizado.svg`](../mapa_vectorizado.svg) ocupa **846,641 bytes** en esta revisión. El plano compacto ya está en el repositorio. El pendiente no es volver a comprimirlo: si se pierde la rejilla guardada, rasterizar el SVG redondeado puede cambiar algunos costos respecto del plano original. La [verificación de rendimiento](../RENDIMIENTO.md) registró 105 de 98,464 celdas distintas en ese escenario. Después de tocar la geometría, compara la rejilla de reemplazo y vuelve a probar trayectos. El informe también delimita lo que no se midió en dispositivos físicos, Safari y Firefox.
- **Revisión web:** la [auditoría de lineamientos UNAM](../auditoria/LINEAMIENTOS-WEB-UNAM.md) es una revisión histórica, no una certificación. Consulta [los datos de sus pruebas](../auditoria/resultados.json) y vuelve a verificar cada hallazgo en la revisión que vayas a publicar.
- **Generador sin JavaScript:** [`herramientas/generador.html`](../herramientas/generador.html) deja el mensaje «Cargando el plano…» y los controles deshabilitados. Falta un mensaje de respaldo que explique que la herramienta requiere JavaScript.
- **Títulos:** [la ficha](../problema.html?id=agua) declara «Cálculo 3» mientras que la portada usa «Cálculo III». PET declara «3 · Simulación del MVP PET | FES Acatlán» y muestra inicialmente «Fase 3 · Simulador de la cadena de valor del PET». Con JavaScript, ambos juegos forman el título usando nombre e identificador; en la instancia predeterminada ambos son `demo`, de modo que aparece «demo (demo)». En ejecución, PET escribe el mismo título dinámico en el documento y en su encabezado; la diferencia indicada es la del HTML inicial. En la ficha, `problema.js` también tiene un título «Cálculo 3» para PET; `escena-problema.js` escribe «Cálculo III» en la cabecera que genera.
- **Archivos de publicación:** la raíz no incluye `LICENSE`, `robots.txt` ni `404.html` personalizado. La licencia la decide el propietario. Confirma por separado la política de indexación antes de publicarla; una página de error propia debe ofrecer regreso al inicio.
