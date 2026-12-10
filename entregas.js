// Se consulta el JSON original; si falla el Worker, se lee en el hilo principal.
const problemIds = ["agua", "basura", "estacionamiento", "fes_directo"];

async function cargarEntregasDirectas(ids) {
  return Promise.all(ids.map(async id => {
    try {
      const response = await fetch(`data/${id}/resultados.json`, { cache: "no-cache" });
      return [id, response.ok ? await response.json() : null];
    } catch {
      return [id, null];
    }
  }));
}

function cargarEntregasWorker(ids) {
  return new Promise((resolve, reject) => {
    const worker = new Worker("lector.js");
    const timer = setTimeout(() => terminar(false, new Error("El lector no respondió.")), 4000);
    function terminar(ok, valor) {
      clearTimeout(timer);
      worker.terminate();
      if (ok) resolve(valor);
      else reject(valor);
    }
    worker.onmessage = ({ data }) => {
      const filasValidas = Array.isArray(data) && data.length === ids.length &&
        ids.every((id, i) => Array.isArray(data[i]) && data[i][0] === id &&
          (data[i][1] === null || data[i][1]?.problema?.id === id));
      terminar(filasValidas, filasValidas ? data : new Error("Respuesta inválida del lector."));
    };
    worker.onerror = event => {
      event.preventDefault();
      terminar(false, new Error(event.message));
    };
    worker.onmessageerror = () => terminar(false, new Error("No se pudo leer la respuesta del lector."));
    try {
      worker.postMessage(ids);
    } catch (error) {
      terminar(false, error);
    }
  });
}

async function loadDeliveries(ids = problemIds) {
  const validos = ids.filter(id => problemIds.includes(id));
  if (!validos.length) return [];
  try {
    return await cargarEntregasWorker(validos);
  } catch {
    return cargarEntregasDirectas(validos);
  }
}
