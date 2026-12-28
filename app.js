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
    texto.textContent = lugar.nombre;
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
      const marcador = new maplibregl.Marker({ color: "#e11d48" })
        .setLngLat([lugar.lng, lugar.lat])
        .addTo(mapa);
      marcador.getElement().addEventListener("click", (e) => {
        e.stopPropagation();
        abrirFormulario(lugar);
      });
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
function reducir(archivo) {
  return new Promise((ok, mal) => {
    const url = URL.createObjectURL(archivo);
    const img = new Image();
    img.onload = () => {
      const escala = Math.min(1, 1280 / Math.max(img.width, img.height));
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

// ---------- Copia de seguridad ----------
$("btnExportar").onclick = () => {
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob([JSON.stringify(lugares)], { type: "application/json" }));
  enlace.download = `anndando-copia-${hoy()}.json`;
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
};

const esValido = (l) =>
  l && typeof l.id === "string" && typeof l.nombre === "string" &&
  Number.isFinite(l.lat) && Math.abs(l.lat) <= 90 &&
  Number.isFinite(l.lng) && Math.abs(l.lng) <= 180 &&
  Array.isArray(l.fotos) && l.fotos.every((f) => typeof f === "string" && f.startsWith("data:image/"));

$("importar").onchange = async (e) => {
  const archivo = e.target.files[0];
  if (!archivo) return;
  try {
    const datos = JSON.parse(await archivo.text());
    if (!Array.isArray(datos) || !datos.every(esValido)) throw new Error("archivo no válido");
    await operar("readwrite", (s) => { datos.forEach((l) => s.put(l)); });
    lugares = await operar("readonly", (s) => s.getAll());
    pintar();
    avisar(`Copia restaurada: ${datos.length} lugar(es).`);
  } catch {
    avisar("Ese archivo no es una copia válida de Anndando.");
  }
  e.target.value = "";
};

// ---------- Inicio ----------
(async () => {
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
