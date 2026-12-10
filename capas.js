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
      formula: String.raw`N(a,b)=\int_a^b \lambda(t)\,dt \qquad\qquad \lambda'(t^*)=0,\ \ \lambda''(t^*)<0`,
      simbolos: [
        [String.raw`t`, "La hora del día, medida en minutos."],
        [String.raw`\lambda(t)`, "Qué tan rápido llega gente en ese instante: personas por minuto."],
        [String.raw`N(a,b)`, "Cuántas personas esperamos entre la hora a y la hora b."],
        [String.raw`t^*`, "La hora pico: donde la curva deja de subir y empieza a bajar."]
      ],
      porque: [
        String.raw`En un intervalo corto $[t_i,\,t_i+\Delta t]$ la tasa casi no cambia, así que llegan aproximadamente $\lambda(t_i)\,\Delta t$ personas. Sumando todos los intervalos se obtiene la suma de Riemann $\sum_i \lambda(t_i)\,\Delta t$.`,
        String.raw`Si $\lambda$ es continua en $[a,b]$, es integrable y esas sumas convergen a $\int_a^b \lambda(t)\,dt$ cuando $\Delta t\to 0$. Con $\Lambda(t)=\int_{t_0}^{t}\lambda(s)\,ds$, el teorema fundamental del cálculo da $N(a,b)=\Lambda(b)-\Lambda(a)$ y $\Lambda'(t)=\lambda(t)$: la tasa es la derivada del acumulado.`,
        String.raw`El pico es un máximo de $\lambda$. En un punto interior y con $\lambda$ derivable, el máximo cumple $\lambda'(t^*)=0$; el criterio de la segunda derivada ($\lambda''(t^*)<0$) lo distingue de un mínimo. También deben revisarse los extremos del intervalo.`,
        String.raw`Para quien quiera ir más lejos: si las llegadas son independientes, el conteo es un proceso de Poisson no homogéneo y $N(a,b)$ sigue una distribución de Poisson con media y varianza $\int_a^b\lambda(t)\,dt$. La integral no es solo un promedio: también dice cuánto puede variar un día respecto a otro.`
      ],
      supuestos: [
        "No hay mediciones del servicio: la curva se construye desde los horarios de clase y se declara como supuesto.",
        "Una sola parada y un día típico de clases.",
        "Las llegadas se tratan como independientes entre sí (grupos que llegan juntos rompen este supuesto).",
        "El resultado describe el modelo, no predice la demanda real; con conteos en la parada se podría calibrar."
      ],
      juguete: curvaLlegadas
    },
    estacionamiento: {
      idea: "Un coche estacionado ocupa un rectángulo, y dos coches frente a frente comparten el pasillo por el que entran. Esa pareja de cajones con su pasillo es la pieza básica: un módulo de 2.5 × 16 m. El estacionamiento A tiene tres pasillos interiores; contar cuántos módulos caben en ellos da la capacidad, y contar cuántos módulos pide la demanda da el área necesaria.",
      prueba: "Sube la demanda. Los cajones se llenan pasillo por pasillo y uno queda siempre libre como reserva. Pasando de 59 coches, el estacionamiento ya no alcanza y aparece el déficit.",
      formula: String.raw`A(B)=\iint_B 1\,dA \qquad n_i=\left\lfloor\frac{L_i-2r}{a}\right\rfloor,\quad C=2\sum_{i=1}^{3}n_i \qquad A(D)=\left\lceil\frac{D+1}{2}\right\rceil\int_0^{a}\!\!\int_0^{2b+p}1\,dy\,dx`,
      simbolos: [
        [String.raw`B`, "Cada uno de los cuatro bloques del estacionamiento, trazado sobre la imagen satelital."],
        [String.raw`L_i`, "El largo del pasillo i (32.1, 31.8 y 31.6 m)."],
        [String.raw`r`, "El margen libre en cada extremo del pasillo para dar la vuelta: 3 m."],
        [String.raw`a,\ b,\ p`, "Ancho del cajón (2.5 m), fondo del cajón (5 m) y ancho del pasillo (6 m)."],
        [String.raw`n_i,\ C`, "Parejas de cajones en el pasillo i y capacidad total."],
        [String.raw`D`, "Cuántos coches llegan a la vez en el escenario elegido."]
      ],
      porque: [
        String.raw`El área de un bloque es la integral doble de la función constante $1$. Se encierra el bloque en un rectángulo y se extiende la función por cero fuera de él; como la frontera es una poligonal, tiene contenido cero y la función extendida es integrable.`,
        String.raw`Cortando el bloque con rectas verticales entre vértices consecutivos se obtienen regiones de tipo I, $g_k(x)\le y\le h_k(x)$. Por Fubini, $\iint 1\,dA=\int (h_k-g_k)\,dx$, y entre vértices esa longitud es afín en $x$. Para una función afín, el punto medio da la integral exacta: $\int_a^b(mx+c)\,dx=(b-a)\,L\!\left(\tfrac{a+b}{2}\right)$. Por eso la suma de puntos medios del cuaderno da el área del polígono salvo redondeo: $561+638+602+531\approx2{,}332\ \text{m}^2$ entre ejes.`,
        String.raw`Cada pasillo pierde $2r=6$ m en los extremos; en lo que queda caben $\lfloor 26.1/2.5\rfloor=10$ parejas en cada uno de los tres. La capacidad es $C=2\cdot30=60$ cajones.`,
        String.raw`Un módulo es el rectángulo $[0,a]\times[0,2b+p]$; por Fubini su área es $a(2b+p)=2.5\cdot16=40\ \text{m}^2$. Con $D$ coches más un lugar de reserva se necesitan $\lceil (D+1)/2\rceil$ módulos enteros, y el escenario cabe si $D+1\le C$, es decir, hasta 59 coches.`
      ],
      supuestos: [
        "Solo el sector de alumnos del estacionamiento A, sus tres pasillos interiores y los alumnos de MAC.",
        "Franjas rectas de 16 m sin obstáculos ni traslapes; los lugares improvisados en los bordes no cuentan.",
        "Escala leída de la captura satelital (20 m en 90 píxeles); las medidas deben comprobarse en campo.",
        "La demanda es un escenario elegido: hasta 684 alumnos por turno con un vehículo como máximo, no una medición."
      ],
      juguete: cajones
    },
    basura: {
      idea: "Une cada cafetería con el contenedor mediante un resorte. Un resorte jala más cuanto más se estira, y una cafetería con más gente tiene un resorte más fuerte. Si sueltas el contenedor, se mueve hasta que los jalones se cancelan: ese punto de equilibrio es el centro de masa de las cafeterías, pesado por su gente.",
      prueba: "Arrastra el contenedor y mira cómo sube el costo. Luego pulsa «Soltar»: en cada paso avanza contra el gradiente y recorre la mitad de lo que le falta, como en el cuaderno.",
      formula: String.raw`C(x,y)=\sum_{i=1}^{m} w_i\big[(x-x_i)^2+(y-y_i)^2\big] \qquad \nabla C=2\sum_{i=1}^{m} w_i\,(p-p_i)=\mathbf 0 \;\Rightarrow\; p^*=\frac{\sum_i w_i\,p_i}{\sum_i w_i}`,
      simbolos: [
        [String.raw`p=(x,y)`, "Dónde ponemos el contenedor."],
        [String.raw`p_i=(x_i,y_i)`, "Dónde está la cafetería i."],
        [String.raw`w_i`, "Cuánto pesa esa cafetería: cuánta gente o cuántas botellas genera (en el cuaderno, 1 para todas)."],
        [String.raw`C(x,y)`, "El costo: suma de las distancias al cuadrado, ponderadas."],
        [String.raw`p^*`, "El centroide ponderado: el único punto crítico, donde el plano tangente es horizontal."]
      ],
      porque: [
        String.raw`La distancia $\lVert p-p_i\rVert$ tiene un pico en cada cafetería, donde no es derivable. Al elevarla al cuadrado desaparece la raíz y $C$ es un polinomio de clase $C^\infty$ en todo $\mathbb R^2$; su gráfica es un paraboloide y sus curvas de nivel son circunferencias concéntricas.`,
        String.raw`Derivando término a término, $C_x=2\sum_i w_i(x-x_i)$ y $C_y=2\sum_i w_i(y-y_i)$. Igualar el gradiente a $\mathbf 0$ (condición necesaria de primer orden) y despejar da el centroide ponderado $p^*$; como $w_i>0$, la suma de pesos no se anula y el punto crítico es único.`,
        String.raw`Las segundas derivadas son $C_{xx}=C_{yy}=2W$ y $C_{xy}=C_{yx}=0$, con $W=\sum_i w_i$ (las cruzadas coinciden por Schwarz). La hessiana $2W\,I$ es positiva definida en todo el plano, así que $p^*$ es un mínimo estricto y, por ser el único punto crítico de un paraboloide que abre hacia arriba, es el mínimo global.`,
        String.raw`Con $k$ contenedores se alternan dos pasos: cada cafetería se asigna al contenedor más cercano y cada contenedor baja por $-\nabla C$ hasta el centroide de su grupo. El costo nunca sube, pero puede quedarse en un mínimo local; por eso el cuaderno prueba todos los arranques posibles y se queda con el menor. Con las 12 cafeterías y $k=3$ resulta $(468,425)$, $(693,469)$ y $(934,552)$ en unidades del mapa.`
      ],
      supuestos: [
        "La distancia es en línea recta; los andadores reales pueden alargar el recorrido.",
        "Las cafeterías son los únicos puntos donde se genera basura, sin contar los edificios, y todas pesan lo mismo hasta tener conteos.",
        "Al elevar al cuadrado se castiga más dejar una cafetería lejos: el modelo reparte la cercanía; no minimiza exactamente la suma de metros caminados.",
        "Las coordenadas están en unidades del mapa vectorizado; falta fijar la escala en metros."
      ],
      juguete: resortes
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
        String.raw`Suponer $N$ constante es suponer agua en reposo: su superficie es horizontal. En el escenario del cuaderno el piso es $z=0.004(x-3)^2+0.036(y-1)^2$ sobre $[0,6]\times[0,2]$ y el agua llega a $N=0.03$ m. La zona mojada es una elipse; con $x=3+3r\cos\theta$, $y=1+r\sin\theta$ (jacobiano $3r$) el volumen exacto es $\int_0^{2\pi}\!\int_0^{\sqrt{5/6}}(0.03-0.036r^2)\,3r\,dr\,d\theta=0.0375\pi\approx0.118\ \text{m}^3$, unos 118 litros. La suma de Riemann del cuaderno se compara contra ese valor.`
      ],
      supuestos: [
        "Un solo tramo, entre el edificio A4 y el estacionamiento A, y un escenario de acumulación.",
        "La superficie del agua es horizontal (agua en reposo).",
        "No se modela el drenaje, la infiltración ni la lluvia que cae.",
        "El piso es un escenario hipotético de 6 × 2 m con 3 cm de profundidad máxima, no una medición; en el juguete el corte es otro ejemplo."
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
  c1.innerHTML = `<p class="idea">${capa.idea}</p><p class="prueba">${capa.prueba}</p><figure class="juguete"></figure><p class="ejemplo">Números de ejemplo. Los del equipo aparecen abajo, en la entrega.</p>`;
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

  // ---------- Juguete 2: los tres pasillos del estacionamiento A ----------
  // Mismo modelo que el cuaderno: 3 pasillos × 10 parejas = 60 cajones, módulo de 40 m², un lugar de reserva.
  function cajones(fig) {
    const cap = shell(fig);
    const W = 640, H = 300;
    const s = svg(W, H, "Tres pasillos con diez parejas de cajones cada uno, llenándose según la demanda");
    fig.querySelector(".lienzo").append(s);
    const g = el("g", {}, s);
    const PASILLOS = 3, PAREJAS = 10, C = 2 * PASILLOS * PAREJAS, MODULO = 2.5 * (2 * 5 + 6);
    const cw = 52, ch = 28, pw = 30, x0 = 30, y0 = 12, bloque = 2 * ch + pw + 12;
    let D = 30;
    const draw = () => {
      g.replaceChildren();
      for (let k = 0; k < PASILLOS; k++) {
        const top = y0 + k * bloque;
        el("rect", { x: x0, y: top + ch, width: PAREJAS * cw, height: pw, class: "pasillo" }, g);
        for (let j = 0; j < PAREJAS; j++) for (let lado = 0; lado < 2; lado++) {
          const i = k * 2 * PAREJAS + j * 2 + lado;
          const cls = i < D ? "cajon" : i === D ? "cajon reserva" : "cajon libre";
          el("rect", { x: x0 + j * cw + 2, y: top + lado * (ch + pw) + 2, width: cw - 4, height: ch - 4, rx: 2, class: cls, opacity: i <= D ? 1 : .25 }, g);
        }
      }
      const modulos = Math.ceil((D + 1) / 2), area = modulos * MODULO;
      const falta = D + 1 - C;
      cap.innerHTML = falta <= 0
        ? `<b>${D}</b> coches más uno de reserva ocupan <b>${modulos}</b> módulos: <b>${fmt(area)} m²</b>. Quedan <b>${C - D - 1}</b> cajones libres de ${C}.`
        : `<b>${D}</b> coches piden <b>${modulos}</b> módulos, <b>${fmt(area)} m²</b>. Solo hay ${C} cajones: faltan <b>${falta}</b> lugares para que todos estacionen y quede la reserva.`;
    };
    control(fig, "Coches que llegan", 0, 120, 1, D, v => { D = v; draw(); }).update();
  }

  // ---------- Juguete 3: los resortes del centroide ----------
  // Mismo modelo que el cuaderno: suma de distancias al cuadrado; el mínimo es el centroide ponderado.
  function resortes(fig) {
    const cap = shell(fig);
    const W = 640, H = 320;
    const s = svg(W, H, "Contenedor arrastrable unido con resortes a cuatro cafeterías de ejemplo");
    fig.querySelector(".lienzo").append(s);
    const caf = [
      { x: 110, y: 80, w: 3, n: "Cafetería A" }, { x: 520, y: 70, w: 2, n: "Cafetería B" },
      { x: 560, y: 260, w: 1.2, n: "Cafetería C" }, { x: 150, y: 270, w: 1.6, n: "Cafetería D" }
    ];
    const Wt = caf.reduce((t, c) => t + c.w, 0);
    const star = { x: caf.reduce((t, c) => t + c.w * c.x, 0) / Wt, y: caf.reduce((t, c) => t + c.w * c.y, 0) / Wt };
    const lines = caf.map(c => el("line", { class: "hilo", "stroke-width": 1 + c.w, "stroke-dasharray": "3 3" }, s));
    caf.forEach(c => {
      el("circle", { cx: c.x, cy: c.y, r: 6 + c.w * 4, class: "cafe" }, s);
      el("text", { x: c.x, y: c.y - 14 - c.w * 4, class: "rotulo", "text-anchor": "middle" }, s).textContent = `${c.n} · peso ${fmt(c.w, 1)}`;
    });
    el("circle", { cx: star.x, cy: star.y, r: 4, class: "eje", fill: "none" }, s);
    const defs = el("defs", {}, s);
    const m = el("marker", { id: "punta", viewBox: "0 0 10 10", refX: 8, refY: 5, markerWidth: 6, markerHeight: 6, orient: "auto-start-reverse" }, defs);
    el("path", { d: "M0 0L10 5L0 10z", class: "punta" }, m);
    const flecha = el("line", { class: "flecha", "marker-end": "url(#punta)" }, s);
    const bote = el("g", { class: "bote", tabindex: 0, role: "slider", "aria-label": "Contenedor: arrástralo o muévelo con las flechas" }, s);
    el("circle", { r: 14 }, bote);
    el("text", { "text-anchor": "middle", y: 5 }, bote).textContent = "P";

    let p = { x: 330, y: 250 };
    const C = q => caf.reduce((t, c) => t + c.w * ((q.x - c.x) ** 2 + (q.y - c.y) ** 2), 0);
    const grad = q => caf.reduce((g, c) => ({ x: g.x + 2 * c.w * (q.x - c.x), y: g.y + 2 * c.w * (q.y - c.y) }), { x: 0, y: 0 });
    const best = C(star);
    function draw() {
      caf.forEach((c, i) => { lines[i].setAttribute("x1", c.x); lines[i].setAttribute("y1", c.y); lines[i].setAttribute("x2", p.x); lines[i].setAttribute("y2", p.y); });
      bote.setAttribute("transform", `translate(${p.x} ${p.y})`);
      const g = grad(p), gn = Math.hypot(g.x, g.y), k = Math.min(60, gn / Wt / 3) / (gn || 1);
      flecha.setAttribute("x1", p.x); flecha.setAttribute("y1", p.y);
      flecha.setAttribute("x2", p.x - g.x * k); flecha.setAttribute("y2", p.y - g.y * k);
      flecha.style.opacity = gn / Wt > 1 ? 1 : 0;
      const extra = (C(p) / best - 1) * 100;
      cap.innerHTML = extra < .05
        ? `<b>Equilibrio:</b> el contenedor está en el centroide ponderado; el gradiente es cero y la hessiana $2W\\,I$ confirma el mínimo.`
        : `El costo es <b>${fmt(extra, 1)} %</b> mayor que el mínimo. La flecha es $-\\nabla C$: hacia donde conviene moverse.`;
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
      // Paso 1/(4W) contra el gradiente: cada iteración recorre la mitad de lo que falta (igual que el cuaderno).
      const step = () => { const g = grad(p); p = { x: p.x - g.x / (4 * Wt), y: p.y - g.y / (4 * Wt) }; draw(); if (++k < 30 && (C(p) / best - 1) > 1e-5) setTimeout(step, 120); };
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
