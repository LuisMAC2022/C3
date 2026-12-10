// Apertura cinematográfica: un día en el campus contado en escenas.
// La cámara, la luz y los personajes viven en el mismo sistema de coordenadas
// que mapa_vectorizado.svg (1448 × 1086), así que los puntos de puntos.json
// sirven aquí sin conversión. Cuatro Caminos queda fuera del plano, a la
// izquierda (x negativas), unido al campus por la carretera de la entrada.
(() => {
  const film = document.querySelector("#pelicula");
  if (!film) return;
  if (new URLSearchParams(location.search).get("coords") === "1") { film.hidden = true; return; }

  const W0 = 1448, H0 = 1086, FOG_SCALE = .5;
  const quiet = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = film.querySelector(".stage");
  const world = film.querySelector(".world");
  const mapImg = film.querySelector(".map");
  const setCC = film.querySelector(".cuatro-caminos");
  const fog = film.querySelector(".fog");
  const fctx = fog.getContext("2d");
  const actors = film.querySelector(".actors");
  const layers = {
    ground: actors.querySelector(".ground"),
    puddle: actors.querySelector(".puddle"),
    links: actors.querySelector(".links"),
    agents: actors.querySelector(".agents"),
    beacons: actors.querySelector(".beacons")
  };
  const rain = film.querySelector(".rain");
  const rctx = rain.getContext("2d");
  const clock = film.querySelector(".clock time");
  const menuCine = film.querySelector("#menu-cine");
  const indicador = film.querySelector(".cine-progreso");
  const avance = indicador?.querySelector(".avance");
  // Segundos del tramo principal de cada escena, sin contar los bucles de ambiente.
  const limitesEscena = {
    titulo: 4.2, llegada: 6, fes_directo: 14, viaje: 17,
    estacionamiento: 17, agua: 9, basura: 15, todos: 14, creditos: 2
  };
  const chapters = film.querySelector(".chapters");
  const status = film.querySelector(".loading-status");
  const progress = film.querySelector(".loading-bar i");
  const beatsBox = film.querySelector(".beats");
  const NS = "http://www.w3.org/2000/svg";
  const ORDER = typeof ESCENAS_ORDEN === "object" ? ESCENAS_ORDEN : ["fes_directo", "estacionamiento", "agua", "basura"];

  // ---------- Geometría ----------
  // Ejes isométricos del plano: U baja a la derecha, V sube a la derecha.
  const U = { x: .866, y: .5 }, V = { x: .866, y: -.5 };
  const iso = (o, u, v) => ({ x: o.x + U.x * u + V.x * v, y: o.y + U.y * u + V.y * v });
  const add = (p, q, k = 1) => ({ x: p.x + q.x * k, y: p.y + q.y * k });
  const lerp = (p, q, k) => ({ x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k });
  const dist = (p, q) => Math.hypot(q.x - p.x, q.y - p.y);

  // Ubicaciones de respaldo, idénticas a puntos.json y data/, por si no cargan.
  const places = {
    fes_directo: { x: 222, y: 328 },
    agua: { x: 622, y: 310 },
    estacionamiento: { x: 695.5, y: 178.75 },
    basura: { x: 624, y: 594 }
  };
  // Polígono del sector MAC (data/simulacion/ubicaciones.json): izquierda, arriba, derecha, abajo.
  let lote = [[632, 173], [694, 128], [758, 186], [698, 228]].map(([x, y]) => ({ x, y }));
  let contenedores = [{ x: 727.17, y: 655.85 }, { x: 758.9, y: 509.91 }, { x: 657.37, y: 436.94 }];
  let entradasPeatonales = [{ x: 212, y: 343 }, { x: 1091, y: 805 }];
  let entradasVehiculares = [{ x: 741, y: 52 }, { x: 1335, y: 659 }];
  let cafeterias = [];
  const pick = puntos => puntos[Math.floor(Math.random() * puntos.length)];

  // Cuatro Caminos: andén, fila y salida del metro, sobre su propio origen isométrico.
  const CC = { x: -620, y: 500 };
  const ccBay = iso(CC, 60, 30);            // donde se detiene el micro
  const ccDoor = iso(CC, 50, 44);           // puerta del micro
  const ccFront = iso(CC, 20, 44);          // primer lugar de la fila
  const ccMetro = iso(CC, -40, 104);        // salida del metro
  // La carretera: del andén de Cuatro Caminos a la parada del campus.
  const ruta = () => [ccBay, iso(CC, 60, 140), iso(CC, 60, 300), { x: -150, y: 386 }, { x: 5, y: 395 }, { x: 110, y: 362 }, campusBay()];
  const campusBay = () => ({ x: places.fes_directo.x - 22, y: places.fes_directo.y + 10 });

  // ---------- Encuadres ----------
  // "at" y "zoom" reciben el tiempo de la escena: así la cámara puede seguir a alguien
  // o alejarse despacio. "zoom" es relativo a cubrir la pantalla.
  const ramp = (t, t0, t1) => Math.max(0, Math.min(1, (t - t0) / (t1 - t0)));
  const dolly = (z0, z1, t0, t1) => t => z0 * Math.pow(z1 / z0, ease(ramp(t, t0, t1)));
  const shots = {
    titulo:          { at: () => ({ x: 724, y: 540 }), zoom: () => 1, grade: "night", fog: .96, hour: "05:58" },
    llegada:         { at: () => cast.trebol, zoom: () => 7, grade: "predawn", fog: .95, hour: "06:31" },
    fes_directo:     { at: t => lerp(cast.trebol, iso(CC, 0, 30), ease(ramp(t, 1, 12))), zoom: dolly(7, 3, 1, 13), grade: "dawn", fog: .93, hour: ESCENAS.fes_directo.hora },
    viaje:           { at: () => bus || campusBay(), zoom: t => bus && bus.path.length ? 3.4 : 5.5, grade: "dawn", fog: .9, hour: "07:05" },
    estacionamiento: { at: t => t < 2.4 || !cast.diamante.on ? campusBay() : cast.diamante, zoom: t => t < 2.4 ? 4.5 : 5.2, grade: "morning", fog: .88, hour: ESCENAS.estacionamiento.hora },
    agua:            { at: () => cast.espada, zoom: t => cast.espada.x > places.agua.x + 30 ? 4.2 : 5, grade: "overcast", fog: .72, hour: ESCENAS.agua.hora },
    basura:          { at: t => lerp(add(places.basura, { x: 0, y: -4 }), lerp(places.basura, contenedores[0], .45), ease(ramp(t, 5, 15))), zoom: dolly(7, 3.4, 5, 15), grade: "noon", fog: .7, hour: ESCENAS.basura.hora },
    todos:           { at: () => add(places.fes_directo, { x: 20, y: 0 }), zoom: dolly(4.2, 2.6, 2, 14), grade: "golden", fog: 0, hour: "18:10" },
    creditos:        { at: () => ({ x: 724, y: 540 }), zoom: () => 1, grade: "dusk", fog: 0, hour: "19:00" }
  };
  const grades = {
    night:    "brightness(.42) saturate(.5) sepia(.5) hue-rotate(185deg) contrast(1.15)",
    predawn:  "brightness(.55) saturate(.55) sepia(.45) hue-rotate(195deg) contrast(1.12)",
    dawn:     "brightness(.72) saturate(.7) sepia(.4) hue-rotate(205deg) contrast(1.08)",
    morning:  "brightness(.8) saturate(.85) sepia(.42) hue-rotate(-14deg) contrast(1.08)",
    overcast: "brightness(.74) saturate(.5) sepia(.28) hue-rotate(178deg) contrast(1.1)",
    noon:     "brightness(.92) saturate(.9) sepia(.12) hue-rotate(0deg) contrast(1.04)",
    golden:   "brightness(.92) saturate(.9) sepia(.42) hue-rotate(-18deg) contrast(1.06)",
    dusk:     "brightness(.34) saturate(.6) sepia(.4) hue-rotate(-30deg) contrast(1.1)"
  };

  let scene = "titulo";
  let st = 0;                      // segundos desde que empezó la escena
  let script = [];                 // eventos [segundo, acción] de la escena
  let cam = { x: 724, y: 540, z: 0, ax: .5, ay: .5 };
  let shownMinutes = 358;
  let relojFrame = null, fundido = null;
  let capitulos = [], destinoScroll = null, revisarFrame = null;
  const MARGEN_ESCENA = 48;
  const CONTINUAS = new Set(["llegada:fes_directo", "fes_directo:viaje"]);
  let running = false;
  let last = 0;
  let mapOK = true;
  const agents = [];
  const glows = [];
  const ripples = [];
  const lit = new Set();
  let puddle = null;
  let emitters = [];
  let raining = false;
  let drops = [];
  let bus = null;
  let queues = [];
  let slots = [];
  let bins = [];
  let colabFila = null;

  // ---------- Carga: los títulos cubren la espera ----------
  defineSprites();
  buildCuatroCaminos();
  let cast = makeCast();
  buildBeats();
  buildBeacons();
  prepararMenuCine();
  resetFog();
  frame(true);

  const leerJSON = ruta => window.CampusCarga?.leerJSON?.(ruta) ??
    fetch(ruta).then(r => r.ok ? r.json() : Promise.reject(r.status));
  const tasks = [
    mapImg.decode ? mapImg.decode().catch(() => waitImage(mapImg)) : waitImage(mapImg),
    leerJSON("puntos.json"),
    typeof loadDeliveries === "function" ? loadDeliveries() : Promise.reject("sin entregas.js"),
    window.CampusPuntos ? window.CampusPuntos.entradas().then(data => {
      entradasPeatonales = data.peatonales;
      entradasVehiculares = data.vehiculares;
    }) : Promise.resolve(),
    window.CampusPuntos ? window.CampusPuntos.cafeterias().then(data => {
      cafeterias = data;
      // La cafetería grande ("cafeteria g") es el escenario del mediodía.
      const grande = data.find(c => /\bg$/i.test(c.nombre || ""));
      if (grande) places.basura = { x: grande.x, y: grande.y, fromFile: true };
    }) : Promise.resolve(),
    leerJSON("data/simulacion/ubicaciones.json").then(u => {
      const v = u?.estacionamiento?.vertices;
      if (Array.isArray(v) && v.length === 4) lote = v.map(([x, y]) => ({ x, y }));
    }),
    leerJSON("data/basura/contenedores.json").then(lista => {
      if (Array.isArray(lista) && lista.length) contenedores = lista;
    })
  ];
  let settled = 0;
  tasks.forEach(task => task.finally(() => {
    settled++;
    progress.style.transform = `scaleX(${settled / tasks.length})`;
  }).catch(() => {}));

  const timeout = new Promise(resolve => setTimeout(resolve, 7000, "timeout"));
  Promise.race([Promise.allSettled(tasks), timeout]).then(result => {
    const [img, pts, del] = Array.isArray(result) ? result : [{}, {}, {}];
    if (img.status === "rejected" || !mapImg.naturalWidth) {
      mapOK = false;
      stage.classList.add("no-map");
    }
    if (pts.status === "fulfilled" && Array.isArray(pts.value)) {
      for (const p of pts.value) {
        // El problema de PET se cuenta en la cafetería; su marcador de puntos.json es provisional.
        if (p.problema === "basura") continue;
        if (places[p.problema] && Number.isFinite(p.x) && Number.isFinite(p.y)) places[p.problema] = { x: p.x, y: p.y, fromFile: true };
      }
    }
    // Los contenedores más cercanos a la cafetería grande, de cerca a lejos.
    contenedores = contenedores.filter(c => Number.isFinite(c.x) && Number.isFinite(c.y))
      .sort((a, b) => dist(a, places.basura) - dist(b, places.basura)).slice(0, 3);
    buildBeacons();
    if (del.status === "fulfilled") enrichCards(del.value);
    film.classList.add("is-ready");
    status.textContent = mapOK
      ? "Desliza hacia abajo para empezar"
      : "El mapa no cargó, pero la historia sigue. Desliza hacia abajo.";
    frame(true);
  });

  function waitImage(img) {
    return new Promise((resolve, reject) => {
      if (img.complete && img.naturalWidth) return resolve();
      img.addEventListener("load", resolve, { once: true });
      img.addEventListener("error", reject, { once: true });
    });
  }

  // ---------- Escenas ----------
  function buildBeats() {
    const template = film.querySelector("#escena-problema");
    ORDER.forEach((id, i) => {
      const data = ESCENAS[id];
      const beat = template.content.firstElementChild.cloneNode(true);
      beat.dataset.escena = id;
      beat.style.setProperty("--accent", data.color);
      beat.querySelector(".kicker").textContent = `Problema ${i + 1} de 4 · ${data.hora}`;
      beat.querySelector("h2").textContent = data.titulo;
      beat.querySelector(".linea").textContent = data.linea;
      beat.querySelector(".pregunta").textContent = data.pregunta;
      beat.querySelector(".formal").hidden = true;
      const link = beat.querySelector("a");
      link.href = `problema.html?id=${id}#entrega`;
      // Cada problema entra en su lugar del guion: el de la parada va antes del trayecto.
      const anchor = film.querySelector(`[data-despues="${id}"]`) || film.querySelector('[data-escena="todos"]');
      beatsBox.insertBefore(beat, anchor);
    });

    const beats = [...film.querySelectorAll(".beat")];
    chapters.replaceChildren(...beats.map(beat => {
      const b = document.createElement("button");
      b.type = "button";
      b.dataset.escena = beat.dataset.escena;
      b.setAttribute("aria-label", beat.dataset.nombre || ESCENAS[beat.dataset.escena]?.titulo || beat.dataset.escena);
      b.title = b.getAttribute("aria-label");
      b.addEventListener("click", () => goTo(beat));
      return b;
    }));

    capitulos = beats;
    addEventListener("scroll", pedirRevision, { passive: true });
    addEventListener("wheel", cancelarSalto, { passive: true });
    addEventListener("touchstart", cancelarSalto, { passive: true });
    pedirRevision();
  }

  function cancelarSalto() {
    if (!destinoScroll) return;
    destinoScroll = null;
    pedirRevision();
  }

  function pedirRevision() {
    if (revisarFrame === null) revisarFrame = requestAnimationFrame(revisarEscena);
  }

  function revisarEscena() {
    revisarFrame = null;
    if (destinoScroll) {
      if (Math.abs(scrollY - destinoScroll.top) <= 2) destinoScroll = null;
      else if (performance.now() < destinoScroll.limite) return;
      else destinoScroll = null;
    }
    const medio = innerHeight / 2;
    const actual = capitulos.find(b => b.dataset.escena === scene)?.getBoundingClientRect();
    if (actual && actual.top - MARGEN_ESCENA < medio && actual.bottom + MARGEN_ESCENA > medio) return;
    const siguiente = capitulos.find(b => {
      const r = b.getBoundingClientRect();
      return r.top <= medio && r.bottom > medio;
    });
    if (siguiente) enter(siguiente.dataset.escena);
  }

  function enrichCards(deliveries) {
    for (const [id, delivery] of deliveries || []) {
      const card = film.querySelector(`.beat[data-escena="${id}"] .formal`);
      const title = delivery?.problema?.titulo;
      if (card && typeof title === "string" && title.trim()) {
        card.querySelector("span").textContent = title.trim();
        card.hidden = false;
      }
      // La hora pico del cuaderno de FES Directo da el remate de la escena final.
      if (id === "fes_directo") {
        const pico = (delivery?.resultados || []).find(r => /18\s*[–-]\s*19/.test(r.nombre || ""));
        const num = s => Number(String(s ?? "").replace(/[^\d.]/g, "")) || null;
        const cap = pico && /capacidad de ([\d.,]+)/.exec(pico.descripcion || "");
        const fila = pico && /([\d.,]+) en fila/.exec(pico.descripcion || "");
        if (pico && cap && fila) {
          colabFila = { llegan: Math.round(num(pico.valor)), caben: Math.round(num(cap[1])), fila: Math.round(num(fila[1])) };
          const p = film.querySelector('.beat[data-escena="todos"] .cifra');
          if (p) p.textContent = `Según el cuaderno, de 18 a 19 h llegan unas ${colabFila.llegan} personas por hora y los micros se llevan ${colabFila.caben}: quedan ${colabFila.fila} en la fila.`;
        }
      }
    }
  }

  function enter(name, reinicio = false) {
    if (!shots[name] || (!reinicio && name === scene)) return;
    const previous = scene;
    scene = name;
    film.dataset.escena = name;
    film.querySelectorAll(".beat").forEach(b => b.classList.toggle("is-active", b.dataset.escena === name));
    chapters.querySelectorAll("button").forEach(b => b.setAttribute("aria-current", String(b.dataset.escena === name)));
    tickClock(shots[name].hour);
    direct(name, previous);
    const continua = CONTINUAS.has(previous + ":" + name) || CONTINUAS.has(name + ":" + previous);
    frame(quiet || !continua);
    fundido?.cancel();
    fundido = !quiet && !reinicio && !continua && typeof world.animate === "function"
      ? world.animate([{ opacity: .42 }, { opacity: 1 }], { duration: 180, easing: "ease-out" }) : null;
  }

  function goTo(beat) {
    const top = beat.getBoundingClientRect().top + scrollY;
    destinoScroll = { top, limite: performance.now() + 1800 };
    const distancia = Math.abs(capitulos.indexOf(beat) - capitulos.findIndex(b => b.dataset.escena === scene));
    enter(beat.dataset.escena);
    // El destino lógico se fija una vez: pasar por otras secciones no las arranca.
    scrollTo({ top, behavior: quiet || distancia > 1 ? "instant" : "smooth" });
    pedirRevision();
  }

  function reiniciarPelicula() {
    // Reinicia solo el decorado, los personajes y el reloj de la película.
    agents.length = 0;
    glows.length = 0;
    ripples.length = 0;
    lit.clear();
    layers.agents.replaceChildren();
    layers.puddle.replaceChildren();
    cast = makeCast();
    for (const { el } of agents) el.setAttribute("opacity", "0");
    puddle = null;
    bus = null;
    rctx.clearRect(0, 0, rain.width, rain.height);
    resetFog();
    shownMinutes = 358;
    clock.textContent = shots.titulo.hour;
    last = performance.now();
    enter("titulo", true);

    if (!quiet) {
      for (const nodo of film.querySelectorAll('.opening [class*="reveal-"]')) {
        for (const animacion of nodo.getAnimations?.() ?? []) {
          animacion.currentTime = 0;
          animacion.play();
        }
      }
    }

    const top = film.getBoundingClientRect().top + scrollY;
    destinoScroll = { top, limite: performance.now() + 1800 };
    if (location.hash !== "#pelicula") history.pushState(null, "", "#pelicula");
    scrollTo({ top, behavior: "instant" });
    menuCine?.querySelector("summary")?.focus({ preventScroll: true });
    pedirRevision();
  }

  function prepararMenuCine() {
    document.addEventListener("click", event => {
      if (!event.target.closest?.("[data-reiniciar-pelicula]") || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      reiniciarPelicula();
    });
    if (!menuCine) return;
    const resumen = menuCine.querySelector("summary");
    menuCine.addEventListener("keydown", event => {
      if (event.key !== "Escape" || !menuCine.open) return;
      event.preventDefault();
      menuCine.open = false;
      resumen.focus();
    });
    document.addEventListener("pointerdown", event => {
      if (menuCine.open && !menuCine.contains(event.target)) menuCine.open = false;
    });
    menuCine.addEventListener("click", event => {
      const enlace = event.target.closest("a");
      if (!enlace || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      menuCine.open = false;
      const modo = enlace.dataset.modoCine;
      const campus = document.getElementById("contenido");
      const control = modo && document.getElementById("modo-" + modo);
      if (!campus || !control || (modo !== "juego" && modo !== "laboratorio")) return;
      event.preventDefault();
      // Usa el selector existente sin volver a cargar ni reiniciar la jornada.
      control.click();
      if (location.hash !== "#contenido") location.hash = "contenido";
      campus.scrollIntoView({ behavior: "instant" });
      campus.focus({ preventScroll: true });
    });
  }

  function mostrarProgreso() {
    if (!indicador || !avance) return;
    const limite = limitesEscena[scene];
    const porcentaje = quiet || !limite ? 100 : Math.min(100, Math.floor(100 * st / limite));
    if (indicador.getAttribute("aria-valuenow") === String(porcentaje) && !quiet) return;
    indicador.setAttribute("aria-valuenow", String(porcentaje));
    if (quiet) indicador.setAttribute("aria-valuetext", "Escena estática");
    avance.style.strokeDashoffset = String(100 - porcentaje);
  }

  // ---------- Cámara ----------
  // La cámara persigue su encuadre con un amortiguamiento exponencial: el punto
  // de interés y el logaritmo del zoom se acercan a su meta a cada cuadro.
  function goal() {
    const shot = shots[scene];
    const W = stage.clientWidth, H = stage.clientHeight;
    const narrow = W < 760;
    const cover = Math.max(W / W0, H / H0);
    let zoom = shot.zoom(st);
    if (narrow && (scene === "todos" || scene === "titulo" || scene === "creditos")) zoom *= 1.25;
    const p = shot.at(st) || { x: 724, y: 540 };
    const centered = scene === "titulo" || scene === "creditos";
    return { x: p.x, y: p.y, z: Math.log(cover * zoom), ax: centered || narrow ? .5 : .66, ay: centered ? .5 : narrow ? .26 : .52 };
  }

  function frame(instant, dt = 0) {
    mostrarProgreso();
    const g = goal();
    const k = instant || quiet ? 1 : 1 - Math.exp(-dt * 1.5);
    for (const key of ["x", "y", "z", "ax", "ay"]) cam[key] += (g[key] - cam[key]) * k;
    const W = stage.clientWidth, H = stage.clientHeight;
    const s = Math.exp(cam.z);
    cam.tx = W * cam.ax - cam.x * s;
    cam.ty = H * cam.ay - cam.y * s;
    cam.s = s;
    world.style.transform = `translate(${cam.tx.toFixed(2)}px, ${cam.ty.toFixed(2)}px) scale(${s.toFixed(4)})`;
    const shot = shots[scene], look = shot.grade + shot.fog;
    if (mapImg.dataset.look !== look) {
      mapImg.dataset.look = look;
      mapImg.style.filter = setCC.style.filter = grades[shot.grade];
      fog.style.opacity = shot.fog;
    }
    // Las etiquetas y los faros miden lo mismo en pantalla a cualquier zoom.
    const bk = Math.min(1, 2.2 / s);
    actors.style.setProperty("--label", `${Math.max(1.6, 12.5 / s).toFixed(2)}px`);
    actors.style.setProperty("--bk", bk.toFixed(3));
    actors.classList.toggle("cerca", s > 3);
    actors.style.setProperty("--blabel", `${(12.5 / (s * bk)).toFixed(2)}px`);
  }

  let resizeFrame = null;
  addEventListener("resize", () => {
    if (resizeFrame !== null) return;
    resizeFrame = requestAnimationFrame(() => {
      resizeFrame = null;
      frame(quiet); sizeRain(); pedirRevision();
    });
  });

  function tickClock(target) {
    if (relojFrame !== null) cancelAnimationFrame(relojFrame);
    const [h, m] = target.split(":").map(Number);
    const to = h * 60 + m, from = shownMinutes;
    const t0 = performance.now(), dur = quiet ? 0 : 1600;
    const step = now => {
      const k = dur ? Math.min(1, (now - t0) / dur) : 1;
      const v = Math.round(from + (to - from) * ease(k));
      clock.textContent = `${String(Math.floor(v / 60)).padStart(2, "0")}:${String(v % 60).padStart(2, "0")}`;
      shownMinutes = v;
      relojFrame = k < 1 ? requestAnimationFrame(step) : null;
    };
    relojFrame = requestAnimationFrame(step);
  }

  // ---------- Reparto: los tres protagonistas ----------
  // ♣ viaja en FES Directo, ♦ llega en auto y ♠ llega a pie. Son siluetas planas
  // que siempre miran a la cámara; cada una camina a su manera.
  function makeCast() {
    const persona = (id, sprite, tag, andar) => {
      const a = makeAgent({ x: 0, y: 0, kind: "hero", sprite, speed: 20, reveal: 64, andar, tag });
      a.el.classList.add("hero", `hero-${id}`);
      a.on = false;
      return a;
    };
    return {
      trebol: persona("trebol", "p-treboles", "Va en FES Directo", "desliza"),
      diamante: persona("diamante", "p-diamantes", "Llega en auto", "rebota"),
      espada: persona("espada", "p-espadas", "Llega a pie", "pesado")
    };
  }

  function show(who, at, path = []) {
    const a = cast[who];
    if (!a.on || at) { if (at) { a.x = at.x; a.y = at.y; } if (!a.on) a.op = 0; }
    a.on = true; a.leaving = false; a.hidden = false;
    a.path = path;
    return a;
  }
  function hideCast(except = []) {
    for (const [id, a] of Object.entries(cast)) if (!except.includes(id)) { a.on = false; a.path = []; }
  }

  // ---------- Dirección de escena ----------
  function direct(name) {
    // Cada escena arma su propio estado: así se puede saltar a cualquiera desde los capítulos.
    for (const a of agents) if (a.kind !== "hero") a.leaving = true;
    emitters = []; script = []; queues = []; st = 0;
    if (bus) {
      // El micro que se queda en la parada sale por la carretera en vez de desaparecer.
      if (!bus.path.length && bus.x > 0) { bus.path = [{ x: 110, y: 362 }, { x: 5, y: 395 }, { x: -150, y: 386 }]; bus.fadeOnArrive = true; bus.onArrive = null; }
      else bus.leaving = true;
      bus = null;
    }
    raining = false;
    rain.classList.remove("on");
    layers.ground.replaceChildren();
    slots = []; bins = [];
    cast.diamante.inCar = null;
    setCC.classList.toggle("lit", ["titulo", "llegada", "fes_directo", "viaje"].includes(name));

    if (ORDER.includes(name)) {
      lit.add(name);
      const p = places[name];
      glows.push({ x: p.x, y: p.y, r: 170, t: 0, dur: 2.4 });
    }
    if (name === "todos" || name === "creditos") ORDER.forEach(id => lit.add(id));
    updateBeacons();
    layers.links.classList.toggle("on", name === "todos" || name === "creditos");
    if (puddle) puddle.target = name === "agua" ? 36 : name === "basura" || name === "todos" || name === "creditos" ? 22 : 0;

    (SETUP[name] || (() => hideCast()))();
    if (quiet) fastForward({ fes_directo: 14, viaje: 17, todos: 14, basura: 14, agua: 9 }[name] || 6);
  }

  const SETUP = {
    titulo() { hideCast(); },

    // 06:31 · Ella sale del metro y camina hacia la fila, que apenas empieza.
    llegada() {
      hideCast();
      const q = ccQueue();
      contador(q, iso(CC, -34, 30));
      for (let i = 0; i < 3; i++) q.place(figurante({ color: tono() }));
      show("trebol", ccMetro, walkTo(ccMetro, q.slot(3)));
      cast.trebol.onArrive = () => q.place(cast.trebol, true);
    },

    // 06:40 · La fila crece siguiendo una curva logística; el micro se lleva a 35.
    fes_directo() {
      hideCast(["trebol"]);
      const q = ccQueue();
      contador(q, iso(CC, -34, 30));
      for (let i = 0; i < 3; i++) q.place(figurante({ color: tono() }));
      show("trebol", q.slot(3)); q.place(cast.trebol, true);
      let t = 0, acc = 0, n = 0;
      emitters.push(dt => {
        t += dt;
        acc += (.3 + 6 / (1 + Math.exp(-(t - 6) * .7))) * dt;
        while (acc >= 1 && n < 70) {
          acc--; n++;
          const f = figurante({ x: ccMetro.x + gauss() * 4, y: ccMetro.y + gauss() * 3, color: tono(), speed: 14 + Math.random() * 8 });
          q.join(f);
        }
      });
      script.push([6.5, () => {
        bus = makeBus(iso(CC, 60, -380));
        bus.path = [iso(CC, 60, -40), ccBay];
        // Al detenerse abre la puerta y suben los primeros 35 de la fila.
        bus.onArrive = () => script.push([st + .8, () => q.board(35, ccDoor)]);
      }]);
    },

    // 07:05 · El micro sale lleno por la carretera; atrás, la fila vuelve a crecer.
    viaje() {
      hideCast();
      const q = ccQueue();
      contador(q, iso(CC, -34, 30));
      for (let i = 0; i < 38; i++) q.place(figurante({ color: tono() }));
      let acc = 0;
      emitters.push(dt => {
        acc += 2.2 * dt;
        while (acc >= 1 && q.members.length < 70) { acc--; q.join(figurante({ x: ccMetro.x, y: ccMetro.y, color: tono(), speed: 18 + Math.random() * 8 })); }
      });
      bus = makeBus(ccBay);
      bus.reveal = 70;
      script.push([1.2, () => { bus.path = ruta().slice(1); bus.speed = 78; }]);
      bus.onArrive = () => {
        // Bajan los pasajeros: ella entre ellos.
        const door = add(bus, { x: 16, y: 0 });
        const puerta = entradasPeatonales[0];
        for (let i = 0; i < 14; i++) {
          const f = figurante({ x: door.x, y: door.y, color: tono(), speed: 15 + Math.random() * 6 });
          f.delay = i * .18;
          f.path = walkTo(door, puerta).concat(walkTo(puerta, { x: 330 + gauss() * 40, y: 370 + gauss() * 20 }));
          f.fadeOnArrive = true;
        }
        const ella = show("trebol", door, walkTo(door, add(puerta, { x: 30, y: 6 })));
        ella.delay = .5;
      };
    },

    // 07:30 · El sector se llena; ella da vueltas sin encontrar lugar.
    estacionamiento() {
      hideCast(["trebol"]);
      if (cast.trebol.on) cast.trebol.path = walkTo(cast.trebol, add(entradasPeatonales[0], { x: 80, y: 20 }));
      script.push([2, () => { cast.trebol.on = false; }]);
      slots = makeSlots();
      slots.forEach((s, i) => { if (i % 9 !== 4 || i > 50) park(s, false); });
      // Letrero del sector: cuántos cajones están ocupados.
      const letrero = svg("text", { class: "letrero", ...L(1.16, -.16) });
      layers.ground.append(letrero);
      emitters.push(() => {
        const n = slots.filter(s => s.car && !s.car.path.length).length;
        letrero.textContent = n >= slots.length ? `${n}/${slots.length} · LLENO` : `${n}/${slots.length}`;
        letrero.classList.toggle("lleno", n >= slots.length);
      });
      // Los últimos lugares los toman autos que llegan justo antes que ella.
      slots.filter(s => !s.car).forEach((s, i) => script.push([.6 + i * .55, () => carInto(s)]));
      const car = makeCar({ ...entradaLote(), color: "#ff9ec2", hero: true });
      car.x += 140; car.y += 90;
      cast.diamante.inCar = car;
      cast.diamante.on = true; cast.diamante.hidden = true;
      car.path = [entradaLote(), ...loopLote(1)];
      car.reveal = 40;
      car.onEmpty = () => { car.path = loopLote(1); };
      script.push([9, () => carSearching()]);
      script.push([15, () => carSearching()]);
    },

    // 08:15 · Llovió en la noche: él cruza el charco de puntitas; los demás lo rodean.
    agua() {
      hideCast();
      growPuddle(36);
      const A = puddleCenter();
      const from = { x: A.x - 190, y: A.y + 30 };
      const path = [{ x: A.x - 130, y: A.y + 18 }, { x: A.x - 70, y: A.y + 6 }, { x: A.x - 34, y: A.y + 2 }];
      show("espada", from, path.concat([{ x: A.x + 40, y: A.y - 2 }, { x: A.x + 120, y: A.y - 20 }]));
      cast.espada.wade = true;
      cast.espada.speed = 24;
      // Se detiene en la orilla antes de cruzar.
      script.push([0, () => { cast.espada.path.splice(3, 0, { x: A.x - 33, y: A.y + 2, pausa: 1.1 }); }]);
      let acc = 0;
      emitters.push(dt => {
        acc += .9 * dt;
        while (acc >= 1) {
          acc--;
          const east = Math.random() < .5;
          const a = { x: A.x - 100, y: A.y + 8 + gauss() * 6 }, b = { x: A.x + 100, y: A.y - 12 + gauss() * 6 };
          const [s, e] = east ? [a, b] : [b, a];
          const f = figurante({ ...s, color: tono(), speed: 14 + Math.random() * 6 });
          // Rodean el charco por la orilla de arriba o de abajo.
          const lado = Math.random() < .5 ? -1 : 1;
          const sg = east ? 1 : -1;
          f.path = [{ x: A.x - 48 * sg, y: A.y + 6 * lado }, { x: A.x - 22 * sg, y: A.y + 25 * lado }, { x: A.x + 22 * sg, y: A.y + 25 * lado }, { x: A.x + 48 * sg, y: A.y + 6 * lado }, e];
          f.fadeOnArrive = true;
        }
      });
    },

    // 13:00 · Los tres coinciden en la cafetería grande y todos generan basura.
    basura() {
      const G = places.basura;
      cafeteria(G);
      bins = contenedores.map(c => makeBin(c));
      const asientos = [{ x: -9, y: 9 }, { x: 1, y: 12 }, { x: 11, y: 9 }].map(d => add(G, d));
      const llegadas = [add(G, { x: -90, y: -40 }), add(G, { x: 0, y: 70 }), add(G, { x: 100, y: -30 })];
      ["trebol", "diamante", "espada"].forEach((id, i) => {
        const a = show(id, llegadas[i], walkTo(llegadas[i], asientos[i]));
        a.delay = i * .4;
      });
      for (let i = 0; i < 26; i++) {
        const mesa = MESAS[i % MESAS.length];
        const seat = add(G, { x: mesa.x + gauss() * 7, y: mesa.y + gauss() * 4 });
        const from = add(seat, { x: gauss() * 80, y: gauss() * 60 });
        const f = figurante({ ...from, color: tono(), speed: 12 + Math.random() * 8 });
        f.path = walkTo(from, seat);
        f.delay = Math.random() * 5;
        f.seat = seat;
      }
      // Primero tiran ellos tres: la botella de él se queda en el camino.
      script.push([5.5, () => toss(cast.trebol, bins[0], false)]);
      script.push([6.6, () => toss(cast.diamante, bins[0], false)]);
      script.push([7.7, () => toss(cast.espada, bins[0], true)]);
      script.push([9, () => {
        let acc = 0;
        emitters.push(dt => {
          acc += 1.6 * dt;
          while (acc >= 1) {
            acc--;
            const sentados = agents.filter(a => a.seat && !a.path.length && !a.leaving);
            if (!sentados.length) return;
            const quien = pick(sentados);
            toss(quien, nearestBin(quien), Math.random() < .3);
          }
        });
      }]);
    },

    // 18:10 · De regreso: todo el mundo llega a la parada y la fila no se vacía.
    todos() { finale(true); },
    creditos() { finale(false); }
  };

  function finale(close) {
    hideCast();
    const q = campusQueue();
    if (close) contador(q, add(places.fes_directo, { x: 34, y: -16 }));
    for (let i = 0; i < 24; i++) q.place(figurante({ color: tono() }));
    show("trebol", q.slot(24)); q.place(cast.trebol, true);
    let acc = 0;
    emitters.push(dt => {
      // Llegan 346 por hora y caben 210: la fila crece en la misma proporción (1.65).
      acc += 3.3 * dt;
      while (acc >= 1 && q.members.length < 120) {
        acc--;
        const from = cafeterias.length && Math.random() < .6 ? pick(cafeterias) : { x: 380 + gauss() * 90, y: 420 + gauss() * 80 };
        const f = figurante({ ...from, color: tono(), speed: 18 + Math.random() * 10 });
        f.delay = 0;
        q.join(f, [entradasPeatonales[0]]);
      }
    });
    const ciclo = () => {
      bus = makeBus({ x: -60, y: 400 });
      bus.path = ruta().slice(4);
      bus.speed = 90;
      bus.onArrive = () => {
        q.board(12, add(bus, { x: 16, y: 0 }));
        script.push([st + 3.2, () => { if (!bus) return; bus.path = [{ x: 110, y: 362 }, { x: 5, y: 395 }, { x: -150, y: 386 }]; bus.fadeOnArrive = true; bus = null; }]);
        script.push([st + 5.6, ciclo]);
      };
    };
    script.push([close ? 1.5 : 0, ciclo]);
    if (close) return;
    emitters.push(cars(), bottles());
    slots = makeSlots();
    slots.forEach(s => park(s, false));
  }

  // Contador junto a la fila: la acumulación también se lee como número.
  function contador(q, at) {
    const t = svg("text", { class: "letrero", x: at.x, y: at.y });
    layers.ground.append(t);
    emitters.push(() => { t.textContent = `En la fila · ${q.members.length}`; });
  }

  // ---------- Fila ----------
  // Una fila en serpentina: renglones de "n" lugares que van y vuelven.
  function Queue({ front, a, b, n, gap, row }) {
    const q = {
      members: [],
      slot(k) {
        const r = Math.floor(k / n), c = k % n, col = r % 2 ? n - 1 - c : c;
        return add(add(front, a, col * gap), b, r * row);
      },
      // Coloca sin animación (estado inicial de la escena).
      place(agent, keep) {
        const p = q.slot(q.members.length);
        if (!keep) { agent.x = p.x + gauss() * .3; agent.y = p.y; }
        agent.path = keep ? walkTo(agent, p) : [];
        q.members.push(agent);
      },
      join(agent, via = []) {
        const p = q.slot(q.members.length);
        let from = agent;
        agent.path = [];
        for (const w of via) { agent.path.push(...walkTo(from, w)); from = w; }
        agent.path.push(...walkTo(from, p));
        q.members.push(agent);
      },
      board(k, door) {
        const subir = q.members.splice(0, k);
        subir.forEach((m, i) => {
          m.delay = i * .07;
          m.path = [door];
          if (m.kind === "hero") m.onArrive = () => { m.on = false; };
          else m.fadeOnArrive = true;
          m.boarding = true;
        });
        q.members.forEach((m, i) => { m.path = walkTo(m, q.slot(i)); m.delay = .6 + i * .02; });
      }
    };
    queues.push(q);
    return q;
  }
  const ccQueue = () => Queue({ front: ccFront, a: { x: -V.x, y: -V.y }, b: { x: -U.x, y: -U.y }, n: 10, gap: 4.4, row: 6 });
  const campusQueue = () => {
    const F = places.fes_directo;
    return Queue({ front: { x: F.x + 2, y: F.y + 12 }, a: { x: .92, y: .38 }, b: { x: .38, y: -.92 }, n: 12, gap: 4.2, row: 5.6 });
  };

  // ---------- Estacionamiento ----------
  // Tres pasillos con dos filas de diez cajones cada uno (60), como en el cuaderno.
  // Cada punto del sector es L(u, v) = A + u·(B − A) + v·(D − A).
  const L = (u, v) => {
    const [A, B, , D] = lote;
    return { x: A.x + u * (B.x - A.x) + v * (D.x - A.x), y: A.y + u * (B.y - A.y) + v * (D.y - A.y) };
  };
  const FILAS = [.07, .27, .41, .61, .75, .95], PASILLOS = [.17, .51, .85];
  function makeSlots() {
    const out = [];
    for (const v of FILAS) for (let i = 0; i < 10; i++) out.push({ ...L(.07 + (i + .5) * .086, v), u: .07 + (i + .5) * .086, v, car: null });
    return out;
  }
  const entradaLote = () => {
    const e = entradasVehiculares.reduce((m, p) => dist(p, lote[1]) < dist(m, lote[1]) ? p : m, entradasVehiculares[0]);
    return e;
  };
  function loopLote(laps) {
    const pts = [L(.98, -.06)];
    for (let k = 0; k < laps; k++) {
      PASILLOS.forEach((v, i) => {
        const [u0, u1] = i % 2 ? [.02, .98] : [.98, .02];
        pts.push(L(u0, v), L(u1, v));
      });
      pts.push(L(-.05, 1.04), L(-.05, -.06), L(.98, -.06));
    }
    return pts;
  }
  function park(s, animate) {
    const car = makeCar({ ...s, color: pick(["#ffcf8a", "#f2e6d0", "#c8d2dc", "#9fb3c8", "#e3b08f"]) });
    car.heading = angleOf(lote[0], lote[3]) + (s.v % .34 < .17 ? 0 : Math.PI);
    if (!animate) car.op = 1;
    s.car = car;
    return car;
  }
  function carInto(s) {
    const start = entradaLote();
    const car = makeCar({ ...start, color: "#ffcf8a", speed: 46 });
    const v = PASILLOS.reduce((m, p) => Math.abs(p - s.v) < Math.abs(m - s.v) ? p : m, PASILLOS[0]);
    car.path = [L(.98, -.06), L(.98, v), L(s.u, v), s];
    car.onEmpty = () => { car.heading = angleOf(lote[0], lote[3]); };
    s.car = car;
  }
  function carSearching() {
    const start = entradaLote();
    const car = makeCar({ ...start, color: "#ff8a5e", speed: 40 });
    car.el.classList.add("searching");
    car.path = [L(.98, -.06), ...loopLote(1), start];
    car.fadeOnArrive = true;
  }

  // En la escena final el campus sigue vivo: autos que llegan y botellas que viajan.
  function cars() {
    let acc = 0;
    return dt => {
      acc += .5 * dt;
      while (acc >= 1 && agents.length < 320) {
        acc--;
        const start = pick(entradasVehiculares);
        const car = makeCar({ ...start, color: "#ff8a5e", speed: 60 });
        car.el.classList.add("searching");
        car.path = [L(.98, -.06), L(.98, .51), L(.02, .51), L(-.05, 1.04), start];
        car.fadeOnArrive = true;
      }
    };
  }
  function bottles() {
    let acc = 0;
    return dt => {
      acc += .8 * dt;
      while (acc >= 1 && agents.length < 320) {
        acc--;
        const from = cafeterias.length ? pick(cafeterias) : places.basura;
        const b = makeAgent({ ...from, r: 1.4, color: "#9ff0c0", kind: "bottle" });
        b.arc = { from, to: nearestBin(from), t: 0, dur: 1.2, h: 16 };
      }
    };
  }

  // ---------- Cafetería y contenedores ----------
  const MESAS = [{ x: -26, y: -10 }, { x: 24, y: -12 }, { x: -22, y: 14 }, { x: 26, y: 12 }, { x: 0, y: -22 }];
  function cafeteria(G) {
    const g = svg("g", { class: "cafeteria" });
    const piso = [iso(G, -38, -38), iso(G, 38, -38), iso(G, 38, 38), iso(G, -38, 38)];
    g.append(svg("polygon", { class: "piso", points: piso.map(p => `${p.x},${p.y}`).join(" ") }));
    for (const m of [{ x: 0, y: 3 }, ...MESAS]) {
      const c = add(G, m);
      const top = [iso(c, -5, -5), iso(c, 5, -5), iso(c, 5, 5), iso(c, -5, 5)].map(p => add(p, { x: 0, y: -3 }));
      g.append(svg("line", { class: "pata", x1: c.x, y1: c.y, x2: c.x, y2: c.y - 3 }));
      g.append(svg("polygon", { class: "mesa", points: top.map(p => `${p.x},${p.y}`).join(" ") }));
    }
    layers.ground.append(g);
  }
  function makeBin(c) {
    const g = svg("g", { class: "bote", transform: `translate(${c.x} ${c.y})` });
    g.innerHTML = `<ellipse class="sombra" rx="4.2" ry="1.6"/><rect class="cuerpo" x="-3" y="-8" width="6" height="8" rx=".8"/>
      <rect class="nivel" x="-2.2" y="-.6" width="4.4" height="0"/><rect class="tapa" x="-3.5" y="-9.2" width="7" height="1.6" rx=".6"/>`;
    layers.ground.append(g);
    return { x: c.x, y: c.y, n: 0, el: g, nivel: g.querySelector(".nivel") };
  }
  function nearestBin(p) {
    if (!bins.length) return contenedores.reduce((m, c) => dist(c, p) < dist(m, p) ? c : m, contenedores[0]);
    return bins.reduce((m, c) => dist(c, p) < dist(m, p) ? c : m, bins[0]);
  }
  function toss(who, bin, short) {
    if (!bin) return;
    const from = add(who, { x: 0, y: -5 });
    const k = short ? .25 + Math.random() * .2 : 1;
    const to = lerp(from, { x: bin.x, y: bin.y - 7 }, k);
    const b = makeAgent({ ...from, r: who.kind === "hero" ? 2 : 1.5, color: "#9ff0c0", kind: "bottle" });
    b.arc = { from, to, t: 0, dur: .5 + dist(from, to) / 110, h: 10 + dist(from, to) * .12, short, bin };
  }

  // ---------- Charco ----------
  const puddleCenter = () => ({ x: places.agua.x, y: places.agua.y + 8 });
  function growPuddle(target) {
    if (!puddle) {
      const el = svg("ellipse", { class: "water" });
      layers.puddle.append(el);
      puddle = { el, r: 0, target };
    }
    puddle.target = target;
  }
  const inPuddle = p => {
    if (!puddle || puddle.r < 6) return false;
    const A = puddleCenter();
    return ((p.x - A.x) / puddle.r) ** 2 + ((p.y - A.y) / (puddle.r * .52)) ** 2 < 1;
  };

  // ---------- Caminos ----------
  function curve(from, to, bend = .18, n = 12) {
    // Un arco suave entre dos puntos se lee como un paseo y no como una línea recta.
    const mx = (from.x + to.x) / 2, my = (from.y + to.y) / 2;
    const dx = to.x - from.x, dy = to.y - from.y;
    const c = { x: mx - dy * bend, y: my + dx * bend };
    const pts = [];
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      pts.push({ x: u * u * from.x + 2 * u * t * c.x + t * t * to.x, y: u * u * from.y + 2 * u * t * c.y + t * t * to.y });
    }
    return pts;
  }
  const walkTo = (from, to) => dist(from, to) < 12 ? [to] : curve(from, to, .1, Math.max(3, Math.round(dist(from, to) / 10)));

  // ---------- Personajes ----------
  function svg(tag, attrs = {}) {
    const el = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    return el;
  }
  const TONOS = ["#c9bfe6", "#e8d7c3", "#b9cbd8", "#d9c2c8", "#c7d6c2", "#e2c99e", "#aab3c5"];
  const tono = () => pick(TONOS);

  function makeAgent(o) {
    let el;
    if (o.sprite) {
      el = svg("g");
      el.append(svg("ellipse", { class: "sombra", rx: o.kind === "hero" ? 3.6 : 2.4, ry: o.kind === "hero" ? 1.2 : .8 }));
      el.append(svg("use", { href: `#${o.sprite}`, class: "cuerpo" }));
      if (o.tag) { const t = svg("text", { class: "tag", y: 4.6 }); t.textContent = o.tag; el.append(t); }
      if (o.color) el.setAttribute("fill", o.color);
      if (o.color) el.style.color = o.head || "#f1dcc4";
    } else {
      el = svg("circle", { r: o.r, fill: o.color });
    }
    if (o.kind && o.kind !== "hero") el.classList.add(o.kind);
    layers.agents.append(el);
    const a = { kind: "extra", speed: 30, reveal: 0, path: [], op: 0, phase: Math.random() * 6, delay: 0, ...o, el };
    agents.push(a);
    return a;
  }
  const figurante = o => makeAgent({ x: 0, y: 0, speed: 16, sprite: "figurante", andar: "normal", ...o });

  function makeCar(o) {
    const el = svg("g", { class: o.hero ? "car hero-car" : "car" });
    el.innerHTML = `<g class="carro"><rect x="-3.2" y="-1.8" width="6.4" height="3.6" rx="1.2"/><rect class="vidrio" x=".7" y="-1.4" width="1.4" height="2.8" rx=".4"/><rect class="vidrio" x="-2.4" y="-1.2" width=".9" height="2.4" rx=".3"/></g>`;
    el.setAttribute("fill", o.color);
    layers.agents.append(el);
    const a = { kind: "car", speed: 34, path: [], op: 0, heading: 0, delay: 0, reveal: 0, ...o, el };
    agents.push(a);
    return a;
  }

  function makeBus(at) {
    const el = svg("g", { class: "bus" });
    el.append(svg("ellipse", { class: "sombra", rx: 24, ry: 3.2 }));
    el.append(svg("use", { href: "#micro" }));
    layers.agents.append(el);
    const a = { kind: "bus", x: at.x, y: at.y, speed: 60, path: [], op: 0, delay: 0, reveal: 0, el };
    agents.push(a);
    return a;
  }

  const angleOf = (p, q) => Math.atan2((q.y - p.y) / .6, q.x - p.x);

  function update(dt) {
    st += dt;
    const due = script.filter(([t]) => st >= t);
    script = script.filter(([t]) => st < t);
    due.forEach(([, fn]) => fn());
    for (const e of emitters) e(dt);
    const now = performance.now() / 1000;

    for (let i = agents.length - 1; i >= 0; i--) {
      const a = agents[i];
      if (a.kind === "hero" && !a.on) a.leaving = true;
    if (a.kind === "hero" && a.on && a.inCar) a.op = 1;
      if (a.delay > 0 && !a.leaving) { a.delay -= dt; draw(a, now, false); continue; }
      let moving = false;
      if (a.arc) {
        const k = Math.min(1, (a.arc.t += dt) / a.arc.dur);
        a.x = a.arc.from.x + (a.arc.to.x - a.arc.from.x) * k;
        a.y = a.arc.from.y + (a.arc.to.y - a.arc.from.y) * k - Math.sin(Math.PI * k) * (a.arc.h ?? 26);
        if (k >= 1) {
          const bin = a.arc.bin;
          if (a.arc.short) { a.arc = null; a.el.classList.add("litter"); a.y += 3; }
          else {
            a.arc = null; a.fadeOnArrive = true;
            if (bin && bin.nivel) {
              bin.n++;
              const h = Math.min(6.8, bin.n * .45);
              bin.nivel.setAttribute("height", h.toFixed(2)); bin.nivel.setAttribute("y", (-.6 - h).toFixed(2));
              bin.el.classList.toggle("lleno", h >= 6.8);
            }
            pulse({ x: a.x, y: a.y + 7 });
          }
        }
      } else if (a.path.length) {
        const target = a.path[0];
        const dx = target.x - a.x, dy = target.y - a.y, d = Math.hypot(dx, dy);
        const wading = a.wade && inPuddle(a);
        const step = a.speed * (wading ? .45 : 1) * dt;
        if (a.kind === "car" && d > .01) {
          const h = Math.atan2(dy / .6, dx);
          let dh = h - a.heading; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
          a.heading += dh * Math.min(1, dt * 9);
        }
        moving = true;
        if (d <= step) {
          a.x = target.x; a.y = target.y;
          if (target.pausa > 0) { target.pausa -= dt; moving = false; }
          else a.path.shift();
        }
        else { a.x += dx / d * step; a.y += dy / d * step; }
        if (wading && (a.splash = (a.splash || 0) - dt) <= 0) { a.splash = .28; ripple(a, 5); }
        if (!a.path.length) {
          if (a.onArrive) { const f = a.onArrive; a.onArrive = null; f(a); }
          if (a.onEmpty && !a.path.length) a.onEmpty(a);
        }
      } else if (a.fadeOnArrive) a.leaving = true;

      a.op = a.leaving ? a.op - dt * 1.6 : Math.min(1, a.op + dt * 2);
      if (a.op <= 0 && a.leaving) {
        if (a.kind === "hero") { a.op = 0; a.el.setAttribute("opacity", "0"); continue; }
        a.el.remove(); agents.splice(i, 1); continue;
      }
      draw(a, now, moving);
      if (a.reveal && fog.style.opacity !== "0" && a.x > -10 && !a.hidden) reveal(a.x, a.y, a.reveal, .14);
    }

    // Ella maneja: su silueta viaja dentro del auto rosa.
    const d = cast.diamante;
    if (d.inCar) { d.x = d.inCar.x; d.y = d.inCar.y; if (d.inCar.reveal && fog.style.opacity !== "0") reveal(d.x, d.y, 40, .14); }

    for (let i = glows.length - 1; i >= 0; i--) {
      const g = glows[i];
      g.t += dt;
      const k = Math.min(1, g.t / g.dur);
      reveal(g.x, g.y, g.r * ease(k), .07);
      if (k >= 1) glows.splice(i, 1);
    }

    if (puddle) {
      puddle.r += (puddle.target - puddle.r) * Math.min(1, dt * .6);
      const A = puddleCenter();
      puddle.el.setAttribute("cx", A.x); puddle.el.setAttribute("cy", A.y);
      puddle.el.setAttribute("rx", Math.max(0, puddle.r).toFixed(1)); puddle.el.setAttribute("ry", Math.max(0, puddle.r * .52).toFixed(1));
      if (scene === "agua" && Math.random() < dt * 4 && puddle.r > 8) ripple({ x: A.x + gauss() * puddle.r * .5, y: A.y + gauss() * puddle.r * .22 }, 4 + Math.random() * 6);
    }
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i];
      r.t += dt;
      const k = r.t / 1.3;
      if (k >= 1) { r.el.remove(); ripples.splice(i, 1); continue; }
      r.el.setAttribute("rx", (r.max * k).toFixed(1));
      r.el.setAttribute("ry", (r.max * k * .5).toFixed(1));
      r.el.setAttribute("opacity", (1 - k).toFixed(2));
    }
    if (raining && !quiet) drawRain(dt);
    if ((sortClock -= dt) <= 0) depthSort();
  }

  // Quien está más abajo en el plano queda delante.
  let sortClock = 0;
  function depthSort() {
    sortClock = .25;
    const order = agents.slice().sort((a, b) => a.y - b.y);
    for (const a of order) layers.agents.append(a.el);
  }

  // Cada silueta camina a su manera: pesado (♠), deslizándose (♣), rebotando (♦).
  function draw(a, now, moving) {
    a.el.setAttribute("opacity", a.op.toFixed(2));
    if (a.kind === "car") {
      a.el.setAttribute("transform", `translate(${a.x.toFixed(2)} ${a.y.toFixed(2)}) scale(1 .6) rotate(${(a.heading * 180 / Math.PI).toFixed(1)})`);
      return;
    }
    if (a.kind === "bus") { a.el.setAttribute("transform", `translate(${a.x.toFixed(2)} ${a.y.toFixed(2)})`); return; }
    if (!a.sprite) { a.el.setAttribute("cx", a.x.toFixed(1)); a.el.setAttribute("cy", a.y.toFixed(1)); return; }
    a.el.classList.toggle("en-auto", !!a.inCar);
    if (a.inCar) { a.el.setAttribute("transform", `translate(${a.x.toFixed(2)} ${(a.y - 2).toFixed(2)})`); return; }
    const t = now * (a.andar === "rebota" ? 9 : a.andar === "pesado" ? 5.5 : 7) + a.phase;
    let bob = 0, rot = 0;
    if (moving) {
      const tip = a.wade && inPuddle(a);
      if (a.andar === "pesado") { bob = -Math.abs(Math.sin(t)) * .5; rot = Math.sin(t) * 5; }
      else if (a.andar === "desliza") { bob = -.2 - Math.sin(t * 2) * .15; rot = Math.sin(t * .8) * 3; }
      else if (a.andar === "rebota") { bob = -Math.abs(Math.sin(t)) * 1.1; rot = Math.sin(t) * 2; }
      else { bob = -Math.abs(Math.sin(t)) * .5; rot = Math.sin(t) * 3; }
      if (tip) { bob = -.9 - Math.abs(Math.sin(t * 1.8)) * .4; rot *= .4; }
    } else if (a.kind !== "hero") rot = Math.sin(now * .9 + a.phase) * 1.2; // respiración leve de la multitud
    a.el.setAttribute("transform", `translate(${a.x.toFixed(2)} ${a.y.toFixed(2)})`);
    a.el.querySelector(".cuerpo").setAttribute("transform", `translate(0 ${bob.toFixed(2)}) rotate(${rot.toFixed(1)})`);
  }

  function fastForward(seconds) {
    // Movimiento reducido: la escena se resuelve al instante y queda quieta.
    for (let k = 0; k < seconds * 10; k++) update(.1);
    for (const a of agents) if (!a.leaving) a.op = 1;
    update(0);
  }

  function pulse(p) {
    const el = svg("ellipse", { class: "ring", cx: p.x, cy: p.y });
    layers.puddle.append(el);
    ripples.push({ el, t: 0, max: 10 });
  }

  function ripple(p, max) {
    const el = svg("ellipse", { class: "ring", cx: p.x, cy: p.y });
    layers.puddle.append(el);
    ripples.push({ el, t: 0, max });
  }

  // ---------- Faros ----------
  function buildBeacons() {
    layers.beacons.replaceChildren();
    layers.links.replaceChildren();
    const chain = ORDER.map(id => places[id]);
    const path = svg("path", { d: "M" + chain.map(p => `${p.x} ${p.y}`).join(" L"), pathLength: "1" });
    layers.links.append(path);
    for (const id of ORDER) {
      const p = places[id], data = ESCENAS[id];
      const g = svg("g", { class: "beacon", transform: `translate(${p.x} ${p.y})` });
      g.dataset.id = id;
      g.style.setProperty("--c", data.color);
      g.innerHTML = `<g class="bk"><circle class="halo" r="16"/><circle class="core" r="6.5"/><text y="-16">${data.titulo}</text></g>`;
      layers.beacons.append(g);
    }
    updateBeacons();
  }

  function updateBeacons() {
    layers.beacons.querySelectorAll(".beacon").forEach(g => {
      g.classList.toggle("lit", lit.has(g.dataset.id));
      g.classList.toggle("active", g.dataset.id === scene);
    });
  }

  // ---------- Niebla: la luz se queda donde alguien ya pasó ----------
  function resetFog() {
    fog.width = W0 * FOG_SCALE; fog.height = H0 * FOG_SCALE;
    fctx.globalCompositeOperation = "source-over";
    fctx.fillStyle = "#05070d";
    fctx.fillRect(0, 0, fog.width, fog.height);
  }

  function reveal(x, y, r, a) {
    const X = x * FOG_SCALE, Y = y * FOG_SCALE, R = r * FOG_SCALE;
    fctx.globalCompositeOperation = "destination-out";
    const g = fctx.createRadialGradient(X, Y, 0, X, Y, R);
    g.addColorStop(0, `rgba(0,0,0,${a})`);
    g.addColorStop(.55, `rgba(0,0,0,${a * .6})`);
    g.addColorStop(1, "rgba(0,0,0,0)");
    fctx.fillStyle = g;
    fctx.beginPath(); fctx.arc(X, Y, R, 0, Math.PI * 2); fctx.fill();
  }

  // ---------- Lluvia (disponible; la película ya no la usa: el charco es de la noche) ----------
  function sizeRain() {
    rain.width = stage.clientWidth; rain.height = stage.clientHeight;
    drops = Array.from({ length: Math.round(rain.width * rain.height / 4200) }, () => newDrop(true));
  }
  function newDrop(anywhere) {
    return { x: Math.random() * (rain.width + 200) - 100, y: anywhere ? Math.random() * rain.height : -20, v: 700 + Math.random() * 500, l: 10 + Math.random() * 16 };
  }
  function drawRain(dt) {
    rctx.clearRect(0, 0, rain.width, rain.height);
    rctx.strokeStyle = "rgba(190,220,255,.35)";
    rctx.lineWidth = 1;
    rctx.beginPath();
    for (const d of drops) {
      d.y += d.v * dt; d.x -= d.v * dt * .18;
      if (d.y > rain.height) Object.assign(d, newDrop(false));
      rctx.moveTo(d.x, d.y); rctx.lineTo(d.x + d.l * .18, d.y - d.l);
    }
    rctx.stroke();
  }
  sizeRain();

  // ---------- Sprites ----------
  // Siluetas de personajes.html, escaladas para que los pies queden en (0, 0).
  function defineSprites() {
    const ojos = (y, x1, x2) =>
      `<rect x="${x1}" y="${y}" width="3.5" height="4" fill="hsl(220 15% 12%)"/><rect x="${x2}" y="${y}" width="3.5" height="4" fill="hsl(220 15% 12%)"/>`;
    const cartel = ({ id, vw, vh, alto, eje, dibujo, sombra }) => {
      const k = alto / vh;
      return `<g id="${id}"><g transform="scale(${k.toFixed(4)}) translate(${-eje} ${-vh})">
        <defs><clipPath id="${id}-der"><rect x="${eje}" y="-10" width="${vw}" height="${vh + 20}"/></clipPath></defs>
        ${dibujo}<g clip-path="url(#${id}-der)" fill="hsl(225 35% 6% / .2)">${sombra}</g></g></g>`;
    };
    const espadas = cartel({
      id: "p-espadas", vw: 70, vh: 137, alto: 11.5, eje: 35,
      dibujo: `<rect x="14" y="129" width="42" height="8" fill="hsl(25 15% 18%)"/>
        <rect x="15" y="85" width="40" height="45" fill="hsl(220 10% 30%)"/>
        <rect x="4" y="27" width="62" height="58" fill="hsl(222 14% 22%)"/>
        <path transform="translate(30.5 48) scale(.9)" fill="hsl(222 13% 34%)" d="M5 0C5 2 0 4 0 6.4 0 8.4 2.3 9 4 7.7L3.4 10H6.6L6 7.7C7.7 9 10 8.4 10 6.4 10 4 5 2 5 0Z"/>
        <rect x="27" y="21" width="16" height="7" fill="hsl(212 30% 56%)"/>
        <circle cx="35" cy="13" r="13" fill="hsl(212 30% 56%)"/>
        <path d="M22 13 A13 13 0 0 1 48 13 L48 10 Q35 6 22 10 Z" fill="hsl(222 20% 14%)"/>
        <path d="M22.4 10 A13 13 0 0 1 47.6 10 Z" fill="hsl(222 20% 14%)"/>${ojos(13, 28.5, 38)}`,
      sombra: `<rect x="14" y="129" width="42" height="8"/><rect x="15" y="85" width="40" height="45"/><rect x="4" y="27" width="62" height="58"/><rect x="27" y="21" width="16" height="7"/><circle cx="35" cy="13" r="13"/>`
    });
    const cuerpoT = "M4 60 A31 31 0 0 1 66 60 L35 150 Z";
    const treboles = cartel({
      id: "p-treboles", vw: 70, vh: 150, alto: 11.5, eje: 35,
      dibujo: `<defs><pattern id="flor-trebol" width="10" height="10" patternUnits="userSpaceOnUse">
          <circle cx="5" cy="3.4" r="1.3" fill="hsl(352 46% 40%)"/><circle cx="3.6" cy="6" r="1.3" fill="hsl(352 46% 40%)"/><circle cx="6.4" cy="6" r="1.3" fill="hsl(352 46% 40%)"/></pattern></defs>
        <path d="${cuerpoT}" fill="hsl(0 0% 15%)"/><path d="${cuerpoT}" fill="url(#flor-trebol)"/>
        <circle cx="35" cy="20" r="13" fill="hsl(24 38% 36%)"/>
        <path d="M21.5 21 A13.5 13.5 0 0 1 48.5 21 L48.5 27 Q47 15 35 13.5 Q23 15 21.5 27 Z" fill="hsl(15 25% 11%)"/>${ojos(19, 28.5, 38)}`,
      sombra: `<path d="${cuerpoT}"/><circle cx="35" cy="20" r="13.6"/>`
    });
    const rombo = "M35 28 L45 28 L56 54 L44 78 L36 78 L24 54 Z";
    const diamantes = cartel({
      id: "p-diamantes", vw: 80, vh: 110, alto: 9.5, eje: 40,
      dibujo: `<defs><clipPath id="diamantes-cabeza"><circle cx="40" cy="15" r="12"/></clipPath></defs>
        <path d="M27 76 L39 76 L33 110 Z" fill="hsl(342 28% 46%)"/><path d="M41 76 L53 76 L47 110 Z" fill="hsl(342 28% 46%)"/>
        <path d="${rombo}" fill="hsl(342 38% 62%)"/>
        <line x1="46" y1="30" x2="63" y2="54" stroke="hsl(195 14% 22%)" stroke-width="2"/>
        <rect x="55" y="52" width="19" height="13" rx="3" fill="hsl(195 16% 30%)"/>
        <path transform="translate(61.5 55.5) scale(.6)" d="M5 0L8.6 5 5 10 1.4 5Z" fill="hsl(195 14% 40%)"/>
        <rect x="36" y="24" width="8" height="6" fill="hsl(48 50% 58%)"/>
        <circle cx="28" cy="6" r="5.5" fill="hsl(28 30% 20%)"/><circle cx="40" cy="15" r="12" fill="hsl(48 50% 58%)"/>
        <g clip-path="url(#diamantes-cabeza)"><rect x="26" y="0" width="28" height="10" fill="hsl(28 30% 20%)"/><rect x="26" y="10" width="28" height="3" fill="hsl(342 38% 62%)"/></g>${ojos(16, 33.5, 43)}`,
      sombra: `<path d="M41 76 L53 76 L47 110 Z"/><path d="${rombo}"/><rect x="55" y="52" width="19" height="13" rx="3"/><rect x="36" y="24" width="8" height="6"/><circle cx="40" cy="15" r="12"/>`
    });
    // Figurante: cuerpo y cabeza simples; el color del cuerpo varía por persona.
    const figurante = `<g id="figurante"><path d="M-2.1 0 L-2.5 -4.9 Q0 -6.6 2.5 -4.9 L2.1 0 Z"/><circle cy="-7.6" r="1.75" fill="currentColor"/></g>`;
    // Micro FES Directo visto de lado, con el frente a la derecha.
    const micro = `<g id="micro">
      <rect x="-23" y="-15.5" width="46" height="13" rx="2.4" fill="#8f74e8"/>
      <rect x="-23" y="-6.2" width="46" height="3.2" fill="#6b54c4"/>
      ${Array.from({ length: 7 }, (_, i) => `<rect x="${-20.5 + i * 5.6}" y="-13.6" width="4.4" height="4.6" rx=".6" fill="#dfe8ff" opacity=".85"/>`).join("")}
      <rect x="19" y="-14" width="3.4" height="9.6" rx=".8" fill="#dfe8ff" opacity=".9"/>
      <rect x="14.2" y="-13.6" width="3.6" height="10.2" fill="#3f2f86"/>
      <rect x="-21" y="-17.6" width="16" height="2.4" rx=".6" fill="#2a1f5e"/>
      <text x="-13" y="-15.9" font-size="1.9" text-anchor="middle" fill="#ffd98a" font-family="ui-monospace, monospace" letter-spacing=".1">FES DIRECTO</text>
      <circle cx="-14" cy="-2.6" r="2.6" fill="#1a1d26"/><circle cx="14" cy="-2.6" r="2.6" fill="#1a1d26"/>
      <circle cx="-14" cy="-2.6" r="1" fill="#666b7a"/><circle cx="14" cy="-2.6" r="1" fill="#666b7a"/>
      <circle cx="22.6" cy="-5" r=".9" fill="#ffe7a0"/></g>`;
    const defs = svg("defs");
    defs.innerHTML = espadas + treboles + diamantes + figurante + micro;
    actors.prepend(defs);
  }

  // ---------- Cuatro Caminos: un escenario propio, con el estilo del plano ----------
  function buildCuatroCaminos() {
    const P = (u, v) => iso(CC, u, v);
    const pts = list => list.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const caja = (u, v, w, d, h, cls = "edificio") => {
      const b = [P(u, v), P(u + w, v), P(u + w, v + d), P(u, v + d)];
      const up = p => ({ x: p.x, y: p.y - h });
      return `<g class="${cls}"><polygon class="izq" points="${pts([b[0], b[1], up(b[1]), up(b[0])])}"/>
        <polygon class="der" points="${pts([b[1], b[2], up(b[2]), up(b[1])])}"/>
        <polygon class="techo" points="${pts(b.map(up))}"/></g>`;
    };
    const losa = (u, v, w, d, cls) => `<polygon class="${cls}" points="${pts([P(u, v), P(u + w, v), P(u + w, v + d), P(u, v + d)])}"/>`;
    const carretera = [P(60, -420), ...ruta().slice(0, -1), campusBay()];
    const lineas = carretera.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    let html = "";
    html += losa(-170, -160, 360, 470, "suelo");
    html += losa(-150, -150, 120, 120, "verde") + losa(110, 170, 70, 120, "verde") + losa(-150, 200, 60, 90, "verde");
    html += `<polyline class="camino" points="${lineas}"/><polyline class="camino-linea" points="${lineas}"/>`;
    html += losa(30, 10, 14, 80, "anden");
    html += losa(-30, -4, 58, 56, "espera");
    // Vallas de la fila en serpentina.
    for (let r = 1; r < 8; r++) { const u = 20 - r * 6 + 3, [v0, v1] = r % 2 ? [48, 8] : [40, 0]; html += `<line class="valla" x1="${P(u, v0).x}" y1="${P(u, v0).y}" x2="${P(u, v1).x}" y2="${P(u, v1).y}"/>`; }
    html += caja(34, 2, 6, 92, 1.5, "marquesina-base");
    // Marquesina del andén: techo sobre postes.
    for (let v = 8; v <= 92; v += 21) html += `<line class="poste" x1="${P(37, v).x}" y1="${P(37, v).y}" x2="${P(37, v).x}" y2="${P(37, v).y - 13}"/>`;
    html += `<polygon class="marquesina" points="${pts([P(24, 0), P(46, 0), P(46, 96), P(24, 96)].map(p => ({ x: p.x, y: p.y - 13 })))}"/>`;
    html += caja(-66, 98, 26, 24, 9, "metro") + `<polygon class="boca" points="${pts([P(-40, 102), P(-40, 116), { x: P(-40, 116).x, y: P(-40, 116).y - 6 }, { x: P(-40, 102).x, y: P(-40, 102).y - 6 }])}"/>`;
    for (const [u, v, w, d, h] of [[-160, 40, 60, 70, 34], [-150, -100, 70, 50, 22], [-40, -150, 60, 60, 46], [-40, 180, 50, 60, 28], [120, -120, 50, 80, 30], [120, 40, 46, 60, 20], [-150, 300, 70, 60, 40], [40, 310, 60, 50, 24]])
      html += caja(u, v, w, d, h);
    for (let v = -100; v <= 300; v += 50) {
      const p = P(84, v);
      html += `<line class="poste" x1="${p.x}" y1="${p.y}" x2="${p.x}" y2="${p.y - 16}"/><circle class="farol" cx="${p.x}" cy="${p.y - 16}" r="2.4"/>`;
    }
    const lab = P(-53, 110);
    html += `<text class="lugar" x="${lab.x}" y="${lab.y - 24}">Metro Cuatro Caminos</text>`;
    setCC.innerHTML = html;
  }

  // ---------- Juego: en la escena final, tocar el mapa trae a alguien más ----------
  stage.addEventListener("click", event => {
    if (quiet || scene !== "todos" && scene !== "creditos") return;
    const rect = stage.getBoundingClientRect();
    const x = (event.clientX - rect.left - cam.tx) / cam.s;
    const y = (event.clientY - rect.top - cam.ty) / cam.s;
    const start = pick(entradasPeatonales);
    const a = figurante({ ...start, color: "#fff6dc", speed: 60 });
    a.el.classList.add("guest");
    a.path = curve(start, { x, y });
    pulse({ x, y });
  });

  // ---------- Modo presentación: flechas, espacio y F ----------
  addEventListener("keydown", event => {
    if (event.defaultPrevented || event.target.closest?.("#contenido")) return;
    if (event.target.closest?.("input, textarea, select, button, a, summary") && event.key !== "Escape") return;
    const rect = film.getBoundingClientRect();
    if (rect.bottom < innerHeight * .5 || rect.top > innerHeight * .5) return;
    const beats = [...film.querySelectorAll(".beat")];
    const i = beats.findIndex(b => b.dataset.escena === scene);
    const next = ["ArrowRight", "ArrowDown", "PageDown", " "].includes(event.key);
    const prev = ["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key);
    if (next || prev) {
      event.preventDefault();
      if (event.repeat) return;
      const j = Math.max(0, Math.min(beats.length - 1, i + (next ? 1 : -1)));
      if (next && i === beats.length - 1) document.querySelector("#contenido")?.scrollIntoView({ behavior: quiet ? "auto" : "smooth" });
      else goTo(beats[j]);
    }
    if (event.key === "f" || event.key === "F") {
      if (document.fullscreenElement) document.exitFullscreen?.();
      else document.documentElement.requestFullscreen?.().catch(() => {});
    }
  });

  // ---------- Bucle: solo corre mientras la película está en pantalla ----------
  new IntersectionObserver(([e]) => {
    running = e.isIntersecting;
    if (running) { last = performance.now(); requestAnimationFrame(loop); }
  }).observe(film);

  function loop(now) {
    if (!running) return;
    const dt = Math.max(0, Math.min(.05, (now - last) / 1000));
    last = now;
    if (!quiet) { update(dt); frame(false, dt); }
    requestAnimationFrame(loop);
  }

  // Ganchos para revisar la película desde la consola o una prueba automática.
  window.__pelicula = { escena: () => scene, avanzar: s => { update(s); frame(true); }, entrar: name => enter(name) };

  function ease(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) / 1.5; }
})();
