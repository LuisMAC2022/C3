const id = new URLSearchParams(location.search).get("id");
const report = document.querySelector("#report");
const pending = "Aquí irán los resultados y el enlace a Colab.";
const labels = { agua: "Agua estancada", basura: "Contenedores de PET", estacionamiento: "Estacionamiento", fes_directo: "Parada FES Directo" };

function node(tag, value) {
  const el = document.createElement(tag);
  if (value != null) el.textContent = value;
  return el;
}

function list(value) {
  return Array.isArray(value) ? value.filter(v => v && typeof v === "object") : [];
}

function records(value) {
  return value && typeof value === "object" && !Array.isArray(value)
    ? Object.entries(value).filter(([, v]) => v && typeof v === "object") : [];
}

function section(title, ...children) {
  const el = node("section");
  el.append(node("h3", title));
  if (children.length) el.append(...children);
  else el.append(node("p", "Pendiente de entrega en esta sección."));
  report.append(el);
}

// Separa primero las fórmulas para conservar sus saltos de línea y asteriscos.
function markdown(source) {
  const div = node("div");
  const math = [];
  const protectedText = source.replace(/\$\$[\s\S]*?\$\$|\$[^$\n]+?\$/g, formula => {
    math.push(formula);
    return (formula.startsWith("$$") ? "\n\n" : "") + "\u0000" + (math.length - 1) + "\u0000" + (formula.startsWith("$$") ? "\n\n" : "");
  });
  function inline(parent, text) {
    function restore(value) { return value.replace(/\u0000(\d+)\u0000/g, (_, n) => math[n] ?? ""); }
    for (const part of text.split(/(\*\*.+?\*\*)/g)) {
      parent.append(part.startsWith("**") && part.endsWith("**")
        ? node("strong", restore(part.slice(2, -2))) : restore(part));
    }
  }
  let block = null;
  for (const line of protectedText.split(/\r?\n/)) {
    if (!line.trim()) { block = null; continue; }
    const bullet = line.startsWith("- ");
    const tag = bullet ? "ul" : "p";
    if (block?.localName !== tag) { block = node(tag); div.append(block); }
    if (bullet) {
      const li = node("li"); inline(li, line.slice(2)); block.append(li);
    } else {
      if (block.hasChildNodes()) block.append(" ");
      inline(block, line.trim());
    }
  }
  return div;
}

function resultsCards(values) {
  const cards = node("div");
  cards.className = "cards";
  for (const item of values) {
    const card = node("article");
    const valor = node("p");
    valor.className = "valor";
    const numero = node("span", item.valor ?? "Valor pendiente");
    numero.className = "num";
    const unidad = node("span", item.unidad);
    unidad.className = "unidad";
    valor.append(numero, " ", unidad);
    card.append(node("h4", item.nombre || "Nombre pendiente"), valor, node("p", item.descripcion));
    cards.append(card);
  }
  return cards;
}

function figures(entries) {
  return entries.map(([, value]) => {
    const fig = node("figure");
    const path = typeof value.archivo === "string" ? value.archivo.split("/") : [];
    if (path.length && path.every(part => part && part !== "." && part !== "..")) {
      const img = node("img");
      img.alt = value.pie || "Figura de la entrega";
      img.onerror = () => img.replaceWith(node("p", "Archivo de figura pendiente."));
      img.src = "data/" + id + "/" + path.map(encodeURIComponent).join("/");
      fig.append(img);
    } else fig.append(node("p", "Archivo de figura pendiente."));
    fig.append(node("figcaption", value.pie || "Pie de figura pendiente."));
    return fig;
  });
}

function dataTable(rows, references) {
  const wrap = node("div");
  wrap.className = "scroll";
  const table = node("table");
  const columnas = [["nombre", "Nombre"], ["valor", "Valor"], ["unidad", "Unidad"], ["fuente", "Fuente"], ["nota", "Nota"]];
  // Los roles conservan la tabla accesible cuando se cambia su presentación en móvil.
  table.setAttribute("role", "table");
  const thead = table.createTHead();
  thead.setAttribute("role", "rowgroup");
  const head = thead.insertRow();
  head.setAttribute("role", "row");
  for (const [, title] of columnas) {
    const th = node("th", title);
    th.scope = "col";
    th.setAttribute("role", "columnheader");
    head.append(th);
  }
  const body = table.createTBody();
  body.setAttribute("role", "rowgroup");
  for (const item of rows) {
    const row = body.insertRow();
    row.setAttribute("role", "row");
    for (const [key, title] of columnas) {
      const cell = row.insertCell();
      cell.setAttribute("role", "cell");
      cell.dataset.label = title;
      const value = item[key] ?? "Pendiente";
      if (key === "fuente" && references.has(item.fuente)) {
        const link = node("a", item.fuente);
        link.href = "#ref-" + encodeURIComponent(item.fuente);
        cell.append(link);
      } else if (key === "fuente" && typeof value === "string" &&
                 /^(?:[\p{L}\p{N}_.-]+\/)+[\p{L}\p{N}_.-]+$/u.test(value)) {
        const ruta = node("span");
        ruta.className = "ruta";
        const partes = value.split("/");
        partes.forEach((parte, i) => {
          const sigue = i < partes.length - 1;
          ruta.append(node("span", parte + (sigue ? "/" : "")));
          if (sigue) ruta.append(node("wbr"));
        });
        cell.append(ruta);
      } else {
        const contenido = node("span", value);
        // Un valor indivisible puede ocupar la fila completa en un teléfono.
        if (key === "valor" && String(value).length > 28) contenido.className = "valor-extenso";
        cell.append(contenido);
      }
    }
  }
  wrap.append(table);
  return wrap;
}

function reference([key, value]) {
  const p = node("p", value.apa || "Referencia APA pendiente.");
  p.id = "ref-" + key;
  if (typeof value.enlace === "string" && /^https?:\/\//i.test(value.enlace)) {
    const link = node("a", "Consultar fuente"); link.href = value.enlace; p.append(" ", link);
  }
  if (value.verificada !== true) {
    const nota = node("span", "· Verificación pendiente");
    nota.className = "nota";
    p.append(" ", nota);
  }
  return p;
}

function ai(item) {
  const articulo = node("article");
  articulo.className = "ia";
  const record = node("dl");
  for (const [key, label] of Object.entries({ paso: "Paso", prompt: "Instrucción", verificacion: "Verificación" })) {
    record.append(node("dt", label), node("dd", item[key] || "Pendiente"));
  }
  articulo.append(node("h4", item.herramienta || "Pendiente"), record);
  return articulo;
}

function renderMath() {
  if (typeof renderMathInElement !== "function") return;
  try {
    renderMathInElement(report, { delimiters: [
      { left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }
    ], throwOnError: false });
  } catch {
    // La notación de las fórmulas sigue visible si se daña la biblioteca.
  }
}

function colabParagraph(url) {
  if (typeof url !== "string" || !/^https:\/\/colab\.research\.google\.com\//.test(url)) return null;
  const link = node("a", "Abrir cuaderno en Google Colab");
  link.href = url;
  const paragraph = node("p");
  paragraph.append(link);
  return paragraph;
}

function showBridge(value) {
  const fields = [
    ["planeado", "Qué se planeó"],
    ["entregado", "Qué se entregó"],
    ["por_que", "Por qué cambió"],
    ["conexion", "Conexión con la simulación del campus"]
  ];
  const parts = fields.map(([key, title]) => {
    const part = node("div");
    const text = value?.[key];
    part.append(node("h4", title),
      typeof text === "string" && text.trim() ? markdown(text) : node("p", "Pendiente."));
    return part;
  });
  section("Del plan a la entrega", ...parts);
}

function showPlan(problem, data) {
  section("Pregunta del problema", node("p", problem.pregunta));
  section("Modelo de Cálculo III", markdown(data.modelo));
  section("Alcance y límites", node("p", data.plan.alcance));
  section("Entrega prevista", node("p", data.plan.entrega));
  section("Resultados y Colab", colabParagraph(data.colab) || node("p", pending));
  renderMath();
}

function enlaceRespaldo() {
  return Object.hasOwn(labels, id) ? `resultados.html#${id}` : "resultados.html";
}

function mostrarRespaldo(mensaje) {
  const link = node("a", "Abrir resultados sin simulación");
  link.href = enlaceRespaldo();
  const p = node("p", mensaje + " ");
  p.append(link);
  report.replaceChildren(p);
}

async function leerFicha() {
  if (typeof loadDeliveries === "function") {
    try {
      const [[, ficha]] = await loadDeliveries([id]);
      return ficha;
    } catch {
      // La ficha no necesita que entregas.js exista o sea ejecutable.
    }
  }
  const respuesta = await fetch(`data/${id}/resultados.json`, { cache: "no-cache" });
  return respuesta.ok ? respuesta.json() : null;
}

async function show() {
  if (!Object.hasOwn(labels, id)) { mostrarRespaldo("Elige uno de los cuatro problemas."); return; }
  document.querySelector("#respaldo-ficha").href = enlaceRespaldo();
  const title = document.querySelector("#title");
  document.querySelector("#volver").href = `cinematografico.html?problema=${id}#contenido`;
  title.textContent = labels[id];
  if (id === "basura") {
    document.title = labels[id] + " | Cálculo 3";
    const mapLink = node("a", "Ver mapa de cafeterías y contenedores");
    mapLink.href = "cinematografico.html?problema=basura#contenido";
    const mapNav = node("p");
    mapNav.append(mapLink);
    title.parentElement.after(mapNav);
  }
  const data = await leerFicha();
  if (data?.problema?.id !== id || typeof data.modelo !== "string" ||
      (!data.plan && (!Array.isArray(data.resultados) || !data.resultados.length))) {
    mostrarRespaldo("La entrega interactiva no está disponible.");
    return;
  }
  report.replaceChildren();
  const problem = data.problema || {};
  title.textContent = problem.titulo || labels[id];
  if (data.plan && typeof data.modelo === "string") { showPlan(problem, data); return; }
  const colab = colabParagraph(data.colab);
  section("Pregunta y autores", node("p", problem.pregunta || "Pregunta pendiente."),
    node("p", Array.isArray(problem.autores) && problem.autores.length
      ? "Autoría · " + problem.autores.join(", ") : "Autoría pendiente."),
    ...(colab ? [colab] : []));
  section("Modelo", ...(typeof data.modelo === "string" && data.modelo.trim() ? [markdown(data.modelo)] : []));
  showBridge(data.puente);
  const results = list(data.resultados);
  section("Resultados", ...(results.length ? [resultsCards(results)] : []));
  section("Figuras", ...figures(records(data.figuras)));
  const refs = new Map(records(data.referencias));
  const rows = list(data.datos);
  section("Datos", ...(rows.length ? [dataTable(rows, refs)] : []));
  section("Conclusión", ...(data.conclusion ? [node("p", data.conclusion)] : []));
  section("Referencias en APA", ...[...refs].map(reference));
  const ia = list(data.uso_ia);
  section("Uso de IA", ...(ia.length ? ia.map(ai) : [node("p", "No declarada por el equipo.")]));
  renderMath();
}
if (report) show().catch(() => mostrarRespaldo("La entrega interactiva no está disponible."));
