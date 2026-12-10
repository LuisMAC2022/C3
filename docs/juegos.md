# Minijuegos de PET y composta

## Desde «El campus en vivo»

Abre el mapa en modo **Juego** o **Laboratorio**. Elige **Contenedores de PET**
u **Orgánicos** y pulsa una estación, o usa el directorio **Elegir contenedor
o acopio para jugar**. En modo **Cine** las estaciones son de consulta;
no abren el panel de juego.

- [PET en el mapa](../cinematografico.html?modo=juego&problema=basura#contenido):
  compara los contenedores de referencia (`C-1` a `C-16`) con los propuestos
  (`P-1`, `P-2`, etc.). En Juego puedes mover los propuestos arrastrándolos
  o con las flechas del teclado; en Laboratorio se pueden abrir, pero no
  mover. Recolecta una botella, destápala, quítale la etiqueta, vacíala,
  sécala y comprímela antes de canjearla.
- [Composta en el mapa](../cinematografico.html?modo=juego&problema=organicos#contenido):
  la capa Orgánicos activa el flujo de las cafeterías hacia seis acopios
  demostrativos (`A-01` a `A-06`). Al salir de la capa se detienen los aportes
  nuevos. Recolecta 1 kg, separa los impropios, trocea, agrega material seco,
  ajusta la humedad, airea e incorpora el aporte a la pila.

El contador de cada estación es el **saldo aún no recolectado**. El mapa
conserva por separado ese saldo y el total depositado durante la jornada.
En PET hay alerta si el saldo supera las 100 botellas: el material excedente
no desaparece. El juego recibe las llegadas y la hora del mapa; no ejecuta
su generador Poisson autónomo. **Reiniciar** empieza un nuevo día y reinicia
los saldos del mapa, pero no borra inventarios ni puntajes guardados
dentro de los minijuegos.

## Juegos autónomos

Sirve la raíz con `python3 -m http.server` y abre
[el juego de PET](../juegos/pet.html?contenedor=C-1) o
[el de composta](../juegos/composta.html?contenedor=A-01).
Sin `embebido=1`, cada juego usa su propio reloj, generador Poisson no
homogéneo y controles para pausar o generar aportes manualmente. En ambos,
1 segundo real equivale a 1 minuto simulado.

| Parámetro de URL | Uso |
| --- | --- |
| `contenedor` o `id` | Identificador de estación. Sin parámetro, se usa `demo`. |
| `nombre` | Nombre de respaldo de la estación si no está en el catálogo. |
| `tasa` | Tasa inicial autónoma: botellas/hora en PET o kg/hora en composta. |
| `perfil` | Perfil horario autónomo: `campus`, `matutino` o `vespertino` en PET; `campus`, `desayuno` o `comida` en composta. |
| `embebido=1` | El mapa lo agrega junto con `contenedor` y `nombre` cuando abre el iframe. El juego espera que el mapa le envíe el saldo y la hora. |

## Puntajes y límites

- **PET autónomo:** conserva el puntaje monetario del juego. **PET embebido:**
  se puntúan gramos de **material útil**. Cada botella canjeada aporta
  `24 g × (precio del juego / 0.28) × 0.85`. La masa, el rendimiento y las
  penalizaciones son didácticos; no estiman producción real de filamento.
  El balance del mapa suma los cambios de material útil de la jornada, no
  el puntaje histórico que el navegador guarda en cada estación.
- **Composta:** cada tarjeta representa 1 kg de residuo húmedo. El rendimiento
  máximo didáctico es 0.38 kg de **composta potencial** por kg recolectado.
  Los impropios y una preparación incompleta penalizan el puntaje. No se simulan
  la maduración ni la calidad agronómica.
- Los acopios, capacidades y tasas de [su catálogo](../juegos/acopios.json)
  son demostrativos, no sitios autorizados ni mediciones. Los cuatro puntos
  de procesamiento de ese archivo no son estaciones jugables en el mapa.
  Consulta [la ficha de PET](../problema.html?id=basura#entrega) para distinguir
  el modelo del cuaderno de las reglas del juego.

## Mensajes entre el mapa y los iframes

[El anfitrión](../campus-juegos.js) y los juegos usan `postMessage` con
`location.origin` como destino. El anfitrión comprueba que
`event.origin === location.origin`, `event.source === iframe.contentWindow`
y que `contenedor` coincida con el juego abierto. El iframe comprueba el mismo
origen y `event.source === parent`; valida que las llegadas y la
sincronización sean para su estación. El mensaje de hora actualiza el reloj,
no una estación.

| Dirección | Mensaje (`event.data`) | Efecto |
| --- | --- | --- |
| Juego → mapa | `{tipo: "listo", contenedor}` | Avisa que el iframe está listo. El mapa responde con el saldo actual. |
| Mapa → juego | `{tipo: "sincronizar", contenedor, cantidad, minuto}` | **Reemplaza** el saldo pendiente de la estación; no suma la cantidad ni borra el inventario recogido. También sincroniza la hora. |
| Mapa → juego | `{tipo: "generar", contenedor, cantidad}` | **Añade** las nuevas llegadas a la cola de esa estación. |
| Mapa → juego | `{tipo: "hora", contenedor, minuto}` | Actualiza la hora, en minutos desde medianoche, aunque no haya llegadas. El anfitrión incluye el ID de la estación. |
| Juego → mapa | `{tipo: "recolectadas", contenedor, cantidad}` | Descuenta el retiro del saldo del mapa. Si el saldo no alcanza, el mapa vuelve a sincronizar. |
| PET → mapa | `{tipo: "material-util", contenedor, gramos}` | Envía el cambio de puntaje de un canje. El anfitrión emite `c3:material` con `detail: {gramos}` para el balance de la jornada. |

`cantidad` se expresa en botellas enteras para PET y en kg enteros para
composta. El protocolo anterior es del modo embebido. En modo autónomo,
PET también conserva los mensajes de su API `PETGenerador` con forma
`{type, detail}` y control de mismo origen; no son comandos del mapa.

## Almacenamiento en el navegador

| Clave de `localStorage` | Qué guarda |
| --- | --- |
| `c3:modo:v1` | Última vista seleccionada: `cine`, `juego` o `laboratorio`. Un `?modo=` válido tiene prioridad. |
| `c3:pet:v1:global` | Inventario y material útil de PET embebido por estación. |
| `c3:pet:v1:autonomo:global` | Estado autónomo de PET, con su propio reloj, saldos, configuración y puntaje. |
| `c3:composta:v1:global` | Inventario y composta potencial del juego embebido por acopio. |
| `c3:composta:v1:independiente` | Estado autónomo de composta, con su propio reloj, saldos, configuración y puntaje. |

Los dos juegos separan el progreso autónomo del embebido y no usan las claves
del proyecto original. El saldo embebido lo conserva el mapa durante la
partida y se reintegra por mensaje al abrir el panel; no se recupera de
`localStorage`. El progreso se limita al navegador y al origen donde se
usó el juego, y no es una bitácora compartida.
