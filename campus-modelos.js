// Parámetros y cálculos de referencia de los cuadernos, sin estado de la animación.
(() => {
  "use strict";

  const REFERENCIA = {
    asistencia: .72,
    turnos: { matutino: .5, vespertino: .5 },
    modos: { directo: .62, peaton: .27, auto: .11 },
    fes: [{ rho: 1.2, A: 2.8, T: 8 }, { rho: 1.8, A: 4.2, T: 10 }, { rho: .9, A: 2, T: 15 }],
    estacionamiento: { a: 2.5, b: 5, p: 6, r: 3 },
    pet: { k: 3, pesos: Array(12).fill(1), manual: null },
    agua: { h: .03 }
  };
  const VENTANAS = ["13–14 h", "18–19 h", "21–22 h"];
  const LARGOS_PASILLOS = [32.1, 31.8, 31.6];
  const COPIA = valor => JSON.parse(JSON.stringify(valor));
  const esObjeto = valor => valor !== null && typeof valor === "object" && !Array.isArray(valor);
  const exactas = (objeto, claves) => esObjeto(objeto) && Object.keys(objeto).length === claves.length
    && claves.every(clave => Object.hasOwn(objeto, clave));
  let referencia = COPIA(REFERENCIA);
  let actual = COPIA(REFERENCIA);
  let datosPoblacion = null;

  function numero(valor, min, max, etiqueta) {
    if (!Number.isFinite(valor) || valor < min || valor > max) {
      throw new RangeError(etiqueta + " fuera del intervalo permitido (" + min + " a " + max + ").");
    }
  }

  function fracciones(valor, claves, etiqueta) {
    if (!exactas(valor, claves)) throw new TypeError("Completa las proporciones de " + etiqueta + ".");
    for (const clave of claves) numero(valor[clave], 0, 1, etiqueta + ": " + clave);
    if (Math.abs(claves.reduce((n, clave) => n + valor[clave], 0) - 1) > 1e-8) {
      throw new RangeError("Las proporciones de " + etiqueta + " deben sumar 100 %.");
    }
  }

  function validar(valor) {
    numero(valor.asistencia, 0, 1, "Asistencia");
    fracciones(valor.turnos, ["matutino", "vespertino"], "turnos");
    fracciones(valor.modos, ["directo", "peaton", "auto"], "modos");
    if (!Array.isArray(valor.fes) || valor.fes.length !== VENTANAS.length) {
      throw new TypeError("FES Directo requiere las tres franjas horarias.");
    }
    for (const fila of valor.fes) {
      if (!exactas(fila, ["rho", "A", "T"])) throw new TypeError("Falta un parámetro de FES Directo.");
      numero(fila.rho, 0, 1000, "Densidad base");
      numero(fila.A, 0, 1000, "Amplitud");
      numero(fila.T, 1, 60, "Intervalo entre micros");
    }
    const { a, b, p, r } = valor.estacionamiento;
    numero(a, .1, 100, "Ancho del cajón");
    numero(b, .1, 100, "Fondo del cajón");
    numero(p, .1, 100, "Ancho del pasillo");
    numero(r, 0, 100, "Margen por extremo");
    const { k, pesos, manual } = valor.pet;
    numero(k, 1, 6, "Cantidad de contenedores");
    if (!Number.isInteger(k)) throw new RangeError("La cantidad de contenedores debe ser entera.");
    if (!Array.isArray(pesos) || pesos.length !== REFERENCIA.pet.pesos.length) {
      throw new TypeError("Se necesita un peso para cada cafetería.");
    }
    for (const peso of pesos) numero(peso, 0, 1000000, "Peso de cafetería");
    if (!pesos.some(peso => peso > 0)) throw new RangeError("Al menos una cafetería debe tener peso positivo.");
    if (manual !== null) {
      if (!Array.isArray(manual) || manual.length !== k) throw new TypeError("Completa las posiciones de los contenedores.");
      for (const par of manual) {
        if (!Array.isArray(par) || par.length !== 2) throw new TypeError("La posición requiere dos coordenadas.");
        numero(par[0], 0, 1448, "Coordenada x");
        numero(par[1], 0, 1086, "Coordenada y");
      }
    }
    numero(valor.agua.h, 0, .036, "Nivel del agua");
  }

  function fusionar(base, parche) {
    if (!esObjeto(parche)) throw new TypeError("Se esperaban parámetros agrupados.");
    const copia = COPIA(base);
    for (const clave of Object.keys(parche)) {
      if (!Object.hasOwn(base, clave)) throw new TypeError("Parámetro desconocido: " + clave);
      const parte = parche[clave];
      if (esObjeto(base[clave])) copia[clave] = fusionar(base[clave], parte);
      else if (Array.isArray(base[clave]) || clave === "manual") {
        if (!Array.isArray(parte) && !(clave === "manual" && parte === null)) {
          throw new TypeError("Formato de lista no válido: " + clave);
        }
        if (clave === "fes") {
          // Reordenar campos sin aceptar cambios de esquema ni reemplazos parciales de filas.
          for (const fila of parte) {
            if (!exactas(fila, ["rho", "A", "T"])) throw new TypeError("Falta un parámetro de FES Directo.");
          }
          copia[clave] = parte.map(({ rho, A, T }) => ({ rho, A, T }));
        } else copia[clave] = COPIA(parte);
      } else copia[clave] = parte;
    }
    return copia;
  }

  function estado() { return COPIA(actual); }

  function esReferencia() { return JSON.stringify(actual) === JSON.stringify(referencia); }

  function aplicar(siguiente) {
    validar(siguiente);
    if (JSON.stringify(siguiente) !== JSON.stringify(actual)) {
      const anterior = estado();
      actual = siguiente;
      document.dispatchEvent(new CustomEvent("c3:parametros", { detail: { anterior, actual: estado() } }));
    }
    return estado();
  }

  function iniciar(datos) {
    if (datosPoblacion || !esObjeto(datos)) return estado();
    const nuevo = COPIA(REFERENCIA);
    for (const clave of ["asistencia", "turnos", "modos"]) {
      if (datos[clave]?.valor !== undefined) nuevo[clave] = COPIA(datos[clave].valor);
    }
    validar(nuevo);
    const estabaEnReferencia = esReferencia();
    datosPoblacion = COPIA(datos);
    // Conserva un orden canónico para comparar con los valores de referencia.
    referencia = fusionar(REFERENCIA, nuevo);
    return estabaEnReferencia ? aplicar(COPIA(referencia)) : estado();
  }

  function cambiar(parche) { return aplicar(fusionar(actual, parche)); }
  function reset() { return aplicar(COPIA(referencia)); }
  function poblacion() { return datosPoblacion ? COPIA(datosPoblacion) : null; }

  function areaParada() { return 80 + 80 / Math.PI; }

  // Por linealidad, la cuadratura de la densidad usa dos integrales base:
  // Q = rho*∬_D 1 + A*∬_D exp(...). Se reconstruyen sus coeficientes
  // efectivos con los resultados redondeados del cuaderno abreviado:
  // 1.2*x + 2.8*y = 230.78 y .9*x + 2*y = 169.37.
  // Es una aproximación calibrada al cuaderno, no el área geométrica exacta.
  const BASE_FES = 105 + 19 / 30;
  const GAUSSIANA_FES = 37.15;

  function fes() {
    return actual.fes.map(({ rho, A, T }, i) => {
      const Q = Math.round((rho * BASE_FES + A * GAUSSIANA_FES) * 100) / 100;
      const micros = Math.floor(60 / T), C = 35 * micros;
      const saturacion = Q / C;
      const estado = saturacion > 1 ? "SATURADO" : saturacion >= .85 ? "AL LÍMITE" : "FLUIDO";
      return {
        horario: VENTANAS[i], rho, A, T, Q, C, micros, saturacion,
        fila: Math.max(0, Math.round((Q - C) * 100) / 100),
        estado, microsNecesarios: Math.ceil(Q / 35)
      };
    });
  }

  function parking(demanda) {
    numero(demanda, 0, Number.MAX_SAFE_INTEGER - 1, "Demanda");
    const D = Math.ceil(demanda), reserva = 1;
    const { a, b, p, r } = actual.estacionamiento;
    const parejas = LARGOS_PASILLOS.map(L => Math.max(0, Math.floor((L - 2 * r) / a)));
    const capacidad = 2 * parejas.reduce((total, n) => total + n, 0);
    const modulos = Math.ceil((D + reserva) / 2);
    return {
      D, reserva, capacidad, parejas, modulos, area: modulos * a * (2 * b + p),
      libres: Math.max(0, capacidad - D), sinLugar: Math.max(0, D - capacidad),
      deficit: Math.max(0, D + reserva - capacidad)
    };
  }

  function aguaCap(h = actual.agua.h) {
    numero(h, 0, 1, "Nivel del agua");
    // Coordenadas u=(x−3)/3, v=y−1: suelo .036(u²+v²) en [-1,1]².
    const q = .036;
    if (h <= q) return 3 * Math.PI * h * h / (2 * q);
    if (h >= 2 * q) return 12 * (h - 2 * q / 3);
    // La elipse supera los lados pero no las esquinas. La primera franja
    // tiene ancho de agua completo; integramos la franja restante por Simpson.
    const borde = Math.sqrt(h / q - 1);
    let integral = (h - q / 3) * borde - q * borde ** 3 / 3;
    const n = 128, paso = (1 - borde) / n;
    let suma = 0;
    for (let i = 0; i <= n; i++) {
      const u = borde + i * paso, v = Math.sqrt(h / q - u * u);
      const altura = (h - q * u * u) * v - q * v ** 3 / 3;
      suma += altura * (i === 0 || i === n ? 1 : i % 2 ? 4 : 2);
    }
    integral += suma * paso / 3;
    return 12 * integral;
  }

  window.CampusModelos = Object.freeze({
    iniciar, estado, cambiar, reset, esReferencia, poblacion, fes, areaParada, parking, aguaCap
  });
})();
