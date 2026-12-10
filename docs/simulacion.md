# Película, modos y simulación del campus

Desde la raíz del repositorio, ejecuta `python3 -m http.server` y abre
[la película](../cinematografico.html) o ve directamente a
[El campus en vivo](../cinematografico.html#contenido). La película tiene un
guion fijo; el mapa interactivo simula una jornada con parámetros editables.
Para consultar solo las entregas sin JavaScript, abre
[los resultados de respaldo](../resultados.html).

## Presentación cinematográfica

La película sigue a tres personas durante un día. La primera sale del
metro en Cuatro Caminos, se forma para el FES Directo y viaja al campus.
La segunda llega en auto al sector MAC y da vueltas buscando un cajón.
La tercera llega a pie, cruza el charco que dejó la lluvia de la noche
y se reúne con las otras dos en la cafetería. Después de mostrar el trayecto
de las botellas hacia los contenedores, la historia vuelve a la parada del
campus en la hora pico de 18 a 19 h. Desde el cierre o los créditos puedes
ir al mapa interactivo. La escena final se llama «La hora pico» en el código.

- Avanza deslizando o usa las flechas, espacio o AvPág. Usa `F` para
  pantalla completa. Los botones de capítulos permiten saltar de escena.
  En las escenas finales, tocar el plano agrega un personaje cuando el
  movimiento reducido está desactivado.
- [`escenas.js`](../escenas.js) define hora, título, texto y color de las
  escenas de los problemas y su orden en `ESCENAS_ORDEN`.
  [`pelicula.js`](../pelicula.js) maneja la cámara, la iluminación, la
  niebla, los personajes y el decorado de Cuatro Caminos. La escena se
  prepara al entrar, de modo que no es necesario reproducir las anteriores.
  Con movimiento reducido, queda en un encuadre estático sin animación continua.
- La fila, los micros, los autos y las botellas son ilustrativos. El micro
  recoge hasta 35 personas. El ritmo de la fila final se inspira en la
  relación entre demanda y capacidad (aprox. 346/210), y las cifras del
  texto del cierre se leen de
  [la entrega de FES Directo](../data/fes_directo/resultados.json) si está
  disponible. La cafetería grande se toma de
  [`cafeterias.json`](../data/basura/cafeterias.json), y los contenedores,
  de [`contenedores.json`](../data/basura/contenedores.json). Los cajones
  siguen el escenario de 60 plazas del sector MAC dentro del perímetro de
  [ubicaciones.json](../data/simulacion/ubicaciones.json). En el guion se
  elige la cafetería llamada «cafeteria g» y se usan los tres contenedores
  más cercanos. Cuatro Caminos se dibuja a la izquierda del plano, con X
  negativa; ese decorado y el trayecto por carretera no están a escala.

## Menú y duración de las escenas

El menú dorado de la barra superior lleva al mapa, la portada, Juegos,
Laboratorio o [los resultados](../resultados.html). Si el mapa ya está
cargado, elegir Juegos o Laboratorio desde el menú conserva la jornada.
**Reiniciar película** vuelve a los títulos desde el menú o desde el
encabezado del mapa, sin reiniciar la simulación.

La apertura presenta, en orden, el crédito, el título, el subtítulo y
la indicación de entrada. Sus enlaces están en el menú, fuera del título.
En los capítulos, el encabezado aparece antes que el texto y las acciones.

El anillo junto al reloj se llena durante la animación principal del
capítulo. Usa el tiempo de la escena y los límites de `limitesEscena`
en `pelicula.js`. Se reinicia al cambiar de capítulo. Cuando llega al
final, los efectos de ambiente pueden seguir: el anillo no avanza la
película. Con movimiento reducido señala que la escena es estática.

## Una jornada, tres modos

El selector de **El campus en vivo** cambia la vista sin crear otra jornada:
se conservan el reloj, las personas y los vehículos en movimiento, los
saldos de los contenedores y los parámetros. Seleccionar una capa cambia lo
que se muestra; **Enfocar** encuadra la zona del modelo sin alterar el reloj.
La capa **Orgánicos** habilita el flujo de residuos hacia seis acopios
demostrativos; al salir de esa capa deja de generarse ese flujo.

| Modo | Qué se puede hacer |
| --- | --- |
| [Cine](../cinematografico.html?modo=cine#contenido) | Observar el mapa sin controles de parámetros. Una jornada nueva empieza en el escenario de referencia; al volver a Cine se conservan los ajustes hechos en los otros modos. |
| [Juego](../cinematografico.html?modo=juego#contenido) | Elegir el intervalo de FES Directo por franja, cambiar el reparto de turnos, mover los contenedores propuestos con el puntero o las flechas y abrir los minijuegos de PET y composta. El balance final muestra la fila estimada en las tres franjas, los autos sin lugar, las botellas depositadas por encima de la capacidad y el material útil procesado. |
| [Laboratorio](../cinematografico.html?modo=laboratorio#contenido) | Editar los supuestos de población y los parámetros de los cuatro modelos, y abrir minijuegos. Los controles enlazan los datos o las fichas. Cambiar asistencia, turnos o reparto por transporte reprograma las llegadas pendientes sin cambiar lo ya observado. |

La última elección del selector se guarda en el navegador. Una visita a la
URL sin modo ni ancla no salta automáticamente al mapa. Un enlace que pide
Juego o Laboratorio, sin ancla, sí abre directamente el mapa. **Volver al
escenario de referencia** restaura los parámetros sin reiniciar; **Reiniciar**
empieza una jornada nueva. Con movimiento reducido la simulación no
arranca automáticamente, pero se puede iniciar con **Reproducir**.

Las rutas antiguas [`simulacion.html`](../simulacion.html) y
[`mapa-pet.html`](../mapa-pet.html) llevan al mapa integrado. La segunda
abre la capa de PET. **Supuestos y herramientas** enlaza al
[generador de puntos](../herramientas/generador.html); para capturar
coordenadas directamente en el campus, usa
[`cinematografico.html?coords=1#contenido`](../cinematografico.html?coords=1#contenido).

## Datos, modelos y supuestos

El mapa y la película usan las cuatro entradas de
[`entradas.json`](../data/simulacion/entradas.json): dos peatonales y dos
vehiculares. No aparecen como marcadores del mapa. Los puntos del FES
Directo y del charco y el perímetro del estacionamiento se leen de
[`ubicaciones.json`](../data/simulacion/ubicaciones.json); son posiciones
sobre el plano, no mediciones de campo. El marcador C-4 de PET es una
referencia provisional, no una posición propuesta por la optimización.

### Población y llegadas

[`poblacion.json`](../data/simulacion/poblacion.json) separa los datos del
[Informe de actividades de FES Acatlán 2024–2025](https://web.planeacion.unam.mx/informes/PDF/FESA-2024-2025.pdf)
de los supuestos. El escenario de referencia toma 18,096 estudiantes
escolarizados y una asistencia del 72 %: 13,029.12 llegadas esperadas.
Distribuye ese total en FES Directo (62 %), a pie (27 %) y en auto (11 %).
El perfil de llegadas se normaliza por separado antes de las 13:00 y a
partir de esa hora para respetar el reparto matutino/vespertino (50/50
por defecto). Se muestrean llegadas con Poisson, por lo que el total
simulado puede diferir del esperado. Las rutas, estancias y despachos son
supuestos. Si activas el personal académico, se contabiliza por separado
y no aumenta el total de estudiantes.

### FES Directo

El cálculo del modelo y los vehículos animados son dos lecturas distintas:

- Para cada ventana (13–14 h, 18–19 h y 21–22 h), el modelo estima demanda
  `Q`, capacidad `C = 35 × piso(60 / T)` y fila `max(0, Q − C)`, con `T`
  en minutos. Las demandas de referencia son 230.78, 346.17 y 169.37
  personas por hora, respectivamente. Cambiar `T` de 10 a 8 min en 18–19 h
  cambia la capacidad de 210 a 245 y baja la fila estimada de 136.17 a
  101.17; la franja sigue saturada. El balance guarda la última estimación
  al cerrar cada ventana para que los cambios posteriores no reescriban
  ese resultado.
- Las salidas animadas se cuentan cuando los agentes regresan a la parada.
  Para mostrar su equivalente MAC se aplica la proporción `N_mac /
  N_escolarizado` de la matrícula; el equivalente no se ajusta a las
  cifras del cuaderno. El intervalo editable de la tabla no reemplaza los
  despachos de la animación.

### Estacionamiento

El escenario de referencia modela 60 cajones en el sector MAC: tres
pasillos con dos filas de diez. Cada cuadro representa un auto MAC.
El pico de ocupación (`picoAutos`), el pico de demanda (`estacionamiento.D`)
y el total de vehículos rechazados (`sinLugar`) son distintos. El modelo
estima la capacidad con el ancho y el margen de los cajones en cada pasillo
y usa un cajón de reserva al calcular el área requerida. Si se reduce el
cupo, los cajones ya ocupados fuera del nuevo límite se mantienen visibles
hasta que salga su auto. La distribución dibujada en el plano es provisional.

### Contenedores de PET

Se conservan los 16 contenedores de referencia. Para `k` entre 1 y 6,
[`simulacion-pet.js`](../simulacion-pet.js) prueba múltiples arranques para
minimizar la suma ponderada de distancias al cuadrado. Los pesos son
iguales por defecto y se pueden editar por cafetería en Laboratorio.
La comparación separa la propuesta manual, el óptimo con pesos iguales
y los 16 sitios de referencia. El recorrido en el panel es la suma de
distancias rectas al contenedor más cercano: no es el costo cuadrático
ni el trayecto animado de las botellas por la rejilla.

### Agua estancada

El nivel de referencia es 0.03 m y limita el volumen a `0.0375 · π` m³
(0.1178 m³ redondeado). El nivel editable va de 0 a 0.036 m. El escenario
combina lluvia y drenaje; si apagas la lluvia con agua ya acumulada, el
charco se sigue drenando. Un cruce se contabiliza una sola vez por cada
persona representada si un tramo de su trayectoria pasa a menos de
25 unidades del centro del charco mientras hay agua. El modelo no
pronostica inundaciones reales.

### Rejilla y escala

Las rutas se estiman sobre la rejilla del plano:
[`rejilla.json`](../data/simulacion/rejilla.json).
Si se conoce una distancia real, escribe `a: [x, y]`, `b: [x, y]` y
`distancia_m` en [`escala.json`](../data/simulacion/escala.json) (también se
puede definir `escala` en `poblacion.json`). Si aún no está calibrada,
se usa 0.7 m por unidad del plano y se indica «escala por calibrar».

## Comprobar una jornada

Abre [el mapa en modo Juego con depuración](../cinematografico.html?modo=juego&debug=1#contenido)
y consulta `window.__sim.resumen()` en la consola. Espera a que
`window.__sim.S().done` sea verdadero: el reloj de pantalla llega a las
22:00 antes de que terminen de salir todos los agentes.

Para revisar un escenario con pasos fijos, espera a que cargue el mapa y
ejecuta con la velocidad **1×**:

```js
const sim = window.__sim;
sim.reiniciar();
for (let i = 0; i < 6000 && !sim.S().done; i++) sim.step(1 / 30);
sim.dibujar();
console.log(sim.S().done, sim.resumen());
```

`reiniciar()` deja el mapa en pausa con los parámetros seleccionados;
`step()` recibe segundos reales. El resumen incluye población, ocupación
y demanda del estacionamiento, PET, volumen y cruces, salidas simuladas,
estimaciones de fila al cierre y estado de la escala. El parámetro
`rejilla=1` junto con `debug=1` muestra la rejilla de rutas en el mapa.
