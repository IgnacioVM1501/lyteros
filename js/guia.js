// Recorrido guiado. Usa las pantallas reales con un personaje y un mapa de ejemplo que nunca se guardan.
// Para agregar un paso: en = pantalla, pes = pestaña, sel = qué se ilumina, haz = demostración antes de explicar.

const PASOS_GUIA = [
  { en: 'pj', pes: 'ficha', t: 'Así funciona Lyteros', d: 'Un recorrido corto con un personaje de ejemplo. Nada de lo que pase aquí se guarda, y puedes saltarlo cuando quieras.' },
  { en: 'pj', pes: 'ficha', sel: '.escenario', haz: h => { h.reaccion('feliz', 1000); return 700; }, t: 'Tu personaje', d: 'Reacciona a lo que le pasa. Con el pincel cambias su cuerpo, ropa, peinado y la ciudad de fondo, que también da los colores a la ficha.' },
  { en: 'pj', pes: 'ficha', sel: '.vida', haz: h => { h.cambiaPV(-3); return 800; }, t: 'La vida', d: 'Con − y + ajustas de a 1 PV. Si tocas la barra, puedes anotar un golpe y la app descuenta tu mitigación. A 0 PV, el personaje muere.' },
  { en: 'pj', pes: 'ficha', sel: '.meds', haz: h => { h.A.stat('P'); return 2300; }, t: 'Tirar dados', d: 'Toca una letra y se lanza un d20 con su bono. El número grande es el bono y el chico, el valor de la estadística.' },
  { en: 'pj', pes: 'ficha', sel: '#cont .seg', t: 'Ventaja y desventaja', d: 'Elígela antes de tirar. Vale para una sola tirada y después vuelve a Normal.' },
  { en: 'pj', pes: 'ficha', sel: '.arma-caja', haz: h => { h.A.atacar(); return 2300; }, t: 'Atacar', d: 'La app compara tu tirada con la dificultad. Si aciertas, te ofrece tirar el daño. A distancia, indica antes cuántas casillas hay.' },
  { en: 'pj', pes: 'ficha', sel: '.cuatro', t: 'Experiencia', d: 'Suma XP por combates, misiones e hitos. Cuando alcance, aparece el botón para subir de nivel y repartir puntos.' },
  { en: 'pj', pes: 'habilidades', sel: '.habf', t: 'Habilidades', d: 'Toca el nombre para tirar. La letra de la izquierda es la estadística que se suma; cámbiala si tu GM pide otra.' },
  { en: 'pj', pes: 'mochila', sel: ['.dinero', '.carga'], t: 'Dinero y espacios', d: 'Anota aquí tus monedas. Tu Fuerza dice cuántos espacios tienes: cada tipo de objeto ocupa uno, aunque lleves varios.' },
  { en: 'pj', pes: 'mochila', sel: '#cont .objeto', t: 'Tus objetos', d: 'Toca uno para empuñarlo, ponértelo, usarlo o botarlo. El arma en uso se ve en la mano de tu personaje.' },
  { en: 'pj', pes: 'mochila', sel: '.pegado', t: 'Comprar y crear', d: 'En la tienda está el catálogo completo. Con Crear inventas objetos con sus propios efectos: quedan solo para ti y sirven para todos tus personajes.' },
  { en: 'pj', pes: 'poderes', sel: '#cont h2', t: 'Poderes', d: 'Las habilidades de tu clase. Si eres Hechicero o Alquímico, aquí también lanzas hechizos y ves tus pociones.' },
  { en: 'pj', pes: 'historia', sel: '#cont textarea', t: 'Historia y notas', d: 'Guarda quién es tu personaje y las pistas de la campaña. Más abajo quedan tus últimas 20 tiradas.' },
  { en: 'pj', pes: 'historia', sel: '[data-a=menu]', t: 'Editar y respaldar', d: 'En estos tres puntos corriges raza, clases o estadísticas. También copias un código para respaldar al personaje o enviárselo a alguien.' },
  { en: 'mapa', sel: '.tok', todos: true, haz: h => { h.anima(); return 1300; }, t: 'Mapa de combate', d: 'Arrastra las fichas y verás cuántas casillas avanzan. Pellizca para acercar. Al tocar una, cambias su vida, atacas y ves a qué distancia están los demás.' },
  { en: 'mapa', sel: '#pie .bt', t: 'Llenar el mapa', d: 'Agrega a tus personajes, aliados, enemigos del bestiario o un área de efecto.' },
  { en: 'mapa', sel: '.fondo-bt', t: 'Cambiar el fondo', d: 'Hay 11 mapas, uno de solo casillas y la opción de usar una imagen tuya.' },
  { en: 'lista', sel: '.lista header .redondo', todos: true, t: 'Desde el inicio', d: 'El mapa, las reglas de tu mesa, traer un personaje con su código y el signo de pregunta, para repetir este recorrido.' },
];

const crearGuia = h => {
  const { $, esc, app } = h; let n = -1, demo = null, turno = 0, sitio = '';
  const caja = document.createElement('div'); caja.id = 'guia'; caja.hidden = true;
  caja.innerHTML = '<div class="foco todo"></div><section class="guia-carta" role="dialog" aria-modal="true" aria-labelledby="guia-t"></section>'; document.body.append(caja);
  const foco = $('.foco', caja), carta = $('.guia-carta', caja);
  const vista = () => { try { return localStorage.getItem('lyteros.guia'); } catch { return '1'; } }, marca = () => { try { localStorage.setItem('lyteros.guia', '1'); } catch { /* sin permiso */ } };

  function preparar(p) {
    const s = p.en + (p.pes || ''); if (s === sitio) return; const mismo = sitio.startsWith('pj') && p.en === 'pj'; sitio = s;
    if (p.en === 'pj') h.verPj(demo, p.pes, mismo);
    else if (p.en === 'mapa') h.verMapa({ fondo: 'bosque', giro: innerHeight > innerWidth, grilla: false, fichas: [
      { id: 'guia-aliado', t: 'aliado', n: demo.nombre.split(' ')[0], x: .42, y: .62, tam: 1, max: 13, pv: 9, cara: 'calavera', asp: demo.asp, at: 5, mit: 3, b: 0, dados: [[1, 10]] },
      ...[[.4, .34, 'Lobo', 'lobo', 9], [.62, .39, 'Lobo 2', 'lobo', 9], [.6, .2, 'Wendigo', 'wendigo', 70]].map(([x, y, nom, cara, pv], i) => ({ id: 'guia-e' + i, t: 'enemigo', n: nom, x, y, tam: cara === 'wendigo' ? 1.6 : 1, max: pv, pv, cara, at: 2, mit: 0, b: 0, dados: [[1, 6]] }))] });
    else h.verLista();
  }
  const zonas = p => { if (!p.sel) return []; const l = [p.sel].flat().flatMap(s => { const x = [...app.querySelectorAll(s)]; return p.todos ? x : x.slice(0, 1); }); return l.filter(e => e.getClientRects().length); };
  function ubicar() {
    const p = PASOS_GUIA[n]; if (!p) return; const r = zonas(p).map(e => e.getBoundingClientRect()), W = innerWidth, H = innerHeight, m = 8;
    const c = carta.getBoundingClientRect(), an = carta.offsetWidth, al = carta.offsetHeight; let x = (W - an) / 2, y = (H - al) / 2;
    if (r.length) {
      const a = { l: Math.max(4, Math.min(...r.map(q => q.left)) - m), t: Math.max(4, Math.min(...r.map(q => q.top)) - m), r: Math.min(W - 4, Math.max(...r.map(q => q.right)) + m), b: Math.min(H - 4, Math.max(...r.map(q => q.bottom)) + m) };
      // si no caben los dos, la carta va abajo y se ilumina la parte del objetivo que queda libre
      const justo = a.b + 14 + al > H - 10 && a.t - 14 - al < 10; if (justo) a.b = Math.max(a.t + 60, Math.min(a.b, H - al - 26));
      foco.className = 'foco'; Object.assign(foco.style, { left: a.l + 'px', top: a.t + 'px', width: a.r - a.l + 'px', height: a.b - a.t + 'px' });
      x = Math.min(W - an - 12, Math.max(12, (a.l + a.r) / 2 - an / 2)); y = a.b + 14 + al <= H - 10 ? a.b + 14 : a.t - 14 - al >= 10 ? a.t - 14 - al : H - al - 12;
    } else foco.className = 'foco todo';
    carta.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }
  async function paso(i) {
    const p = PASOS_GUIA[i], yo = ++turno, ida = i > n; if (!p) return fin(); n = i; h.quitarTirada(); caja.classList.add('espera');
    preparar(p); const z = zonas(p); app.inert = true;
    if (p.en === 'pj' && z.length && !p.sel.toString().includes('.escenario')) z[0].scrollIntoView({ block: 'center', behavior: 'instant' }); else scrollTo(0, 0);
    carta.innerHTML = `<div class="guia-avance" role="img" aria-label="Paso ${i + 1} de ${PASOS_GUIA.length}"><i style="width:${(i + 1) / PASOS_GUIA.length * 100}%"></i></div><h2 id="guia-t">${esc(p.t)}</h2><p>${esc(p.d)}</p><div class="fila"><button class="bt" data-g="salta">${i === PASOS_GUIA.length - 1 ? 'Cerrar' : 'Saltar'}</button>${i ? '<button class="paso" data-g="atras" aria-label="Paso anterior">' + h.ic('volver') + '</button>' : ''}<button class="bt fuerte" data-g="sigue">${i === PASOS_GUIA.length - 1 ? (h.hayPj() ? 'Terminar' : 'Crear personaje') : i ? 'Siguiente' : 'Empezar'}</button></div>`;
    const alto = z.length ? z[0].getBoundingClientRect() : null; if (alto && p.en !== 'mapa' && !p.sel.toString().includes('.escenario') && alto.height + carta.offsetHeight + 60 > innerHeight) scrollBy({ top: alto.top - 88, behavior: 'instant' });
    ubicar();
    if (p.haz && ida) { const ms = p.haz({ ...h, anima }); if (!matchMedia('(prefers-reduced-motion: reduce)').matches || ms > 2000) await new Promise(r => setTimeout(r, ms)); if (yo !== turno) return; h.quitarTirada(); }
    ubicar(); caja.classList.remove('espera'); $('[data-g=sigue]', carta).focus({ preventScroll: true });
  }
  // en el mapa, la ficha aliada camina sola
  function anima() { const t = $('[data-t=guia-aliado]'); if (t) { t.style.transition = 'left .9s cubic-bezier(.16,1,.3,1), top .9s cubic-bezier(.16,1,.3,1)'; requestAnimationFrame(() => { t.style.left = '50%'; t.style.top = '53%'; }); } }
  function empezar() { h.cerrar(); marca(); demo = ejemplo(); n = -1; sitio = ''; caja.hidden = false; document.documentElement.classList.add('con-guia'); paso(0); }
  function cerrar(vuelve = true) { if (caja.hidden) return; turno++; caja.hidden = true; app.inert = false; demo = null; n = -1; document.documentElement.classList.remove('con-guia'); h.quitarTirada(); h.verMapa(null); if (vuelve) h.volver(); }
  function fin() { const crear = !h.hayPj(); cerrar(!crear); if (crear) h.ir('nuevo'); }
  carta.addEventListener('click', e => { const g = e.target.closest('[data-g]')?.dataset.g; if (g) { e.stopPropagation(); g === 'salta' ? cerrar() : paso(n + (g === 'sigue' ? 1 : -1)); } });
  addEventListener('keydown', e => {
    if (caja.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); cerrar(); } else if (e.key === 'ArrowRight') paso(n + 1); else if (e.key === 'ArrowLeft' && n > 0) paso(n - 1);
    else if (e.key === 'Tab') { const l = [...carta.querySelectorAll('button')], i = l.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1); e.preventDefault(); l[(i + l.length) % l.length].focus(); }
  });
  addEventListener('resize', () => !caja.hidden && ubicar());
  return { empezar, cerrar, get activa() { return !caja.hidden; }, ofrecer() { if (vista()) return; if (h.hayPj()) { marca(); h.aviso('Hay un recorrido para conocer la app', 'Ver', empezar); } else empezar(); } };
};
