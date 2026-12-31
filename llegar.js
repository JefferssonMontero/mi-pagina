// Cómo llegar. Los datos de transporte se editan en transporte.json
(() => {
  const $ = (id) => document.getElementById(id);
  const el = (tag, texto = "", clase = "") => { const e = document.createElement(tag); e.textContent = texto; if (clase) e.className = clase; return e; };
  const enlace = (texto, url, clase = "boton-llegar") => { const a = el("a", texto, clase); a.href = url; a.target = "_blank"; a.rel = "noopener"; return a; };
  const DN = 1; // las terminales con datos están en el Distrito Nacional
  const capital = (p) => p.c === DN || p.nombre === "Santo Domingo";
  const destinos = window.CATALOGO_RD || [];
  const prov = (c) => PROVINCIAS.find((p) => p.c === Number(c));
  const punto = (p) => `${p.lat},${p.lng}`;
  const maps = (origen, destino) => `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origen)}&destination=${encodeURIComponent(destino)}`;
  let datos = null;

  const opciones = (select, lista, vacio) => {
    select.replaceChildren(...(vacio ? [new Option(vacio, "")] : []), ...lista.map(([v, t]) => new Option(t, v)));
  };
  const porNombre = [...PROVINCIAS].sort((a, b) => a.nombre.localeCompare(b.nombre, "es")).map((p) => [p.c, p.nombre]);
  opciones($("llOrigen"), porNombre);
  opciones($("llDestino"), porNombre, "Elige una provincia");
  $("llOrigen").value = DN;
  const hoy = new Date();
  $("llFecha").value = $("llFecha").min = new Date(hoy - hoy.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

  function llenarLugares() {
    const c = Number($("llDestino").value);
    opciones($("llLugar"), destinos.filter((d) => d.c === c).map((d) => [d.id, d.nombre]), "Cualquier punto de la provincia");
  }

  function fuente(id) {
    const f = datos.fuentes[id];
    const p = el("p", "Fuente: ", "fuente");
    p.append(enlace(f.nombre, f.url, ""), ` · consultado o publicado el ${new Date(f.fecha + "T12:00").toLocaleDateString("es-DO", { day: "numeric", month: "long", year: "numeric" })}`);
    return p;
  }

  function tarjeta(s, origen, final) {
    const t = datos.terminales[s.terminal];
    const caja = el("article", "", "ruta");
    caja.append(el("h3", `${t.empresa} → ${s.lugar}`), el("p", `Sale de: ${t.nombre}, ${t.direccion}`));
    const lista = el("dl");
    const fila = (k, v) => lista.append(el("dt", k), el("dd", v));
    fila("Primera salida", s.primera || "Horario no confirmado");
    fila("Última salida", s.ultima || "Horario no confirmado");
    fila("Salidas al día", s.salidas ? `${s.salidas} publicadas` : "No confirmado");
    fila("Días", "No confirmados");
    fila("Duración", s.duracion || "No confirmada");
    fila("Pasaje", s.precio || "Consulta con la empresa");
    if (s.llegada) fila("Llegada", s.llegada);
    caja.append(lista);
    const botones = el("div", "", "botones-llegar");
    botones.append(enlace("1. Ir a la terminal", maps(origen, `${t.empresa === "Guaguas de ruta" ? "" : t.empresa + ", "}${t.direccion}`)));
    botones.append(enlace("3. Tramo final", maps(`${s.lugar}, República Dominicana`, final)));
    if (t.telefono) botones.append(enlace(`Llamar ${t.telefono}`, "tel:" + t.telefono));
    if (t.web) botones.append(enlace("Sitio de la empresa", t.web));
    caja.append(el("p", `2. Autobús hasta ${s.lugar}. Confirma la salida antes de ir.`, "paso"), botones, fuente(s.fuente));
    if (s.fuentePrecio && s.fuentePrecio !== s.fuente) caja.append(el("p", "Precio:", "fuente"), fuente(s.fuentePrecio));
    return caja;
  }

  // El mismo servicio en sentido contrario; las horas publicadas son las de salida desde Santo Domingo
  function regreso(s, o) {
    const t = datos.terminales[s.terminal];
    const caja = el("article", "", "ruta");
    caja.append(el("h3", `${t.empresa}: ${s.lugar} → Santo Domingo`),
      el("p", `La empresa conecta ${s.lugar} con ${t.nombre} (${t.direccion}). Horario y punto de salida desde ${o.nombre}: confírmalos por teléfono.`));
    const botones = el("div", "", "botones-llegar");
    botones.append(enlace("Buscar la parada", "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(`${t.empresa === "Guaguas de ruta" ? "parada de guaguas" : t.empresa} ${s.lugar}`)));
    if (t.telefono) botones.append(enlace(`Llamar ${t.telefono}`, "tel:" + t.telefono));
    caja.append(botones, fuente(s.fuente));
    return caja;
  }

  function buscar() {
    const o = prov($("llOrigen").value);
    const d = prov($("llDestino").value);
    const caja = $("llResultados");
    if (!d) return caja.replaceChildren(el("p", "Elige a dónde quieres ir.", "nota"));
    if (!datos) return caja.replaceChildren(el("p", "No se pudieron cargar los datos de transporte. Revisa tu conexión y vuelve a intentar.", "nota"));
    const lugar = destinos.find((x) => x.id === $("llLugar").value);
    const origen = `${o.nombre}, República Dominicana`;
    const final = lugar ? punto(lugar) : `${d.nombre}, República Dominicana`;
    const partes = [];

    if (/-(12-(24|25|31)|01-01)$/.test($("llFecha").value)) {
      partes.push(el("p", "Es una fecha festiva: los horarios suelen cambiar. Llama a la empresa antes de salir.", "nota aviso-fecha"));
    }
    const carro = el("article", "", "ruta");
    carro.append(el("h3", "En vehículo propio, taxi o transporte privado"), el("p", "Ruta por carretera calculada por Google Maps. No indica que exista un autobús."), enlace("Ver ruta e indicaciones", maps(origen, final)));
    partes.push(carro);

    const desdeSD = capital(d) ? [] : datos.servicios.filter((s) => s.destino === d.nombre);
    const haciaSD = capital(o) ? [] : datos.servicios.filter((s) => s.destino === o.nombre);
    const titulo = (t) => el("h3", t, "subtitulo");
    if (o.c === d.c) partes.push(el("p", "Origen y destino están en la misma provincia: pregunta por las guaguas locales.", "nota"));
    else if (capital(o) && desdeSD.length) partes.push(titulo("Autobuses y guaguas"), ...desdeSD.map((s) => tarjeta(s, origen, final)));
    else {
      if (haciaSD.length) partes.push(titulo(`${capital(d) ? "Viaje" : "Paso 1"}: de ${o.nombre} a Santo Domingo`), ...haciaSD.map((s) => regreso(s, o)));
      if (!capital(o) && !capital(d) && desdeSD.length) partes.push(titulo(`Paso 2: de Santo Domingo a ${d.nombre}`), ...desdeSD.map((s) => tarjeta(s, "Santo Domingo, República Dominicana", final)));
      partes.push(el("p", haciaSD.length || desdeSD.length
        ? "Puede existir una guagua directa que no tenemos registrada: pregunta en la parada más cercana."
        : "No tenemos un autobús confirmado para este trayecto. Consulta en la parada más cercana.", "nota"));
    }
    const verP = el("button", `🚌 Ver paradas de ${o.nombre} en el mapa`, "boton-llegar");
    verP.type = "button";
    verP.onclick = () => window.LugaresOSM.paradas(o.nombre);
    partes.push(verP);
    caja.replaceChildren(...partes);
  }

  function abrir(destinoId) {
    mostrarVista("vLlegar");
    const l = destinos.find((x) => x.id === destinoId);
    if (l) { $("llDestino").value = l.c; llenarLugares(); $("llLugar").value = l.id; buscar(); }
  }

  $("llDestino").onchange = () => { llenarLugares(); buscar(); };
  for (const id of ["llOrigen", "llLugar", "llFecha"]) $(id).onchange = buscar;
  llenarLugares();
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-llegar]");
    if (b) { e.preventDefault(); abrir(b.dataset.llegar); }
  });
  fetch("transporte.json?v=20").then((r) => r.json()).then((d) => {
    datos = d;
    $("llTerminales").replaceChildren(...Object.values(d.terminales).map((t) => {
      const f = el("details", "", "ruta");
      const destinosT = [...new Set(d.servicios.filter((s) => d.terminales[s.terminal] === t).map((s) => s.lugar))];
      f.append(el("summary", `${t.empresa} · ${t.nombre}`), el("p", t.direccion), el("p", `Teléfono: ${t.telefono || "no confirmado"}`),
        el("p", `Destinos registrados: ${destinosT.join(", ") || "ninguno"}`), enlace("Ver ubicación aproximada", "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(t.direccion)), fuente(t.fuente));
      return f;
    }));
    if ($("llDestino").value) buscar();
  }).catch(() => {});
})();
