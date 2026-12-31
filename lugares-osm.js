// Playas, ríos, restaurantes, hoteles, sitios históricos y paradas de todo el país,
// descargados de OpenStreetMap (© colaboradores de OpenStreetMap, licencia ODbL) al usar cada filtro.
(() => {
  const SERVIDORES = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];
  const TIPOS = {
    playas: { nombre: "Playa", icono: "🏖️", color: "#0284c7", q: ['nwr["natural"="beach"]["name"]'] },
    rios: { nombre: "Río o cascada", icono: "💧", color: "#0891b2", q: ['way["waterway"="river"]["name"]', 'nwr["waterway"="waterfall"]["name"]'] },
    restaurantes: { nombre: "Restaurante", icono: "🍽️", color: "#ea580c", q: ['nwr["amenity"="restaurant"]["name"]'] },
    hoteles: { nombre: "Hotel", icono: "🏨", color: "#7c3aed", q: ['nwr["tourism"~"^(hotel|guest_house|hostel|apartment)$"]["name"]', 'nwr["leisure"="resort"]["name"]'] },
    historicos: { nombre: "Lugar histórico", icono: "🏛️", color: "#92400e", q: ['nwr["historic"]["name"]', 'nwr["tourism"="museum"]["name"]'] },
    parques: { nombre: "Parque", icono: "🌿", color: "#15803d", q: ['nwr["leisure"~"^(park|nature_reserve)$"]["name"]', 'nwr["boundary"="national_park"]["name"]'] },
    montanas: { nombre: "Montaña", icono: "⛰️", color: "#4d7c0f", q: ['node["natural"="peak"]["name"]'] },
    paradas: { nombre: "Parada de autobús", icono: "🚌", color: "#dc2626", q: ['nwr["amenity"="bus_station"]', 'node["highway"="bus_stop"]["name"]'] },
  };
  const listas = {};
  const cargando = {};
  let provincias = null;

  const avisar_ = (t) => { try { avisar(t); } catch {} };

  function dentro(lng, lat, anillo) {
    let si = false;
    for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
      const [x1, y1] = anillo[i], [x2, y2] = anillo[j];
      if ((y1 > lat) !== (y2 > lat) && lng < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) si = !si;
    }
    return si;
  }
  function provinciaDe(lng, lat) {
    for (const f of provincias || []) {
      const g = f.geometry;
      const poligonos = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
      if (poligonos.some((p) => dentro(lng, lat, p[0]))) return (PROVINCIAS.find((x) => x.c === f.properties.c) || {}).nombre || "";
    }
    return "";
  }

  async function descargar(tipo) {
    const clave = "osm-v1-" + tipo;
    let guardado = null;
    try { guardado = JSON.parse(localStorage.getItem(clave)); } catch {}
    if (guardado && Date.now() - guardado.t < 7 * 86400000) return guardado.l;
    const consulta = `[out:json][timeout:90];area["ISO3166-1"="DO"]["admin_level"="2"]->.rd;(${TIPOS[tipo].q.map((q) => q + "(area.rd);").join("")});out center tags;`;
    for (const url of SERVIDORES) {
      try {
        const r = await fetch(url, { method: "POST", body: new URLSearchParams({ data: consulta }), signal: AbortSignal.timeout(100000) });
        if (!r.ok) throw new Error(r.status);
        const j = await r.json();
        const vistos = new Set();
        const lista = [];
        for (const e of j.elements) {
          const lat = e.lat ?? e.center?.lat, lng = e.lon ?? e.center?.lon;
          if (lat == null) continue;
          const t = e.tags || {};
          const nombre = t.name || t.operator || "Parada sin nombre registrado";
          const provincia = provinciaDe(lng, lat);
          // un río viene partido en muchos tramos: se deja uno por provincia
          const id = tipo === "rios" ? nombre + provincia : nombre + lat.toFixed(3) + lng.toFixed(3);
          if (vistos.has(id)) continue;
          vistos.add(id);
          lista.push({ nombre, lat, lng, provincia, tel: t.phone || t["contact:phone"] || "" });
        }
        if (!lista.length && j.remark) throw new Error(j.remark);
        try { localStorage.setItem(clave, JSON.stringify({ t: Date.now(), l: lista })); } catch {}
        return lista;
      } catch {}
    }
    if (guardado) return guardado.l;
    throw new Error("sin conexión con OpenStreetMap");
  }

  function cargar(tipo) {
    if (listas[tipo]) return Promise.resolve();
    cargando[tipo] ||= (async () => {
      if (!provincias) provincias = await fetch("provincias.geojson").then((r) => r.json()).then((d) => d.features).catch(() => []);
      listas[tipo] = (await descargar(tipo)).map((x) => ({ ...x, clave: tipo, tipo: TIPOS[tipo].nombre, icono: TIPOS[tipo].icono, color: TIPOS[tipo].color }));
    })().finally(() => { delete cargando[tipo]; });
    return cargando[tipo];
  }

  // Etiqueta tipo «anuncio» (punto + nombre) sin agrupar en números: donde no cabe el nombre queda el punto
  function pastilla() {
    const c = document.createElement("canvas");
    c.width = c.height = 48;
    const x = c.getContext("2d");
    x.fillStyle = "rgba(15,23,42,.92)";
    x.strokeStyle = "rgba(255,255,255,.35)";
    x.lineWidth = 2;
    x.beginPath();
    x.roundRect(2, 2, 44, 44, 22);
    x.fill();
    x.stroke();
    mapa.addImage("pastilla", x.getImageData(0, 0, 48, 48), { pixelRatio: 2, stretchX: [[23, 25]], stretchY: [[23, 25]], content: [16, 10, 32, 38] });
  }

  function capas() {
    if (mapa.getSource("osm")) return true;
    if (!mapa.getSource("satelite")) return false; // el mapa todavía no está listo
    pastilla();
    mapa.addSource("osm", { type: "geojson", data: { type: "FeatureCollection", features: [] },
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' });
    mapa.addLayer({ id: "osm-puntos", type: "circle", source: "osm",
      paint: { "circle-color": ["get", "color"], "circle-radius": 6, "circle-stroke-width": 1.5, "circle-stroke-color": "#fff" } });
    mapa.addLayer({ id: "osm-nombres", type: "symbol", source: "osm",
      layout: { "text-field": ["get", "etiqueta"], "text-font": ["Noto Sans Bold"], "text-size": 11.5, "text-max-width": 14,
        "icon-image": "pastilla", "icon-text-fit": "both", "text-variable-anchor": ["bottom", "top", "left", "right"], "text-radial-offset": 1.3 },
      paint: { "text-color": "#fff" } });
    for (const capa of ["osm-puntos", "osm-nombres"]) {
      mapa.on("click", capa, (e) => { const p = e.features[0].properties; tarjeta({ ...p, lat: Number(p.lat), lng: Number(p.lng) }); });
    }
    return true;
  }

  function pintar(puntos) {
    if (typeof mapa === "undefined" || !mapa) return;
    if (!capas()) { if (puntos.length) setTimeout(() => pintar(puntos), 700); return; }
    document.getElementById("mapa").classList.toggle("con-lugares", puntos.length > 0);
    mapa.getSource("osm").setData({ type: "FeatureCollection", features: puntos.map((p) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lng, p.lat] }, properties: { ...p, etiqueta: p.nombre } })) });
  }

  function encuadrar(puntos) {
    if (!puntos.length) return;
    const caja = new maplibregl.LngLatBounds();
    for (const p of puntos) caja.extend([p.lng, p.lat]);
    mapa.fitBounds(caja, { padding: { top: 170, bottom: 120, left: 50, right: 50 }, maxZoom: 13, duration: 800 });
  }

  // Lugares de una categoría (de una provincia o de todo el país): primero los del catálogo con ficha propia
  async function lugaresDe(tipo, provincia) {
    const c = provincia ? (PROVINCIAS.find((p) => p.nombre === provincia) || {}).c : 0;
    const propios = (window.CATALOGO_RD || []).filter((d) => d.cat === tipo && (!c || d.c === c))
      .map((d) => ({ nombre: d.nombre, lat: d.lat, lng: d.lng, id: d.id, provincia: (PROVINCIAS.find((p) => p.c === d.c) || {}).nombre || "", tipo: TIPOS[tipo].nombre, icono: TIPOS[tipo].icono, color: TIPOS[tipo].color }));
    let fallo = false;
    try { await cargar(tipo); } catch { fallo = true; }
    const otros = (listas[tipo] || []).filter((x) => (!provincia || x.provincia === provincia) && !propios.some((p) => sinTildes(p.nombre) === sinTildes(x.nombre)))
      .sort((x, y) => x.nombre.localeCompare(y.nombre, "es"));
    return { lista: [...propios, ...otros], fallo };
  }

  function verEnMapa(lista) {
    try { cerrarFicha(true); } catch {}
    mostrarVista("vMapa");
    document.getElementById("tarjetaMapa").hidden = true;
    pintar(lista);
    encuadrar(lista);
  }

  function irA(p) {
    try { cerrarFicha(true); } catch {}
    mostrarVista("vMapa");
    pintar([p]);
    mapa.easeTo({ center: [p.lng, p.lat], zoom: 14, duration: 800 });
    tarjeta(p);
  }

  const nodo = (tag, texto = "", clase = "") => { const e = document.createElement(tag); e.textContent = texto; if (clase) e.className = clase; return e; };
  const boton = (texto, accion, clase) => { const b = nodo("button", texto, clase); b.type = "button"; b.onclick = accion; return b; };

  function fila(p) {
    const f = nodo("div", "", "lugar-fila");
    const nombre = boton("", () => irA(p), "lugar-nombre");
    nombre.append(nodo("strong", p.nombre), nodo("small", [p.provincia, p.tel].filter(Boolean).join(" · ")));
    const ir = nodo("a", "Cómo llegar", "lugar-ir");
    ir.href = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
    ir.target = "_blank";
    ir.rel = "noopener";
    f.append(nombre, ir);
    return f;
  }

  // Rellena una caja con la lista (por tandas para no trabar el teléfono)
  async function llenar(caja, tipo, provincia) {
    const turno = `${tipo}|${provincia}`;
    caja.dataset.turno = turno;
    caja.replaceChildren(nodo("p", "Cargando…", "nota"));
    const { lista, fallo } = await lugaresDe(tipo, provincia);
    if (caja.dataset.turno !== turno) return;
    caja.replaceChildren();
    if (fallo) caja.append(nodo("p", "No se pudo cargar la lista completa de OpenStreetMap.", "nota"), boton("Reintentar", () => llenar(caja, tipo, provincia), "lugar-mapa"));
    if (!lista.length) { if (!fallo) caja.append(nodo("p", "No hay ninguno registrado todavía.", "nota")); return; }
    caja.append(boton(`🗺️ Ver ${lista.length === 1 ? "en" : `los ${lista.length} en`} el mapa`, () => verEnMapa(lista), "lugar-mapa"));
    let hasta = 0;
    const mas = boton("Ver más", () => tanda(), "lugar-mapa");
    function tanda() {
      mas.remove();
      caja.append(...lista.slice(hasta, hasta + 60).map(fila));
      hasta += 60;
      if (hasta < lista.length) caja.append(mas);
    }
    tanda();
  }

  // Renglones que aparecen en la ficha al tocar una provincia
  function renglones(c) {
    const provincia = (PROVINCIAS.find((p) => p.c === c) || {}).nombre;
    const caja = nodo("div", "", "renglones");
    caja.append(nodo("h4", "Qué hay en esta provincia"));
    for (const [tipo, titulo] of [["playas", "Playas"], ["hoteles", "Hoteles"], ["restaurantes", "Restaurantes"], ["rios", "Ríos y cascadas"], ["historicos", "Lugares históricos"], ["parques", "Parques"], ["montanas", "Montañas"], ["paradas", "Paradas de autobús"]]) {
      const d = nodo("details");
      const lista = nodo("div");
      d.append(nodo("summary", `${TIPOS[tipo].icono} ${titulo}`), lista);
      d.ontoggle = () => { if (d.open && !lista.dataset.turno) llenar(lista, tipo, provincia); };
      caja.append(d);
    }
    return caja;
  }

  // Apartado «Hoteles»
  function hoteles() {
    const sel = document.getElementById("htProvincia");
    if (!sel.options.length) {
      sel.append(new Option("Todo el país", ""), ...[...PROVINCIAS].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")).map((p) => new Option(p.nombre, p.nombre)));
      sel.onchange = () => llenar(document.getElementById("htLista"), "hoteles", sel.value);
      sel.onchange();
    }
  }
  document.addEventListener("click", (e) => { if (e.target.closest('[data-vista="vHoteles"]')) hoteles(); });

  function tarjeta(p) {
    const t = document.getElementById("tarjetaMapa");
    const cerrar = nodo("button", "×", "tm-cerrar");
    cerrar.type = "button";
    cerrar.setAttribute("aria-label", "Cerrar información del lugar");
    cerrar.onclick = (e) => { e.stopPropagation(); t.hidden = true; };
    const ir = nodo("a", "Cómo llegar", "tm-ver osm-ir");
    ir.href = `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
    ir.target = "_blank";
    ir.rel = "noopener";
    const botones = nodo("div", "", "tm-botones");
    botones.append(ir);
    if (p.tel) { const l = nodo("a", "Llamar", "tm-centrar osm-ir"); l.href = "tel:" + p.tel; botones.append(l); }
    t.replaceChildren(cerrar, nodo("div", `${p.icono} ${p.tipo}`, "tm-cat"), nodo("h3", p.nombre, "tm-nombre"),
      nodo("div", p.provincia, "tm-meta"), nodo("p", p.id ? "" : "Dato de OpenStreetMap: confirma antes de ir.", "tm-desc"), botones);
    // el clic del mapa cierra la tarjeta en el mismo toque: se muestra justo después
    setTimeout(() => { t.hidden = false; }, 0);
  }

  const sinTildes = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  window.LugaresOSM = {
    renglones,
    buscar: (q) => { const n = sinTildes(q.trim()); return n.length < 2 ? [] : Object.values(listas).flat().filter((x) => sinTildes(x.nombre).includes(n)); },
    ir: irA,
    todas: async (tipo) => { const { lista, fallo } = await lugaresDe(tipo, ""); avisar_(fallo ? "No se pudieron cargar todas. Vuelve a intentarlo." : ""); verEnMapa(lista); },
    limpiar: () => { if (typeof mapa !== "undefined" && mapa && mapa.getSource("osm")) pintar([]); },
    paradas: async (provincia) => verEnMapa((await lugaresDe("paradas", provincia)).lista),
  };
})();
