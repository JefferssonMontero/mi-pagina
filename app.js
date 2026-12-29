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
let actual = null;
let fotosActuales = [];
let procesando = Promise.resolve();
const enlaces = new Map(); // ruta de foto -> enlace temporal
let huella = "";
let visitas = [];        // provincias tachadas por mí y mis amigos
const pendientes = new Map(); // vista previa -> archivo nuevo (videos)
const videosLocales = new Set();
let amigoElegido = null;
let reacciones = [];     // reacciones a las fotos de las historias
const EMOJIS = ["❤️", "😍", "🔥", "😂", "😮", "👏"];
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

// ---------- Ventanas propias (nada de avisos del navegador) ----------
function ventana(titulo, botones, extra = []) {
  return new Promise((listo) => {
    const d = crear("dialog", "modal");
    const fila = crear("div", "botones");
    for (const [texto, valor, clase, accion] of botones) {
      fila.append(boton(texto, () => (accion ? accion() : d.close(valor)), clase));
    }
    const h = crear("h2", "", titulo);
    h.tabIndex = -1;
    h.autofocus = true;
    d.append(h, ...extra, fila);
    d.addEventListener("close", () => { d.remove(); listo(d.returnValue === "si"); });
    document.body.append(d);
    d.showModal();
  });
}
const confirmar = (texto, si = "Aceptar", clase = "principal") => ventana(texto, [["Cancelar", "no"], [si, "si", clase]]);
const alerta = (texto) => ventana(texto, [["Entendido", "si", "principal"]]);

// ---------- Mapa 2D ----------

// Solo se dibuja República Dominicana: el resto queda tapado por la máscara
const COSTAS = [-72.02, 17.46, -68.32, 19.94];

async function estiloMapa() {
  try {
    const estilo = await (await fetch("https://tiles.openfreemap.org/styles/liberty")).json();
    estilo.layers = estilo.layers.filter((c) => c.type === "background" || c.type === "symbol");
    return estilo; // nombres de calles y pueblos sobre el satélite
  } catch {
    return { version: 8, sources: {}, layers: [] };
  }
}

async function crearMapa() {
  mapa = new maplibregl.Map({
    container: "mapa",
    style: await estiloMapa(),
    bounds: ISLA,
    pitch: 0,
    maxPitch: 0,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    minZoom: 6,
    maxBounds: [[-74, 14.5], [-66.3, 23]],
    renderWorldCopies: false,
  });
  mapa.touchZoomRotate.disableRotation();

  mapa.on("load", () => {
    mapa.addSource("satelite", {
      type: "raster",
      tiles: ["https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"],
      tileSize: 256,
      maxzoom: 14,
      bounds: COSTAS,
      attribution: '<a href="https://s2maps.eu">Sentinel-2 cloudless</a> de EOX (datos Copernicus 2016)',
    });
    const primerTexto = mapa.getStyle().layers.find((c) => c.type === "symbol");
    mapa.addLayer({ id: "satelite", type: "raster", source: "satelite" }, primerTexto && primerTexto.id);
    capasProvincias(primerTexto && primerTexto.id);
    mapa.addSource("mascara", { type: "geojson", data: "mascara.geojson?v=15" });
    mapa.addLayer({ id: "mascara", type: "fill", source: "mascara", paint: { "fill-color": "#cfeafc", "fill-antialias": false } });
    crearIconos();
  });
  mapa.on("zoom", () => $("mapa").classList.toggle("lejos", mapa.getZoom() < 8.5));
  $("mapa").classList.add("lejos");

  mapa.on("click", (e) => {
    const { lng, lat } = e.lngLat;
    if (lng > -68.82 && lng < -68.55 && lat > 18.08 && lat < 18.23) return abrirSaona();
    const c = provinciaDe(lng, lat);
    return c ? abrirFicha(c) : cerrarFicha();
  });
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
  if (!yo) {
    const { error } = await nube.auth.getUser();
    if (error && [401, 403, 404].includes(error.status)) await nube.auth.signOut({ scope: "local" });
    return;
  }
  const filas = revisar(await nube.from("lugares").select().order("fecha", { ascending: false }));
  await firmar(filas.flatMap((l) => l.fotos));
  const marcadas = revisar(await nube.from("visitas").select());
  lugares = filas.map((l) => ({ ...l, rutas: l.fotos, fotos: l.fotos.map((r) => enlaces.get(r)?.url).filter(Boolean) }));
  const reaccionadas = (await nube.from("reacciones").select()).data || [];
  const nueva = JSON.stringify([gente, filas, marcadas, reaccionadas]);
  if (nueva === huella) return;
  huella = nueva;
  visitas = marcadas;
  reacciones = reaccionadas;
  mostrarPerfil();
  pintar();
}

// Sube las fotos nuevas y guarda el lugar
async function guardar(lugar, fotos) {
  const rutas = [];
  const subidas = [];
  try {
    for (const foto of fotos) {
      if (pendientes.has(foto)) {
        const archivo = pendientes.get(foto);
        const ext = (archivo.name.split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp4";
        const ruta = `${yo.grupo_id}/${yo.user_id}/${crypto.randomUUID()}.${ext}`;
        revisar(await nube.storage.from("fotos").upload(ruta, archivo, { contentType: archivo.type || "video/mp4" }));
        rutas.push(ruta);
        subidas.push(ruta);
        pendientes.delete(foto);
        continue;
      }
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

const esVideo = (src) => videosLocales.has(src) || /\.(mp4|mov|webm)(\?|$)/i.test(src);

function medio(src, clase, alt = "") {
  if (!esVideo(src)) return imagen(src, clase, alt);
  const v = crear("video", clase);
  v.src = src;
  v.muted = true;
  v.playsInline = true;
  v.preload = "metadata";
  v.setAttribute("aria-label", alt || "Video");
  return v;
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
    galeria.append(...lugar.fotos.map((f) => medio(f, "", "Recuerdo de " + lugar.nombre)));
    tarjeta.append(galeria);
  }
  const pie = crear("div", "pie");
  pie.append(
    boton("Ver en el mapa", () => irA(lugar)),
    boton(esMio(lugar) ? "Editar" : "Ver", () => abrirFormulario(lugar)),
  );
  tarjeta.append(pie);
  return tarjeta;
}

function llenar(id, elementos, vacio) {
  $(id).replaceChildren(...(elementos.length ? elementos : [crear("p", "vacio", vacio)]));
}

// ---------- Amigos ----------
async function eliminarAmigo(amigo) {
  if (!(await confirmar(`¿Eliminar a ${amigo.nombre} de tus amigos? Dejarán de verse mutuamente.`, "Eliminar", "peligro"))) return;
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
    const fila = crear("div", "amigo tarjeta");
    const cabeza = boton("", () => {
      amigoElegido = amigoElegido === m.user_id ? null : m.user_id;
      pintarAmigos();
    }, "ver");
    const texto = crear("span");
    const total = provinciasDe(m.user_id).length;
    texto.append(crear("strong", "", m.nombre), crear("small", "", total === 1 ? "1 provincia" : `${total} provincias`));
    cabeza.append(imagen(m.foto, "cara"), texto);
    cabeza.setAttribute("aria-expanded", amigoElegido === m.user_id);
    fila.append(cabeza);
    if (amigoElegido === m.user_id) {
      const opciones = crear("div", "opciones");
      opciones.append(boton("👤 Ver perfil", () => verPerfil(m.user_id), "principal"), boton("Eliminar", () => eliminarAmigo(m), "peligro"));
      fila.append(opciones);
    }
    return fila;
  }), "Todavía no tienes amigos. ¡Invita al primero!");
  pintarPerfilAmigo();
}

let perfilAbierto = null;

const provinciasDe = (usuario) => PROVINCIAS.filter((p) => visito(p.c, usuario));

function verPerfil(usuario) {
  perfilAbierto = usuario;
  cerrarFicha(true);
  pintarPerfilAmigo();
  mostrarVista("vAmigo");
  $("vAmigo").scrollTop = 0;
}

function pintarPerfilAmigo() {
  const amigo = miembros.get(perfilAbierto);
  if (!amigo) {
    if (!$("vAmigo").hidden) mostrarVista("vAmigos");
    return;
  }
  const suyos = lugares.filter((l) => l.user_id === amigo.user_id);
  const visitadas = provinciasDe(amigo.user_id);
  const portada = crear("div", "tarjeta portada");
  portada.append(imagen(amigo.foto, "miCaraAmigo"), crear("h2", "", amigo.nombre), crear("p", "", `${visitadas.length}/32 provincias visitadas`));
  const caja = crear("div", "tarjeta visitados");
  const fila = crear("div", "historias");
  const todas = PROVINCIAS.filter((p) => visito(p.c, amigo.user_id) || fotosDe(p.c, amigo.user_id).length);
  fila.append(...(todas.length ? todas.map((p) => burbuja(p, amigo.user_id)) : [crear("p", "vacio", "Aún no ha marcado provincias.")]));
  caja.append(crear("h3", "", "Lugares que ha visitado"), fila);
  $("perfilAmigo").replaceChildren(portada, caja, ...suyos.map(publicacion));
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

const visito = (c, usuario) => visitas.some((v) => v.user_id === usuario && v.provincia === c);
const misVisitadas = () => (yo ? PROVINCIAS.filter((p) => visito(p.c, yo.user_id)).map((p) => p.c) : []);
const amigosEn = (c) => [...miembros.values()].filter((m) => m.user_id !== yo?.user_id && visito(c, m.user_id)).map((m) => m.nombre);

async function alternar(c, origen) {
  if (!yo) return abrirPerfil();
  const marcada = visitas.some((v) => v.user_id === yo.user_id && v.provincia === c);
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
  const check = boton("✓", () => (visito(p.c, yo?.user_id) ? desmarcar(p.c) : marcarVisitada(p.c, check)), "check");
  check.setAttribute("aria-label", "Marcar " + p.nombre + " como visitada");
  const quitar = boton("Desmarcar", () => desmarcar(p.c), "desmarcar");
  li.append(ver, quitar, check);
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
  pintarInicio();
  if (mapa?.getLayer("prov-visitadas")) mapa.setFilter("prov-visitadas", ["in", ["get", "c"], ["literal", mias]]);
  for (const m of marcasProv) m.elemento.classList.toggle("hecha", mias.includes(m.c));
  if (!$("ficha").hidden && !$("ficha").classList.contains("cerrando") && $("ficha").dataset.c) abrirFicha(Number($("ficha").dataset.c));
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
      abrirFicha(p.c);
    });
    new maplibregl.Marker({ element: elemento }).setLngLat([p.lng, p.lat]).addTo(mapa);
    marcasProv.push({ c: p.c, elemento });
  }
  const saona = boton("🐚", (e) => { e.stopPropagation(); abrirSaona(); }, "simbolo");
  saona.setAttribute("aria-label", "Isla Saona");
  new maplibregl.Marker({ element: saona }).setLngLat([-68.7, 18.16]).addTo(mapa);
  actualizarProvincias();
}

async function desmarcar(c) {
  const p = PROVINCIAS.find((x) => x.c === c);
  if (await confirmar(`¿Desmarcar ${p.nombre}? Tus recuerdos y fotos no se borran.`, "Desmarcar")) alternar(c);
}

// Marcar como visitada abre de una vez el recuerdo (fotos, notas y estrellas)
function marcarVisitada(c, origen) {
  if (!yo) return abrirPerfil();
  const p = PROVINCIAS.find((x) => x.c === c);
  if (!visito(c, yo.user_id)) alternar(c, origen);
  abrirFormulario({ lat: p.lat, lng: p.lng, nombre: p.nombre });
}

// Mini ventana de cada provincia
let cierre;
const colorDe = (c) => ["rojo", "azul", "blanco"][c % 3];

function mostrarFicha(color, partes) {
  const ficha = $("ficha");
  clearTimeout(cierre);
  ficha.className = color;
  ficha.replaceChildren(boton("×", () => cerrarFicha(), "cerrar"), ...partes);
  ficha.hidden = false;
  ficha.scrollTop = 0;
}

function encabezado(icono, nombre, dato) {
  const caja = crear("div", "titulo");
  const texto = crear("div");
  texto.append(crear("strong", "", nombre), crear("small", "", dato));
  caja.append(crear("span", "icono", icono), texto);
  return caja;
}

function etiquetas(lista) {
  const caja = crear("div", "etiquetas");
  caja.append(...lista.map((x) => crear("span", "", x)));
  return caja;
}

function abrirFicha(c) {
  const p = PROVINCIAS.find((x) => x.c === c);
  if (!p) return;
  const h = HISTORIAS[c];
  const amigos = amigosEn(c);
  const partes = [encabezado(p.icono, p.nombre, p.dato), crear("p", "", h.h), etiquetas(h.f)];
  if (h.n) partes.push(crear("p", "extra", "Nació aquí: " + h.n));
  const fiesta = proximasFiestas().find((f) => f.c === c);
  if (fiesta) partes.push(crear("p", "extra", `${fiesta.nombre} · ${fiesta.cuando}`));
  if (amigos.length) partes.push(crear("p", "extra", "Fue: " + amigos.join(", ")));
  const si = misVisitadas().includes(c);
  const accion = boton(si ? "✓ Visitada · Añadir recuerdo" : "Marcar como visitada", () => marcarVisitada(c, accion), "accion");
  partes.push(accion);
  if (si) partes.push(boton("Desmarcar (la marqué por error)", () => desmarcar(c), "accion secundaria"));
  mostrarFicha(colorDe(c), partes);
  $("ficha").dataset.c = c;
}

function abrirSaona() {
  mostrarFicha("azul", [
    encabezado("🐚", "Isla Saona", "Parque Nacional Cotubanamá"),
    crear("p", "", "Isla habitada por los taínos, hoy protegida. Pertenece a La Altagracia y se llega en bote desde Bayahíbe."),
    etiquetas(["Piscinas naturales", "Estrellas de mar", "Playas de palmeras"]),
    boton("Ver La Altagracia", () => abrirFicha(11), "accion"),
  ]);
  delete $("ficha").dataset.c;
}

function cerrarFicha(alInstante) {
  const ficha = $("ficha");
  clearTimeout(cierre);
  if (ficha.hidden) return;
  if (alInstante === true) { ficha.hidden = true; return; }
  ficha.classList.add("cerrando");
  cierre = setTimeout(() => { ficha.hidden = true; ficha.classList.remove("cerrando"); }, 260);
}

// ---------- Lugares visitados, como historias ----------
let historia = null; // { c, fotos, i, reloj }

const lugaresDe = (c) => lugares.filter((l) => provinciaDe(l.lng, l.lat) === c);
const fotosDe = (c, usuario) =>
  fotosDeLugares(lugaresDe(c).filter((l) => l.user_id === usuario));
const fotosDeLugares = (lista) =>
  lista.flatMap((l) => (l.rutas || []).map((ruta) => ({ ruta, src: enlaces.get(ruta)?.url, lugar: l })).filter((f) => f.src));

function burbuja(p, usuario) {
  const fotos = fotosDe(p.c, usuario);
  const b = boton("", () => abrirHistoria(p.c, usuario), "burbuja" + (fotos.length ? " con-fotos" : ""));
  const aro = crear("span", "aro");
  aro.append(fotos.length ? medio(fotos[0].src, "") : crear("span", "", p.icono));
  b.append(aro, crear("small", "", p.nombre));
  return b;
}

function pintarHistorias() {
  const mias = yo ? PROVINCIAS.filter((p) => visito(p.c, yo.user_id) || fotosDe(p.c, yo.user_id).length) : [];
  llenar("historias", mias.map((p) => burbuja(p, yo.user_id)), "Marca tu primera provincia para verla aquí.");

  // Historias de mis amigos, como en Instagram
  const amigos = [...miembros.values()].filter((m) => m.user_id !== yo?.user_id);
  const conFotos = amigos.filter((m) => fotosDeLugares(lugares.filter((l) => l.user_id === m.user_id)).length);
  $("historiasAmigos").hidden = !conFotos.length;
  $("aros").replaceChildren(...conFotos.map((m) => {
    const b = boton("", () => abrirHistoria(null, m.user_id), "burbuja con-fotos");
    const aro = crear("span", "aro");
    aro.append(imagen(m.foto, ""));
    b.append(aro, crear("small", "", m.nombre));
    return b;
  }));
  $("deAmigos").hidden = !amigos.length;
  $("listaDeAmigos").replaceChildren(...amigos.map((m) => {
    const fila = boton("", () => verPerfil(m.user_id), "fila-amigo");
    const texto = crear("span");
    const suyas = provinciasDe(m.user_id);
    texto.append(crear("strong", "", m.nombre),
      crear("small", "", suyas.length ? suyas.map((p) => `${p.icono} ${p.nombre}`).join(" · ") : "Aún no ha marcado provincias"));
    fila.append(imagen(m.foto, "cara"), texto);
    return fila;
  }));
}

function abrirHistoria(c, usuario) {
  const fotos = c ? fotosDe(c, usuario) : fotosDeLugares(lugares.filter((l) => l.user_id === usuario));
  historia = { c, usuario, fotos, i: 0 };
  $("visor").showModal();
  mostrarHistoria();
}

function mostrarHistoria() {
  clearTimeout(historia.reloj);
  const p = PROVINCIAS.find((x) => x.c === historia.c);
  const actualFoto = historia.fotos[historia.i];
  $("barras").replaceChildren(...historia.fotos.map((_, i) => crear("i", i < historia.i ? "lista" : i === historia.i ? "activa" : "")));
  $("visorTitulo").textContent = p ? `${p.icono} ${p.nombre}` : miembros.get(historia.usuario)?.nombre || "";
  pintarReacciones();
  if (!actualFoto) {
    const vacio = crear("div", "sin-fotos");
    vacio.append(crear("span", "", p.icono), crear("p", "", "Todavía no hay fotos de " + p.nombre));
    if (historia.usuario === yo?.user_id) vacio.append(boton("Añadir fotos", () => { cerrarHistoria(); marcarVisitada(p.c); }, "principal"));
    $("escena").replaceChildren(vacio);
    $("visorPie").textContent = "";
    return;
  }
  const el = medio(actualFoto.src, "", "Recuerdo de " + actualFoto.lugar.nombre);
  if (el.tagName === "VIDEO") { el.autoplay = true; el.loop = true; el.muted = true; el.controls = false; }
  else el.loading = "eager";
  $("escena").replaceChildren(el);
  $("visorPie").textContent = `${frase(actualFoto.lugar)}${actualFoto.lugar.nota ? " · " + actualFoto.lugar.nota : ""}`;
  historia.reloj = setTimeout(() => moverHistoria(1), 5000);
}

function pintarReacciones() {
  const foto = historia?.fotos[historia.i];
  const caja = $("reacciones");
  if (!foto || !yo) return caja.replaceChildren();
  if (historia.usuario === yo.user_id) {
    const recibidas = reacciones.filter((r) => r.ruta === foto.ruta);
    return caja.replaceChildren(...recibidas.map((r) => crear("span", "recibida", `${r.emoji} ${miembros.get(r.user_id)?.nombre || "Alguien"}`)));
  }
  const mia = reacciones.find((r) => r.ruta === foto.ruta && r.user_id === yo.user_id);
  caja.replaceChildren(...EMOJIS.map((emoji) => {
    const b = boton(emoji, () => reaccionar(foto, emoji, b), "emoji");
    b.setAttribute("aria-label", "Reaccionar con " + emoji);
    b.setAttribute("aria-pressed", mia?.emoji === emoji);
    return b;
  }));
}

async function reaccionar(foto, emoji, origen) {
  const antes = reacciones;
  const mia = antes.find((r) => r.ruta === foto.ruta && r.user_id === yo.user_id);
  const quitar = mia?.emoji === emoji;
  const nueva = { ruta: foto.ruta, user_id: yo.user_id, owner: foto.lugar.user_id, emoji };
  reacciones = antes.filter((r) => r !== mia);
  if (!quitar) { reacciones.push(nueva); flotar(origen, emoji); }
  pintarReacciones();
  try {
    const tabla = nube.from("reacciones");
    revisar(await (quitar ? tabla.delete().eq("ruta", foto.ruta).eq("user_id", yo.user_id) : tabla.upsert(nueva, { onConflict: "ruta,user_id" })));
  } catch {
    reacciones = antes;
    pintarReacciones();
    origen.closest("dialog")?.append(crear("p", "error-visor", "No se pudo guardar la reacción."));
    setTimeout(() => document.querySelector(".error-visor")?.remove(), 3000);
  }
}

// El emoji sube flotando dentro de la historia
function flotar(origen, emoji) {
  const { left, top, width } = origen.getBoundingClientRect();
  const e = crear("span", "flota", emoji);
  e.style.left = left + width / 2 - 20 + "px";
  e.style.top = top - 10 + "px";
  $("visor").append(e);
  setTimeout(() => e.remove(), 900);
}

function moverHistoria(paso) {
  if (!historia) return;
  const i = historia.i + paso;
  if (i >= historia.fotos.length) return cerrarHistoria();
  historia.i = Math.max(0, i);
  mostrarHistoria();
}

function cerrarHistoria() { $("visor").close(); }

$("visor").addEventListener("close", () => { clearTimeout(historia?.reloj); historia = null; });
$("visorCerrar").onclick = cerrarHistoria;
$("escena").onclick = (e) => {
  if (!historia?.fotos.length) return;
  moverHistoria(e.clientX < window.innerWidth / 3 ? -1 : 1);
};

// ---------- Inicio: fiestas y recomendaciones ----------
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

function proximasFiestas() {
  const ahora = new Date();
  const hoyDia = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  return FIESTAS.map(([m, d, mf, df, c, nombre]) => {
    let anio = hoyDia.getFullYear();
    if (new Date(anio, mf - 1, df) < hoyDia) anio++;
    const inicio = new Date(anio, m - 1, d);
    const faltan = Math.round((inicio - hoyDia) / 86400000);
    const rango = m !== mf || d !== df ? ` al ${df} ${MESES[mf - 1]}` : "";
    const cuando = faltan <= 0 ? "¡Ahora!" : faltan === 1 ? "Mañana" : `${d} ${MESES[m - 1]}${rango}`;
    return { c, nombre, cuando, faltan };
  }).sort((a, b) => a.faltan - b.faltan);
}

function pintarInicio() {
  pintarHistorias();
  const fiestas = crear("article", "tarjeta fiestas");
  fiestas.append(crear("h3", "", "Próximas celebraciones"));
  for (const f of proximasFiestas().slice(0, 4)) {
    const p = PROVINCIAS.find((x) => x.c === f.c);
    const fila = boton("", () => abrirFicha(f.c), "fiesta");
    const texto = crear("span");
    texto.append(crear("strong", "", f.nombre), crear("small", "", `${p.nombre} · ${f.cuando}`));
    fila.append(crear("span", "icono", p.icono), texto);
    fiestas.append(fila);
  }
  $("fiestas").replaceChildren(fiestas);

  // Tres recomendaciones que cambian cada día, primero las que faltan
  const mias = misVisitadas();
  const dia = Math.floor(Date.now() / 86400000);
  const faltan = PROVINCIAS.filter((p) => !mias.includes(p.c));
  const fuente = faltan.length >= 3 ? faltan : PROVINCIAS;
  $("articulos").replaceChildren(...[0, 1, 2].map((i) => {
    const p = fuente[(dia * 3 + i * 11) % fuente.length];
    const h = HISTORIAS[p.c];
    const art = crear("article", "tarjeta articulo");
    const portada = crear("div", "portada-art " + colorDe(p.c));
    portada.append(crear("span", "", p.icono), crear("h3", "", `¿Ya conoces ${p.nombre}?`));
    const pie = crear("div", "pie");
    pie.append(boton("Leer más", () => abrirFicha(p.c)), boton("Ver en el mapa", () => { irA({ ...p }); mapa?.flyTo({ center: [p.lng, p.lat], zoom: 9.5 }); abrirFicha(p.c); }));
    art.append(portada, crear("p", "nota", h.h), etiquetas(h.f), pie);
    return art;
  }));
}

fetch("provincias.geojson?v=14").then((r) => r.json()).then((datos) => {
  geo = datos;
  if (mapa?.getLayer("satelite")) capasProvincias(mapa.getStyle().layers.find((x) => x.type === "symbol")?.id);
  actualizarProvincias();
}).catch(() => avisar("No se pudieron cargar las provincias."));

function pintar() {
  lugares.sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""));
  const mios = lugares.filter(esMio);
  $("contador").textContent = mios.length === 1 ? "1 lugar visitado" : `${mios.length} lugares visitados`;
  llenar("lista", mios.map(publicacion), "Aún no tienes recuerdos. ¡Comparte el primero!");
  llenar("misLugares", mios.map(publicacion), "Todavía no has marcado lugares.");
  actualizarProvincias();
  pintarAmigos();

  marcadores.forEach((m) => m.remove());
  marcadores = [];
  if (!mapa) return;
  for (const lugar of lugares) {
    const elemento = crear("div", "marcador");
    elemento.append(imagen(autor(lugar).foto), crear("span", "", frase(lugar)));
    elemento.addEventListener("click", (e) => {
      e.stopPropagation();
      if (esMio(lugar)) abrirFormulario(lugar);
      else verPerfil(lugar.user_id);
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
    if (b.dataset.vista === (vista === "vAmigo" ? "vAmigos" : vista)) b.setAttribute("aria-current", "page");
    else b.removeAttribute("aria-current");
  }
  if (vista !== "vMapa") {
    cerrarFicha(true);
  }
}

for (const b of document.querySelectorAll("nav button")) b.onclick = () => { avisar(""); mostrarVista(b.dataset.vista); };
$("btnLogo").onclick = () => {
  avisar("");
  mostrarVista("vMapa");
  cerrarFicha();
  mapa?.fitBounds(ISLA, { duration: 900 });
};
$("btnContador").onclick = () => mostrarVista("vProvincias");
$("btnPublicar").onclick = () => {
  mostrarVista("vProvincias");
  avisar("Marca la provincia que visitaste.");
};
$("btnVolver").onclick = () => mostrarVista("vAmigos");
mostrarVista("vMapa");

// ---------- Formulario ----------
function abrirFormulario(lugar) {
  if (!yo) return abrirPerfil();
  actual = lugar;
  fotosActuales = [...(lugar.fotos || [])];
  $("formulario").reset();
  const mio = esMio(lugar);
  $("tituloForm").textContent = !mio ? frase(lugar) : lugar.id ? "Editar visita" : "Nueva visita";
  $("nombre").value = lugar.nombre || "";
  $("fecha").value = lugar.id ? lugar.fecha || "" : hoy();
  $("nota").value = lugar.nota || "";
  for (const id of ["nombre", "fecha", "nota"]) $(id).readOnly = !mio;
  $("zonaFotos").hidden = !mio;
  $("btnGuardar").hidden = !mio;
  $("btnBorrar").hidden = !mio || !lugar.id;
  $("btnCancelar").textContent = mio ? "Cancelar" : "Cerrar";
  puntos = { ...(lugar.calificaciones || {}) };
  pintarEstrellas(mio);
  cerrarFicha(true);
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
  const celdas = fotosActuales.map((src, i) => {
    const figura = document.createElement("figure");
    figura.append(medio(src, "", "Archivo " + (i + 1)));
    if (esMio(actual)) {
      const quitar = document.createElement("button");
      quitar.type = "button";
      quitar.textContent = "×";
      quitar.setAttribute("aria-label", "Quitar archivo " + (i + 1));
      quitar.onclick = () => { fotosActuales.splice(i, 1); pintarFotos(); };
      figura.append(quitar);
    }
    return figura;
  });
  $("miniaturas").replaceChildren(...celdas);
  $("contadorFotos").textContent = `${fotosActuales.length}/12`;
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
      if (destino.length >= 12) { alerta("Máximo 12 fotos o videos por visita."); break; }
      try {
        if (archivo.type.startsWith("video/")) {
          const url = URL.createObjectURL(archivo);
          pendientes.set(url, archivo);
          videosLocales.add(url);
          destino.push(url);
        } else {
          destino.push(await reducir(archivo));
        }
      } catch { alerta("No se pudo leer el archivo " + archivo.name); }
    }
    if (destino === fotosActuales) pintarFotos();
  }).finally(() => { $("btnGuardar").disabled = false; });
};

$("formulario").onsubmit = async (e) => {
  e.preventDefault();
  if (!esMio(actual)) return;
  if (!$("nombre").value.trim()) { await alerta("Escribe el nombre del lugar."); return $("nombre").focus(); }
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
    const prov = provinciaDe(lugar.lng, lugar.lat);
    const nuevoRecuerdo = !actual.id;
    $("dialogo").close();
    await cargar();
    if (nuevoRecuerdo && prov && !visito(prov, yo.user_id)) await alternar(prov);
    avisar("Recuerdo guardado ✅");
  } catch (error) {
    alerta(error.message === "máximo" ? "Máximo 12 fotos por lugar." : "No se pudo guardar. Revisa tu conexión.");
  }
  $("btnGuardar").disabled = false;
};

$("btnCancelar").onclick = () => $("dialogo").close();

$("btnBorrar").onclick = async () => {
  if (!esMio(actual)) return;
  if (!(await confirmar("¿Borrar este recuerdo con sus fotos y notas?", "Borrar", "peligro"))) return;
  try {
    const prov = provinciaDe(actual.lng, actual.lat);
    const quedan = lugares.some((l) => l.user_id === yo.user_id && l.id !== actual.id && provinciaDe(l.lng, l.lat) === prov);
    revisar(await nube.from("lugares").delete().eq("id", actual.id));
    if (actual.rutas?.length) await nube.storage.from("fotos").remove(actual.rutas);
    if (prov && !quedan && visito(prov, yo.user_id)) {
      revisar(await nube.from("visitas").delete().eq("user_id", yo.user_id).eq("provincia", prov));
    }
    $("dialogo").close();
    await cargar();
  } catch { alerta("No se pudo borrar. Revisa tu conexión."); }
};

// ---------- Botones ----------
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
  $("sinPerfil").hidden = Boolean(yo);
  $("contenidoPerfil").hidden = !yo;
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
  $("codigo").value = new URLSearchParams(location.hash.slice(1)).get("codigo") || "";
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
  catch { alerta("No se pudo leer esa foto."); }
  $("btnEntrar").disabled = false;
};

$("formPerfil").onsubmit = async (e) => {
  e.preventDefault();
  const nombre = $("usuario").value.trim();
  if (!nombre) { $("errorPerfil").textContent = "Escribe tu nombre."; return $("usuario").focus(); }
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
  const campo = crear("input");
  campo.value = enlace;
  campo.readOnly = true;
  campo.setAttribute("aria-label", "Enlace de invitación");
  ventana("Invita a un amigo", [
    ["Copiar enlace", "", "principal", async () => {
      try { await navigator.clipboard.writeText(enlace); } catch { campo.select(); document.execCommand("copy"); }
      avisar("Enlace copiado. Envíaselo a tu amigo.");
      campo.closest("dialog").close();
    }],
    ["WhatsApp", "", "verde", () => window.open("https://wa.me/?text=" + encodeURIComponent("Agrégame en Anndando " + enlace), "_blank", "noopener")],
    ["Cerrar", "no"],
  ], [campo]);
}
$("btnInvitar").onclick = $("btnInvitar2").onclick = invitar;

$("formAmigo").onsubmit = async (e) => {
  e.preventDefault();
  if (!yo) return abrirPerfil();
  if (!$("codigoAmigo").value.trim()) return avisar("Escribe el código de tu amigo.");
  if (await agregarAmigo($("codigoAmigo").value)) $("codigoAmigo").value = "";
};

// Si abro el enlace de un amigo teniendo ya perfil
async function revisarInvitacion() {
  const codigo = new URLSearchParams(location.hash.slice(1)).get("codigo");
  if (!yo || !codigo) return;
  history.replaceState(null, "", location.pathname + location.search);
  if (await confirmar("¿Aceptar esta invitación de amistad?")) await agregarAmigo(codigo);
}
window.addEventListener("hashchange", revisarInvitacion);

$("btnPerfil").onclick = abrirPerfil;
$("btnCerrarPerfil").onclick = () => $("dialogoPerfil").close();
$("btnCrearPerfil").onclick = abrirPerfil;

// ---------- Inicio ----------
const refrescar = () => {
  if (yo && !document.hidden && !document.querySelector("dialog[open]")) cargar().catch(() => {});
};
setInterval(refrescar, 60000);
document.addEventListener("visibilitychange", refrescar);

(async () => {
  try {
    await crearMapa();
  } catch {
    mapa = null;
    avisar("No se pudo cargar el mapa 3D. Revisa tu conexión o prueba otro navegador.");
  }
  mostrarPerfil();
  if (!window.supabase) return avisar("No se pudo conectar. Revisa tu conexión y recarga.");
  nube = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  try {
    // Cualquiera puede ver el mapa; el perfil se pide solo al participar
    await cargar();
    if (!yo) {
      if (!revisar(await nube.auth.getSession()).session) revisar(await nube.auth.signInAnonymously());
      await cargar();
    }
    if (yo) await revisarInvitacion();
    else if (new URLSearchParams(location.hash.slice(1)).get("codigo")) abrirPerfil();
  } catch {
    avisar("No se pudo cargar. Revisa tu conexión y recarga.");
  }
})();
