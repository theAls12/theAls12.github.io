// Perfil del jugador: nombre, personaje y marcas. Vive en este aparato y, si hay cuenta, también en la nube.
const PERFIL = (() => {
  const L = {
    get(k, d) {
      try {
        return JSON.parse(localStorage.getItem('cp-' + k)) ?? d;
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        v === null ? localStorage.removeItem('cp-' + k) : localStorage.setItem('cp-' + k, JSON.stringify(v));
      } catch (e) {}
    }
  };
  let viejo = '';
  try {
    viejo = localStorage.getItem('cp-mono') || '';
  } catch (e) {}
  const S0 = { partidas: 0, ganadas: 0, puntos: 0 },
    limpia = x => ({
      nombre: String((x && x.nombre) || '')
        .trim()
        .slice(0, 14),
      mono: BICHO.ok(x && x.mono),
      stats: Object.fromEntries(Object.keys(S0).map(k => [k, Math.max(0, +(x && x.stats && x.stats[k]) || 0)]))
    });
  const nuevo = !L.get('perfil', null);
  let d = limpia(L.get('perfil', { mono: viejo || BICHO.azar() })),
    ses = L.get('ses', null),
    oyen = [],
    tm = 0;
  if (nuevo) L.set('perfil', d);
  const paquete = () => ({ v: 1, ...d, est: L.get('est', null), pintados: L.get('pintados', []), dia: L.get('dia', null) });
  const avisa = () => oyen.forEach(f => f());
  async function sube() {
    if (!ses) return true;
    const llave = ses.llave;
    try {
      const r = await NOTAS.llama('cp_perfil_guarda', { p_llave: llave, p_datos: paquete() });
      if (!ses || ses.llave !== llave) return true;
      if (r && r.error === 'sesion') {
        ses = null;
        L.set('ses', null);
        avisa();
        return false;
      }
      if (r && r.ok) {
        L.set('sucio', null);
        return true;
      }
    } catch (e) {}
    return false;
  }
  // cualquier cambio: se guarda aquí al momento y en la nube un poco después
  function toca() {
    L.set('perfil', d);
    if (ses) {
      L.set('sucio', 1);
      clearTimeout(tm);
      tm = setTimeout(sube, 1200);
    }
  }
  const pon = x => {
    d = limpia({ ...d, ...x });
    toca();
    avisa();
  };
  // junta lo de la nube con lo de este aparato sin perder nada: países sumados y la marca más avanzada
  function junta(r, mio) {
    r = r && typeof r === 'object' ? r : {};
    const n = limpia(r);
    d = {
      nombre: (mio && d.nombre) || n.nombre || d.nombre,
      mono: mio || !r.mono ? d.mono : n.mono,
      stats: Object.fromEntries(Object.keys(S0).map(k => [k, Math.max(d.stats[k], n.stats[k])]))
    };
    const a = L.get('est', null),
      b = r.est;
    if (b && typeof b === 'object' && (!a || b.ult > a.ult || (b.ult === a.ult && b.puntos > a.puntos))) L.set('est', b);
    if (Array.isArray(r.pintados)) L.set('pintados', [...new Set([...L.get('pintados', []), ...r.pintados.filter(i => /^[A-Z]{2}$/.test(i))])]);
    const h = L.get('dia', null),
      k = r.dia,
      av = g => g.dia * 100 + (g.fin ? 50 : 0) + (g.cap !== null ? 20 : 0) + g.n;
    if (k && k.id && k.dia && (!h || av(k) > av(h))) L.set('dia', k);
    L.set('perfil', d);
    avisa();
  }
  async function trae() {
    if (!ses) return;
    try {
      const r = await NOTAS.llama('cp_perfil_lee', { p_llave: ses.llave });
      if (r.error) {
        ses = null;
        L.set('ses', null);
        return avisa();
      }
      junta(r.datos, !!L.get('sucio', null));
      toca();
    } catch (e) {}
  }
  const ERR = {
    usuario: 'El usuario debe tener de 3 a 20 letras o números, sin espacios.',
    corta: 'La contraseña debe tener al menos 6 caracteres.',
    existe: 'Ese usuario ya está cogido. Prueba con otro.',
    clave: 'El usuario o la contraseña no son correctos.',
    espera: 'Demasiados intentos. Espera unos minutos y prueba otra vez.',
    datos: 'No se ha podido guardar el perfil.'
  };
  async function cuenta(f, u, c) {
    let r;
    try {
      r = await NOTAS.llama(f, f === 'cp_perfil_crea' ? { p_usuario: u, p_clave: c, p_datos: paquete() } : { p_usuario: u, p_clave: c });
    } catch (e) {
      return 'No hay conexión. Prueba otra vez.';
    }
    if (r.error) return ERR[r.error] || 'No se ha podido. Prueba otra vez.';
    ses = { llave: r.llave, usuario: r.usuario };
    L.set('ses', ses);
    junta(r.datos, false);
    toca();
    return '';
  }
  function vacia() {
    ses = null;
    clearTimeout(tm);
    for (const k of ['ses', 'sucio', 'perfil', 'est', 'pintados', 'dia', 'rec']) L.set(k, null);
    d = limpia({ mono: BICHO.azar() });
    L.set('perfil', d);
    avisa();
  }
  async function sal() {
    clearTimeout(tm);
    if (!(await sube())) return ses ? 'No hay conexión. Espera un momento para no perder nada.' : '';
    try {
      await NOTAS.llama('cp_perfil_sal', { p_llave: ses.llave });
    } catch (e) {}
    vacia();
    return '';
  }
  async function borra() {
    try {
      await NOTAS.llama('cp_perfil_borra', { p_llave: ses.llave });
    } catch (e) {
      return 'No hay conexión. Prueba otra vez.';
    }
    vacia();
    return '';
  }
  addEventListener('online', () => L.get('sucio', null) && sube());
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && L.get('sucio', null)) {
      clearTimeout(tm);
      sube();
    }
  });
  setTimeout(trae, 0);
  return {
    get nombre() {
      return d.nombre;
    },
    get mono() {
      return d.mono;
    },
    get stats() {
      return d.stats;
    },
    get usuario() {
      return ses && ses.usuario;
    },
    pon,
    toca,
    crea: (u, c) => cuenta('cp_perfil_crea', u, c),
    entra: (u, c) => cuenta('cp_perfil_entra', u, c),
    sal,
    borra,
    partida(p, g) {
      d.stats = { partidas: d.stats.partidas + 1, ganadas: d.stats.ganadas + (g ? 1 : 0), puntos: d.stats.puntos + p };
      toca();
    },
    cambia: f => oyen.push(f),
    paises: () => L.get('pintados', []).length
  };
})();
