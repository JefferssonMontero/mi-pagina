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

const avisar = (texto) => { $("aviso").textContent = texto; };
const revisar = ({ data, error }) => { if (error) throw error; return data; };
const esMio = (lugar) => !lugar.user_id || (yo && lugar.user_id === yo.user_id);
const autor = (lugar) => miembros.get(lugar.user_id) || yo || { nombre: "Alguien", foto: CARAS.Perro };
const frase = (lugar) => `${autor(lugar).nombre} estuvo en ${lugar.nombre}`;

// ---------- Mapa 3D ----------
function crearMapa() {
  mapa = new maplibregl.Map({
    container: "mapa",
    style: "https://tiles.openfreemap.org/styles/liberty",
    bounds: ISLA,
    pitch: 55,
    maxPitch: 75,
    minZoom: 5.5,
    maxBounds: [[-79, 14], [-64, 23]],
  });
  mapa.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");

  mapa.on("load", () => {
    const relieve = {
      type: "raster-dem",
      tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
      encoding: "terrarium",
      tileSize: 256,
      maxzoom: 14,
      attribution: "Relieve: Mapzen / AWS Terrain Tiles",
    };
    mapa.addSource("relieve", relieve);
    mapa.addSource("sombras", relieve);
    const primerTexto = mapa.getStyle().layers.find((c) => c.type === "symbol");
    mapa.addLayer({ id: "sombras", type: "hillshade", source: "sombras" }, primerTexto && primerTexto.id);
    mapa.setTerrain({ source: "relieve", exaggeration: 1.8 });
  });

  mapa.on("click", (e) => {
    if (!marcando) return;
    cambiarMarcado(false);
    abrirFormulario({ lng: e.lngLat.lng, lat: e.lngLat.lat });
  });
}

function irA(lugar) {
  if (mapa) mapa.flyTo({ center: [lugar.lng, lugar.lat], zoom: 13, pitch: 60 });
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
  lugares = filas.map((l) => ({ ...l, rutas: l.fotos, fotos: l.fotos.map((r) => enlaces.get(r)?.url).filter(Boolean) }));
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
      fecha: lugar.fecha || null, nota: lugar.nota, lat: lugar.lat, lng: lugar.lng, fotos: rutas,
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
function pintar() {
  lugares.sort((a, b) => (b.fecha || "").localeCompare(a.fecha || ""));
  $("contador").textContent = lugares.length === 1 ? "1 lugar visitado" : `${lugares.length} lugares visitados`;
  $("lista").replaceChildren();
  marcadores.forEach((m) => m.remove());
  marcadores = [];

  for (const lugar of lugares) {
    const li = document.createElement("li");
    const ir = document.createElement("button");
    ir.className = "ir";
    if (lugar.fotos[0]) {
      const img = document.createElement("img");
      img.src = lugar.fotos[0];
      img.alt = "";
      ir.append(img);
    }
    const texto = document.createElement("span");
    texto.textContent = frase(lugar);
    const fecha = document.createElement("small");
    fecha.textContent = lugar.fecha || "Sin fecha";
    texto.append(fecha);
    ir.append(texto);
    ir.onclick = () => irA(lugar);

    const editar = document.createElement("button");
    editar.textContent = esMio(lugar) ? "✏️" : "👁️";
    editar.setAttribute("aria-label", "Ver o editar " + lugar.nombre);
    editar.onclick = () => abrirFormulario(lugar);
    li.append(ir, editar);
    $("lista").append(li);

    if (mapa) {
      const elemento = document.createElement("div");
      elemento.className = "marcador";
      const cara = document.createElement("img");
      cara.src = autor(lugar).foto;
      cara.alt = "";
      const etiqueta = document.createElement("span");
      etiqueta.textContent = frase(lugar);
      elemento.append(cara, etiqueta);
      elemento.addEventListener("click", (e) => {
        e.stopPropagation();
        abrirFormulario(lugar);
      });
      const marcador = new maplibregl.Marker({ element: elemento, anchor: "bottom" })
        .setLngLat([lugar.lng, lugar.lat])
        .addTo(mapa);
      marcadores.push(marcador);
    }
  }
}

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
  $("btnBorrar").hidden = !mio || !lugar.id;
  $("btnCancelar").textContent = mio ? "Cancelar" : "Cerrar";
  pintarFotos();
  $("dialogo").showModal();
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

let vista3d = true;
$("btnVista").onclick = () => {
  if (!mapa) return;
  vista3d = !vista3d;
  $("btnVista").textContent = vista3d ? "Ver en 2D" : "Ver en 3D";
  mapa.easeTo({ pitch: vista3d ? 55 : 0, bearing: 0 });
};

$("btnIsla").onclick = () => {
  if (mapa) mapa.fitBounds(ISLA, { pitch: vista3d ? 55 : 0, bearing: 0 });
};

// ---------- Perfil ----------
let fotoElegida = "";

function elegirFoto(src) {
  fotoElegida = src;
  $("vistaPerfil").src = src;
  for (const b of $("animales").children) b.setAttribute("aria-pressed", CARAS[b.title] === src);
}

function mostrarPerfil() {
  $("btnPerfil").hidden = $("btnInvitar").hidden = !yo;
  if (!yo) return;
  $("miFoto").src = yo.foto;
  $("miNombre").textContent = yo.nombre + " · cambiar";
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
    await subirLocales();
    await cargar();
  } catch (error) {
    const m = String(error.message || "") + " " + String(error.code || "");
    $("errorPerfil").textContent = m.includes("codigo_invalido") ? "Ese código de grupo no es correcto."
      : m.includes("nonymous") ? "Falta activar el acceso anónimo en Supabase."
      : "No se pudo entrar. Revisa tu conexión.";
  }
  $("btnEntrar").disabled = false;
};

$("btnInvitar").onclick = async () => {
  let enlace;
  try {
    const { codigo } = revisar(await nube.from("grupos").select("codigo").single());
    enlace = `${location.origin}${location.pathname}#codigo=${codigo}`;
  } catch { return avisar("No se pudo crear la invitación."); }
  try { await navigator.clipboard.writeText(enlace); avisar("Enlace de invitación copiado. Envíaselo solo a tus amigos."); }
  catch { prompt("Copia este enlace:", enlace); }
};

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
  } catch {
    avisar("No se pudo cargar el grupo. Revisa tu conexión y recarga.");
  }
})();
