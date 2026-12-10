# Estrategia de resiliencia de C3

**Lo que no debe perderse:** las cuatro preguntas, sus resultados y unidades,
los supuestos, la autoría y el enlace al cuaderno. No es requisito que un
borrado conserve la simulación, el diseño o la película.

| Capa | Qué contiene | Qué pasa si falta |
|---|---|---|
| Datos canónicos | Las cuatro entregas en `data/<id>/resultados.json` y las coordenadas de referencia del PET. | Las copias congeladas conservan la entrega que ya se publicó. No se puede generar una edición nueva con datos incompletos. |
| Generación | `herramientas/compilar_respaldo.py`, Python estándar; valida y genera antes de publicar. | El navegador no lo necesita. La entrega ya generada se abre directamente. |
| Presentación | Portada, fichas dinámicas y, como mejora opcional, el cine y la simulación. | El dato no se recalcula desde los juegos. La ficha intenta leer el JSON sin Worker o sin KaTeX; si no puede, deja un enlace estático. |
| Entrega congelada | [Un solo HTML puro](resultados.html) con los resultados, modelo, contexto y supuestos; [TXT](respaldo/resultados.txt) para leer en un editor. | La portada guarda cuatro conclusiones de referencia aunque las fichas interactivas no carguen. Si borran los tres accesos, hace falta una copia externa. |
| Recuperación externa | ZIP con HTML, TXT, JSON necesarios, generador y huellas SHA-256. | Extráelo fuera de la copia dañada. No restaura el cine: garantiza recuperar la entrega académica guardada, no todas las funciones. |

El HTML no tiene dependencias: puedes copiar **solo** `resultados.html`, abrirlo
como archivo sin red y ver las 19 filas publicadas. Solo los enlaces a Colab y a
las referencias externas necesitan Internet. Los escenarios congelados son los
del cuaderno, no resultados derivados de la población simulada.

## Cifras que deben seguir iguales

- FES Directo: 245 / 210 / 140 estudiantes por hora de capacidad con los intervalos
  de referencia; la ventana de 18–19 h da 346.17 estudiantes/h y una fila
  calculada de 136.17. El cuaderno muestra la fila redondeada a 136.2.
- Estacionamiento: 60 cajones; con la reserva se cubren 59 autos simultáneos.
  La pareja de cajones con pasillo ocupa 40 m².
- Agua: 0.1178 m³, unos 118 litros, con nivel de 0.03 m en una depresión
  hipotética. No es una medición ni incorpora lluvia o drenaje.
- PET: 1,309 frente a 1,346 unidades, usando tres contenedores en ambos
  casos; los 16 actuales juntos dan 596 unidades. La optimización minimiza
  distancia al cuadrado; la comparación usa la suma de distancias rectas.
  La escala a metros no está calibrada.

El generador comprueba estas relaciones sobre los datos publicados (no corre
Colab ni prueba el óptimo global del algoritmo). Si un dato protegido cambia
y ya no cuadra, informa del desacuerdo y no sobrescribe la entrega.

## Actualizar, llevar y recuperar

```sh
# Después de revisar un cambio intencional en los JSON:
python3 herramientas/compilar_respaldo.py
python3 herramientas/compilar_respaldo.py --check
python3 herramientas/probar_resiliencia.py

# Crea una copia independiente en una ubicación que no vaya a dañarse:
python3 herramientas/compilar_respaldo.py --check --paquete ../C3-entrega-resiliente.zip
```

Antes de la evaluación, guarda el ZIP en otro directorio o dispositivo. Si
desaparece el sitio, extrae esa copia y abre `resultados.html`; no necesitas
ejecutar código. Tras extraer, `sha256sum -c SHA256SUMS` comprueba si cada
archivo del paquete es el mismo que se archivó. Para reconstruir desde los JSON
guardados, ejecuta el generador **en una copia** del paquete y luego `--check`.
Para recuperar además la película y las herramientas, usa una copia de Git
del repositorio que conserve la revisión de entrega.

## Pruebas ejecutadas

El ensayo de líneas borra un bloque de cada archivo JS, CSS o Python, incluidas
las dependencias que ya estaban en el repositorio. Redondea hacia abajo la
cantidad global para calcular el 30/50/90 %. El ensayo de archivos es un
muestreo reproducible, con semilla `30125090`, de todos los archivos de trabajo
(incluye HTML y JSON; excluye `.git` y temporales). No prueba que cualquier
conjunto de borrados tenga el mismo desenlace.

<!-- pruebas:inicio -->

| Pérdida | Líneas de código borradas | Resultado | Archivos del sitio borrados | Copias locales supervivientes |
|---:|---:|---|---:|---|
| 30 % | 1,547 / 5,157 | 4 fichas completas | 39 / 132 | `resultados.html`, `respaldo/resultados.txt` |
| 50 % | 2,578 / 5,157 | 4 fichas completas | 66 / 132 | `resultados.html`, `respaldo/resultados.txt` |
| 90 % | 4,641 / 5,157 | 4 fichas completas | 118 / 132 | Ninguna; se usa el ZIP externo. |

<!-- pruebas:fin -->

Además, eliminé todo el JS, CSS, Python, JSON y SVG de una misma copia: las
cuatro fichas quedaron intactas. Después, al borrar el HTML principal de la
entrega y la portada, el TXT siguió completo. La eliminación total se recuperó
desde el ZIP externo y la regeneración produjo HTML y TXT **idénticos byte por
byte**. Cambiar solo el volumen de agua en un JSON válido fue rechazado sin
sobrescribir una entrega válida.

En Chromium 149, el archivo suelto a 390 px, sin red ni JavaScript, mostró
las cuatro fichas, 19 resultados y cuatro enlaces Colab, sin peticiones de
recursos ni desplazamiento horizontal. Nu no reportó errores en la portada ni
en el informe autónomo. Con el sitio intacto se abrieron las cuatro fichas y
arrancó la simulación en modo Juego sin excepciones. También se comprobó:

- Sin Worker, con un mensaje malformado, o con un Worker que no responde: la
  ficha carga por lectura directa (en la última prueba, tras unos cuatro segundos).
- Sin `entregas.js` ni el render de KaTeX: la ficha conserva sus resultados y
  la notación LaTeX.
- Con JSON roto: la ficha da un acceso directo a los resultados estáticos.
- Con error de sintaxis en `problema.js` o JavaScript apagado: el enlace al
  HTML está en el documento y funciona igualmente.

**Límite:** si se dañan también las copias fuera del sitio o se elimina contenido
importante del HTML/TXT y no hay copia íntegra ni JSON original, no existe forma
confiable de reconstruir las cifras exactas. Las huellas permiten comprobar una
copia que ya existe; no recuperan lo que se borró.
