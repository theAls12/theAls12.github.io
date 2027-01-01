// Pantalla única para crear o cambiar el personaje. Se abre igual desde el menú, al entrar en una sala y dentro de ella.
// CREADOR.abre({ titulo, boton, saltar: 'texto', enlace: ['texto', fn], listo: fn, cancela: fn })   (todo opcional)
const CREADOR = (() => {
  // casilla: posición en el texto del personaje · recorte: qué parte se enseña en la ficha
  // limpia: casillas que se vacían en la miniatura para que solo se vea lo que eliges
  const PESTANAS = [
    { nombre: 'Animal', icono: 'animal', casilla: 0, opciones: BICHO.AN, recorte: 'cabeza', limpia: [2, 3, 5] },
    { nombre: 'Color', icono: 'color', casilla: 1, clase: 'color' },
    { nombre: 'Sombrero', icono: 'sombrero', casilla: 2, opciones: BICHO.CA, recorte: 'cabeza', limpia: [3, 5] },
    { nombre: 'Cara', icono: 'cara', casilla: 3, opciones: BICHO.CR, recorte: 'cara', limpia: [2, 5] },
    { nombre: 'Cuerpo', icono: 'cuerpo', casilla: 5, opciones: BICHO.CO, recorte: 'cuello', limpia: [2, 3] },
    { nombre: 'Baile', icono: 'baile', casilla: 4, opciones: BICHO.BA, recorte: 'todo', limpia: [] }
  ];
  const COLORES = ['Rosa fuerte', 'Amarillo', 'Naranja', 'Verde', 'Azul', 'Morado', 'Blanco', 'Rojo', 'Marrón', 'Gris', 'Turquesa', '', 'Lima'];
  const BAILE = 4, MAX_PASOS = 40, SIN_NOMBRE = 'Falta tu nombre: es el que verán los demás.';
  const ICONO = {
    animal: '<path d="M4 11V4l5 3.500h6L20 4v7c0 5-3.500 8-8 8s-8-3-8-8Z"/><path d="M9 12h.01M15 12h.01" stroke-width="3"/>',
    color: '<path d="M12 3c4 5 6.500 7.500 6.500 11a6.500 6.500 0 0 1-13 0C5.500 10.500 8 8 12 3Z"/>',
    sombrero: '<path d="M7 16V6h10v10M3 17c5 2 13 2 18 0M7 12h10"/>',
    cara: '<path d="M2 9h20M4 9c0 8 7 8 7 1M13 10c0 7 7 7 7-1"/>',
    cuerpo: '<path d="M5 6c4 3 10 3 14 0v4c-4 3-10 3-14 0ZM13 12.500l1 8 4-.8-1-8"/>',
    baile: '<path d="M9 18V5l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="15" r="2.500"/>',
    deshacer: '<path d="M9 7 4 12l5 5M4 12h10a6 6 0 0 1 0 12" transform="translate(0 -4)"/>',
    azar: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01" stroke-width="3.4"/>'
  };

  let d, pasos = [], opciones = {}, actual = PESTANAS[0], finBaile = 0;
  const $ = s => d.querySelector(s);
  const partes = () => BICHO.lee(PERFIL.mono);

  const HTML = `
    <header class="cr-h"><h2 id="cr-t" tabindex="-1"></h2><button type="button" data-x></button></header>
    <div class="cr-es">
      <div class="cr-ac">
        <button type="button" data-v="des" aria-label="Deshacer" title="Deshacer"><svg viewBox="0 0 24 24">${ICONO.deshacer}</svg></button>
        <button type="button" data-v="azar" aria-label="Al azar" title="Al azar"><svg viewBox="0 0 24 24">${ICONO.azar}</svg></button>
      </div>
      <button type="button" class="cr-pj" aria-label="Tu personaje: tócalo y baila"></button>
      <label class="cr-n"><span role="alert"></span>
        <input aria-label="Tu nombre" maxlength="14" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" placeholder="Escribe tu nombre">
      </label>
    </div>
    <div class="cr-ta" role="tablist" aria-label="Armario">${PESTANAS.map((p, i) => `<button type="button" role="tab" data-t="${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONO[p.icono]}</svg>${p.nombre}</button>`).join('')}</div>
    <div class="cr-re" role="tabpanel"></div>
    <footer class="cr-pie"><button type="button" class="b"></button><button type="button" class="cr-e"></button></footer>`;

  // ---- pintar
  function pintaFigura(salta) {
    const pj = $('.cr-pj');
    clearTimeout(finBaile);
    pj.innerHTML = BICHO.pinta(PERFIL.mono);
    pj.classList.remove('pop');
    if (salta) {
      void pj.offsetWidth; // reinicia la animación
      pj.classList.add('pop');
      setTimeout(() => pj.classList.remove('pop'), 450);
    }
    $('[data-v=des]').disabled = !pasos.length;
  }

  function miniatura(clave) {
    const m = partes();
    m[actual.casilla] = clave;
    actual.limpia.forEach(i => (m[i] = 'nada'));
    return BICHO.pinta(m.join('.'), actual.casilla === BAILE ? 'ba-' + clave : '', actual.recorte);
  }

  function pintaArmario() {
    const puesto = String(partes()[actual.casilla]), caja = $('.cr-re');
    const boton = (clave, attr, dentro) => `<button type="button" data-k="${clave}" aria-pressed="${String(clave) === puesto}" ${attr}>${dentro}</button>`;
    d.querySelectorAll('[data-t]').forEach((b, i) => b.setAttribute('aria-selected', PESTANAS[i] === actual));
    caja.className = 'cr-re ' + (actual.clase || '');
    caja.innerHTML = actual.opciones
      ? Object.entries(actual.opciones).map(([k, v]) => boton(k, '', miniatura(k) + `<span>${v.n}</span>`)).join('')
      : BICHO.COL.map((f, i) => f && boton(i, `aria-label="${COLORES[i]}" title="${COLORES[i]}" style="--f:${f}"`, '')).filter(Boolean).join('');
  }

  // deja a la vista lo que llevas puesto
  function aLaVista() {
    const caja = $('.cr-re'), b = caja.querySelector('[aria-pressed=true]');
    caja.scrollTop = b ? b.offsetTop - caja.offsetTop - (caja.clientHeight - b.offsetHeight) / 2 : 0;
  }

  // ---- acciones
  function baila() {
    const b = $('.cr-pj .bi'), clase = 'ba-' + partes()[BAILE];
    b.classList.remove(clase);
    void b.offsetWidth;
    b.classList.add(clase);
    clearTimeout(finBaile);
    finBaile = setTimeout(() => b.classList.remove(clase), 2600);
  }

  function viste(mono, { recuerda = true } = {}) {
    if (recuerda) pasos = [...pasos, PERFIL.mono].slice(-MAX_PASOS);
    PERFIL.pon({ mono });
    pintaFigura(true);
  }

  function elige(clave) {
    const m = partes(), i = actual.casilla;
    if (String(m[i]) !== clave) {
      m[i] = clave;
      viste(m.join('.'));
      FIESTA.son('responde');
      d.querySelectorAll('.cr-re button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === clave));
    }
    if (i === BAILE) baila();
  }

  function cambiaPestana(i) {
    actual = PESTANAS[i];
    FIESTA.son('toca');
    pintaArmario();
    aLaVista();
  }

  function azar() {
    viste(BICHO.azar());
    FIESTA.son('azar');
    pintaArmario();
  }

  function deshace() {
    if (!pasos.length) return;
    viste(pasos.pop(), { recuerda: false });
    FIESTA.son('nolisto');
    pintaArmario();
  }

  function avisaNombre(texto) {
    $('.cr-n span').textContent = texto;
    $('.cr-n').classList.toggle('falta', !!texto);
  }

  function acaba() {
    const nombre = $('input').value.trim();
    if (!nombre) {
      avisaNombre(SIN_NOMBRE);
      FIESTA.son('fallo');
      return $('input').focus();
    }
    PERFIL.pon({ nombre });
    FIESTA.son('listo');
    cierraCon('listo');
  }

  function cierraCon(salida) {
    d.close();
    opciones[salida]?.();
  }

  // ---- montar una sola vez
  function monta() {
    d = document.createElement('dialog');
    d.className = 'cr';
    d.setAttribute('aria-labelledby', 'cr-t');
    d.innerHTML = HTML;
    document.body.append(d);

    d.addEventListener('click', e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.t) cambiaPestana(+b.dataset.t);
      else if (b.dataset.k !== undefined) elige(b.dataset.k);
      else if (b.dataset.v === 'azar') azar();
      else if (b.dataset.v === 'des') deshace();
      else if (b.matches('.cr-pj')) { FIESTA.son('hey'); baila(); }
      else if (b.matches('.b')) acaba();
      else if (b.matches('[data-x]')) cierraCon('cancela');
      else if (b.matches('.cr-e')) { d.close(); opciones.enlace[1](); }
    });
    $('input').addEventListener('input', e => {
      avisaNombre('');
      if (e.target.value.trim()) PERFIL.pon({ nombre: e.target.value });
    });
    $('input').addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); }
    });
    // flechas entre pestañas, como en cualquier lista de pestañas
    $('.cr-ta').addEventListener('keydown', e => {
      const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!paso) return;
      const i = (PESTANAS.indexOf(actual) + paso + PESTANAS.length) % PESTANAS.length;
      cambiaPestana(i);
      $(`[data-t="${i}"]`).focus();
    });
    d.addEventListener('cancel', e => {
      e.preventDefault();
      cierraCon(opciones.saltar || !PERFIL.nombre ? 'cancela' : 'listo');
    });
  }

  function texto(el, valor) {
    el.hidden = !valor;
    el.textContent = valor || '';
  }

  return {
    abre(o = {}) {
      if (!d) monta();
      opciones = o;
      pasos = [];
      actual = PESTANAS[0];
      texto($('h2'), o.titulo || 'Tu personaje');
      texto($('.b'), o.boton || 'Listo');
      texto($('[data-x]'), o.saltar);
      texto($('.cr-e'), o.enlace?.[0]);
      $('input').value = PERFIL.nombre;
      avisaNombre('');
      pintaFigura();
      pintaArmario();
      if (!d.open) d.showModal();
      $('h2').focus({ preventScroll: true });
      aLaVista();
    },
    cierra() { if (d?.open) d.close(); },
    get abierto() { return !!d?.open; }
  };
})();
