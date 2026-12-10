"use strict";

(() => {
  const $ = id => document.getElementById(id);
  const vista = window.CampusVista, sim = window.CampusSimulacion;
  const panel = $("juego-panel"), iframe = $("juego-iframe"), markers = $("residuo-markers");
  const selector = $("juego-cerrar");
  if (!vista || typeof sim?.sites !== "function") return;
  const ids = new Map();
  let abierto = null, ultimoMinuto = -1, devolverFoco = null, flujo = null;

  const etiqueta = tipo => tipo === "composta" ? "kg" : "botellas";
  const clave = (tipo, id) => tipo + ":" + id;
  const destino = sitio => sitio.id + " · " + sitio.nombre;

  function enviar(mensaje) {
    if (abierto?.listo) iframe.contentWindow.postMessage({ contenedor: abierto.sitio.id, ...mensaje }, location.origin);
  }

  function mostrarSaldo(tipo, sitio) {
    const cantidad = sim.saldo(tipo, sitio.id);
    const boton = ids.get(clave(tipo, sitio.id));
    if (boton) {
      boton.classList.toggle("desborde", cantidad > sitio.capacidad);
      boton.querySelector("span").textContent = cantidad;
      const nombre = destino(sitio) + ": " + cantidad + " " + etiqueta(tipo)
        + (cantidad > sitio.capacidad ? ", desbordado" : "");
      boton.setAttribute("aria-label", nombre);
      boton.title = nombre;
    }
    if (abierto?.tipo === tipo && abierto.sitio.id === sitio.id) {
      $("juego-saldo").textContent = cantidad + " " + etiqueta(tipo) + " sin recolectar"
        + (cantidad > sitio.capacidad ? " · Desbordado" : "");
    }
  }

  function posicionar() {
    const v = vista.camera();
    if (!v) return;
    ids.forEach(boton => {
      const { x, y } = boton.sitio;
      const px = x * v.sx + v.x, py = y * v.sy + v.y;
      boton.style.left = px + "px";
      boton.style.top = py + "px";
      boton.hidden = px < 0 || py < 0 || px > v.width || py > v.height;
    });
  }

  function cerrar() {
    abierto = null;
    if (panel.open) panel.close();
    iframe.removeAttribute("src");
    if (devolverFoco?.isConnected && !devolverFoco.hidden) devolverFoco.focus({ preventScroll: true });
    else if (devolverFoco) $("map").focus({ preventScroll: true });
    devolverFoco = null;
  }

  function abrir(tipo, sitio, activador) {
    if (abierto?.tipo === tipo && abierto.sitio.id === sitio.id) {
      selector.focus();
      return;
    }
    abierto = { tipo, sitio, listo: false };
    ultimoMinuto = -1;
    devolverFoco = activador;
    const juego = tipo === "pet" ? "PET" : "Composta";
    $("juego-titulo").textContent = juego + " · " + destino(sitio);
    iframe.title = "Minijuego de " + juego + " en " + sitio.id;
    iframe.src = "juegos/" + tipo + ".html?" + new URLSearchParams({
      embebido: "1", contenedor: sitio.id, nombre: sitio.nombre
    });
    mostrarSaldo(tipo, sitio);
    if (typeof panel.show === "function" && !panel.open) panel.show();
    selector.focus({ preventScroll: true });
  }

  function agregarBoton(tipo, sitio, lista) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "campus-residuo";
    boton.dataset.contenedor = sitio.id;
    boton.dataset.flujo = tipo;
    boton.sitio = sitio;
    const texto = document.createElement("b");
    texto.textContent = sitio.id;
    boton.append(texto, document.createElement("span"));
    boton.onclick = () => abrir(tipo, sitio, boton);
    ids.set(clave(tipo, sitio.id), boton);
    markers.append(boton);

    const item = document.createElement("li");
    const abrirDesdeLista = document.createElement("button");
    abrirDesdeLista.type = "button";
    abrirDesdeLista.textContent = "Jugar en " + destino(sitio);
    abrirDesdeLista.onclick = () => abrir(tipo, sitio, abrirDesdeLista);
    item.append(abrirDesdeLista);
    lista.append(item);
    mostrarSaldo(tipo, sitio);
  }

  function actualizarSitios() {
    const layer = vista.layer();
    flujo = layer === "basura" ? "pet" : layer === "organicos" ? "composta" : null;
    sim.organicos(flujo === "composta");
    const sitios = flujo ? sim.sites(flujo) : [];
    if (abierto && (abierto.tipo !== flujo || !sitios.some(sitio => sitio.id === abierto.sitio.id))) cerrar();
    markers.replaceChildren();
    const lista = $("juego-lista");
    lista.replaceChildren();
    $("juego-directorio").hidden = !sitios.length;
    ids.clear();
    for (const sitio of sitios) agregarBoton(flujo, sitio, lista);
    posicionar();
  }

  function sincronizar() {
    if (!abierto?.listo) return;
    const { tipo, sitio } = abierto;
    ultimoMinuto = sim.minuto();
    enviar({ tipo: "sincronizar", cantidad: sim.saldo(tipo, sitio.id), minuto: ultimoMinuto });
  }

  function llegada(tipo, { contenedor, minuto, cantidad = 1 }) {
    const sitio = ids.get(clave(tipo, contenedor))?.sitio;
    if (sitio) mostrarSaldo(tipo, sitio);
    if (abierto?.tipo !== tipo || abierto.sitio.id !== contenedor) return;
    enviar({ tipo: "generar", cantidad });
    if (minuto !== ultimoMinuto) {
      ultimoMinuto = minuto;
      enviar({ tipo: "hora", minuto });
    }
  }

  selector.onclick = cerrar;
  panel.addEventListener("cancel", event => { event.preventDefault(); cerrar(); });
  panel.addEventListener("keydown", event => { if (event.key === "Escape") cerrar(); });
  document.addEventListener("c3:camara", posicionar);
  document.addEventListener("c3:capa", actualizarSitios);
  document.addEventListener("c3:sitios", actualizarSitios);
  document.addEventListener("c3:reinicio", () => {
    ids.forEach(boton => mostrarSaldo(boton.dataset.flujo, boton.sitio));
    sincronizar();
  });
  document.addEventListener("c3:botella", e => llegada("pet", e.detail));
  document.addEventListener("c3:organico", e => llegada("composta", e.detail));
  document.addEventListener("c3:recoleccion", ({ detail: { tipo, contenedor } }) => {
    const sitio = ids.get(clave(tipo, contenedor))?.sitio;
    if (sitio) mostrarSaldo(tipo, sitio);
  });

  window.addEventListener("message", event => {
    if (!abierto || event.origin !== location.origin || event.source !== iframe.contentWindow) return;
    const { tipo, contenedor, cantidad } = event.data ?? {};
    if (contenedor !== abierto.sitio.id) return;
    if (tipo === "listo") {
      abierto.listo = true;
      sincronizar();
    } else if (tipo === "recolectadas" && abierto.listo && Number.isSafeInteger(cantidad) && cantidad > 0) {
      const retiradas = sim.recolectar(abierto.tipo, contenedor, cantidad);
      if (retiradas !== cantidad) sincronizar();
    }
  });

  // Actualiza el reloj aunque el contenedor seleccionado no reciba material.
  setInterval(() => {
    if (!abierto?.listo) return;
    const minuto = sim.minuto();
    if (minuto === ultimoMinuto) return;
    ultimoMinuto = minuto;
    enviar({ tipo: "hora", minuto });
  }, 150);
  actualizarSitios();
})();
