// Perfil del jugador: nombre, personaje y marcas. Vive en este aparato y, si hay cuenta (../cuenta.js), también en la nube.
const PERFIL = (() => {
  const JUEGO = 'cinco-pistas';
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
        .replace(/#/g, '')
        .trim()
        .slice(0, 14),
      mono: BICHO.ok(x && x.mono),
      stats: Object.fromEntries(Object.keys(S0).map(k => [k, Math.max(0, +(x && x.stats && x.stats[k]) || 0)]))
    });
  const nuevo = !L.get('perfil', null);
  let d = limpia(L.get('perfil', { mono: viejo || BICHO.azar() })),
    num = CUENTA.hay ? L.get('num', '') : '', // el número que distingue a dos jugadores con el mismo nombre
    oyen = [],
    tm = 0;
  if (nuevo) L.set('perfil', d);
  const paquete = () => ({ v: 2, stats: d.stats, est: L.get('est', null), pintados: L.get('pintados', []), dia: L.get('dia', null) });
  const avisa = () => oyen.forEach(f => f());
  const ponNum = n => {
    if (n === num) return;
    num = n;
    L.set('num', n || null);
    avisa();
  };
  async function sube() {
    if (!CUENTA.hay || !d.nombre) return true;
    const enviado = JSON.stringify([d, paquete()]);
    try {
      const r = await CUENTA.llama('jugador_guarda', { p_juego: JUEGO, p_nombre: d.nombre, p_mono: d.mono, p_datos: paquete() });
      if (r.error === 'sesion') {
        ponNum('');
        avisa();
        return false;
      }
      if (r.num) {
        if (JSON.stringify([d, paquete()]) === enviado) L.set('sucio', null);
        ponNum(r.num);
        return true;
      }
    } catch (e) {}
    return false;
  }
  // cualquier cambio: se guarda aquí al momento y en la nube un poco después
  function toca() {
    L.set('perfil', d);
    if (CUENTA.hay) {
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
  // trae lo guardado en la cuenta. Devuelve false si no se ha podido
  async function trae() {
    if (!CUENTA.hay) return true;
    try {
      const r = await CUENTA.llama('jugador_lee', { p_juego: JUEGO });
      if (r.error) {
        ponNum('');
        avisa();
        return false;
      }
      if (r.num) {
        num = r.num;
        L.set('num', num);
        junta({ ...r.datos, nombre: r.nombre, mono: r.mono }, !!L.get('sucio', null));
      }
      toca();
      return true;
    } catch (e) {
      return false;
    }
  }
  const SIN_RED = 'No hay conexión. Prueba otra vez.';
  // al entrar manda lo de la cuenta; al crearla se sube lo que hay en este aparato
  async function abre(como, correo, clave) {
    const error = await CUENTA[como](correo, clave);
    if (error) return error;
    L.set('sucio', null);
    if (!(await trae())) return SIN_RED;
    clearTimeout(tm);
    await sube();
    avisa();
    return '';
  }
  function vacia() {
    clearTimeout(tm);
    for (const k of ['num', 'sucio', 'perfil', 'est', 'pintados', 'dia', 'rec']) L.set(k, null);
    num = '';
    d = limpia({ mono: BICHO.azar() });
    L.set('perfil', d);
    avisa();
  }
  async function sal() {
    clearTimeout(tm);
    if (!(await sube()) && CUENTA.hay) return 'No hay conexión. Espera un momento para no perder nada.';
    await CUENTA.sal();
    vacia();
    return '';
  }
  async function borra() {
    try {
      const r = await CUENTA.llama('jugador_borra');
      if (r && r.error) return 'Vuelve a entrar en tu cuenta para borrarla.';
    } catch (e) {
      return SIN_RED;
    }
    CUENTA.olvida();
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
    get num() {
      return num;
    },
    get cuenta() {
      return CUENTA.hay;
    },
    pon,
    toca,
    crea: (correo, clave) => abre('crea', correo, clave),
    entra: (correo, clave) => abre('entra', correo, clave),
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
