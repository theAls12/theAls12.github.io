// Public Supabase connection settings will be inserted after the project exists.
// The activation password is checked only in Supabase and must never be added here.
(() => {
  'use strict';
  const projectUrl = 'https://qnweklysviulfpptcotu.supabase.co';
  const publishableKey = 'sb_publishable_FWykiwHvPUu9qpd2LabmIA_qSo9a9A9';
  const tokenKey = 'progress-widgets:v2:device-token';
  let memoryToken = null;

  function token() {
    if (memoryToken) return memoryToken;
    try { return localStorage.getItem(tokenKey); } catch { return null; }
  }
  function remember(value) {
    memoryToken = value;
    try { localStorage.setItem(tokenKey, value); return true; } catch { return false; }
  }
  function forget() {
    memoryToken = null;
    try { localStorage.removeItem(tokenKey); } catch {}
  }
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
    token,
    forget,
    async activate(code) {
      const value = await rpc('progress_activate_device', { p_code: code });
      if (!value) throw new Error('Código incorrecto o acceso temporalmente bloqueado.');
      return { remembered: remember(value) };
    },
    async authorized() {
      const value = token();
      if (!value) return false;
      try {
        if (await rpc('progress_device_is_valid', { p_token: value })) return true;
      } catch { return false; }
      forget();
      return false;
    },
    async get(id) {
      const rows = await rpc('progress_get', { p_id: id, p_token: token() });
      return rows[0] || null;
    },
    list: () => rpc('progress_list', { p_token: token() }),
    create: (title = 'Nueva barra', current = 0, goal = 100, legacyId = null) =>
      rpc('progress_create', { p_token: token(), p_title: title, p_current: current, p_goal: goal, p_legacy_id: legacyId }),
    save: (id, title, current, goal, revision) =>
      rpc('progress_save', { p_token: token(), p_id: id, p_title: title, p_current: current, p_goal: goal, p_expected_revision: revision }),
    remove: id => rpc('progress_delete', { p_token: token(), p_id: id })
  };
})();

