(() => {
  'use strict';
  const app = document.getElementById('app');
  const store = window.WidgetStore;
  const params = new URLSearchParams(location.search);
  const selectedId = params.get('id');
  const $ = (tag, className = '', value) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (value !== undefined) el.textContent = value;
    return el;
  };
  const number = value => {
    const n = Number(value);
    return Number.isFinite(n) ? Math.max(0, n) : 0;
  };
  const fmt = value => value.toLocaleString('es-ES', { maximumFractionDigits: 1 });
  function notice(message) {
    app.replaceChildren($('p', 'notice', message));
  }
  function backLink() {
    const link = $('a', 'back', '← Widgets');
    link.href = '../';
    link.setAttribute('aria-label', 'Volver al menú de Widgets');
    return link;
  }
  function bar(row, editable) {
    let revision = row.revision;
    let stale = false;
    let queue = Promise.resolve();
    let timer;
    const card = $('div', 'card');
    const top = $('div', 'row');
    const title = $('strong', '', row.title);
    title.contentEditable = String(editable);
    title.setAttribute('role', 'textbox');
    title.setAttribute('aria-label', 'Título de la barra');
    const percent = $('span', 'muted');
    top.append(title, percent);
    const track = $('div', 'track');
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-label', 'Progreso');
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    const fill = $('div', 'fill');
    track.append(fill);
    const bottom = $('div', 'row muted');
    const values = $('div', 'values');
    const current = $('input');
    const goal = $('input');
    for (const [field, label, value] of [[current, 'Valor actual', row.current_value], [goal, 'Objetivo', row.goal_value]]) {
      field.type = 'number'; field.min = '0'; field.max = '1000000000'; field.step = 'any';
      field.value = String(value); field.readOnly = !editable;
      field.setAttribute('aria-label', label);
    }
    const remaining = $('span');
    values.append(current, $('span', '', '/'), goal);
    bottom.append(values, remaining);
    const status = $('p', 'save-status');
    status.setAttribute('aria-live', 'polite');
    card.append(top, track, bottom, status);

    function state() {
      return { title: title.textContent.trim() || 'Nueva barra', current: number(current.value), goal: number(goal.value) };
    }
    function redraw() {
      const { current: a, goal: b } = state();
      const p = b ? a / b * 100 : 0;
      const bounded = Math.min(100, p);
      percent.textContent = fmt(p) + ' %';
      fill.style.width = bounded + '%';
      track.setAttribute('aria-valuenow', String(bounded));
      remaining.textContent = 'Faltan ' + fmt(Math.max(0, b - a));
      for (const field of [current, goal]) field.style.width = Math.max(2, field.value.length + 1) + 'ch';
    }
    function scheduleSave() {
      redraw();
      if (!editable || stale) return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const snapshot = state();
        queue = queue.then(async () => {
          if (stale) return;
          try {
            revision = await store.save(row.id, snapshot.title, snapshot.current, snapshot.goal, revision);
          } catch (error) {
            stale = true;
            status.textContent = error.message + ' Recarga la página para ver el último valor.';
          }
        });
      }, 500);
    }
    if (editable) {
      for (const field of [title, current, goal]) field.addEventListener('input', scheduleSave);
      title.addEventListener('keydown', event => { if (event.key === 'Enter') { event.preventDefault(); title.blur(); } });
    }
    redraw();
    return { card, state };
  }

  async function single() {
    document.body.classList.add('single');
    app.replaceChildren($('p', 'muted', 'Cargando barra…'));
    if (!selectedId || selectedId.length > 100) return notice('Enlace de barra no válido.');
    try {
      const row = await store.get(selectedId);
      if (!row) return notice('Esta barra no está disponible.');
      const widget = bar(row, true);
      document.title = row.title + ' · Progreso';
      app.replaceChildren(widget.card);
    } catch (error) { notice(error.message); }
  }

  async function manager() {
    document.title = 'Mis barras de progreso';
    document.body.classList.add('manager-page');
    app.replaceChildren($('p', 'muted', 'Cargando barras…'));
    try {
      const rows = await store.list();
      const main = $('div', 'manager shell');
      main.append(backLink(), $('h1', '', 'Mis barras de progreso'), $('p', 'intro', 'Los cambios se comparten entre la web y Notion.'));
      const toolbar = $('div', 'toolbar section');
      toolbar.append($('h2', '', 'Barras'));
      const add = $('button', '', '+ Nueva barra');
      add.type = 'button';
      toolbar.append(add);
      main.append(toolbar);
      const list = $('div');
      main.append(list);
      const status = $('p', 'notice');
      main.append(status);
      app.replaceChildren(main);
      if (!rows.length) list.append($('p', 'empty', 'Aún no tienes barras.'));
      for (const row of rows) {
        const item = $('section', 'item');
        const widget = bar(row, true);
        const actions = $('div', 'actions');
        const open = $('a', '', 'Abrir barra');
        open.href = new URL('?id=' + encodeURIComponent(row.id), location.href).href;
        open.target = '_blank'; open.rel = 'noopener noreferrer';
        const copy = $('button', '', 'Copiar enlace');
        copy.type = 'button';
        copy.addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(open.href); copy.textContent = '¡Copiado!'; }
          catch { status.textContent = 'Abre la barra y copia la dirección del navegador.'; }
        });
        const del = $('button', 'delete', 'Eliminar');
        del.type = 'button';
        del.setAttribute('aria-label', 'Eliminar barra ' + row.title);
        del.addEventListener('click', async () => {
          if (!confirm('¿Eliminar esta barra para todos los dispositivos?')) return;
          try { await store.remove(row.id); await manager(); }
          catch (error) { status.textContent = error.message; }
        });
        actions.append(open, copy, del);
        item.append(widget.card, actions);
        list.append(item);
      }
      add.addEventListener('click', async () => {
        add.disabled = true;
        try { await store.create(); await manager(); }
        catch (error) { status.textContent = error.message; add.disabled = false; }
      });
    } catch (error) { notice(error.message); }
  }

  if (selectedId !== null) single(); else manager();
})();

