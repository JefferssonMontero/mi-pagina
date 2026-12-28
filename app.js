const $ = (id) => document.getElementById(id);
const ISLA = [[-72.1, 17.45], [-68.25, 20.0]]; // República Dominicana

let lugares = [];
let marcadores = [];
let mapa = null;
let db = null;
let marcando = false;
let actual = null;      // lugar que se está editando
let fotosActuales = [];
let procesando = Promise.resolve();

const avisar = (texto) => { $("aviso").textContent = texto; };

// ---------- Almacenamiento (IndexedDB) ----------
function abrirDB() {
  return new Promise((ok, mal) => {
    const pedido = indexedDB.open("anndando", 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore("lugares", { keyPath: "id" });
    pedido.onsuccess = () => ok(pedido.result);
    pedido.onerror = () => mal(pedido.error);
  });
}

function operar(modo, accion) {
  return new Promise((ok, mal) => {
    const tx = db.transaction("lugares", modo);
    const pedido = accion(tx.objectStore("lugares"));
    tx.oncomplete = () => ok(pedido && pedido.result);
    tx.onerror = tx.onabort = () => mal(tx.error);
  });
}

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

// ---------- Lista y marcadores ----------
const frase = (lugar) => `${perfil ? perfil.nombre : "Alguien"} estuvo en ${lugar.nombre}`;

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
    editar.textContent = "✏️";
    editar.setAttribute("aria-label", "Ver o editar " + lugar.nombre);
    editar.onclick = () => abrirFormulario(lugar);
    li.append(ir, editar);
    $("lista").append(li);

    if (mapa) {
      const elemento = document.createElement("div");
      elemento.className = "marcador";
      const cara = document.createElement("img");
      cara.src = perfil ? perfil.foto : CARAS.Perro;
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
  actual = lugar;
  fotosActuales = [...(lugar.fotos || [])];
  $("formulario").reset();
  $("tituloForm").textContent = lugar.id ? "Editar recuerdo" : "Nuevo recuerdo";
  $("nombre").value = lugar.nombre || "";
  $("fecha").value = lugar.id ? lugar.fecha : hoy();
  $("nota").value = lugar.nota || "";
  $("btnBorrar").hidden = !lugar.id;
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
    figura.append(img, quitar);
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
  await procesando;
  const lugar = {
    id: actual.id || crypto.randomUUID(),
    nombre: $("nombre").value.trim() || "Sin nombre",
    fecha: $("fecha").value,
    nota: $("nota").value,
    lat: actual.lat,
    lng: actual.lng,
    fotos: fotosActuales,
  };
  try {
    await operar("readwrite", (s) => s.put(lugar));
  } catch {
    alert("No se pudo guardar. Puede que no quede espacio en el navegador.");
    return;
  }
  lugares = lugares.filter((l) => l.id !== lugar.id).concat(lugar);
  $("dialogo").close();
  avisar("Recuerdo guardado ✅");
  pintar();
};

$("btnCancelar").onclick = () => $("dialogo").close();

$("btnBorrar").onclick = async () => {
  if (!confirm("¿Borrar este lugar con sus fotos y notas?")) return;
  await operar("readwrite", (s) => s.delete(actual.id));
  lugares = lugares.filter((l) => l.id !== actual.id);
  $("dialogo").close();
  pintar();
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
let perfil = null;
let fotoElegida = "";

function leerPerfil() {
  try {
    const p = JSON.parse(localStorage.getItem("anndando-perfil"));
    return p && typeof p.nombre === "string" && /^data:image\//.test(p.foto) ? p : null;
  } catch { return null; }
}

function elegirFoto(src) {
  fotoElegida = src;
  $("vistaPerfil").src = src;
  for (const b of $("animales").children) b.setAttribute("aria-pressed", CARAS[b.title] === src);
}

function mostrarPerfil() {
  $("btnPerfil").hidden = !perfil;
  if (!perfil) return;
  $("miFoto").src = perfil.foto;
  $("miNombre").textContent = perfil.nombre + " · cambiar";
}

function abrirPerfil() {
  $("formPerfil").reset();
  $("usuario").value = perfil ? perfil.nombre : "";
  $("btnCerrarPerfil").hidden = !perfil;
  elegirFoto(perfil ? perfil.foto : CARAS.Perro);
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

$("formPerfil").onsubmit = (e) => {
  e.preventDefault();
  const nombre = $("usuario").value.trim();
  if (!nombre) return $("usuario").focus();
  perfil = { nombre, foto: fotoElegida };
  try { localStorage.setItem("anndando-perfil", JSON.stringify(perfil)); }
  catch { alert("Este navegador no permite guardar tu perfil."); }
  $("dialogoPerfil").close();
  mostrarPerfil();
  pintar();
};

$("btnPerfil").onclick = abrirPerfil;
$("btnCerrarPerfil").onclick = () => $("dialogoPerfil").close();
// Sin perfil no se puede usar la app
$("dialogoPerfil").addEventListener("cancel", (e) => { if (!perfil) e.preventDefault(); });
$("dialogoPerfil").addEventListener("close", () => { if (!perfil) abrirPerfil(); });

// ---------- Inicio ----------
(async () => {
  perfil = leerPerfil();
  mostrarPerfil();
  if (!perfil) abrirPerfil();
  try {
    crearMapa();
  } catch {
    mapa = null;
    avisar("No se pudo cargar el mapa 3D. Revisa tu conexión o prueba otro navegador.");
  }
  try {
    db = await abrirDB();
    lugares = await operar("readonly", (s) => s.getAll());
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
  } catch {
    avisar("Este navegador no permite guardar datos (¿modo incógnito?).");
  }
  pintar();
})();
