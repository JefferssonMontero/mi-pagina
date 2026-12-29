const $ = (id) => document.getElementById(id);
const ISLA = [[-72.1, 17.45], [-68.25, 20.0]]; // República Dominicana
// Claves públicas: la privacidad la protegen las reglas de la base de datos
const SUPABASE_URL = "https://derhuzahmsuezizfjnyh.supabase.co";
const SUPABASE_KEY = "sb_publishable_y2mgerQTFht_0ocHlaEThQ_jHW1PrtL";

let nube = null;
let yo = null;          // mi fila en "miembros"
let miembros = new Map();
let lugares = [];
let marcadores = [];
let mapa = null;
let marcando = false;
let actual = null;
let fotosActuales = [];
let procesando = Promise.resolve();
const enlaces = new Map(); // ruta de foto -> enlace temporal
let huella = "";
let visitas = [];        // provincias tachadas por mí y mis amigos
let ocultos = [];        // lugares de amigos que quité de mi mapa
let amigoElegido = null;
let geo = null;          // límites de las provincias
let marcasProv = [];
const CRITERIOS = [["comida", "Comida"], ["ambiente", "Ambiente"], ["estadia", "Estadía"], ["atracciones", "Atracciones"]];
let puntos = {};         // estrellas del formulario

let relojAviso;
const avisar = (texto) => {
  $("aviso").textContent = texto;
  clearTimeout(relojAviso);
  if (texto) relojAviso = setTimeout(() => { $("aviso").textContent = ""; }, 6000);
};
const revisar = ({ data, error }) => { if (error) throw error; return data; };
const esMio = (lugar) => !lugar.user_id || (yo && lugar.user_id === yo.user_id);
const autor = (lugar) => miembros.get(lugar.user_id) || yo || { nombre: "Alguien", foto: CARAS.Perro };
const frase = (lugar) => `${autor(lugar).nombre} estuvo en ${lugar.nombre}`;

// ---------- Mapa 2D ----------
let satelite = false;

function crearMapa() {
  mapa = new maplibregl.Map({
    container: "mapa",
    style: "https://tiles.openfreemap.org/styles/liberty",
    bounds: ISLA,
    pitch: 0,
    maxPitch: 0,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    minZoom: 5.5,
    maxBounds: [[-79, 14], [-64, 23]],
  });
  mapa.touchZoomRotate.disableRotation();

  mapa.on("load", () => {
    estiloClaro();
    mapa.addSource("satelite", {
      type: "raster",
      tiles: ["https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"],
      tileSize: 256,
      maxzoom: 14,
      attribution: '<a href="https://s2maps.eu">Sentinel-2 cloudless</a> de EOX (datos Copernicus 2016)',
    });
    const primerTexto = mapa.getStyle().layers.find((c) => c.type === "symbol");
    mapa.addLayer({ id: "satelite", type: "raster", source: "satelite", layout: { visibility: satelite ? "visible" : "none" } },
      primerTexto && primerTexto.id);
    capasProvincias(primerTexto && primerTexto.id);
    crearIconos();
  });
  mapa.on("zoom", () => $("mapa").classList.toggle("lejos", mapa.getZoom() < 8.5));
  $("mapa").classList.add("lejos");

  mapa.on("click", (e) => {
    if (!marcando) {
      const c = provinciaDe(e.lngLat.lng, e.lngLat.lat);
      return c ? abrirFicha(c) : cerrarFicha();
    }
    cambiarMarcado(false);
    abrirFormulario({ lng: e.lngLat.lng, lat: e.lngLat.lat });
  });
}

// Colores suaves, parecidos a los del mapa del iPhone
function estiloClaro() {
  const pintarCapa = (id, propiedad, valor) => {
    try { mapa.setPaintProperty(id, propiedad, valor); } catch { /* la capa no admite ese color */ }
  };
  for (const capa of mapa.getStyle().layers) {
    const { id, type } = capa;
    const origen = capa["source-layer"] || "";
    if (type === "fill-extrusion" || type === "raster") mapa.setLayoutProperty(id, "visibility", "none");
    else if (type === "background") pintarCapa(id, "background-color", "#f8f6f0");
    else if (origen === "water" && type === "fill") pintarCapa(id, "fill-color", "#a6d5fa");
    else if (origen === "waterway" && type === "line") pintarCapa(id, "line-color", "#a6d5fa");
    else if ((origen === "park" || /wood|grass|park/.test(id)) && type === "fill") pintarCapa(id, "fill-color", "#c9eab4");
    else if (/residential/.test(id) && type === "fill") pintarCapa(id, "fill-color", "#f1efe9");
    else if (origen === "transportation" && type === "line" && !/rail|path/.test(id)) {
      const principal = /motorway|trunk|primary/.test(id);
      const borde = /casing/.test(id);
      pintarCapa(id, "line-color", principal ? (borde ? "#e9b949" : "#ffd97a") : (borde ? "#dedbd2" : "#ffffff"));
    }
  }
}

function irA(lugar) {
  mostrarVista("vMapa");
  if (mapa) mapa.flyTo({ center: [lugar.lng, lugar.lat], zoom: 14, duration: 1800 });
}

// ---------- Datos compartidos ----------
async function firmar(rutas) {
  const faltan = rutas.filter((r) => !(enlaces.get(r)?.vence > Date.now()));
  if (!faltan.length) return;
  for (const f of revisar(await nube.storage.from("fotos").createSignedUrls(faltan, 3600))) {
    if (f.signedUrl) enlaces.set(f.path, { url: f.signedUrl, vence: Date.now() + 50 * 60000 });
  }
}

async function cargar() {
  const sesion = revisar(await nube.auth.getSession()).session;
  if (!sesion) return;
  const gente = revisar(await nube.from("miembros").select());
  miembros = new Map(gente.map((m) => [m.user_id, m]));
  yo = miembros.get(sesion.user.id) || null;
  if (!yo) return;
  const filas = revisar(await nube.from("lugares").select().order("fecha", { ascending: false }));
  await firmar(filas.flatMap((l) => l.fotos));
  const marcadas = revisar(await nube.from("visitas").select());
  const quitados = revisar(await nube.from("ocultos").select()).map((o) => o.lugar_id);
  lugares = filas.filter((l) => !quitados.includes(l.id)).map((l) => ({ ...l, rutas: l.fotos, fotos: l.fotos.map((r) => enlaces.get(r)?.url).filter(Boolean) }));
  const nueva = JSON.stringify([gente, filas, marcadas, quitados]);
  if (nueva === huella) return;
  huella = nueva;
  visitas = marcadas;
  ocultos = quitados;
  mostrarPerfil();
  pintar();
}

// Sube las fotos nuevas y guarda el lugar
async function guardar(lugar, fotos) {
  const rutas = [];
  const subidas = [];
  try {
    for (const foto of fotos) {
      if (!foto.startsWith("data:")) {
        const ruta = (lugar.rutas || []).find((r) => enlaces.get(r)?.url === foto);
        if (ruta) rutas.push(ruta);
        continue;
      }
      const ruta = `${yo.grupo_id}/${yo.user_id}/${crypto.randomUUID()}.jpg`;
      const archivo = await (await fetch(foto)).blob();
      revisar(await nube.storage.from("fotos").upload(ruta, archivo, { contentType: "image/jpeg" }));
      rutas.push(ruta);
      subidas.push(ruta);
    }
    revisar(await nube.from("lugares").upsert({
      id: lugar.id, user_id: yo.user_id, grupo_id: yo.grupo_id, nombre: lugar.nombre,
      fecha: lugar.fecha || null, nota: lugar.nota, lat: lugar.lat, lng: lugar.lng, fotos: rutas, calificaciones: lugar.calificaciones || {},
    }));
  } catch (error) {
    if (subidas.length) await nube.storage.from("fotos").remove(subidas);
    throw error;
  }
  const sobran = (lugar.rutas || []).filter((r) => !rutas.includes(r));
  if (sobran.length) await nube.storage.from("fotos").remove(sobran);
}

// Sube los lugares que se habían guardado solo en este navegador
function subirLocales() {
  return new Promise((listo) => {
    const pedido = indexedDB.open("anndando", 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore("lugares", { keyPath: "id" });
    pedido.onerror = () => listo();
    pedido.onsuccess = () => {
      const db = pedido.result;
      const todos = db.transaction("lugares").objectStore("lugares").getAll();
      todos.onerror = () => listo();
      todos.onsuccess = async () => {
        for (const l of todos.result) {
          try {
            await guardar({ ...l, rutas: [] }, l.fotos.slice(0, 12));
            db.transaction("lugares", "readwrite").objectStore("lugares").delete(l.id);
          } catch { avisar("Algunos lugares antiguos no se pudieron subir todavía."); }
        }
        listo();
      };
    };
  });
}

// ---------- Lista y marcadores ----------
function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function imagen(src, clase, alt = "") {
  const img = crear("img", clase);
  img.src = src;
  img.alt = alt;
  img.loading = "lazy";
  return img;
}

function boton(texto, accion, clase) {
  const b = crear("button", clase, texto);
  b.type = "button";
  b.onclick = accion;
  return b;
}

// Publicación de un lugar, como en un muro
function publicacion(lugar) {
  const tarjeta = crear("article", "tarjeta");
  const cabeza = crear("div", "cabeza");
  const texto = crear("div");
  texto.append(crear("strong", "", frase(lugar)), crear("small", "", lugar.fecha || "Sin fecha"));
  cabeza.append(imagen(autor(lugar).foto, "cara"), texto);
  tarjeta.append(cabeza);
  if (lugar.nota) tarjeta.append(crear("p", "nota", lugar.nota));
  const notas = CRITERIOS.filter(([k]) => lugar.calificaciones?.[k]);
  if (notas.length) {
    const caja = crear("div", "calificaciones");
    for (const [k, nombre] of notas) {
      const n = Math.min(5, Math.max(1, Math.round(lugar.calificaciones[k])));
      caja.append(crear("span", "", nombre), crear("span", "oro", "★".repeat(n) + "☆".repeat(5 - n)));
    }
    tarjeta.append(caja);
  }
  if (lugar.fotos.length) {
    const galeria = crear("div", "galeria");
    galeria.append(...lugar.fotos.map((f) => imagen(f, "", "Foto de " + lugar.nombre)));
    tarjeta.append(galeria);
  }
  const pie = crear("div", "pie");
  pie.append(
    boton("🗺️ Ver en el mapa", () => irA(lugar)),
    boton(esMio(lugar) ? "✏️ Editar" : "👁️ Ver", () => abrirFormulario(lugar)),
  );
  if (!esMio(lugar)) pie.append(boton("🗑️ Quitar", () => ocultar(lugar)));
  tarjeta.append(pie);
  return tarjeta;
}

function llenar(id, elementos, vacio) {
  $(id).replaceChildren(...(elementos.length ? elementos : [crear("p", "vacio", vacio)]));
}

// ---------- Amigos ----------
async function ocultar(lugar) {
  if (!confirm(`¿Quitar «${lugar.nombre}» de tu mapa? Tu amigo lo seguirá viendo.`)) return false;
  try {
    revisar(await nube.from("ocultos").insert({ user_id: yo.user_id, lugar_id: lugar.id }));
    await cargar();
    return true;
  } catch { avisar("No se pudo quitar. Revisa tu conexión."); return false; }
}

async function eliminarAmigo(amigo) {
  if (!confirm(`¿Eliminar a ${amigo.nombre} de tus amigos? Dejarán de verse mutuamente.`)) return;
  try {
    revisar(await nube.rpc("quitar_amigo", { p_amigo: amigo.user_id }));
    amigoElegido = null;
    await cargar();
  } catch { avisar("No se pudo eliminar. Revisa tu conexión."); }
}

async function agregarAmigo(codigo) {
  try {
    const nombre = revisar(await nube.rpc("agregar_amigo", { p_codigo: codigo }));
    await cargar();
    avisar(`Ahora tú y ${nombre} son amigos 🎉`);
    return true;
  } catch { avisar("Ese código de invitación no es válido."); return false; }
}

function pintarAmigos() {
  const amigos = [...miembros.values()].filter((m) => m.user_id !== yo?.user_id);
  $("insignia").textContent = amigos.length > 99 ? "99+" : amigos.length;
  $("insignia").hidden = !amigos.length;
  llenar("amigos", amigos.map((m) => {
    const cuantos = lugares.filter((l) => l.user_id === m.user_id).length;
    const fila = crear("div", "amigo tarjeta");
    const ver = boton("", () => {
      amigoElegido = amigoElegido === m.user_id ? null : m.user_id;
      pintarAmigos();
    }, "ver");
    const texto = crear("span");
    texto.append(crear("strong", "", m.nombre), crear("small", "", cuantos === 1 ? "1 lugar" : `${cuantos} lugares`));
    ver.append(imagen(m.foto, "cara"), texto);
    ver.setAttribute("aria-expanded", amigoElegido === m.user_id);
    fila.append(ver, boton("Eliminar", () => eliminarAmigo(m), "peligro"));
    return fila;
  }), "Todavía no tienes amigos. ¡Invita al primero!");
  if (amigoElegido && miembros.has(amigoElegido)) {
    llenar("delAmigo", lugares.filter((l) => l.user_id === amigoElegido).map(publicacion), "No tiene lugares en tu mapa.");
  } else {
    $("delAmigo").replaceChildren();
  }
}

// ---------- Provincias ----------
const dentroAnillo = (x, y, anillo) => {
  let dentro = false;
  for (let i = 0, j = anillo.length - 1; i < anillo.length; j = i++) {
    const [xi, yi] = anillo[i], [xj, yj] = anillo[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
  }
  return dentro;
};

function provinciaDe(lng, lat) {
  for (const f of geo?.features || []) {
    const g = f.geometry;
    const partes = g.type === "MultiPolygon" ? g.coordinates : [g.coordinates];
    if (partes.some((p) => dentroAnillo(lng, lat, p[0]) && !p.slice(1).some((h) => dentroAnillo(lng, lat, h)))) return f.properties.c;
  }
  return null;
}

const conLugar = (c, usuario) => lugares.some((l) => l.user_id === usuario && provinciaDe(l.lng, l.lat) === c);
const visito = (c, usuario) => visitas.some((v) => v.user_id === usuario && v.provincia === c) || conLugar(c, usuario);
const misVisitadas = () => (yo ? PROVINCIAS.filter((p) => visito(p.c, yo.user_id)).map((p) => p.c) : []);
const amigosEn = (c) => [...miembros.values()].filter((m) => m.user_id !== yo?.user_id && visito(c, m.user_id)).map((m) => m.nombre);

async function alternar(c, origen) {
  if (!yo) return abrirPerfil();
  const marcada = visitas.some((v) => v.user_id === yo.user_id && v.provincia === c);
  if (conLugar(c, yo.user_id)) return avisar("Cuenta como visitada porque tienes un lugar guardado allí.");
  const antes = visitas;
  visitas = marcada
    ? visitas.filter((v) => !(v.user_id === yo.user_id && v.provincia === c))
    : [...visitas, { user_id: yo.user_id, grupo_id: yo.grupo_id, provincia: c }];
  actualizarProvincias();
  if (!marcada) celebrar(origen);
  try {
    const tabla = nube.from("visitas");
    revisar(await (marcada
      ? tabla.delete().eq("user_id", yo.user_id).eq("provincia", c)
      : tabla.insert({ user_id: yo.user_id, grupo_id: yo.grupo_id, provincia: c })));
  } catch {
    visitas = antes;
    actualizarProvincias();
    avisar("No se pudo guardar. Revisa tu conexión.");
  }
}

function celebrar(origen) {
  if (!origen) return;
  const { left, top, width, height } = origen.getBoundingClientRect();
  for (let i = 0; i < 12; i++) {
    const c = crear("span", "confeti", ["🎉", "✨", "⭐", "🌴"][i % 4]);
    c.style.left = left + width / 2 + "px";
    c.style.top = top + height / 2 + "px";
    c.style.setProperty("--x", Math.cos(i / 12 * 6.28) * 70 + "px");
    c.style.setProperty("--y", Math.sin(i / 12 * 6.28) * 70 + "px");
    document.body.append(c);
    setTimeout(() => c.remove(), 800);
  }
}

// La lista se crea una sola vez para que las animaciones se vean
const filasProv = new Map();
for (const p of [...PROVINCIAS].sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))) {
  const li = document.createElement("li");
  const ver = boton("", () => { irA(p); abrirFicha(p.c); }, "prov");
  const texto = crear("span", "texto");
  const extra = crear("small", "", p.dato);
  texto.append(crear("strong", "", p.nombre), extra);
  ver.append(crear("span", "icono", p.icono), texto);
  const check = boton("✓", () => alternar(p.c, check), "check");
  check.setAttribute("aria-label", "Marcar " + p.nombre + " como visitada");
  li.append(ver, check);
  $("listaProv").append(li);
  filasProv.set(p.c, { li, check, extra, p });
}

function actualizarProvincias() {
  const mias = misVisitadas();
  for (const [c, f] of filasProv) {
    const si = mias.includes(c);
    f.li.classList.toggle("hecha", si);
    f.check.setAttribute("aria-pressed", si);
    const amigos = amigosEn(c);
    f.extra.textContent = amigos.length ? `${f.p.dato} · Fue: ${amigos.join(", ")}` : f.p.dato;
  }
  const num = $("numProv");
  if (num.textContent !== String(mias.length)) {
    num.textContent = mias.length;
    num.classList.remove("salta");
    void num.offsetWidth;
    num.classList.add("salta");
  }
  $("barraProg").style.width = (mias.length / 32) * 100 + "%";
  if (mapa?.getLayer("prov-visitadas")) mapa.setFilter("prov-visitadas", ["in", ["get", "c"], ["literal", mias]]);
  for (const m of marcasProv) m.elemento.classList.toggle("hecha", mias.includes(m.c));
  if (!$("ficha").hidden) abrirFicha(Number($("ficha").dataset.c));
}

function capasProvincias(antesDe) {
  if (!geo || !mapa || mapa.getLayer("prov-linea")) return;
  mapa.addSource("provincias", { type: "geojson", data: geo, attribution: "Provincias: jeasoft / geodata-rd" });
  mapa.addLayer({ id: "prov-visitadas", type: "fill", source: "provincias", filter: ["in", ["get", "c"], ["literal", misVisitadas()]],
    paint: { "fill-color": "#34c759", "fill-opacity": 0.35 } }, antesDe);
  mapa.addLayer({ id: "prov-linea", type: "line", source: "provincias",
    paint: { "line-color": "#8e5bb5", "line-width": 1.4, "line-opacity": 0.85 } }, antesDe);
}

function crearIconos() {
  if (marcasProv.length) return;
  for (const p of PROVINCIAS) {
    const elemento = crear("button", "simbolo", p.icono);
    elemento.type = "button";
    elemento.setAttribute("aria-label", p.nombre);
    elemento.addEventListener("click", (e) => {
      e.stopPropagation();
      if (marcando) { cambiarMarcado(false); return abrirFormulario({ lng: p.lng, lat: p.lat }); }
      abrirFicha(p.c);
    });
    new maplibregl.Marker({ element: elemento }).setLngLat([p.lng, p.lat]).addTo(mapa);
    marcasProv.push({ c: p.c, elemento });
  }
  actualizarProvincias();
}

// Mini ventana de cada provincia
function abrirFicha(c) {
  const p = PROVINCIAS.find((x) => x.c === c);
  if (!p) return;
  const ficha = $("ficha");
  const si = misVisitadas().includes(c);
  const amigos = amigosEn(c);
  const texto = crear("div", "texto");
  texto.append(crear("strong", "", p.nombre), crear("small", "", p.dato));
  if (amigos.length) texto.append(crear("small", "", "Fue: " + amigos.join(", ")));
  const marcar = boton(si ? "✓ Visitada" : "Marcar visitada", () => alternar(c, marcar), si ? "visitada" : "principal");
  ficha.replaceChildren(crear("span", "icono", p.icono), texto, boton("×", cerrarFicha, "cerrar"), marcar);
  ficha.dataset.c = c;
  ficha.hidden = false;
}

function cerrarFicha() { $("ficha").hidden = true; }

fetch("provincias.geojson?v=10").then((r) => r.json()).then((datos) => {
  geo = datos;
  if (mapa?.getLayer("satelite")) capasProvincias(mapa.getStyle().layers.find((x) => x.type === "symbol")?.id);
  actualizarProvincias();
}).catch(() => avisar("No se pudieron cargar las provincias."));

function pintar() {
  lugares.sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""));
  const mios = lugares.filter(esMio);
  $("contador").textContent = mios.length === 1 ? "1 lugar visitado" : `${mios.length} lugares visitados`;
  llenar("lista", lugares.map(publicacion), "Aún no hay lugares. ¡Comparte el primero!");
  llenar("misLugares", mios.map(publicacion), "Todavía no has marcado lugares.");
  actualizarProvincias();
  pintarAmigos();
  $("btnRestaurar").hidden = !ocultos.length;
  $("btnRestaurar").textContent = `↩️ Recuperar lugares quitados (${ocultos.length})`;

  marcadores.forEach((m) => m.remove());
  marcadores = [];
  if (!mapa) return;
  for (const lugar of lugares) {
    const elemento = crear("div", "marcador");
    elemento.append(imagen(autor(lugar).foto), crear("span", "", frase(lugar)));
    elemento.addEventListener("click", (e) => {
      e.stopPropagation();
      abrirFormulario(lugar);
    });
    marcadores.push(new maplibregl.Marker({ element: elemento, anchor: "bottom" })
      .setLngLat([lugar.lng, lugar.lat])
      .addTo(mapa));
  }
}

// ---------- Pestañas ----------
function mostrarVista(vista) {
  for (const s of document.querySelectorAll(".vista-app")) s.hidden = s.id !== vista;
  for (const el of document.querySelectorAll(".solo-mapa")) el.hidden = vista !== "vMapa";
  for (const b of document.querySelectorAll("nav button")) {
    if (b.dataset.vista === vista) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  }
  if (vista !== "vMapa") {
    cerrarFicha();
    if (marcando) cambiarMarcado(false);
  }
}

for (const b of document.querySelectorAll("nav button")) b.onclick = () => { avisar(""); mostrarVista(b.dataset.vista); };
$("btnContador").onclick = () => mostrarVista("vProvincias");
$("btnPublicar").onclick = () => {
  mostrarVista("vMapa");
  avisar("Toca «Marcar en el mapa» o «Estoy aquí».");
};
mostrarVista("vInicio");

// ---------- Formulario ----------
function abrirFormulario(lugar) {
  if (!yo) return abrirPerfil();
  actual = lugar;
  fotosActuales = [...(lugar.fotos || [])];
  $("formulario").reset();
  const mio = esMio(lugar);
  $("tituloForm").textContent = !mio ? frase(lugar) : lugar.id ? "Editar recuerdo" : "Nuevo recuerdo";
  $("nombre").value = lugar.nombre || "";
  $("fecha").value = lugar.id ? lugar.fecha || "" : hoy();
  $("nota").value = lugar.nota || "";
  for (const id of ["nombre", "fecha", "nota"]) $(id).readOnly = !mio;
  $("fotos").parentElement.hidden = !mio;
  $("btnGuardar").hidden = !mio;
  $("btnBorrar").hidden = !lugar.id;
  $("btnBorrar").textContent = mio ? "Borrar lugar" : "Quitar de mi mapa";
  $("btnCancelar").textContent = mio ? "Cancelar" : "Cerrar";
  puntos = { ...(lugar.calificaciones || {}) };
  pintarEstrellas(mio);
  cerrarFicha();
  pintarFotos();
  $("dialogo").showModal();
}

function pintarEstrellas(editable) {
  const caja = $("estrellas");
  caja.replaceChildren(caja.querySelector("legend"));
  for (const [clave, nombre] of CRITERIOS) {
    const fila = crear("div", "fila");
    const botones = crear("div");
    for (let n = 1; n <= 5; n++) {
      const b = boton("★", () => {
        puntos[clave] = puntos[clave] === n ? 0 : n;
        [...botones.children].forEach((x, i) => {
          x.classList.toggle("on", i < puntos[clave]);
          x.setAttribute("aria-pressed", i < puntos[clave]);
        });
      }, "estrella" + (n <= (puntos[clave] || 0) ? " on" : ""));
      b.setAttribute("aria-label", `${nombre}: ${n} de 5`);
      b.disabled = !editable;
      botones.append(b);
    }
    fila.append(crear("span", "", nombre), botones);
    caja.append(fila);
  }
}

function hoy() {
  const d = new Date();
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function pintarFotos() {
  $("miniaturas").replaceChildren(...fotosActuales.map((src, i) => {
    const figura = document.createElement("figure");
    const img = document.createElement("img");
    img.src = src;
    img.alt = "Foto " + (i + 1);
    const quitar = document.createElement("button");
    quitar.type = "button";
    quitar.textContent = "×";
    quitar.setAttribute("aria-label", "Quitar foto " + (i + 1));
    quitar.onclick = () => { fotosActuales.splice(i, 1); pintarFotos(); };
    figura.append(img);
    if (esMio(actual)) figura.append(quitar);
    return figura;
  }));
}

// Reduce las fotos para que no llenen el almacenamiento
function reducir(archivo, maximo = 1280) {
  return new Promise((ok, mal) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, maximo / Math.max(img.width, img.height));
      const lienzo = document.createElement("canvas");
      lienzo.width = Math.round(img.width * escala);
      lienzo.height = Math.round(img.height * escala);
      lienzo.getContext("2d").drawImage(img, 0, 0, lienzo.width, lienzo.height);
      URL.revokeObjectURL(url);
      ok(lienzo.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => { URL.revokeObjectURL(url); mal(new Error("formato no compatible")); };
    img.src = url;
  });
}

$("fotos").onchange = (e) => {
  const archivos = [...e.target.files];
  const destino = fotosActuales;
  $("btnGuardar").disabled = true;
  procesando = procesando.then(async () => {
    for (const archivo of archivos) {
      try { destino.push(await reducir(archivo)); }
      catch { alert("No se pudo leer la foto " + archivo.name); }
    }
    if (destino === fotosActuales) pintarFotos();
  }).finally(() => { $("btnGuardar").disabled = false; });
};

$("formulario").onsubmit = async (e) => {
  e.preventDefault();
  if (!esMio(actual)) return;
  $("btnGuardar").disabled = true;
  await procesando;
  const lugar = {
    ...actual,
    id: actual.id || crypto.randomUUID(),
    nombre: $("nombre").value.trim() || "Sin nombre",
    fecha: $("fecha").value,
    nota: $("nota").value,
    calificaciones: puntos,
  };
  try {
    if (fotosActuales.length > 12) throw new Error("máximo");
    await guardar(lugar, fotosActuales);
    $("dialogo").close();
    await cargar();
    avisar("Recuerdo guardado ✅");
  } catch (error) {
    alert(error.message === "máximo" ? "Máximo 12 fotos por lugar." : "No se pudo guardar. Revisa tu conexión.");
  }
  $("btnGuardar").disabled = false;
};

$("btnCancelar").onclick = () => $("dialogo").close();

$("btnBorrar").onclick = async () => {
  if (!esMio(actual)) {
    if (await ocultar(actual)) $("dialogo").close();
    return;
  }
  if (!confirm("¿Borrar este lugar con sus fotos y notas?")) return;
  try {
    revisar(await nube.from("lugares").delete().eq("id", actual.id));
    if (actual.rutas?.length) await nube.storage.from("fotos").remove(actual.rutas);
    $("dialogo").close();
    await cargar();
  } catch { alert("No se pudo borrar. Revisa tu conexión."); }
};

// ---------- Botones ----------
function cambiarMarcado(valor) {
  marcando = valor;
  $("btnMarcar").classList.toggle("activo", valor);
  avisar(valor ? "Toca el mapa en el lugar que visitaste." : "");
}

$("btnMarcar").onclick = () => {
  if (!mapa) return avisar("El mapa no está disponible.");
  cambiarMarcado(!marcando);
};

$("btnAqui").onclick = () => {
  cambiarMarcado(false);
  if (!navigator.geolocation) return avisar("Tu navegador no permite obtener la ubicación.");
  avisar("Buscando tu ubicación…");
  navigator.geolocation.getCurrentPosition(
    ({ coords }) => {
      avisar("");
      const punto = { lat: coords.latitude, lng: coords.longitude };
      const [[oeste, sur], [este, norte]] = ISLA;
      if (punto.lng < oeste || punto.lng > este || punto.lat < sur || punto.lat > norte) {
        return avisar("Tu ubicación está fuera de República Dominicana.");
      }
      irA(punto);
      abrirFormulario(punto);
    },
    (error) => avisar(error.code === 1
      ? "Permiso de ubicación denegado. Actívalo en los ajustes del navegador."
      : "No se pudo obtener tu ubicación. Inténtalo de nuevo."),
    { enableHighAccuracy: true, timeout: 15000 }
  );
};

$("btnCapa").onclick = () => {
  if (!mapa) return;
  satelite = !satelite;
  $("btnCapa").textContent = satelite ? "🗺️ Mapa" : "🛰️ Satélite";
  if (mapa.getLayer("satelite")) mapa.setLayoutProperty("satelite", "visibility", satelite ? "visible" : "none");
};

$("btnIsla").onclick = () => {
  if (mapa) mapa.fitBounds(ISLA, { duration: 1200 });
};

// ---------- Perfil ----------
let fotoElegida = "";

function elegirFoto(src) {
  fotoElegida = src;
  $("vistaPerfil").src = src;
  for (const b of $("animales").children) b.setAttribute("aria-pressed", CARAS[b.title] === src);
}

function mostrarPerfil() {
  $("btnInvitar").hidden = !yo;
  if (!yo) return;
  for (const img of document.querySelectorAll(".miCara")) img.src = yo.foto;
  $("miNombre").textContent = yo.nombre;
}

function abrirPerfil() {
  if ($("dialogoPerfil").open) return;
  $("formPerfil").reset();
  $("errorPerfil").textContent = "";
  $("usuario").value = yo ? yo.nombre : "";
  $("campoCodigo").hidden = Boolean(yo);
  $("codigo").required = !yo;
  $("codigo").value = new URLSearchParams(location.hash.slice(1)).get("codigo") || "";
  $("btnCerrarPerfil").hidden = !yo;
  elegirFoto(yo ? yo.foto : CARAS.Perro);
  $("dialogoPerfil").showModal();
}

for (const [nombre, src] of Object.entries(CARAS)) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.title = nombre;
  const img = document.createElement("img");
  img.src = src;
  img.alt = nombre;
  boton.append(img);
  boton.onclick = () => { $("fotoPerfil").value = ""; elegirFoto(src); };
  $("animales").append(boton);
}

$("fotoPerfil").onchange = async (e) => {
  const archivo = e.target.files[0];
  if (!archivo) return;
  $("btnEntrar").disabled = true;
  try { elegirFoto(await reducir(archivo, 256)); }
  catch { alert("No se pudo leer esa foto."); }
  $("btnEntrar").disabled = false;
};

$("formPerfil").onsubmit = async (e) => {
  e.preventDefault();
  const nombre = $("usuario").value.trim();
  if (!nombre) return $("usuario").focus();
  $("btnEntrar").disabled = true;
  $("errorPerfil").textContent = "Conectando…";
  try {
    if (!revisar(await nube.auth.getSession()).session) revisar(await nube.auth.signInAnonymously());
    if (yo) {
      revisar(await nube.from("miembros").update({ nombre, foto: fotoElegida }).eq("user_id", yo.user_id));
    } else {
      revisar(await nube.rpc("unirse", { p_codigo: $("codigo").value, p_nombre: nombre, p_foto: fotoElegida }));
    }
    await cargar();
    if (!yo) throw new Error("sin perfil");
    $("dialogoPerfil").close();
    history.replaceState(null, "", location.pathname + location.search);
    await subirLocales();
    await cargar();
  } catch (error) {
    const m = String(error.message || "") + " " + String(error.code || "");
    $("errorPerfil").textContent = m.includes("codigo_invalido") ? "Ese código de invitación no es válido."
      : m.includes("nonymous") ? "Falta activar el acceso anónimo en Supabase."
      : "No se pudo entrar. Revisa tu conexión.";
  }
  $("btnEntrar").disabled = false;
};

async function invitar() {
  if (!yo) return abrirPerfil();
  let enlace;
  try {
    const { codigo } = revisar(await nube.from("invitaciones").select("codigo").single());
    enlace = `${location.origin}${location.pathname}#codigo=${codigo}`;
  } catch { return avisar("No se pudo crear la invitación."); }
  if (navigator.share) {
    try { await navigator.share({ title: "Anndando", text: "Agrégame en Anndando", url: enlace }); return; }
    catch (error) { if (error.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(enlace); avisar("Enlace copiado. Envíaselo a tu amigo."); }
  catch { prompt("Copia este enlace:", enlace); }
}
$("btnInvitar").onclick = $("btnInvitar2").onclick = invitar;

$("formAmigo").onsubmit = async (e) => {
  e.preventDefault();
  if (!yo) return abrirPerfil();
  if (await agregarAmigo($("codigoAmigo").value)) $("codigoAmigo").value = "";
};

$("btnRestaurar").onclick = async () => {
  try {
    revisar(await nube.from("ocultos").delete().eq("user_id", yo.user_id));
    await cargar();
  } catch { avisar("No se pudo recuperar. Revisa tu conexión."); }
};

// Si abro el enlace de un amigo teniendo ya perfil
async function revisarInvitacion() {
  const codigo = new URLSearchParams(location.hash.slice(1)).get("codigo");
  if (!yo || !codigo) return;
  history.replaceState(null, "", location.pathname + location.search);
  if (confirm("¿Aceptar esta invitación de amistad?")) await agregarAmigo(codigo);
}
window.addEventListener("hashchange", revisarInvitacion);

$("btnPerfil").onclick = abrirPerfil;
$("btnCerrarPerfil").onclick = () => $("dialogoPerfil").close();
// Sin perfil no se puede usar la app
$("dialogoPerfil").addEventListener("cancel", (e) => { if (!yo) e.preventDefault(); });
$("dialogoPerfil").addEventListener("close", () => { if (!yo) abrirPerfil(); });

// ---------- Inicio ----------
const refrescar = () => {
  if (yo && !document.hidden && !document.querySelector("dialog[open]")) cargar().catch(() => {});
};
setInterval(refrescar, 60000);
document.addEventListener("visibilitychange", refrescar);

(async () => {
  try {
    crearMapa();
  } catch {
    mapa = null;
    avisar("No se pudo cargar el mapa 3D. Revisa tu conexión o prueba otro navegador.");
  }
  mostrarPerfil();
  if (!window.supabase) return avisar("No se pudo conectar con el grupo. Revisa tu conexión y recarga.");
  nube = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  try {
    await cargar();
    if (!yo) abrirPerfil();
    else await revisarInvitacion();
  } catch {
    avisar("No se pudo cargar el grupo. Revisa tu conexión y recarga.");
  }
})();
