> Instantánea del 10 dic 2026 sobre la rama dot/portada-unam, hoy integrada en main. Algunos hallazgos ya se corrigieron; por ejemplo, las fichas sin JavaScript ya enlazan a resultados.html.

# Informe de cumplimiento · CATIC 2016

**Sitio:** [C3 en GitHub Pages](https://luismac2022.github.io/C3/) · **Fecha:** 10 de diciembre de 2026 · **Modo:** AUDIT · **Protocolo:** v1.0 · **Idioma:** es.
**Fuente auditada:** rama `dot/portada-unam`, servida con `python3 -m http.server`. El sitio público se inspeccionó en lectura; no se desplegó la propuesta. Las URLs del anexo identifican el destino previsto; las observaciones de portadas, metadatos y navegador corresponden a la rama, salvo cuando se indica “público”.

**Capacidades:** FETCH ✓ · RENDER ✓ (Chromium; Gecko y WebKit pendientes) · EXEC ✓ (axe-core, Playwright, Nu, parser XML) · WEBTOOLS — (no se usó validación HTML/CSS en línea) · SOURCE ✓.
**Parámetros:** FES Acatlán es la entidad académica de origen, no una administradora confirmada; PARENT_ENTITY_URL: https://www.acatlan.unam.mx/. MAX_PAGES: 50; sin envío de formularios; sin decisiones ni atestaciones. No se proporcionaron ENTITY_NAME/INSTITUTIONAL_EMAIL (IMG-07), EXPECTED_GA_ID (EST-01), PREVIOUS_URLS (VIS-07) ni informe anterior. No se copiaron contactos del temario.
**Fuentes:** [Lineamientos de CATIC, octubre de 2016](https://www.red-tic.unam.mx/recursos/2016/2016_Lineamiento_ConsejoAsesorTecnologiasInformacionComunicacion_01.pdf), [pautas UNAM de accesibilidad 2024](https://www.red-tic.unam.mx/PautasAccesibilidadWeb) como equivalencia de ACC-01 y [guía de identidad de Visibilidad Web](https://visibilidadweb.unam.mx/recomendaciones-identidad-institucional) como referencia de diseño.

## Veredicto: NO CUMPLE

El dictamen aplica el protocolo institucional como referencia, no certifica ni presenta como oficial este proyecto estudiantil. Una portada accesible no subsana los incumplimientos del resto del sitio.

| Nivel | PASS | FAIL | PARTIAL | N/A | NOT-VERIFIED | NEEDS-HUMAN |
|---|---:|---:|---:|---:|---:|---:|
| M | 25 | 25 | 7 | 5 | 6 | 5 |
| M* | 1 | 2 | 1 | 1 | 1 | 0 |
| S | 2 | 1 | 0 | 1 | 1 | 0 |
| R | 6 | 3 | 2 | 4 | 2 | 2 |

## Incumplimientos obligatorios

- **Alojamiento y administración:** GitHub Pages no está bajo `unam.mx` (VIS-11), no hay administración/contacto confirmado (IMG-07) ni etiqueta institucional (EST-01). No se inventaron los datos ni se agregó rastreo.
- **Navegación e identidad:** los emblemas y el menú están en la portada y tres páginas auxiliares. La película, las fichas, el generador y los juegos no comparten todavía esta plantilla.
- **Accesibilidad:** fichas con «Cargando entrega…» sin JavaScript; semántica del juguete PET y de las estadísticas del cine; falta un equivalente estático de la película.
- **Validación:** hay errores de Nu en la película heredada (entre ellos dos `main` visibles y el `main` dentro de `noscript`). Cuatro mensajes se refieren a una propiedad moderna (`paint-order`) no reconocida por el validador utilizado; no se cuentan como errores de ejecución.
- **Error y localización:** el 404 público es genérico de GitHub, sin retorno ni contacto de C3. Para el resto de criterios, véanse el estado y la evidencia de cada regla en el Anexo B.

## Comprobaciones de la portada

- Chromium 149.0.7827.23: 0 errores de ejecución/HTTP en los destinos locales muestreados al cargar. La portada presenta nueve nombres, dos imágenes locales y cuatro destinos Colab, todos con área de acción de al menos 44 px; no se verificaron los permisos privados de Colab.
- Con scripts deshabilitados: Tab mostró el enlace de salto; Enter enfocó el título de cuadernos; Enter en «Menú» lo abrió y Tab enfocó «Inicio». El mapa HTML también funcionó como navegación sin scripts.
- Prueba adicional a 390 px: ancho de documento 390 px. Los cuatro enlaces coinciden exactamente con `data/*/resultados.json`. En medios de impresión se mantienen las cuatro tarjetas y desaparece el menú.
- Contraste calculado de portada: texto principal **13.73:1** y secundario **7.07:1** sobre el fondo.
- Nu: 0 errores de HTML en los cuatro archivos nuevos/rediseñados (sección de créditos, mapa del sitio y portadas en ambos idiomas), y 0 mensajes en `portada.css` con `--css`. axe: 0 infracciones automáticas en esos cuatro destinos; no equivale a certificar WCAG.

| Ventana (px) | Documento (px) | Emblemas cargados |
|---:|---:|---:|
| 1024×768 | 1024×768 | 2/2 |
| 320×768 | 320×1563 | 2/2 |
| 360×768 | 360×1494 | 2/2 |
| 768×768 | 768×946 | 2/2 |
| 1440×768 | 1440×774 | 2/2 |

## Confirmaciones y pruebas pendientes

- ¿Quién se haría cargo de revisar contenido, enlaces y disponibilidad, y con qué frecuencia? ¿Hubo validación con usuarios durante el diseño?
- Si se quiere publicar como sitio institucional: confirmar dependencia, correo funcional, titularidad, dominio y si procede analítica institucional.
- Probar Gecko y WebKit, zoom real al 200 %, navegación completa con tecnologías de apoyo y Jigsaw. Repetir los checks HTTP de candidatos nuevos después de publicar.

## Conflictos del lineamiento aplicados

CF-01/02/09: prevalece la lista final en pie, créditos y demás requisitos repetidos. CF-03: GA4 como sustituto moderno, sin inventar ID. CF-04: se exige una sola pantalla a 1024×768. CF-05: validación de marcado y errores del servicio se revisan por separado. CF-06/07: equivalentes actuales de accesibilidad y tecnologías obsoletas. CF-08: no hay medios audiovisuales grabados. CF-10: portada inglesa propia, no un widget.

## Anexo A · Muestra

| URL prevista | Profundidad | HTTP local | axe WCAG A/AA |
|---|---:|---:|---:|
| [Inicio](https://luismac2022.github.io/C3/) | 0 | 200 | 0 |
| [english.html](https://luismac2022.github.io/C3/english.html) | 1 | 200 | 0 |
| [creditos.html](https://luismac2022.github.io/C3/creditos.html) | 1 | 200 | 0 |
| [mapa-del-sitio.html](https://luismac2022.github.io/C3/mapa-del-sitio.html) | 1 | 200 | 0 |
| [cinematografico.html](https://luismac2022.github.io/C3/cinematografico.html) | 1 | 200 | 1 |
| [herramientas/generador.html](https://luismac2022.github.io/C3/herramientas/generador.html) | 1 | 200 | 0 |
| [problema.html?id=agua](https://luismac2022.github.io/C3/problema.html?id=agua) | 2 | 200 | 0 |
| [problema.html?id=basura](https://luismac2022.github.io/C3/problema.html?id=basura) | 2 | 200 | 2 |
| [problema.html?id=estacionamiento](https://luismac2022.github.io/C3/problema.html?id=estacionamiento) | 2 | 200 | 0 |
| [problema.html?id=fes_directo](https://luismac2022.github.io/C3/problema.html?id=fes_directo) | 2 | 200 | 0 |
| [juegos/pet.html](https://luismac2022.github.io/C3/juegos/pet.html) | 2 | 200 | 0 |
| [juegos/composta.html](https://luismac2022.github.io/C3/juegos/composta.html) | 2 | 200 | 0 |

**Origen público:** robots.txt de host = 404; sitemap.xml de proyecto = 404; 10 HTML enlazados respondieron 200; la ruta de error respondió 404. El rastreo público usó un segundo entre solicitudes, sin autenticación, formularios ni pruebas de seguridad. El sitemap de la rama se analizó como XML y sus 12 rutas devolvieron 200 al resolverlas en local.

## Anexo B · Tabla completa

| Regla | Nivel | Estado | Evidencia y corrección cuando corresponde |
|---|---|---|---|
| NAV-01 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=agua): 6 páginas a profundidad 2: las 4 fichas y los 2 juegos; ninguna presenta ruta de navegación completa. (0/6). **Acción:** Añadir Inicio › sección › página actual. |
| NAV-02 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=agua): La ficha solo enlaza a «Volver al campus»; conteo de enlaces explícitos a la portada. (7/12). **Acción:** Añadir Inicio visible en fichas y generador. |
| NAV-03 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/herramientas/generador.html): Solo las cuatro páginas nuevas enlazan tanto a UNAM como a FES Acatlán. (4/12). **Acción:** Reutilizar enlaces institucionales en páginas internas. |
| NAV-06 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/): No hay campo de búsqueda en la portada. **Acción:** Ofrecer búsqueda del contenido del proyecto o acordar una excepción. |
| NAV-08 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): El menú compartido aparece solo en 4 páginas; la película tiene navegación por escenas, no el menú principal. (4/12). **Acción:** Unificar rutas principales también en las páginas existentes. |
| FUN-06 | M | PARTIAL | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=agua): La portada y sus tres auxiliares comparten @media print; los resultados y el generador no ofrecen una vista de impresión declarada. **Acción:** Definir y probar la impresión de fichas y documentación. |
| CLA-04 | M | PARTIAL | [Evidencia](https://luismac2022.github.io/C3/): portada.css distingue :visited (#62427e). El CSS heredado no ofrece una regla equivalente común. **Acción:** Distinguir enlaces visitados en las páginas existentes. |
| CLA-09 | M | PARTIAL | [Evidencia](https://luismac2022.github.io/C3/): Portada y auxiliares: enlaces de texto subrayados. No se midieron todos los estados ni los enlaces embebidos del sitio. **Acción:** Comprobar los estados de los enlaces en cada pantalla interna. |
| CLA-10 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=agua): Portada clara con contraste 13.73:1 y texto secundario 7.07:1; las fichas usan tema oscuro, contrario a fondo claro/texto oscuro del protocolo. **Acción:** Aplicar un tema claro legible a las fichas, sin alterar la lectura de los datos. |
| RET-01 | M | PARTIAL | [Evidencia](https://luismac2022.github.io/C3/herramientas/generador.html): La portada muestra foco y aria-current; el generador anuncia «Cargando el plano…». No se comprobó toda la retroalimentación de los juegos. **Acción:** Revisar estados y anuncios de los flujos interactivos. |
| COH-02 | M | PARTIAL | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=basura): Los enlaces especifican el tema, pero el nombre de varias fichas difiere del título que introduce la escena. **Acción:** Usar títulos descriptivos que coincidan con los enlaces. |
| COH-03 | M | PARTIAL | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=basura): Los 12 títulos renderizados son distintos; el título de la ficha PET («La cafetería») no describe por sí solo los resultados. **Acción:** Combinar nombre de escena con tema de la ficha. |
| ERR-02 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/auditoria-lineamientos-404-check): La página pública de error de GitHub habla en inglés y no orienta a recuperar C3. **Acción:** Crear un 404 en español con enlace directo al inicio de C3. |
| ERR-03 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/auditoria-lineamientos-404-check): HTTP 404 real; la plantilla genérica de GitHub no enlaza al inicio ni a un contacto propio de C3. **Acción:** Añadir ambos a una página de error, con el contacto confirmado. |
| VIS-01 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/herramientas/generador.html): Solo la portada y tres HTML auxiliares declaran keywords. (4/12). **Acción:** Añadir términos pertinentes en páginas restantes. |
| VIS-02 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/herramientas/generador.html): La descripción falta en el generador, las cuatro fichas y PET. (6/12). **Acción:** Añadir una descripción distinta por contenido. |
| VIS-05 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=agua): Solo la portada y auxiliares tienen la leyenda «UNAM, México». (4/12). **Acción:** Añadir la leyenda a los títulos internos, también si JavaScript los cambia. |
| VIS-11 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/): El destino público previsto usa luismac2022.github.io, no un dominio terminado en .unam.mx. **Acción:** Un eventual portal oficial necesita un dominio asignado por la Universidad. |
| ACC-01 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=basura): axe notificó aria-required-attr y nested-interactive en el juego de la ficha PET; en Cine, definition-list (.stats). La portada y tres auxiliares: 0 infracciones automáticas. (10/12 sin infracción automática). **Acción:** Corregir semántica del control SVG de PET y de la lista de definición en Cine; completar pruebas manuales. |
| ACC-03 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=agua): La portada abre menú y Colab sin JS, pero la ficha conserva «Cargando entrega…» sin mostrar los resultados. **Acción:** Servir un resumen estático y enlace al cuaderno en las fichas. |
| ACC-07 | M* | FAIL | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): Nu marca main dentro de noscript y dos main en el documento; axe marca .stats. No hay plantilla compartida en toda la muestra. **Acción:** Corregir landmarks y listas y reutilizar estructura visual. |
| ACC-08 | M* | PARTIAL | [Evidencia](https://luismac2022.github.io/C3/herramientas/generador.html): El generador tiene figcaption que identifica el campus y explica la acción; no se verificaron descripciones equivalentes de todos los gráficos. |
| ACC-09 | M* | FAIL | [Evidencia](https://luismac2022.github.io/C3/herramientas/generador.html): El canvas sugiere introducir X/Y, pero el fieldset está desactivado sin JS; la película solo explica que necesita JavaScript. **Acción:** Ofrecer plano estático y resumen textual del recorrido. |
| EST-01 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/): No hay etiqueta institucional GA4/GTM en la muestra. **Acción:** Instalar solamente si la entidad administradora suministra identificador y autoriza la medición. |
| IMG-01 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/): En la portada y tres auxiliares: escudo dorado a la izquierda y nombre completo visible en el mismo enlace. Las otras ocho vistas no lo incorporan. (4/12). **Acción:** Propagar encabezado si se decide institucionalizar el sitio. |
| IMG-02 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/): Se usa alt="Universidad Nacional Autónoma de México, UNAM" en los cuatro encabezados nuevos. (4/12). **Acción:** Propagar encabezado a las vistas restantes. |
| IMG-03 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/): Los escudos nuevos enlazan a https://www.unam.mx/; no existe ese enlace con escudo en otras ocho vistas. (4/12). **Acción:** Propagar encabezado a las vistas restantes. |
| IMG-04 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/): Identidad de FES Acatlán a la derecha en los encabezados nuevos; no en las páginas heredadas. (4/12). **Acción:** Propagar identidad de la facultad a las vistas restantes. |
| IMG-05 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=agua): La portada identifica el trabajo estudiantil, pero no se inventó pie legal ni declaración de titularidad institucional. (5/12 con elemento footer, 0/12 con leyenda institucional). **Acción:** Definir un texto legal con el titular y aplicarlo como plantilla. |
| IMG-06 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/): No hay leyenda de titularidad «© [año]» confirmada. **Acción:** Acordar titular y leyenda antes de incluirla. |
| IMG-07 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/): No hay dependencia administradora ni buzón institucional confirmado. El aviso identifica un proyecto estudiantil. **Acción:** Confirmar entidad y dirección funcional; no usar el correo del temario como administrador. |
| IMG-11 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/): La portada mantiene los dos emblemas y nombre visible a 360, 768 y 1440 px. Ocho páginas no tienen encabezado equivalente. (4/12 con encabezado adaptado). **Acción:** Aplicar el encabezado adaptado también a las páginas internas. |
| PLA-02 | M | PARTIAL | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): Portada y auxiliares cargan portada.css; páginas heredadas definen tipografía en bloques style embebidos. **Acción:** Extraer tipografía interna a hojas externas. |
| ANI-03 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): Sin JavaScript aparece «La película y la simulación necesitan JavaScript» y un enlace a Colab, pero no un resumen estático de las escenas. **Acción:** Incluir texto o imágenes estáticas que cuenten el recorrido. |
| COD-01 | M | FAIL | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): Nu v26.12.9: 29 mensajes de error y 2 avisos en Cine; 0 en HTML nuevo y 0 mensajes en la hoja nueva con Nu --css. No se ejecutó Jigsaw por separado. **Acción:** Corregir estructura de Cine y repetir ambos validadores para completar el criterio. |
| USE-01 | M | NEEDS-HUMAN | [Evidencia](https://luismac2022.github.io/C3/): No hay acta ni fecha de validación con usuarios durante diseño y desarrollo. **Acción:** Confirmar qué participantes y tareas se usaron y cuándo. |
| NAV-11 | M | NEEDS-HUMAN | [Evidencia](https://luismac2022.github.io/C3/mapa-del-sitio.html): Las 12 URLs del sitemap candidato devolvieron 200 en la prueba local. El 404 deliberado no es un enlace interno. **Acción:** Confirmar responsable, periodicidad y herramienta de revisión; la foto puntual no prueba un proceso. |
| FUN-03 | M | NEEDS-HUMAN | [Evidencia](https://luismac2022.github.io/C3/): La portada pública respondió 200; 10 URLs HTML públicas respondieron 200. Esto no demuestra disponibilidad anual. **Acción:** Aportar historial de disponibilidad. |
| CON-06 | M | NEEDS-HUMAN | [Evidencia](https://luismac2022.github.io/C3/): El sitio es una entrega, sin convocatorias vencidas presentadas como abiertas. **Acción:** Confirmar el proceso para actualizar Colab, créditos y datos. |
| EST-02 | M | NEEDS-HUMAN | [Evidencia](https://luismac2022.github.io/C3/): No se proporcionó evidencia de revisión de métricas. **Acción:** Confirmar responsable, frecuencia y qué cambio se hizo a partir de métricas. |
| EST-03 | R | NEEDS-HUMAN | [Evidencia](https://luismac2022.github.io/C3/): La rama tiene 12 documentos HTML; no hay acceso a estadísticas institucionales. **Acción:** Pedir las métricas al administrador si se necesita compararlas. |
| SOP-03 | R | NEEDS-HUMAN | [Evidencia](https://luismac2022.github.io/C3/creditos.html): Se identifican alumnado y profesor, no responsables formales de edición o publicación. **Acción:** Confirmar roles si el sitio pasa a operación institucional. |
| CTL-01 | S | NOT-VERIFIED | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): Hay un diálogo de minijuego con botón Cerrar; no se ejecutó Esc en todos los flujos. **Acción:** Probar cierre con Esc, devolución de foco y cancelación. |
| CTL-03 | R | NOT-VERIFIED | [Evidencia](https://luismac2022.github.io/C3/): viewport no fija máximo ni desactiva zoom; se probó reflujo, no ampliación real de texto al 200 % en todos los flujos. |
| CLA-03 | M | NOT-VERIFIED | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): En la portada no hay animación; la película y la simulación se mueven para representar flujos. No se inventariaron todas las animaciones de juegos y escenas. |
| CLA-08 | R | NOT-VERIFIED | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): No se realizó un recuento consistente de más de 1500 palabras en las vistas que cambian por escena y modo. |
| CLA-12 | M | NOT-VERIFIED | [Evidencia](https://luismac2022.github.io/C3/): Chromium operativo; Firefox no abrió su perfil en este entorno y WebKit no arrancó por bibliotecas del sistema. **Acción:** Repetir portada e interiores en Gecko y WebKit. |
| VIS-08 | M | NOT-VERIFIED | [Evidencia](https://luismac2022.github.io/C3/sitemap.xml): En la rama, XML bien formado y sus 12 destinos verificaron 200 en servidor local. El sitemap público actual devuelve 404; la rama no está desplegada. **Acción:** Verificar públicamente después de publicar. |
| VIS-09 | M | NOT-VERIFIED | [Evidencia](https://luismac2022.github.io/C3/): El texto oculto de la nueva portada corresponde al salto de navegación. No se compararon sistemáticamente variantes por agente de usuario. |
| ACC-02 | M | NOT-VERIFIED | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): Se cargó Cine con movimiento reducido; no se midió el destello ni la capacidad de pausa de toda la muestra. |
| ACC-10 | M* | NOT-VERIFIED | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=agua): Se vieron tablas de datos en las fichas, pero no se verificó lectura fila a fila con tecnología de apoyo ni todas las tablas dinámicas. |
| IMG-09 | M | NOT-VERIFIED | [Evidencia](https://luismac2022.github.io/C3/): Se consultó la guía de identidad de Visibilidad Web, pero no se recibió un paquete EXTRA_SOURCES ni una validación de marca de la entidad. |
| CLA-06 | S | PASS | [Evidencia](https://luismac2022.github.io/C3/): Orden visible: identidad, ficha y alumnado, cuadernos, ubicación y créditos. |
| RET-02 | S | FAIL | [Evidencia](https://luismac2022.github.io/C3/): No hay correo del proyecto ni formulario de sugerencias visible. **Acción:** Vincular un canal confirmado, no el contacto personal del profesor. |
| ACC-04 | S | PASS | [Evidencia](https://luismac2022.github.io/C3/): Portada en system-ui, 16 px y 24 px de interlínea; texto principal 13.73:1. |
| NAV-07 | R | PASS | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=basura): Máximo 2 clics: Inicio → Mapa del sitio → ficha PET o minijuego (abrir Menú no navega). |
| NAV-10 | R | FAIL | [Evidencia](https://luismac2022.github.io/C3/): generador.html, mapa-pet.html y simulacion.html quedan fuera de la navegación interna; son redirecciones de compatibilidad, no páginas de contenido. **Acción:** Conservar las redirecciones; acordar si se excluyen del inventario de huérfanas. |
| CON-02 | R | PASS | [Evidencia](https://luismac2022.github.io/C3/): La ficha académica, el alumnado y los cuatro cuadernos están agrupados. |
| CON-03 | R | PASS | [Evidencia](https://luismac2022.github.io/C3/): Las tarjetas usan una pregunta corta y una acción; la sección de cuadernos no exige conocer el modo cinematográfico. |
| CON-04 | R | FAIL | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=basura): Se explican variables matemáticas dentro de las fichas, pero no hay glosario conjunto del vocabulario técnico. **Acción:** Vincular un glosario breve si se amplía la audiencia. |
| CLA-02 | R | PASS | [Evidencia](https://luismac2022.github.io/C3/): Las tarjetas y el bloque de alumnado se separan con interlineado y espacio, sin duplicar la navegación. |
| CLA-05 | R | PASS | [Evidencia](https://luismac2022.github.io/C3/): Portada de título y texto corrido sin párrafos en negrita o mayúsculas; PET, FES y UNAM son siglas. |
| COH-01 | R | PARTIAL | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=basura): «Contenedores de PET» en portada y mapa del sitio, pero el título de la ficha al ejecutarse es «La cafetería \| Cálculo III». **Acción:** Alinear títulos de ficha, menús y encabezados. |
| VIS-06 | R | FAIL | [Evidencia](https://luismac2022.github.io/C3/): Los cuadernos se enlazan, pero no se ofrecen sus resultados completos en PDF. **Acción:** Si se necesita consulta sin conexión, ofrecer PDF accesible. |
| IMG-10 | R | PASS | [Evidencia](https://luismac2022.github.io/C3/): El encabezado en Chromium a 1024×768 cabe en el ancho y muestra ambos emblemas completos. |
| PLA-01 | R | PARTIAL | [Evidencia](https://luismac2022.github.io/C3/): Se optó por WebP con transparencia. El escudo UNAM pesa 43 628 B, por encima de los 40 KB de la plantilla orientativa. |
| NAV-04 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): Cine, generador, mapa y cuadernos son destinos directos del inicio; Menú se abre con teclado y no carga otra página. |
| NAV-05 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/mapa-del-sitio.html): Mapa HTML enlazado desde la portada con fichas, herramientas y juegos; conserva 11 enlaces de contenido sin JavaScript. |
| NAV-09 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): Menú orientado a tareas: cuadernos, película, generador y mapa; no refleja un organigrama. |
| FUN-01 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): Abrir Colab: 1 clic; abrir Cine y generador: un enlace tras desplegar Menú. Acceso a Colab comprobado hasta el enlace, no a permisos de los cuadernos. |
| FUN-02 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): «Abrir en Colab», «Modo cinematográfico» y «Crear mapa de puntos» identifican para qué sirve cada servicio. |
| FUN-04 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): El código de la muestra no requiere object, embed ni applet; usa HTML, SVG, canvas y scripts. |
| FUN-05 | M* | PASS | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): El único iframe observado sirve al minijuego y tiene title="Minijuego del campus"; no se emplea para maquetar. |
| CON-01 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): A 1024×768, el título, profesor, alumnado y los cuatro accesos a Colab aparecen en el primer pantallazo; fin de tarjetas en y=628 px. |
| CON-05 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): La portada para el alumnado pregunta «¿Cuántos autos caben y qué área requiere cada escenario de demanda?» y enlaza al cuaderno. |
| CON-08 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): La portada da la dirección en texto y enlaza «Plano y ubicación de la FES Acatlán» a la página oficial. |
| CLA-01 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): Portada sin animación, con dos emblemas, una ficha académica y cuatro tarjetas; sin imágenes decorativas de fondo. |
| CLA-07 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): La portada expone la entrega en frases breves; la información base no está escondida en la película. |
| CLA-11 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): Chromium: ventana 1024×768, documento 1024×768; el pie termina en y=753 px. A 320 px el desplazamiento es vertical. |
| IDI-01 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/english.html): Portada en inglés escrita como HTML. Los cuadernos y las herramientas son entregas en español para el curso; la traducción avisa de ello. |
| IDI-02 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/english.html): Enlaces English y Español, con hreflang, llevan a la otra versión en ambos sentidos. |
| IDI-03 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/english.html): Revisión de títulos, navegación, preguntas y nota de idioma: la traducción mantiene nombres y sentido técnico. |
| AYU-01 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): Las preguntas describen los cuadernos y el botón nombra el servicio; la portada no requiere instrucciones. |
| AYU-02 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/herramientas/generador.html): La instrucción de elegir una ubicación o escribir coordenadas aparece junto al canvas; Cine explica flechas y pantalla completa. |
| RET-03 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/herramientas/generador.html): El formulario del generador agrega puntos localmente, sin enviar información. Su código actualiza el estado tras agregar un punto; no hay formularios de envío al servidor. |
| RET-05 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): La portada muestra «Última actualización: 10 de diciembre de 2026» en time[datetime="2026-12-10"]. |
| ERR-01 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/auditoria-lineamientos-404-check): El 404 de prueba muestra una página de error visible; reportValidity() bloqueó un nombre vacío, enfocó #name y mostró el aviso del navegador sin enviar el formulario. |
| VIS-03 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/problema.html?id=basura): 12/12 URLs usan nombres reconocibles. Las fichas usan id de tema legible (por ejemplo, id=basura), no identificadores numéricos opacos. (12/12). |
| VIS-04 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): Chromium contó 0 imágenes HTML sin alt en 12 páginas; los dos logos tienen nombres institucionales. (12/12). |
| VIS-12 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): No se observó IP literal en el host, el sitemap ni los enlaces de navegación muestreados. La IP de prueba local no se publica. |
| IMG-08 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/creditos.html): Créditos enlazados desde el pie nuevo; documentan autoría académica y fuentes de los emblemas. |
| ANI-01 | M | PASS | [Evidencia](https://luismac2022.github.io/C3/): No se encontró Flash o Shockwave. Menú y cuadernos de portada funcionan sin JS. |
| CTL-02 | M | N/A | [Evidencia](https://luismac2022.github.io/C3/): No hay inicio de sesión propio en C3. Colab es un sitio externo y no se auditó su autenticación. |
| CON-07 | R | N/A | [Evidencia](https://luismac2022.github.io/C3/english.html): La portada se tradujo como página propia; no se instaló traducción automática. |
| RET-04 | R | N/A | [Evidencia](https://luismac2022.github.io/C3/): La muestra no contiene contenido que requiera complementos. |
| VIS-07 | R | N/A | [Evidencia](https://luismac2022.github.io/C3/): No se proporcionó una lista de URLs históricas para verificar; esta rama no retira ni renombra páginas. |
| VIS-10 | M | N/A | [Evidencia](https://luismac2022.github.io/C3/): No hay noticias ni calendario que se actualicen periódicamente; el sitio es la entrega de un proyecto. |
| VIS-13 | M | N/A | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): La “película” se genera con HTML, SVG y JavaScript; no hay video o audio embebido en la muestra. El respaldo de la animación se juzga en ANI-03. |
| ACC-05 | R | N/A | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): No hay audio o video grabado en la muestra; se verifica la animación generada en ANI-03. |
| ACC-06 | M* | N/A | [Evidencia](https://luismac2022.github.io/C3/cinematografico.html): No se emplea map/area. Los mapas son SVG o canvas. |
| ANI-02 | M | N/A | [Evidencia](https://luismac2022.github.io/C3/): No hay recursos Flash (tecnología obsoleta). |
| SOP-01 | M | N/A | [Evidencia](https://luismac2022.github.io/C3/): El sitio usa archivos estáticos sin CMS. |
| SOP-02 | S | N/A | [Evidencia](https://luismac2022.github.io/C3/): No se detectó CMS ni extensiones de CMS. |

## Anexo C · Datos para comparar auditorías

[resultados.json](resultados.json) contiene los estados de las 103 reglas y su evidencia.
