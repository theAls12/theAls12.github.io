// Public Supabase connection. Database permissions are limited to progress widgets.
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
      const rows = await rpc('progress_get', { p_id: id, p_token: null });
      return rows[0] || null;
    },
    list: () => rpc('progress_list', { p_token: null }),
    create: (title = 'Nueva barra', current = 0, goal = 100, legacyId = null) =>
      rpc('progress_create', { p_token: null, p_title: title, p_current: current, p_goal: goal, p_legacy_id: legacyId }),
    save: (id, title, current, goal, revision) =>
      rpc('progress_save', { p_token: null, p_id: id, p_title: title, p_current: current, p_goal: goal, p_expected_revision: revision }),
    remove: id => rpc('progress_delete', { p_token: null, p_id: id })
  };
})();

