// Selector de iconos como el de Notion: pestañas Emoji / Iconos, Quitar, buscador,
// aleatorio, recientes, categorías y barra de categorías abajo.
// Emojis: los del sistema, con nombres en español (emojis-es.json, de emojibase-data, MIT).
// Iconos: Phosphor de trazo grueso (MIT), por categorías, desde icons.json + icons/*.svg (WidgetIcons).
(() => {
  'use strict';
  const BASE = document.currentScript ? document.currentScript.src : location.href;
  const UI = {
    clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
    smile: '<circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" x2="9.01" y1="9" y2="9"/><line x1="15" x2="15.01" y1="9" y2="9"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    carrot: '<path d="M2.27 21.7s9.87-3.5 12.73-6.36a4.5 4.5 0 0 0-6.36-6.37C5.77 11.84 2.27 21.7 2.27 21.7zM8.64 14l-2.05-2.04M15.34 15l-2.46-2.46"/><path d="M22 9s-1.33-2-3.5-2C16.86 7 15 9 15 9s1.33 2 3.5 2S22 9 22 9z"/><path d="M15 2s-2 1.33-2 3.5S15 9 15 9s2-1.84 2-3.5C17 3.33 15 2 15 2z"/>',
    volleyball: '<path d="M11.1 7.1a16.55 16.55 0 0 1 10.9 4"/><path d="M12 12a12.6 12.6 0 0 1-8.7 5"/><path d="M16.8 13.6a16.55 16.55 0 0 1-9 7.5"/><path d="M20.7 17a12.8 12.8 0 0 0-8.7-5 13.3 13.3 0 0 1 0-10"/><path d="M6.3 3.8a16.55 16.55 0 0 0 1.9 11.5"/><circle cx="12" cy="12" r="10"/>',
    plane: '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>',
    lightbulb: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    flag: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>',
    shuffle: '<path d="m18 14 4 4-4 4"/><path d="m18 2 4 4-4 4"/><path d="M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22"/><path d="M2 6h1.972a4 4 0 0 1 3.6 2.2"/><path d="M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>'
  };
  // Categorías de emoji en el orden de Notion (grupos de emojibase).
  const CATS = [
    ['recent', 'Recientes', 'clock', null],
    ['people', 'Personas', 'smile', [0, 1]],
    ['nature', 'Animales y naturaleza', 'leaf', [3]],
    ['food', 'Comida y bebida', 'carrot', [4]],
    ['activity', 'Actividades', 'volleyball', [6]],
    ['travel', 'Viajes y lugares', 'plane', [5]],
    ['objects', 'Objetos', 'lightbulb', [7]],
    ['symbols', 'Símbolos', 'heart', [8]],
    ['flags', 'Banderas', 'flag', [9]]
  ];
  const COLORS = [
    ['Gris', '#787774'], ['Marrón', '#9f6b53'], ['Naranja', '#d9730d'], ['Amarillo', '#cb912f'], ['Verde', '#448361'],
    ['Azul', '#337ea9'], ['Morado', '#9065b0'], ['Rosa', '#c14c8a'], ['Rojo', '#d44c47']
  ];
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const ui = (name, size = 18) => WidgetIcons.svg(UI[name], size);
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };

  let emojis = null, emojiLoading = null;
  function loadEmojis() {
    if (emojis) return Promise.resolve(emojis);
    return emojiLoading ||= fetch(new URL('./emojis-es.json', BASE) + new URL(BASE).search)
      .then(r => { if (!r.ok) throw new Error(); return r.json(); })
      .then(list => (emojis = list.map(([e, g, w]) => [e, g, norm(w)])))
      .catch(() => (emojiLoading = null, []));
  }
  const preload = () => { loadEmojis(); WidgetIcons.load(); };

  let current = null;
  function close() {
    if (!current) return;
    current.pop.remove();
    current.cleanup && current.cleanup();
    document.removeEventListener('pointerdown', current.outside, true);
    document.removeEventListener('keydown', current.keys, true);
    current.anchor.setAttribute('aria-expanded', 'false');
    current = null;
  }

  // open(anchor, { value, onPick(value), onRemove() })
  function open(anchor, { value = '', onPick, onRemove }) {
    if (current && current.anchor === anchor) return close();
    close();
    let tab = WidgetIcons.isIcon(value) ? 'icons' : 'emoji';
    let color = WidgetIcons.isIcon(value) && WidgetIcons.parse(value).color || store.get('widgets:icon-color', COLORS[0][1]);

    const pop = el('div', 'ep');
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Elegir icono');

    // Cabecera: pestañas y Quitar
    const head = el('div', 'ep-head');
    const tabs = el('div', 'ep-tabs');
    const tabBtns = [['emoji', 'Emoji'], ['icons', 'Iconos']].map(([k, label]) => {
      const b = el('button', 'ep-tab', label);
      b.type = 'button'; b.dataset.k = k;
      b.addEventListener('click', () => { tab = k; search.value = ''; draw(); search.focus(); });
      tabs.append(b); return b;
    });
    const remove = el('button', 'ep-text', 'Quitar');
    remove.type = 'button';
    remove.addEventListener('click', () => { onRemove(); close(); });
    head.append(tabs, remove);

    // Buscador, color (iconos) y aleatorio
    const tools = el('div', 'ep-tools');
    const searchWrap = el('label', 'ep-search');
    const search = el('input');
    search.type = 'search'; search.placeholder = 'Filtrar…';
    search.setAttribute('aria-label', 'Buscar');
    searchWrap.append(ui('search', 14), search);
    const colorBtn = el('button', 'ep-icon ep-color-btn');
    colorBtn.type = 'button'; colorBtn.title = 'Color del icono'; colorBtn.setAttribute('aria-label', 'Color del icono');
    colorBtn.append(el('span', 'ep-dot'));
    const random = el('button', 'ep-icon');
    random.type = 'button'; random.title = 'Aleatorio'; random.setAttribute('aria-label', 'Aleatorio');
    random.append(ui('shuffle', 16));
    tools.append(searchWrap, colorBtn, random);

    const palette = el('div', 'ep-palette');
    palette.hidden = true;
    for (const [name, c] of COLORS) {
      const b = el('button', 'ep-swatch');
      b.type = 'button'; b.title = name; b.setAttribute('aria-label', name);
      b.style.setProperty('--c', c); b.dataset.c = c;
      b.addEventListener('click', () => { color = c; store.set('widgets:icon-color', c); palette.hidden = true; draw(); search.focus(); });
      palette.append(b);
    }
    colorBtn.addEventListener('click', () => { palette.hidden = !palette.hidden; });

    const body = el('div', 'ep-body');
    const foot = el('div', 'ep-foot');
    pop.append(head, tools, palette, body, foot);
    document.body.append(pop);

    // Los iconos solo se descargan cuando su casilla se ve.
    const seen = new IntersectionObserver(entries => {
      for (const en of entries) if (en.isIntersecting) { const g = en.target.firstChild; if (g && g.__show) { g.__show(); g.__show = null; } seen.unobserve(en.target); }
    }, { root: body, rootMargin: '120px' });

    function remember(v) {
      const key = tab === 'icons' ? 'widgets:recent-icons' : 'widgets:recent-emoji';
      store.set(key, [v, ...store.get(key, []).filter(x => x !== v)].slice(0, 18));
    }
    const pick = v => { remember(v); onPick(v); close(); };

    function section(key, title, items, render) {
      const frag = document.createDocumentFragment();
      const h = el('div', 'ep-group', title);
      h.dataset.sec = key;
      const grid = el('div', 'ep-grid');
      for (const it of items) grid.append(render(it));
      frag.append(h, grid);
      return frag;
    }
    const emojiBtn = ([e, , w]) => {
      const b = el('button', 'ep-cell ep-emoji', e);
      b.type = 'button'; if (w) b.title = w.split(' ').slice(0, 3).join(' ');
      b.addEventListener('click', () => pick(e));
      return b;
    };
    let kwOf = {};
    const iconBtn = name => {
      const b = el('button', 'ep-cell');
      b.type = 'button'; b.title = (kwOf[name] || name.replace(/-/g, ' ')).split(' ').slice(0, 2).join(' ');
      b.append(WidgetIcons.glyph(name, '20px', color, true));
      b.addEventListener('click', () => pick(WidgetIcons.encode(name, color)));
      seen.observe(b);
      return b;
    };

    // Barra de categorías de abajo (cambia según la pestaña)
    function footer(cats) {
      foot.replaceChildren();
      const btns = cats.map(([k, label, icon]) => {
        const b = el('button', 'ep-cat');
        b.type = 'button'; b.title = label; b.setAttribute('aria-label', label); b.dataset.k = k;
        b.append(icon);
        b.addEventListener('click', () => {
          const sec = body.querySelector(`[data-sec="${k}"]`);
          if (sec) body.scrollTo({ top: sec.offsetTop - body.offsetTop, behavior: 'smooth' });
        });
        foot.append(b); return b;
      });
      body.onscroll = () => {
        let cur = null;
        for (const h of body.querySelectorAll('.ep-group')) if (h.offsetTop - body.offsetTop <= body.scrollTop + 8) cur = h.dataset.sec;
        btns.forEach((b, i) => b.setAttribute('aria-current', String(b.dataset.k === (cur || btns.find(x => !x.hidden)?.dataset.k))));
      };
      return btns;
    }

    async function draw() {
      tabBtns.forEach(b => b.setAttribute('aria-selected', String(b.dataset.k === tab)));
      colorBtn.hidden = tab !== 'icons';
      palette.hidden = true;
      colorBtn.style.setProperty('--c', color);
      palette.querySelectorAll('.ep-swatch').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === color)));
      body.onscroll = null;
      foot.replaceChildren();
      body.replaceChildren(el('p', 'ep-empty', 'Cargando…'));
      const q = norm(search.value.trim());
      const words = q.split(/\s+/).filter(Boolean);
      const match = w => words.every(t => w.includes(t));

      if (tab === 'emoji') {
        const list = await loadEmojis();
        if (tab !== 'emoji') return;
        random.onclick = () => list.length && pick(list[(Math.random() * list.length) | 0][0]);
        body.replaceChildren();
        if (q) {
          const found = list.filter(([, , w]) => match(w));
          body.append(found.length ? section('results', 'Resultados', found, emojiBtn) : el('p', 'ep-empty', 'Sin resultados'));
          return;
        }
        const recent = store.get('widgets:recent-emoji', []).filter(v => !WidgetIcons.isIcon(v)).map(e => [e, 0, '']);
        for (const [k, label, , groups] of CATS) {
          const items = k === 'recent' ? recent : list.filter(([, g]) => groups.includes(g));
          if (items.length) body.append(section(k, label, items, emojiBtn));
        }
        const btns = footer(CATS.map(([k, label, icon]) => [k, label, ui(icon, 18)]));
        btns[0].hidden = !recent.length;
      } else {
        const idx = await WidgetIcons.load();
        if (tab !== 'icons') return;
        const all = idx.icons;
        kwOf = Object.fromEntries(all.map(([n, , w]) => [n, w]));
        random.onclick = () => all.length && pick(WidgetIcons.encode(all[(Math.random() * all.length) | 0][0], color));
        body.replaceChildren();
        if (q) {
          const found = all.filter(([n, , w]) => match(norm(w)));
          body.append(found.length ? section('results', 'Resultados', found.map(x => x[0]), iconBtn) : el('p', 'ep-empty', 'Sin resultados'));
          return;
        }
        const recent = store.get('widgets:recent-icons', []).map(v => WidgetIcons.parse(v).name)
          .filter((n, i, a) => a.indexOf(n) === i && all.some(x => x[0] === n));
        if (recent.length) body.append(section('recent', 'Recientes', recent, iconBtn));
        idx.cats.forEach(([k, label], ci) => body.append(section(k, label, all.filter(x => x[1] === ci).map(x => x[0]), iconBtn)));
        const btns = footer([['recent', 'Recientes', ui('clock', 18)], ...idx.cats.map(([k, label, ic]) => [k, label, WidgetIcons.glyph(ic, '18px', '')])]);
        btns[0].hidden = !recent.length;
      }
      body.scrollTop = 0;
      body.onscroll && body.onscroll();
    }

    let t;
    search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(draw, 80); });
    search.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') { ev.preventDefault(); const first = body.querySelector('.ep-cell'); if (first) first.click(); }
    });

    // Posición: debajo del botón; en una ventana pequeña (barra incrustada) ocupa todo.
    if (innerHeight < 440 || innerWidth < 420) pop.classList.add('ep-fill');
    else {
      const r = anchor.getBoundingClientRect();
      const w = pop.offsetWidth, hgt = pop.offsetHeight;
      const left = Math.min(Math.max(8, r.left), innerWidth - w - 8);
      let top = r.bottom + 6;
      if (top + hgt > innerHeight - 8 && r.top - hgt - 6 > 8) top = r.top - hgt - 6;
      pop.style.left = left + scrollX + 'px';
      pop.style.top = top + scrollY + 'px';
    }

    const outside = ev => { if (!pop.contains(ev.target) && !anchor.contains(ev.target)) close(); };
    const keys = ev => { if (ev.key === 'Escape') { ev.preventDefault(); close(); anchor.focus?.({ preventScroll: true }); } };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', keys, true);
    anchor.setAttribute('aria-expanded', 'true');
    current = { pop, anchor, outside, keys, cleanup: () => seen.disconnect() };
    draw();
    search.focus({ preventScroll: true });
  }

  window.EmojiPicker = { open, close, preload };
})();
