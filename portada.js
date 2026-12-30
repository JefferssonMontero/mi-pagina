// Portada: accesos de la franja, Favoritos y Acerca de (usa los botones que ya existen)
(() => {
  const clic = (selector) => document.querySelector(selector)?.click();
  const ir = (vista) => clic(`nav button[data-vista="${vista}"]`);
  const favoritos = () => {
    ir("vExplorar");
    const b = document.getElementById("btnFavExplorar");
    if (b && b.getAttribute("aria-pressed") !== "true") b.click();
  };
  const acciones = { explorar: () => ir("vExplorar"), favoritos, recuerdos: () => ir("vRecuerdos"), compartir: () => clic("#btnInvitar") };
  for (const b of document.querySelectorAll("[data-franja]")) b.onclick = () => acciones[b.dataset.franja]();

  document.getElementById("navFavoritos").onclick = (e) => { e.preventDefault(); favoritos(); };
  document.getElementById("navAcerca").onclick = (e) => {
    e.preventDefault();
    const d = document.createElement("dialog");
    d.className = "acerca";
    d.innerHTML = `<h2 tabindex="-1" autofocus>Anndando</h2>
      <p>Descubre lugares de República Dominicana, guarda tus favoritos y comparte tus recuerdos con tus amigos.</p>
      <p><small>Fotos de los destinos: <a href="https://commons.wikimedia.org" target="_blank" rel="noopener">Wikimedia Commons</a>.</small></p>
      <button type="button" class="principal">Cerrar</button>`;
    d.querySelector("button").onclick = () => d.close();
    d.addEventListener("close", () => d.remove());
    document.body.append(d);
    d.showModal();
  };
})();

// La barra transparente de la portada se vuelve blanca al desplazarse
document.getElementById("vInicio").addEventListener("scroll", (e) => document.body.classList.toggle("bajado", e.target.scrollTop > 40), { passive: true });
