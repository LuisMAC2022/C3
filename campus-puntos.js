"use strict";

// Una sola lectura por URL durante la vida de la página.
window.CampusCarga = (() => {
  const solicitudes = new Map();
  function leerJSON(ruta) {
    if (!solicitudes.has(ruta)) {
      solicitudes.set(ruta, fetch(ruta).then(respuesta => {
        if (!respuesta.ok) throw new Error("No se pudo cargar " + ruta);
        return respuesta.json();
      }));
    }
    return solicitudes.get(ruta);
  }
  return { leerJSON };
})();

window.CampusPuntos = (() => {
  const puertas = ["Entrada principal", "Entrada secundaria",
    "Entrada estacionamiento 1", "Entrada estacionamiento 2"];
  const esPunto = p => p && Number.isFinite(p.x) && p.x >= 0 && p.x <= 1448
    && Number.isFinite(p.y) && p.y >= 0 && p.y <= 1086;
  let cargaEntradas, cargaCafeterias;

  async function leer(ruta) {
    const datos = await window.CampusCarga.leerJSON(ruta);
    if (datos.mapa?.ancho !== 1448 || datos.mapa?.alto !== 1086 ||
        datos.mapa?.origen !== "superior-izquierdo" || !Array.isArray(datos.puntos)) {
      throw new Error("Coordenadas incompatibles: " + ruta);
    }
    return datos.puntos.filter(esPunto);
  }

  function entradas() {
    return cargaEntradas ??= leer("data/simulacion/entradas.json").then(puntos => {
      const solicitados = puertas.map(nombre => puntos.find(p => p.nombre === nombre));
      if (solicitados.some(p => !p)) throw new Error("Faltan entradas de la simulación.");
      return { peatonales: solicitados.slice(0, 2), vehiculares: solicitados.slice(2) };
    });
  }

  function cafeterias() {
    return cargaCafeterias ??= leer("data/basura/cafeterias.json").then(puntos => {
      if (!puntos.length) throw new Error("No hay cafeterías del problema PET.");
      return puntos;
    });
  }

  return { entradas, cafeterias };
})();
