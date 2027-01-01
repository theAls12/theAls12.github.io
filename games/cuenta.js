// Cuenta común de todos los juegos: correo y contraseña (Supabase Auth). Jugar nunca la pide.
// La sesión se guarda en 'als-cuenta' y vale para cualquier juego de la web.
//   CUENTA.crea(correo, clave) · CUENTA.entra(correo, clave)   → '' si va bien, o el texto del error
//   CUENTA.llama(funcion, datos)   → llama a una función de la base de datos como el jugador
//   CUENTA.sal() · CUENTA.hay · CUENTA.correo
const CUENTA = (() => {
  const URL_BASE = 'https://gmxmfazeylbvoxnwgsta.supabase.co', CLAVE_PUBLICA = 'sb_publishable_QCNmEGjhSPhTRmqY_Bh7oA_lO8zHUv4';
  const DONDE = 'als-cuenta', MARGEN = 60; // segundos antes de caducar en los que ya se renueva
  const ERRORES = {
    user_already_exists: 'Ese correo ya tiene cuenta. Toca «Ya tengo cuenta» para entrar.',
    email_exists: 'Ese correo ya tiene cuenta. Toca «Ya tengo cuenta» para entrar.',
    invalid_credentials: 'El correo o la contraseña no son correctos.',
    weak_password: 'La contraseña es demasiado fácil. Usa al menos 6 caracteres.',
    email_address_invalid: 'Ese correo no parece válido. Revísalo.',
    validation_failed: 'Revisa el correo: no parece válido.',
    signup_disabled: 'Ahora mismo no se pueden crear cuentas.',
    over_request_rate_limit: 'Demasiados intentos. Espera unos minutos y prueba otra vez.'
  };
  const SIN_RED = 'No hay conexión. Prueba otra vez.', FALLO = 'No se ha podido. Prueba otra vez.';

  const lee = () => { try { return JSON.parse(localStorage.getItem(DONDE)); } catch (e) { return null; } };
  const guarda = s => { try { s ? localStorage.setItem(DONDE, JSON.stringify(s)) : localStorage.removeItem(DONDE); } catch (e) {} };

  async function pide(ruta, cuerpo, llave) {
    const r = await fetch(URL_BASE + ruta, {
      method: 'POST',
      headers: { apikey: CLAVE_PUBLICA, 'Content-Type': 'application/json', ...(llave && { Authorization: 'Bearer ' + llave }) },
      body: JSON.stringify(cuerpo || {})
    });
    const texto = await r.text();
    let j = null;
    try { j = texto ? JSON.parse(texto) : null; } catch (e) {}
    if (!r.ok) throw Object.assign(Error('servidor'), { estado: r.status, codigo: (j && (j.error_code || j.code)) || '' });
    return j;
  }

  const sesion = r => ({ llave: r.access_token, otra: r.refresh_token, hasta: Math.floor(Date.now() / 1000) + (r.expires_in || 3600), correo: r.user?.email || '' });

  async function acceso(ruta, correo, clave) {
    try {
      const r = await pide('/auth/v1/' + ruta, { email: correo.trim(), password: clave });
      if (!r || !r.access_token) return 'Te hemos mandado un correo. Ábrelo para confirmar la cuenta y luego entra.';
      guarda(sesion(r));
      return '';
    } catch (e) {
      return e.estado ? ERRORES[e.codigo] || (e.estado === 429 ? ERRORES.over_request_rate_limit : FALLO) : SIN_RED;
    }
  }

  // llave válida, renovándola si está a punto de caducar. null: ya no hay sesión
  let renovando = null;
  function llave() {
    const s = lee();
    if (!s) return Promise.resolve(null);
    if (s.hasta - MARGEN > Date.now() / 1000) return Promise.resolve(s.llave);
    return (renovando ||= renueva(s).finally(() => (renovando = null)));
  }
  async function renueva(s) {
    try {
      const n = sesion(await pide('/auth/v1/token?grant_type=refresh_token', { refresh_token: s.otra }));
      if (!lee()) return null; // ha salido mientras tanto
      guarda(n);
      return n.llave;
    } catch (e) {
      const ahora = lee();
      if (ahora && ahora.llave !== s.llave) return ahora.llave; // la ha renovado otra pestaña
      if (e.estado >= 400 && e.estado < 500 && e.estado !== 429) { guarda(null); return null; }
      throw e;
    }
  }

  return {
    get hay() { return !!lee(); },
    get correo() { return lee()?.correo || ''; },
    crea: (correo, clave) => acceso('signup', correo, clave),
    entra: (correo, clave) => acceso('token?grant_type=password', correo, clave),
    async llama(funcion, datos) {
      const k = await llave();
      return k ? pide('/rest/v1/rpc/' + funcion, datos, k) : { error: 'sesion' };
    },
    async sal() {
      const s = lee();
      guarda(null);
      if (s) try { await pide('/auth/v1/logout?scope=local', {}, s.llave); } catch (e) {}
    },
    olvida: () => guarda(null)
  };
})();
