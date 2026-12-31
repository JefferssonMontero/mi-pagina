// Modo noche: se recuerda en este dispositivo
(() => {
  const raiz = document.documentElement;
  const b = document.getElementById("btnTema");
  const poner = (oscuro) => {
    raiz.dataset.tema = oscuro ? "oscuro" : "claro";
    b.textContent = oscuro ? "☀️" : "🌙";
    b.setAttribute("aria-label", oscuro ? "Activar modo día" : "Activar modo noche");
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", oscuro ? "#0b1220" : "#ffffff");
  };
  let guardado = null;
  try { guardado = localStorage.getItem("tema"); } catch {}
  poner(guardado ? guardado === "oscuro" : matchMedia("(prefers-color-scheme: dark)").matches);
  b.onclick = () => {
    const oscuro = raiz.dataset.tema !== "oscuro";
    poner(oscuro);
    try { localStorage.setItem("tema", oscuro ? "oscuro" : "claro"); } catch {}
  };
})();
