// Accesorios de los personajes, por sitio: cabeza, cara y cuello.
// Cada uno es { n: nombre, s: animal => svg }.  La capa, además: detras (se dibuja por detrás) y de (lo que va por delante).
// alto: lo que mide un sombrero alto, para encogerlo donde no cabría.
const ACCESORIOS = (() => {
  const ROSA = '#ffb5d8'; // lazo y mofletes
  const nube = (cx, cy, rx, ry, n, b = 1.25) => {
    let o = '';
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * 6.283 - 1.57,
        x = (cx + Math.cos(a) * rx).toFixed(1),
        y = (cy + Math.sin(a) * ry).toFixed(1);
      if (!i) o = 'M' + x + ' ' + y;
      else {
        const m = ((i - 0.5) / n) * 6.283 - 1.57;
        o += `Q${(cx + Math.cos(m) * rx * b).toFixed(1)} ${(cy + Math.sin(m) * ry * b).toFixed(1)} ${x} ${y}`;
      }
    }
    return o + 'Z';
  };
  const c = (col, d, e = '') => `<path style="--c:${col}" d="${d}"${e}/>`;
  const ci = (col, x, y, r) => `<circle style="--c:${col}" cx="${x}" cy="${y}" r="${r}"/>`;
  const flor = (x, y, s, col) =>
    `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map(a => `<ellipse style="--c:${col}" cx="0" cy="-12" rx="9" ry="11" transform="rotate(${a})"/>`).join('')}${ci('#ffcf1f', 0, 0, 7)}</g>`;
  const cora = (x, y, s, col) =>
    `<path style="--c:${col}" transform="translate(${x} ${y}) scale(${s})" d="M0 15C-22 1-20-15-9-15C-3-15 0-10 0-7C0-10 3-15 9-15C20-15 22 1 0 15Z"/>`;

  // lo que sale de la boca: se encoge si no cabe en el dibujo y va hacia donde mira el animal (iz: a la izquierda)
  const boca = ({ m: [x, y], iz }, largo, pinta) => {
    const sitio = iz ? x + 14 : 214 - x,
      t = Math.min(1, sitio / largo);
    return `<g transform="translate(${x} ${y}) scale(${(iz ? -t : t).toFixed(2)} ${t.toFixed(2)})">${pinta(0, 0)}</g>`;
  };

  // (0,0) es el centro de la base del sombrero
  const cabeza = {
    nada: { n: 'Nada' },
    gorra: {
      n: 'Gorra',
      s: () => c('#ff3b30', 'M-36 6C-36-24-18-38 2-38C24-38 38-22 38 4C12-2-12-2-36 6Z') + c('#ff3b30', 'M30 0C48-4 68 0 70 9C62 16 36 13 6 8Z')
    },
    corona: {
      n: 'Corona',
      s: () => c('#ffcf1f', 'M-36 6L-42-30L-19-14L0-42L19-14L42-30L36 6Q0 13-36 6Z') + ci('#ff3b30', 0, -9, 6)
    },
    lazo: {
      n: 'Lazo',
      s: () =>
        `<g transform="translate(28 -4) rotate(14)">${c(ROSA, 'M0 0C-14-22-34-22-37-12C-39 7-32 17-23 14C-12 12-4 5 0 0C12-18 32-22 37-12C39 5 34 17 25 14C12 12 4 5 0 0Z')}${ci(ROSA, 0, 0, 8)}</g>`
    },
    flor: { n: 'Flor', s: () => flor(-26, -2, 1.15, '#ffffff') },
    flores: {
      n: 'Corona de flores',
      s: () =>
        flor(-40, 8, 0.7, '#ff8fc4') +
        flor(-21, -4, 0.75, '#ffffff') +
        flor(2, -9, 0.8, '#ffcf1f') +
        flor(24, -4, 0.75, '#ff8fc4') +
        flor(42, 8, 0.7, '#8fd0ff')
    },
    lana: {
      n: 'Gorro de lana',
      alto: 70,
      s: () =>
        c('#3d7bff', 'M-38 2C-38-28-20-42 0-42C20-42 38-28 38 2Z') +
        c('#ffffff', 'M-43 0Q0-10 43 0Q48 15 41 18Q0 9-41 18Q-48 14-43 0Z') +
        `<path style="--c:#fff" d="${nube(0, -50, 9, 9, 7)}"/>`
    },
    noel: {
      n: 'Papá Noel',
      alto: 60,
      s: () =>
        c('#f0262e', 'M-38 4C-34-34-8-54 22-50C44-46 58-30 62-10C52-18 42-22 34-20C38-12 38-4 38 4Z') +
        c('#ffffff', 'M-44 0Q0-10 44 0Q50 14 43 18Q0 9-43 18Q-50 14-44 0Z') +
        `<path style="--c:#fff" d="${nube(63, -3, 10, 10, 7)}"/>`
    },
    reno: {
      n: 'Cuernos de reno',
      alto: 62,
      s: () =>
        ['stroke-width:17', `stroke:#c98a4b;stroke-width:7`]
          .map(
            e =>
              `<path class="l" style="${e}" d="M-20 2C-32-14-36-30-32-52M-31-24C-42-26-50-34-52-44M20 2C32-14 36-30 32-52M31-24C42-26 50-34 52-44"/>`
          )
          .join('') + c('#f0262e', 'M-32 4Q0-8 32 4L30 14Q0 3-30 14Z')
    },
    fiesta: {
      n: 'Gorro de fiesta',
      alto: 82,
      s: () =>
        c('#35c9ff', 'M-28 6L4-60L32 4Q0 14-28 6Z') +
        `<path class="g" style="stroke:#ff3d8b" d="M-18-14L22-20M-6-38L14-40"/><path style="--c:#ffcf1f" d="${nube(4, -62, 8, 8, 8, 1.5)}"/>`
    },
    copa: {
      n: 'Sombrero de copa',
      alto: 72,
      s: () =>
        c('#2b2440', 'M-28 4L-32-56Q0-66 32-56L28 4Z') +
        c('#ff3d8b', 'M-29-14Q0-6 29-14L28 2Q0 8-28 2Z') +
        c('#2b2440', 'M-54 2Q0-10 54 2Q56 14 46 16Q0 6-46 16Q-56 14-54 2Z')
    },
    vaquero: {
      n: 'Vaquero',
      s: () =>
        c('#b06a30', 'M-28 6C-30-24-26-40-13-40Q0-28 13-40C26-40 30-24 28 6Q0 12-28 6Z') +
        c('#b06a30', 'M-68-8C-46 6 46 6 68-8C62 18 26 20 0 20C-26 20-62 18-68-8Z')
    },
    seta: {
      n: 'Seta',
      s: () =>
        c('#ffffff', 'M-16-6L-13 13H13L16-6Z') +
        c('#f0262e', 'M-48 0C-46-36-24-50 0-50C26-50 48-34 48 0C28 8-26 8-48 0Z') +
        `<path class="w n" d="M-28-18a8 8 0 1 0 .1 0zM5-42a9 9 0 1 0 .1 0zM30-14a7 7 0 1 0 .1 0z"/>`
    },
    calabaza: {
      n: 'Calabaza',
      s: () =>
        c('#ff8a1f', 'M-38 4C-50-20-34-40-14-36Q0-44 14-36C34-40 50-20 38 4Q0 16-38 4Z') +
        `<path class="g" d="M-14-35Q-24-14-14 8M14-35Q24-14 14 8"/>` +
        c('#3fae4a', 'M-4-38C-4-50 4-56 14-56L12-46Q6-46 6-37Z')
    },
    fresa: {
      n: 'Fresa',
      s: () =>
        c('#ff3b4e', 'M-36-22C-40 6-14 16 0 18C14 16 40 6 36-22C20-36-20-36-36-22Z') +
        c('#3fae4a', 'M0-26L-30-22L-20-38L-10-34L0-50L10-34L20-38L30-22Z') +
        `<path class="g" style="stroke-width:4" d="M-18-8v3M0-6v3M18-8v3M-8 6v2M10 6v2"/>`
    },
    patito: {
      n: 'Patito',
      s: () =>
        c('#ffe600', 'M-30-10C-34 12-14 16 4 16C28 16 34 0 28-14C20-6 10-8 6-12Q-10-4-30-10Z') +
        c('#ffe600', 'M-6-14C-16-36 4-50 18-40C32-32 26-12 12-10Q2-8-6-14Z') +
        c('#ff8a1f', 'M24-32L44-28L26-20Z') +
        `<circle class="t n" cx="14" cy="-31" r="3.500"/>`
    },
    caracol: {
      n: 'Caracol',
      s: () =>
        c('#ffd9a0', 'M-44 14C-40 0-10 2 14 4C26 2 24-16 30-22C42-28 50-14 44 2C40 14 30 16 14 16Z') +
        ci('#ff8fc4', -8, -12, 20) +
        `<path class="g" d="M-8-12a6 6 0 1 1 6 6a12 12 0 1 1 4-14M36-24L32-38M42-22L48-36"/>`
    },
    aureola: {
      n: 'Aureola',
      s: () =>
        `<ellipse class="l" cx="0" cy="-26" rx="34" ry="11" style="stroke-width:15"/><ellipse class="l" cx="0" cy="-26" rx="34" ry="11" style="stroke:#ffcf1f;stroke-width:6"/>`
    },
    diablo: {
      n: 'Diablillo',
      s: () => c('#f0262e', 'M-44 12C-50-8-46-24-34-36C-34-20-26-10-16-2ZM44 12C50-8 46-24 34-36C34-20 26-10 16-2Z')
    },
    // va aparte de los sombreros: se coloca con la medida de las orejas de cada animal (u)
    cascos: {
      n: 'Auriculares',
      cabeza: 1,
      s: ({ u, h: [hx, hy] }) => {
        const almohadilla = (x, y) => `<ellipse style="--c:#35c9ff" cx="${x}" cy="${y}" rx="12" ry="18"/>`;
        const banda = d => `<path class="l" style="stroke-width:13" d="${d}"/>`;
        if (u.length === 2) {
          const [x, y] = u; // de perfil solo se ve un lado
          return banda(`M${x} ${y}C${x} ${y - 30} ${hx - 26} ${hy - 6} ${hx + 6} ${hy - 2}`) + almohadilla(x, y);
        }
        const [cx, ancho, y] = u,
          c = (hy - 2 - y / 4) / 0.75;
        return (
          banda(`M${cx - ancho} ${y}C${cx - ancho} ${c} ${cx + ancho} ${c} ${cx + ancho} ${y}`) +
          almohadilla(cx - ancho, y) +
          almohadilla(cx + ancho, y)
        );
      }
    }
  };

  // o: ojos [x, y, separación]   m: boca [x, y]
  const cara = {
    nada: { n: 'Nada' },
    gafas: {
      n: 'Gafas de sol',
      s: ({ o: [x, y, d] }) =>
        `<path class="t" d="M${x - d - 19} ${y - 9}Q${x - d} ${y - 14} ${x - d + 17} ${y - 8}Q${x - d + 17} ${y + 17} ${x - d} ${y + 17}Q${x - d - 19} ${y + 15} ${x - d - 19} ${y - 9}ZM${x + d - 17} ${y - 8}Q${x + d} ${y - 14} ${x + d + 19} ${y - 9}Q${x + d + 19} ${y + 15} ${x + d} ${y + 17}Q${x + d - 17} ${y + 17} ${x + d - 17} ${y - 8}Z"/><path class="g" d="M${x - d + 14} ${y - 5}Q${x} ${y - 10} ${x + d - 14} ${y - 5}"/><path class="g" style="stroke:#fff;stroke-width:4" d="M${x - d - 8} ${y - 2}l8 10M${x + d - 6} ${y - 2}l8 10"/>`
    },
    amor: {
      n: 'Gafas corazón',
      s: ({ o: [x, y, d] }) =>
        `<path class="g" d="M${x - d} ${y}Q${x} ${y - 8} ${x + d} ${y}"/>${cora(x - d, y + 3, 1.15, '#ff3d8b')}${cora(x + d, y + 3, 1.15, '#ff3d8b')}`
    },
    estrellas: {
      n: 'Gafas estrella',
      s: ({ o: [x, y, d] }) =>
        `<path class="g" d="M${x - d} ${y}Q${x} ${y - 8} ${x + d} ${y}"/>${[x - d, x + d].map(a => c('#ffcf1f', 'M0-20L6-7L20-5L9 5L12 19L0 12L-12 19L-9 5L-20-5L-6-7Z', ` transform="translate(${a} ${y + 2})"`)).join('')}`
    },
    antifaz: {
      n: 'Antifaz',
      s: ({ o: [x, y, d] }) =>
        c(
          '#7a3fff',
          `M${x - d - 22} ${y - 12}Q${x - d} ${y - 18} ${x} ${y - 6}Q${x + d} ${y - 18} ${x + d + 22} ${y - 12}Q${x + d + 22} ${y + 16} ${x + d} ${y + 16}Q${x + 6} ${y + 14} ${x} ${y + 6}Q${x - 6} ${y + 14} ${x - d} ${y + 16}Q${x - d - 22} ${y + 16} ${x - d - 22} ${y - 12}Z`
        ) +
        `<ellipse class="w" cx="${x - d}" cy="${y + 1}" rx="9" ry="7"/><ellipse class="w" cx="${x + d}" cy="${y + 1}" rx="9" ry="7"/><circle class="t n" cx="${x - d + 1}" cy="${y + 2}" r="4"/><circle class="t n" cx="${x + d + 1}" cy="${y + 2}" r="4"/>`
    },
    mofletes: {
      n: 'Mofletes',
      s: ({ o: [x, y, d] }) =>
        `<g style="stroke:none"><ellipse class="n" style="--c:${ROSA}" cx="${x - d * 1.4}" cy="${y + 22}" rx="11" ry="7"/><ellipse class="n" style="--c:${ROSA}" cx="${x + d * 1.4}" cy="${y + 22}" rx="11" ry="7"/></g>`
    },
    tirita: {
      n: 'Tirita',
      s: ({ o: [x, y, d] }) =>
        `<g transform="translate(${x + Math.min(d, 26) + 4} ${y + 24}) rotate(-24)">${c('#ffd2a6', 'M-17-7H17Q23 0 17 7H-17Q-23 0-17-7Z')}<path class="g" style="stroke-width:4" d="M-4-2v1M4-2v1M-4 3v1M4 3v1"/></g>`
    },
    bigote: {
      n: 'Bigote',
      s: ({ m: [x, y] }) =>
        `<path class="t" d="M${x} ${y - 4}C${x - 10} ${y - 13} ${x - 22} ${y - 6} ${x - 34} ${y - 10}C${x - 34} ${y + 8} ${x - 10} ${y + 10} ${x} ${y + 1}C${x + 10} ${y + 10} ${x + 34} ${y + 8} ${x + 34} ${y - 10}C${x + 22} ${y - 6} ${x + 10} ${y - 13} ${x} ${y - 4}Z"/>`
    },
    matasuegras: {
      n: 'Matasuegras',
      s: A =>
        boca(
          A,
          92,
          (x, y) =>
            `<path class="l" style="stroke-width:19" d="M${x + 4} ${y + 3}L${x + 60} ${y + 9}Q${x + 82} ${y + 8} ${x + 76} ${y - 8}"/><path class="l" style="stroke:#ffcf1f;stroke-width:9" d="M${x + 4} ${y + 3}L${x + 60} ${y + 9}Q${x + 82} ${y + 8} ${x + 76} ${y - 8}"/><path class="g" style="stroke:#ff3d8b;stroke-width:6;stroke-dasharray:3 13" d="M${x + 12} ${y + 4}L${x + 60} ${y + 9}Q${x + 82} ${y + 8} ${x + 76} ${y - 8}"/>`
        )
    },
    piruleta: {
      n: 'Piruleta',
      s: A =>
        boca(
          A,
          80,
          (x, y) =>
            `<path class="l" style="stroke-width:9" d="M${x + 6} ${y + 4}L${x + 42} ${y + 16}"/>${ci('#ff5c9e', x + 54, y + 20, 18)}<path class="g" style="stroke:#fff;stroke-width:5" d="M${x + 54} ${y + 20}a5 5 0 1 1 5 5a10 10 0 1 1 3-13"/>`
        )
    }
  };

  const cuello = {
    nada: { n: 'Nada' },
    bufanda: {
      n: 'Bufanda',
      s: () =>
        c('#19b36b', 'M64 112C84 126 120 126 140 110C150 116 148 130 140 134C116 144 86 144 66 132C56 126 56 116 64 112Z') +
        c('#19b36b', 'M112 134L120 172L140 169L132 130Z') +
        `<path class="g" d="M118 158l18-3"/>`
    },
    navidad: {
      n: 'Bufanda navideña',
      s: () =>
        c('#f0262e', 'M64 112C84 126 120 126 140 110C150 116 148 130 140 134C116 144 86 144 66 132C56 126 56 116 64 112Z') +
        c('#f0262e', 'M70 134L60 170L80 175L92 138Z') +
        `<path class="g" style="stroke:#fff;stroke-width:6" d="M84 121l-3 16M103 123v16M122 120l4 15M67 150l19 5M64 162l19 5"/>`
    },
    pajarita: {
      n: 'Pajarita',
      s: () =>
        `<g transform="translate(101 131) scale(1.15)">${c('#ff3b30', 'M0 0L-28-15Q-34 0-28 16ZM0 0L28-15Q34 0 28 16Z')}${ci('#ff3b30', 0, 0, 8)}</g>`
    },
    cascabel: {
      n: 'Cascabel',
      s: () =>
        `<g transform="translate(0 5)">${
          c('#f0262e', 'M66 112C86 124 118 124 138 110L140 122C118 135 86 135 66 124Z') +
          ci('#ffcf1f', 102, 138, 13) +
          `<path class="g" style="stroke-width:5" d="M92 137h20M102 141v7"/>`
        }</g>`
    },
    luces: {
      n: 'Luces de Navidad',
      s: () =>
        `<path class="l" d="M62 116C74 150 128 152 142 112"/>` +
        [
          [64, 130, '#ff3b30'],
          [80, 146, '#ffcf1f'],
          [102, 151, '#35c9ff'],
          [124, 145, '#ff5c9e'],
          [139, 128, '#35d66f']
        ]
          .map(([x, y, k]) => `<ellipse style="--c:${k}" cx="${x}" cy="${y}" rx="8" ry="11"/>`)
          .join('')
    },
    capa: {
      n: 'Capa',
      detras: 1,
      s: () => c('#f0262e', 'M78 116C52 146 34 184 26 214Q60 226 102 218Q146 228 178 212C170 182 152 144 126 116Z'),
      de: () => c('#ffcf1f', 'M70 112C88 122 116 122 134 111L134 122C116 133 88 133 70 122Z')
    },
    flotador: {
      n: 'Flotador',
      s: () =>
        c('#ff8fc4', 'M46 170C44 146 158 144 160 168C162 200 46 202 46 170Z') +
        `<path class="g" style="stroke:#fff;stroke-width:9" d="M66 156l-6 27M102 151v43M140 155l7 27"/>`
    }
  };

  return { cabeza, cara, cuello, nube };
})();
