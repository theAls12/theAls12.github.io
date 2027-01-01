// Accesorios de los personajes, por sitio: cabeza, cara y cuello.
// Cada uno es { n: nombre, s: (animal, tono) => svg } y estos extras opcionales:
//   e  cuánto se agranda   alto  lo que mide hacia arriba (para que no se corte)
//   detras  se dibuja por detrás del cuerpo   de  la parte que va por delante
// tono('#a', '#b', …) devuelve el primer color que se distingue del color del cuerpo.
const ACCESORIOS = (() => {
  const c = (col, d, extra = '') => `<path style="--c:${col}" d="${d}"${extra}/>`;
  const circ = (col, x, y, r) => `<circle style="--c:${col}" cx="${x}" cy="${y}" r="${r}"/>`;
  const raya = (d, estilo = '') => `<path class="g" style="${estilo}" d="${d}"/>`;
  const en = (x, y, resto, dentro) => `<g transform="translate(${x} ${y}) ${resto}">${dentro}</g>`;

  // Nube redondeada de n bultos: pompones, lana, melenas
  const nube = (cx, cy, rx, ry, n, b = 1.25) => {
    const punto = (i, k) => {
      const a = (i / n) * 6.283 - 1.57;
      return `${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`;
    };
    let d = 'M' + punto(0, 1);
    for (let i = 1; i <= n; i++) d += `Q${punto(i - 0.5, b)} ${punto(i, 1)}`;
    return d + 'Z';
  };
  const flor = (x, y, s, col, centro = '#ffcf1f') =>
    en(x, y, `scale(${s})`, [0, 72, 144, 216, 288].map(a => `<ellipse style="--c:${col}" cx="0" cy="-12" rx="9" ry="11" transform="rotate(${a})"/>`).join('') + circ(centro, 0, 0, 7));
  const corazon = (x, y, s, col) => c(col, 'M0 15C-22 1-20-15-9-15C-3-15 0-10 0-7C0-10 3-15 9-15C20-15 22 1 0 15Z', ` transform="translate(${x} ${y}) scale(${s})"`);
  const puente = (x, y, d) => raya(`M${x - d} ${y}Q${x} ${y - 8} ${x + d} ${y}`);
  const vuelta = 'M62 110C84 125 120 125 142 108C153 115 151 133 142 137C116 148 86 148 64 135C53 128 53 115 62 110Z'; // bufanda al cuello

  // (0,0) es el centro de la base del sombrero
  const cabeza = {
    nada: { n: 'Nada' },
    gorra: { n: 'Gorra', e: 1.25, alto: 42, s: (A, t) => {
      const k = t('#ff3b30', '#2f6bff', '#ffcf1f');
      return c(k, 'M-36 6C-36-24-18-38 2-38C24-38 38-22 38 4C12-2-12-2-36 6Z') + c(k, 'M30 0C48-4 68 0 70 9C62 16 36 13 6 8Z') + raya('M2-36Q-6-20-4-1', 'stroke-width:4');
    } },
    corona: { n: 'Corona', e: 1.25, alto: 46, s: (A, t) => c(t('#ffcf1f', '#ffffff'), 'M-36 6L-42-30L-19-14L0-42L19-14L42-30L36 6Q0 13-36 6Z') + circ(t('#ff3b30', '#2f6bff'), 0, -9, 7) },
    lazo: { n: 'Lazo', e: 1.15, alto: 40, s: (A, t) => {
      const k = t('#ff5c9e', '#ffe14d', '#8a4dff');
      return en(22, -6, 'rotate(12) scale(1.35)', c(k, 'M0 0C-14-22-34-22-37-12C-39 7-32 17-23 14C-12 12-4 5 0 0C12-18 32-22 37-12C39 5 34 17 25 14C12 12 4 5 0 0Z') + raya('M-10-3L-22-7M10-3L22-7', 'stroke-width:4') + circ(k, 0, 0, 9));
    } },
    flor: { n: 'Flor', e: 1.1, alto: 40, s: (A, t) => flor(-34, -14, 1.35, t('#ffffff', '#ff8fc4')) },
    flores: { n: 'Corona de flores', e: 1.1, alto: 36, s: (A, t) => {
      const a = t('#ff8fc4', '#8a4dff'), b = t('#8fd0ff', '#ff5c5c');
      return flor(-42, 8, 0.95, a) + flor(44, 8, 0.95, b) + flor(-23, -5, 1, '#ffffff') + flor(25, -5, 1, a) + flor(1, -11, 1.1, t('#ffcf1f', '#ffffff'), '#ff8a1f');
    } },
    lana: { n: 'Gorro de lana', e: 1.15, alto: 68, s: (A, t) =>
      c(t('#3d7bff', '#ff3b30'), 'M-38 2C-38-28-20-42 0-42C20-42 38-28 38 2Z') + raya('M-16-36Q-22-20-20-4M0-40V-6M16-36Q22-20 20-4', 'stroke-width:4') +
      c('#ffffff', 'M-43 0Q0-10 43 0Q48 15 41 18Q0 9-41 18Q-48 14-43 0Z') + c('#ffffff', nube(0, -50, 9, 9, 7)) },
    noel: { n: 'Papá Noel', e: 1.15, alto: 56, s: (A, t) =>
      c(t('#f0262e', '#1fa35a'), 'M-38 4C-34-34-8-54 22-50C44-46 58-30 62-10C52-18 42-22 34-20C38-12 38-4 38 4Z') + c('#ffffff', 'M-44 0Q0-10 44 0Q50 14 43 18Q0 9-43 18Q-50 14-44 0Z') + c('#ffffff', nube(63, -3, 11, 11, 7)) },
    reno: { n: 'Cuernos de reno', e: 1.1, alto: 76, s: (A, t) => {
      const d = 'M-22 2C-34-18-30-38-42-56M-32-24L-54-30M22 2C34-18 30-38 42-56M32-24L54-30';
      return `<path class="l" style="stroke-width:17" d="${d}"/><path class="l" style="stroke:${t('#c98a4b', '#7a4a22')};stroke-width:7" d="${d}"/>` + c(t('#f0262e', '#2f6bff'), 'M-34 3Q0-9 34 3L32 15Q0 4-32 15Z');
    } },
    fiesta: { n: 'Gorro de fiesta', e: 1.1, alto: 76, s: (A, t) =>
      c(t('#35c9ff', '#ffe14d'), 'M-28 6L4-60L32 4Q0 14-28 6Z') + raya('M-16-14L21-20M-5-37L13-40', `stroke:${t('#ff3d8b', '#7a3fff')};stroke-width:7`) + c('#ffcf1f', nube(4, -62, 9, 9, 8, 1.5)) },
    copa: { n: 'Sombrero de copa', e: 1.05, alto: 64, s: (A, t) =>
      c('#3a3157', 'M-28 4L-32-56Q0-66 32-56L28 4Z') + c(t('#ff3d8b', '#ffcf1f'), 'M-30-18Q0-9 30-18L28 2Q0 8-28 2Z') + c('#3a3157', 'M-54 2Q0-10 54 2Q56 14 46 16Q0 6-46 16Q-56 14-54 2Z') },
    vaquero: { n: 'Vaquero', e: 1.1, alto: 44, s: (A, t) => {
      const k = t('#b06a30', '#6b3d1c');
      return c(k, 'M-28 6C-30-24-26-40-13-40Q0-28 13-40C26-40 30-24 28 6Q0 12-28 6Z') + raya('M-26-4Q0 3 26-4', 'stroke:#ffcf1f;stroke-width:6') + c(k, 'M-68-8C-46 6 46 6 68-8C62 18 26 20 0 20C-26 20-62 18-68-8Z');
    } },
    seta: { n: 'Seta', e: 1.15, alto: 54, s: (A, t) =>
      c('#ffffff', 'M-16-6L-13 13H13L16-6Z') + c(t('#f0262e', '#7a3fff'), 'M-48 0C-46-36-24-50 0-50C26-50 48-34 48 0C28 8-26 8-48 0Z') + '<path class="w n" d="M-28-18a8 8 0 1 0 .1 0zM5-42a9 9 0 1 0 .1 0zM30-14a7 7 0 1 0 .1 0z"/>' },
    calabaza: { n: 'Calabaza', e: 1.15, alto: 62, s: (A, t) =>
      c(t('#ff8a1f', '#ffffff'), 'M-38 4C-50-20-34-40-14-36Q0-44 14-36C34-40 50-20 38 4Q0 16-38 4Z') + raya('M-14-35Q-24-14-14 8M14-35Q24-14 14 8') + c('#3fae4a', 'M-4-38C-4-50 4-56 14-56L12-46Q6-46 6-37Z') },
    fresa: { n: 'Fresa', e: 1.15, alto: 52, s: (A, t) =>
      c(t('#ff3b4e', '#7a3fff'), 'M-36-22C-40 6-14 16 0 18C14 16 40 6 36-22C20-36-20-36-36-22Z') + c('#3fae4a', 'M0-26L-30-22L-20-38L-10-34L0-50L10-34L20-38L30-22Z') + raya('M-18-8v3M0-6v3M18-8v3M-8 6v2M10 6v2', 'stroke:#ffe14d;stroke-width:5') },
    patito: { n: 'Patito', e: 1.2, alto: 46, s: (A, t) =>
      c(t('#ffe600', '#ffffff'), 'M-30-10C-34 12-14 16 4 16C28 16 34 0 28-14C20-6 10-8 6-12Q-10-4-30-10Z') + c(t('#ffe600', '#ffffff'), 'M-6-14C-16-36 4-50 18-40C32-32 26-12 12-10Q2-8-6-14Z') + c('#ff8a1f', 'M24-32L44-28L26-20Z') + '<circle class="t n" cx="14" cy="-31" r="3.5"/>' },
    caracol: { n: 'Caracol', e: 1.2, alto: 42, s: (A, t) =>
      raya('M36-20L32-38M42-20L48-36') + c(t('#ffd9a0', '#8fd0ff'), 'M-44 14C-40 0-10 2 14 4C26 2 24-16 30-22C42-28 50-14 44 2C40 14 30 16 14 16Z') + circ(t('#ff8fc4', '#8a6bff'), -8, -12, 21) + raya('M-8-12a6 6 0 1 1 6 6a12 12 0 1 1 4-14') },
    aureola: { n: 'Aureola', e: 1.15, alto: 44, s: (A, t) =>
      '<ellipse class="l" cx="0" cy="-26" rx="36" ry="11" style="stroke-width:19"/><ellipse class="l" cx="0" cy="-26" rx="36" ry="11" style="stroke:' + t('#ffcf1f', '#ffffff') + ';stroke-width:9"/>' },
    diablo: { n: 'Diablillo', e: 1.25, alto: 42, s: (A, t) => c(t('#f0262e', '#4a2a6b'), 'M-46 12C-54-8-50-28-36-42C-36-22-26-10-14 0ZM46 12C54-8 50-28 36-42C36-22 26-10 14 0Z') },
    cascos: { n: 'Auriculares', alto: 32, s: (A, t) =>
      '<path class="l" style="stroke-width:17" d="M-56 34C-60-26 60-26 56 34"/><path class="l" style="stroke:#fff;stroke-width:5" d="M-56 34C-60-26 60-26 56 34"/>' +
      c(t('#35c9ff', '#ff3d8b'), 'M-70 20C-44 14-42 62-62 62C-78 56-80 28-70 20ZM70 20C44 14 42 62 62 62C78 56 80 28 70 20Z') }
  };

  // o: ojos [x, y, separación]   m: boca [x, y]
  const cara = {
    nada: { n: 'Nada' },
    gafas: { n: 'Gafas de sol', s: ({ o: [x, y, d] }) =>
      `<path class="t" d="M${x - d - 21} ${y - 11}Q${x - d} ${y - 16} ${x - d + 18} ${y - 10}Q${x - d + 18} ${y + 19} ${x - d} ${y + 19}Q${x - d - 21} ${y + 17} ${x - d - 21} ${y - 11}ZM${x + d - 18} ${y - 10}Q${x + d} ${y - 16} ${x + d + 21} ${y - 11}Q${x + d + 21} ${y + 17} ${x + d} ${y + 19}Q${x + d - 18} ${y + 19} ${x + d - 18} ${y - 10}Z"/>` +
      raya(`M${x - d + 14} ${y - 6}Q${x} ${y - 11} ${x + d - 14} ${y - 6}`) + raya(`M${x - d - 9} ${y - 3}l9 11M${x + d - 7} ${y - 3}l9 11`, 'stroke:#fff;stroke-width:5') },
    amor: { n: 'Gafas corazón', s: ({ o: [x, y, d] }, t) => {
      const k = t('#ff3d8b', '#ffe14d');
      return puente(x, y, d) + corazon(x - d, y + 3, 1.4, k) + corazon(x + d, y + 3, 1.4, k);
    } },
    estrellas: { n: 'Gafas estrella', s: ({ o: [x, y, d] }, t) =>
      puente(x, y, d) + [x - d, x + d].map(a => c(t('#ffcf1f', '#ff3d8b'), 'M0-20L6-7L20-5L9 5L12 19L0 12L-12 19L-9 5L-20-5L-6-7Z', ` transform="translate(${a} ${y + 2}) scale(1.2)"`)).join('') },
    antifaz: { n: 'Antifaz', s: ({ o: [x, y, d] }, t) =>
      c(t('#7a3fff', '#ff3b30'), `M${x - d - 24} ${y - 14}Q${x - d} ${y - 20} ${x} ${y - 7}Q${x + d} ${y - 20} ${x + d + 24} ${y - 14}Q${x + d + 24} ${y + 18} ${x + d} ${y + 18}Q${x + 6} ${y + 15} ${x} ${y + 7}Q${x - 6} ${y + 15} ${x - d} ${y + 18}Q${x - d - 24} ${y + 18} ${x - d - 24} ${y - 14}Z`) +
      [x - d, x + d].map(a => `<ellipse class="w" cx="${a}" cy="${y + 1}" rx="10" ry="8"/><circle class="t n" cx="${a + 1}" cy="${y + 2}" r="4.5"/>`).join('') },
    mofletes: { n: 'Mofletes', s: ({ o: [x, y, d] }, t) =>
      [x - d - 13, x + d + 13].map(a => `<ellipse class="n" style="--c:${t('#ff5470', '#ffc2dc')}" cx="${a}" cy="${y + 23}" rx="14" ry="9"/>`).join('') },
    tirita: { n: 'Tirita', s: ({ o: [x, y, d] }, t) =>
      en(x + d + 2, y + 24, 'rotate(-24) scale(1.35)', c(t('#ffd2a6', '#8fd0ff'), 'M-17-7H17Q23 0 17 7H-17Q-23 0-17-7Z') + raya('M-4-2v1M4-2v1M-4 3v1M4 3v1', 'stroke-width:4')) },
    bigote: { n: 'Bigote', s: ({ m: [x, y] }) =>
      en(x, y - 3, 'scale(1.2)', '<path class="t" d="M0-3C-10-12-22-5-34-9C-34 9-10 11 0 2C10 11 34 9 34-9C22-5 10-12 0-3Z"/>') },
    matasuegras: { n: 'Matasuegras', s: ({ m: [x, y] }, t) => {
      const d = `M${x + 4} ${y + 3}L${x + 60} ${y + 9}Q${x + 82} ${y + 8} ${x + 76} ${y - 8}`;
      return `<path class="l" style="stroke-width:21" d="${d}"/><path class="l" style="stroke:${t('#ffcf1f', '#ffffff')};stroke-width:10" d="${d}"/>` + raya(d, 'stroke:#ff3d8b;stroke-width:8;stroke-dasharray:3 14');
    } },
    piruleta: { n: 'Piruleta', s: ({ m: [x, y] }, t) =>
      `<path class="l" style="stroke-width:9" d="M${x + 6} ${y + 4}L${x + 42} ${y + 16}"/>` + circ(t('#ff5c9e', '#35c9ff'), x + 54, y + 18, 21) + raya(`M${x + 54} ${y + 18}a5 5 0 1 1 5 5a11 11 0 1 1 3-15`, 'stroke:#fff;stroke-width:5') }
  };

  const cuello = {
    nada: { n: 'Nada' },
    bufanda: { n: 'Bufanda', s: (A, t) => {
      const k = t('#19b36b', '#ffcf1f');
      return c(k, 'M110 134L119 180L143 176L133 130Z') + raya('M117 164l21-4', 'stroke:#fff;stroke-width:6') + c(k, vuelta);
    } },
    navidad: { n: 'Bufanda navideña', s: (A, t) =>
      c(t('#f0262e', '#1fa35a'), 'M70 134L58 176L82 182L95 138Z') + raya('M67 151l21 6M62 167l21 6', 'stroke:#fff;stroke-width:6') + c(t('#f0262e', '#1fa35a'), vuelta) + raya('M82 122l-3 19M103 124v19M124 120l4 18', 'stroke:#fff;stroke-width:6') },
    pajarita: { n: 'Pajarita', s: (A, t) => {
      const k = t('#ff3b30', '#2f6bff');
      return en(101, 130, 'scale(1.3)', c(k, 'M0 0L-28-15Q-34 0-28 16ZM0 0L28-15Q34 0 28 16Z') + circ(k, 0, 0, 8));
    } },
    cascabel: { n: 'Cascabel', s: (A, t) =>
      c(t('#f0262e', '#2f6bff'), 'M64 111C86 124 118 124 140 109L142 124C118 138 86 138 64 126Z') + circ('#ffcf1f', 102, 142, 17) + raya('M89 141h26M102 146v9', 'stroke-width:5') },
    luces: { n: 'Luces de Navidad', s: () =>
      '<path class="l" d="M62 116C74 150 128 152 142 112"/>' + [[62, 131, '#ff3b30'], [79, 148, '#ffcf1f'], [102, 154, '#35c9ff'], [125, 147, '#ff5c9e'], [141, 129, '#35d66f']].map(([x, y, k]) => `<ellipse style="--c:${k}" cx="${x}" cy="${y}" rx="10" ry="13"/>`).join('') },
    capa: { n: 'Capa', detras: 1,
      s: (A, t) => c(t('#f0262e', '#2f6bff'), 'M78 116C46 144 22 182 12 214Q54 230 102 220Q150 232 192 212C182 180 156 142 126 116Z'),
      de: (A, t) => c(t('#ffcf1f', '#ffffff'), 'M68 111C88 122 116 122 136 110L136 124C116 136 88 136 68 124Z') },
    flotador: { n: 'Flotador', s: (A, t) =>
      c(t('#ff8fc4', '#35c9ff'), 'M42 170C40 142 162 140 164 168C166 204 42 206 42 170Z') + raya('M64 154l-7 30M102 149v47M142 153l7 30', 'stroke:#fff;stroke-width:10') }
  };

  return { cabeza, cara, cuello, nube };
})();
