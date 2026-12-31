/* =========================================================
   Anndando · Capa de descubrimiento visual
   Reutiliza app.js (mapa RD, provincias, Supabase, reacciones,
   historias, modales propios) sin modificar su lógica.
   ========================================================= */
(() => {
  "use strict";

  const el = (id) => document.getElementById(id);
  const CATS = Array.isArray(window.CATEGORIAS_RD) ? window.CATEGORIAS_RD : [];
  const DESTINOS = Array.isArray(window.CATALOGO_RD) ? window.CATALOGO_RD : [];
  const PUNTO_REF = { lng: -69.9312, lat: 18.4861 }; // Santo Domingo (punto de partida principal)
  const ISLA_RD = [[-72.15, 17.38], [-68.15, 20.06]];
  const BOUNDS_RD = [[-72.6, 16.9], [-67.65, 20.55]];
  const TILE_STYLE = "https://tiles.openfreemap.org/styles/liberty";

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  const norm = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const catInfo = (id) => CATS.find((c) => c.id === id) || CATS[0] || { id: "playas", nombre: "Destino", color: "#0284c7", icono: "🌴" };
  const provInfo = (c) => (typeof PROVINCIAS !== "undefined" ? PROVINCIAS.find((p) => p.c === c) : null);
  const provNombreDe = (l) => {
    let c = l.c;
    try { c = provinciaDe(l.lng, l.lat) || l.c; } catch {}
    const p = provInfo(c);
    return { c, nombre: p ? p.nombre : "República Dominicana", icono: p ? p.icono : "🌴" };
  };
  const destinoPorId = (id) => DESTINOS.find((d) => d.id === id) || null;
  const leerJSON = (k, def) => { try { const v = JSON.parse(localStorage.getItem(k) || ""); return v ?? def; } catch { return def; } };
  const escribirJSON = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const avisoSeguro = (t) => { try { avisar(t); } catch {} };

  const SVG_BASE = (contenido, extra = "") =>
    `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" ${extra}>${contenido}</svg>`;

  const ICONOS_CAT = {
    todas: SVG_BASE('<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>'),
    playas: SVG_BASE('<circle cx="16.5" cy="6.5" r="2.8"/><path d="M2.5 17c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0M2.5 20.5c2-1.8 4-1.8 6 0s4 1.8 6 0 4-1.8 6 0"/><path d="M4 14c2.5-4.5 7.5-5.5 11-2"/>'),
    montanas: SVG_BASE('<path d="m3 19 6.5-11 4 6.5 2.5-4L21 19z"/><path d="m8.2 11 1.8 2 1.5-1.2"/>'),
    rios: SVG_BASE('<path d="M12 3s5.5 6.2 5.5 10.2a5.5 5.5 0 0 1-11 0C6.5 9.2 12 3 12 3z"/><path d="M9.5 13.5a2.5 2.5 0 0 0 2.5 2.5"/>'),
    restaurantes: SVG_BASE('<path d="M6 3v7M3.5 3v4.5a2.5 2.5 0 0 0 5 0V3M6 10v11"/><path d="M17.5 3c-2 2-2.5 5-2.5 8h4v10"/>'),
    parques: SVG_BASE('<path d="M12 3 6 12h3l-4 6h14l-4-6h3z"/><path d="M12 18v3.5"/>'),
    historicos: SVG_BASE('<path d="M3 20h18M4.5 17h15M5.5 10v7M10 10v7M14 10v7M18.5 10v7M3 10h18L12 3.5z"/>'),
    aventuras: SVG_BASE('<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2.2 5.4-5.4 2.2 2.2-5.4z"/>'),
  };
  const svgCat = (id) => ICONOS_CAT[id] || ICONOS_CAT.todas;
  const ICON_PIN = SVG_BASE('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.2"/>');
  const ICON_HEART = SVG_BASE('<path d="M12 20.5s-7.5-4.7-7.5-10.5A4.5 4.5 0 0 1 12 6.8a4.5 4.5 0 0 1 7.5 3.2c0 5.8-7.5 10.5-7.5 10.5z"/>');
  const ICON_SHARE = SVG_BASE('<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="m8.2 10.8 7.6-4.5M8.2 13.2l7.6 4.5"/>');
  const ICON_CAMERA = SVG_BASE('<rect x="3.5" y="5" width="17" height="15" rx="3"/><circle cx="12" cy="12.5" r="3.5"/><path d="M8.5 5 10 2.8h4L15.5 5"/>');

  // ---------- Favoritos ----------
  const CLAVE_FAV = "anndando_favoritos";
  const favSet = () => new Set((leerJSON(CLAVE_FAV, []) || []).filter((x) => typeof x === "string"));
  const esFav = (id) => favSet().has(id);

  function alternarFav(id) {
    const s = favSet();
    const poner = !s.has(id);
    if (poner) s.add(id); else s.delete(id);
    escribirJSON(CLAVE_FAV, [...s]);
    sincronizarBotonesFav(id);
    actualizarStatsFav();
    if (vistaActual === "vPerfil") renderPerfilGuardados();
    if (estadoExplorar.favs && vistaActual === "vExplorar") renderExplorar();
    if (estadoMapa.guardados && vistaActual === "vMapa") {
      aplicarFiltrosMapa();
      if (estadoMapa.seleccion && !s.has(estadoMapa.seleccion.id)) cerrarTarjetaMapa();
    }
    avisoSeguro(poner ? "Guardado en tus favoritos ♥" : "Quitado de tus favoritos");
  }

  function sincronizarBotonesFav(id) {
    const activo = esFav(id);
    const lista = id ? document.querySelectorAll(`[data-fav-id="${CSS.escape(id)}"]`) : document.querySelectorAll("[data-fav-id]");
    for (const b of lista) {
      b.setAttribute("aria-pressed", String(activo));
      b.classList.toggle("guardado", activo);
      const texto = b.querySelector("[data-fav-texto]");
      if (texto) texto.textContent = activo ? "Guardado" : "Guardar en favoritos";
    }
  }

  function actualizarStatsFav() {
    const n = favSet().size;
    const s = el("statFavoritos");
    if (s) s.textContent = String(n);
    const pf = el("perfilFavTexto");
    if (pf) pf.textContent = n ? `${n} ${n === 1 ? "lugar guardado" : "lugares guardados"}` : "Tus favoritos en un solo sitio";
  }

  // ---------- Valoraciones y opiniones ----------
  const CLAVE_OP = "anndando_opiniones";
  const CLAVE_UTIL = "anndando_utiles";
  const leerOpUsuario = (id) => {
    const todo = leerJSON(CLAVE_OP, {}) || {};
    return Array.isArray(todo[id]) ? todo[id] : [];
  };
  const leerUtiles = () => new Set(leerJSON(CLAVE_UTIL, []) || []);

  // Solo opiniones escritas de verdad (se guardan en este teléfono)
  function datosValoracion(l) {
    const propias = leerOpUsuario(l.id);
    const estrellas = (o) => Math.min(5, Math.max(1, Math.round(o.estrellas || 5)));
    const total = propias.length;
    const prom = total ? propias.reduce((a, o) => a + estrellas(o), 0) / total : 0;
    const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    for (const o of propias) dist[estrellas(o)]++;
    return { prom, total, dist, opiniones: propias.map((o) => ({ ...o, propia: true })), nPropias: total };
  }

  const resumenValoracion = (v) => v.total
    ? `<span class="estrellas-amarillas">★</span> <strong>${v.prom.toFixed(1)}</strong> (${v.total} ${v.total === 1 ? "opinión tuya" : "opiniones tuyas"})`
    : "Aún sin opiniones";

  const estrellasTexto = (n) => "★".repeat(Math.round(n)) + "☆".repeat(Math.max(0, 5 - Math.round(n)));

  function fechaLegible(f) {
    if (!f) return "Sin fecha";
    const d = new Date(String(f).slice(0, 10) + "T12:00:00");
    if (isNaN(d)) return String(f);
    return d.toLocaleDateString("es-DO", { day: "numeric", month: "short", year: "numeric" });
  }

  function fechaCorta(f) {
    if (!f) return "";
    const d = new Date(String(f).slice(0, 10) + "T12:00:00");
    if (isNaN(d)) return String(f);
    return d.toLocaleDateString("es-DO", { day: "numeric", month: "long", year: "numeric" });
  }

  // ---------- Carga de imágenes con fallback y ahorro de datos ----------
  const ANCHOS_OK = ["330", "500", "960", "1280"];
  function candidatasFoto(foto, modo = "mini") {
    if (!foto) return [];
    if (typeof foto === "string") return [foto];
    const mini = foto.mini || foto.grande;
    const grande = foto.grande || foto.mini;
    const lista = [];
    const ancho = (url, w) => (url && /\/(\d+)px-/.test(url) && ANCHOS_OK.includes(w) ? url.replace(/\/(\d+)px-/, `/${w}px-`) : null);
    const original = (url) => {
      if (!url || !url.includes("/thumb/")) return null;
      const sinThumb = url.replace("/thumb/", "/");
      return sinThumb.replace(/\/\d+px-[^/]+$/, "");
    };
    if (modo === "grande") {
      lista.push(grande, ancho(grande, "960"), ancho(grande, "1280"), mini, original(grande));
    } else {
      lista.push(mini, ancho(grande || mini, "330"), grande, ancho(grande, "960"), original(grande));
    }
    return [...new Set(lista.filter(Boolean))];
  }

  function montarImagen(caja, foto, { eager = false, emoji = "🏖️", etiqueta = "", modo = "mini" } = {}) {
    if (!caja || caja.dataset.montada === "1") return;
    caja.dataset.montada = "1";
    caja.classList.add("foto-caja");
    caja.replaceChildren();
    const urls = candidatasFoto(foto, modo);
    const img = document.createElement("img");
    img.alt = (foto && typeof foto === "object" && foto.alt) || etiqueta || "Foto del lugar";
    img.decoding = "async";
    img.loading = eager ? "eager" : "lazy";
    if (eager && "fetchPriority" in img) img.fetchPriority = "high";
    caja.append(img);
    let i = 0;
    let reintentoHecho = false;
    let token = 0;

    const fallarDefinitivo = () => {
      if (!caja.isConnected) return;
      img.style.opacity = "0";
      if (!caja.querySelector(".foto-fallo")) {
        const f = document.createElement("div");
        f.className = "foto-fallo";
        f.setAttribute("aria-hidden", "true");
        f.innerHTML = `<span>${esc(emoji)}</span>${etiqueta ? `<small>${esc(etiqueta.slice(0, 26))}</small>` : ""}`;
        caja.append(f);
      }
    };

    const intentar = () => {
      const miToken = ++token;
      if (i >= urls.length) {
        // Último intento suave tras 2.6s por si hubo límite temporal de peticiones
        if (!reintentoHecho && urls.length && caja.isConnected) {
          reintentoHecho = true;
          setTimeout(() => {
            if (!img.classList.contains("cargada") && caja.isConnected) { i = 0; intentar(); }
          }, 2600);
          return;
        }
        fallarDefinitivo();
        return;
      }
      img.src = urls[i++];
    };

    img.addEventListener("load", () => {
      if (!img.currentSrc && !img.src) return;
      img.classList.add("cargada");
      img.style.opacity = "";
      const f = caja.querySelector(".foto-fallo");
      if (f) f.remove();
    });
    img.addEventListener("error", () => {
      setTimeout(() => { if (caja.isConnected || img.complete) intentar(); }, 260);
    });
    if (!urls.length) fallarDefinitivo();
    else intentar();
  }

  function hidratarFotos(root = document) {
    for (const caja of root.querySelectorAll("[data-foto-lugar]")) {
      if (caja.dataset.montada === "1") continue;
      const l = destinoPorId(caja.dataset.fotoLugar);
      if (!l) continue;
      const idx = Number(caja.dataset.fotoIdx || 0);
      montarImagen(caja, l.fotos[idx], {
        eager: caja.dataset.eager === "1",
        emoji: l.icono || catInfo(l.cat).icono || "🏖️",
        etiqueta: l.nombre,
      });
    }
  }

  // ---------- Distancia y ubicación ----------
  function distanciaKm(lng1, lat1, lng2, lat2) {
    const r = Math.PI / 180;
    const dLat = (lat2 - lat1) * r, dLng = (lng2 - lng1) * r;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(dLng / 2) ** 2;
    return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }
  const fmtDist = (km) => km < 1 ? `A ${Math.max(50, Math.round(km * 1000 / 50) * 50)} m` : `A ${Math.round(km)} km`;

  let posicionUsuario = null;
  function pedirUbicacion() {
    return new Promise((resolver, rechazar) => {
      if (!navigator.geolocation) return rechazar(new Error("sin geolocalización"));
      navigator.geolocation.getCurrentPosition(
        (pos) => resolver({ lng: pos.coords.longitude, lat: pos.coords.latitude }),
        (err) => rechazar(err || new Error("error ubicación")),
        { enableHighAccuracy: false, timeout: 9000, maximumAge: 60000 }
      );
    });
  }

  // ---------- Estado general de vistas ----------
  let vistaActual = "vMapa";
  let ultimaVistaPrincipal = "vInicio";
  let origenDetalle = "vInicio";

  // ---------- Tarjetas de destino ----------
  function tarjetaHTML(l, { conDist = false, distKm = 0 } = {}) {
    const c = catInfo(l.cat);
    const prov = provNombreDe(l);
    const fav = esFav(l.id);
    const distTxt = conDist
      ? `<span class="tl-dist">${esc(fmtDist(distKm))}</span>`
      : `<span class="tl-dist" style="background:var(--cielo-niebla);color:var(--cielo-osc)">${esc(c.nombre.split(" ")[0] === "Lugares" ? "Historia" : c.nombre)}</span>`;
    return `
      <article class="tarjeta-lugar" data-destino="${esc(l.id)}">
        <button type="button" class="tl-foto-btn" data-abrir-lugar="${esc(l.id)}" aria-label="Ver ${esc(l.nombre)}">
          <div class="foto-caja tl-foto-caja" data-foto-lugar="${esc(l.id)}" data-foto-idx="0">
            <span class="tl-cat-badge" style="--cat-color:${esc(c.color)}">${svgCat(c.id)}<span>${esc(c.nombre)}</span></span>
          </div>
        </button>
        <button type="button" class="fav-btn" data-fav-id="${esc(l.id)}" aria-pressed="${fav}" aria-label="${fav ? "Quitar de guardados" : "Guardar en favoritos"}: ${esc(l.nombre)}" title="${fav ? "Quitar de guardados" : "Guardar en favoritos"}">${ICON_HEART}</button>
        <div class="tl-cuerpo">
          <div class="tl-top">
            <h3 class="tl-nombre">${esc(l.nombre)}</h3>
          </div>
          <p class="tl-ubic">${ICON_PIN}<span>${esc(prov.nombre)}</span></p>
          <p class="tl-desc">${esc(l.tagline || l.descripcion)}</p>
          <div class="tl-meta">
            ${distTxt}
            <button type="button" class="tl-ver" data-abrir-lugar="${esc(l.id)}">Ver lugar →</button>
          </div>
        </div>
      </article>`;
  }

  // montarImagen hace replaceChildren() en .tl-foto-caja; el badge queda como hermano absoluto.
  function prepararTarjetasEn(contenedor) {
    if (!contenedor) return;
    for (const btn of contenedor.querySelectorAll(".tl-foto-btn")) {
      const badge = btn.querySelector(".tl-cat-badge");
      if (badge) btn.append(badge);
    }
    hidratarFotos(contenedor);
    sincronizarBotonesFav(null);
  }

  // ---------- Búsqueda compartida ----------
  function buscarDestinos(texto, lista = DESTINOS) {
    const q = norm(texto);
    if (!q) return [...lista];
    return lista.filter((l) => {
      const c = catInfo(l.cat);
      const prov = provNombreDe(l).nombre;
      return norm(`${l.nombre} ${l.tagline || ""} ${l.descripcion || ""} ${l.ubicacion || ""} ${prov} ${c.nombre}`).includes(q);
    });
  }

  function pintarDropdown(contenedor, resultados, { query = "", onVerTodos = null } = {}) {
    if (!contenedor) return;
    if (!query.trim()) { contenedor.hidden = true; contenedor.replaceChildren(); return; }
    contenedor.hidden = false;
    contenedor.replaceChildren();
    const top = resultados.slice(0, 6);
    if (!top.length) {
      const p = document.createElement("div");
      p.className = "res-vacio";
      p.textContent = `No encontramos “${query}” en el catálogo. Prueba con “playa”, “Pico Duarte” o “Samaná”.`;
      contenedor.append(p);
    }
    for (const l of top) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "res-busqueda";
      b.innerHTML = `<span class="res-thumb">${l.icono || "📍"}</span><span><strong>${esc(l.nombre)}</strong><small>${esc(catInfo(l.cat).nombre)} · ${esc(provNombreDe(l).nombre)}</small></span>`;
      b.onclick = () => {
        contenedor.hidden = true;
        abrirDetalle(l.id);
      };
      contenedor.append(b);
    }
    if (onVerTodos && resultados.length) {
      const todos = document.createElement("button");
      todos.type = "button";
      todos.className = "res-busqueda";
      todos.style.borderTop = "1px solid #e0f2fe";
      todos.style.borderRadius = "0 0 14px 14px";
      todos.innerHTML = `<span class="res-thumb" style="font-size:18px">🔎</span><span><strong style="color:#0284c7">Ver los ${resultados.length} resultados en Explorar</strong><small>Compara fotos, categorías y ubicaciones</small></span>`;
      todos.onclick = () => { contenedor.hidden = true; onVerTodos(); };
      contenedor.append(todos);
    }
  }

  // ---------- INICIO ----------
  function renderChipsInicio() {
    const cont = el("catsInicio");
    if (!cont) return;
    const chipHTML = (id, nombre, color) =>
      `<button type="button" class="chip-cat" style="--cat-color:${esc(color || "#0284c7")}" data-cat-inicio="${esc(id)}" aria-pressed="false">${svgCat(id)}<span>${esc(nombre)}</span></button>`;
    cont.innerHTML = chipHTML("todas", "Todos", "#0284c7") + CATS.map((c) => chipHTML(c.id, c.nombre, c.color)).join("");
    for (const b of cont.querySelectorAll("[data-cat-inicio]")) {
      b.onclick = () => {
        const cat = b.dataset.catInicio;
        irAExplorar({ cat, q: "", modo: "todos" });
      };
    }
  }

  function renderSeccionesInicio() {
    const pop = el("popularesGrid");
    if (pop) {
      pop.innerHTML = ["bavaro", "catedral", "saona", "constanza", "jimenoa"].map(destinoPorId).filter(Boolean).map((l) => tarjetaHTML(l)).join("");
      prepararTarjetasEn(pop);
    }
    const rec = el("recomendadosGrid");
    if (rec) {
      rec.innerHTML = DESTINOS.filter((l) => l.recomendado).slice(0, 8).map((l) => tarjetaHTML(l)).join("");
      prepararTarjetasEn(rec);
    }
    renderCercanosInicio();
  }

  function renderCercanosInicio() {
    const cont = el("cercanosGrid");
    if (!cont) return;
    const ref = posicionUsuario || PUNTO_REF;
    const orden = DESTINOS.map((l) => ({ l, km: distanciaKm(ref.lng, ref.lat, l.lng, l.lat) })).sort((a, b) => a.km - b.km).slice(0, 8);
    cont.innerHTML = orden.map(({ l, km }) => tarjetaHTML(l, { conDist: true, distKm: km })).join("");
    prepararTarjetasEn(cont);
    const sub = el("cercanosSub");
    if (sub) sub.textContent = posicionUsuario ? "Calculados desde tu ubicación actual" : "Tomando Santo Domingo como punto de partida";
  }

  async function usarUbicacionInicio() {
    const btn = el("btnUbicacionInicio");
    const txt = btn ? btn.querySelector("span") : null;
    if (txt) txt.textContent = "Ubicando…";
    try {
      posicionUsuario = await pedirUbicacion();
      renderCercanosInicio();
      avisoSeguro("Ubicación lista: mira los lugares más cerca de ti.");
    } catch {
      const usarRef = await confirmarModal({
        titulo: "Ubicación no disponible",
        texto: "No pudimos acceder a tu ubicación. ¿Quieres ver los lugares cercanos tomando Santo Domingo como referencia?",
        aceptar: "Usar Santo Domingo",
      });
      if (usarRef) {
        posicionUsuario = { ...PUNTO_REF };
        renderCercanosInicio();
      }
    } finally {
      if (txt) txt.textContent = "Usar mi ubicación";
    }
  }

  function configurarBusquedaInicio() {
    const input = el("inicioBuscar");
    const drop = el("resultadosInicio");
    if (!input || !drop) return;
    const actualizar = () => pintarDropdown(drop, buscarDestinos(input.value), {
      query: input.value,
      onVerTodos: () => irAExplorar({ cat: "todas", q: input.value, modo: "todos" }),
    });
    input.addEventListener("input", actualizar);
    input.addEventListener("focus", actualizar);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); drop.hidden = true; irAExplorar({ cat: "todas", q: input.value, modo: "todos" }); }
      if (e.key === "Escape") drop.hidden = true;
    });
    const btn = el("btnBuscarInicio");
    if (btn) btn.onclick = () => { drop.hidden = true; irAExplorar({ cat: "todas", q: input.value, modo: "todos" }); };
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".buscador-inicio")) drop.hidden = true;
    });
    const bUbic = el("btnUbicacionInicio");
    if (bUbic) bUbic.onclick = usarUbicacionInicio;
  }

  // ---------- EXPLORAR ----------
  const estadoExplorar = { cat: "todas", q: "", orden: "destacados", favs: false, modo: "todos" };

  function irAExplorar({ cat = "todas", q = "", modo = "todos" } = {}) {
    estadoExplorar.cat = cat;
    estadoExplorar.q = q;
    estadoExplorar.modo = modo;
    const input = el("explorarBuscar");
    if (input) input.value = q;
    renderExplorar();
    mostrarVista("vExplorar");
    const v = el("vExplorar");
    if (v) v.scrollTop = 0;
  }

  function renderChipsExplorar() {
    const cont = el("catsExplorar");
    if (!cont) return;
    const todos = `<button type="button" class="chip-cat" style="--cat-color:#0284c7" data-cat-exp="todas" aria-pressed="${estadoExplorar.cat === "todas"}">${svgCat("todas")}<span>Todas</span></button>`;
    cont.innerHTML = todos + CATS.map((c) =>
      `<button type="button" class="chip-cat" style="--cat-color:${esc(c.color)}" data-cat-exp="${esc(c.id)}" aria-pressed="${estadoExplorar.cat === c.id}">${svgCat(c.id)}<span>${esc(c.nombre)}</span></button>`
    ).join("");
    for (const b of cont.querySelectorAll("[data-cat-exp]")) {
      b.onclick = () => {
        estadoExplorar.cat = b.dataset.catExp;
        estadoExplorar.modo = "todos";
        renderExplorar();
      };
    }
  }

  function renderExplorar() {
    const grid = el("gridExplorar");
    if (!grid) return;
    renderChipsExplorar();
    const btnFav = el("btnFavExplorar");
    if (btnFav) btnFav.setAttribute("aria-pressed", String(estadoExplorar.favs));
    const sel = el("ordenExplorar");
    if (sel) sel.value = estadoExplorar.orden;

    let lista = DESTINOS.filter((l) => (estadoExplorar.modo === "recomendados" ? l.recomendado : true));
    if (estadoExplorar.cat !== "todas") lista = lista.filter((l) => l.cat === estadoExplorar.cat);
    if (estadoExplorar.favs) { const favs = favSet(); lista = lista.filter((l) => favs.has(l.id)); }
    lista = buscarDestinos(estadoExplorar.q, lista);

    const ref = posicionUsuario || PUNTO_REF;
    const distDe = (l) => distanciaKm(ref.lng, ref.lat, l.lng, l.lat);
    if (estadoExplorar.orden === "nombre") lista.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    else if (estadoExplorar.orden === "cercania") lista.sort((a, b) => distDe(a) - distDe(b));
    else lista.sort((a, b) => Number(b.popular) - Number(a.popular) || Number(b.recomendado) - Number(a.recomendado));

    const conteo = el("conteoExplorar");
    if (conteo) {
      const etiquetaCat = estadoExplorar.cat === "todas" ? "" : ` en ${catInfo(estadoExplorar.cat).nombre}`;
      const prefijo = estadoExplorar.favs ? "Guardados: " : estadoExplorar.modo === "recomendados" ? "Recomendados: " : "";
      conteo.textContent = `${prefijo}${lista.length} ${lista.length === 1 ? "lugar encontrado" : "lugares encontrados"}${etiquetaCat}`;
    }

    if (!lista.length) {
      const mensaje = estadoExplorar.favs && !favSet().size
        ? { titulo: "Aún no tienes lugares guardados", texto: "Toca el corazón de cualquier tarjeta para guardarlo aquí y verlo después." }
        : { titulo: "No encontramos lugares con esos filtros", texto: "Prueba con otra palabra o revisa todas las categorías." };
      grid.innerHTML = `<div class="vacio-caja"><span class="em">${estadoExplorar.favs ? "🤍" : "🧭"}</span><strong>${esc(mensaje.titulo)}</strong><p style="margin:0">${esc(mensaje.texto)}</p><button type="button" class="principal" id="btnLimpiarExplorar">Ver todos los destinos</button></div>`;
      const limpiar = el("btnLimpiarExplorar");
      if (limpiar) limpiar.onclick = () => {
        estadoExplorar.cat = "todas"; estadoExplorar.q = ""; estadoExplorar.favs = false; estadoExplorar.modo = "todos";
        const inp = el("explorarBuscar"); if (inp) inp.value = "";
        renderExplorar();
      };
      return;
    }

    grid.innerHTML = lista.map((l) => tarjetaHTML(l, {
      conDist: estadoExplorar.orden === "cercania",
      distKm: distDe(l),
    })).join("");
    prepararTarjetasEn(grid);
  }

  function configurarExplorar() {
    const inp = el("explorarBuscar");
    if (inp) inp.addEventListener("input", () => { estadoExplorar.q = inp.value; estadoExplorar.modo = "todos"; renderExplorar(); });
    const sel = el("ordenExplorar");
    if (sel) sel.onchange = () => { estadoExplorar.orden = sel.value; renderExplorar(); };
    const favBtn = el("btnFavExplorar");
    if (favBtn) favBtn.onclick = () => { estadoExplorar.favs = !estadoExplorar.favs; renderExplorar(); };
    const bMapa = el("btnExplorarEnMapa");
    if (bMapa) bMapa.onclick = () => {
      estadoMapa.cat = estadoExplorar.cat !== "todas" ? estadoExplorar.cat : "todas";
      estadoMapa.guardados = estadoExplorar.favs;
      sincronizarControlesMapa();
      aplicarFiltrosMapa();
      mostrarVista("vMapa");
      encuadrarResultadosMapa();
    };
    const bProv = el("btnIrProvincias");
    if (bProv) bProv.onclick = () => mostrarVista("vProvincias");
  }

  function mostrarGuardadosEnExplorar() {
    estadoExplorar.cat = "todas";
    estadoExplorar.q = "";
    estadoExplorar.modo = "todos";
    estadoExplorar.favs = true;
    const inp = el("explorarBuscar"); if (inp) inp.value = "";
    renderExplorar();
    mostrarVista("vExplorar");
  }

  function renderPerfilGuardados() {
    const cont = el("perfilGuardados");
    if (!cont) return;
    const favs = favSet();
    const lista = DESTINOS.filter((l) => favs.has(l.id));
    if (!lista.length) {
      cont.innerHTML = `<div class="vacio-caja" style="width:100%"><span class="em">💚</span><strong>Tus favoritos aparecerán aquí</strong><p style="margin:0">Guarda playas, montañas o restaurantes para armar tu próxima ruta.</p></div>`;
      return;
    }
    cont.innerHTML = lista.map((l) => tarjetaHTML(l)).join("");
    prepararTarjetasEn(cont);
    actualizarStatsFav();
  }

  // ---------- Máscara RD reutilizable en mapas secundarios ----------
  function agregarMascara(m, sufijo, color = "#82c4e6") {
    if (!m || m.getLayer("mascara-" + sufijo)) return true;
    let datos = null;
    try { datos = datosMascaraRD(); } catch {}
    if (!datos || !Array.isArray(datos.features) || !datos.features.length) return false;
    try {
      m.addSource("mascara-" + sufijo, { type: "geojson", data: datos });
      m.addLayer({ id: "mascara-" + sufijo, type: "fill", source: "mascara-" + sufijo, paint: { "fill-color": color, "fill-opacity": 1 } });
      m.addLayer({ id: "mascara-borde-" + sufijo, type: "line", source: "mascara-" + sufijo, paint: { "line-color": "#075985", "line-width": 1.5, "line-opacity": 0.85 } });
      return true;
    } catch { return false; }
  }

  function asegurarMascara(m, sufijo, color, intentos = 8) {
    if (!m || agregarMascara(m, sufijo, color)) return;
    if (intentos <= 0) return;
    setTimeout(() => asegurarMascara(m, sufijo, color, intentos - 1), 700);
  }

  // ---------- DETALLE DE LUGAR ----------
  let mapaDet = null;
  let marcadorDet = null;
  let detActual = null;
  let opEstrellas = 5;

  function abrirDetalle(id) {
    const l = destinoPorId(id);
    if (!l) return;
    if (vistaActual !== "vDetalle") origenDetalle = vistaActual || "vInicio";
    try { cerrarFicha(true); } catch {}
    cerrarTarjetaMapa();
    detActual = l;
    opEstrellas = 5;
    renderDetalle(l);
    mostrarVista("vDetalle");
    const vista = el("vDetalle");
    if (vista) vista.scrollTop = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => asegurarMapaDetalle(l)));
  }

  function renderDetalle(l) {
    const cont = el("contenidoDetalle");
    if (!cont) return;
    const c = catInfo(l.cat);
    const prov = provNombreDe(l);
    const val = datosValoracion(l);
    const fav = esFav(l.id);
    const h = typeof HISTORIAS !== "object" || !HISTORIAS ? null : HISTORIAS[prov.c];
    const fotos = Array.isArray(l.fotos) ? l.fotos : [];
    const nombreProv = prov.nombre;
    const lugarCat = l.ubicacion && !norm(l.ubicacion).includes(norm(nombreProv)) ? `${l.ubicacion} · ${nombreProv}` : nombreProv;

    cont.innerHTML = `
      <div class="detalle-topbar">
        <button type="button" class="btn-volver-pill" id="btnVolverDetalle">← Volver</button>
        <div class="det-acciones-top">
          <button type="button" class="btn-redondo-accion ${fav ? "guardado" : ""}" data-fav-id="${esc(l.id)}" aria-pressed="${fav}" title="Guardar en favoritos">${ICON_HEART}</button>
          <button type="button" class="btn-redondo-accion" data-share-lugar="${esc(l.id)}">${ICON_SHARE}<span>Compartir</span></button>
        </div>
      </div>
      <div class="det-contenedor">
        <div class="det-galeria">
          ${fotos.map((f, i) => `
            <button type="button" class="det-foto-btn ${i === 0 ? "det-foto-principal" : ""}" data-lb-idx="${i}" aria-label="Abrir foto ${i + 1} de ${esc(l.nombre)} en grande">
              <div class="foto-caja" data-foto-lugar="${esc(l.id)}" data-foto-idx="${i}" data-eager="${i === 0 ? "1" : "0"}"></div>
              ${i === 0 ? `<span class="det-ver-fotos">📷 ${fotos.length} fotos · Toca para ampliar</span>` : ""}
            </button>`).join("")}
        </div>

        <div class="det-cabecera">
          <span class="det-cat-pill" style="background:${esc(c.fondo || "#e0f2fe")};color:${esc(c.color || "#0284c7")}">${svgCat(c.id)}<span>${esc(c.nombre)}</span></span>
          <h2 class="det-titulo">${esc(l.nombre)}</h2>
          <p class="det-tagline">${esc(l.tagline || "")}</p>
          <div class="det-sub">
            <span class="con-icono">${ICON_PIN}<span>${esc(lugarCat)}</span></span>
            <span id="detRatingTexto">${resumenValoracion(val)}</span>
          </div>
        </div>

        <div class="det-acciones-fila">
          <button type="button" class="btn-accion-det ${fav ? "guardado" : ""}" data-fav-id="${esc(l.id)}" aria-pressed="${fav}">${ICON_HEART}<span data-fav-texto>${fav ? "Guardado" : "Guardar en favoritos"}</span></button>
          <button type="button" class="btn-accion-det" data-share-lugar="${esc(l.id)}">${ICON_SHARE}<span>Compartir</span></button>
          <button type="button" class="btn-accion-det primaria-verde" id="btnRecuerdoDetalle">${ICON_CAMERA}<span>Compartir mi recuerdo</span></button>
        </div>

        <div class="det-layout">
          <div class="det-columna">
            <section class="det-bloque">
              <h3>Sobre este lugar</h3>
              <p>${esc(l.descripcion)}</p>
              ${h && h.h ? `<div class="historia-destacada"><strong>${esc(prov.icono)} Historia y esencia de ${esc(nombreProv)}</strong><p>${esc(h.h)}</p></div>` : ""}
              <button type="button" class="det-prov-enlace" id="btnHistoriaProvDetalle">${esc(prov.icono)} Historia completa de ${esc(nombreProv)} →</button>
            </section>

            <section class="det-bloque" aria-labelledby="tituloOpiniones">
              <h3 id="tituloOpiniones">Opiniones y valoraciones</h3>
              <div id="opResumen"></div>
              <form id="formOpinion" class="op-form" novalidate>
                <h4>Cuéntanos tu experiencia</h4>
                <div class="op-estrellas-eleccion" id="opEstrellasCaja" role="group" aria-label="Tu puntuación de 1 a 5 estrellas"></div>
                <div class="op-campos">
                  <input id="opNombre" type="text" maxlength="40" autocomplete="nickname" placeholder="Tu nombre" value="${esc((typeof yo !== "undefined" && yo && yo.nombre) || "")}" aria-label="Tu nombre">
                  <textarea id="opTexto" maxlength="600" rows="3" placeholder="¿Qué te gustó? ¿Cómo llegaste? ¿Qué recomiendas a quien vaya?" aria-label="Escribe tu opinión"></textarea>
                </div>
                <div class="op-form-foot">
                  <p class="op-aviso" id="opAviso" role="status"></p>
                  <button type="submit">Publicar opinión</button>
                </div>
              </form>
              <div class="op-lista" id="opLista"></div>
            </section>
          </div>

          <div class="det-columna">
            <section class="det-bloque">
              <h3>Planifica tu visita</h3>
              <div class="plan-lista">
                <div class="plan-item">
                  <span class="plan-ico">${SVG_BASE('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>')}</span>
                  <div><strong>Duración recomendada</strong><span class="txt">${esc(l.visita?.duracion || "Medio día")}</span></div>
                </div>
                <div class="plan-item verde">
                  <span class="plan-ico">${SVG_BASE('<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>')}</span>
                  <div><strong>Mejor época para ir</strong><span class="txt">${esc(l.visita?.mejorEpoca || "Todo el año")}</span></div>
                </div>
                <div class="plan-item">
                  <span class="plan-ico">${SVG_BASE('<path d="M5 17h14l1.5-6.5L18 8H6L3.5 10.5z"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>')}</span>
                  <div><strong>Cómo llegar</strong><span class="txt">${esc(l.visita?.comoLlegar || "Por carretera principal")}</span></div>
                </div>
                <div class="plan-item verde">
                  <span class="plan-ico">${SVG_BASE('<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.8c.8.6 1.5 1.4 1.5 2.2h4c0-.8.7-1.6 1.5-2.2A6 6 0 0 0 12 3z"/>')}</span>
                  <div><strong>Consejo de quienes ya fueron</strong><span class="txt">${esc(l.visita?.consejo || "Lleva agua, bloqueador y calzado cómodo.")}</span></div>
                </div>
              </div>
            </section>

            <section class="det-bloque">
              <h3>Ubicación en el mapa</h3>
              <button type="button" class="acceso-llegar" data-llegar="${esc(l.id)}"><b>Cómo llegar</b><span>Desde tu provincia</span></button>
              <div id="mapaDetalle" class="mapa-interno" aria-label="Mapa con la ubicación de ${esc(l.nombre)}"></div>
              <div class="mapa-botones-fila">
                <button type="button" class="mpm-principal" id="btnAbrirMapaDetalle">Abrir en el mapa</button>
                <button type="button" id="btnVerProvinciaDetalle">Ver provincia</button>
              </div>
            </section>
          </div>
        </div>
      </div>`;

    hidratarFotos(cont);
    for (const b of cont.querySelectorAll("[data-lb-idx]")) {
      b.onclick = () => abrirLightbox(fotos, Number(b.dataset.lbIdx), l.nombre);
    }
    el("btnVolverDetalle").onclick = () => {
      cerrarLightbox();
      try { cerrarFicha(true); } catch {}
      const destino = ["vInicio", "vExplorar", "vMapa", "vRecuerdos", "vPerfil", "vProvincias"].includes(origenDetalle) ? origenDetalle : "vInicio";
      mostrarVista(destino);
    };
    el("btnRecuerdoDetalle").onclick = () => abrirNuevoRecuerdo(l.lng, l.lat, l.nombre);
    el("btnHistoriaProvDetalle").onclick = () => { try { abrirFicha(prov.c); } catch {} };
    el("btnAbrirMapaDetalle").onclick = () => { try { irA(l); } catch { mostrarVista("vMapa"); } };
    el("btnVerProvinciaDetalle").onclick = () => { try { abrirFicha(prov.c); } catch {} };

    renderEstrellasOpinion();
    pintarOpiniones(l);
    const form = el("formOpinion");
    if (form) form.onsubmit = (e) => {
      e.preventDefault();
      const nombre = (el("opNombre").value || "").trim() || "Viajero Anndando";
      const texto = (el("opTexto").value || "").trim();
      const av = el("opAviso");
      if (!texto) {
        av.style.color = "#e11d48";
        av.textContent = "Escribe unas palabras sobre tu experiencia para publicar.";
        el("opTexto").focus();
        return;
      }
      const todo = leerJSON(CLAVE_OP, {}) || {};
      const previas = Array.isArray(todo[l.id]) ? todo[l.id] : [];
      previas.unshift({
        id: (crypto.randomUUID ? crypto.randomUUID() : "op" + Date.now()),
        nombre: nombre.slice(0, 40),
        estrellas: opEstrellas,
        texto: texto.slice(0, 600),
        fecha: new Date().toISOString().slice(0, 10),
        utiles: 0,
      });
      todo[l.id] = previas.slice(0, 60);
      escribirJSON(CLAVE_OP, todo);
      el("opTexto").value = "";
      av.style.color = "";
      av.textContent = "¡Gracias por compartir tu experiencia! ⭐";
      pintarOpiniones(l);
      const r = el("detRatingTexto");
      const nv = datosValoracion(l);
      if (r) r.innerHTML = resumenValoracion(nv);
      avisoSeguro("Tu opinión ya está publicada");
    };
  }

  function renderEstrellasOpinion() {
    const caja = el("opEstrellasCaja");
    if (!caja) return;
    caja.replaceChildren();
    for (let n = 1; n <= 5; n++) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "estrella-op" + (n <= opEstrellas ? " activa" : "");
      b.textContent = "★";
      b.setAttribute("aria-label", `${n} ${n === 1 ? "estrella" : "estrellas"}`);
      b.setAttribute("aria-pressed", String(n === opEstrellas));
      b.onclick = () => { opEstrellas = n; renderEstrellasOpinion(); };
      caja.append(b);
    }
  }

  function pintarOpiniones(l) {
    const resumen = el("opResumen");
    const listaCaja = el("opLista");
    if (!resumen || !listaCaja) return;
    const val = datosValoracion(l);
    const filas = [5, 4, 3, 2, 1].map((n) => {
      const pct = val.total ? Math.round((val.dist[n] / val.total) * 100) : 0;
      return `<div class="op-barra-fila"><span>${n} ★</span><span class="op-barra-pista"><i style="width:${pct}%"></i></span><span>${val.dist[n]}</span></div>`;
    }).join("");
    resumen.innerHTML = `
      <div class="op-nota-izq">
        <span class="op-nota-grande">${val.prom.toFixed(1)}</span>
        <span class="op-estrellas-prom">${estrellasTexto(Math.round(val.prom))}</span>
        <span class="op-total-res">${val.total} opiniones</span>
      </div>
      <div class="op-barras">${filas}</div>`;

    const utiles = leerUtiles();
    listaCaja.innerHTML = val.opiniones.map((o) => {
      const clave = `${l.id}:${o.id || o.fecha + o.nombre}`;
      const marcado = utiles.has(clave);
      const nUtil = (Number(o.utilesBase || o.utiles || 0)) + (marcado ? 1 : 0);
      const inicial = esc((o.nombre || "V").trim().charAt(0).toUpperCase());
      return `
        <article class="opinion-card">
          <div class="opinion-cab">
            <div class="opinion-autor">
              <span class="op-avatar">${inicial}</span>
              <div><strong>${esc(o.nombre)}</strong><small>${esc(fechaLegible(o.fecha))}${o.propia ? " · Tu opinión" : ""}</small></div>
            </div>
            <span class="estrellas-amarillas" aria-label="${o.estrellas} de 5">${estrellasTexto(Number(o.estrellas) || 5)}</span>
          </div>
          <p>${esc(o.texto)}</p>
          <button type="button" class="btn-util" data-util-key="${esc(clave)}" aria-pressed="${marcado}">
            ${SVG_BASE('<path d="M7 10v11M7 11H4.5A1.5 1.5 0 0 1 3 9.5V8a1.5 1.5 0 0 1 1.5-1.5H7l4-4a2 2 0 0 1 2 2V7h4.5a2 2 0 0 1 1.9 2.6l-1.6 6.4a2 2 0 0 1-1.9 1.4H7"/>')}
            <span>Útil${nUtil ? ` · ${nUtil}` : ""}</span>
          </button>
        </article>`;
    }).join("");

    for (const b of listaCaja.querySelectorAll("[data-util-key]")) {
      b.onclick = () => {
        const k = b.dataset.utilKey;
        const s = leerUtiles();
        if (s.has(k)) s.delete(k); else s.add(k);
        escribirJSON(CLAVE_UTIL, [...s]);
        pintarOpiniones(l);
      };
    }
  }

  // ---------- Compartir lugar ----------
  async function compartirLugar(id) {
    const l = destinoPorId(id);
    if (!l) return;
    const url = `${location.origin}${location.pathname}#lugar=${encodeURIComponent(l.id)}`;
    const texto = `${l.nombre} · ${l.tagline || "Descubre este rincón de República Dominicana"}. Cada lugar tiene una historia. Vive la tuya.`;
    if (navigator.share) {
      try { await navigator.share({ title: `${l.nombre} · Anndando`, text: texto, url }); return; }
      catch (err) { if (err && err.name === "AbortError") return; }
    }
    try {
      await navigator.clipboard.writeText(url);
      avisoSeguro("Enlace copiado. Compártelo con quien quieras andar.");
    } catch {
      mostrarEnlaceModal(url);
    }
  }

  // ---------- Lightbox propio ----------
  const lbEstado = { fotos: [], i: 0, titulo: "" };

  function abrirLightbox(fotos, indice, titulo) {
    if (!fotos || !fotos.length) return;
    lbEstado.fotos = fotos;
    lbEstado.i = ((indice || 0) % fotos.length + fotos.length) % fotos.length;
    lbEstado.titulo = titulo || "";
    const lb = el("lightboxPropio");
    if (!lb) return;
    lb.hidden = false;
    pintarLightbox();
    const c = el("lbCerrar");
    if (c) c.focus();
  }

  function cerrarLightbox() {
    const lb = el("lightboxPropio");
    if (lb && !lb.hidden) lb.hidden = true;
  }

  function moverLightbox(paso) {
    if (!lbEstado.fotos.length) return;
    const n = lbEstado.fotos.length;
    lbEstado.i = (lbEstado.i + paso + n) % n;
    pintarLightbox();
  }

  function pintarLightbox() {
    const f = lbEstado.fotos[lbEstado.i];
    const n = lbEstado.fotos.length;
    const img = el("lbImagen");
    const caja = document.querySelector(".lb-foto-caja");
    if (caja) caja.dataset.montada = "";
    if (img) {
      const clon = img.cloneNode(false);
      img.replaceWith(clon);
      clon.id = "lbImagen";
      clon.className = "";
      if (caja) {
        caja.dataset.montada = "1";
        clon.alt = f.alt || lbEstado.titulo;
        clon.loading = "eager";
        const urls = candidatasFoto(f, "grande");
        let i = 0;
        const sig = () => {
          if (i >= urls.length) {
            if (caja && !caja.querySelector(".foto-fallo")) {
              const d = document.createElement("div");
              d.className = "foto-fallo";
              d.style.background = "transparent";
              d.style.color = "#fff";
              d.textContent = "No se pudo cargar la foto";
              caja.append(d);
            }
            return;
          }
          clon.src = urls[i++];
        };
        clon.addEventListener("load", () => {
          clon.classList.add("cargada");
          const err = caja && caja.querySelector(".foto-fallo");
          if (err) err.remove();
        });
        clon.addEventListener("error", sig);
        sig();
      }
    }
    if (el("lbContador")) el("lbContador").textContent = `${lbEstado.i + 1} / ${n}`;
    if (el("lbPie")) el("lbPie").textContent = f.alt || lbEstado.titulo;
    if (el("lbPrev")) el("lbPrev").hidden = n < 2;
    if (el("lbNext")) el("lbNext").hidden = n < 2;
  }

  function configurarLightbox() {
    if (el("lbCerrar")) el("lbCerrar").onclick = cerrarLightbox;
    const escena = document.querySelector(".lb-escena");
    if (escena) escena.onclick = (e) => {
      if (e.target.closest("button")) return;
      const r = escena.getBoundingClientRect();
      moverLightbox(e.clientX - r.left < r.width / 3 ? -1 : 1);
    };
    if (el("lbPrev")) el("lbPrev").onclick = () => moverLightbox(-1);
    if (el("lbNext")) el("lbNext").onclick = () => moverLightbox(1);
    const lb = el("lightboxPropio");
    if (lb) {
      lb.addEventListener("click", (e) => {
        if (e.target === lb || e.target.classList.contains("lb-escena") || e.target.classList.contains("lb-foto-caja")) cerrarLightbox();
      });
      let x0 = null;
      lb.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; }, { passive: true });
      lb.addEventListener("touchend", (e) => {
        if (x0 === null) return;
        const dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 45) moverLightbox(dx < 0 ? 1 : -1);
        x0 = null;
      }, { passive: true });
    }
    document.addEventListener("keydown", (e) => {
      const lbx = el("lightboxPropio");
      if (lbx && !lbx.hidden) {
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cerrarLightbox(); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); moverLightbox(-1); }
        else if (e.key === "ArrowRight") { e.preventDefault(); moverLightbox(1); }
        return;
      }
      // Historias de Instagram: si los emojis extra están abiertos, Escape los cierra primero
      if (e.key === "Escape") {
        const visorEl = el("visor");
        const em = el("emojisMas");
        if (visorEl && visorEl.open && em && !em.hidden) {
          e.preventDefault();
          e.stopPropagation();
          alternarMasEmojis(false);
        }
      }
    }, true);
  }

  // ---------- Mini mapa de detalle ----------
  function zoomPorCategoria(l) {
    if (l.cat === "restaurantes") return 15;
    if (l.cat === "historicos") return 14.5;
    return 11.5;
  }

  function colocarPinDetalle(l) {
    if (!mapaDet || typeof maplibregl === "undefined") return;
    if (marcadorDet) marcadorDet.remove();
    const d = document.createElement("div");
    d.className = "marcador-det-pin";
    d.innerHTML = `<span>${esc(l.icono || "📍")}</span>`;
    marcadorDet = new maplibregl.Marker({ element: d, anchor: "center" }).setLngLat([l.lng, l.lat]).addTo(mapaDet);
  }

  function asegurarMapaDetalle(l) {
    const cont = el("mapaDetalle");
    if (!cont || el("vDetalle").hidden) return;
    if (mapaDet) {
      try {
        mapaDet.resize();
        colocarPinDetalle(l);
        mapaDet.easeTo({ center: [l.lng, l.lat], zoom: zoomPorCategoria(l), duration: 500 });
      } catch {}
      return;
    }
    if (typeof maplibregl === "undefined") {
      cont.innerHTML = `<div class="vacio-caja" style="height:100%;border:0"><p>Usa el botón de abajo para ver la ubicación en el mapa principal.</p></div>`;
      return;
    }
    try {
      mapaDet = new maplibregl.Map({
        container: cont,
        style: TILE_STYLE,
        center: [l.lng, l.lat],
        zoom: zoomPorCategoria(l),
        minZoom: 6.8,
        maxZoom: 18,
        maxBounds: BOUNDS_RD,
        pitch: 0,
        maxPitch: 0,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        attributionControl: true,
      });
      mapaDet.touchZoomRotate.disableRotation();
      mapaDet.doubleClickZoom.disable();
      mapaDet.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
      mapaDet.on("load", () => {
        asegurarMascara(mapaDet, "det", "#d8eefb");
        if (detActual) colocarPinDetalle(detActual);
      });
    } catch {
      mapaDet = null;
      cont.innerHTML = `<div class="vacio-caja" style="height:100%;border:0"><p>Toca “Abrir en el mapa” para ver la ubicación.</p></div>`;
    }
  }

  // ---------- EXPLORAR EN EL MAPA ----------
  const estadoMapa = { cat: "", guardados: false, texto: "", seleccion: null };
  const marcadoresCatalogo = [];
  let eventosMapaEnlazados = false;

  function asegurarMarcadoresCatalogo() {
    if (typeof mapa === "undefined" || !mapa || typeof maplibregl === "undefined") return;
    if (!eventosMapaEnlazados) {
      eventosMapaEnlazados = true;
      try {
        mapa.on("click", () => { cerrarTarjetaMapa(); });
      } catch {}
    }
    if (marcadoresCatalogo.length) return;
    for (const l of DESTINOS) {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "marcador-cat";
      b.setAttribute("aria-label", `Ver información de ${l.nombre} en el mapa`);
      b.innerHTML = `<span class="mc-img"></span><span class="mc-nombre">${esc(l.nombre)}</span>`;
      const cajaImg = b.querySelector(".mc-img");
      const img = document.createElement("img");
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      const mini = l.fotos && l.fotos[0] ? l.fotos[0].mini : "";
      const grande = l.fotos && l.fotos[0] ? l.fotos[0].grande : "";
      img.onerror = () => {
        if (!img.dataset.paso && grande && grande !== mini) { img.dataset.paso = "1"; img.src = grande; return; }
        img.remove();
        cajaImg.textContent = l.icono || "📍";
      };
      if (mini) img.src = mini; else img.onerror();
      cajaImg.append(img);

      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        ev.preventDefault();
        seleccionarLugarEnMapa(l, false);
      });
      const mk = new maplibregl.Marker({ element: b, anchor: "center" }).setLngLat([l.lng, l.lat]).addTo(mapa);
      marcadoresCatalogo.push({ l, el: b, marker: mk });
    }
    sincronizarControlesMapa();
    aplicarFiltrosMapa();
  }

  function sincronizarControlesMapa() {
    const cont = el("mapaCats");
    if (cont) {
      if (cont.childElementCount !== CATS.length + 4) {
        cont.innerHTML = "";
        const mkChip = (id, nombre, iconoEmoji) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "chip-mapa";
          b.dataset.catMapa = id;
          b.innerHTML = `<span class="em">${iconoEmoji || ""}</span><span>${esc(nombre)}</span>`;
          b.onclick = () => elegirFiltroMapa(id);
          cont.append(b);
        };
        mkChip("todas", "Todas", "🧭");
        mkChip("quitar", "Quitar", "✖️");
        mkChip("paradas", "Paradas", "🚌");
        for (const c of CATS) {
          mkChip(c.id, c.nombre, c.icono);
          if (c.id === "restaurantes") mkChip("hoteles", "Hoteles", "🏨");
        }
      }
      for (const b of cont.querySelectorAll("[data-cat-mapa]")) {
        const on = b.dataset.catMapa === estadoMapa.cat;
        b.setAttribute("aria-pressed", String(on));
        b.classList.toggle("activo", on);
      }
    }
    const bg = el("btnGuardadosMapa");
    if (bg) bg.setAttribute("aria-pressed", String(estadoMapa.guardados));
  }

  function elegirFiltroMapa(id) {
    cerrarTarjetaMapa();
    estadoMapa.cat = id === "quitar" ? "" : id;
    if (id === "quitar") {
      estadoMapa.guardados = false;
      estadoMapa.texto = "";
      const i = el("mapaBuscar");
      if (i) i.value = "";
      if (el("btnLimpiarMapaBuscar")) el("btnLimpiarMapaBuscar").hidden = true;
      if (el("mapaResultados")) el("mapaResultados").hidden = true;
    }
    sincronizarControlesMapa();
    aplicarFiltrosMapa();
    if (window.LugaresOSM) window.LugaresOSM.mostrar(estadoMapa.cat);
    if (id === "quitar") { try { mapa.fitBounds(ISLA_RD, { padding: 22, duration: 700 }); } catch {} }
    else encuadrarResultadosMapa();
  }
  // Muestra las paradas y acerca el mapa a una provincia (lo usa «Cómo llegar»)
  window.verParadasEnMapa = (provincia) => {
    mostrarVista("vMapa");
    elegirFiltroMapa("paradas");
    const p = PROVINCIAS.find((x) => x.c === Number(provincia));
    if (p) setTimeout(() => { try { mapa.easeTo({ center: [p.lng, p.lat], zoom: 10.5, duration: 800 }); } catch {} }, 300);
  };

  function listaFiltradaMapa() {
    let lista = DESTINOS;
    const libre = estadoMapa.texto.trim() || estadoMapa.guardados;
    if (!estadoMapa.cat) lista = libre ? lista : [];
    else if (estadoMapa.cat !== "todas") lista = lista.filter((l) => l.cat === estadoMapa.cat);
    if (estadoMapa.guardados) { const f = favSet(); lista = lista.filter((l) => f.has(l.id)); }
    return lista.length ? buscarDestinos(estadoMapa.texto, lista) : [];
  }

  function aplicarFiltrosMapa() {
    const visibles = new Set(listaFiltradaMapa().map((l) => l.id));
    const elegido = estadoMapa.seleccion && estadoMapa.seleccion.id;
    for (const m of marcadoresCatalogo) m.el.hidden = !visibles.has(m.l.id) && m.l.id !== elegido;
    return [...visibles];
  }

  function encuadrarResultadosMapa() {
    if (typeof mapa === "undefined" || !mapa || typeof maplibregl === "undefined") return;
    const lista = listaFiltradaMapa();
    if (!lista.length) return;
    try {
      if (lista.length === 1) {
        mapa.easeTo({ center: [lista[0].lng, lista[0].lat], zoom: 12.5, duration: 850 });
        return;
      }
      let bounds = null;
      for (const l of lista) {
        if (!bounds) bounds = new maplibregl.LngLatBounds([l.lng, l.lat], [l.lng, l.lat]);
        else bounds.extend([l.lng, l.lat]);
      }
      mapa.fitBounds(bounds, {
        padding: window.innerWidth >= 960
          ? { top: 150, bottom: 60, left: 80, right: 80 }
          : { top: 195, bottom: 140, left: 44, right: 44 },
        maxZoom: 11.5,
        duration: 850,
      });
    } catch {}
  }

  function cerrarTarjetaMapa() {
    const habia = estadoMapa.seleccion;
    estadoMapa.seleccion = null;
    const t = el("tarjetaMapa");
    if (t) { t.hidden = true; t.replaceChildren(); }
    for (const m of marcadoresCatalogo) m.el.classList.remove("activo");
    if (habia) aplicarFiltrosMapa();
  }

  function seleccionarLugarEnMapa(l, volar = false) {
    if (!l) return;
    estadoMapa.seleccion = l;
    try { cerrarFicha(true); } catch {}
    for (const m of marcadoresCatalogo) {
      m.el.classList.toggle("activo", m.l.id === l.id);
      if (m.l.id === l.id) m.el.hidden = false;
    }
    const c = catInfo(l.cat);
    const t = el("tarjetaMapa");
    if (!t) return;
    t.innerHTML = `
      <button type="button" class="tm-cerrar" aria-label="Cerrar información del lugar">×</button>
      <div class="tm-fila">
        <div class="foto-caja tm-foto" id="tmFotoCaja"></div>
        <div class="tm-info">
          <div class="tm-cat">${esc(c.nombre)}</div>
          <h3 class="tm-nombre">${esc(l.nombre)}</h3>
          <div class="tm-meta">${esc(provNombreDe(l).nombre)}</div>
        </div>
      </div>
      <p class="tm-desc">${esc(l.descripcion)}</p>
      <div class="tm-botones">
        <button type="button" class="tm-ver">Ver lugar</button>
        <button type="button" class="tm-centrar">Centrar</button>
        <button type="button" class="tm-fav" data-fav-id="${esc(l.id)}" aria-pressed="${esFav(l.id)}" aria-label="Guardar ${esc(l.nombre)} en favoritos">${ICON_HEART}</button>
      </div>`;
    t.hidden = false;
    montarImagen(el("tmFotoCaja"), l.fotos[0], { emoji: l.icono, etiqueta: l.nombre });
    t.querySelector(".tm-cerrar").onclick = (ev) => { ev.stopPropagation(); cerrarTarjetaMapa(); };
    t.querySelector(".tm-ver").onclick = () => abrirDetalle(l.id);
    t.querySelector(".tm-centrar").onclick = () => {
      if (typeof mapa !== "undefined" && mapa) mapa.easeTo({ center: [l.lng, l.lat], zoom: Math.max(mapa.getZoom(), 12.5), duration: 700 });
    };
    sincronizarBotonesFav(l.id);
    if (volar && typeof mapa !== "undefined" && mapa) {
      mapa.easeTo({ center: [l.lng, l.lat], zoom: Math.max(typeof mapa.getZoom === "function" ? mapa.getZoom() : 9, 11.5), duration: 850 });
    }
  }

  function configurarMapaUI() {
    const input = el("mapaBuscar");
    const drop = el("mapaResultados");
    const limpiar = el("btnLimpiarMapaBuscar");
    const cerrarDrop = () => { if (drop) drop.hidden = true; };

    if (input && drop) {
      const pintarResultados = () => {
        const q = input.value;
        if (limpiar) limpiar.hidden = !q;
        if (!q.trim()) { cerrarDrop(); return; }
        const porNombre = (l) => (l.nombre.toLowerCase().includes(q.trim().toLowerCase()) ? 0 : 1);
        const res = buscarDestinos(q).sort((x, y) => porNombre(x) - porNombre(y));
        drop.hidden = false;
        drop.replaceChildren();
        const osm = window.LugaresOSM ? window.LugaresOSM.buscar(q).slice(0, 6) : [];
        if (!res.length && !osm.length) {
          const p = document.createElement("div");
          p.className = "res-vacio";
          p.textContent = "No hay destinos que coincidan. Prueba otra búsqueda o cambia de categoría.";
          drop.append(p);
        }
        for (const l of res.slice(0, 7)) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "res-busqueda";
          b.innerHTML = `<span class="res-thumb">${l.icono || "📍"}</span><span><strong>${esc(l.nombre)}</strong><small>${esc(catInfo(l.cat).nombre)} · ${esc(provNombreDe(l).nombre)}</small></span>`;
          b.onclick = () => {
            cerrarDrop();
            input.value = "";
            estadoMapa.texto = "";
            if (limpiar) limpiar.hidden = true;
            aplicarFiltrosMapa();
            seleccionarLugarEnMapa(l, true);
          };
          drop.append(b);
        }
        for (const o of osm) {
          const b = document.createElement("button");
          b.type = "button";
          b.className = "res-busqueda";
          b.innerHTML = `<span class="res-thumb">${o.icono}</span><span><strong>${esc(o.nombre)}</strong><small>${esc(o.tipo)} · ${esc(o.provincia)}</small></span>`;
          b.onclick = () => { cerrarDrop(); window.LugaresOSM.ir(o); };
          drop.append(b);
        }
      };
      input.addEventListener("input", () => {
        estadoMapa.texto = input.value;
        aplicarFiltrosMapa();
        pintarResultados();
      });
      input.addEventListener("focus", pintarResultados);
      input.addEventListener("keydown", (e) => {
        if (e.key === "Escape") cerrarDrop();
        if (e.key === "Enter") {
          e.preventDefault();
          const res = buscarDestinos(input.value);
          cerrarDrop();
          if (res.length === 1) seleccionarLugarEnMapa(res[0], true);
          else if (res.length) encuadrarResultadosMapa();
        }
      });
      document.addEventListener("click", (e) => { if (!e.target.closest(".mapa-buscador")) cerrarDrop(); });
    }
    if (limpiar) limpiar.onclick = () => {
      if (input) input.value = "";
      estadoMapa.texto = "";
      limpiar.hidden = true;
      cerrarDrop();
      aplicarFiltrosMapa();
    };
    const bGuard = el("btnGuardadosMapa");
    if (bGuard) bGuard.onclick = () => {
      estadoMapa.guardados = !estadoMapa.guardados;
      sincronizarControlesMapa();
      aplicarFiltrosMapa();
      if (estadoMapa.guardados) encuadrarResultadosMapa();
      avisoSeguro(estadoMapa.guardados ? "Mostrando tus lugares guardados en el mapa" : "Mostrando todos los marcadores");
    };
    const bCerca = el("btnCercaMapa");
    if (bCerca) bCerca.onclick = async () => {
      if (typeof mapa === "undefined" || !mapa) return;
      bCerca.disabled = true;
      try {
        const coords = await pedirUbicacion();
        posicionUsuario = coords;
        mapa.flyTo({ center: [coords.lng, coords.lat], zoom: 10.8, duration: 1100 });
        const cerca = DESTINOS.map((l) => ({ l, km: distanciaKm(coords.lng, coords.lat, l.lng, l.lat) })).sort((a, b) => a.km - b.km);
        if (cerca.length && cerca[0].km < 110) {
          seleccionarLugarEnMapa(cerca[0].l, false);
          avisoSeguro(`Lo más cercano de nuestro catálogo: ${cerca[0].l.nombre} (${fmtDist(cerca[0].km)})`);
        } else {
          avisoSeguro("Esta es tu ubicación actual en el mapa.");
        }
      } catch {
        const usarRef = await confirmarModal({
          titulo: "No pudimos obtener tu ubicación",
          texto: "Revisa el permiso de ubicación del navegador. ¿Quieres centrar en Santo Domingo (nuestro punto de partida) y ver los lugares más cercanos?",
          aceptar: "Centrar en Santo Domingo",
        });
        if (usarRef) {
          mapa.easeTo({ center: [PUNTO_REF.lng, PUNTO_REF.lat], zoom: 10.5, duration: 1000 });
          const cerca = DESTINOS.map((l) => ({ l, km: distanciaKm(PUNTO_REF.lng, PUNTO_REF.lat, l.lng, l.lat) })).sort((a, b) => a.km - b.km);
          if (cerca.length) seleccionarLugarEnMapa(cerca[0].l, false);
        }
      } finally {
        bCerca.disabled = false;
      }
    };
  }

  // ---------- MIS RECUERDOS ----------
  let orgRec = "destino";
  let textoRec = "";
  let mapaRec = null;
  const marcadoresRec = [];
  let listaRecVisible = [];

  function misRecuerdos() {
    try { return lugares.filter((l) => esMio(l)); }
    catch { return lugares.filter((l) => !l.user_id || (yo && l.user_id === yo.user_id)); }
  }

  function abrirNuevoRecuerdo(lng, lat, nombre) {
    let punto = null;
    if (typeof lng === "number" && typeof lat === "number" && isFinite(lng) && isFinite(lat)) {
      punto = { lng, lat };
    } else if (typeof mapa !== "undefined" && mapa && typeof mapa.getCenter === "function") {
      try { const c = mapa.getCenter(); punto = { lng: c.lng, lat: c.lat }; } catch {}
    }
    if (!punto) punto = { ...PUNTO_REF };
    let nombreInicial = nombre || "";
    if (!nombreInicial) {
      try {
        const c = provinciaDe(punto.lng, punto.lat);
        const p = provInfo(c);
        if (p) nombreInicial = p.nombre;
      } catch {}
    }
    const lugarBase = { nombre: nombreInicial, lng: punto.lng, lat: punto.lat, fotos: [], nota: "" };
    try { abrirFormulario(lugarBase); }
    catch { avisoSeguro("Abre tu perfil para guardar recuerdos."); }
  }

  function refrescarStatsRecuerdos() {
    const mios = misRecuerdos();
    const fotos = mios.reduce((acc, l) => acc + (Array.isArray(l.fotos) ? l.fotos.length : 0), 0);
    let provs = 0;
    try { provs = misVisitadas().length; }
    catch {
      const s = new Set();
      for (const l of mios) { try { const c = provinciaDe(l.lng, l.lat); if (c) s.add(c); } catch {} }
      provs = s.size;
    }
    if (el("statRecuerdos")) el("statRecuerdos").textContent = String(mios.length);
    if (el("statProvinciasRec")) el("statProvinciasRec").textContent = String(provs);
    if (el("statFotos")) el("statFotos").textContent = String(fotos);
    actualizarStatsFav();
  }

  function renderListaRecuerdos() {
    const cont = el("listaRecuerdos");
    if (!cont) return;
    const q = norm(textoRec);
    const filtrados = misRecuerdos().filter((l) => {
      if (!q) return true;
      const prov = provNombreDe({ lng: l.lng, lat: l.lat, c: 0 }).nombre;
      return norm(`${l.nombre || ""} ${l.nota || ""} ${prov} ${l.fecha || ""}`).includes(q);
    });
    listaRecVisible = filtrados;

    for (const b of document.querySelectorAll(".segmentado-rec [data-org]")) {
      const activo = b.dataset.org === orgRec;
      b.classList.toggle("activo", activo);
      b.setAttribute("aria-pressed", String(activo));
    }

    if (!filtrados.length) {
      const hayAlguno = misRecuerdos().length > 0;
      cont.innerHTML = `<div class="vacio-caja" style="width:100%">
        <span class="em">${hayAlguno ? "🔎" : "🗺️"}</span>
        <strong>${hayAlguno ? "No hay recuerdos con ese filtro" : "Tu diario de viajes empieza aquí"}</strong>
        <p style="margin:0">${hayAlguno ? "Prueba con otro nombre de lugar, provincia o mes." : "Sube fotos de los lugares que has visitado en República Dominicana y guárdalos en tu mapa personal."}</p>
        <button type="button" class="principal" id="btnPrimerRecuerdo">${hayAlguno ? "Limpiar búsqueda" : "Compartir mi primer recuerdo"}</button>
      </div>`;
      el("btnPrimerRecuerdo").onclick = () => {
        if (hayAlguno) {
          textoRec = "";
          const inp = el("buscarRecuerdo");
          if (inp) inp.value = "";
          renderListaRecuerdos();
        } else abrirNuevoRecuerdo();
      };
      return;
    }

    const grupos = new Map();
    const claveDe = (l) => {
      if (orgRec === "provincia") {
        let c = null;
        try { c = provinciaDe(l.lng, l.lat); } catch {}
        const p = provInfo(c);
        return { k: "prov-" + (c || 0), titulo: p ? p.nombre : "Otros rincones", icono: p ? p.icono : "🌴", orden: p ? p.nombre : "zzz" };
      }
      if (orgRec === "fecha") {
        const f = String(l.fecha || "");
        const ym = /^\d{4}-\d{2}/.test(f) ? f.slice(0, 7) : "sin-fecha";
        let titulo = "Sin fecha";
        if (ym !== "sin-fecha") {
          const d = new Date(ym + "-01T12:00:00");
          const txt = d.toLocaleDateString("es-DO", { month: "long", year: "numeric" });
          titulo = txt.charAt(0).toUpperCase() + txt.slice(1);
        }
        return { k: "fec-" + ym, titulo, icono: "📅", orden: ym === "sin-fecha" ? "" : ym };
      }
      const nom = (l.nombre || "Sin nombre").trim();
      const k = norm(nom);
      return { k: "des-" + k, titulo: nom, icono: "📍", orden: k };
    };

    for (const l of filtrados) {
      const info = claveDe(l);
      if (!grupos.has(info.k)) grupos.set(info.k, { ...info, items: [] });
      grupos.get(info.k).items.push(l);
    }

    const ordenados = [...grupos.values()].sort((a, b) => {
      if (orgRec === "fecha") return b.orden.localeCompare(a.orden);
      return a.orden.localeCompare(b.orden, "es");
    });

    cont.replaceChildren();
    for (const g of ordenados) {
      const sec = document.createElement("section");
      sec.className = "grupo-recuerdos";
      const cab = document.createElement("div");
      cab.className = "grupo-cabecera";
      const h3 = document.createElement("h3");
      h3.textContent = `${g.icono} ${g.titulo}`;
      const cuenta = document.createElement("span");
      cuenta.className = "grupo-cuenta";
      cuenta.textContent = g.items.length === 1 ? "1 recuerdo" : `${g.items.length} recuerdos`;
      cab.append(h3, cuenta);
      const grid = document.createElement("div");
      grid.className = "grupo-grid";
      for (const l of g.items) grid.append(tarjetaRecuerdo(l));
      sec.append(cab, grid);
      cont.append(sec);
    }
  }

  function tarjetaRecuerdo(l) {
    const card = document.createElement("article");
    card.className = "rec-card";

    const media = document.createElement("button");
    media.type = "button";
    media.className = "rec-media";
    media.setAttribute("aria-label", `Abrir recuerdo de ${l.nombre || "lugar visitado"}`);
    const fotos = Array.isArray(l.fotos) ? l.fotos : [];
    if (fotos.length) {
      try { media.append(medio(fotos[0], "", "Recuerdo de " + (l.nombre || ""))); }
      catch { media.append(imagen(fotos[0], "", "Recuerdo")); }
      if (fotos.length > 1) {
        const badge = document.createElement("span");
        badge.className = "rec-fotos-badge";
        badge.textContent = `📷 ${fotos.length}`;
        media.append(badge);
      }
    } else {
      const sin = document.createElement("div");
      sin.className = "rec-sin-foto";
      const prov = provNombreDe({ lng: l.lng, lat: l.lat, c: 0 });
      sin.innerHTML = `<span aria-hidden="true">${esc(prov.icono || "🌴")}</span><small>Añadir fotos</small>`;
      media.append(sin);
    }
    media.onclick = () => { try { abrirFormulario(l); } catch {} };

    const cuerpo = document.createElement("div");
    cuerpo.className = "rec-cuerpo";
    const fecha = document.createElement("span");
    fecha.className = "rec-fecha";
    fecha.textContent = l.fecha ? fechaCorta(l.fecha) : "Fecha pendiente";
    const nombre = document.createElement("h4");
    nombre.className = "rec-nombre";
    nombre.textContent = l.nombre || "Sin nombre";
    cuerpo.append(fecha, nombre);

    const nota = document.createElement("p");
    nota.className = "rec-nota";
    nota.textContent = l.nota || "Toca «Editar» para contar tu experiencia o subir fotos.";
    cuerpo.append(nota);

    const valores = l.calificaciones ? Object.values(l.calificaciones).filter((v) => Number(v) > 0) : [];
    if (valores.length) {
      const prom = valores.reduce((a, b) => a + Number(b), 0) / valores.length;
      const st = document.createElement("span");
      st.className = "rec-stars";
      st.textContent = `★ ${prom.toFixed(1)} · ${estrellasTexto(Math.round(prom))}`;
      cuerpo.append(st);
    }

    const pie = document.createElement("div");
    pie.className = "rec-pie";
    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "rec-editar";
    btnEditar.textContent = "Editar";
    btnEditar.onclick = () => { try { abrirFormulario(l); } catch {} };
    const btnMapa = document.createElement("button");
    btnMapa.type = "button";
    btnMapa.className = "rec-mapa";
    btnMapa.textContent = "Ver en mapa";
    btnMapa.onclick = () => {
      try { irA(l); }
      catch { mostrarVista("vMapa"); }
    };
    pie.append(btnEditar, btnMapa);
    cuerpo.append(pie);
    card.append(media, cuerpo);
    return card;
  }

  function pintarMarcadoresRecuerdos() {
    if (!mapaRec || typeof maplibregl === "undefined") return;
    for (const m of marcadoresRec) m.remove();
    marcadoresRec.length = 0;
    for (const l of listaRecVisible.length || !misRecuerdos().length ? listaRecVisible : misRecuerdos()) {
      if (typeof l.lng !== "number" || typeof l.lat !== "number") continue;
      const b = document.createElement("button");
      b.type = "button";
      b.className = "marcador-rec";
      b.title = l.nombre || "Mi recuerdo";
      b.setAttribute("aria-label", `Editar recuerdo ${l.nombre || ""}`);
      const span = document.createElement("span");
      let ico = "✓";
      try { const p = provInfo(provinciaDe(l.lng, l.lat)); if (p) ico = p.icono; } catch {}
      span.textContent = ico;
      b.append(span);
      b.addEventListener("click", (ev) => {
        ev.stopPropagation();
        try { abrirFormulario(l); } catch {}
      });
      marcadoresRec.push(new maplibregl.Marker({ element: b, anchor: "center" }).setLngLat([l.lng, l.lat]).addTo(mapaRec));
    }
  }

  function encuadrarRecuerdos() {
    if (!mapaRec || typeof maplibregl === "undefined") return;
    const puntos = misRecuerdos().filter((l) => typeof l.lng === "number" && typeof l.lat === "number");
    if (!puntos.length) {
      mapaRec.fitBounds(ISLA_RD, { padding: 22, duration: 800 });
      avisoSeguro("Aún no tienes recuerdos en el mapa. ¡Comparte el primero!");
      return;
    }
    if (puntos.length === 1) {
      mapaRec.easeTo({ center: [puntos[0].lng, puntos[0].lat], zoom: 10.5, duration: 850 });
      return;
    }
    let bounds = null;
    for (const l of puntos) {
      if (!bounds) bounds = new maplibregl.LngLatBounds([l.lng, l.lat], [l.lng, l.lat]);
      else bounds.extend([l.lng, l.lat]);
    }
    mapaRec.fitBounds(bounds, { padding: 46, maxZoom: 12, duration: 850 });
  }

  function asegurarMapaRecuerdos() {
    const cont = el("mapaRecuerdos");
    if (!cont || el("vRecuerdos").hidden) return;
    if (mapaRec) {
      try { mapaRec.resize(); pintarMarcadoresRecuerdos(); } catch {}
      return;
    }
    if (typeof maplibregl === "undefined") return;
    try {
      mapaRec = new maplibregl.Map({
        container: cont,
        style: TILE_STYLE,
        bounds: ISLA_RD,
        fitBoundsOptions: { padding: 22 },
        minZoom: 6.8,
        maxZoom: 18,
        maxBounds: BOUNDS_RD,
        pitch: 0,
        maxPitch: 0,
        dragRotate: false,
        pitchWithRotate: false,
        touchPitch: false,
        attributionControl: true,
      });
      mapaRec.touchZoomRotate.disableRotation();
      mapaRec.doubleClickZoom.disable();
      mapaRec.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
      mapaRec.on("load", () => {
        asegurarMascara(mapaRec, "rec", "#d8eefb");
        pintarMarcadoresRecuerdos();
        const puntos = misRecuerdos();
        if (puntos.length) encuadrarRecuerdos();
      });
    } catch { mapaRec = null; }
  }

  function refrescarRecuerdos() {
    refrescarStatsRecuerdos();
    renderListaRecuerdos();
    pintarMarcadoresRecuerdos();
  }

  function configurarRecuerdos() {
    const bPub = el("btnPublicar");
    if (bPub) bPub.onclick = () => abrirNuevoRecuerdo();
    for (const b of document.querySelectorAll(".segmentado-rec [data-org]")) {
      b.onclick = () => { orgRec = b.dataset.org; renderListaRecuerdos(); pintarMarcadoresRecuerdos(); };
    }
    const inp = el("buscarRecuerdo");
    if (inp) inp.addEventListener("input", () => { textoRec = inp.value; renderListaRecuerdos(); pintarMarcadoresRecuerdos(); });
    const bEnc = el("btnEncuadrarRecuerdos");
    if (bEnc) bEnc.onclick = () => {
      if (!mapaRec) {
        asegurarMapaRecuerdos();
        requestAnimationFrame(() => requestAnimationFrame(encuadrarRecuerdos));
      } else encuadrarRecuerdos();
    };
  }

  // ---------- Wrappers sobre app.js (sin modificar su lógica interna) ----------
  function refrescarAraniosPerfil() {
    actualizarStatsFav();
    if (vistaActual === "vPerfil") renderPerfilGuardados();
  }

  const origMostrarVista = mostrarVista;
  mostrarVista = function (vista) {
    origMostrarVista(vista);
    vistaActual = vista;
    document.body.dataset.vista = vista;

    if (vista !== "vMapa") {
      cerrarTarjetaMapa();
      cerrarLightbox();
    } else {
      try { if (mapa) mapa.resize(); } catch {}
      asegurarMarcadoresCatalogo();
      const tm = el("tarjetaMapa");
      if (tm) tm.hidden = !estadoMapa.seleccion;
      requestAnimationFrame(() => { try { if (mapa) mapa.resize(); } catch {} });
    }

    // Un solo elemento activo en la barra de navegación (5 ítems)
    const cinco = ["vInicio", "vExplorar", "vMapa", "vRecuerdos", "vPerfil"];
    let navActiva = null;
    if (cinco.includes(vista)) navActiva = vista;
    else if (vista === "vDetalle") navActiva = cinco.includes(origenDetalle) ? origenDetalle : "vInicio";
    else if (vista === "vProvincias") navActiva = "vExplorar";

    for (const b of document.querySelectorAll("nav button")) {
      if (b.dataset.vista === navActiva) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    }
    const bAm = el("btnAmigosHeader");
    if (bAm) bAm.classList.toggle("activa", vista === "vAmigos" || vista === "vAmigo");

    const dropI = el("resultadosInicio");
    if (dropI) dropI.hidden = true;
    const dropM = el("mapaResultados");
    if (dropM) dropM.hidden = true;

    if (vista === "vRecuerdos") {
      refrescarRecuerdos();
      requestAnimationFrame(() => requestAnimationFrame(() => asegurarMapaRecuerdos()));
    }
    if (vista === "vPerfil") refrescarAraniosPerfil();
  };

  const origPintar = pintar;
  pintar = function () {
    origPintar();
    try {
      refrescarRecuerdos();
      refrescarAraniosPerfil();
    } catch (err) { console.error("Error refrescando recuerdos:", err); }
  };

  const origActProv = actualizarProvincias;
  actualizarProvincias = function () {
    origActProv();
    try {
      const pct = el("pctProvTexto");
      if (pct) pct.textContent = `${misVisitadas().length} de 32 provincias`;
      if (typeof refrescarStatsRecuerdos === "function") refrescarStatsRecuerdos();
    } catch {}
  };

  function configurarBotonesGlobales() {
    // Delegación para favoritos, abrir detalle y compartir (funciona en todas las vistas y tarjetas)
    document.addEventListener("click", (e) => {
      const fav = e.target.closest("[data-fav-id]");
      if (fav) {
        e.preventDefault();
        e.stopPropagation();
        alternarFav(fav.dataset.favId);
        return;
      }
      const share = e.target.closest("[data-share-lugar]");
      if (share) {
        e.preventDefault();
        e.stopPropagation();
        compartirLugar(share.dataset.shareLugar);
        return;
      }
      const abrir = e.target.closest("[data-abrir-lugar]");
      if (abrir) {
        e.preventDefault();
        abrirDetalle(abrir.dataset.abrirLugar);
      }
    });

    const bAm = el("btnAmigosHeader");
    if (bAm) bAm.onclick = () => mostrarVista("vAmigos");
    for (const b of document.querySelectorAll(".js-ir-amigos")) b.onclick = () => mostrarVista("vAmigos");
    for (const b of document.querySelectorAll(".js-ir-provincias")) b.onclick = () => mostrarVista("vProvincias");
    for (const b of document.querySelectorAll(".js-nuevo-recuerdo")) b.onclick = () => abrirNuevoRecuerdo();
    for (const b of document.querySelectorAll("[data-ir]")) b.onclick = () => mostrarVista(b.dataset.ir);
    for (const b of document.querySelectorAll("[data-ir-explorar]")) {
      b.onclick = () => irAExplorar({ cat: "todas", q: "", modo: b.dataset.irExplorar === "recomendados" ? "recomendados" : "todos" });
    }
    const bGuardP = el("btnGuardadosPerfil");
    if (bGuardP) bGuardP.onclick = mostrarGuardadosEnExplorar;
    const bTodosG = el("btnVerTodosGuardados");
    if (bTodosG) bTodosG.onclick = mostrarGuardadosEnExplorar;

    // Si se abre la ficha de provincia, la tarjeta del mapa se oculta vía CSS body.con-ficha
    const fichaEl = el("ficha");
    if (fichaEl) {
      fichaEl.addEventListener("click", (e) => {
        if (e.target.closest(".cerrar")) cerrarTarjetaMapa();
      });
    }
  }

  function abrirDesdeHash() {
    const params = new URLSearchParams(location.hash.slice(1));
    const id = params.get("lugar");
    if (id && destinoPorId(id)) {
      abrirDetalle(id);
      return true;
    }
    return false;
  }

  // ---------- Arranque de la capa visual ----------
  function iniciarDescubrimiento() {
    renderChipsInicio();
    renderSeccionesInicio();
    configurarBusquedaInicio();
    renderExplorar();
    configurarExplorar();
    configurarLightbox();
    configurarMapaUI();
    configurarRecuerdos();
    configurarBotonesGlobales();

    document.body.dataset.vista = "vMapa";
    asegurarMarcadoresCatalogo();
    sincronizarControlesMapa();
    aplicarFiltrosMapa();

    try { actualizarProvincias(); } catch {}
    refrescarStatsRecuerdos();
    renderListaRecuerdos();
    renderPerfilGuardados();

    window.addEventListener("hashchange", () => { abrirDesdeHash(); });

    if (!abrirDesdeHash()) mostrarVista("vInicio");
  }

  iniciarDescubrimiento();
})();
