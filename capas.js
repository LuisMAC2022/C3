// Capas de cada problema: de la intuición a la demostración.
// Capa 1 se explora sin saber matemáticas; las siguientes bajan en rigor.
// Los números de los juguetes son ilustrativos; los del equipo llegan en resultados.json.
(() => {
  const id = new URLSearchParams(location.search).get("id");
  const host = document.querySelector("#capas");
  const escena = typeof ESCENAS === "object" ? ESCENAS[id] : null;
  if (!host || !escena) return;

  const NS = "http://www.w3.org/2000/svg";
  const fmt = (v, d = 0) => v.toLocaleString("es-MX", { maximumFractionDigits: d, minimumFractionDigits: d });

  const CAPAS = {
    fes_directo: {
      idea: "Imagina que cada minuto cuentas cuántas personas llegan a la parada. Si dibujas esos conteos a lo largo de la mañana, aparece una curva: baja de madrugada, sube antes de la primera clase y vuelve a bajar. El área bajo la curva entre dos horas es exactamente cuánta gente llegó en ese rato.",
      prueba: "Mueve el inicio y el final del intervalo. Luego cambia el número de rectángulos: con pocos, la cuenta es tosca; con muchos, se pega al área verdadera.",
      formula: String.raw`\begin{gathered}
        D=\{(x,y):0\le x\le 20,\ 0\le y\le 4+2\sin(\pi x/20)\},\quad |D|=80+80/\pi\\
        f_h(x,y)=\rho_{\mathrm{base}}+A\exp\left(-\frac{(x-10)^2}{40}-\frac{(y-1)^2}{8}\right),\quad Q_h=\iint_D f_h\,dA\\
        C=35\lfloor 60/T\rfloor,\qquad \text{saturación}=Q_h/C,\qquad \text{fila}=\max(0,Q_h-C)
      \end{gathered}`,
      simbolos: [
        [String.raw`D,\ |D|`, "Región de la parada y su área en metros cuadrados."],
        [String.raw`h,\ f_h`, "Ventana de una hora y densidad de estudiantes que llegan a la parada, por metro cuadrado y por hora."],
        [String.raw`\rho_{\mathrm{base}},\ A`, "Densidad de fondo y amplitud de la concentración cerca del centro de mayor afluencia."],
        [String.raw`Q_h`, "Estudiantes que llegan a la parada durante la hora para salir del campus hacia Cuatro Caminos."],
        [String.raw`T,\ C`, "Intervalo entre micros, en minutos, y capacidad estimada de transporte por hora."]
      ],
      porque: [
        String.raw`Por Fubini, integrar la constante $1$ primero en $y$ da la altura $4+2\sin(\pi x/20)$. La integral en $x$ da el área exacta $80+80/\pi\approx 105.46\ \mathrm{m}^2$; el cuaderno la contrasta con sumas de Riemann y de Darboux.`,
        String.raw`En cada subregión, la densidad por el área aproxima cuántos estudiantes llegan allí por hora. Al sumar sobre toda $D$, la integral doble da $Q_h$. El pico se identifica al comparar las tres ventanas del cuaderno, no derivando una curva en el tiempo.`,
        String.raw`La parte entera de $60/T$ da cuántas salidas completas caben en una hora. Cada micro transporta hasta 35 estudiantes; por eso la demanda que rebasa $C$ queda en fila. Si la saturación es menor del 85 %, el estado es FLUIDO; del 85 % al 100 %, AL LÍMITE; y por encima del 100 %, SATURADO.`,
        "Este es el modelo del equipo; el planteamiento original se explica en «Del plan a la entrega»."
      ],
      supuestos: [
        "Se modelan salidas del campus hacia Cuatro Caminos: son llegadas a la parada para abordar, no llegadas matutinas al campus.",
        "La forma de la parada, las densidades y la frecuencia de micros son supuestos, no mediciones.",
        "Dentro de cada ventana se usan la misma densidad y el mismo intervalo entre micros; su capacidad individual se supone constante.",
        "La matrícula de MAC es un dato; dividirla en dos turnos y usar el turno mayor es un supuesto."
      ],
      juguete: curvaLlegadas
    },
    estacionamiento: {
      idea: "Un coche estacionado ocupa un rectángulo. Pero un estacionamiento no es solo cajones: también necesita pasillos para entrar y salir. La pregunta es cuánta superficie hace falta para que quepa la gente que llega en coche, sumando ambas cosas.",
      prueba: "Sube la demanda y mira cómo crece el estacionamiento. Luego cambia la parte que se dedica a pasillos: la misma cantidad de coches necesita mucho más espacio.",
      formula: String.raw`\begin{gathered}
        |B|=\iint_{\mathbb R^2}\mathbf{1}_B\,dA,\qquad n_i=\left\lfloor\frac{L_i-2r}{a}\right\rfloor,\qquad C=2\sum_i n_i\\
        A(D)=\left\lceil\frac{D+1}{2}\right\rceil a(2b+p)
      \end{gathered}`,
      simbolos: [
        [String.raw`B,\ \mathbf{1}_B`, "Uno de los cuatro bloques del estacionamiento A y su función indicadora: uno dentro del bloque, cero fuera."],
        [String.raw`L_i,\ r`, "Longitud del pasillo interior i y margen de maniobra de 3 m en cada extremo."],
        [String.raw`a,\ b,\ p`, "Ancho y fondo del cajón (2.5 m y 5 m) y ancho del pasillo compartido (6 m)."],
        [String.raw`n_i,\ C`, "Parejas de cajones en el pasillo i y capacidad total del sector."],
        [String.raw`D,\ A(D)`, "Autos que demandan lugar simultáneamente y área de módulos requerida para alojarlos dejando al menos un lugar libre."]
      ],
      porque: [
        String.raw`La integral doble de $1$ en el bloque, extendida por cero fuera de él, mide su superficie. Su frontera poligonal permite separar el bloque en franjas de tipo I entre las abscisas de los vértices.`,
        String.raw`Por Fubini, integrar primero en $y$ da la altura ocupada en cada franja. La altura varía linealmente entre vértices, así que el producto de la altura en el punto medio por el ancho integra exactamente esa franja. Sumar da el área bruta de los bloques, no el área de cajones disponibles.`,
        String.raw`En cada pasillo se descuentan los dos márgenes y se toman únicamente parejas completas de ancho $a$. Dos cajones enfrentados y su pasillo forman un módulo de área $a(2b+p)=40\ \mathrm{m}^2$. El redondeo hacia arriba asegura módulos completos para $D$ autos y un cajón adicional de reserva.`,
        "Este es el modelo del equipo; el planteamiento original se explica en «Del plan a la entrega»."
      ],
      supuestos: [
        "Se estudian los tres pasillos interiores del sector de alumnos de MAC del estacionamiento A, no todo el estacionamiento.",
        "Los bloques se trazaron sobre una captura de Google Maps con escala de 20 m por 90 píxeles; el área bruta se mide entre ejes.",
        "Se suponen dos turnos que reparten la matrícula por igual, sin traslape, y como máximo un vehículo por estudiante.",
        "Los cajones tienen dimensiones uniformes y se reserva al menos un lugar. No se cuentan lugares improvisados fuera de los módulos."
      ],
      juguete: cajones
    },
    basura: {
      idea: "Ata un hilo desde cada cafetería hasta el contenedor, y que cada hilo jale con la fuerza de cuánta gente sale de esa cafetería. Si sueltas el contenedor, se mueve solo hasta que los jalones se equilibran. Ese punto de equilibrio es donde la distancia total que camina la gente es la menor posible.",
      prueba: "Arrastra el contenedor a donde quieras y mira cómo cambia la distancia total. Luego pulsa «Soltar» y deja que los hilos lo lleven al equilibrio.",
      formula: String.raw`\begin{gathered}
        C(x,y)=\sum_i w_i\big[(x-x_i)^2+(y-y_i)^2\big]\\
        \nabla C(p)=2\sum_i w_i(p-p_i),\qquad
        p^*=\frac{\sum_i w_i p_i}{\sum_i w_i},\qquad
        \nabla^2 C=2\left(\sum_i w_i\right)I
      \end{gathered}`,
      simbolos: [
        [String.raw`p=(x,y),\ p_i=(x_i,y_i)`, "Ubicación del contenedor y de la cafetería i en el mapa."],
        [String.raw`w_i`, "Peso asignado a la cafetería i; por defecto, todas pesan uno."],
        [String.raw`C(x,y)`, "Suma ponderada de distancias euclidianas al cuadrado dentro del grupo asignado."],
        [String.raw`p^*,\ I`, "Centroide ponderado del grupo y matriz identidad de la hessiana."],
        [String.raw`k`, "Número de contenedores que se van a ubicar."]
      ],
      porque: [
        String.raw`El cuadrado de la distancia elimina la raíz: $C$ es un polinomio de clase $C^\infty$ incluso sobre las cafeterías. Anular el gradiente da el centroide ponderado; la hessiana es positiva definida si la suma de pesos es positiva, de modo que es el mínimo global de un grupo no vacío.`,
        String.raw`Para $k$ contenedores, el cuaderno asigna cada cafetería al más cercano y aplica descenso por gradiente con derivadas estimadas por diferencias centradas. Reubica contenedores de grupos vacíos y compara arranques con todas las combinaciones de $k$ cafeterías.`,
        String.raw`La comparación final reporta la suma de distancias en línea recta de cada cafetería a su contenedor más cercano. Esa métrica no es la misma que el costo cuadrático que se minimiza.`,
        "Este es el modelo del equipo; el planteamiento original se explica en «Del plan a la entrega»."
      ],
      supuestos: [
        "El cuaderno usa las 12 cafeterías y los 16 contenedores de referencia del mapa.",
        "Los pesos son iguales mientras no se disponga de flujos distintos por cafetería.",
        "Se consideran de 1 a 6 contenedores, con 3 por defecto.",
        "Se mide distancia euclidiana en unidades del mapa, no recorridos por andadores; la conversión a metros no está calibrada."
      ],
      juguete: hilos
    },
    agua: {
      idea: "Parte el charco en columnas muy delgadas, como popotes parados sobre el piso. Cada popote mide lo hondo que está el agua en ese punto. Si sumas el volumen de todos los popotes, obtienes el agua que hay en el pasillo.",
      prueba: "Sube y baja el nivel del agua sobre un corte del pasillo. Cambia el número de columnas: con más columnas, la suma se acerca al área real del corte.",
      formula: String.raw`V=\iint_R h(x,y)\,dA,\qquad h(x,y)=\max\{0,\ N-z(x,y)\} \qquad\Longleftrightarrow\qquad V=\iiint_E dV`,
      simbolos: [
        [String.raw`R`, "El tramo del pasillo, delimitado con desigualdades en el plano."],
        [String.raw`z(x,y)`, "La altura del piso en cada punto."],
        [String.raw`N`, "El nivel que alcanza el agua."],
        [String.raw`h(x,y)`, "La profundidad: cuánta agua hay encima de ese punto (cero si está seco)."],
        [String.raw`E`, "El cuerpo de agua: los puntos entre el piso y el nivel N."]
      ],
      porque: [
        String.raw`Al dividir $R$ en cuadritos de área $\Delta A$, la columna de agua sobre cada uno tiene volumen aproximado $h(x_i,y_i)\,\Delta A$. Sumarlas da una suma de Riemann doble que converge a $\iint_R h\,dA$.`,
        String.raw`$h$ es el máximo de dos funciones continuas, así que es continua si $z$ lo es; en una región cerrada y acotada eso garantiza que la integral existe. El $\max\{0,\cdot\}$ hace que las partes secas cuenten cero en vez de restar.`,
        String.raw`El volumen también es la integral triple de $1$ sobre $E=\{(x,y,z):(x,y)\in R,\ z(x,y)\le z\le N\}$. Por Fubini, integrar primero en $z$ da $\int_{z(x,y)}^{N}dz=N-z(x,y)=h(x,y)$ donde hay agua: las dos formulaciones son la misma.`,
        String.raw`Suponer $N$ constante es suponer agua en reposo: su superficie es horizontal. Con un corte transversal de área $S(N)$ que no cambia a lo largo del pasillo, el volumen se reduce a $V=S(N)\cdot L$, con $L$ el largo del tramo.`
      ],
      supuestos: [
        "Un solo tramo, entre el edificio A4 y el estacionamiento A, y un escenario de acumulación.",
        "La superficie del agua es horizontal (agua en reposo).",
        "No se modela el drenaje, la infiltración ni la lluvia que cae.",
        "El terreno se aproxima con dimensiones y profundidades medidas a mano; en el juguete el corte es un ejemplo."
      ],
      juguete: corte
    }
  };

  const capa = CAPAS[id];
  if (!capa) return;
  document.documentElement.style.setProperty("--accent", escena.color);

  const nivel = (n, titulo, para, open) => {
    const d = document.createElement("details");
    d.className = "capa";
    d.open = !!open;
    d.innerHTML = `<summary><span class="n">Capa ${n}</span><span class="t">${titulo}</span><span class="para">${para}</span></summary><div class="cuerpo"></div>`;
    host.append(d);
    return d.querySelector(".cuerpo");
  };

  const c1 = nivel(1, "La idea", "Para cualquier persona", true);
  c1.innerHTML = `<p class="idea">${capa.idea}</p><p class="prueba">${capa.prueba}</p><figure class="juguete"></figure><p class="ejemplo">Ilustra la idea del planteamiento original; los números del equipo están en la entrega.</p>`;
  capa.juguete(c1.querySelector(".juguete"));

  const c2 = nivel(2, "La fórmula", "Cada símbolo, en palabras");
  c2.innerHTML = `<div class="formula">$$${capa.formula}$$</div><dl class="simbolos">${capa.simbolos.map(([s, t]) => `<dt>$${s}$</dt><dd>${t}</dd>`).join("")}</dl>`;

  const c3 = nivel(3, "Por qué es correcta", "Para quien sabe cálculo");
  c3.innerHTML = `<ol class="porque">${capa.porque.map(p => `<li>${p}</li>`).join("")}</ol>`;

  const c4 = nivel(4, "Supuestos y límites", "Lo que el modelo no dice");
  c4.innerHTML = `<ul class="supuestos">${capa.supuestos.map(s => `<li>${s}</li>`).join("")}</ul>`;

  // KaTeX llega con defer; si falla, las fórmulas quedan legibles como texto.
  const render = () => {
    if (typeof renderMathInElement !== "function") return;
    renderMathInElement(host, { delimiters: [{ left: "$$", right: "$$", display: true }, { left: "$", right: "$", display: false }], throwOnError: false });
  };
  if (document.readyState === "complete") render(); else addEventListener("load", render);

  // ---------- Utilidades de dibujo ----------
  function svg(w, h, label) {
    const s = document.createElementNS(NS, "svg");
    s.setAttribute("viewBox", `0 0 ${w} ${h}`);
    s.setAttribute("role", "img");
    s.setAttribute("aria-label", label);
    return s;
  }
  function el(tag, attrs = {}, parent) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (parent) parent.append(e);
    return e;
  }
  function control(fig, label, min, max, step, value, onInput, show = v => v) {
    const wrap = document.createElement("label");
    wrap.className = "control";
    wrap.innerHTML = `<span>${label}</span><input type="range" min="${min}" max="${max}" step="${step}" value="${value}"><output></output>`;
    const input = wrap.querySelector("input"), out = wrap.querySelector("output");
    const update = () => { out.textContent = show(+input.value); onInput(+input.value); };
    input.addEventListener("input", update);
    fig.querySelector(".controles").append(wrap);
    return { input, update };
  }
  function shell(fig, label) {
    fig.innerHTML = `<div class="lienzo"></div><div class="controles"></div><figcaption aria-live="polite"></figcaption>`;
    return fig.querySelector("figcaption");
  }
  function hhmm(m) { return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(Math.round(m % 60)).padStart(2, "0")}`; }

  // ---------- Juguete 1: la curva de llegadas ----------
  function curvaLlegadas(fig) {
    const cap = shell(fig);
    const W = 640, H = 260, L = 40, R = 620, T = 20, B = 220;
    const t0 = 360, t1 = 840;
    const lam = t => .15 + 4.2 * Math.exp(-((t - 420) ** 2) / (2 * 22 ** 2)) + 1.6 * Math.exp(-((t - 660) ** 2) / (2 * 30 ** 2));
    const X = t => L + (t - t0) / (t1 - t0) * (R - L);
    const Y = v => B - v / 4.6 * (B - T);
    const s = svg(W, H, "Curva de llegadas de ejemplo con el área bajo la curva sombreada");
    fig.querySelector(".lienzo").append(s);
    for (let h = 6; h <= 14; h++) {
      el("line", { x1: X(h * 60), x2: X(h * 60), y1: B, y2: B + 5, class: "eje" }, s);
      el("text", { x: X(h * 60), y: B + 20, class: "rotulo", "text-anchor": "middle" }, s).textContent = `${h}:00`;
    }
    el("line", { x1: L, x2: R, y1: B, y2: B, class: "eje" }, s);
    const area = el("path", { class: "area" }, s);
    const rects = el("g", { class: "rects" }, s);
    let d = "";
    for (let t = t0; t <= t1; t += 2) d += `${t === t0 ? "M" : "L"}${X(t).toFixed(1)} ${Y(lam(t)).toFixed(1)}`;
    el("path", { d, class: "curva" }, s);
    const pico = el("g", { class: "pico" }, s);
    el("circle", { cx: X(420), cy: Y(lam(420)), r: 4 }, pico);
    el("text", { x: X(420) + 8, y: Y(lam(420)) + 4, class: "rotulo" }, pico).textContent = "pico · 7:00";

    let a = 390, b = 450, n = 8;
    const draw = () => {
      if (b <= a) b = a + 5;
      let p = `M${X(a)} ${B}`;
      for (let t = a; t <= b; t += 1) p += `L${X(t).toFixed(1)} ${Y(lam(t)).toFixed(1)}`;
      area.setAttribute("d", p + `L${X(b)} ${B}Z`);
      rects.replaceChildren();
      const dt = (b - a) / n;
      let riemann = 0, exacta = 0;
      for (let i = 0; i < n; i++) {
        const tm = a + (i + .5) * dt, v = lam(tm);
        riemann += v * dt;
        el("rect", { x: X(a + i * dt), y: Y(v), width: Math.max(.5, X(a + dt) - X(a) - .6), height: B - Y(v) }, rects);
      }
      for (let t = a; t < b; t += .05) exacta += lam(t + .025) * .05;
      cap.innerHTML = `Entre las <b>${hhmm(a)}</b> y las <b>${hhmm(b)}</b> llegarían unas <b>${fmt(exacta)}</b> personas. Con ${n} rectángulos la suma da ${fmt(riemann, 1)}; la diferencia es ${fmt(Math.abs(riemann - exacta), 2)}.`;
    };
    const ca = control(fig, "Desde", 360, 830, 5, a, v => { a = v; draw(); }, hhmm);
    const cb = control(fig, "Hasta", 370, 840, 5, b, v => { b = v; draw(); }, hhmm);
    const cn = control(fig, "Rectángulos", 1, 80, 1, n, v => { n = v; draw(); });
    ca.update(); cb.update(); cn.update();
  }

  // ---------- Juguete 2: cajones y pasillos ----------
  function cajones(fig) {
    const cap = shell(fig);
    const W = 640, H = 300;
    const s = svg(W, H, "Estacionamiento de ejemplo: cajones y pasillos según la demanda");
    fig.querySelector(".lienzo").append(s);
    const g = el("g", {}, s);
    const w = 2.5, l = 5;
    let D = 120, rho = .4;
    const draw = () => {
      g.replaceChildren();
      const porFila = 30, filas = Math.ceil(D / porFila);
      const cw = 600 / porFila, ch = cw * l / w;
      const pasillo = ch * rho / (1 - rho);
      const alto = filas * (ch + pasillo);
      const k = Math.min(1, (H - 20) / alto);
      const box = el("g", { transform: `translate(20 10) scale(${k})` }, g);
      for (let i = 0; i < D; i++) {
        const f = Math.floor(i / porFila), c = i % porFila;
        el("rect", { x: c * cw + .8, y: f * (ch + pasillo) + .8, width: cw - 1.6, height: ch - 1.6, rx: 1.5, class: "cajon" }, box);
      }
      for (let f = 0; f < filas; f++) el("rect", { x: 0, y: f * (ch + pasillo) + ch, width: 600, height: pasillo, class: "pasillo" }, box);
      const A = D * w * l / (1 - rho);
      cap.innerHTML = `<b>${D}</b> coches con <b>${fmt(rho * 100)} %</b> del área en pasillos necesitan unos <b>${fmt(A)} m²</b>, cerca de <b>${fmt(A / 420, 1)}</b> canchas de básquetbol.`;
    };
    control(fig, "Coches que llegan", 10, 600, 10, D, v => { D = v; draw(); }).update();
    control(fig, "Parte en pasillos", .2, .65, .05, rho, v => { rho = v; draw(); }, v => `${fmt(v * 100)} %`).update();
  }

  // ---------- Juguete 3: los hilos de Varignon ----------
  function hilos(fig) {
    const cap = shell(fig);
    const W = 640, H = 320;
    const s = svg(W, H, "Contenedor arrastrable unido con hilos a cuatro cafeterías de ejemplo");
    fig.querySelector(".lienzo").append(s);
    const caf = [
      { x: 110, y: 80, w: 3, n: "Cafetería A" }, { x: 520, y: 70, w: 2, n: "Cafetería B" },
      { x: 560, y: 260, w: 1.2, n: "Cafetería C" }, { x: 150, y: 270, w: 1.6, n: "Cafetería D" }
    ];
    const lines = caf.map(c => el("line", { class: "hilo", "stroke-width": 1 + c.w }, s));
    caf.forEach(c => {
      el("circle", { cx: c.x, cy: c.y, r: 6 + c.w * 4, class: "cafe" }, s);
      el("text", { x: c.x, y: c.y - 14 - c.w * 4, class: "rotulo", "text-anchor": "middle" }, s).textContent = `${c.n} · peso ${fmt(c.w, 1)}`;
    });
    const flecha = el("line", { class: "flecha", "marker-end": "url(#punta)" }, s);
    const defs = el("defs", {}, s);
    const m = el("marker", { id: "punta", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
    el("path", { d: "M0 0L10 5L0 10z", class: "punta" }, m);
    const bote = el("g", { class: "bote", tabindex: 0, role: "slider", "aria-label": "Contenedor: arrástralo o muévelo con las flechas" }, s);
    el("circle", { r: 14 }, bote);
    el("text", { "text-anchor": "middle", y: 5 }, bote).textContent = "P";

    let p = { x: 330, y: 230 };
    const C = q => caf.reduce((sum, c) => sum + c.w * Math.hypot(q.x - c.x, q.y - c.y), 0);
    const grad = q => caf.reduce((g, c) => {
      const d = Math.hypot(q.x - c.x, q.y - c.y) || 1e-9;
      return { x: g.x + c.w * (q.x - c.x) / d, y: g.y + c.w * (q.y - c.y) / d };
    }, { x: 0, y: 0 });
    const best = (() => { let q = { x: 320, y: 160 }; for (let k = 0; k < 400; k++) q = weiszfeld(q); return C(q); })();

    function weiszfeld(q) {
      let nx = 0, ny = 0, den = 0;
      for (const c of caf) { const d = Math.max(1e-6, Math.hypot(q.x - c.x, q.y - c.y)); nx += c.w * c.x / d; ny += c.w * c.y / d; den += c.w / d; }
      return { x: nx / den, y: ny / den };
    }
    function draw() {
      caf.forEach((c, i) => { lines[i].setAttribute("x1", c.x); lines[i].setAttribute("y1", c.y); lines[i].setAttribute("x2", p.x); lines[i].setAttribute("y2", p.y); });
      bote.setAttribute("transform", `translate(${p.x} ${p.y})`);
      const g = grad(p), gn = Math.hypot(g.x, g.y);
      const k = Math.min(60, gn * 14) / (gn || 1);
      flecha.setAttribute("x1", p.x); flecha.setAttribute("y1", p.y);
      flecha.setAttribute("x2", p.x - g.x * k); flecha.setAttribute("y2", p.y - g.y * k);
      flecha.style.opacity = gn > .05 ? 1 : 0;
      const extra = (C(p) / best - 1) * 100;
      cap.innerHTML = `Distancia total ponderada: <b>${fmt(C(p))}</b>. ${extra < .05 ? "<b>Equilibrio:</b> los hilos se cancelan y el gradiente es cero." : `Es <b>${fmt(extra, 1)} %</b> más que el mínimo. La flecha es $-\\nabla C$: hacia donde conviene moverse.`}`;
      if (typeof renderMathInElement === "function") renderMathInElement(cap, { delimiters: [{ left: "$", right: "$", display: false }], throwOnError: false });
    }
    let dragging = false;
    const toLocal = e => { const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(s.getScreenCTM().inverse()); return { x: Math.max(10, Math.min(W - 10, pt.x)), y: Math.max(10, Math.min(H - 10, pt.y)) }; };
    bote.addEventListener("pointerdown", e => { dragging = true; bote.setPointerCapture(e.pointerId); });
    bote.addEventListener("pointermove", e => { if (dragging) { p = toLocal(e); draw(); } });
    bote.addEventListener("pointerup", () => { dragging = false; });
    bote.addEventListener("keydown", e => {
      const step = 8, map = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (map[e.key]) { e.preventDefault(); p = { x: p.x + map[e.key][0], y: p.y + map[e.key][1] }; draw(); }
    });
    const soltar = document.createElement("button");
    soltar.type = "button";
    soltar.textContent = "Soltar";
    soltar.addEventListener("click", () => {
      let k = 0;
      const step = () => { p = weiszfeld(p); draw(); if (++k < 40 && (C(p) / best - 1) > 1e-5) setTimeout(step, 90); };
      step();
    });
    fig.querySelector(".controles").append(soltar);
    draw();
  }

  // ---------- Juguete 4: el corte del charco ----------
  function corte(fig) {
    const cap = shell(fig);
    const W = 640, H = 260, L = 30, R = 610, T = 20, B = 220;
    const largo = 6, z = x => .06 + .10 * (1 - Math.exp(-((x - 2.6) ** 2) / .9)) + .02 * Math.sin(x * 2.1) + .015 * x;
    const X = x => L + x / largo * (R - L);
    const Y = v => B - (v - .04) / .22 * (B - T);
    const s = svg(W, H, "Corte transversal del pasillo con el nivel del agua");
    fig.querySelector(".lienzo").append(s);
    const agua = el("path", { class: "agua" }, s);
    const cols = el("g", { class: "cols" }, s);
    let d = `M${L} ${B + 30}`;
    for (let x = 0; x <= largo; x += .02) d += `L${X(x).toFixed(1)} ${Y(z(x)).toFixed(1)}`;
    el("path", { d: d + `L${R} ${B + 30}Z`, class: "suelo" }, s);
    const nivelLinea = el("line", { x1: L, x2: R, class: "nivel" }, s);
    for (let m = 0; m <= largo; m++) el("text", { x: X(m), y: B + 26, class: "rotulo", "text-anchor": "middle" }, s).textContent = `${m} m`;

    let N = .13, n = 12, Lp = 25;
    const draw = () => {
      let p = "", inside = false, area = 0;
      for (let x = 0; x <= largo + 1e-9; x += .01) {
        const depth = N - z(x);
        if (depth > 0) {
          area += depth * .01;
          p += `${inside ? "L" : "M"}${X(x).toFixed(1)} ${Y(N).toFixed(1)}`;
          inside = true;
        } else if (inside) inside = false;
      }
      let fill = "";
      for (let x = 0; x <= largo; x += .01) {
        if (N - z(x) > 0) {
          let x2 = x; while (x2 <= largo && N - z(x2) > 0) x2 += .01;
          fill += `M${X(x)} ${Y(N)}`;
          for (let u = x; u <= x2; u += .01) fill += `L${X(u).toFixed(1)} ${Y(Math.min(N, z(u))).toFixed(1)}`;
          fill += `L${X(x2)} ${Y(N)}Z`;
          x = x2;
        }
      }
      agua.setAttribute("d", fill);
      nivelLinea.setAttribute("y1", Y(N)); nivelLinea.setAttribute("y2", Y(N));
      cols.replaceChildren();
      const dx = largo / n;
      let suma = 0;
      for (let i = 0; i < n; i++) {
        const xm = (i + .5) * dx, h = Math.max(0, N - z(xm));
        suma += h * dx;
        if (h > 0) el("rect", { x: X(i * dx) + .5, width: X(dx) - X(0) - 1, y: Y(N), height: Y(z(xm)) - Y(N) }, cols);
      }
      cap.innerHTML = `Con el agua a <b>${fmt(N * 100)} cm</b>, el corte tiene <b>${fmt(area * 1e4)} cm²</b> de agua (${n} columnas suman ${fmt(suma * 1e4)} cm²). Si el pasillo mide ${Lp} m de largo con el mismo corte, serían unos <b>${fmt(area * Lp * 1000)} litros</b>.`;
    };
    control(fig, "Nivel del agua", .04, .15, .005, N, v => { N = v; draw(); }, v => `${fmt(v * 100)} cm`).update();
    control(fig, "Columnas", 2, 80, 1, n, v => { n = v; draw(); }).update();
  }
})();
