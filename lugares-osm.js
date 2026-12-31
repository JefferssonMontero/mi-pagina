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
  let actual = "";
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

  function capas() {
    if (mapa.getSource("osm")) return true;
    if (!mapa.getSource("satelite")) return false; // el mapa todavía no está listo
    mapa.addSource("osm", { type: "geojson", data: { type: "FeatureCollection", features: [] }, cluster: true, clusterRadius: 45, clusterMaxZoom: 12,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' });
    mapa.addLayer({ id: "osm-grupos", type: "circle", source: "osm", filter: ["has", "point_count"],
      paint: { "circle-color": "#0f172a", "circle-opacity": 0.85, "circle-radius": ["step", ["get", "point_count"], 14, 50, 19, 300, 24], "circle-stroke-width": 2, "circle-stroke-color": "#fff" } });
    mapa.addLayer({ id: "osm-cuenta", type: "symbol", source: "osm", filter: ["has", "point_count"],
      layout: { "text-field": ["get", "point_count_abbreviated"], "text-font": ["Noto Sans Regular"], "text-size": 12, "text-allow-overlap": true }, paint: { "text-color": "#fff" } });
    mapa.addLayer({ id: "osm-puntos", type: "circle", source: "osm", filter: ["!", ["has", "point_count"]],
      paint: { "circle-color": ["get", "color"], "circle-radius": 8, "circle-stroke-width": 2, "circle-stroke-color": "#fff" } });
    mapa.addLayer({ id: "osm-nombres", type: "symbol", source: "osm", minzoom: 11, filter: ["!", ["has", "point_count"]],
      layout: { "text-field": ["get", "nombre"], "text-font": ["Noto Sans Regular"], "text-size": 11.5, "text-offset": [0, 1.3], "text-anchor": "top" },
      paint: { "text-color": "#0f172a", "text-halo-color": "#fff", "text-halo-width": 1.5 } });
    mapa.on("click", "osm-puntos", (e) => { const p = e.features[0].properties; tarjeta({ ...p, lat: Number(p.lat), lng: Number(p.lng) }); });
    mapa.on("click", "osm-grupos", (e) => mapa.easeTo({ center: e.features[0].geometry.coordinates, zoom: mapa.getZoom() + 2 }));
    return true;
  }

  function pintar(puntos) {
    if (typeof mapa === "undefined" || !mapa) return;
    if (!capas()) { if (puntos.length) setTimeout(() => pintar(puntos), 700); return; }
    mapa.getSource("osm").setData({ type: "FeatureCollection", features: puntos.map((p) => ({ type: "Feature", geometry: { type: "Point", coordinates: [p.lng, p.lat] }, properties: p })) });
  }

  function tarjeta(p) {
    const t = document.getElementById("tarjetaMapa");
    const nodo = (tag, texto, clase) => { const e = document.createElement(tag); e.textContent = texto; if (clase) e.className = clase; return e; };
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
      nodo("div", p.provincia, "tm-meta"), nodo("p", "Dato de OpenStreetMap: confirma antes de ir.", "tm-desc"), botones);
    // el clic del mapa cierra la tarjeta en el mismo toque: se muestra justo después
    setTimeout(() => { t.hidden = false; }, 0);
  }

  async function mostrar(cat) {
    actual = cat;
    const pedidos = cat === "todas" ? Object.keys(TIPOS) : TIPOS[cat] ? [cat] : [];
    pintar(pedidos.flatMap((k) => listas[k] || []));
    if (cat === "paradas") expresos(true); else expresos(false);
    const faltan = pedidos.filter((k) => !listas[k]);
    if (!faltan.length) return;
    avisar_("Cargando lugares de todo el país…");
    let fallo = false;
    // de uno en uno para no saturar el servidor público
    for (const k of faltan) {
      try { await cargar(k); } catch { fallo = true; }
      if (actual !== cat) return;
      pintar(pedidos.flatMap((x) => listas[x] || []));
    }
    if (fallo) avisar_("No se pudieron cargar todos los lugares. Vuelve a tocar el filtro en un momento.");
  }

  // Lista de expresos y terminales con datos propios (transporte.json)
  function expresos(ver) {
    let caja = document.getElementById("listaExpresos");
    if (!ver) { if (caja) caja.hidden = true; return; }
    if (caja) { caja.hidden = false; return; }
    caja = document.createElement("details");
    caja.id = "listaExpresos";
    caja.innerHTML = "<summary>🚌 Expresos y terminales</summary><div></div>";
    document.querySelector(".mapa-panel").append(caja);
    fetch("transporte.json?v=19").then((r) => r.json()).then((d) => {
      for (const t of Object.values(d.terminales)) {
        const a = document.createElement("a");
        a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(t.lat ? `${t.lat},${t.lng}` : `${t.empresa}, ${t.direccion}`);
        a.target = "_blank";
        a.rel = "noopener";
        const b = document.createElement("strong");
        b.textContent = t.empresa;
        const s = document.createElement("small");
        s.textContent = `${t.direccion}${t.telefono ? " · " + t.telefono : ""}`;
        a.append(b, s);
        caja.lastElementChild.append(a);
      }
    }).catch(() => {});
  }

  const sinTildes = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  window.LugaresOSM = {
    mostrar,
    buscar: (q) => { const n = sinTildes(q.trim()); return n.length < 2 ? [] : Object.values(listas).flat().filter((x) => sinTildes(x.nombre).includes(n)); },
    ir: (p) => { pintar([p]); mapa.easeTo({ center: [p.lng, p.lat], zoom: 14, duration: 800 }); tarjeta(p); },
  };
})();
