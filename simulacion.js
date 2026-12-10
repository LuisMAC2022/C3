"use strict";

(() => {
// ===== Supuestos editables =====
const CFG = {
  personasPorPunto: 10,
  mPorUnidad: 0.7, escalaCalibrada: false,
  poblacion: null, esperadas: 0, tasas: null,
  parada: [250, 362],
  bus: { desde: [-60, 412], hasta: [236, 346], frecuencia: 10 / 60 },
  entradas: null,

  // PROVISIONAL: seis filas esquemáticas, no son cajones levantados en campo.
  estacionamiento: { peatonal: [675, 210], acceso: [716, 211], origen: [649, 173],
    u: [0.73, 0.68], v: [0.68, -0.73], filas: [0, 10, 15, 25, 30, 40], porFila: 10, paso: 7.5 },
  agua: [481, 348],
  cafeterias: [],
  contenedoresActuales: [],
  edificios: [[275,410],[300,300],[420,280],[490,225],[565,290],[620,225],[640,125],[700,275],[478,385],[565,345],[645,400],[745,365],[795,430],[860,390],[720,495],[860,500],[790,550],[965,545],[1060,520],[1150,560],[1060,610],[880,620],[990,690],[1085,730],[780,770],[530,810],[470,505]],
  inicio: 6, fin: 22,
  clases: [7, 9, 11, 13, 15, 17, 19], pesos: [1, .85, .6, .75, .7, .5, .3], sigma: .33, anticipo: .25,
  estancia: [2, 5], pCafeteria: .55, pBotella: .5,
  lluvia: { centro: 15.5, sigma: .45, pico: 22, area: 400, drenaje: .8, capacidad: .0375 * Math.PI },
  minutosPorSegundo: 12
};
const CAPACIDAD_PET = 100, VISITAS_POR_KG = 3;  // Supuestos ilustrativos.
const { ancho: W, alto: H, cs: CS, gw: GW, gh: GH } = window.CampusRejilla;
const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const DEBUG = params.has("debug"), SHOW_GRID = DEBUG && params.has("rejilla");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ===== Modelos =====
function perfil(t) {
  let s = 0;
  CFG.clases.forEach((c, j) => { const z = (t - (c - CFG.anticipo)) / CFG.sigma; s += CFG.pesos[j] * Math.exp(-z * z / 2); });
  return s;
}
const CORTE_TURNOS = 13;
let parametros, areasTurnos, capacidadAutos = 60;
const turno = t => t < CORTE_TURNOS ? "matutino" : "vespertino";
const densidadTurno = (t, nombre = turno(t)) => perfil(t) * parametros.turnos[nombre] / areasTurnos[nombre];
const lambda = (kind, t) => CFG.tasas[kind] * densidadTurno(t);

// propósito: Integra cada lado de las 13:00 con su propia densidad.
function masaTurno(a, b) {
  const n = Math.max(8, 2 * Math.ceil((b - a) * 16));
  const m = a < CORTE_TURNOS
    ? integral(t => densidadTurno(t, "matutino"), a, Math.min(b, CORTE_TURNOS), n) : 0;
  const v = b > CORTE_TURNOS
    ? integral(t => densidadTurno(t, "vespertino"), Math.max(a, CORTE_TURNOS), b, n) : 0;
  return m + v;
}
const ventanas = [[13, 14, 230.78], [18, 19, 346.17], [21, 22, 169.37]];
function integral(f, a, b, n = 8) {            // Simpson
  const h = (b - a) / n; let s = f(a) + f(b);
  for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h);
  return s * h / 3;
}
const rainRate = t => { const z = (t - CFG.lluvia.centro) / CFG.lluvia.sigma; return CFG.lluvia.pico * Math.exp(-z * z / 2); };
function anclarPoblacion(p) {
  CFG.poblacion = p;
  CFG.mac = p.N_mac.valor / p.N_escolarizado.valor;
  areasTurnos = {
    matutino: integral(perfil, CFG.inicio, CORTE_TURNOS, 1024),
    vespertino: integral(perfil, CORTE_TURNOS, CFG.fin, 1024)
  };
}

// propósito: Convierte las fracciones comunes a llegadas esperadas por cada modo.
function ajustarLlegadas() {
  CFG.esperadas = CFG.poblacion.N_escolarizado.valor * parametros.asistencia;
  CFG.tasas = Object.fromEntries(Object.entries(parametros.modos).map(([k, f]) =>
    [k, CFG.esperadas * f / CFG.personasPorPunto]));
}

// propósito: Mantiene un horario determinista sin consumir los números de las animaciones.
function reprogramarPendientes() {
  const anterior = seed;
  try {
    seed = 2026;
    const futuro = programarLlegadas().filter(evento => evento.t > S.t);
    S.eventos.splice(S.siguiente, S.eventos.length - S.siguiente, ...futuro);
  } finally {
    seed = anterior;
  }
}

function calibrar(escala) {
  const punto = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite);
  if (!escala || !punto(escala.a) || !punto(escala.b) || !(escala.distancia_m > 0) || !Number.isFinite(escala.distancia_m)) return false;
  const d = dist(escala.a, escala.b);
  if (!d) return false;
  CFG.mPorUnidad = escala.distancia_m / d;
  return CFG.escalaCalibrada = true;
}

let seed = 2026;
function rand() { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
function poisson(m) {
  if (m <= 0) return 0;
  if (m > 40) return Math.max(0, Math.round(m + Math.sqrt(m) * Math.sqrt(-2 * Math.log(rand() || 1e-9)) * Math.cos(2 * Math.PI * rand())));
  const L = Math.exp(-m); let k = 0, p = 1;
  do { k++; p *= rand(); } while (p > L);
  return k - 1;
}
const pick = (arr, w) => { let r = rand() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < arr.length; i++) { r -= w[i]; if (r <= 0) return arr[i]; } return arr[arr.length - 1]; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
// ===== Rejilla caminable a partir de los colores del mapa =====
let cost;
const cellOf = p => Math.max(0, Math.min(GH - 1, Math.floor(p[1] / CS))) * GW + Math.max(0, Math.min(GW - 1, Math.floor(p[0] / CS)));
const posOf = c => [(c % GW) * CS + CS / 2, Math.floor(c / GW) * CS + CS / 2];
function snap(p) {
  const start = cellOf(p); if (cost[start] === 1) return start;
  let best = -1, bd = 1e9;
  const R = 40, sx = start % GW, sy = Math.floor(start / GW);
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
    const x = sx + dx, y = sy + dy; if (x < 0 || y < 0 || x >= GW || y >= GH) continue;
    const c = y * GW + x, d2 = dx * dx + dy * dy + (cost[c] === 1 ? 0 : 60);
    if (cost[c] && d2 < bd) { bd = d2; best = c; }
  }
  return best < 0 ? start : best;
}
// Conserva los senderos conectados, evitando atajos entre celdas aisladas.
function conectarRejilla(origen) {
  const alcanzable = new Uint8Array(cost.length);
  const cola = [origen];
  alcanzable[origen] = 1;
  for (let i = 0; i < cola.length; i++) {
    const c = cola[i], x = c % GW;
    const candidatos = [c - GW, c + GW, x > 0 ? c - 1 : -1, x < GW - 1 ? c + 1 : -1];
    for (const k of candidatos) if (cost[k] && !alcanzable[k]) {
      alcanzable[k] = 1;
      cola.push(k);
    }
  }
  for (let i = 0; i < cost.length; i++) if (!alcanzable[i]) cost[i] = 0;
}

function dijkstra(src) {                         // árbol de rutas más cortas desde un nodo
  const n = GW * GH, D = new Float64Array(n).fill(Infinity), P = new Int32Array(n).fill(-1);
  const heap = [], push = (c, d) => { heap.push([d, c]); let i = heap.length - 1; while (i) { const j = (i - 1) >> 1; if (heap[j][0] <= heap[i][0]) break; [heap[i], heap[j]] = [heap[j], heap[i]]; i = j; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[i], heap[m]] = [heap[m], heap[i]]; i = m; } } return top; };
  D[src] = 0; push(src, 0);
  while (heap.length) {
    const [d, c] = pop(); if (d > D[c]) continue;
    const x = c % GW, y = (c - x) / GW;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= GW || ny >= GH) continue;
      const nc = ny * GW + nx; if (!cost[nc]) continue;
      if (dx && dy && (!cost[y * GW + nx] || !cost[ny * GW + x])) continue;
      const nd = d + (dx && dy ? 1.4142 : 1) * cost[nc];
      if (nd < D[nc]) { D[nc] = nd; P[nc] = c; push(nc, nd); }
    }
  }
  return P;
}
function clearLine(a, b) {
  const [x0, y0] = [a % GW, Math.floor(a / GW)], [x1, y1] = [b % GW, Math.floor(b / GW)];
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / (n || 1)), y = Math.round(y0 + (y1 - y0) * i / (n || 1)); if (cost[y * GW + x] !== 1) return false; }
  return true;
}
function smooth(cells) {
  const out = [cells[0]]; let a = 0;
  while (a < cells.length - 1) { let b = cells.length - 1; while (b > a + 1 && !clearLine(cells[a], cells[b])) b--; out.push(cells[b]); a = b; }
  return out.map(posOf);
}
const trees = new Map();
function treeFrom(cell) { if (!trees.has(cell)) trees.set(cell, dijkstra(cell)); return trees.get(cell); }
const pathCache = new Map();
function route(fromCell, toCell, hubIsFrom) {   // usa el árbol del nodo concentrador
  const key = fromCell + ">" + toCell; if (pathCache.has(key)) return pathCache.get(key);
  const hub = hubIsFrom ? fromCell : toCell, other = hubIsFrom ? toCell : fromCell, P = treeFrom(hub);
  const cells = []; let c = other, guard = 0;
  while (c !== -1 && c !== hub && guard++ < 1e5) { cells.push(c); c = P[c]; }
  if (c !== hub) cells.length = 0;
  cells.push(hub);
  if (hubIsFrom) cells.reverse();
  const p = cells.length > 1 ? smooth(cells) : [posOf(fromCell), posOf(toCell)];
  pathCache.set(key, p); return p;
}

// ===== Estado =====
let referencePet = [], proposedPet = [], organicSites = [];

// propósito: Devuelve los sitios activos del tipo solicitado sin exponer el estado interno.
function sites(tipo) {
  const records = tipo === "composta" ? organicSites : tipo === "pet" ? active === "act" ? referencePet : proposedPet : [];
  return records.map(({ id, nombre, x, y, capacidad }) => ({ id, nombre, x, y, capacidad }));
}

// propósito: Devuelve el minuto simulado desde medianoche que muestra el reloj.
function minuto() {
  return Math.floor(Math.min(S?.t ?? CFG.inicio, CFG.fin) * 60);
}

// propósito: Devuelve las unidades que todavía están pendientes de recoger.
function saldo(tipo, id) {
  return S?.depositos.get(tipo)?.get(id)?.saldo ?? 0;
}

// propósito: Devuelve todas las unidades que han llegado durante esta jornada.
function total(tipo, id) {
  return S?.depositos.get(tipo)?.get(id)?.total ?? 0;
}

// propósito: Retira únicamente las unidades disponibles y avisa después de registrar el retiro.
function recolectar(tipo, id, cantidad) {
  const deposito = S?.depositos.get(tipo)?.get(id);
  if (!deposito || typeof cantidad !== "number" || !(cantidad > 0)) return 0;
  const cantidadReal = Math.min(deposito.saldo, Math.trunc(cantidad));
  if (cantidadReal === 0) return 0;
  deposito.saldo -= cantidadReal;
  document.dispatchEvent(new CustomEvent("c3:recoleccion", {
    detail: { tipo, contenedor: id, cantidad: cantidadReal, minuto: minuto() }
  }));
  return cantidadReal;
}

// propósito: Habilita la generación orgánica mientras la capa esté activa.
function organicos(activo) {
  organicosActivos = activo === true;
  if (!organicosActivos && S) S.residuos = [];
  return organicosActivos;
}

// propósito: Registra la llegada al destino seleccionado al crear el residuo.
function depositar(tipo, id) {
  const cuenta = S.depositos.get(tipo);
  const previo = cuenta.get(id) ?? { total: 0, saldo: 0 };
  previo.total++;
  previo.saldo++;
  if (tipo === "pet" && previo.saldo > CAPACIDAD_PET) S.botellasDesbordadas++;
  cuenta.set(id, previo);
  document.dispatchEvent(new CustomEvent(tipo === "pet" ? "c3:botella" : "c3:organico", {
    detail: { contenedor: id, minuto: minuto() }
  }));
}

let S, nodes, slots, petOptimo, active = "act", speed = 1, organicosActivos = false;
const optimosPet = new Map();
const ocupados = () => slots.filter(({car}) => car?.state === "parked" || (car?.state === "out" && car.i === 0 && car.s === 0)).length;
const reservados = () => slots.filter(({car}) => car).length;

// propósito: Calcula métricas con la distancia recta del cuaderno, sin cambiar rutas.
function evaluarPet(sitios, pesos) {
  let costo = 0, recorrido = 0;
  CFG.cafeterias.forEach((c, i) => {
    const distancia = Math.min(...sitios.map(p => dist(c.p, p)));
    costo += pesos[i] * distancia ** 2;
    recorrido += distancia;
  });
  return { sitios: sitios.map(p => p.slice()), costo, recorrido };
}

// propósito: Conserva el óptimo de referencia y el ponderado aunque se arrastre un punto.
function optimizarPet(k, pesos) {
  const clave = JSON.stringify([k, pesos]);
  if (!optimosPet.has(clave)) {
    const gen = CFG.cafeterias.map((c, i) => ({ ...c, w: pesos[i] }));
    if (optimosPet.size >= 32) optimosPet.delete(optimosPet.keys().next().value);
    optimosPet.set(clave, window.CampusPet.optimizar(gen, k));
  }
  return optimosPet.get(clave);
}

// propósito: Aplica la propuesta automática o manual sin cambiar el reloj ni los saldos.
function proponerPet() {
  const { k, pesos, manual } = parametros.pet;
  const iguales = CFG.cafeterias.map(() => 1);
  const optimoBase = optimizarPet(k, iguales);
  const optimoPonderado = optimizarPet(k, pesos);
  const eleccion = manual ? evaluarPet(manual, pesos) : optimoPonderado;
  petOptimo = {
    k, ...eleccion, manual, optimoBase, optimoPonderado,
    referencia: evaluarPet(CFG.contenedoresActuales, pesos),
    recorridoEquipo: optimoBase.recorrido,
    recorridoManual: manual ? eleccion.recorrido : null
  };
  petOptimo.recorridoReferencia = petOptimo.referencia.recorrido;
  nodes.contPropP = eleccion.sitios;
  nodes.contProp = eleccion.sitios.map(snap);
  proposedPet = eleccion.sitios.map(([x, y], i) => ({ id: "P-" + (i + 1), nombre: "Propuesta " + (i + 1), x, y, capacidad: CAPACIDAD_PET }));
  displaySites();
}

// propósito: Actualiza un contenedor propuesto manteniendo estables el identificador y los demás puntos.
function posicionPet(id, x, y) {
  const i = proposedPet.findIndex(sitio => sitio.id === id);
  if (i < 0 || !Number.isFinite(x) || !Number.isFinite(y)) return false;
  const manual = proposedPet.map((sitio, j) => j === i
    ? [Math.max(0, Math.min(W, x)), Math.max(0, Math.min(H, y))] : [sitio.x, sitio.y]);
  window.CampusModelos.cambiar({ pet: { manual } });
  return true;
}

// propósito: Aplica la capacidad del modelo a admisiones nuevas sin expulsar autos presentes.
function ajustarCajones() {
  const resultado = window.CampusModelos.parking(S?.picoDemanda ?? 0);
  capacidadAutos = Number.isFinite(resultado.capacidad) ? Math.max(0, Math.floor(resultado.capacidad)) : 60;
  if (!slots) return;
  const E = CFG.estacionamiento;
  // Amplía el esquema solo si el cupo aumenta, sin mover cajones ya ocupados.
  for (let i = slots.length; i < capacidadAutos; i++) {
    const extra = i - E.filas.length * E.porFila, fila = E.filas[extra % E.filas.length];
    const j = Math.floor(extra / E.filas.length);
    const dos = Math.floor(j / E.porFila) + 1;
    const offset = (j % E.porFila + 1 / (dos + 1)) * E.paso;
    const p = [0, 1].map(eje => E.origen[eje] + E.u[eje] * offset + E.v[eje] * fila);
    slots.push({ p, cell: snap(p), car: null });
  }
}

// propósito: Actualiza únicamente los subsistemas afectados por los parámetros compartidos.
function aplicarParametros(evento) {
  const previo = parametros;
  parametros = evento?.detail?.actual || window.CampusModelos.estado();
  const cambio = clave => !previo || JSON.stringify(previo[clave]) !== JSON.stringify(parametros[clave]);
  if (cambio("asistencia") || cambio("turnos") || cambio("modos")) {
    ajustarLlegadas();
    if (S && !S.done) reprogramarPendientes();
  }
  if (cambio("estacionamiento")) ajustarCajones();
  if (cambio("pet") && S) proponerPet();
  if (cambio("agua")) {
    const cap = window.CampusModelos.aguaCap();
    if (Number.isFinite(cap) && cap >= 0) CFG.lluvia.capacidad = cap;
    if (S && S.V > CFG.lluvia.capacidad) {
      S.V = CFG.lluvia.capacidad;
      S.desborda = S.desbordo = true;
      say(fmt(S.t) + " · El charco desborda: alcanzó su capacidad.");
    } else if (S && S.V < CFG.lluvia.capacidad) S.desborda = false;
  }
  if (S) { hud(); draw(); drawChart(); }
}
function slotPositions() {
  const E = CFG.estacionamiento, out = [];
  E.filas.forEach(off => { for (let i = 0; i < E.porFila; i++) out.push([E.origen[0] + E.u[0] * E.paso * i + E.v[0] * off, E.origen[1] + E.u[1] * E.paso * i + E.v[1] * off]); });
  return out;
}
// Muestrea los mismos intervalos independientemente de la velocidad de reproducción.
function programarLlegadas() {
  const eventos = [], P = CFG.personasPorPunto;
  const agregar = (tipo, m, a, b) => {
    const cantidad = poisson(m);
    for (let i = 0; i < cantidad; i++) eventos.push({ tipo, t: a + rand() * (b - a) });
  };
  for (let a = CFG.inicio; a < CFG.fin - 1e-8;) {
    const b = Math.min(CFG.fin, a + CFG.bus.frecuencia);
    const masa = masaTurno(a, b);
    const directo = poisson(CFG.tasas.directo * masa);
    if (directo) eventos.push({ tipo: "directo", t: b, cantidad: directo });
    const auto = CFG.tasas.auto * masa;
    agregar("peaton", CFG.tasas.peaton * masa, a, b);
    agregar("otroAuto", auto * (1 - CFG.mac), a, b);
    agregar("mac", auto * CFG.mac * P, a, b);
    a = b;
  }
  if ($("academic").checked) {
    const tasa = CFG.poblacion.personal_academico.valor * parametros.asistencia / P;
    for (let a = CFG.inicio; a < CFG.fin; a++) agregar("personal", tasa * masaTurno(a, a + 1), a, a + 1);
  }
  return eventos.sort((a, b) => a.t - b.t);
}
function reset() {
  seed = 2026;
  S = { t: CFG.inicio, people: [], cars: [], bottles: [], buses: [], busCount: 0, lastBus: 0,
        eventos: programarLlegadas(), siguiente: 0, directo: 0, peaton: 0, otroAuto: 0, autosMac: 0, personal: 0,
        rech: 0, picoAutos: 0, picoDemanda: 0, demandaRechazada: [], pet: 0, botellasDesbordadas: 0, V: 0, Vmax: 0, desborda: false, desbordo: false, cruces: 0,
        salidas: [0, 0, 0], filasAlCierre: [null, null, null], visitas: CFG.cafeterias.map(() => 0), occ: [], caption: "", said: new Set(), done: false };
  S.depositos = new Map([["pet", new Map()], ["composta", new Map()]]);
  S.residuos = [];
  S.visitasOrganicas = 0;
  slots.forEach(s => s.car = null);
  proponerPet();
  say("06:00 · El campus amanece vacío.");
  document.dispatchEvent(new CustomEvent("c3:reinicio"));
}
let holdUntil = 0;
function say(text, minor) { const now = performance.now(); if (minor && now < holdUntil) return; if (!minor) holdUntil = now + 4500; if (S.caption !== text) { S.caption = text; $("caption").textContent = text; } }
function once(key, text) { if (!S.said.has(key)) { S.said.add(key); say(text); } }
const containers = () => active === "act" ? nodes.contAct : nodes.contProp;

function spawnPerson(kind, at, extra = {}) {
  const gate = kind === "peaton" || kind === "personal" ? chooseGate(nodes.peato)
    : kind === "otroAuto" ? chooseGate(nodes.coches) : null;
  const origin = kind === "directo" ? nodes.parada : gate ? gate.cell : nodes.lotPed;
  const start = kind === "directo" ? CFG.parada : gate ? gate.p : at;

  const building = nodes.edificios[Math.floor(rand() * nodes.edificios.length)];
  const legs = [];
  let cafe = null;
  if (rand() < CFG.pCafeteria) {
    cafe = pick(nodes.cafes, CFG.cafeterias.map(c => c.w));
    legs.push([...route(origin, cafe.cell, false), cafe.p], route(cafe.cell, building, true));
  } else legs.push(route(origin, building, true));
  const path = [...(start ? [start] : []), ...legs.flat()];
  const stay = CFG.estancia[0] + rand() * (CFG.estancia[1] - CFG.estancia[0]);
  S.people.push({ kind, personas: kind === "auto" ? 1 : CFG.personasPorPunto, path, i: 0, s: 0, pos: path[0].slice(), state: "in", cafe, cafeIdx: cafe ? (start ? 1 : 0) + legs[0].length - 1 : -1, building, origin, gate, leave: Math.min(CFG.fin, S.t + stay), jitter: [(rand() - .5) * 6, (rand() - .5) * 6], ...extra });
}
const chooseGate = list => list[Math.floor(rand() * list.length)];

function spawnBottle(cafe) {
  const destinos = active === "act" ? referencePet : proposedPet;
  const i = destinos.reduce((best, p, j) => dist(cafe.p, [p.x, p.y]) < dist(cafe.p, [destinos[best].x, destinos[best].y]) ? j : best, 0);
  const sitio = destinos[i];
  const path = [cafe.p, ...route(cafe.cell, containers()[i], false), [sitio.x, sitio.y]];
  S.bottles.push({ path, i: 0, s: 0, pos: path[0].slice(), destino: sitio.id, len: pathLen(path) });
}

// propósito: Elige la ruta más corta y fija su destino para toda la animación.
function rutaResiduo(cafe, destinos, celdas) {
  let mejor = null;
  destinos.forEach((sitio, i) => {
    const path = [cafe.p, ...route(cafe.cell, celdas[i], false), [sitio.x, sitio.y]];
    const len = pathLen(path);
    if (!mejor || len < mejor.len) {
      mejor = { path, i: 0, s: 0, pos: path[0].slice(), len, destino: sitio.id };
    }
  });
  return mejor;
}

// propósito: Genera un kilo ilustrativo por cada tercera visita de la capa orgánica.
function spawnOrganic(cafe) {
  if (!organicosActivos || ++S.visitasOrganicas % VISITAS_POR_KG !== 0) return;
  const residuo = rutaResiduo(cafe, organicSites, nodes.contOrg);
  if (residuo) S.residuos.push(residuo);
}
const pathLen = p => p.reduce((s, q, i) => i ? s + dist(q, p[i - 1]) : 0, 0);
function advance(a, speed, dt) {
  let left = speed * dt;
  while (left > 0 && a.i < a.path.length - 1) {
    const A = a.path[a.i], B = a.path[a.i + 1], seg = dist(A, B) || 1e-6, rem = seg - a.s;
    if (left < rem) { a.s += left; left = 0; } else { left -= rem; a.i++; a.s = 0; }
  }
  const A = a.path[a.i], B = a.path[Math.min(a.i + 1, a.path.length - 1)], seg = dist(A, B) || 1;
  a.pos = [A[0] + (B[0] - A[0]) * a.s / seg, A[1] + (B[1] - A[1]) * a.s / seg];
  return a.i >= a.path.length - 1;
}

function procesarLlegada(e) {
  if (e.tipo === "directo") {
    S.buses.push({ x: 0, n: e.cantidad, phase: "in", wait: 0 });
    S.busCount++; S.lastBus = e.cantidad;
  } else if (e.tipo !== "mac") {
    S[e.tipo]++;
    spawnPerson(e.tipo, null);
  } else {
    S.autosMac++;
    const gate = chooseGate(nodes.coches);
    const slot = reservados() < capacidadAutos ? slots.find(s => !s.car) : null;
    const p = [gate.p, ...route(gate.cell, slot ? slot.cell : nodes.lotIn, true)];
    if (slot) {
      const car = { path: [...p, slot.p], i: 0, s: 0, pos: p[0].slice(), state: "in", slot, gate };
      slot.car = car; S.cars.push(car);
    } else {
      S.rech++;
      // Estancia media estimada en las solicitudes que nunca ocuparon un cajón.
      S.demandaRechazada.push(Math.min(CFG.fin, e.t + (CFG.estancia[0] + CFG.estancia[1]) / 2));
      S.cars.push({ path: [...p, ...p.slice().reverse()], i: 0, s: 0, pos: p[0].slice(), state: "rej", gate });
      once("full", fmt(e.t) + " · Estacionamiento MAC lleno: los autos se regresan.");
    }
    S.demandaRechazada = S.demandaRechazada.filter(salida => salida > e.t);
    S.picoDemanda = Math.max(S.picoDemanda, reservados() + S.demandaRechazada.length);
  }
}

function cercaDelCharco(a, b) {
  const [x, y] = nodes.aguaP, dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) < 25;
}

function pasoAgua(t, dt) {
  const lluvia = CFG.lluvia, r = $("rain").checked ? rainRate(t + dt / 2) : 0;
  const entrada = r >= .01 ? lluvia.area * r / 1000 : 0;
  // Solución con entrada constante durante este paso de dV/dt = A·r/1000 − b·V.
  const equilibrio = entrada / lluvia.drenaje;
  const libre = S.V + (equilibrio - S.V) * -Math.expm1(-lluvia.drenaje * dt);
  S.V = libre < 1e-6 ? 0 : Math.min(lluvia.capacidad, libre);
  S.Vmax = Math.max(S.V, S.Vmax);
  S.desborda = libre > 0 && libre >= lluvia.capacidad;
  if (entrada > .01) once("rain", fmt(t) + " · Empieza a llover: el agua se acumula junto al A4.");
  if (S.desborda && !S.desbordo) {
    S.desbordo = true;
    say(fmt(t) + " · El charco desborda: alcanzó su capacidad.");
  }
}

function step(dtReal) {
  if (S.done) return;
  const dtSim = dtReal * speed * CFG.minutosPorSegundo / 60, t = S.t, mv = Math.sqrt(speed);
  S.t += dtSim;
  while (S.siguiente < S.eventos.length && S.eventos[S.siguiente].t <= S.t) procesarLlegada(S.eventos[S.siguiente++]);
  pasoAgua(t, dtSim);

  // Autobuses
  for (const b of S.buses) {
    if (b.phase === "in") { b.x = Math.min(1, b.x + dtReal * 0.9 * mv); if (b.x === 1) { b.phase = "stop"; for (let i = 0; i < b.n; i++) { S.directo++; spawnPerson("directo", null, { delay: i * .06 }); } if (b.n > 4) say(fmt(t) + " · Llega un FES Directo con " + b.n * CFG.personasPorPunto + " personas.", true); } }
    else if (b.phase === "stop") { b.wait += dtReal; if (b.wait > 1.2) b.phase = "out"; }
    else b.x -= dtReal * 0.9 * mv;
  }
  S.buses = S.buses.filter(b => b.x > 0 || b.phase !== "out");
  // Autos
  for (const c of S.cars) {
    if (c.state === "parked") continue;
    if (advance(c, 260 * mv, dtReal)) {
      if (c.state === "in") { c.state = "parked"; spawnPerson("auto", c.slot.p, { car: c }); }
      else c.state = "gone";
      if (c.state === "gone" && c.slot) c.slot.car = null;
    }
  }
  S.cars = S.cars.filter(c => c.state !== "gone");
  // Personas
  for (const p of S.people) {
    if (p.delay > 0) { p.delay -= dtReal; continue; }
    if (p.state === "inside") {
      if (S.t >= p.leave) {
        p.state = "out"; p.i = 0; p.s = 0;
        const back = route(p.origin, p.building, true).slice().reverse();
        p.path = p.kind === "auto" ? [...back, p.car.slot.p] : p.gate ? [...back, p.gate.p] : [...back, CFG.parada];
      }
      continue;
    }
    const prev = p.i, pos = p.pos, done = advance(p, 190 * mv, dtReal);
    if (S.V > 0 && !p.cruzo) {
      let a = pos;
      for (let i = prev; i <= p.i; i++) {
        const b = i === p.i ? p.pos : p.path[i + 1];
        if (cercaDelCharco(a, b)) { S.cruces += p.personas; p.cruzo = true; break; }
        a = b;
      }
    }
    if (p.state === "in" && p.cafe && prev < p.cafeIdx && p.i >= p.cafeIdx) {
      S.visitas[p.cafe.indice] += p.personas;
      if (rand() < CFG.pBotella) spawnBottle(p.cafe);
      spawnOrganic(p.cafe);
      p.cafe = null;
    }
    if (done) {
      if (p.state === "in") p.state = "inside";
      else {
        p.state = "gone";
        if (p.kind === "directo") {
          const i = ventanas.findIndex(([a, b]) => S.t >= a && S.t < b);
          if (i >= 0) S.salidas[i]++;
        }
        if (p.kind === "auto") {
          const c = p.car, back = route(c.gate.cell, c.slot.cell, true).slice().reverse();
          c.path = [c.slot.p, ...back, c.gate.p]; c.i = 0; c.s = 0; c.state = "out";
        }
      }
    }
  }
  S.people = S.people.filter(p => p.state !== "gone");
  // Botellas
  for (const b of S.bottles) if (advance(b, 170 * mv, dtReal)) {
    b.done = true;
    S.pet++;
    depositar("pet", b.destino);
  }
  S.bottles = S.bottles.filter(b => !b.done);
  for (const b of S.residuos) if (advance(b, 170 * mv, dtReal)) {
    b.done = true;
    depositar("composta", b.destino);
  }
  S.residuos = S.residuos.filter(b => !b.done);

  const estacionados = ocupados();
  S.picoAutos = Math.max(S.picoAutos, estacionados);
  const occ = capacidadAutos ? Math.min(1, estacionados / capacidadAutos) : 0;
  if (!S.occ.length || S.t - S.occ[S.occ.length - 1][0] > .05) S.occ.push([S.t, occ]);
  if (occ > .85) once("occ", fmt(t) + " · El estacionamiento pasa del 85 %.");
  if (t >= 6.75 && t < 7) once("first", fmt(t) + " · Primera ola: faltan 15 minutos para las clases de las 7.");
  ventanas.forEach(([, cierre], i) => {
    if (S.t >= cierre && S.filasAlCierre[i] === null) S.filasAlCierre[i] = window.CampusModelos.fes()[i].fila;
  });
  if (t >= CFG.fin) once("end", "22:00 · Termina el día. Todos salen por donde llegaron.");
  if (t >= CFG.fin && !S.people.length && !S.cars.length && !S.bottles.length && !S.buses.length && !S.residuos.length) {
    S.done = true;
    document.dispatchEvent(new CustomEvent("c3:fin", { detail: resumen() }));
  }
}
const fmt = t => { const h = Math.floor(t), m = Math.floor((t - h) * 60); return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0"); };

// ===== Dibujo =====
const scene = $("scene"), ctx = scene.getContext("2d"), chart = $("chart"), cctx = chart.getContext("2d");
const vista = window.CampusVista;
let dpr = 1;
function resize() {
  dpr = Math.min(2, devicePixelRatio || 1);
  const r = scene.getBoundingClientRect();
  scene.width = Math.round(r.width * dpr); scene.height = Math.round(r.height * dpr);
  const c = chart.getBoundingClientRect();
  chart.width = Math.round(c.width * dpr); chart.height = Math.round(c.height * dpr);
}
const probe = document.createElement("i"); probe.hidden = true; document.body.append(probe);
const col = name => { probe.style.color = `var(${name})`; return getComputedStyle(probe).color; };
let C = {};
function colors() { C = { directo: col("--directo"), peaton: col("--peaton"), auto: col("--auto"), ochre: col("--ochre"), agua: col("--agua"), clay: col("--clay"), forest: col("--forest"), ink: col("--ink"), muted: col("--muted"), line: col("--line") }; }
function dot(p, r, fill) { ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, 7); ctx.fillStyle = fill; ctx.fill(); }
// propósito: compone solo la capa visible, en la misma cámara que el plano y los pines.
function draw() {
  const { sx, sy, x, y, zoom } = vista.camera();
  if (!sx || !sy) return;
  ctx.resetTransform();
  ctx.clearRect(0, 0, scene.width, scene.height);
  ctx.setTransform(dpr * sx, 0, 0, dpr * sy, dpr * x, dpr * y);
  const u = 1 / sx, detail = zoom >= 1.8, layer = vista.layer();
  if (SHOW_GRID) { for (let c = 0; c < cost.length; c++) if (cost[c] !== 1) { const [gx, gy] = posOf(c); ctx.fillStyle = cost[c] ? "rgba(0,120,255,.18)" : "rgba(255,0,0,.25)"; ctx.fillRect(gx - 2, gy - 2, 4, 4); } }

  if (layer === "agua" && S.V > 0) {
    const r = 25 * Math.sqrt(S.V / CFG.lluvia.capacidad);
    ctx.save(); ctx.translate(...nodes.aguaP); ctx.scale(1, .55);
    dot([0, 0], r, S.V > .05 ? "rgba(17,99,140,.55)" : "rgba(17,99,140,.22)");
    ctx.strokeStyle = "#11638c"; ctx.lineWidth = 1.5 * u; ctx.stroke();
    ctx.restore();
  }
  if (layer === "estacionamiento") {
    ctx.lineWidth = 1.2 * u;
    for (const [i, slot] of slots.entries()) {
      // Una reducción de capacidad oculta solo los cajones fuera de cupo que ya están libres.
      const fueraDeCupo = i >= capacidadAutos;
      if (fueraDeCupo && slot.car === null) continue;
      ctx.save(); ctx.translate(...slot.p); ctx.rotate(Math.atan2(CFG.estacionamiento.u[1], CFG.estacionamiento.u[0]));
      if (detail) { ctx.strokeStyle = "rgba(56,68,80,.6)"; ctx.strokeRect(-3.3, -2, 6.6, 4); }
      if (slot.car?.state === "parked") { ctx.fillStyle = C.auto; ctx.fillRect(-3, -1.7, 6, 3.4); }
      ctx.restore();
    }
    for (const c of S.cars) if (c.state !== "parked") {
      ctx.fillStyle = c.state === "rej" ? "#a83d25" : C.auto;
      const w = Math.max(14, 7 * u), h = Math.max(8, 4 * u);
      ctx.fillRect(c.pos[0] - w / 2, c.pos[1] - h / 2, w, h);
    }
  }
  if (layer === "fes_directo") {
    for (const b of S.buses) {
      const puerta = [CFG.parada[0] - 28, CFG.parada[1] + 10];
      const [a, z, k] = b.x < .85
        ? [CFG.bus.desde, puerta, b.x / .85]
        : [puerta, CFG.bus.hasta, (b.x - .85) / .15];
      const px = a[0] + (z[0] - a[0]) * k, py = a[1] + (z[1] - a[1]) * k;
      ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(z[1] - a[1], z[0] - a[0]));
      ctx.scale(Math.max(1, .45 * u), Math.max(1, .45 * u));
      ctx.fillStyle = C.directo; ctx.beginPath(); ctx.roundRect(-20, -7, 40, 14, 4); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.fillRect(-14, -4, 26, 3); ctx.restore();
    }
  }
  if (detail && (layer === "general" || layer === "fes_directo")) {
    for (const p of S.people) {
      if (p.state === "inside" || p.delay > 0 || (layer === "fes_directo" && p.kind === "auto")) continue;
      dot([p.pos[0] + p.jitter[0], p.pos[1] + p.jitter[1]], Math.max(2.3 * u, 3.2), C[p.kind === "personal" ? "forest" : p.kind === "otroAuto" ? "auto" : p.kind]);
    }
  }
  if (layer === "basura") drawWaste(u, detail, "pet");
  if (layer === "organicos") drawWaste(u, detail, "composta");
}

// propósito: Dibuja cafeterías, residuos en tránsito y sitios con desborde visible.
function drawWaste(u, detail, tipo) {
  const pet = tipo === "pet";
  const residuos = pet ? S.bottles : S.residuos;
  const destinos = pet ? active === "act" ? referencePet : proposedPet : organicSites;
  if (detail) {
    ctx.strokeStyle = "rgba(105,65,3,.40)"; ctx.lineWidth = 1.2 * u;
    ctx.beginPath();
    for (const b of residuos) {
      ctx.moveTo(...b.path[0]);
      for (let i = 1; i <= b.i; i++) ctx.lineTo(...b.path[i]);
      ctx.lineTo(...b.pos);
    }
    ctx.stroke();
  }
  for (const { id, x, y, capacidad } of destinos) {
    const desborde = saldo(tipo, id) > capacidad;
    const s = (desborde ? 17 : detail ? 10 : 7) * u;
    ctx.fillStyle = desborde ? "#a51e24" : pet ? "#216741" : "#834f2a";
    ctx.strokeStyle = "#fff"; ctx.lineWidth = u;
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
    ctx.strokeRect(x - s / 2, y - s / 2, s, s);
    if (desborde) {
      ctx.fillStyle = "#fff"; ctx.font = `700 ${12 * u}px system-ui`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("!", x, y);
    }
  }
  for (const c of nodes.cafes) {
    dot(c.p, (detail ? 7 : 4) * u, "#a86710");
    ctx.strokeStyle = "#fff"; ctx.lineWidth = u; ctx.stroke();
    if (detail) {
      ctx.fillStyle = "#fff"; ctx.font = `700 ${9 * u}px system-ui`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("C", ...c.p);
    }
  }
  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  for (const b of residuos) dot(b.pos, (detail ? 3.6 : 2.4) * u, pet ? "#714303" : "#4c2f17");
}

function drawChart() {
  if (!chart.width || !chart.height) return;
  const w = chart.width / dpr, h = chart.height / dpr, L = 34, R = 42, T = 8, B = 20;
  cctx.setTransform(dpr, 0, 0, dpr, 0, 0); cctx.clearRect(0, 0, w, h);
  const X = t => L + (t - CFG.inicio) / (CFG.fin - CFG.inicio) * (w - L - R);
  const series = [["directo", C.directo, 1], ["peaton", C.peaton, 1], ["auto", C.auto, 1]];
  let max = 0; for (let t = CFG.inicio; t <= CFG.fin; t += .05) series.forEach(([k, , f]) => max = Math.max(max, lambda(k, t) * CFG.personasPorPunto * f));
  max = Math.max(200, Math.ceil(max / 200) * 200);
  const Y = v => T + (1 - v / max) * (h - T - B);
  cctx.font = "12px system-ui,sans-serif"; cctx.fillStyle = C.muted; cctx.strokeStyle = C.line; cctx.lineWidth = 1;
  for (let v = 0; v <= max; v += max / 2) { cctx.beginPath(); cctx.moveTo(L, Y(v)); cctx.lineTo(w - R, Y(v)); cctx.stroke(); cctx.fillText(String(v), 2, Y(v) + 4); }
  const step = w < 520 ? 4 : 2;
  for (let t = CFG.inicio; t <= CFG.fin; t += step) cctx.fillText(t + " h", X(t) - 10, h - 4);
  series.forEach(([k, c, f]) => { cctx.beginPath(); for (let t = CFG.inicio; t <= CFG.fin; t += .05) cctx[t === CFG.inicio ? "moveTo" : "lineTo"](X(t), Y(lambda(k, t) * CFG.personasPorPunto * f)); cctx.strokeStyle = c; cctx.lineWidth = 2; cctx.stroke(); });
  if (S.occ.length > 1) { cctx.beginPath(); S.occ.forEach(([t, o], i) => cctx[i ? "lineTo" : "moveTo"](X(Math.min(t, CFG.fin)), T + (1 - o) * (h - T - B))); cctx.strokeStyle = C.clay; cctx.setLineDash([4, 3]); cctx.lineWidth = 1.6; cctx.stroke(); cctx.setLineDash([]); }
  cctx.fillStyle = C.clay; cctx.fillText("100 %", w - R + 2, T + 8);
  const xt = X(Math.min(S.t, CFG.fin)); cctx.strokeStyle = C.ink; cctx.lineWidth = 1; cctx.beginPath(); cctx.moveTo(xt, T); cctx.lineTo(xt, h - B); cctx.stroke();
}
const fmtN = n => n.toLocaleString("es-MX");
const llegadaEstudiantil = () => (S.directo + S.peaton + S.otroAuto) * CFG.personasPorPunto + S.autosMac;
function salidasMac() {
  return ventanas.map(([a, b, equipo], i) => ({
    horario: a + "–" + b + " h", puntos: S.salidas[i],
    mac: S.salidas[i] * CFG.personasPorPunto * CFG.mac, equipo
  }));
}
// propósito: Reúne las métricas compartidas sin cambiar el estado de la jornada.
function resumen() {
  if (!S || !petOptimo) return null;
  const p = CFG.poblacion;
  const estacionamiento = window.CampusModelos.parking(S.picoDemanda);
  return { personasEsperadas: CFG.esperadas, personasTotales: llegadaEstudiantil(),
    asistencia: parametros.asistencia, turnos: { ...parametros.turnos }, modos: { ...parametros.modos },
    picoAutos: S.picoAutos, capacidadAutos, autosMac: S.autosMac,
    autosMacEsperados: p.N_mac.valor * parametros.asistencia * parametros.modos.auto,
    estacionamiento, sinLugar: S.rech, pet: petOptimo, botellasDesbordadas: S.botellasDesbordadas,
    filasFes: window.CampusModelos.fes(), filasAlCierre: [...S.filasAlCierre], fin: S.done, terminado: S.done, listo: true,
    volumenMaximo: +S.Vmax.toFixed(4), volumenMaximoExacto: S.Vmax,
    capacidadAgua: CFG.lluvia.capacidad, desbordo: S.desbordo, personasCruzaronCharco: S.cruces,
    salidas: salidasMac(), mPorUnidad: CFG.mPorUnidad, escalaCalibrada: CFG.escalaCalibrada };
}
function hud() {
  const t = Math.min(S.t, CFG.fin), P = CFG.personasPorPunto;
  $("clock").firstChild.nodeValue = fmt(t);
  const next = CFG.clases.find(c => c > t);
  $("phase").textContent = t >= CFG.fin ? "Fin de la jornada" : next ? "Próximas clases a las " + next + ":00" : "Últimas clases";
  $("s-campus").textContent = fmtN(S.people.reduce((total, p) => total + (p.state !== "gone" && !(p.delay > 0) ? p.personas : 0), 0));
  $("s-llegadas").textContent = fmtN(llegadaEstudiantil());
  $("s-esperadas").textContent = fmtN(Math.round(CFG.esperadas));
  $("s-fuente").textContent = "Matrícula: " + CFG.poblacion.N_escolarizado.fuente
    + ". Asistencia del " + fmtN(100 * parametros.asistencia) + " % (supuesto).";
  $("s-personal").hidden = !$("academic").checked;
  $("s-personal-total").textContent = fmtN(S.personal * P);
  $("s-directo").textContent = fmtN(S.directo * P);
  $("s-bus").textContent = S.busCount ? S.busCount + " autobuses · el último bajó " + S.lastBus * P : "Sin autobuses todavía";
  $("s-peaton").textContent = fmtN(S.peaton * P);
  const occ = capacidadAutos ? Math.min(1, ocupados() / capacidadAutos) : 0;
  $("s-park").textContent = ocupados() + " / " + capacidadAutos; $("s-meter").style.width = occ * 100 + "%";
  const reserva = capacidadAutos - S.picoDemanda;
  $("s-pico").textContent = "Pico de demanda D: " + S.picoDemanda + " · "
    + (reserva >= 1 ? "Reserva: " + reserva : "Sin reserva: faltan " + (1 - reserva) + " cajones");
  $("s-rech").textContent = S.rech ? fmtN(S.rech) + " autos sin lugar" : "Ningún auto sin lugar";
  $("s-pet").textContent = fmtN(S.pet);
  const organicosHud = $("s-organicos");
  if (organicosHud) {
    const kilos = organicSites.reduce((sum, site) => sum + total("composta", site.id), 0);
    organicosHud.textContent = fmtN(kilos) + " kg";
  }
  const alcance = CFG.escalaCalibrada ? "" : " (escala por calibrar)";
  const sitios = active === "act" ? nodes.contActP : nodes.contPropP;
  const recorrido = CFG.cafeterias.reduce((s, c) => s + Math.min(...sitios.map(p => dist(c.p, p))), 0);
  $("s-dist").textContent = fmtN(Math.round(recorrido)) + " u en línea recta (" + sitios.length + " sitios) · "
    + fmtN(Math.round(recorrido * CFG.mPorUnidad)) + " m" + alcance;
  $("s-agua").textContent = S.V.toFixed(4) + " m³";
  $("s-maximo").textContent = "Máximo: " + S.Vmax.toFixed(4) + " m³ · Capacidad: " + CFG.lluvia.capacidad.toFixed(4) + " m³";
  $("s-cruces").textContent = fmtN(S.cruces);
  $("s-desborde").textContent = S.desbordo ? "El charco desbordó durante la jornada." : "";
  salidasMac().forEach((fila, i) => { $("salidas-" + i).textContent = fila.mac.toFixed(2); });
  const mostrarAgua = vista.layer() === "agua";
  $("caption").hidden = vista.layer() !== "general" && !mostrarAgua;
  $("caption").textContent = mostrarAgua && S.desborda ? "El charco desborda: alcanzó su capacidad." : S.caption;
}

// ===== Ciclo =====
let running = !reduced && params.get("coords") !== "1", last = 0, lastHud = -Infinity, visible = false;
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe($("contenido"));
function frame(ts) {
  const dt = Math.min(.05, (ts - (last || ts)) / 1000); last = ts;
  if (visible) {
    if (running && !S.done) step(dt);
    if (S.done && running) setRunning(false);
    draw();
    if (ts - lastHud >= 100) { hud(); drawChart(); lastHud = ts; }
  }
  requestAnimationFrame(frame);
}
function setRunning(v) { running = v; $("play").textContent = running ? "Pausar" : S.done ? "Ver otra vez" : "Reproducir"; }
$("play").onclick = () => { if (!S) return; if (S.done) { reset(); setRunning(true); } else setRunning(!running); };
$("reset").onclick = () => { if (!S) return; reset(); setRunning(true); };
$("speed").onchange = e => speed = +e.target.value;
$("academic").onchange = () => { if (S && !S.done) reprogramarPendientes(); };
document.addEventListener("c3:parametros", event => { if (CFG.poblacion && areasTurnos) aplicarParametros(event); });
[["c-act", "act"], ["c-prop", "prop"]].forEach(([id, k]) => $(id).onclick = () => {
  const cambio = active !== k;
  active = k;
  $("c-act").setAttribute("aria-pressed", k === "act");
  $("c-prop").setAttribute("aria-pressed", k === "prop");
  if (S && cambio) displaySites();
});
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", colors);
new MutationObserver(colors).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
const ro = new ResizeObserver(resize); ro.observe($("map")); ro.observe(chart);

// propósito: Publica los destinos de cada directorio y notifica el cambio de escenario.
function displaySites() {
  const cafes = nodes.cafes.map((c, i) => ({ x: c.p[0], y: c.p[1], nombre: "Cafetería " + (i + 1) }));
  // propósito: Conserva los campos de cada sitio y formatea la etiqueta de coordenadas.
  function entrada(p) {
    return { ...p, label: `${p.nombre} · X ${+p.x.toFixed(2)}, Y ${+p.y.toFixed(2)}` };
  }
  vista.setPetSites([...cafes, ...sites("pet")].map(entrada));
  if (typeof vista.setOrganicSites === "function") vista.setOrganicSites([...cafes, ...sites("composta")].map(entrada));
  document.dispatchEvent(new CustomEvent("c3:sitios"));
}

// propósito: dirige la cámara a la zona del modelo, no a un marcador de navegación.
function enfoque(layer) {
  if (!nodes) return null;
  if (layer === "fes_directo") return [...CFG.parada, 2.8];
  if (layer === "agua") return [...nodes.aguaP, 3.4];
  if (layer === "estacionamiento") {
    const middle = slots[Math.floor(slots.length / 2)].p;
    return [...middle, 3.1];
  }
  if (layer === "basura" || layer === "organicos") return [717, 486, 1.65];
  return null;
}
window.CampusSimulacion = { enfoque, sites, saldo, total, recolectar, minuto, organicos, resumen, posicionPet };

async function leerJSON(ruta) {
  if (typeof window.CampusCarga?.leerJSON === "function") return window.CampusCarga.leerJSON(ruta);
  const r = await fetch(ruta);
  if (!r.ok) throw new Error("No se pudo leer " + ruta);
  return r.json();
}
async function boot() {
  const img = $("base");
  try {
    const [entradas, cafes, contenedores, poblacion, escala, ubicaciones, acopios, rejilla] = await Promise.all([
      window.CampusPuntos.entradas(), window.CampusPuntos.cafeterias(),
      leerJSON("data/basura/contenedores.json"), leerJSON("data/simulacion/poblacion.json"),
      leerJSON("data/simulacion/escala.json").catch(() => null), leerJSON("data/simulacion/ubicaciones.json").catch(() => null),
      leerJSON("juegos/acopios.json").catch(() => []),
      leerJSON("data/simulacion/rejilla.json").catch(() => null)
    ]);
    CFG.entradas = entradas;
    anclarPoblacion(poblacion);
    window.CampusModelos.iniciar(poblacion);
    aplicarParametros();
    calibrar(poblacion.escala?.valor ?? poblacion.escala) || calibrar(escala);
    if (ubicaciones?.agua) CFG.agua = ubicaciones.agua;
    if (ubicaciones?.fes_directo) {
      CFG.parada = ubicaciones.fes_directo;
      CFG.bus.hasta = CFG.parada;
    }
    // Centra el esquema provisional de cajones sobre el perímetro aportado.
    const vertices = ubicaciones?.estacionamiento?.vertices;
    if (vertices?.length === 4) {
      const E = CFG.estacionamiento, medio = [0, 1].map(i => vertices.reduce((s, p) => s + p[i], 0) / 4);
      const anterior = [0, 1].map(i => E.origen[i] + E.u[i] * E.paso * 4.5 + E.v[i] * 20);
      const mover = pos => pos.map((v, i) => v + medio[i] - anterior[i]);
      E.origen = mover(E.origen); E.acceso = mover(E.acceso); E.peatonal = mover(E.peatonal);
    }
    CFG.cafeterias = cafes.map(c => ({ n: c.nombre, p: [c.x, c.y], w: 1 }));
    referencePet = contenedores.filter(p => p && Number.isFinite(p.x) && Number.isFinite(p.y))
      .map((p, i) => ({ ...p, id: p.id || "C-" + (i + 1), capacidad: CAPACIDAD_PET }));
    const org = Array.isArray(acopios) ? acopios : acopios?.acopios ?? [];
    organicSites = org.filter(p => p?.categoria === "Punto de acopio" && typeof p.id === "string" &&
        Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.capacidad_kg) && p.capacidad_kg > 0)
      .slice(0, 6).map(p => ({ ...p, capacidad: p.capacidad_kg }));
    CFG.contenedoresActuales = referencePet.map(p => [p.x, p.y]);
    if (!CFG.contenedoresActuales.length) throw new Error("Sin contenedores.");
    cost = window.CampusRejilla.leer(rejilla);
    if (!cost) {
      await esperarMapa(img);
      cost = window.CampusRejilla.construir(img);
    }
    conectarRejilla(snap(CFG.parada));
  } catch (e) {
    $("loading").textContent = "No se pudo cargar el plano o sus ubicaciones. Recarga la página.";
    return;
  }
  const cell = p => snap(p);
  slots = slotPositions().map(p => ({ p, cell: cell(p), car: null }));
  ajustarCajones();
  const puerta = ({ nombre, x, y }) => ({ nombre, p: [x, y], cell: cell([x, y]) });
  nodes = {
    peato: CFG.entradas.peatonales.map(puerta), coches: CFG.entradas.vehiculares.map(puerta),
    parada: cell(CFG.parada), lotPed: cell(CFG.estacionamiento.peatonal), lotIn: cell(CFG.estacionamiento.acceso),
    edificios: CFG.edificios.map(cell), aguaP: CFG.agua,
    cafes: CFG.cafeterias.map((c, indice) => ({ ...c, indice, cell: cell(c.p) })),
    contAct: CFG.contenedoresActuales.map(cell), contActP: CFG.contenedoresActuales,
    contOrg: organicSites.map(p => cell([p.x, p.y]))
  };
  prepararArboles([nodes.parada, nodes.lotPed, ...nodes.peato.map(p => p.cell), ...nodes.coches.map(p => p.cell)]);
  $("loading").remove();
  colors(); resize(); reset(); setRunning(running); hud();
  if (DEBUG) window.__sim = { S: () => S, nodes, slots, cost, step, resumen, spawnBottle, spawnOrganic, draw, hud,
    dibujar() { hud(); draw(); drawChart(); },
    reiniciar() { reset(); setRunning(false); },
    get tasas() { return { ...CFG.tasas }; },
    get integrales() { return Object.fromEntries(Object.keys(CFG.tasas).map(k => [k, CFG.tasas[k] * masaTurno(CFG.inicio, CFG.fin)])); }
  };
  document.dispatchEvent(new CustomEvent("c3:simulacion-lista", {
    detail: { parametros: window.CampusModelos.estado(), resumen: resumen() }
  }));
  requestAnimationFrame(frame);
}
// El trabajo adelantado no cambia las rutas: treeFrom también las resuelve a demanda.
function prepararArboles(celdas) {
  const pendientes = [...new Set(celdas)];
  const esperar = callback => typeof requestIdleCallback === "function"
    ? requestIdleCallback(callback, { timeout: 1200 })
    : setTimeout(callback, 16);
  function siguiente() {
    if (!pendientes.length) return;
    treeFrom(pendientes.shift());
    if (pendientes.length) esperar(siguiente);
  }
  esperar(siguiente);
}

function esperarMapa(img) {
  if (img.naturalWidth) return Promise.resolve();
  if (typeof img.decode === "function") return img.decode();
  if (img.complete) return Promise.reject(new Error("No se pudo cargar el plano."));
  return new Promise((resolve, reject) => {
    img.addEventListener("load", resolve, { once: true });
    img.addEventListener("error", reject, { once: true });
  });
}
// La película tiene su propio estado; solo el campus en vivo necesita boot().
const contenido = $("contenido");
let observadorInicio, iniciada = false;

function iniciarCampus() {
  if (iniciada) return;
  iniciada = true;
  observadorInicio?.disconnect();
  removeEventListener("resize", observarCampus);
  removeEventListener("hashchange", entradaDirecta);
  void boot();
}

function entradaDirecta() {
  if (location.hash === "#contenido" || new URLSearchParams(location.search).has("problema")) iniciarCampus();
}

function observarCampus() {
  if (iniciada) return;
  observadorInicio?.disconnect();
  observadorInicio = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) iniciarCampus();
  }, { rootMargin: `${innerHeight}px 0px` });
  observadorInicio.observe(contenido);
}

entradaDirecta();
if (!iniciada) {
  if (typeof IntersectionObserver !== "function" || !contenido) iniciarCampus();
  else {
    observarCampus();
    addEventListener("resize", observarCampus, { passive: true });
    addEventListener("hashchange", entradaDirecta);
  }
}
})();
