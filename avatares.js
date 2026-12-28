// Caras de animales dibujadas en SVG
const CARAS = (() => {
  const ojos = (y = 48, x = 37) =>
    `<circle cx="${x}" cy="${y}" r="5" fill="#222"/><circle cx="${100 - x}" cy="${y}" r="5" fill="#222"/>`;
  const e = (cx, cy, rx, ry, color, giro = 0) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${color}" transform="rotate(${giro} ${cx} ${cy})"/>`;
  const p = (d, color) => `<path d="${d}" fill="${color}"/>`;

  const dibujos = {
    Vaca: ["#86efac", p("M26 30Q18 8 34 20Z", "#d6c08d") + p("M74 30Q82 8 66 20Z", "#d6c08d") +
      e(17, 40, 13, 7, "#fff", 20) + e(83, 40, 13, 7, "#fff", -20) + e(50, 53, 29, 33, "#fff") +
      e(34, 37, 11, 13, "#333", 30) + e(50, 73, 23, 15, "#f9a8b4") + e(42, 73, 3, 5, "#8a3b4b") + e(58, 73, 3, 5, "#8a3b4b") + ojos()],
    Caballo: ["#fde68a", p("M30 32L26 6L45 22Z", "#8b5a2b") + p("M70 32L74 6L55 22Z", "#8b5a2b") +
      e(50, 52, 23, 34, "#a86b35") + p("M38 22Q50 8 62 22L54 42L50 30L45 40Z", "#3f2412") +
      e(50, 76, 20, 15, "#d9a874") + e(43, 76, 3, 4, "#4a2a12") + e(57, 76, 3, 4, "#4a2a12") + ojos(48)],
    Pollo: ["#93c5fd", e(40, 17, 8, 10, "#dc2626") + e(51, 13, 8, 11, "#dc2626") + e(62, 18, 8, 10, "#dc2626") +
      e(50, 54, 31, 33, "#fff7d6") + e(50, 76, 6, 10, "#dc2626") + p("M39 57L61 57L50 72Z", "#f59e0b") + ojos(45)],
    Perro: ["#fca5a5", e(50, 52, 30, 31, "#d8a25e") + e(21, 46, 11, 24, "#7c4a21", 18) + e(79, 46, 11, 24, "#7c4a21", -18) +
      e(50, 67, 18, 15, "#f6dfba") + e(50, 61, 8, 6, "#222") + e(50, 77, 5, 7, "#f472b6") + ojos()],
    Gato: ["#c4b5fd", p("M22 45L18 9L48 27Z", "#f59e42") + p("M78 45L82 9L52 27Z", "#f59e42") + e(50, 55, 33, 30, "#f59e42") +
      e(50, 68, 16, 11, "#fff") + p("M45 61L55 61L50 67Z", "#e11d48") + ojos(50) +
      `<path d="M30 66L7 62M30 72L9 76M70 66L93 62M70 72L91 76" stroke="#333" stroke-width="1.8"/>`],
    Conejo: ["#99f6e4", e(36, 26, 10, 24, "#e5e7eb", -10) + e(64, 26, 10, 24, "#e5e7eb", 10) +
      e(36, 27, 5, 17, "#f9a8d4", -10) + e(64, 27, 5, 17, "#f9a8d4", 10) + e(50, 63, 29, 27, "#e5e7eb") +
      e(50, 69, 6, 4, "#ec4899") + `<rect x="44" y="76" width="12" height="9" fill="#fff" stroke="#999"/><path d="M50 76v9" stroke="#999"/>` + ojos(58)],
    Elefante: ["#fbcfe8", e(20, 47, 18, 26, "#94a3b8") + e(80, 47, 18, 26, "#94a3b8") + e(20, 47, 10, 17, "#f0b6c4") + e(80, 47, 10, 17, "#f0b6c4") +
      e(50, 47, 25, 29, "#a9b4c2") + `<path d="M50 62Q49 88 66 85" fill="none" stroke="#a9b4c2" stroke-width="14" stroke-linecap="round"/>` +
      p("M37 68Q34 80 42 82L44 70Z", "#fff") + p("M63 68Q68 76 60 80L57 69Z", "#fff") + ojos(46, 39)],
    "Águila": ["#7dd3fc", p("M14 92Q22 62 30 66L40 60L60 60L70 66Q78 62 86 92Z", "#5b3a1e") +
      p("M22 60Q18 16 50 16Q82 16 78 60L70 78L62 68L56 82L50 70L44 82L38 68L30 78Z", "#fff") +
      p("M41 49Q64 45 62 72Q60 82 54 76Q58 65 46 65Q38 58 41 49Z", "#facc15") +
      `<path d="M29 37L44 43M71 37L56 43" stroke="#5b3a1e" stroke-width="3.5"/>` + ojos(48)],
  };

  return Object.fromEntries(Object.entries(dibujos).map(([nombre, [fondo, forma]]) => [
    nombre,
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect width="100" height="100" fill="${fondo}"/>${forma}</svg>`),
  ]));
})();
