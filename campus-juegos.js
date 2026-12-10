"use strict";

(() => {
  const $ = id => document.getElementById(id);
  const vista = window.CampusVista, sim = window.CampusSimulacion;
  const panel = $("juego-panel"), iframe = $("juego-iframe"), markers = $("residuo-markers");
  const selector = $("juego-cerrar"), map = $("map"), lista = $("juego-lista");
  if (!vista || typeof sim?.sites !== "function") return;
  const ids = new Map();
  let abierto = null, ultimoMinuto = -1, devolverFoco = null, flujo = null, arrastre = null;

  const modo = () => document.documentElement.dataset.modo || "cine";
  const puedeAbrir = () => modo() === "juego" || modo() === "laboratorio";
  const puedeMover = boton => modo() === "juego" && boton.dataset.flujo === "pet"
    && /^P-\d+$/.test(boton.sitio.id) && typeof sim.posicionPet === "function";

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
        + (cantidad > sitio.capacidad ? ", desbordado" : "")
        + (puedeMover(boton) ? ". Arrastra o usa las flechas para mover" : "")
        + (!puedeAbrir() ? ". Solo consulta" : "");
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
      const { x, y } = arrastre?.boton === boton && arrastre.posicion ? arrastre.posicion : boton.sitio;
      const px = x * v.sx + v.x, py = y * v.sy + v.y;
      boton.style.left = px + "px";
      boton.style.top = py + "px";
      boton.hidden = arrastre?.boton !== boton && (px < 0 || py < 0 || px > v.width || py > v.height);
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
    if (!puedeAbrir()) return;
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

  function coordenadas(event) {
    const v = vista.camera();
    if (!v?.sx || !v.sy) return null;
    const rect = map.getBoundingClientRect();
    return { x: (event.clientX - rect.left - v.x) / v.sx, y: (event.clientY - rect.top - v.y) / v.sy };
  }

  function moverArrastre(event) {
    if (arrastre?.puntero !== event.pointerId) return;
    const { boton, inicioX, inicioY, offsetX, offsetY } = arrastre;
    if (!arrastre.posicion && Math.hypot(event.clientX - inicioX, event.clientY - inicioY) < 5) return;
    const p = coordenadas(event);
    if (!p) return;
    arrastre.posicion = {
      x: Math.max(0, Math.min(1448, p.x + offsetX)),
      y: Math.max(0, Math.min(1086, p.y + offsetY))
    };
    boton.classList.add("arrastrando");
    posicionar();
  }

  function terminarArrastre(aplicar) {
    if (!arrastre) return;
    const { boton, puntero, posicion } = arrastre;
    arrastre = null;
    boton.classList.remove("arrastrando");
    if (boton.hasPointerCapture(puntero)) boton.releasePointerCapture(puntero);
    if (posicion) {
      boton.omitirClic = true;
      if (aplicar && puedeMover(boton)) sim.posicionPet(boton.sitio.id, posicion.x, posicion.y);
    }
    posicionar();
  }

  function agregarBoton(tipo, sitio) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "campus-residuo";
    boton.dataset.contenedor = sitio.id;
    boton.dataset.flujo = tipo;
    boton.sitio = sitio;
    const texto = document.createElement("b");
    texto.textContent = sitio.id;
    boton.append(texto, document.createElement("span"));
    boton.addEventListener("click", event => {
      if (boton.omitirClic && event.detail > 0) { boton.omitirClic = false; return; }
      abrir(tipo, boton.sitio, boton);
    });
    boton.addEventListener("pointerdown", event => {
      boton.omitirClic = false;
      if (arrastre || !puedeMover(boton) || event.button !== 0 || !event.isPrimary) return;
      const p = coordenadas(event);
      if (!p) return;
      arrastre = { boton, puntero: event.pointerId, inicioX: event.clientX, inicioY: event.clientY,
        offsetX: boton.sitio.x - p.x, offsetY: boton.sitio.y - p.y, posicion: null };
      boton.setPointerCapture(event.pointerId);
    });
    boton.addEventListener("pointermove", moverArrastre);
    boton.addEventListener("pointerup", event => {
      if (arrastre?.puntero === event.pointerId) {
        moverArrastre(event);
        terminarArrastre(true);
      }
    });
    for (const nombre of ["pointercancel", "lostpointercapture"]) {
      boton.addEventListener(nombre, event => {
        if (arrastre?.puntero === event.pointerId) terminarArrastre(false);
      });
    }
    boton.addEventListener("keydown", event => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
      if (!d || !puedeMover(boton) || event.ctrlKey || event.altKey || event.metaKey) return;
      event.preventDefault();
      const paso = event.shiftKey ? 20 : 4;
      const { id, x, y } = boton.sitio;
      sim.posicionPet(id, x + d[0] * paso, y + d[1] * paso);
    });
    ids.set(clave(tipo, sitio.id), boton);
    markers.append(boton);

    const item = document.createElement("li");
    const abrirDesdeLista = document.createElement("button");
    abrirDesdeLista.type = "button";
    abrirDesdeLista.onclick = () => abrir(tipo, boton.sitio, abrirDesdeLista);
    item.append(abrirDesdeLista);
    lista.append(item);
    boton.entrada = abrirDesdeLista;
    return boton;
  }

  function actualizarSitios() {
    const layer = vista.layer();
    flujo = layer === "basura" ? "pet" : layer === "organicos" ? "composta" : null;
    sim.organicos(flujo === "composta");
    const sitios = flujo ? sim.sites(flujo) : [];
    const juegoActivo = puedeAbrir();
    const foco = document.activeElement;
    let restaurarMapa = false;
    if (abierto && (!juegoActivo || abierto.tipo !== flujo || !sitios.some(sitio => sitio.id === abierto.sitio.id))) cerrar();
    const actuales = new Set(sitios.map(sitio => clave(flujo, sitio.id)));
    // Conservar el nodo al actualizar coordenadas: sigue enfocado y retiene el puntero.
    for (const [key, boton] of ids) {
      if (actuales.has(key)) continue;
      if (arrastre?.boton === boton) terminarArrastre(false);
      restaurarMapa ||= foco === boton || foco === boton.entrada || document.activeElement === boton || document.activeElement === boton.entrada;
      boton.remove();
      boton.entrada.parentElement.remove();
      ids.delete(key);
    }
    $("juego-directorio").hidden = !juegoActivo || !sitios.length;
    for (const sitio of sitios) {
      const boton = ids.get(clave(flujo, sitio.id)) || agregarBoton(flujo, sitio);
      boton.sitio = sitio;
      const movible = puedeMover(boton);
      if (arrastre?.boton === boton && !movible) terminarArrastre(false);
      boton.dataset.movible = String(movible);
      if (juegoActivo) boton.removeAttribute("aria-disabled");
      else boton.setAttribute("aria-disabled", "true");
      boton.entrada.textContent = "Jugar en " + destino(sitio);
      if (abierto?.tipo === flujo && abierto.sitio.id === sitio.id) abierto.sitio = sitio;
      mostrarSaldo(flujo, sitio);
    }
    posicionar();
    if (restaurarMapa || (!juegoActivo && lista.contains(foco))) map.focus({ preventScroll: true });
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
  document.addEventListener("c3:modo", actualizarSitios);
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
    const { tipo, contenedor, cantidad, gramos } = event.data ?? {};
    if (contenedor !== abierto.sitio.id) return;
    if (tipo === "listo") {
      abierto.listo = true;
      sincronizar();
    } else if (tipo === "recolectadas" && abierto.listo && Number.isSafeInteger(cantidad) && cantidad > 0) {
      const retiradas = sim.recolectar(abierto.tipo, contenedor, cantidad);
      if (retiradas !== cantidad) sincronizar();
    } else if (tipo === "material-util" && abierto.listo && abierto.tipo === "pet" && Number.isFinite(gramos)) {
      document.dispatchEvent(new CustomEvent("c3:material", { detail: { gramos } }));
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
