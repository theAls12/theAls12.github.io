// Selector de color con la estética del selector de iconos (tarjeta tipo Notion):
// área de saturación/brillo, barra de tono y código hexadecimal.
(() => {
  'use strict';
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  function hexToHsv(hex) {
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d) h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
  }
  function hsvToHex({ h, s, v }) {
    const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)); };
    return '#' + [f(5), f(3), f(1)].map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
  }

  let current = null;
  function close() {
    if (!current) return;
    current.pop.remove();
    document.removeEventListener('pointerdown', current.outside, true);
    document.removeEventListener('keydown', current.keys, true);
    current.anchor.setAttribute('aria-expanded', 'false');
    current = null;
  }

  // open(anchor, '#52966b', hex => …)
  function open(anchor, value, onChange) {
    if (current && current.anchor === anchor) return close();
    close();
    let hsv = hexToHsv(/^#[0-9a-f]{6}$/i.test(value) ? value : '#52966b');

    const pop = el('div', 'cp');
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Elegir color');
    const area = el('div', 'cp-area');
    const areaThumb = el('span', 'cp-thumb');
    area.append(areaThumb);
    const hue = el('div', 'cp-hue');
    const hueThumb = el('span', 'cp-thumb');
    hue.append(hueThumb);
    const row = el('div', 'cp-row');
    const swatch = el('span', 'cp-swatch');
    const hexWrap = el('label', 'cp-hex');
    const hash = el('span'); hash.textContent = '#';
    const hex = el('input');
    hex.maxLength = 6; hex.spellcheck = false; hex.setAttribute('aria-label', 'Código de color');
    hexWrap.append(hash, hex);
    row.append(swatch, hexWrap);
    pop.append(area, hue, row);
    document.body.append(pop);

    function paint(fromInput) {
      const c = hsvToHex(hsv);
      area.style.setProperty('--hue', `hsl(${hsv.h} 100% 50%)`);
      areaThumb.style.left = hsv.s * 100 + '%';
      areaThumb.style.top = (1 - hsv.v) * 100 + '%';
      areaThumb.style.background = c;
      hueThumb.style.left = hsv.h / 360 * 100 + '%';
      hueThumb.style.background = `hsl(${hsv.h} 100% 50%)`;
      swatch.style.background = c;
      if (!fromInput) hex.value = c.slice(1);
      return c;
    }
    const emit = () => onChange(paint());

    function drag(target, move) {
      target.addEventListener('pointerdown', e => {
        e.preventDefault();
        target.setPointerCapture(e.pointerId);
        const r = target.getBoundingClientRect();
        const at = ev => move(clamp((ev.clientX - r.left) / r.width), clamp((ev.clientY - r.top) / r.height));
        at(e);
        const mv = ev => at(ev);
        const up = () => { target.removeEventListener('pointermove', mv); target.removeEventListener('pointerup', up); };
        target.addEventListener('pointermove', mv);
        target.addEventListener('pointerup', up);
      });
    }
    drag(area, (x, y) => { hsv.s = x; hsv.v = 1 - y; emit(); });
    drag(hue, x => { hsv.h = Math.min(359.9, x * 360); emit(); });
    hex.addEventListener('input', () => {
      hex.value = hex.value.replace(/[^0-9a-f]/gi, '').slice(0, 6);
      if (hex.value.length === 6) { hsv = hexToHsv('#' + hex.value); onChange(paint(true)); }
    });
    hex.addEventListener('keydown', e => { if (e.key === 'Enter') close(); });

    // Posición: debajo del botón, sin salirse de la pantalla.
    const r = anchor.getBoundingClientRect();
    const w = pop.offsetWidth, hgt = pop.offsetHeight;
    let top = r.bottom + 8;
    if (top + hgt > innerHeight - 8 && r.top - hgt - 8 > 8) top = r.top - hgt - 8;
    pop.style.left = Math.min(Math.max(8, r.left - 8), innerWidth - w - 8) + scrollX + 'px';
    pop.style.top = top + scrollY + 'px';

    const outside = ev => { if (!pop.contains(ev.target) && !anchor.contains(ev.target)) close(); };
    const keys = ev => { if (ev.key === 'Escape') { ev.preventDefault(); close(); } };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', keys, true);
    anchor.setAttribute('aria-expanded', 'true');
    current = { pop, anchor, outside, keys };
    paint();
  }

  window.ColorPicker = { open, close };
})();
