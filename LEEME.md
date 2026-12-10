# Mapa de Cálculo 3

Abre `index.html` para consultar los cuatro cuadernos. La portada y su menú
usan solo HTML y CSS y se pueden abrir directamente, sin JavaScript.
Al actualizar un cuaderno, actualiza el enlace en la portada y en el
`resultados.json` de su ficha.

Para usar el modo cinematográfico y las herramientas, ejecuta
`python3 -m http.server` en la raíz y abre `http://localhost:8000/`.
El menú superior lleva a `cinematografico.html`; para capturar coordenadas usa
`cinematografico.html?coords=1`.

Descomprime `entrega_<id>.zip` dentro de `data/<id>/` y recarga. Los puntos del
problema de basura usan la categoría `Contenedores de PET`.

Las cuatro fichas muestran los resultados de Colab y explican el cambio
del plan a la entrega.

## Presentación

El modo cinematográfico es una película corta sobre el mapa: un día en el campus
seguido de cerca por tres personas. Ella (♣) se forma en la parada de Cuatro
Caminos y la fila crece hasta que el micro se lleva a 35; el micro recorre la
carretera hasta la parada del campus. Ahí la cámara pasa a otra persona (♦),
que entra en auto al sector MAC, lleno, y da vueltas sin encontrar lugar. Luego
sigue a quien llega a pie (♠), que cruza de puntitas el charco que dejó la
lluvia de la noche. A mediodía los tres coinciden en la cafetería grande y todos
tiran algo a contenedores lejanos. El cierre vuelve a la parada del campus en la
hora pico (18–19 h, la ventana que modela el cuaderno de FES Directo), y al
final queda la simulación completa. Se avanza deslizando o, para proyectar, con
las flechas, espacio o AvPág; `F` activa la pantalla completa. En la escena
final, tocar el mapa hace llegar a alguien más.

- `escenas.js`: hora, título, texto y color de cada escena (compartido con las
  páginas de problema) y `ESCENAS_ORDEN`, el orden en que aparecen.
- `pelicula.js`: cámara, luz, niebla, personajes y el escenario de Cuatro
  Caminos, que se dibuja fuera del plano (x negativas) con el estilo del mapa.
  La cámara sigue a cada protagonista; el estado de cada escena se arma desde
  cero, así que se puede saltar a cualquiera desde los capítulos. Los títulos de
  apertura cubren la carga del mapa y las entregas; si algo falla, la historia
  sigue con los textos de respaldo. Con movimiento reducido, cada escena se
  resuelve al instante y queda quieta.
- Supuestos de la película: la fila, los micros, los autos y las botellas son
  ilustrativos. Cada micro se lleva a 35 personas, como en el cuaderno, y en la
  hora pico la fila crece en la proporción 346/210 del cuaderno; las cifras del
  cierre se leen de `data/fes_directo/resultados.json`. Los 60 cajones siguen el
  cuaderno del estacionamiento dentro del perímetro de `ubicaciones.json`. La
  cafetería es la marcada como `cafeteria g` en `data/basura/cafeterias.json` y
  los contenedores son los tres más cercanos de `contenedores.json`. Cuatro
  Caminos y la carretera no están a escala.
- `capas.js`: en cada `problema.html`, cuatro capas que van de la idea (con un
  juguete interactivo de números ilustrativos) a la fórmula, su justificación
  y sus supuestos.

## Herramientas

Desde **Supuestos y herramientas** en el mapa, selecciona **Crear mapa de puntos** para abrir
`herramientas/generador.html`. Puedes añadir puntos sobre el plano o escribir
sus coordenadas, y exportar la imagen PNG o los nombres y las coordenadas X/Y
en JSON. El enlace antiguo `generador.html` redirige a la nueva ubicación.

## Simulación de un día en Acatlán

La escena «Llegan los demás» conduce a **El campus en vivo** (`#contenido`).
El mapa es la vista general de la simulación: los botones de cámara cambian
el encuadre, no la hora ni el estado. Seleccionar un problema cambia solo
la capa visible; **Enfocar** lleva a la zona del modelo. Las fichas y Colab
siguen accesibles desde cada capa. Las URL antiguas `simulacion.html` y
`mapa-pet.html` llevan a la vista unificada; la segunda preselecciona PET.

La película y la simulación comparten las cuatro entradas de
`data/simulacion/entradas.json` (dos de peatones y dos de autos, invisibles)
y las cafeterías de `data/basura/cafeterias.json`. Las rutas son supuestos.

- **Población:** `data/simulacion/poblacion.json` separa datos del
  [Informe de actividades de FES Acatlán](https://web.planeacion.unam.mx/informes/PDF/FESA-2024-2025.pdf)
  y supuestos. El área bajo cada tasa de llegada reproduce la población esperada de su modo;
  las llegadas se muestrean con Poisson. El reparto de turnos 50/50 se documenta
  para comparar con los cuadernos; la simulación mantiene el perfil horario original.
  El personal académico es opcional y no se suma al total estudiantil.
- **Estacionamiento:** un auto MAC por cuadro. Tres pasillos, dos filas de diez
  por pasillo. El pico de autos estacionados es D; los vehículos sin cajón se
  informan aparte. El dibujo de los cajones dentro del perímetro es provisional.
- **PET:** los 16 contenedores de referencia se conservan. Para 1 a 6 sitios
  propuestos se recorren todos los arranques y se minimiza la distancia
  cuadrática ponderada. Por defecto los pesos son iguales, como en el cuaderno;
  opcionalmente se actualizan cada hora usando las visitas acumuladas (supuesto).
  El recorrido que se reporta es la suma de distancias en línea recta, distinta
  del costo cuadrático y de las rutas que recorren las botellas.
- **Agua:** el volumen se limita a `0.0375·π` m³ (0.1178 m³ redondeado).
  El cruce se cuenta una vez por persona representada si su trayectoria
  se acerca a menos de 25 unidades mientras hay agua. Si no se activan las
  lluvias, no se acumula agua ni se cuentan cruces.
- **FES Directo:** las salidas se cuentan al llegar de vuelta a la parada.
  El equivalente MAC aplica la proporción de matrícula, no una calibración
  al cuaderno. Las rutas, estancias y despachos son supuestos.
- **Escala:** escribe `a: [x,y]`, `b: [x,y]` y `distancia_m` en
  `data/simulacion/escala.json` (o como `escala` en población). Sin una
  distancia real se usa el supuesto 0.7 m/u y se advierte «escala por calibrar».
- **Marcadores:** la parada, el charco y el perímetro del estacionamiento usan
  las posiciones aportadas sobre el plano en `data/simulacion/ubicaciones.json`.
  No son mediciones de campo. El marcador de PET en C-4 es una referencia
  provisional, no una ubicación propuesta.

Para revisar el cierre, abre `cinematografico.html?debug#contenido` y consulta
`window.__sim.resumen()` en la consola a las 22:00.

## Migrar a otro repositorio

Copia el contenido de esta rama, sin la carpeta `.git`. Para no llevar el
historial ni los archivos archivados del repositorio original, descarga el
ZIP de la rama o exporta un ZIP con este comando:

```sh
git archive --format=zip -o acatlan-sitio.zip dot/migracion
```

Coloca los archivos extraídos (incluido `index.html`) en la raíz del
repositorio de destino. Si usas GitHub Pages, configura ese repositorio para
publicar desde la raíz de la rama que elijas. No hay compilación ni dependencias
que instalar. Conserva `data/`, `herramientas/`, el SVG del campus y
`vendor/katex/`: el sitio los usa para la simulación, el generador y las fórmulas.

El sitio usa rutas relativas y funciona tanto en la raíz de un dominio como
bajo el nombre del repositorio. Se conservan los enlaces a las antiguas rutas
del generador, la simulación y el mapa PET; los proyectos archivados no se copian.

## Minijuegos de PET y composta

En **El campus en vivo**, elige **Contenedores de PET** y toca un contenedor,
o ábrelo desde el directorio. Su contador muestra material depositado y aún
no recolectado. Si hay más de 100 botellas, el contenedor se marca con una
alerta. La simulación conserva por separado el acumulado y el saldo que queda
al recolectar. Selecciona **Orgánicos** para activar el segundo flujo, desde
las mismas cafeterías hacia seis acopios demostrativos. Al salir de esa capa
se dejan de enviar nuevos aportes de orgánicos.

El panel lateral recibe las llegadas y la hora del campus; no ejecuta su
propio generador Poisson. Al abrir o reabrir el panel sincroniza el saldo
pendiente. Un nuevo día reinicia los saldos del mapa. El inventario recogido
y el puntaje de cada juego se guardan en el navegador, separados del modo
individual y del proyecto original. Los mensajes requieren el mismo origen
y la ventana correcta.

En PET embebido se puntúan gramos de material útil: cada botella aporta
24 g × (precio del juego / 0.28) × 0.85. Tanto la masa como la eficiencia
son supuestos didácticos; el factor de calidad deriva de las penalizaciones
del juego. En composta se informa composta potencial, no producción real.

También se pueden abrir `juegos/pet.html` y `juegos/composta.html` desde
el servidor estático. Conservan el generador original, sus parámetros por
estación y el puntaje original en modo individual. Las ubicaciones y tasas
orgánicas son demostrativas; no representan rutas, capacidades instaladas
ni sitios autorizados.

## Cine, Juego y Laboratorio

Desde `cinematografico.html#contenido`, elige una vista con los botones de
modo. El modo viaja en `?modo=cine`, `?modo=juego` o `?modo=laboratorio`;
la última elección hecha con el selector también se recuerda en el navegador.
Cambiar de modo conserva el reloj, las personas y vehículos en movimiento,
los saldos de los contenedores y los parámetros de la jornada.

- **Cine:** la película mantiene su guion fijo. El mapa de observación abre
  con el escenario de referencia; al regresar de otro modo muestra el mismo
  día en solo lectura, sin borrar sus ajustes.
- **Juego:** elige un intervalo por ventana de FES Directo, desplaza los
  contenedores propuestos con el puntero o las flechas, o prueba otro reparto
  de turnos. La cola de FES es la estimación del cuaderno, distinta de las
  salidas observadas en la simulación. El balance usa la estimación al cierre
  de cada ventana y los demás conteos de la jornada, sin metas de retención.
- **Laboratorio:** los controles identifican los supuestos y enlazan las
  fichas. Cambiar asistencia, turnos o modos modifica las llegadas pendientes,
  no las ya observadas. «Volver al escenario de referencia» restaura los
  parámetros sin reiniciar; «Reiniciar» empieza una jornada nueva.

Sin movimiento automático en el mapa si el navegador pide movimiento
reducido; se puede iniciar la reproducción de forma explícita.

## Portada académica

La portada conserva el acceso directo a los cuatro cuadernos y deja la
película y el generador en el menú. El curso y el nombre del profesor vienen
del [temario de Cálculo III en tex](https://github.com/LuisMAC2022/tex/blob/c6daf28e097d1fa673a6db83f270f1f329200eb8/temario.md);
la lista del alumnado se toma de los créditos de C3. La portada en inglés
enlaza a los mismos cuadernos, que están en español. Las fuentes de ambos
emblemas quedan en [Identidad visual](assets/identidad/FUENTES.md).

La [auditoría de lineamientos web UNAM](auditoria/LINEAMIENTOS-WEB-UNAM.md)
separa las comprobaciones de la portada de los incumplimientos y pendientes
del sitio completo. Los datos de las pruebas están en
[auditoria/resultados.json](auditoria/resultados.json).

## Entrega resistente a fallos

Abre [resultados.html](resultados.html) para leer las cuatro entregas sin
conexión, JavaScript ni simulación. También existe una [versión en
texto](respaldo/resultados.txt). Consulta la [estrategia y las pruebas de
borrado](RESILIENCIA.md) para regenerar y guardar la entrega fuera del sitio.
