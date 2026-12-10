# Datos de C3

El sitio separa **resultados de la entrega**, **coordenadas de referencia** y
**parámetros de la simulación**. Cambiar un control del Laboratorio no reescribe
ningún JSON ni recalcula lo que se publicó en los cuadernos. Esta guía describe
lo que leen los archivos de código del repositorio, no un inventario físico del
campus.

## Inventario de archivos

| Archivo | Formato y contenido | Quién lo usa |
|---|---|---|
| [`data/agua/resultados.json`](../data/agua/resultados.json) | Ficha de volumen de agua: escenarios hipotéticos, modelo, resultados, fuentes y Colab. | Ficha interactiva, película y compilador del respaldo. |
| [`data/basura/resultados.json`](../data/basura/resultados.json) | Ficha de PET: escenarios para distinto número de contenedores y comparación de recorridos. | Ficha interactiva, película y compilador del respaldo. |
| [`data/estacionamiento/resultados.json`](../data/estacionamiento/resultados.json) | Ficha de estacionamiento: área de los bloques y capacidad con reserva. | Ficha interactiva, película y compilador del respaldo. |
| [`data/fes_directo/resultados.json`](../data/fes_directo/resultados.json) | Ficha de FES Directo: demanda estimada, capacidad y fila en tres ventanas de salida. | Ficha interactiva, cifras del cierre de la película y compilador del respaldo. |
| [`data/basura/cafeterias.json`](../data/basura/cafeterias.json) | Exportación de puntos con metadatos del plano; 12 cafeterías aproximadas. | Película, optimización PET, flujos del campus y verificación del respaldo. |
| [`data/basura/contenedores.json`](../data/basura/contenedores.json) | Arreglo de 16 contenedores de referencia: `id`, `nombre`, `x`, `y`. No contiene las propuestas del Laboratorio. | Película, campus en vivo y verificación del respaldo. |
| [`data/simulacion/entradas.json`](../data/simulacion/entradas.json) | Exportación de puntos con metadatos del plano; dos accesos peatonales y dos vehiculares. | Película y simulación: se usan sin dibujar marcadores de acceso. |
| [`data/simulacion/poblacion.json`](../data/simulacion/poblacion.json) | Datos y supuestos, cada uno con `valor`, `tipo` y `fuente`. | Simulación y parámetros de referencia del Laboratorio. |
| [`data/simulacion/ubicaciones.json`](../data/simulacion/ubicaciones.json) | `fuente`, pares `fes_directo` y `agua`, y cuatro `estacionamiento.vertices`. | Película y simulación: parada, charco y sector de estacionamiento. |
| [`data/simulacion/escala.json`](../data/simulacion/escala.json) | Calibración opcional: `a`, `b` y `distancia_m`; actualmente son `null`. | Simulación: permite convertir unidades del plano a metros si hay una distancia real. |
| [`data/simulacion/rejilla.json`](../data/simulacion/rejilla.json) | Malla precalculada de costos de recorrido, comprimida por repeticiones. | Simulación: si falta o no pasa la validación, se rasteriza el SVG. |
| [`puntos.json`](../puntos.json) | Arreglo de cuatro marcadores provisionales: `id`, `nombre`, `categoria`, `x`, `y`, `problema`, `demo`. | Campus en vivo, película y captura de coordenadas. |
| [`juegos/acopios.json`](../juegos/acopios.json) | Arreglo de seis acopios y cuatro etapas conceptuales de procesamiento de orgánicos. | La simulación activa solo los acopios; el juego independiente de composta también lee sus parámetros. |

[`auditoria/resultados.json`](../auditoria/resultados.json) registra pruebas de
la auditoría web. No es una ficha académica, una fuente de la simulación ni
una entrada del compilador del respaldo.

## Formato de una ficha

Cada entrega oficial está en `data/<id>/resultados.json`, donde `<id>` es
`agua`, `basura`, `estacionamiento` o `fes_directo`. El archivo es JSON
UTF-8; no admite comentarios ni comas finales.

En las tablas, `[]` indica un elemento de arreglo, `*` una clave variable
y «—» que el campo no tiene unidad. **Quién lo edita** es una propuesta
de mantenimiento, no una asignación formal: «Equipo» es el del problema;
«Integración», quien revisa y publica la entrega; «Mapa», quien mantiene
las coordenadas; «Simulación», quien mantiene los supuestos del modelo;
«Orgánicos», quien mantiene el minijuego de composta.

| Clave | Tipo | Unidad | Significado | Quién lo edita |
|---|---|---|---|---|
| `problema` | Objeto | — | Identidad y créditos de la ficha. | Equipo e Integración. |
| `problema.id` | Cadena | — | Identificador igual al de su carpeta. | Integración, solo al cambiar el contrato de rutas. |
| `problema.titulo`, `problema.pregunta` | Cadenas no vacías | — | Título y pregunta que responde el cuaderno. | Equipo. |
| `problema.autores`, `problema.autores[]` | Arreglo no vacío de cadenas no vacías | — | Lista de créditos de la entrega. | Equipo. |
| `colab` | Cadena (URL) | — | HTTPS de `colab.research.google.com` con ruta `/drive/…`. También se actualiza el enlace en [la portada](../index.html). | Equipo e Integración. |
| `modelo`, `conclusion` | Cadenas no vacías | — | Método y conclusión publicada. | Equipo. |
| `puente` | Objeto | — | Relación del plan, el cuaderno y la simulación. | Equipo con Simulación. |
| `puente.planeado` | Cadena no vacía | — | Qué se planteó originalmente. | Equipo. |
| `puente.entregado` | Cadena no vacía | — | Qué se entregó. | Equipo. |
| `puente.por_que` | Cadena no vacía | — | Motivo del cambio, sin equiparar modelos de distinto alcance. | Equipo. |
| `puente.conexion` | Cadena no vacía | — | Cómo se conecta la entrega con el escenario simulado. | Equipo con Simulación. |
| `resultados`, `resultados[]` | Arreglo no vacío de objetos | — | Resultados mostrados en tarjetas. | Equipo. |
| `resultados[].nombre` | Cadena no vacía | — | Nombre de la fila; algunas claves son canónicas para el compilador. | Equipo con Integración. |
| `resultados[].valor` | Cadena no vacía | La de `unidad` | Valor impreso; el compilador interpreta ciertas filas como números. | Equipo. |
| `resultados[].unidad` | Cadena | p. ej. m³, m², h o u | Etiqueta de la unidad; `""` cuando no corresponde. | Equipo. |
| `resultados[].descripcion` | Cadena | — | Explicación, cifras complementarias o coordenadas verificadas por el compilador. | Equipo. |
| `datos`, `datos[]` | Arreglo no vacío de objetos | — | Filas con insumos, supuestos o datos de referencia. | Equipo. |
| `datos[].nombre`, `datos[].valor`, `datos[].unidad` | Cadenas (nombre y valor no vacíos) | La de `unidad` para el valor | Etiqueta, contenido y unidad del insumo; `""` cuando no corresponde. | Equipo. |
| `datos[].fuente`, `datos[].nota` | Cadenas | — | Procedencia y aclaración; si `fuente` coincide con una clave de `referencias`, la ficha la enlaza. | Equipo. |
| `figuras`, `figuras.*` | Objeto de objetos | — | Figuras identificadas por clave; `{}` si no hay figuras. | Equipo. |
| `figuras.*.archivo`, `figuras.*.pie` | Cadenas | — | Ruta relativa a la carpeta de esa ficha y pie. No se aceptan segmentos vacíos, `.` ni `..`. | Equipo con Integración. |
| `referencias`, `referencias.*` | Objeto de objetos | — | Bibliografía identificada por clave, p. ej. `"[1]"`. | Equipo. |
| `referencias.*.apa`, `referencias.*.enlace` | Cadenas (enlace opcional) | — | Cita en APA y URL, cuando existe. | Equipo. |
| `referencias.*.verificada` | Booleano (opcional) | — | `true` solo cuando se revisó la referencia. | Equipo e Integración. |
| `uso_ia`, `uso_ia[]` | Arreglo de objetos | — | Registro que declara el equipo; `[]` si no declaró. | Equipo. |
| `uso_ia[].herramienta`, `uso_ia[].paso`, `uso_ia[].prompt`, `uso_ia[].verificacion` | Cadenas | — | Herramienta, uso, instrucción y verificación. No atribuyas usos o verificaciones sin respaldo. | Equipo. |
| `puntos_mapa`, `puntos_mapa[]` (opcionales) | Arreglo de objetos | — | Marcadores del mismo problema, con las claves de `puntos.json` descritas abajo. Si coincide un ID, sustituye al marcador de referencia. | Equipo con Mapa. |

Usa cadenas en `valor` y `unidad`, con `""` si una fila no tiene unidad.
En `modelo` y `puente` se pueden usar párrafos, negritas con `**`, listas
con `- ` y fórmulas entre `$` o `$$`; escapa con doble barra las órdenes de
LaTeX dentro del JSON (por ejemplo, `"\\pi"`). El respaldo conserva las
fórmulas como texto, sin necesitar KaTeX. Los objetos opcionales sin contenido
pueden ser `{}` y los arreglos opcionales vacíos, `[]`.

La ficha todavía puede mostrar materiales de tipo `plan`, pero la **entrega
final** no debe incluir ese campo. El compilador verifica esquema e invariantes
propios de las cuatro fichas: no corre los cuadernos ni comprueba óptimos
globales. No renombres filas de referencia ni cambies arbitrariamente su formato
numérico (punto decimal, coma de millares cuando se usa, y prefijo opcional
`≈ `); algunas validaciones también extraen cifras de `descripcion` y
parámetros de `modelo`. Si un cambio académico legítimo altera el contrato de
esas filas, revisa el compilador y sus pruebas junto con los datos.

## Campos de mapas y simulación

### `data/simulacion/entradas.json` y `data/basura/cafeterias.json`

| Clave | Tipo | Unidad | Significado | Quién lo edita |
|---|---|---|---|---|
| `version` | Entero | — | Versión del formato de exportación, actualmente 1. | Mapa, al cambiar el formato. |
| `mapa` | Objeto | — | Sistema de coordenadas. | Mapa. |
| `mapa.archivo` | Cadena | — | Nombre del plano SVG. | Mapa. |
| `mapa.ancho`, `mapa.alto` | Enteros | u del plano | Extensión de 1448 por 1086. | Mapa, junto con el lector y el SVG. |
| `mapa.origen` | Cadena | — | `"superior-izquierdo"`. | Mapa, junto con el lector. |
| `mapa.unidades` | Cadena | — | El exportador escribe `"px"`: unidades del dibujo, no metros ni píxeles de pantalla. | Mapa. |
| `coordenadas_aproximadas` | Booleano (solo cafeterías) | — | Indica que las coordenadas son aproximadas. | Mapa con Equipo de PET. |
| `puntos`, `puntos[]` | Arreglo de objetos | — | Entradas o cafeterías, según el archivo. | Mapa. |
| `puntos[].nombre` | Cadena | — | Etiqueta de cada punto; las entradas requieren los nombres exactos del lector. | Mapa con el equipo respectivo. |
| `puntos[].x`, `puntos[].y` | Números finitos | u del plano | Coordenadas dentro del plano. | Mapa con el equipo respectivo. |

### `data/basura/contenedores.json`

| Clave | Tipo | Unidad | Significado | Quién lo edita |
|---|---|---|---|---|
| Raíz, `[]` | Arreglo de objetos | — | Contenedores de referencia, no propuestas del Laboratorio. | Equipo de PET con Mapa. |
| `[].id` | Cadena | — | Identificador estable de contenedor, p. ej. `C-4`. | Equipo de PET con Mapa. |
| `[].nombre` | Cadena | — | Etiqueta visible. | Equipo de PET. |
| `[].x`, `[].y` | Números finitos | u del plano | Posición de referencia. | Mapa con Equipo de PET. |

### `data/simulacion/poblacion.json`

| Clave | Tipo | Unidad | Significado | Quién lo edita |
|---|---|---|---|---|
| `N_escolarizado`, `N_total_licenciatura`, `N_mac`, `personal_academico`, `asistencia`, `turnos`, `modos` | Objetos | — | Entradas con `valor`, `tipo` y `fuente`. | Simulación. |
| `N_escolarizado.valor`, `N_total_licenciatura.valor`, `N_mac.valor` | Enteros | estudiantes | Matrícula escolarizada, total de licenciatura y de MAC, respectivamente. | Simulación, con el informe a la vista. |
| `personal_academico.valor` | Entero | personas | Planta docente; las llegadas de personal pueden activarse aparte. | Simulación, con el informe a la vista. |
| `asistencia.valor` | Número | fracción | Proporción de asistencia. | Simulación. |
| `turnos.valor`, `modos.valor` | Objetos | — | Repartos de referencia. | Simulación. |
| `turnos.valor.matutino`, `turnos.valor.vespertino` | Números | fracción | Reparto por turno. | Simulación. |
| `modos.valor.directo`, `modos.valor.peaton`, `modos.valor.auto` | Números | fracción | Reparto por forma de llegada. | Simulación. |
| `*.tipo`, `*.fuente` (las siete entradas listadas) | Cadenas | — | `"dato"` o `"supuesto"`, más procedencia declarada. | Simulación. |
| `escala` o `escala.valor` (opcionales) | Objeto | Según sus claves | Sobrescritura de calibración; mismas claves que `escala.json`. | Mapa con Simulación. |

### `data/simulacion/ubicaciones.json`

| Clave | Tipo | Unidad | Significado | Quién lo edita |
|---|---|---|---|---|
| `fuente` | Cadena | — | Procedencia de las posiciones aproximadas. | Mapa con los equipos. |
| `fes_directo`, `agua`; `fes_directo[]`, `agua[]` | Pares de números finitos | u del plano | Coordenadas `[x, y]` de la parada y del charco. | Mapa con los equipos. |
| `estacionamiento` | Objeto | — | Geometría del sector mostrado. | Mapa con Equipo de estacionamiento. |
| `estacionamiento.vertices`, `estacionamiento.vertices[]`, `estacionamiento.vertices[][]` | Arreglo de cuatro pares de números finitos | u del plano | Vértices `[x, y]` en orden de perímetro. | Mapa con Equipo de estacionamiento. |

### `data/simulacion/escala.json`

| Clave | Tipo | Unidad | Significado | Quién lo edita |
|---|---|---|---|---|
| `a`, `b`; `a[]`, `b[]` | Par de números finitos o `null` | u del plano | Extremos distintos del tramo medido. | Mapa con medición documentada. |
| `distancia_m` | Número positivo o `null` | m | Distancia real entre los extremos. | Mapa con medición documentada. |

### `data/simulacion/rejilla.json`

| Clave | Tipo | Unidad | Significado | Quién lo edita |
|---|---|---|---|---|
| `ancho`, `alto` | Enteros | u del plano | Dimensiones del SVG. | Generador de rejilla; Mapa regenera. |
| `cs` | Entero | u del plano/celda | Lado de celda, actualmente 4. | Generador de rejilla; Mapa regenera. |
| `gw`, `gh` | Enteros | celdas | Columnas y filas (362 × 272). | Generador de rejilla; Mapa regenera. |
| `codificacion` | Cadena | — | `"rle"`, codificación por repeticiones. | Generador de rejilla. |
| `costo`, `costo[]` | Arreglo de enteros | costo relativo y celdas, alternados | Cada par guarda un costo y cuántas celdas consecutivas lo tienen. | Generador de rejilla; no se edita a mano. |

### `puntos.json`

| Clave | Tipo | Unidad | Significado | Quién lo edita |
|---|---|---|---|---|
| Raíz, `[]` | Arreglo de objetos | — | Marcadores interactivos de los problemas. | Mapa con Integración. |
| `[].id`, `[].nombre` | Cadenas | — | Identificador único y etiqueta visible. | Mapa con el equipo respectivo. |
| `[].categoria`, `[].problema` | Cadenas | — | Categoría exacta y clave de problema coherente; el mapa infiere la clave con la categoría. | Integración con Mapa. |
| `[].x`, `[].y` | Números finitos | u del plano | Posición del marcador; separada de la configuración de la simulación. | Mapa. |
| `[].demo` | Booleano | — | Marca una posición por confirmar. | Mapa con el equipo respectivo. |

### `juegos/acopios.json`

| Clave | Tipo | Unidad | Significado | Quién lo edita |
|---|---|---|---|---|
| Raíz, `[]` | Arreglo de objetos | — | Catálogo demostrativo de acopios y etapas. | Orgánicos. |
| `[].id`, `[].nombre`, `[].categoria` | Cadenas | — | Identificador único, etiqueta y categoría (`Punto de acopio` o `Punto de procesamiento`). | Orgánicos con Mapa. |
| `[].x`, `[].y` | Números finitos | u del plano | Ubicación demostrativa, no validada. | Mapa con Orgánicos. |
| `[].zona`, `[].horario` | Cadenas | — | Descripción de la zona y horario supuesto o no definido. | Orgánicos. |
| `[].acepta`, `[].evita` | Cadenas | — | Ejemplos de materiales aceptados o excluidos. | Orgánicos. |
| `[].capacidad_kg` | Entero positivo | kg | Capacidad propuesta para la demostración. | Orgánicos con Simulación. |
| `[].tasa_kg_hora` | Número, solo en acopios | kg/h | Tasa de generación del juego independiente. | Orgánicos. |
| `[].perfil_organicos` | Cadena, solo en acopios | — | Perfil de generación del juego independiente. | Orgánicos. |
| `[].simulador` | Cadena, solo en acopios | — | Ruta relativa para abrir el juego independiente con ese ID. | Orgánicos con Integración. |

### `auditoria/resultados.json` (fuera de `data/`)

Es evidencia histórica; no se usa como entrada del sitio ni del respaldo
académico. Responsable propuesto: quien levante una nueva auditoría.

| Clave | Tipo | Unidad | Significado | Quién lo edita |
|---|---|---|---|---|
| `protocol`, `target`, `source`, `date`, `verdict` | Cadenas | — | Protocolo, sitio, revisión auditada, fecha y dictamen. | Auditoría. |
| `capabilities`, `capabilities[]` | Arreglo de cadenas | — | Herramientas de comprobación disponibles. | Auditoría. |
| `sample_size` | Entero | páginas | Tamaño de la muestra. | Auditoría. |
| `results`, `results[]` | Arreglo de objetos | — | Comprobaciones individuales. | Auditoría. |
| `results[].id`, `level`, `source`, `method`, `status`, `evidence` de cada fila | Cadenas | — | Identificador, nivel, cita del criterio, método, estado y evidencia. | Auditoría. |
| `results[].pages`, `fix`, `conflict` de cada fila | Cadena o `null` | páginas para `pages` | Cobertura, corrección sugerida y conflicto, si se registraron. | Auditoría. |
| `results[].attested` | `null` en esta edición | — | No se aporta constancia en los registros actuales. | Auditoría. |

## Coordenadas, fuentes y supuestos

- **Plano.** Usa unidades de `mapa_vectorizado.svg`: ancho 1448, alto 1086,
  origen superior izquierdo; `x` crece a la derecha y `y` hacia abajo. No son
  coordenadas geográficas ni metros. Los JSON de entradas y cafeterías tienen
  `version: 1`, objeto `mapa` (`archivo`, `ancho`, `alto`, `origen`,
  `unidades`) y arreglo `puntos` con `nombre`, `x` y `y` numéricos finitos
  dentro del plano. El lector exige las dimensiones, el origen
  `"superior-izquierdo"` y los nombres de entrada exactos: `Entrada principal`,
  `Entrada secundaria`, `Entrada estacionamiento 1` y
  `Entrada estacionamiento 2`. Conserva el orden de cafeterías: los 12 pesos
  de PET en el Laboratorio se asignan por posición en el arreglo.
- **Marcadores.** Conserva IDs únicos, coordenadas finitas y las categorías
  exactas `Parada FES Directo`, `Agua estancada`, `Estacionamiento` y
  `Contenedores de PET`. `demo: true` señala una ubicación por confirmar.
  Las ubicaciones de la simulación se leen aparte: si mueves la parada, el
  charco o el sector del estacionamiento, revisa `puntos.json` y
  `ubicaciones.json`; no se sincronizan solos. El lector calcula el centro
  del sector a partir de cuatro vértices; procura mantener su orden
  perimetral. El marcador PET en C-4 es provisional; no sustituye las
  coordenadas de la cafetería que usa la película ni una propuesta del modelo.
- **Calibración.** En `escala.json`, escribe `a: [x, y]` y `b: [x, y]` con
  puntos distintos, más una `distancia_m` real, numérica y positiva. La
  simulación usa primero una calibración válida en `poblacion.escala` (directa
  o bajo `valor`), y luego la del archivo separado. El factor es
  `distancia_m / distancia(a,b)`. Sin calibración se conserva el supuesto
  `0.7 m/u` donde la simulación usa ese factor; los recorridos publicados de
  PET se mantienen en unidades del mapa.
- **Por verificar: calibración.** Falta una distancia medida en campo.
- **Población.** El
  [informe de actividades de FES Acatlán](https://web.planeacion.unam.mx/informes/PDF/FESA-2024-2025.pdf)
  es la fuente declarada: 18,096 estudiantes escolarizados, 20,417 en el total
  de licenciatura y 1,367 en MAC (matrícula 2025-II, p. 10); 1,998 integrantes
  del personal académico (planta docente 2025-I, p. 22). La simulación toma
  `N_escolarizado` como universo de llegadas estudiantiles y usa la
  proporción `N_mac / N_escolarizado`; el personal académico es opcional y
  se contabiliza aparte. Mantén matrícula y proporciones coherentes:
  asistencia `0.72`, turnos `0.50 / 0.50`, modos
  `directo / peaton / auto = 0.62 / 0.27 / 0.11` son **supuestos** de
  referencia, no aforos. Las fracciones van de 0 a 1 y cada grupo suma 1.
- **Orgánicos.** Para `A-01` a `A-06` conserva IDs únicos, categoría
  `Punto de acopio`, coordenadas finitas y `capacidad_kg` positiva. El
  catálogo también incluye nombre, zona y material que acepta o evita;
  `tasa_kg_hora` y `perfil_organicos` (campus, desayuno o comida) se leen
  en el juego independiente. El horario es descriptivo. Los registros
  `P-01` a `P-04` son etapas conceptuales y no se abren como acopios
  en el mapa.
- **Por verificar: acopios.** Faltan ubicaciones, capacidades, horarios,
  tasas, coeficientes y autorización de operación; el juego no aporta mediciones.
- **Rejilla.** Es un artefacto derivado del SVG, no un levantamiento de rutas.
  La malla es de 362 columnas por 272 filas, con celda de lado 4
  (`gw`, `gh`, `cs`). `costo` guarda pares consecutivos
  `[valor, cantidad, valor, cantidad, …]` en orden de filas
  (`codificacion: "rle"`). Usa 0 para bloqueado, 1 para paso preferente y
  3 para paso de mayor costo. Las cantidades deben ser enteros positivos,
  sumar exactamente 98,464 y debe existir al menos una celda de valor 1.
  Si cambia el plano, regenera con [la herramienta de rejilla](../herramientas/rejilla.html)
  desde el servidor local y guarda la descarga en
  `data/simulacion/rejilla.json`; no la edites a mano.

## Incorporar o actualizar una entrega

1. Revisa el cuaderno del equipo y acuerdos de autoría. Si se entregó
   `entrega_<id>.zip`, revisa su contenido antes de extraerlo en un
   directorio temporal. Copia **solo** el JSON y sus recursos
   correspondientes a `data/<id>/`; no sobrescribas código ni datos de
   otro problema. Alinea los enlaces de Colab, verifica que se puedan abrir
   con la cuenta prevista y conserva la distinción entre hipótesis y datos.
2. Desde la raíz, valida los JSON nuevos o editados y regenera las copias:

   ```sh
   for id in agua basura estacionamiento fes_directo; do
     python3 -m json.tool "data/$id/resultados.json" >/dev/null || exit 1
   done
   python3 herramientas/compilar_respaldo.py
   python3 herramientas/compilar_respaldo.py --check
   ```

   Se actualizan [`resultados.html`](../resultados.html),
   [`respaldo/resultados.txt`](../respaldo/resultados.txt) y el bloque
   generado de [`index.html`](../index.html). Revisa sus diffs junto con los
   JSON; no edites a mano los resultados congelados. El ZIP del compilador
   es de **recuperación académica**, no de todo el sitio; incluye las
   fuentes necesarias para reproducir el respaldo y sus huellas.
3. Sirve con `python3 -m http.server` desde la raíz y abre las cuatro
   `problema.html?id=<id>` y `resultados.html`. Comprueba cifras y unidades,
   enlaces, créditos y fórmulas. Si tocaste coordenadas o parámetros, revisa
   también el mapa; [Captura de coordenadas](../cinematografico.html?coords=1#contenido)
   y el [Generador](../herramientas/generador.html) ayudan a comprobar el
   mismo sistema de unidades. Una descarga del generador no modifica el
   repositorio ni sustituye automáticamente `puntos.json`.
4. Si cambió la entrega, corre `python3 herramientas/probar_resiliencia.py`.
   Conserva un ZIP fuera del sitio con
   `python3 herramientas/compilar_respaldo.py --check --paquete ../C3-entrega-resiliente.zip`.
   Para alcance, recuperación y comprobación de huellas, consulta
   [Resiliencia](../RESILIENCIA.md).

## Qué valida el compilador

[`herramientas/compilar_respaldo.py`](../herramientas/compilar_respaldo.py)
primero valida la estructura: ID de carpeta, ausencia de `plan`, título,
pregunta, autoría no vacía, modelo, conclusión, URL HTTPS de Colab con ruta
`/drive/`, las cuatro partes del puente y arreglos no vacíos de resultados y
datos. Cada fila requiere cadenas no vacías para nombre y valor, y una
cadena para unidad. Las filas obligatorias tienen que aparecer exactamente
una vez por nombre (el sufijo que sigue a « · » no cuenta).

Después contrasta las relaciones que usa el respaldo:

| Problema | Comprobaciones exactas de `invariantes()` |
|---|---|
| FES Directo | Lee la demanda publicada de 13–14, 18–19 y 21–22 h; toma la capacidad de cada micro de la tabla y el intervalo del texto final `T = n`. Recalcula capacidad = estudiantes por micro × ⌊60/T⌋ y micros necesarios = ⌈demanda / estudiantes por micro⌉; busca ambos resultados en la descripción. Exige que la fila publicada coincida con máximo(0, demanda − capacidad) con tolerancia de 0.05 estudiantes. Constata que 18–19 h sea la ventana de más demanda y que el área publicada coincida con `80 + 80/π` redondeada a dos decimales. |
| Estacionamiento | Extrae `a`, `b`, `p` y `r` del modelo. Con largos 32.1, 31.8 y 31.6 m, verifica que ⌊(largo − 2r)/a⌋ coincida para los tres pasillos y con las parejas publicadas; la capacidad debe ser el doble de su suma. El área modular se compara con `a(2b+p)`. Para 59, 60 y 61 autos, el área publicada debe coincidir con ⌈(demanda + 1)/2⌉ multiplicado por el área de un módulo. |
| Agua | Toma el nivel `h` de la tabla, exige 0 ≤ h ≤ 0.036 m para que el caso siga dentro de la depresión y compara el volumen del escenario principal con `3πh²/(2 × 0.036)`, con tolerancia absoluta de 0.00005 m³. |
| PET | Extrae las tres coordenadas propuestas de la descripción de `k = 3` y verifica que los recuentos de cafeterías y referencias coincidan con los JSON de puntos. Calcula la suma de distancias rectas al destino más cercano para los tres propuestos, para todas las ternas de referencias (y elige la mínima), y para las 16 referencias juntas. Los tres totales redondeados a unidades deben coincidir con las cifras publicadas. |

El compilador **no** vuelve a calcular el área de los bloques del
estacionamiento, el óptimo global de PET u otros valores de `k`, la
demanda de FES Directo ni los casos secundarios de agua. Valida
coherencia, no sustituye el cuaderno ni su revisión.

## Cifras de referencia protegidas

- **FES Directo:** capacidad de 245 / 210 / 140 estudiantes por hora con los
  intervalos publicados. En 18–19 h, 346.17 estudiantes/h y una fila
  calculada de 136.17 (136.2 en la presentación redondeada).
- **Estacionamiento:** 60 cajones; caben 59 autos simultáneos con una reserva.
  El módulo de dos cajones y pasillo ocupa 40 m².
- **Agua:** 0.1178 m³, aproximadamente 118 L, para el escenario hipotético con
  nivel de 0.03 m. El cuaderno no incluye lluvia ni drenaje.
- **PET:** 1,309 u frente a 1,346 u usando tres posiciones en ambos casos.
  Con las 16 referencias juntas son 596 u. El costo optimizado usa distancia
  cuadrática; estas cifras son sumas de distancias en línea recta, no metros
  recorridos ni resultados de los minijuegos.

## Notas de mantenimiento respecto al LEEME

- «Descomprime `entrega_<id>.zip` y recarga» no basta para publicar: la ficha
  dinámica puede leer el cambio, pero el respaldo y las conclusiones estáticas
  no cambian hasta regenerarlos.
- **Por verificar: paquetes por problema.** No hay una estructura de ZIP
  formalizada en el código; inspecciona cada entrega.
- El reparto 50/50 no es solo documental: la simulación normaliza el perfil
  por turno y usa esas fracciones para programar llegadas pendientes.
- No hay un control vigente que vuelva a ponderar PET automáticamente cada
  hora por visitas. El código cuenta las visitas; la ponderación del modelo
  usa los pesos editables del Laboratorio (12 pesos iguales por defecto).
- El límite fijo de agua y los 60 cajones citados en el relato corresponden al
  escenario de referencia. El Laboratorio recalcula la capacidad a partir
  de sus parámetros; no altera las cifras de la entrega congelada.
