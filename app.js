const $ = (id) => document.getElementById(id);
const ISLA = [[-72.15, 17.38], [-68.15, 20.06]]; // Solo República Dominicana y sus islas (Saona, Beata, Catalina)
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
let geo = null;          // límites de las provincias
let marcasProv = [];
let rdContorno = null;   // contorno oficial de RD para ocultar otros países
let reacciones = [];     // filas de la tabla "reacciones" (user_id, ruta, emoji)
const CRITERIOS = [["comida", "Comida"], ["ambiente", "Ambiente"], ["estadia", "Estadía"], ["atracciones", "Atracciones"]];
let puntos = {};         // estrellas del formulario

let relojAviso;
const avisar = (texto) => {
  $("aviso").textContent = texto;
  clearTimeout(relojAviso);
  if (texto) relojAviso = setTimeout(() => { $("aviso").textContent = ""; }, 6000);
};

// ---------- Ventanas emergentes propias de la página (sin alert/confirm/prompt del navegador) ----------
function avisarModal(texto, titulo = "Aviso") {
  avisar("");
  $("modalAvisoTitulo").textContent = titulo;
  $("modalAvisoTexto").textContent = texto;
  if (!$("modalAviso").open) $("modalAviso").showModal();
  $("modalAvisoOk").focus();
}

let confirmarPendiente = null;
function confirmarModal({ titulo = "Confirmar", texto = "", aceptar = "Aceptar", peligro = false }) {
  return new Promise((resolver) => {
    if (confirmarPendiente) { const ant = confirmarPendiente; confirmarPendiente = null; ant(false); }
    confirmarPendiente = resolver;
    $("modalConfTitulo").textContent = titulo;
    $("modalConfTexto").textContent = texto;
    const btn = $("modalConfAceptar");
    btn.textContent = aceptar;
    btn.className = peligro ? "peligro-solido" : "principal";
    if (!$("modalConfirmar").open) $("modalConfirmar").showModal();
    $("modalConfCancelar").focus();
  });
}

function cerrarConfirmarModal(valor) {
  const resolver = confirmarPendiente;
  confirmarPendiente = null;
  if ($("modalConfirmar").open) $("modalConfirmar").close();
  if (resolver) resolver(valor);
}

function mostrarEnlaceModal(enlace) {
  $("modalEnlaceInput").value = enlace;
  if (!$("modalEnlace").open) $("modalEnlace").showModal();
  $("modalEnlaceInput").focus();
  $("modalEnlaceInput").select();
}

$("modalAvisoOk").onclick = () => $("modalAviso").close();
$("modalAviso").onclick = (e) => { if (e.target === $("modalAviso")) $("modalAviso").close(); };
$("modalConfAceptar").onclick = () => cerrarConfirmarModal(true);
$("modalConfCancelar").onclick = () => cerrarConfirmarModal(false);
$("modalConfirmar").addEventListener("cancel", (e) => { e.preventDefault(); cerrarConfirmarModal(false); });
$("modalConfirmar").addEventListener("close", () => { if (confirmarPendiente) { const r = confirmarPendiente; confirmarPendiente = null; r(false); } });
$("modalConfirmar").onclick = (e) => { if (e.target === $("modalConfirmar")) cerrarConfirmarModal(false); };
$("modalEnlaceCerrar").onclick = () => $("modalEnlace").close();
$("modalEnlace").onclick = (e) => { if (e.target === $("modalEnlace")) $("modalEnlace").close(); };
$("modalEnlaceCopiar").onclick = async () => {
  const enlace = $("modalEnlaceInput").value;
  try { await navigator.clipboard.writeText(enlace); $("modalEnlace").close(); avisar("Enlace copiado. Envíaselo a tu amigo."); }
  catch { $("modalEnlaceInput").focus(); $("modalEnlaceInput").select(); avisar("Mantén pulsado el enlace para copiarlo."); }
};

const revisar = ({ data, error }) => { if (error) throw error; return data; };
const esMio = (lugar) => !lugar.user_id || (yo && lugar.user_id === yo.user_id);
const autor = (lugar) => miembros.get(lugar.user_id) || yo || { nombre: "Alguien", foto: CARAS.Perro };
const frase = (lugar) => `${autor(lugar).nombre} estuvo en ${lugar.nombre}`;

// ---------- Mapa 2D ----------

function crearMapa() {
  mapa = new maplibregl.Map({
    container: "mapa",
    style: "https://tiles.openfreemap.org/styles/liberty",
    bounds: ISLA,
    fitBoundsOptions: { padding: 22 },
    pitch: 0,
    maxPitch: 0,
    dragRotate: false,
    pitchWithRotate: false,
    touchPitch: false,
    minZoom: 5.5,
    maxBounds: [[-76, 11], [-64, 27]],
  });
  mapa.touchZoomRotate.disableRotation();
  mapa.doubleClickZoom.disable();

  mapa.on("load", () => {
    mapa.addSource("satelite", {
      type: "raster",
      tiles: ["https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"],
      tileSize: 256,
      maxzoom: 14,
      bounds: [-72.02, 17.46, -68.32, 19.94], // solo pide imágenes de la zona dominicana
      attribution: '<a href="https://s2maps.eu">Sentinel-2 cloudless</a> de EOX (datos Copernicus 2016)',
    });
    const primerTexto = mapa.getStyle().layers.find((c) => c.type === "symbol");
    mapa.addLayer({ id: "satelite", type: "raster", source: "satelite" }, primerTexto && primerTexto.id);
    capasProvincias(primerTexto && primerTexto.id);
    capaMascaraRD();
    // la máscara siempre queda encima del satélite, llegue cuando llegue
    for (const id of ["mascara-mundo-fill", "mascara-rd-borde"]) if (mapa.getLayer(id)) mapa.moveLayer(id);
    crearIconos();
    ajustarMinZoom();
    mapa.fitBounds(ISLA, { padding: 22, duration: 0 });
  });
  mapa.on("zoom", () => $("mapa").classList.toggle("lejos", mapa.getZoom() < 8.5));
  $("mapa").classList.add("lejos");

  let relojTamano = null;
  window.addEventListener("resize", () => {
    clearTimeout(relojTamano);
    relojTamano = setTimeout(() => { if (mapa) { ajustarMinZoom(); mapa.resize(); } }, 250);
  });

  mapa.on("click", (e) => {
    const { lng, lat } = e.lngLat;
    if (lng > -68.82 && lng < -68.55 && lat > 18.08 && lat < 18.23) return abrirSaona();
    const c = provinciaDe(lng, lat);
    return c ? abrirFicha(c) : cerrarFicha();
  });
}

// Impide alejar el zoom más allá del encuadre de RD para que nunca se vea Haití ni otros países
function ajustarMinZoom() {
  if (!mapa || !mapa.getStyle()) return;
  const cam = mapa.cameraForBounds(ISLA, { padding: 22 });
  const z = cam && typeof cam.zoom === "number" ? cam.zoom : 7.4;
  mapa.setMinZoom(z);
  if (mapa.getZoom() < z) mapa.jumpTo({ center: mapa.getCenter(), zoom: z });
}

// Un solo polígono que tapa el mundo entero salvo los huecos de RD y sus islas
function datosMascaraRD() {
  if (!rdContorno) return { type: "FeatureCollection", features: [] };
  const huecos = [];
  for (const f of rdContorno.features || []) {
    const g = f.geometry;
    const partes = g.type === "MultiPolygon" ? g.coordinates : [g.coordinates];
    for (const p of partes) if (p[0] && p[0].length >= 4) huecos.push(p[0]);
  }
  const mundo = [[-179.9, -85], [179.9, -85], [179.9, 85], [-179.9, 85], [-179.9, -85]];
  return {
    type: "FeatureCollection",
    features: [{ type: "Feature", properties: {}, geometry: { type: "Polygon", coordinates: [mundo, ...huecos] } }],
  };
}

// Capas opacas por encima del satélite y de las etiquetas: solo se ve territorio dominicano
function capaMascaraRD() {
  if (!mapa || !mapa.getStyle() || !rdContorno) return;
  const datos = datosMascaraRD();
  if (!mapa.getSource("mascara-mundo")) mapa.addSource("mascara-mundo", { type: "geojson", data: datos });
  else mapa.getSource("mascara-mundo").setData(datos);
  if (!mapa.getLayer("mascara-mundo-fill")) {
    mapa.addLayer({
      id: "mascara-mundo-fill",
      type: "fill",
      source: "mascara-mundo",
      paint: { "fill-color": "#82c4e6", "fill-opacity": 1 },
    });
  }
  if (!mapa.getLayer("mascara-rd-borde")) {
    mapa.addLayer({
      id: "mascara-rd-borde",
      type: "line",
      source: "mascara-mundo",
      paint: { "line-color": "#075985", "line-width": 1.8, "line-opacity": 0.85 },
    });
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
  if (!yo) {
    const { error } = await nube.auth.getUser();
    if (error && [401, 403, 404].includes(error.status)) await nube.auth.signOut({ scope: "local" });
    return;
  }
  const filas = revisar(await nube.from("lugares").select().order("fecha", { ascending: false }));
  await firmar(filas.flatMap((l) => l.fotos));
  const marcadas = revisar(await nube.from("visitas").select());
  const listaReacciones = await cargarReaccionesNube();
  lugares = filas.map((l) => {
    const pares = l.fotos.map((r) => ({ ruta: r, url: enlaces.get(r)?.url })).filter((p) => p.url);
    return { ...l, rutas: l.fotos, fotos: pares.map((p) => p.url), pares };
  });
  const nueva = JSON.stringify([gente, filas, marcadas, listaReacciones]);
  if (nueva === huella) return;
  huella = nueva;
  visitas = marcadas;
  reacciones = listaReacciones;
  mostrarPerfil();
  pintar();
  if (historia && $("visor").open) renderizarReacciones();
}

// ---------- Respaldo local y protección de reacciones recientes ----------
const pendientesReaccion = new Map(); // ruta -> { emoji, hasta }: protege un clic reciente de un refresco que aún no lo refleja

function leerEstadoLocalReacciones() {
  try {
    const raw = JSON.parse(localStorage.getItem("anndando_reacciones") || "null");
    if (Array.isArray(raw)) return { mias: raw, borradas: [] }; // formato anterior
    if (raw && typeof raw === "object") return { mias: raw.mias || [], borradas: raw.borradas || [] };
  } catch {}
  return { mias: [], borradas: [] };
}

function escribirEstadoLocalReacciones(estado) {
  try { localStorage.setItem("anndando_reacciones", JSON.stringify(estado)); } catch {}
}

function guardarReaccionesLocales() {
  if (!yo) return;
  const prev = leerEstadoLocalReacciones();
  const mias = reacciones.filter((r) => r.user_id === yo.user_id).slice(-500);
  // Si vuelvo a poner una reacción en una foto, ya no está borrada
  const borradas = prev.borradas.filter((ruta) => !mias.some((m) => m.ruta === ruta)).slice(-300);
  escribirEstadoLocalReacciones({ mias, borradas });
}

function marcarBorradaLocal(ruta) {
  if (!yo) return;
  const prev = leerEstadoLocalReacciones();
  const borradas = [...new Set([...prev.borradas, ruta])].slice(-300);
  const mias = prev.mias.filter((m) => !(m.user_id === yo.user_id && m.ruta === ruta));
  escribirEstadoLocalReacciones({ mias, borradas });
}

function reaccionDeUsuarioEn(lista, userId, ruta) {
  for (let i = lista.length - 1; i >= 0; i--) {
    const r = lista[i];
    if (r.user_id === userId && r.ruta === ruta) return r.emoji;
  }
  return null;
}

async function cargarReaccionesNube() {
  let datos = [];
  let okNube = false;
  if (nube) {
    try {
      const r = await nube.from("reacciones").select("user_id,ruta,emoji");
      if (!r.error && Array.isArray(r.data)) { datos = r.data; okNube = true; }
    } catch {}
  }
  const estado = leerEstadoLocalReacciones();
  const borradas = new Set(estado.borradas);
  const ahora = Date.now();

  // Limpiar tareas pendientes que la nube ya confirmó (o que expiraron)
  if (yo) {
    for (const ruta of [...borradas]) {
      if (okNube && reaccionDeUsuarioEn(datos, yo.user_id, ruta) === null) {
        borradas.delete(ruta);
      } else {
        datos = datos.filter((r) => !(r.user_id === yo.user_id && r.ruta === ruta));
      }
    }
    for (const [ruta, p] of pendientesReaccion) {
      const enNube = reaccionDeUsuarioEn(datos, yo.user_id, ruta);
      if (okNube && enNube === p.emoji) {
        pendientesReaccion.delete(ruta);
      } else if (ahora < p.hasta) {
        datos = datos.filter((r) => !(r.user_id === yo.user_id && r.ruta === ruta));
        if (p.emoji) datos.push({ user_id: yo.user_id, ruta, emoji: p.emoji });
      } else {
        pendientesReaccion.delete(ruta);
      }
    }
    if (borradas.size !== estado.borradas.length) {
      escribirEstadoLocalReacciones({ mias: estado.mias, borradas: [...borradas] });
    }
  }

  // Unir reacciones de la nube con las mías guardadas en este dispositivo
  const salida = [...datos];
  const vistas = new Set(datos.map((r) => `${r.user_id}|${r.ruta}|${r.emoji}`));
  for (const r of estado.mias) {
    if (!r || !r.ruta || !r.emoji) continue;
    if (yo && r.user_id === yo.user_id && (borradas.has(r.ruta) || pendientesReaccion.has(r.ruta))) continue;
    const k = `${r.user_id}|${r.ruta}|${r.emoji}`;
    if (!vistas.has(k) && (!yo || r.user_id === yo.user_id)) { vistas.add(k); salida.push(r); }
  }
  return salida;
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
  const ok = await confirmarModal({
    titulo: "Eliminar amigo",
    texto: `¿Eliminar a ${amigo.nombre} de tus amigos? Dejarán de verse mutuamente.`,
    aceptar: "Eliminar",
    peligro: true,
  });
  if (!ok) return;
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
    paint: { "line-color": "#0284c7", "line-width": 1.4, "line-opacity": 0.85 } }, antesDe);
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
  if (!p) return;
  const ok = await confirmarModal({
    titulo: "Desmarcar provincia",
    texto: `¿Desmarcar ${p.nombre}? Tus recuerdos y fotos no se borran.`,
    aceptar: "Desmarcar",
  });
  if (ok) alternar(c);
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
  document.body.classList.add("con-ficha");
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
  if (window.LugaresOSM) partes.push(window.LugaresOSM.renglones(c));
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
  document.body.classList.remove("con-ficha");
  if (ficha.hidden) return;
  if (alInstante === true) { ficha.hidden = true; return; }
  ficha.classList.add("cerrando");
  cierre = setTimeout(() => { ficha.hidden = true; ficha.classList.remove("cerrando"); }, 260);
}

// ---------- Lugares visitados, como historias de Instagram (con reacciones) ----------
let historia = null; // { c, usuario, fotos, i, reloj, restante, inicioTick, token }
const DURACION_HISTORIA = 5000;
const EMOJIS_RAPIDOS = ["❤️", "😂", "😍", "😮", "🔥", "👏"];
const EMOJIS_EXTRA = ["🥰", "🤩", "🙌", "💯", "✨", "😎", "🤣", "🥳", "🫶", "👍", "🙏", "🎉", "🌴", "🏖️", "☀️", "🍻", "😊", "😅", "😭", "🤔", "😢", "🤯"];
let colaReacciones = Promise.resolve();

const lugaresDe = (c) => lugares.filter((l) => provinciaDe(l.lng, l.lat) === c);
const fotosDe = (c, usuario) =>
  lugaresDe(c).filter((l) => l.user_id === usuario).flatMap((l) => {
    const pares = l.pares || l.fotos.map((src, i) => ({ ruta: (l.rutas || [])[i] || src, url: src }));
    return pares.filter((p) => p.url).map((p) => ({ src: p.url, ruta: p.ruta, lugar: l }));
  });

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

  // Burbujas de historias de amigos (como Instagram) + lista de amigos debajo
  const amigos = [...miembros.values()].filter((m) => m.user_id !== yo?.user_id);
  $("deAmigos").hidden = !amigos.length;
  const burbujas = [];
  for (const m of amigos) {
    const suyas = PROVINCIAS.filter((p) => fotosDe(p.c, m.user_id).length || visito(p.c, m.user_id));
    suyas.sort((a, b) => (fotosDe(b.c, m.user_id).length ? 1 : 0) - (fotosDe(a.c, m.user_id).length ? 1 : 0));
    for (const p of suyas) {
      const b = burbuja(p, m.user_id);
      b.title = `Historia de ${m.nombre} · ${p.nombre}`;
      b.append(imagen(m.foto, "insignia-cara", m.nombre));
      burbujas.push(b);
    }
  }
  $("burbujasAmigos").replaceChildren(...burbujas);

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
  alternarMasEmojis(false, true);
  historia = { c, usuario, fotos: fotosDe(c, usuario), i: 0, reloj: null, restante: DURACION_HISTORIA, inicioTick: Date.now(), token: 0 };
  if (!$("visor").open) $("visor").showModal();
  mostrarHistoria();
  // Traer las reacciones más recientes al abrir la historia
  cargarReaccionesNube().then((lista) => {
    if (historia && $("visor").open) { reacciones = lista; renderizarReacciones(); }
  }).catch(() => {});
}

function mostrarHistoria() {
  if (!historia) return;
  clearTimeout(historia.reloj);
  historia.reloj = null;
  alternarMasEmojis(false, true);
  const p = PROVINCIAS.find((x) => x.c === historia.c);
  if (!p) return cerrarHistoria();
  const dueno = historia.usuario === yo?.user_id
    ? (yo || { nombre: "Tú", foto: CARAS.Perro })
    : (miembros.get(historia.usuario) || { nombre: "Amigo", foto: CARAS.Perro });
  $("visorCara").src = dueno.foto;
  $("visorTitulo").textContent = `${dueno.nombre} · ${p.icono} ${p.nombre}`;
  const actualFoto = historia.fotos[historia.i];
  if (!actualFoto) {
    $("barras").replaceChildren();
    const vacio = crear("div", "sin-fotos");
    vacio.append(crear("span", "", p.icono), crear("p", "", "Todavía no hay fotos de " + p.nombre));
    if (historia.usuario === yo?.user_id) vacio.append(boton("Añadir fotos", () => { cerrarHistoria(); marcarVisitada(p.c); }, "principal"));
    $("escena").replaceChildren(vacio);
    $("visorPie").textContent = "";
    renderizarReacciones();
    return;
  }
  $("barras").replaceChildren(...historia.fotos.map((_, i) => crear("i", i < historia.i ? "lista" : i === historia.i ? "activa" : "")));
  const el = medio(actualFoto.src, "", "Recuerdo de " + p.nombre);
  if (el.tagName === "VIDEO") { el.autoplay = true; el.loop = true; el.muted = true; el.controls = false; }
  else el.loading = "eager";
  $("escena").replaceChildren(el);
  $("visorPie").textContent = `${frase(actualFoto.lugar)}${actualFoto.lugar.nota ? " · " + actualFoto.lugar.nota : ""}`;
  historia.restante = DURACION_HISTORIA;
  programarRelojHistoria();
  renderizarReacciones();
}

function programarRelojHistoria() {
  if (!historia || !historia.fotos.length || !$("visor").open) return;
  clearTimeout(historia.reloj);
  const ms = Math.max(300, historia.restante || DURACION_HISTORIA);
  historia.restante = ms;
  historia.inicioTick = Date.now();
  $("visor").classList.remove("pausado");
  historia.reloj = setTimeout(() => { historia.reloj = null; moverHistoria(1); }, ms);
}

function pausarRelojHistoria() {
  if (!historia || !historia.reloj) return;
  clearTimeout(historia.reloj);
  historia.reloj = null;
  historia.restante = Math.max(400, historia.restante - (Date.now() - historia.inicioTick));
  $("visor").classList.add("pausado");
}

function moverHistoria(paso) {
  if (!historia) return;
  clearTimeout(relojToqueEscena);
  relojToqueEscena = null;
  const i = historia.i + paso;
  if (i >= historia.fotos.length) return cerrarHistoria();
  historia.i = Math.max(0, i);
  mostrarHistoria();
}

function cerrarHistoria() { if ($("visor").open) $("visor").close(); }

// ---------- Reacciones estilo Instagram ----------
function miReaccion(ruta) {
  if (!yo) return null;
  return reaccionDeUsuarioEn(reacciones, yo.user_id, ruta);
}

function iniciarBarraReacciones() {
  const crearBtn = (emoji, destino) => {
    const b = boton(emoji, (ev) => reaccionar(emoji, ev), "emoji-btn");
    b.dataset.emoji = emoji;
    b.setAttribute("aria-label", "Reaccionar con " + emoji);
    b.setAttribute("aria-pressed", "false");
    $(destino).append(b);
  };
  EMOJIS_RAPIDOS.forEach((e) => crearBtn(e, "reaccionesRapidas"));
  EMOJIS_EXTRA.forEach((e) => crearBtn(e, "emojisMas"));
  $("btnMasEmojis").onclick = (ev) => { ev.stopPropagation(); alternarMasEmojis(); };
}

function alternarMasEmojis(abrir, silencioso) {
  const caja = $("emojisMas");
  const mostrar = abrir === undefined ? caja.hidden : Boolean(abrir);
  caja.hidden = !mostrar;
  $("btnMasEmojis").setAttribute("aria-expanded", String(mostrar));
  if (!silencioso && historia) {
    if (mostrar) pausarRelojHistoria();
    else programarRelojHistoria();
  }
}

function renderizarReacciones() {
  if (!historia) return;
  const actualFoto = historia.fotos[historia.i];
  const ruta = actualFoto ? actualFoto.ruta : null;
  const esAmigo = historia.usuario !== yo?.user_id;
  $("reaccionarCaja").hidden = !ruta || !esAmigo;
  if (!ruta) { $("reaccionesResumen").hidden = true; return; }

  const mia = miReaccion(ruta);
  for (const b of $("reaccionesRapidas").children) b.setAttribute("aria-pressed", String(b.dataset.emoji === mia));
  for (const b of $("emojisMas").children) b.setAttribute("aria-pressed", String(b.dataset.emoji === mia));
  const btnMas = $("btnMasEmojis");
  const extraActivo = mia && !EMOJIS_RAPIDOS.includes(mia);
  btnMas.textContent = extraActivo ? mia : "😊";
  btnMas.classList.toggle("mio", Boolean(extraActivo));

  // Una reacción activa por persona en esta foto (como Instagram)
  const vistos = new Set();
  const filas = [];
  for (let i = reacciones.length - 1; i >= 0; i--) {
    const r = reacciones[i];
    if (r.ruta !== ruta || vistos.has(r.user_id)) continue;
    vistos.add(r.user_id);
    filas.push(r);
  }
  filas.reverse();

  const porEmoji = new Map();
  for (const f of filas) {
    if (!porEmoji.has(f.emoji)) porEmoji.set(f.emoji, { emoji: f.emoji, total: 0, mio: false });
    const g = porEmoji.get(f.emoji);
    g.total++;
    if (yo && f.user_id === yo.user_id) g.mio = true;
  }
  const grupos = [...porEmoji.values()].sort((a, b) => b.total - a.total || EMOJIS_RAPIDOS.indexOf(a.emoji) - EMOJIS_RAPIDOS.indexOf(b.emoji));
  $("reaccionesLista").replaceChildren(...grupos.map((g) => {
    const chip = crear(esAmigo ? "button" : "span", "chip-reaccion" + (g.mio ? " mio" : ""), `${g.emoji} ${g.total}`);
    if (esAmigo) { chip.type = "button"; chip.onclick = (ev) => reaccionar(g.emoji, ev); }
    return chip;
  }));

  // Texto de quiénes reaccionaron, como Instagram
  const ids = [...new Set(filas.map((f) => f.user_id))];
  ids.sort((a, b) => (a === yo?.user_id ? -1 : b === yo?.user_id ? 1 : 0));
  const nombres = ids.map((id) => (yo && id === yo.user_id ? "Tú" : (miembros.get(id)?.nombre || "Alguien").split(" ")[0]));
  let textoQuien = "";
  if (nombres.length === 1) textoQuien = `${nombres[0]} reaccionó`;
  else if (nombres.length === 2) textoQuien = `${nombres[0]} y ${nombres[1]} reaccionaron`;
  else if (nombres.length > 2) textoQuien = `${nombres.slice(0, 2).join(", ")} y ${nombres.length - 2} más reaccionaron`;
  $("quienReacciono").textContent = textoQuien;
  $("reaccionesResumen").hidden = filas.length === 0;
}

function explotarEmoji(emoji) {
  const caja = $("explosionEmoji");
  const grande = crear("span", "explosion-item grande", emoji);
  caja.append(grande);
  setTimeout(() => grande.remove(), 1000);
  for (let i = 0; i < 8; i++) {
    const s = crear("span", "explosion-item", emoji);
    s.style.setProperty("--dx", (Math.cos((i / 8) * Math.PI * 2) * 120).toFixed(0) + "px");
    s.style.setProperty("--rot", ((i % 2 ? 1 : -1) * (12 + i * 4)) + "deg");
    caja.append(s);
    setTimeout(() => s.remove(), 1050);
  }
}

function reaccionar(emoji, ev) {
  if (ev) ev.stopPropagation();
  if (!historia) return;
  if (!yo) { pausarRelojHistoria(); avisar("Crea tu perfil para reaccionar a historias."); return abrirPerfil(); }
  const actualFoto = historia.fotos[historia.i];
  if (!actualFoto || !actualFoto.ruta) return;
  const ruta = actualFoto.ruta;
  const anterior = miReaccion(ruta);
  const nuevo = anterior === emoji ? null : emoji;

  // Actualización inmediata en pantalla (optimista)
  reacciones = reacciones.filter((r) => !(r.user_id === yo.user_id && r.ruta === ruta));
  if (nuevo) reacciones.push({ user_id: yo.user_id, ruta, emoji: nuevo });
  pendientesReaccion.set(ruta, { emoji: nuevo, hasta: Date.now() + 30000 });
  if (nuevo) guardarReaccionesLocales();
  else marcarBorradaLocal(ruta);
  renderizarReacciones();
  alternarMasEmojis(false, true);

  if (nuevo) explotarEmoji(nuevo);
  const token = ++historia.token;
  pausarRelojHistoria();
  setTimeout(() => {
    if (!historia || historia.token !== token || !$("visor").open) return;
    if ($("emojisMas").hidden) programarRelojHistoria();
  }, nuevo ? 850 : 100);

  // Guardar en Supabase en orden para que gane siempre la última pulsación
  colaReacciones = colaReacciones.then(() => sincronizarReaccionConReintentos(ruta, nuevo, 0)).catch(() => {});
}

async function sincronizarReaccionConReintentos(ruta, emoji, intento) {
  const p = pendientesReaccion.get(ruta);
  if (p && p.emoji !== emoji) return; // el usuario ya cambió su reacción
  const ok = await sincronizarReaccion(ruta, emoji);
  if (ok || !pendientesReaccion.has(ruta)) return;
  if (intento < 3) {
    setTimeout(() => {
      const actualP = pendientesReaccion.get(ruta);
      if (actualP && actualP.emoji === emoji && Date.now() < actualP.hasta) {
        colaReacciones = colaReacciones.then(() => sincronizarReaccionConReintentos(ruta, emoji, intento + 1)).catch(() => {});
      }
    }, 2500 * (intento + 1));
  }
}

async function sincronizarReaccion(ruta, emoji) {
  if (!nube || !yo) { guardarReaccionesLocales(); return false; }
  try {
    if (!emoji) {
      const del = await nube.from("reacciones").delete().eq("user_id", yo.user_id).eq("ruta", ruta);
      if (del.error) throw del.error;
      return true;
    }
    // 1) Intentar actualizar la fila existente (lo más limpio)
    const act = await nube.from("reacciones").update({ emoji }).eq("user_id", yo.user_id).eq("ruta", ruta).select("user_id");
    if (!act.error && Array.isArray(act.data) && act.data.length) return true;

    // 2) Si no había fila, insertarla
    const ins = await nube.from("reacciones").insert({ user_id: yo.user_id, ruta, emoji });
    if (!ins.error) {
      // Si la tabla permitía varios emojis por foto, limpio los míos anteriores
      await nube.from("reacciones").delete().eq("user_id", yo.user_id).eq("ruta", ruta).neq("emoji", emoji).then(() => {}, () => {});
      return true;
    }

    // 3) Último recurso: borrar mis filas de esa foto e insertar la nueva
    await nube.from("reacciones").delete().eq("user_id", yo.user_id).eq("ruta", ruta);
    const reint = await nube.from("reacciones").insert({ user_id: yo.user_id, ruta, emoji });
    if (reint.error) throw reint.error;
    return true;
  } catch {
    // Queda guardada en este dispositivo (localStorage) para no perderla
    guardarReaccionesLocales();
    return false;
  }
}

let ultimoToqueEscena = 0;
let relojToqueEscena = null;
iniciarBarraReacciones();

$("visor").addEventListener("close", () => {
  clearTimeout(historia?.reloj);
  clearTimeout(relojToqueEscena);
  relojToqueEscena = null;
  historia = null;
  $("visor").classList.remove("pausado");
});
$("visor").addEventListener("cancel", (e) => {
  if (!$("emojisMas").hidden) { e.preventDefault(); alternarMasEmojis(false); }
});
$("visor").addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft" && $("emojisMas").hidden) { e.preventDefault(); moverHistoria(-1); }
  else if (e.key === "ArrowRight" && $("emojisMas").hidden) { e.preventDefault(); moverHistoria(1); }
});
$("visor").addEventListener("click", (e) => { if (e.target === $("visor")) cerrarHistoria(); });
$("visorCerrar").onclick = cerrarHistoria;
$("escena").onclick = (e) => {
  if (!historia?.fotos.length) return;
  alternarMasEmojis(false);
  const ahora = Date.now();
  if (ahora - ultimoToqueEscena < 290) {
    clearTimeout(relojToqueEscena);
    relojToqueEscena = null;
    ultimoToqueEscena = 0;
    if (historia.usuario !== yo?.user_id) reaccionar("❤️");
    return;
  }
  ultimoToqueEscena = ahora;
  const caja = $("escena").getBoundingClientRect();
  const haciaAtras = (e.clientX - caja.left) < caja.width / 3;
  clearTimeout(relojToqueEscena);
  relojToqueEscena = setTimeout(() => {
    relojToqueEscena = null;
    moverHistoria(haciaAtras ? -1 : 1);
  }, 275);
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

fetch("provincias.geojson?v=18").then((r) => r.json()).then((datos) => {
  geo = datos;
  if (mapa?.getLayer("satelite")) capasProvincias(mapa.getStyle().layers.find((x) => x.type === "symbol")?.id);
  actualizarProvincias();
}).catch(() => avisar("No se pudieron cargar las provincias."));

fetch("rd-contorno.geojson?v=18").then((r) => r.json()).then((datos) => {
  rdContorno = datos;
  capaMascaraRD();
}).catch(() => {});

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
      if (destino.length >= 12) { avisarModal("Máximo 12 fotos o videos por visita.", "Límite de fotos"); break; }
      try {
        if (archivo.type.startsWith("video/")) {
          const url = URL.createObjectURL(archivo);
          pendientes.set(url, archivo);
          videosLocales.add(url);
          destino.push(url);
        } else {
          destino.push(await reducir(archivo));
        }
      } catch { avisarModal("No se pudo leer el archivo " + archivo.name, "Archivo no compatible"); }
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
    const prov = provinciaDe(lugar.lng, lugar.lat);
    const nuevoRecuerdo = !actual.id;
    $("dialogo").close();
    await cargar();
    if (nuevoRecuerdo && prov && !visito(prov, yo.user_id)) await alternar(prov);
    avisar("Recuerdo guardado ✅");
  } catch (error) {
    avisarModal(error.message === "máximo" ? "Máximo 12 fotos por lugar." : "No se pudo guardar. Revisa tu conexión.", "No se pudo guardar");
  }
  $("btnGuardar").disabled = false;
};

$("btnCancelar").onclick = () => $("dialogo").close();

$("btnBorrar").onclick = async () => {
  if (!esMio(actual)) return;
  const ok = await confirmarModal({
    titulo: "Borrar recuerdo",
    texto: "¿Borrar este recuerdo con sus fotos y notas?",
    aceptar: "Borrar",
    peligro: true,
  });
  if (!ok) return;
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
  } catch { avisarModal("No se pudo borrar. Revisa tu conexión.", "No se pudo borrar"); }
};

// ---------- Botones ----------
function volverAlMapa() {
  avisar("");
  cerrarFicha(true);
  if ($("visor").open) cerrarHistoria();
  if ($("dialogo").open) $("dialogo").close();
  if ($("dialogoPerfil").open) $("dialogoPerfil").close();
  if ($("modalAviso").open) $("modalAviso").close();
  if ($("modalEnlace").open) $("modalEnlace").close();
  if ($("modalConfirmar").open) cerrarConfirmarModal(false);
  amigoElegido = null;
  mostrarVista("vMapa");
  if (mapa) {
    mapa.resize();
    mapa.fitBounds(ISLA, { padding: 22, duration: 900 });
  }
}

$("btnIsla").onclick = () => {
  cerrarFicha(true);
  if (mapa) mapa.fitBounds(ISLA, { padding: 22, duration: 1200 });
};
$("btnLogo").onclick = volverAlMapa;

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
  catch { avisarModal("No se pudo leer esa foto.", "Foto no válida"); }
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
  catch { mostrarEnlaceModal(enlace); }
}
$("btnInvitar").onclick = $("btnInvitar2").onclick = invitar;

$("formAmigo").onsubmit = async (e) => {
  e.preventDefault();
  if (!yo) return abrirPerfil();
  if (await agregarAmigo($("codigoAmigo").value)) $("codigoAmigo").value = "";
};

// Si abro el enlace de un amigo teniendo ya perfil
async function revisarInvitacion() {
  const codigo = new URLSearchParams(location.hash.slice(1)).get("codigo");
  if (!yo || !codigo) return;
  history.replaceState(null, "", location.pathname + location.search);
  const ok = await confirmarModal({
    titulo: "Invitación de amistad",
    texto: "¿Aceptar esta invitación de amistad?",
    aceptar: "Aceptar",
  });
  if (ok) await agregarAmigo(codigo);
}
window.addEventListener("hashchange", revisarInvitacion);

$("btnPerfil").onclick = abrirPerfil;
$("btnCerrarPerfil").onclick = () => $("dialogoPerfil").close();
$("btnCrearPerfil").onclick = abrirPerfil;

// ---------- Inicio ----------
const refrescar = () => {
  if (!yo || document.hidden) return;
  if ($("visor").open && historia) {
    cargarReaccionesNube().then((lista) => {
      if (historia && $("visor").open) { reacciones = lista; renderizarReacciones(); }
    }).catch(() => {});
    return;
  }
  if (!document.querySelector("dialog[open]")) cargar().catch(() => {});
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
