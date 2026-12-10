// El memo dura una página: al recargar se revalidan las entregas recién descomprimidas.
const problemIds = ["agua", "basura", "estacionamiento", "fes_directo"];
const entregasPorId = new Map(), lotesDeEntregas = new Map();

function leerEntrega(id) {
  if (!entregasPorId.has(id)) {
    entregasPorId.set(id, fetch(`data/${id}/resultados.json`, { cache: "no-cache" })
      .then(r => r.ok ? r.json() : null)
      .then(ficha => [id, ficha?.problema?.id === id ? ficha : null])
      .catch(() => [id, null]));
  }
  return entregasPorId.get(id);
}

function loadDeliveries(ids = problemIds) {
  const validos = ids.filter(id => problemIds.includes(id));
  const clave = JSON.stringify(validos);
  if (!lotesDeEntregas.has(clave)) lotesDeEntregas.set(clave, Promise.all(validos.map(leerEntrega)));
  return lotesDeEntregas.get(clave);
}
