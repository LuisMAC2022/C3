"use strict";

window.CampusPet = (() => {
  const distancia2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;

  function masCercano(p, sitios) {
    let indice = 0, menor = distancia2(p, sitios[0]);
    for (let i = 1; i < sitios.length; i++) {
      const d2 = distancia2(p, sitios[i]);
      if (d2 < menor) { indice = i; menor = d2; }
    }
    return indice;
  }

  function refinar(puntos, iniciales) {
    let sitios = iniciales;
    for (let iteracion = 0; iteracion < 100; iteracion++) {
      const sumas = sitios.map(() => ({ x: 0, y: 0, w: 0 }));
      for (const { p, w } of puntos) {
        const grupo = sumas[masCercano(p, sitios)];
        grupo.x += w * p[0];
        grupo.y += w * p[1];
        grupo.w += w;
      }

      const nuevos = sumas.map(({ x, y, w }) => w > 0 ? [x / w, y / w] : null);
      const ocupados = nuevos.filter(Boolean);
      for (let i = 0; i < nuevos.length; i++) {
        if (nuevos[i]) continue;
        // Reubicar cada grupo vacío donde quede mayor costo sin atender.
        let elegido = null, maximo = -1;
        for (const { p, w } of puntos) {
          const d2 = distancia2(p, ocupados[masCercano(p, ocupados)]);
          const costo = w * d2;
          if (d2 > 0 && costo > maximo) { elegido = p; maximo = costo; }
        }
        nuevos[i] = elegido || sitios[i];
        ocupados.push(nuevos[i]);
      }
      if (nuevos.every((p, i) => distancia2(p, sitios[i]) === 0)) return nuevos;
      sitios = nuevos;
    }
    return sitios;
  }

  function optimizar(gen, k = 3) {
    if (!Array.isArray(gen) || gen.some(g => !Array.isArray(g?.p) || g.p.length !== 2
      || !g.p.every(Number.isFinite) || !Number.isFinite(g.w) || g.w < 0)) {
      throw new TypeError("Las cafeterías deben tener coordenadas finitas y pesos no negativos.");
    }
    if (!Number.isInteger(k) || k < 1 || k > 6 || k > gen.length) {
      throw new RangeError("El número de contenedores debe ser de 1 a 6 y no superar el de cafeterías.");
    }
    const puntos = gen.some(g => g.w > 0) ? gen : gen.map(g => ({ p: g.p, w: 1 }));
    let mejor = null;
    const candidatos = [];

    function probar(desde) {
      if (candidatos.length === k) {
        const sitios = refinar(puntos, candidatos.slice());
        let costo = 0, recorrido = 0;
        for (const { p, w } of puntos) {
          const d2 = distancia2(p, sitios[masCercano(p, sitios)]);
          costo += w * d2;
          // El cuaderno compara la suma lineal, no el costo que minimiza.
          recorrido += Math.sqrt(d2);
        }
        if (!mejor || costo < mejor.costo) mejor = { sitios, costo, recorrido };
        return;
      }
      const faltan = k - candidatos.length;
      for (let i = desde; i <= puntos.length - faltan; i++) {
        candidatos.push(puntos[i].p);
        probar(i + 1);
        candidatos.pop();
      }
    }

    probar(0);
    mejor.sitios = mejor.sitios.map(p => p.slice()).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    return mejor;
  }

  return { optimizar };
})();
