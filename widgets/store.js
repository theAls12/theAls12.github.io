// Conexión pública a Supabase. La clave "publishable" está pensada para ir en la web:
// la tabla no se puede tocar directamente, solo con las funciones bar_* (ver supabase/barras-v2.sql).
(() => {
  'use strict';
  const projectUrl = 'https://qnweklysviulfpptcotu.supabase.co';
  const publishableKey = 'sb_publishable_FWykiwHvPUu9qpd2LabmIA_qSo9a9A9';

  async function rpc(name, payload) {
    const response = await fetch(`${projectUrl}/rest/v1/rpc/${name}`, {
      method: 'POST',
      headers: { apikey: publishableKey, 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) {
      let message = 'No se pudo conectar con el guardado en línea.';
      try { message = (await response.json()).message || message; } catch {}
      throw new Error(message);
    }
    return response.json();
  }

  window.WidgetStore = {
    async get(id) {
      const rows = await rpc('bar_get', { p_id: id });
      return rows[0] || null;
    },
    create: ({ title, current, goal, style }) =>
      rpc('bar_create', { p_title: title, p_current: current, p_goal: goal, p_style: style }),
    save: (id, current, goal) =>
      rpc('bar_save', { p_id: id, p_current: current, p_goal: goal }),
    rename: (id, title, emoji) =>
      rpc('bar_rename', { p_id: id, p_title: title, p_emoji: emoji })
  };
})();
