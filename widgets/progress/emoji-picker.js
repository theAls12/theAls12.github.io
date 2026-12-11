// Selector de iconos estilo Notion: buscador, categorías, aleatorio y quitar.
// Datos: emojis-es.json (nombres y etiquetas en español, de emojibase-data, licencia MIT).
(() => {
  'use strict';

  const GROUPS = {
    0: 'Emoticonos y emociones', 1: 'Personas y cuerpo', 3: 'Animales y naturaleza', 4: 'Comida y bebida',
    5: 'Viajes y lugares', 6: 'Actividades', 7: 'Objetos', 8: 'Símbolos', 9: 'Banderas'
  };
  const FALLBACK = '😀😄😊😍🤩😎🤓🥳😴🤯🔥✨⭐🌟💫🎯🏆🥇🎉🎊🎁💰💸💳📈📊📚📖✏️📝💡🧠💪🏃🚴🧘⚽🏀🎮🎬🎵🎧📷🎨✈️🚗🏠🌍🌱🌸🍀☕🍕🍎❤️💙💚💛💜🖤✅☑️⏰📅🗓️🔔💼🛒🧳🐶🐱🦊🐼🦄'
    .match(/\p{Extended_Pictographic}️?/gu).map(e => [e, 99, '']);
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  const SCRIPT_URL = document.currentScript ? document.currentScript.src : location.href;
  let data = null;
  let loading = null;
  function load() {
    if (data) return Promise.resolve(data);
    if (!loading) {
      loading = fetch(new URL('./emojis-es.json', SCRIPT_URL))
        .then(r => { if (!r.ok) throw new Error(); return r.json(); })
        .then(list => (data = list.map(([e, g, w]) => [e, g, norm(w)])))
        .catch(() => (data = FALLBACK));
    }
    return loading;
  }

  const svg = (d, size = 16) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', '0 0 20 20'); s.setAttribute('width', size); s.setAttribute('height', size);
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = d;
    return s;
  };
  const ICON_SEARCH = '<circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M13 13l4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>';
  const ICON_SHUFFLE = '<path d="M3 6h3.5c2 0 3 1 4 3l1 2c1 2 2 3 4 3H17M14.5 11.5L17 14l-2.5 2.5M3 14h3.5c1.2 0 2-.4 2.7-1.2M17 6h-1.5c-1.2 0-2 .4-2.7 1.2M14.5 3.5L17 6l-2.5 2.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';
  const ICON_TRASH = '<path d="M4 6h12M8 6V4.5h4V6M6 6l.7 10h6.6L14 6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>';

  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  let current = null;
  function close() {
    if (!current) return;
    current.pop.remove();
    document.removeEventListener('pointerdown', current.outside, true);
    document.removeEventListener('keydown', current.keys, true);
    current.anchor.setAttribute('aria-expanded', 'false');
    current.anchor.focus({ preventScroll: true });
    current = null;
  }

  // open(anchor, { onPick(emoji), onRemove() })
  function open(anchor, { onPick, onRemove }) {
    if (current && current.anchor === anchor) return close();
    close();

    const pop = el('div', 'ep');
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', 'Elegir icono');

    const head = el('div', 'ep-head');
    const tab = el('span', 'ep-tab', 'Emoji');
    const remove = el('button', 'ep-text', 'Quitar');
    remove.type = 'button';
    remove.prepend(svg(ICON_TRASH, 15));
    remove.addEventListener('click', () => { onRemove(); close(); });
    head.append(tab, remove);

    const tools = el('div', 'ep-tools');
    const searchWrap = el('label', 'ep-search');
    const search = el('input');
    search.type = 'search';
    search.placeholder = 'Filtrar…';
    search.setAttribute('aria-label', 'Buscar emoji');
    searchWrap.append(svg(ICON_SEARCH, 14), search);
    const random = el('button', 'ep-icon');
    random.type = 'button';
    random.title = 'Aleatorio';
    random.setAttribute('aria-label', 'Emoji aleatorio');
    random.append(svg(ICON_SHUFFLE, 16));
    tools.append(searchWrap, random);

    const body = el('div', 'ep-body');
    body.append(el('p', 'ep-empty', 'Cargando…'));
    pop.append(head, tools, body);
    document.body.append(pop);

    // Posición: debajo del botón, sin salirse de la pantalla.
    const place = () => {
      // En una ventana pequeña (la barra incrustada en Notion) el selector la ocupa entera.
      if (innerHeight < 440 || innerWidth < 380) { pop.classList.add('ep-fill'); return; }
      const r = anchor.getBoundingClientRect();
      const w = pop.offsetWidth, hgt = pop.offsetHeight;
      let left = Math.min(Math.max(8, r.left), innerWidth - w - 8);
      let top = r.bottom + 6;
      if (top + hgt > innerHeight - 8 && r.top - hgt - 6 > 8) top = r.top - hgt - 6;
      pop.style.left = left + scrollX + 'px';
      pop.style.top = top + scrollY + 'px';
    };
    place();

    const pick = e => { onPick(e); close(); };
    function render(list, query) {
      body.replaceChildren();
      const q = norm(query.trim());
      const found = q ? list.filter(([, , w]) => q.split(/\s+/).every(t => w.includes(t))) : list;
      if (!found.length) { body.append(el('p', 'ep-empty', 'Sin resultados')); return; }
      const sections = q ? [['Resultados', found]] : Object.entries(found.reduce((acc, item) => {
        (acc[item[1]] ||= []).push(item); return acc;
      }, {})).map(([g, items]) => [GROUPS[g] || 'Emojis', items]);
      const frag = document.createDocumentFragment();
      for (const [title, items] of sections) {
        frag.append(el('div', 'ep-group', title));
        const grid = el('div', 'ep-grid');
        for (const [e, , w] of items) {
          const b = el('button', 'ep-emoji', e);
          b.type = 'button';
          b.title = w.split(' ').slice(0, 3).join(' ');
          b.addEventListener('click', () => pick(e));
          grid.append(b);
        }
        frag.append(grid);
      }
      body.append(frag);
      body.scrollTop = 0;
    }

    load().then(list => {
      if (!pop.isConnected) return;
      render(list, search.value);
      let t;
      search.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => render(list, search.value), 80); });
      search.addEventListener('keydown', ev => {
        if (ev.key === 'Enter') { ev.preventDefault(); const first = body.querySelector('.ep-emoji'); if (first) first.click(); }
      });
      random.addEventListener('click', () => pick(list[(Math.random() * list.length) | 0][0]));
    });

    const outside = ev => { if (!pop.contains(ev.target) && !anchor.contains(ev.target)) close(); };
    const keys = ev => { if (ev.key === 'Escape') { ev.preventDefault(); close(); } };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', keys, true);
    anchor.setAttribute('aria-expanded', 'true');
    current = { pop, anchor, outside, keys };
    search.focus({ preventScroll: true });
  }

  window.EmojiPicker = { open, close, preload: load };
})();
