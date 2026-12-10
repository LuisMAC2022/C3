# Arquitectura del sitio C3

Inventario de la revisión `e5ff4b8` de `main`. El sitio sirve HTML, CSS, JavaScript clásico, JSON e imágenes como archivos estáticos. No hay servidor de aplicación, gestor de paquetes ni paso de compilación para navegar. El modo interactivo usa `fetch` y necesita un origen HTTP; en local basta ejecutar `python3 -m http.server` en la raíz. La [portada](../index.html) y el [respaldo académico](../resultados.html) se leen sin JavaScript.

## Portada académica

La [portada](../index.html) enlaza directamente los cuatro cuadernos. El menú
lleva al [modo cinematográfico](../cinematografico.html) y al
[generador](../herramientas/generador.html). La [versión en inglés](../english.html)
enlaza los mismos cuadernos, que están en español. El curso y el profesor
Ricardo Guzmán Fuentes figuran en el
[temario de Cálculo III en tex](https://github.com/LuisMAC2022/tex/blob/c6daf28e097d1fa673a6db83f270f1f329200eb8/temario.md).
La [portada](../index.html#integrantes) y los [créditos](../creditos.html)
identifican al equipo. La procedencia de los emblemas está en
[Identidad visual](../assets/identidad/FUENTES.md).

## Páginas y carga de scripts

Orden de la tabla: de izquierda a derecha. Los scripts clásicos sin `defer` se ejecutan al encontrarlos; los diferidos se ejecutan en el orden de sus etiquetas después de analizar el documento. Se enumeran las 14 páginas propias; no se incluye el contenido de terceros bajo `vendor/`.

| Página | Función y entrada | Scripts | Datos que lee | Sin JavaScript |
|---|---|---|---|---|
| [`index.html`](../index.html) | Inicio en español; cuatro cuadernos, conclusiones breves y navegación. | Ninguno; usa [`portada.css`](../portada.css). | Ningún JSON; cuadernos, integrantes y conclusiones están escritos en el HTML. | Portada completa, incluidos el menú y el acceso a Colab y al respaldo. |
| [`english.html`](../english.html) | Portada equivalente en inglés; el resto de la experiencia se enlaza en español. | Ninguno; `portada.css`. | Ningún JSON; el contenido y las URL están en el HTML. | Portada completa en inglés. |
| [`creditos.html`](../creditos.html) | Autoría y procedencia de los logotipos. | Ninguno; `portada.css`. | Ningún JSON; emblemas locales y enlaces a sus fuentes. | Créditos completos. |
| [`mapa-del-sitio.html`](../mapa-del-sitio.html) | Directorio navegable. También enlaza el [mapa XML](../sitemap.xml), que no es una página HTML ni enumera las rutas de compatibilidad. | Ninguno; `portada.css`. | Ningún JSON; lista de páginas escrita en el HTML. | Directorio navegable completo. |
| [`resultados.html`](../resultados.html) | Copia académica autónoma de las cuatro entregas. Los enlaces a Colab y fuentes externas sí necesitan Internet. | Ninguno; tampoco depende de CSS externo, imágenes ni JSON en tiempo de ejecución. | La copia contiene los datos incorporados por el generador; no los solicita después. | Las cuatro fichas congeladas, con fórmulas detalladas en LaTeX textual. |
| [`cinematografico.html`](../cinematografico.html) | Película y campus interactivo (`#contenido`); modos `cine`, `laboratorio` y `juego`; capas por problema, coordenadas y minijuegos. | Clásicos al pie: `entregas.js` → `escenas.js` → `campus-puntos.js` → `pelicula.js`. Luego diferidos: `campus-vista.js` → `simulacion-pet.js` → `campus-modelos.js` → `campus-modos.js` → `simulacion.js` → `campus-juegos.js`. | Plano SVG; `puntos.json`; cuatro entregas; `data/simulacion/{entradas,poblacion,escala,ubicaciones,rejilla}.json`; `data/basura/{cafeterias,contenedores}.json`; `juegos/acopios.json`. | Oculta película y simulación y ofrece enlaces a las cuatro entregas en HTML puro y a los cuadernos. |
| [`problema.html`](../problema.html?id=basura) | Plantilla de ficha. `?id=` admite `agua`, `basura`, `estacionamiento` y `fes_directo`. | Todos diferidos: `vendor/katex/katex.min.js` → `vendor/katex/contrib/auto-render.min.js` → `escenas.js` → `entregas.js` → `problema.js` → `escena-problema.js`. | `data/<id>/resultados.json` de la ficha solicitada; imágenes de figuras referenciadas en el JSON, si existen. | Encabezado genérico y enlaces a las cuatro entregas en HTML puro. |
| [`simulacion.html`](../simulacion.html) | Compatibilidad. Conserva parámetros y redirige a `cinematografico.html#contenido`. | Un script en línea con `location.replace`; enlace de respaldo. | Ninguno. | El enlace estático abre la vista integrada. |
| [`mapa-pet.html`](../mapa-pet.html) | Compatibilidad. Conserva parámetros, fija `problema=basura` y dirige al campus integrado. | Un script en línea con `location.replace`; enlace de respaldo. | Ninguno. | El enlace estático abre la capa PET en la vista integrada. |
| [`generador.html`](../generador.html) | Compatibilidad. Redirige a `herramientas/generador.html`. | Script en línea preserva consulta y fragmento; también hay `meta refresh` y enlace directo. | Ninguno. | El navegador sigue el `meta refresh` sin trasladar la consulta ni el fragmento; queda además el enlace directo. |
| [`herramientas/generador.html`](../herramientas/generador.html) | Editor del plano: coloca puntos y descarga PNG o JSON. | [`herramientas/generador.js`](../herramientas/generador.js), clásico al pie. | `mapa_vectorizado.svg`; los puntos nuevos los introduce el usuario. | Formulario deshabilitado y plano sin dibujar ni exportar. |
| [`herramientas/rejilla.html`](../herramientas/rejilla.html) | Regenera el costo de la rejilla para guardar en `data/simulacion/rejilla.json`. | `../campus-puntos.js`, diferido; el script en línea registra el clic y usa `CampusRejilla` al pulsar descargar. | `mapa_vectorizado.svg` como imagen, sin leer una rejilla existente. | Descripción y vista del plano; el botón no genera la descarga. |
| [`juegos/pet.html`](../juegos/pet.html) | Clasificación y preparación de envases PET; autónomo o embebido con `?embebido=1&contenedor=…`. | Un script clásico en línea; no reutiliza el motor del campus. | `../data/basura/contenedores.json`; estado local del juego; saldo y reloj del campus si está embebido. | Instrucciones y valores iniciales sin generación, inventario dinámico ni acciones. |
| [`juegos/composta.html`](../juegos/composta.html) | Preparación de residuos orgánicos; autónomo o embebido con la misma convención de URL. | Un script clásico en línea; no reutiliza el motor del campus. | `juegos/acopios.json`; estado local del juego; saldo y reloj del campus si está embebido. | Instrucciones, supuestos y valores iniciales sin recolección ni preparación interactiva. |

En el campus, `?problema=` preselecciona la capa; `?coords=1` omite la película y habilita captura de coordenadas. La selección de modo se resuelve desde la URL, después desde `localStorage` (`c3:modo:v1`) y, si no hay valor válido, se usa Cine. Cambiar de modo no crea otra página ni otro motor de simulación.

## Módulos y contratos

| Archivo | Globales compartidas o frontera pública | Responsabilidad |
|---|---|---|
| [`entregas.js`](../entregas.js) | `loadDeliveries(ids)`; `problemIds` como constante de script clásico, no propiedad de `window`. | Resuelve pares `[id, ficha o null]`; valida el identificador del JSON y comparte una promesa por ficha y por lote durante la vida de la página. |
| [`escenas.js`](../escenas.js) | Constantes de script clásico `ESCENAS` y `ESCENAS_ORDEN`. | Textos, color y orden narrativo que comparten película y cabeceras de ficha. |
| [`campus-puntos.js`](../campus-puntos.js) | `window.CampusCarga.leerJSON(ruta)`; `window.CampusPuntos.entradas()` y `.cafeterias()`; `window.CampusRejilla` con dimensiones y `construir`, `guardar`, `leer`. | Memoriza promesas por ruta; comprueba el sistema de coordenadas; carga puntos; serializa o reconstruye la rejilla. |
| [`pelicula.js`](../pelicula.js) | `window.__pelicula` para diagnóstico (`escena`, `avanzar`, `entrar`). | Escenas, navegación, cámara narrativa y animaciones. Consulta datos compartidos con el campus; conserva respaldo narrativo cuando alguna carga falla. No lleva el reloj de la simulación. |
| [`campus-vista.js`](../campus-vista.js) | `window.CampusVista`: `select`, `camera`, `layer`, `setPetSites`; eventos `c3:camara` y `c3:capa`. | Plano, pines, información de capas, zoom, paneo y coordenadas; la cámara no sustituye el estado de la jornada. |
| [`simulacion-pet.js`](../simulacion-pet.js) | `window.CampusPet.optimizar(gen, k)`. | Optimización determinista de sitios a partir de cafeterías y pesos; devuelve posiciones, costo cuadrático y recorrido recto. |
| [`campus-modelos.js`](../campus-modelos.js) | `window.CampusModelos`: `iniciar`, `estado`, `cambiar`, `reset`, `esReferencia`, `poblacion`, `fes`, `areaParada`, `parking`, `aguaCap`; evento `c3:parametros`. | Valida y mantiene los parámetros compartidos; calcula referencias comparables con los cuadernos. No ejecuta Colab. |
| [`campus-modos.js`](../campus-modos.js) | No exporta un objeto propio; publica `c3:modo`. | Selector y controles de Cine/Laboratorio/Juego, edición de parámetros y resumen de consecuencias. Lee el modelo y consulta la simulación. |
| [`simulacion.js`](../simulacion.js) | `window.CampusSimulacion`: `enfoque`, `sites`, `saldo`, `total`, `recolectar`, `minuto`, `organicos`, `resumen`, `posicionPet`; `window.__sim` solo con `?debug`. | Reloj, agentes, rutas, estacionamiento, agua y depósitos. Consume `c3:parametros`; emite `c3:simulacion-lista`, `c3:reinicio`, `c3:sitios`, `c3:botella`, `c3:organico`, `c3:recoleccion` y `c3:fin`. |
| [`campus-juegos.js`](../campus-juegos.js) | No exporta un objeto propio; publica `c3:material` y enlaza el `iframe` por `postMessage`. | Marcadores de residuos y saldos, arrastre de propuestas, apertura y sincronización de cada juego. Valida origen, ventana emisora e identificador del contenedor para mensajes del juego abierto. |
| [`juegos/pet.html`](../juegos/pet.html) / [`juegos/composta.html`](../juegos/composta.html) | `window.PETGenerador` / `window.OrganicosGenerador` en la ventana de cada juego, no en el campus. | Mecánicas y persistencia local del juego. En modo embebido, el anfitrión suministra saldo/reloj y registra retiros; el almacenamiento del modo autónomo se separa por clave. |
| [`problema.js`](../problema.js) / [`escena-problema.js`](../escena-problema.js) | La ficha usa `loadDeliveries` y `renderMathInElement` si están disponibles; la cabecera usa las constantes narrativas. | Recupera, valida y presenta el JSON; si no está el cargador, intenta `fetch` directo. Si falta KaTeX, queda el LaTeX visible. Si no hay datos útiles, enlaza a [`resultados.html`](../resultados.html). |

### Qué leen y escriben los scripts

Se distinguen las exportaciones de aplicación de las API del navegador.
Las constantes de un script clásico comparten alcance léxico con los
otros scripts clásicos, aunque no sean propiedades de `window`.

| Script | Lee del alcance global | Escribe en el alcance global |
|---|---|---|
| `entregas.js` | No consume otro módulo. | `problemIds`, `entregasPorId`, `lotesDeEntregas`, `leerEntrega` y `loadDeliveries`. |
| `escenas.js` | No consume otro módulo. | `ESCENAS` y `ESCENAS_ORDEN`. |
| `campus-puntos.js` | Su propio `CampusCarga` para entradas y cafeterías. | `window.CampusCarga`, `window.CampusPuntos` y `window.CampusRejilla`. |
| `pelicula.js` | `ESCENAS`, `ESCENAS_ORDEN`, `loadDeliveries`, `CampusCarga` y `CampusPuntos`. | `window.__pelicula`; no crea el estado de la simulación. |
| `campus-vista.js` | `CampusCarga`, `loadDeliveries` y `CampusSimulacion` para buscar un encuadre. | `window.CampusVista`. |
| `simulacion-pet.js` y `campus-modelos.js` | No consumen otro módulo para inicializarse. | `window.CampusPet` y `window.CampusModelos`, respectivamente. |
| `campus-modos.js` | `CampusModelos`, `CampusVista` y, al consultar el resumen, `CampusSimulacion`. | No exporta un objeto. |
| `simulacion.js` | `CampusRejilla`, `CampusCarga`, `CampusPuntos`, `CampusModelos`, `CampusPet`, `CampusVista`. | `window.CampusSimulacion` y, en depuración, `window.__sim`. |
| `campus-juegos.js` | `CampusVista` y `CampusSimulacion`. | No exporta un objeto. |
| `katex.min.js` y `auto-render.min.js` | El segundo lee `katex`. | El primero expone `katex`; el segundo expone `renderMathInElement`. |
| `problema.js` | `loadDeliveries` y `renderMathInElement` si están disponibles. | Constantes léxicas `id`, `report`, `pending`, `labels` y funciones de script clásico, entre ellas `show`, `leerFicha` y `markdown`. No exporta una API de campus. |
| `escena-problema.js` | `ESCENAS` y `ESCENAS_ORDEN`. | No exporta un objeto; rellena la cabecera y cambia el título del documento. |

## Flujo de datos y dependencias

- **Entregas:** las salidas de los cuadernos de Colab se trasladan a los cuatro
  `data/<id>/resultados.json`; no hay llamada a la API de Colab en el navegador.
  `entregas.js` los entrega a la ficha, que crea el HTML y aplica KaTeX local
  a la notación cuando está disponible. [`herramientas/compilar_respaldo.py`](../herramientas/compilar_respaldo.py) genera las copias [HTML](../resultados.html) y [TXT](../respaldo/resultados.txt) fuera del navegador. Ni la película ni el puntaje de un juego escriben estos resultados.
- **Campus:** [`puntos.json`](../puntos.json) da los pines; la simulación usa además [entradas](../data/simulacion/entradas.json), [población](../data/simulacion/poblacion.json), [escala](../data/simulacion/escala.json), [ubicaciones](../data/simulacion/ubicaciones.json), [cafeterías](../data/basura/cafeterias.json), [contenedores](../data/basura/contenedores.json) y [acopios](../juegos/acopios.json). El plano [SVG](../mapa_vectorizado.svg) define las coordenadas: 1448 × 1086, con origen arriba a la izquierda. La [rejilla precalculada](../data/simulacion/rejilla.json) evita leer píxeles del SVG al arrancar cuando es válida; la simulación puede reconstruirla a partir de la imagen.
- **Minijuegos:** el campus abre `juegos/pet.html` o `juegos/composta.html` en un único `iframe` cuando se solicita. El mensaje `listo` permite sincronizar; los avisos de nuevas botellas u orgánicos y los minutos simulados fluyen hacia el juego. Los retiros confirmados regresan por `recolectadas`; PET puede reportar `material-util` en gramos. No hay escritura en el servidor.
- **Comprobación de alcance:** no existen `lector.js` ni `capas.js` en esta revisión, ni se instancian Web Workers para cargar entregas. `entregas.js` hace `fetch` en el hilo principal y la ficha puede leer el JSON incluso sin él. Las capas de la interfaz del campus son de `campus-vista.js`, no del antiguo script de fichas. Véase [la estrategia vigente de respaldo](../RESILIENCIA.md).

```mermaid
flowchart TD
    Inicio["index.html / english.html"] --> Cine["cinematografico.html"]
    Inicio --> Copia["resultados.html (autónomo)"]
    Inicio --> Colab["Cuadernos de Colab"]
    Cine --> Ficha["problema.html?id=…"]
    Cine --> Pelicula["pelicula.js"]
    Cine --> Vista["CampusVista · capas y cámara"]
    Escenas["escenas.js"] --> Pelicula
    Escenas --> Ficha
    Entregas["entregas.js · fetch y memo"] --> Pelicula
    Entregas --> Ficha
    Colab -->|"resultados incorporados al repositorio"| Datos["data/*/resultados.json"]
    Datos --> Entregas
    Ficha -->|"render de fórmulas"| Katex["KaTeX local"]
    Datos -. "fetch directo de respaldo" .-> Ficha
    Datos --> Compilar["compilar_respaldo.py"]
    Compilar --> Copia
    Compilar --> Plano["respaldo/resultados.txt"]
    Ficha -. "si no hay entrega interactiva" .-> Copia
    Puntos["CampusCarga / CampusPuntos / CampusRejilla"] --> Pelicula
    Puntos --> Motor["CampusSimulacion · jornada"]
    Puntos --> Vista
    Mapa["SVG y datos espaciales"] --> Puntos
    Modelos["CampusModelos · parámetros"] -->|"c3:parametros"| Motor
    Optimo["CampusPet · optimización"] --> Motor
    Vista -->|"cámara"| Motor
    Motor -->|"enfoque"| Vista
    Modos["campus-modos.js"] --> Modelos
    Modos --> Vista
    Motor -->|"c3:botella / c3:organico"| Puente["campus-juegos.js"]
    Puente -->|"recolección en simulación"| Motor
    Puente -->|"postMessage, mismo origen"| Juegos["iframe PET o composta"]
    Juegos -->|"retiro / material"| Puente
```

## Auditoría

La [auditoría de lineamientos web UNAM](../auditoria/LINEAMIENTOS-WEB-UNAM.md)
separa las comprobaciones de la portada del alcance del resto del sitio. Sus
[datos de pruebas](../auditoria/resultados.json) quedan junto al informe.
