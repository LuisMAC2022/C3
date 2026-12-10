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

// Geometría y rasterización compartidas por la simulación y el generador.
window.CampusRejilla = (() => {
  const CAMPUS = [[0,385],[232,330],[520,130],[765,30],[1447,545],[1447,605],[700,1008],[470,830],[0,525]];
  const W = 1448, H = 1086, CS = 4, GW = Math.ceil(W / CS), GH = Math.ceil(H / CS);
  function inside(x, y, poly) { let a = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) a = !a; } return a; }
  function construir(img) {
    const c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, W, H);
    const d = x.getImageData(0, 0, W, H).data;
    const cls = (px, py) => { const i = (py * W + px) * 4, r = d[i], g = d[i + 1], b = d[i + 2];
      if (r >= 244 && g >= 244 && b >= 244) return 1;
      if (b >= 235 && r < 205 && g > 195) return 3;
      return 0; };
    const cost = new Uint8Array(GW * GH);
    for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
      const cx = gx * CS + 2, cy = gy * CS + 2;
      if (cx >= W || cy >= H || !inside(cx, cy, CAMPUS)) continue;
      const s = [cls(gx * CS + 1, gy * CS + 1), cls(Math.min(W - 1, gx * CS + 3), gy * CS + 1), cls(gx * CS + 1, Math.min(H - 1, gy * CS + 3)), cls(Math.min(W - 1, gx * CS + 3), Math.min(H - 1, gy * CS + 3))];
      const blocked = s.filter(v => !v).length;
      cost[gy * GW + gx] = blocked >= 2 ? 0 : s.every(v => v === 1) ? 1 : 3;
    }
    return cost;
  }

  function guardar(cost) {
    const rle = [];
    for (let i = 0; i < cost.length;) {
      const valor = cost[i], inicio = i++;
      while (i < cost.length && cost[i] === valor) i++;
      rle.push(valor, i - inicio);
    }
    return { ancho: W, alto: H, cs: CS, gw: GW, gh: GH, codificacion: "rle", costo: rle };
  }

  function leer(data) {
    if (data?.ancho !== W || data.alto !== H || data.cs !== CS || data.gw !== GW || data.gh !== GH ||
        data.codificacion !== "rle" || !Array.isArray(data.costo) || data.costo.length % 2 ||
        data.costo.length > 2 * GW * GH) return null;
    const cost = new Uint8Array(GW * GH);
    let fin = 0;
    for (let i = 0; i < data.costo.length; i += 2) {
      const valor = data.costo[i], cantidad = data.costo[i + 1];
      if (![0, 1, 3].includes(valor) || !Number.isInteger(cantidad) ||
          cantidad <= 0 || fin + cantidad > cost.length) return null;
      cost.fill(valor, fin, fin + cantidad);
      fin += cantidad;
    }
    return fin === cost.length && cost.includes(1) ? cost : null;
  }

  return { ancho: W, alto: H, cs: CS, gw: GW, gh: GH, construir, guardar, leer };
})();
