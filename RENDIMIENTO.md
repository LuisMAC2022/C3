# Carga y transiciones de la película

**Base:** `946d124` (main). **Perfil de prueba:** Chrome 149 (Chromium
headless), 1366 × 768, 150 ms de latencia, 1.6 Mbps de descarga, CPU 4×,
caché del objetivo desactivada y servidor local con gzip nivel 6. La tabla
cuenta las solicitudes HTTP realmente servidas, incluidas las de los Workers
de la base. KB son 1,000 bytes de cuerpo transferido, sin cabeceras. Por eso
el conteo de la base difiere de las 27 solicitudes de la medición inicial
aportada: la traza del objetivo principal mostró 26, y el servidor vio 8
lecturas adicionales de JSON desde los dos Workers.

## Antes y después, mismo recorrido

Al estar lista la película se recorren los capítulos y se entra en el campus
en vivo. Los tiempos se miden desde la navegación inicial. «Entrada» marca
el desplazamiento explícito a `#contenido`, no el primer instante en que el
campus queda a una pantalla de distancia.

| Versión | Solicitudes | KB transferidos | Película lista | Simulación lista | Tarea larga máxima |
|---|---:|---:|---:|---:|---:|
| Antes, main | 34 | 534.7 | 3.158 s | 4.171 s, durante la película | 780 ms |
| Después, optimizacion-carga | 26 | 391.0 | 2.380 s | 7.423 s, 49 ms antes de la entrada | 161 ms |

El tiempo absoluto de simulación en el recorrido aumenta a propósito: ya no
se prepara al abrir la película. Comparación adicional abriendo directamente
`cinematografico.html?problema=agua#contenido`: simulación **4.017 → 1.569 s**,
película **3.158 → 2.449 s**, tarea máxima **626 → 120 ms**; mismo volumen y
conteo de solicitudes por versión. Son mediciones del entorno de prueba, no
una promesa de latencia idéntica en otros dispositivos.

## Verificación por fase

| Fase | Solicitudes / KB en el recorrido | Película | Simulación desde navegación | Tarea máx. |
|---|---:|---:|---:|---:|
| 1 · Solicitudes compartidas | 25 / 524.5 | 3.139 s | 4.232 s | 860 ms |
| 2 · Rejilla cruda guardada | 26 / 530.6 | 3.157 s | 1.888 s | 416 ms |
| 3 · Arranque diferido | 26 / 531.1 | 3.116 s | 8.314 s (entrada a 8.057 s) | 167 ms; 109 ms antes de la entrada |
| 4 · SVG compacto | 26 / 391.0 | 2.380 s | 7.423 s (entrada a 7.472 s) | 161 ms |

- **Montaje:** a 390 y 1366 px, Espacio activó solo el siguiente capítulo;
  saltar de Trayecto a Cafetería activó solo Cafetería. Oscilar ±30 px
  alrededor de Estacionamiento/Agua no reinició ninguna escena; cruzar 90 px
  activó Agua una sola vez. El trayecto continuo conserva el seguimiento;
  los cambios de lugar cortan y funden el mapa 180 ms, o cortan directamente
  con movimiento reducido. El reloj cancela su animación anterior.
- **Fase 1:** cero URLs repetidas en la traza de `cinematografico.html` y en
  `problema.html?id=fes_directo`. El segundo cargó 13 solicitudes. No quedó
  ningún consumidor de `lector.js`. La revalidación de fichas queda en
  `fetch(..., { cache: "no-cache" })`.
- **Fase 2:** se descargó el JSON desde [la herramienta de rejilla](herramientas/rejilla.html).
  Comparación temporal en `?debug`: 98,464 de 98,464 celdas idénticas a las
  de la rasterización original, antes de `conectarRejilla`. La simulación
  arrancó bloqueando el SVG. Bloquear el JSON o responder con dimensiones
  inválidas volvió a rasterizar el SVG. Se retiró la comprobación temporal.
- **Fase 3:** `campus-modos.js` escucha `c3:simulacion-lista`. Las vistas,
  modos y juegos consultan `CampusSimulacion`; la película no lo hace. Su
  botón opcional de exploración llama a `CampusVista.select`, que no necesita
  que la simulación esté lista. En la prueba no se pidió la rejilla durante
  los primeros capítulos. Arrancó al quedar el campus a menos de una
  pantalla y también con el enlace directo a Agua. El recorrido no registró
  tareas mayores de 200 ms.
- **Fase 4:** el mapa se validó con `xml.dom.minidom.parse`, conservando la
  declaración XML y los 758 trazos. Gzip: **442,248 → 302,145 bytes**.
  La película mostró el mapa y la simulación arrancó. Las capturas de
  «Llegada» a zoom 7× fueron idénticas; esa escena encuadra la geometría
  separada de Cuatro Caminos. Para evaluar el SVG también se encuadró el
  campus a ese mismo zoom: cambió el 1.75 % de los píxeles, en bordes,
  sin diferencias a simple vista (media de 0.05/255 por canal).
  El modo normal sigue usando la rejilla original ya validada. Solo al faltar
  esa rejilla, volver a rasterizar el SVG redondeado produce 105 costos crudos
  de 98,464 que difieren del SVG original por el redondeo de sus bordes.

No se midió en dispositivos físicos, Safari ni Firefox ni se desplegó la
rama en GitHub Pages. No se cambiaron modelos, escenas, textos de las
entregas ni los datos existentes.
