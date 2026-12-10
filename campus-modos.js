"use strict";

(() => {
  const $ = id => document.getElementById(id);
  const modelos = window.CampusModelos, vista = window.CampusVista;
  const archivos = {
    poblacion: "data/simulacion/poblacion.json",
    fes_directo: "problema.html?id=fes_directo#entrega",
    estacionamiento: "problema.html?id=estacionamiento#entrega",
    basura: "problema.html?id=basura#entrega",
    agua: "problema.html?id=agua#entrega"
  };
  const nombres = ["Cine", "Juego", "Laboratorio"];
  const modos = nombres.map(s => s.toLowerCase());
  const horas = ["13–14 h", "18–19 h", "21–22 h"];
  const tipos = ["directo", "peaton", "auto"];
  const fmt = (n, d = 0) => Number(n).toLocaleString("es-MX", { maximumFractionDigits: d, minimumFractionDigits: d });
  let modo = "cine", material = 0, terminó = false, montado = false;
  const entradas = [], valores = {}, panel = $("modo-decisiones");

  function guardarModo(valor) {
    try { localStorage.setItem("c3:modo:v1", valor); } catch { /* la URL queda disponible */ }
  }

  function modoInicial() {
    const enURL = new URLSearchParams(location.search).get("modo");
    if (modos.includes(enURL)) return { valor: enURL, explicito: true };
    try {
      const guardado = localStorage.getItem("c3:modo:v1");
      if (modos.includes(guardado)) return { valor: guardado, explicito: false };
    } catch { /* usar la referencia */ }
    return { valor: "cine", explicito: false };
  }

  function notarModo() {
    const ajustado = montado && !modelos.esReferencia();
    const textos = {
      cine: ajustado
        ? "Observación sin controles. Se conserva el escenario ajustado del mismo día."
        : "Observa el día de referencia sin editar sus parámetros.",
      juego: "Prueba decisiones y mira sus efectos. Elige una capa para empezar.",
      laboratorio: "Modifica los supuestos y consulta el modelo de cada problema. Los cambios no reinician la jornada."
    };
    $("modo-descripcion").textContent = textos[modo];
  }

  function elegirModo(valor, persistir = true) {
    modo = modos.includes(valor) ? valor : "cine";
    document.documentElement.dataset.modo = modo;
    $("modo-" + modo).checked = true;
    if (persistir) {
      const url = new URL(location.href);
      url.searchParams.set("modo", modo);
      history.replaceState(null, "", url);
      guardarModo(modo);
    }
    $("modo-laboratorio-panel").hidden = modo !== "laboratorio" || !montado;
    actualizarCapa();
    notarModo();
    document.dispatchEvent(new CustomEvent("c3:modo", { detail: { modo } }));
  }

  function el(tag, texto) {
    const n = document.createElement(tag);
    if (texto) n.textContent = texto;
    return n;
  }

  function link(clave) {
    const n = el("a", clave === "poblacion" ? "Datos de población" : "Ver modelo");
    n.href = archivos[clave];
    if (clave !== "poblacion") n.setAttribute("aria-label", "Ver el modelo de " + {
      fes_directo: "FES Directo", estacionamiento: "estacionamiento", basura: "PET", agua: "agua"
    }[clave]);
    return n;
  }

  function campo(parent, opciones) {
    const { id, nombre, leer, cambiar, min, max, paso, items, clave, tipo = "number" } = opciones;
    const wrap = el("div"); wrap.className = "modo-control";
    const label = el("label", nombre); label.htmlFor = id;
    const input = el(items ? "select" : "input"); input.id = id;
    if (items) for (const item of items) input.add(new Option(item[1], item[0]));
    else Object.assign(input, { type: tipo, min, max, step: paso });
    const nota = el("span", "Supuesto · "); nota.className = "modo-tipo"; nota.append(link(clave));
    const salida = tipo === "range" ? el("output") : null;
    if (salida) {
      salida.setAttribute("for", id);
      salida.id = id + "-valor";
      input.setAttribute("aria-describedby", salida.id);
    }
    function avisarLimites() {
      const opciones = items?.map(([v]) => Number(v));
      const inferior = min ?? Math.min(...(opciones ?? []));
      const superior = max ?? Math.max(...(opciones ?? []));
      $("modo-error").textContent = "Ese valor queda fuera de los límites del modelo (" + inferior + "–" + superior + ").";
      actualizar();
    }
    input.addEventListener(tipo === "range" ? "input" : "change", () => {
      if (modo === "cine") return;
      if (!input.value || (!items && !input.validity.valid) || !Number.isFinite(Number(input.value))) {
        avisarLimites();
        return;
      }
      try { cambiar(Number(input.value)); $("modo-error").textContent = ""; }
      catch { avisarLimites(); }
    });
    wrap.append(label, input);
    if (salida) wrap.append(salida);
    wrap.append(nota);
    parent.append(wrap);
    entradas.push({ input, leer, salida });
  }

  function porcentaje(parent, id, nombre, leer, cambiar, clave) {
    campo(parent, { id, nombre, leer: e => Math.round(leer(e) * 100), cambiar: v => cambiar(v / 100),
      min: 0, max: 100, paso: 1, clave, tipo: "range" });
  }

  function cambiarTurno(valor) {
    modelos.cambiar({ turnos: { matutino: valor, vespertino: 1 - valor } });
  }

  function cambiarModoViaje(k, valor) {
    const m = modelos.estado().modos;
    const [primero, segundo] = tipos.filter(id => id !== k);
    const base = m[primero] > 0 && m[segundo] > 0
      ? m : { directo: .62, peaton: .27, auto: .11 };
    const restante = 1 - valor;
    m[k] = valor;
    m[primero] = restante * base[primero] / (base[primero] + base[segundo]);
    m[segundo] = restante - m[primero];
    modelos.cambiar({ modos: m });
  }

  function cambiarFes(i, k, valor) {
    const fes = modelos.estado().fes;
    fes[i][k] = valor;
    modelos.cambiar({ fes });
  }

  function elegirK(valor, irAlMapa) {
    modelos.cambiar({ pet: { k: valor, manual: null } });
    if (irAlMapa) $("c-prop").click();
  }

  function grupo(parent, titulo, abierta = false, id = "") {
    const d = el("details");
    d.className = "modo-grupo";
    d.open = abierta;
    if (id) d.dataset.labCapa = id;
    d.append(el("summary", titulo));
    const cont = el("div"); cont.className = "modo-controles"; d.append(cont);
    parent.append(d);
    return cont;
  }

  function intervalo(parent, id, i, libre) {
    const opts = libre ? { min: 1, max: 60, paso: 1 } : { items: [8, 10, 15].map(v => [v, v + " min"]) };
    // Si el laboratorio dejó otro valor, el juego lo muestra sin sobrescribirlo.
    if (!libre) {
      const actual = modelos.estado().fes[i].T;
      if (![8, 10, 15].includes(actual)) opts.items.unshift([actual, actual + " min · laboratorio"]);
    }
    campo(parent, { id, nombre: "Intervalo · " + horas[i], clave: "fes_directo", ...opts,
      leer: e => e.fes[i].T, cambiar: v => cambiarFes(i, "T", v) });
  }

  function tablaFes(parent, prefijo) {
    const t = el("table"); t.className = "modo-tabla";
    t.append(el("caption", "Capacidad y fila estimada · personas por hora"));
    const thead = el("thead"), cab = el("tr");
    for (const k of ["Hora", "Demanda", "Capacidad", "Fila", "Estado"]) {
      const th = el("th", k); th.scope = "col"; cab.append(th);
    }
    thead.append(cab); t.append(thead);
    const tb = el("tbody");
    horas.forEach((h, i) => {
      const fila = el("tr"), th = el("th", h); th.scope = "row"; fila.append(th);
      for (const k of ["Q", "C", "fila", "estado"]) {
        const td = el("td"); td.id = prefijo + "-fes-" + k + "-" + i; fila.append(td);
      }
      tb.append(fila);
    });
    t.append(tb);
    const box = el("div"); box.className = "modo-tabla-box"; box.append(t);
    parent.append(box);
  }

  function kPet(parent, id, irAlMapa) {
    campo(parent, { id, nombre: "Contenedores propuestos (k)", clave: "basura",
      items: [1, 2, 3, 4, 5, 6].map(k => [k, String(k)]), leer: e => e.pet.k, cambiar: v => elegirK(v, irAlMapa) });
  }

  function montaLab() {
    const lab = $("lab-controles");
    const p = grupo(lab, "Población y reparto", true);
    porcentaje(p, "lab-asistencia", "Asistencia", e => e.asistencia,
      v => modelos.cambiar({ asistencia: v }), "fes_directo");
    porcentaje(p, "lab-turno", "Turno matutino", e => e.turnos.matutino, cambiarTurno, "estacionamiento");
    ["FES Directo", "A pie", "En auto"].forEach((nombre, i) => {
      const k = tipos[i];
      porcentaje(p, "lab-modo-" + k, nombre, e => e.modos[k], v => cambiarModoViaje(k, v), k === "auto" ? "estacionamiento" : k === "peaton" ? "agua" : "fes_directo");
    });
    const aviso = el("p", "El turno vespertino es el complemento del matutino. Al mover un modo de viaje, los otros dos se ajustan para sumar 100 %.");
    aviso.className = "modo-nota"; p.append(aviso);
    const f = grupo(lab, "FES Directo", false, "fes_directo");
    horas.forEach((h, i) => {
      campo(f, { id: "lab-fes-rho-" + i, nombre: "Densidad base ρ · " + h, clave: "fes_directo",
        min: 0, max: 10, paso: 0.1, leer: e => e.fes[i].rho, cambiar: v => cambiarFes(i, "rho", v) });
      campo(f, { id: "lab-fes-a-" + i, nombre: "Amplitud A · " + h, clave: "fes_directo",
        min: 0, max: 20, paso: 0.1, leer: e => e.fes[i].A, cambiar: v => cambiarFes(i, "A", v) });
      intervalo(f, "lab-fes-t-" + i, i, true);
    });
    tablaFes(f, "lab");
    const notaFes = el("p", "Q = ρ·105.63 + A·37.15. Los coeficientes se calibraron con los resultados del cuaderno "
      + "(sumas de Riemann). El área exacta de la parada es 80 + 80/π ≈ " + fmt(modelos.areaParada(), 2)
      + " m²; con integrales exactas, la hora pico daría 346.04 en vez de 346.17.");
    notaFes.className = "modo-nota";
    f.append(notaFes);
    const e = grupo(lab, "Estacionamiento de MAC", false, "estacionamiento");
    for (const [k, nombre, min, max] of [["a", "Ancho del cajón a (m)", 1.5, 4], ["b", "Fondo del cajón b (m)", 3, 8],
      ["p", "Ancho de pasillo p (m)", 3, 10], ["r", "Margen por extremo r (m)", 0, 12]]) {
      campo(e, { id: "lab-est-" + k, nombre, clave: "estacionamiento", min, max, paso: 0.1,
        leer: x => x.estacionamiento[k], cambiar: v => modelos.cambiar({ estacionamiento: { [k]: v } }) });
    }
    valores.labEst = el("p"); valores.labEst.className = "modo-nota"; e.append(valores.labEst);
    const pet = grupo(lab, "Contenedores de PET", false, "basura");
    kPet(pet, "lab-pet-k", true);
    const pesos = grupo(pet, "Pesos de las 12 cafeterías");
    for (let i = 0; i < 12; i++) {
      campo(pesos, { id: "lab-pet-peso-" + (i + 1), nombre: "Cafetería " + (i + 1), clave: "basura", min: 0, max: 20, paso: .1,
        leer: x => x.pet.pesos[i], cambiar: v => {
          const w = modelos.estado().pet.pesos; w[i] = v; modelos.cambiar({ pet: { pesos: w, manual: null } });
          $("c-prop").click();
        } });
    }
    const a = grupo(lab, "Agua estancada", false, "agua");
    campo(a, { id: "lab-agua-h", nombre: "Nivel de agua h (m)", clave: "agua", min: 0, max: .036, paso: .001,
      leer: x => x.agua.h, cambiar: v => modelos.cambiar({ agua: { h: v } }) });
    valores.labAgua = el("p"); valores.labAgua.className = "modo-nota"; a.append(valores.labAgua);
    const n = modelos.poblacion()?.N_escolarizado;
    const fuente = $("lab-fuente");
    fuente.textContent = n ? "Dato: " + fmt(n.valor) + " estudiantes escolarizados · " + n.fuente + ". " : "";
    fuente.append(link("poblacion"));
    const error = el("p"); error.id = "modo-error"; error.className = "modo-nota"; error.setAttribute("role", "status");
    $("modo-descripcion").after(error);
  }

  function montaJuego() {
    for (const [id, nombre] of [["general", "Elige un problema para tomar una decisión"], ["fes_directo", "Ajusta el intervalo de los micros"],
      ["estacionamiento", "Prueba otra distribución de turnos"], ["basura", "Diseña tu escenario de PET"],
      ["organicos", "Recolecta en un acopio"], ["agua", "Observa el efecto de la lluvia"]]) {
      const box = el("div"); box.dataset.decision = id; box.hidden = true;
      box.append(el("h3", nombre)); panel.append(box);
      if (id === "fes_directo") {
        const campos = el("div"); campos.className = "modo-controles";
        horas.forEach((h, i) => intervalo(campos, "juego-fes-t-" + i, i, false));
        box.append(campos); tablaFes(box, "juego");
        box.append(el("p", "Modelo del equipo: cada micro lleva 35 personas. La fila es el excedente de demanda sobre la capacidad."));
      } else if (id === "estacionamiento") {
        porcentaje(box, "juego-turno", "Turno matutino", e => e.turnos.matutino, cambiarTurno, "estacionamiento");
        valores.juegoEst = el("p"); valores.juegoEst.id = "juego-reserva"; box.append(valores.juegoEst);
      } else if (id === "basura") {
        kPet(box, "juego-pet-k", true);
        box.append(el("p", "Elige «Propuestos» para arrastrarlos. Con el teclado, usa las flechas al enfocar el contenedor. Pulsa un contenedor para abrir el minijuego."));
        const quitar = el("button", "Usar los sitios óptimos"); quitar.type = "button";
        quitar.onclick = () => { modelos.cambiar({ pet: { manual: null } }); $("c-prop").click(); };
        box.append(quitar);
        valores.juegoPet = el("p"); valores.juegoPet.id = "juego-pet-dist"; box.append(valores.juegoPet);
      } else if (id === "organicos") box.append(el("p", "Ubicaciones demostrativas. Toca un acopio para preparar los aportes recibidos."));
      else if (id === "agua") box.append(el("p", "En Laboratorio puedes cambiar el nivel del agua sin volver a empezar el día."));
    }
  }

  function actualizar() {
    if (!montado) return;
    const e = modelos.estado();
    for (const { input, leer, salida } of entradas) {
      const v = String(leer(e));
      if (input.tagName === "SELECT" && ![...input.options].some(o => o.value === v)) input.add(new Option(v + " min · laboratorio", v));
      if (input.value !== v) input.value = v;
      if (salida) salida.textContent = v + " %";
    }
    const filas = modelos.fes();
    for (const prefijo of ["juego", "lab"]) filas.forEach((f, i) => {
      for (const k of ["Q", "C", "fila", "estado"]) {
        const output = $(prefijo + "-fes-" + k + "-" + i);
        output.textContent = k === "estado" ? f[k] : fmt(f[k], k === "C" ? 0 : 2);
        if (k === "estado") output.dataset.estado = f.estado;
      }
    });
    valores.labAgua.textContent = "Volumen a este nivel: " + fmt(modelos.aguaCap(), 4) + " m³ · "
      + "Máximo antes de desbordar (h = 0.036 m): " + fmt(modelos.aguaCap(.036), 4) + " m³";
    notarModo();
    actualizarConsecuencias();
  }

  function actualizarConsecuencias() {
    const resumen = window.CampusSimulacion?.resumen?.();
    if (!resumen || !montado) return;
    const m = resumen.estacionamiento ?? modelos.parking(resumen.picoAutos);
    const sí = m.D < m.capacidad;
    const linea = "Pico observado: " + m.D + " de " + m.capacidad + " cajones. "
      + (sí ? "Queda al menos un lugar de reserva en el pico." : "No se cumple la reserva en el pico.");
    valores.juegoEst.textContent = linea + " Los cambios de turno se aplican a las llegadas pendientes.";
    valores.labEst.textContent = linea + " Área requerida en el pico con reserva: " + fmt(m.area, 1) + " m².";
    const pet = resumen.pet;
    if (Number.isFinite(pet?.recorridoReferencia ?? pet?.referencia?.recorrido)) {
      valores.juegoPet.textContent = "Tu propuesta: " + fmt(pet.recorrido, 0) + " u · óptimo del cuaderno (mismo k, pesos iguales): "
        + fmt(pet.recorridoEquipo ?? pet.optimoBase.recorrido, 0) + " u · 16 actuales: " + fmt(pet.recorridoReferencia ?? pet.referencia.recorrido, 0) + " u.";
    }
    terminó ||= (resumen.terminado ?? resumen.fin) === true;
    $("modo-resumen").hidden = !terminó || modo !== "juego";
    if (terminó) {
      $("balance-fila").textContent = fmt(resumen.filasAlCierre.reduce((s, f) => s + (f ?? 0), 0), 2);
      $("balance-autos").textContent = fmt(resumen.sinLugar);
      $("balance-botellas").textContent = fmt(resumen.botellasDesbordadas ?? 0);
      $("balance-material").textContent = fmt(material, 2) + " g";
    }
  }

  function actualizarCapa() {
    panel.hidden = modo !== "juego" || !montado;
    panel.querySelectorAll("[data-decision]").forEach(n => n.hidden = n.dataset.decision !== vista.layer());
    if (modo === "laboratorio") {
      const grupo = document.querySelector("[data-lab-capa=" + vista.layer() + "]");
      if (grupo) grupo.open = true;
    }
    actualizarConsecuencias();
  }

  function iniciar() {
    if (montado || !modelos.poblacion()) return;
    montado = true;
    $("balance-fila").previousElementSibling.textContent = "Personas en fila · estimación del cuaderno con tus intervalos";
    montaLab();
    montaJuego();
    $("lab-referencia").onclick = () => {
      modelos.reset();
      if (!$("rain").checked) { $("rain").checked = true; $("rain").dispatchEvent(new Event("change")); }
      if ($("academic").checked) { $("academic").checked = false; $("academic").dispatchEvent(new Event("change")); }
      $("c-act").click();
      $("modo-error").textContent = "Escenario de referencia restaurado sin reiniciar la jornada.";
    };
    elegirModo(modo, false);
    actualizar();
  }

  for (const id of modos) $("modo-" + id).addEventListener("change", () => elegirModo(id));
  document.addEventListener("c3:capa", actualizarCapa);
  document.addEventListener("c3:parametros", () => { iniciar(); actualizar(); });
  document.addEventListener("c3:simulacion-lista", iniciar);
  document.addEventListener("c3:reinicio", () => { material = 0; terminó = false; iniciar(); actualizarConsecuencias(); });
  document.addEventListener("c3:fin", () => { terminó = true; actualizarConsecuencias(); });
  document.addEventListener("c3:material", ({ detail }) => {
    if (Number.isFinite(detail?.gramos)) material += detail.gramos;
    actualizarConsecuencias();
  });
  setInterval(actualizarConsecuencias, 450);
  const inicial = modoInicial();
  elegirModo(inicial.valor, false);
  if (inicial.explicito && inicial.valor !== "cine" && !location.hash) {
    const url = new URL(location.href);
    url.hash = "contenido";
    history.replaceState(null, "", url);
    requestAnimationFrame(() => $("contenido").scrollIntoView({ behavior: "instant" }));
  }
})();
