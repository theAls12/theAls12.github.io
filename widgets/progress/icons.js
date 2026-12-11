// Iconos del título: un emoji del sistema ("🎯") o un icono de línea ("i:target:2383e2").
// Los iconos rellenos vienen de icons.json (Phosphor, licencia MIT) y solo se descargan si hacen falta.
(() => {
  'use strict';
  const BASE = document.currentScript ? document.currentScript.src : location.href;
  let set = null, loading = null;

  function load() {
    if (set) return Promise.resolve(set);
    if (!loading) {
      loading = fetch(new URL('./icons.json', BASE) + new URL(BASE).search)
        .then(r => { if (!r.ok) throw new Error(); return r.json(); })
        .then(d => (set = d.icons || d))
        .catch(() => (loading = null, {}));
    }
    return loading;
  }

  const isIcon = v => typeof v === 'string' && v.startsWith('i:');
  function parse(v) {
    const [, name = '', color = ''] = String(v).split(':');
    return { name: name.replace(/[^a-z0-9-]/g, ''), color: /^[0-9a-f]{6}$/i.test(color) ? '#' + color : '' };
  }
  const encode = (name, color) => `i:${name}:${String(color || '').replace('#', '')}`;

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

  // Icono relleno del set (como los de Notion).
  function filled(inner, size, color) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 256 256');
    s.setAttribute('width', size); s.setAttribute('height', size);
    s.setAttribute('fill', 'currentColor');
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
    const put = d => { if (d[name] && target.isConnected !== false) target.replaceChildren(filled(d[name][1], size, color)); };
    if (set) put(set); else load().then(put);
  }

  window.WidgetIcons = { load, isIcon, parse, encode, svg, filled, paint };
})();
