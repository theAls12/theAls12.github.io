// Barra de progreso: dibujo, estilos y confeti.
// La usan el editor, el incrustado (?id=) y el expositor de /widgets/.
(() => {
  'use strict';

  const DEFAULTS = {
    color: '#52966b',     // color de la barra
    doneColor: '',        // color al llegar al 100 % ('' = el mismo)
    shape: 'round',       // round | square
    segments: false,      // partir la barra en bloques
    size: 'normal',       // thin | normal | thick (el editor usa siempre normal)
    unit: '',             // "€", "km", "páginas"…
    emoji: '',
    showTitle: true,
    theme: 'auto',        // auto (fondo transparente, se adapta) | light | dark (solo vista previa)
    confetti: true
  };
  const SIZES = { thin: 5, normal: 9, thick: 16 };
  const SEGMENTS = 12;

  // Primer carácter visible completo (algunos emojis son varias piezas unidas: 🧑‍🚀, 🏳️‍🌈…)
  const firstGrapheme = str => {
    if (!str) return '';
    if (window.Intl && Intl.Segmenter) {
      for (const { segment } of new Intl.Segmenter().segment(str)) return segment;
    }
    return [...str].slice(0, 8).join('');
  };
  const isColor = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v);
  const pick = (v, options, fallback) => (options.includes(v) ? v : fallback);

  // Limpia lo que venga de la base de datos o del editor.
  function normalizeStyle(raw) {
    const s = { ...DEFAULTS, ...(raw && typeof raw === 'object' ? raw : {}) };
    return {
      color: isColor(s.color) ? s.color : DEFAULTS.color,
      doneColor: isColor(s.doneColor) ? s.doneColor : '',
      shape: pick(s.shape, ['round', 'square'], 'round'),
      segments: s.segments === true || s.shape === 'segments',
      size: pick(s.size, ['thin', 'normal', 'thick'], 'normal'),
      label: 'percent',   // siempre porcentaje
      unit: String(s.unit || '').slice(0, 12),
      emoji: String(s.emoji || '').startsWith('i:') ? String(s.emoji).slice(0, 32) : firstGrapheme(String(s.emoji || '')).slice(0, 32),
      showTitle: s.showTitle !== false,
      theme: pick(s.theme, ['auto', 'light', 'dark'], 'auto'),
      confetti: s.confetti !== false
    };
  }

  const num = v => {
    const n = Number(String(v).replace(',', '.'));
    return Number.isFinite(n) ? Math.min(1e12, Math.max(0, n)) : 0;
  };
  const fmt = v => v.toLocaleString('es-ES', { maximumFractionDigits: 2 });
  const el = (tag, className, text) => {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (text !== undefined) e.textContent = text;
    return e;
  };

  // ---------- Confeti ----------
  const CONFETTI_COLORS = ['#ff8c00', '#52966b', '#4f7cff', '#ff4f8b', '#ffd23f', '#9b5cff'];
  function confetti(origin) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = el('canvas', 'pb-confetti');
    canvas.setAttribute('aria-hidden', 'true');
    Object.assign(canvas.style, { position: 'fixed', inset: '0', width: '100%', height: '100%', pointerEvents: 'none', zIndex: 9999 });
    document.body.append(canvas);
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.width = innerWidth * dpr;
    const H = canvas.height = innerHeight * dpr;
    const ctx = canvas.getContext('2d');
    const box = origin ? origin.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
    const ox = (box.left + box.width) * dpr;  // sale del final de la barra
    const oy = (box.top + box.height / 2) * dpr;
    const parts = Array.from({ length: 90 }, () => {
      const a = -Math.PI / 2 + (Math.random() - .5) * Math.PI * 1.3;
      const sp = (4 + Math.random() * 7) * dpr;
      return {
        x: ox - Math.random() * box.width * dpr * .6, y: oy,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        w: (4 + Math.random() * 5) * dpr, h: (6 + Math.random() * 6) * dpr,
        r: Math.random() * Math.PI, vr: (Math.random() - .5) * .35,
        c: CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0]
      };
    });
    const start = performance.now();
    (function frame(t) {
      const life = (t - start) / 1800;
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = Math.max(0, 1 - Math.max(0, life - .6) / .4);
      for (const p of parts) {
        p.vy += .22 * dpr; p.vx *= .985; p.vy *= .985;
        p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 1.7)) + dpr);
        ctx.restore();
      }
      if (life < 1) requestAnimationFrame(frame); else canvas.remove();
    })(start);
  }

  // ---------- Barra ----------
  // data: { title, current_value, goal_value, style }
  // opts: { editable, onValues(current, goal), onMeta({ title, emoji }) }
  // Con onMeta, el título y el icono también se pueden editar en la propia barra.
  function create(data, opts = {}) {
    let style = normalizeStyle(data.style);
    let title = data.title || '';
    const metaEditable = typeof opts.onMeta === 'function';
    let wasDone = null;

    const root = el('div', 'pb');
    const top = el('div', 'pb-row pb-top');
    const name = el('div', 'pb-title');
    const emoji = el('span', 'pb-emoji');
    const titleText = el('span', 'pb-title-text');
    const addIcon = el('button', 'pb-add-icon');
    name.append(emoji, titleText);
    if (metaEditable) {
      root.classList.add('pb-meta');
      try { titleText.contentEditable = 'plaintext-only'; } catch { titleText.contentEditable = 'true'; }
      if (titleText.contentEditable !== 'plaintext-only') titleText.contentEditable = 'true';
      titleText.spellcheck = false;
      titleText.setAttribute('role', 'textbox');
      titleText.setAttribute('aria-label', 'Título');
      titleText.dataset.placeholder = 'Sin título';
      for (const b of [emoji, addIcon]) { b.setAttribute('role', 'button'); b.tabIndex = 0; }
      emoji.title = addIcon.title = 'Cambiar icono';
      emoji.setAttribute('aria-label', 'Cambiar icono');
      addIcon.type = 'button';
      addIcon.setAttribute('aria-label', 'Añadir icono');
      addIcon.innerHTML = '<svg viewBox="0 0 20 20" width="14" height="14" aria-hidden="true"><circle cx="10" cy="10" r="7.25" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="7.4" cy="8.4" r="1" fill="currentColor"/><circle cx="12.6" cy="8.4" r="1" fill="currentColor"/><path d="M6.8 11.8c.8 1.3 1.9 2 3.2 2s2.4-.7 3.2-2" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
      name.append(addIcon);
    }
    const label = el('span', 'pb-label');
    top.append(name, label);

    const track = el('div', 'pb-track');
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');

    const bottom = el('div', 'pb-row pb-bottom');
    const values = el('div', 'pb-values');
    const current = el('input', 'pb-num');
    const goal = el('input', 'pb-num');
    for (const [input, aria, v] of [[current, 'Valor actual', data.current_value], [goal, 'Total', data.goal_value]]) {
      input.type = 'text';
      input.inputMode = 'decimal';
      input.autocomplete = 'off';
      input.value = fmtInput(num(v ?? 0));
      input.readOnly = !opts.editable;
      input.setAttribute('aria-label', aria);
    }
    const unit = el('span', 'pb-unit');
    values.append(current, el('span', 'pb-sep', '/'), goal, unit);
    const remaining = el('span', 'pb-remaining');
    bottom.append(values, remaining);
    const status = el('p', 'pb-status');
    status.setAttribute('aria-live', 'polite');
    root.append(top, track, bottom, status);

    function fmtInput(v) { return String(Math.round(v * 100) / 100).replace('.', ','); }

    function buildTrack() {
      track.replaceChildren();
      if (style.segments) {
        for (let i = 0; i < SEGMENTS; i++) {
          const seg = el('div', 'pb-seg');
          seg.append(el('div', 'pb-fill'));
          track.append(seg);
        }
      } else {
        track.append(el('div', 'pb-fill'));
      }
    }

    function applyStyle() {
      root.dataset.shape = style.shape;
      root.toggleAttribute('data-segments', style.segments);
      root.dataset.theme = style.theme;
      root.style.setProperty('--pb-h', SIZES[style.size] + 'px');
      if (emoji.dataset.v !== style.emoji) { emoji.dataset.v = style.emoji; window.WidgetIcons ? WidgetIcons.paint(emoji, style.emoji, '1.1em') : (emoji.textContent = style.emoji); }
      emoji.hidden = !style.emoji;
      addIcon.hidden = !!style.emoji;
      if (document.activeElement !== titleText) titleText.textContent = style.showTitle ? title : '';
      name.hidden = !metaEditable && !style.showTitle && !style.emoji;
      top.classList.toggle('pb-only-label', name.hidden);
      unit.textContent = style.unit;
      unit.hidden = !style.unit;
      track.setAttribute('aria-label', title);
      buildTrack();
      redraw(true);
    }

    function redraw(silent) {
      const a = num(current.value), b = num(goal.value);
      const pct = b ? a / b * 100 : 0;
      const bounded = Math.min(100, pct);
      const done = b > 0 && a >= b;
      const color = done && style.doneColor ? style.doneColor : style.color;
      root.style.setProperty('--pb-color', color);
      root.classList.toggle('pb-done', done);
      if (style.segments) {
        const fills = track.querySelectorAll('.pb-fill');
        fills.forEach((f, i) => {
          const part = Math.min(1, Math.max(0, bounded / 100 * SEGMENTS - i));
          f.style.width = part * 100 + '%';
        });
      } else {
        track.firstChild.style.width = bounded + '%';
      }
      track.setAttribute('aria-valuenow', String(Math.round(bounded)));
      const u = style.unit ? ' ' + style.unit : '';
      const left = Math.max(0, b - a);
      label.textContent = style.label === 'percent' ? fmt(Math.floor(pct * 10) / 10) + ' %'
        : style.label === 'remaining' ? (done ? '¡Completado!' : 'Faltan ' + fmt(left) + u)
        : '';
      remaining.textContent = style.label === 'remaining' ? '' : (done ? '¡Completado!' : 'Faltan ' + fmt(left) + u);
      for (const input of [current, goal]) input.style.width = `calc(${Math.max(3, input.value.length)}ch + 4px)`;
      if (!silent && wasDone === false && done && style.confetti) confetti(track);
      wasDone = done;
    }

    if (opts.editable) {
      for (const input of [current, goal]) {
        input.addEventListener('input', () => {
          input.value = input.value.replace(/[^\d.,]/g, '');
          redraw(false);
          if (opts.onValues) opts.onValues(num(current.value), num(goal.value));
        });
        input.addEventListener('keydown', e => { if (e.key === 'Enter') input.blur(); });
        input.addEventListener('focus', () => input.select());
      }
    }

    if (metaEditable) {
      const emit = () => opts.onMeta({ title: style.showTitle ? title : '', emoji: style.emoji });
      titleText.addEventListener('input', () => {
        let t = titleText.textContent.replace(/\s+/g, ' ');
        if (t.length > 80) { t = t.slice(0, 80); titleText.textContent = t; }
        title = t.trim();
        style.showTitle = !!title;
        track.setAttribute('aria-label', title || 'Progreso');
        emit();
      });
      titleText.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); titleText.blur(); } });
      titleText.addEventListener('paste', e => {
        e.preventDefault();
        document.execCommand('insertText', false, (e.clipboardData.getData('text/plain') || '').replace(/\s+/g, ' '));
      });
      titleText.addEventListener('blur', () => { titleText.textContent = title; });
      const pickIcon = anchor => {
        if (!window.EmojiPicker) return;
        EmojiPicker.open(anchor, {
          value: style.emoji,
          onPick(e) { style.emoji = e; applyStyle(); emit(); },
          onRemove() { style.emoji = ''; applyStyle(); emit(); }
        });
      };
      // Que el botón de añadir icono no le quite el foco al título (solo se ve mientras lo editas).
      addIcon.addEventListener('pointerdown', e => e.preventDefault());
      // Pulsar en cualquier otro sitio de la barra termina la edición del título
      // (el navegador, si no, mete el cursor en el texto más cercano).
      root.addEventListener('mousedown', e => {
        if (e.target === titleText || titleText.contains(e.target) || e.target.closest('.pb-num, .pb-emoji, .pb-add-icon')) return;
        e.preventDefault();
        if (document.activeElement === titleText) titleText.blur();
      });
      for (const b of [emoji, addIcon]) {
        b.addEventListener('click', () => pickIcon(b));
        b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickIcon(b); } });
      }
    }

    applyStyle();

    return {
      el: root,
      setStyle(s) { style = normalizeStyle(s); applyStyle(); },
      setTitle(t) { title = t || ''; applyStyle(); },
      setValues(a, b, silent = true) {
        current.value = fmtInput(num(a)); goal.value = fmtInput(num(b));
        redraw(silent);
      },
      setStatus(text) { status.textContent = text || ''; },
      get values() { return { current: num(current.value), goal: num(goal.value) }; },
      celebrate() { confetti(track); }
    };
  }

  window.ProgressBar = { create, normalizeStyle, DEFAULTS, confetti };
})();
