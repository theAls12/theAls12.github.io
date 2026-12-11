// Iconos del título: un emoji del sistema ("🎯") o un icono de trazo grueso ("i:rocket-launch:337ea9").
// Los iconos son de Phosphor (versión rellena, licencia MIT): uno por archivo en icons/,
// así una barra incrustada solo descarga el suyo. icons.json es el índice para el selector.
(() => {
  'use strict';
  const BASE = document.currentScript ? document.currentScript.src : location.href;
  const V = new URL(BASE).search;
  // Nombres de la primera versión (otro set) → nombre actual.
  const ALIAS = {"award":"seal-check","sparkles":"sparkle","zap":"lightning","flame":"fire","rocket":"rocket-launch","circle-check":"check-circle","square-check-big":"check-square","calendar":"calendar-blank","calendar-days":"calendar","alarm-clock":"alarm","library":"books","notebook-pen":"notebook","pencil":"pencil-simple","pen-tool":"pen-nib","clipboard-list":"clipboard-text","building-2":"buildings","smartphone":"device-mobile","terminal":"terminal-window","wifi":"wifi-high","mail":"envelope-simple","message-circle":"chat-circle","smile":"smiley","utensils":"fork-knife","apple":"orange","dumbbell":"barbell","bike":"bicycle","activity":"pulse","heart-pulse":"heartbeat","droplet":"drop","sprout":"plant","tree-pine":"tree-evergreen","mountain":"mountains","plane":"airplane","train-front":"train","map":"map-trifold","luggage":"suitcase","sofa":"couch","banknote":"money","dollar-sign":"currency-dollar","euro":"currency-eur","chart-column":"chart-bar","trending-up":"trend-up","video":"video-camera","film":"film-strip","clapperboard":"film-slate","music":"music-notes","mic":"microphone","brush":"paint-brush","pen-line":"signature","gamepad-2":"game-controller","puzzle":"puzzle-piece","dice-5":"dice-five","party-popper":"confetti","search":"magnifying-glass","bookmark":"bookmark-simple","inbox":"tray","settings":"gear","shirt":"t-shirt","glasses":"eyeglasses","at-sign":"at"};

  let index = null, loading = null;
  function load() {
    if (index) return Promise.resolve(index);
    return loading ||= fetch(new URL('./icons.json', BASE) + V)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(d => (index = d))
      .catch(() => (loading = null, { cats: [], icons: [] }));
  }

  const isIcon = v => typeof v === 'string' && v.startsWith('i:');
  function parse(v) {
    const [, name = '', color = ''] = String(v).split(':');
    const clean = name.replace(/[^a-z0-9-]/g, '');
    return { name: ALIAS[clean] || clean, color: /^[0-9a-f]{6}$/i.test(color) ? '#' + color : '' };
  }
  const encode = (name, color) => `i:${name}:${String(color || '').replace('#', '')}`;
  const url = name => new URL(`./icons/${name}.svg`, BASE) + V;

  // Un icono relleno: un cuadrado con la forma del icono como máscara y el color de fondo.
  // Con lazy, la imagen no se pide hasta llamar a el.__show() (el selector lo hace al verlo).
  function glyph(name, size, color, lazy) {
    const s = document.createElement('span');
    s.className = 'wi';
    s.setAttribute('aria-hidden', 'true');
    s.style.width = s.style.height = size;
    s.style.backgroundColor = color || 'currentColor';
    const show = () => { s.style.webkitMaskImage = s.style.maskImage = `url("${url(name)}")`; };
    if (lazy) s.__show = show; else show();
    return s;
  }

  // Icono de línea para la interfaz del selector (viewBox 24).
  function svg(inner, size, color) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('width', size); s.setAttribute('height', size);
    s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor');
    s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round');
    s.setAttribute('aria-hidden', 'true');
    if (color) s.style.color = color;
    s.innerHTML = inner;
    return s;
  }

  // Pinta el valor dentro de `target` (vacía lo que hubiera).
  function paint(target, value, size = '1em') {
    target.replaceChildren();
    if (!value) return;
    if (!isIcon(value)) { target.textContent = value; return; }
    const { name, color } = parse(value);
    target.append(glyph(name, size, color));
  }

  const st = document.createElement('style');
  st.textContent = '.wi{display:inline-block;flex:none;-webkit-mask:center/contain no-repeat;mask:center/contain no-repeat;vertical-align:middle}';
  document.head.append(st);

  window.WidgetIcons = { load, isIcon, parse, encode, glyph, svg, paint, url };
})();
