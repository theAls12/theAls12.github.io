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
  function legacy(id) {
    try {
      const saved = JSON.parse(localStorage.getItem('progress-widgets:v1:item:' + id));
      return saved && typeof saved === 'object' ? saved : null;
    } catch { return null; }
  }

  function notice(message) {
    app.replaceChildren($('p', 'notice', message));
  }
  function backLink() {
    const link = $('a', 'back', '← Widgets');
    link.href = '../';
    link.setAttribute('aria-label', 'Volver al menú de Widgets');
    return link;
  }
  function activation(onSuccess) {
    const form = $('form', 'activation');
    const label = $('label', '', 'Contraseña de Widgets');
    const input = $('input');
    input.type = 'password';
    input.required = true;
    input.autocomplete = 'current-password';
    label.append(input);
    const submit = $('button', '', 'Activar este dispositivo');
    submit.type = 'submit';
    const status = $('p', 'notice');
    form.append(label, submit, status);
    form.addEventListener('submit', async event => {
      event.preventDefault();
      submit.disabled = true;
      status.textContent = 'Comprobando…';
      try {
        const result = await store.activate(input.value);
        input.value = '';
        if (!result.remembered) status.textContent = 'Este navegador no conservará el acceso al cerrar la página.';
        await onSuccess();
      } catch (error) {
        status.textContent = error.message;
        submit.disabled = false;
      }
    });
    return form;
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
      status.textContent = 'Pendiente de guardar…';
      timer = setTimeout(() => {
        const snapshot = state();
        queue = queue.then(async () => {
          if (stale) return;
          status.textContent = 'Guardando…';
          try {
            revision = await store.save(row.id, snapshot.title, snapshot.current, snapshot.goal, revision);
            status.textContent = 'Guardado';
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
      const editable = await store.authorized();
      if (!editable) {
        const gate = $('div', 'embed-gate');
        gate.append($('p', 'muted', 'Activa este dispositivo para ver y editar la barra.'), activation(single));
        app.replaceChildren(gate);
        return;
      }
      const row = await store.get(selectedId);
      if (!row) return notice('Esta barra no está disponible.');
      const widget = bar(row, editable);
      document.title = row.title + ' · Progreso';
      app.replaceChildren(widget.card);
      if (editable) {
        const saved = legacy(selectedId);
        if (saved && (String(saved.title) !== row.title || number(saved.current) !== number(row.current_value) || number(saved.goal) !== number(row.goal_value))) {
          const importButton = $('button', 'activate-toggle', 'Importar valores guardados en este dispositivo');
          importButton.type = 'button';
          importButton.addEventListener('click', async () => {
            importButton.disabled = true;
            try {
              await store.save(selectedId, String(saved.title || row.title), number(saved.current), number(saved.goal), row.revision);
              await single();
            } catch (error) { importButton.textContent = error.message; }
          });
          app.append(importButton);
        }
      }
    } catch (error) { notice(error.message); }
  }

  async function manager() {
    document.title = 'Mis barras de progreso';
    if (!await store.authorized()) {
      const gate = $('div', 'manager');
      gate.append(backLink(), $('h1', '', 'Mis barras de progreso'), $('p', 'muted', 'Introduce la contraseña de Widgets para gestionar tus barras.'), activation(manager));
      app.replaceChildren(gate);
      return;
    }
    app.replaceChildren($('p', 'muted', 'Cargando barras…'));
    try {
      const rows = await store.list();
      const main = $('div', 'manager');
      main.append(backLink(), $('h1', '', 'Mis barras de progreso'), $('p', 'intro', 'Los cambios se comparten entre la web y Notion.'));
      const toolbar = $('div', 'toolbar');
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
      let legacyIds = [];
      try {
        const saved = JSON.parse(localStorage.getItem('progress-widgets:v1:index'));
        if (Array.isArray(saved)) legacyIds = saved.filter(id => typeof id === 'string' && !rows.some(row => row.id === id));
      } catch {}
      if (legacyIds.length) {
        const importButton = $('button', '', 'Importar barras guardadas en este navegador');
        importButton.type = 'button';
        importButton.addEventListener('click', async () => {
          importButton.disabled = true;
          try {
            for (const id of legacyIds) {
              const saved = legacy(id);
              await store.create(String(saved?.title || 'Nueva barra'), number(saved?.current), saved?.goal === undefined ? 100 : number(saved.goal), id);
            }
            await manager();
          } catch (error) { status.textContent = error.message; importButton.disabled = false; }
        });
        main.insertBefore(importButton, list);
      }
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

