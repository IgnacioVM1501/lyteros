// Mapa de combate: un fondo, fichas que se arrastran y poco más. Los fondos salen de LyManager.

// cas: tamaño de una casilla como fracción del lado largo de la imagen
const MAPAS = {
  bosque: { n: 'Bosque', w: 1500, h: 818, cas: .0295 }, montana: { n: 'Montaña', w: 1500, h: 818, cas: .0292 }, cueva: { n: 'Cueva', w: 1500, h: 1498, cas: .054 }, callejon: { n: 'Callejón', w: 1500, h: 818, cas: .0305 },
  salon: { n: 'Salón', w: 1500, h: 818, cas: .0307 }, bodega: { n: 'Bodega', w: 1500, h: 1045, cas: .0445 }, barco: { n: 'Barco', w: 1500, h: 752, cas: .027 }, desierto: { n: 'Desierto', w: 1500, h: 818, cas: .0292 },
  nieve: { n: 'Nieve', w: 1500, h: 818, cas: .0292 }, pantano: { n: 'Pantano', w: 1500, h: 815, cas: .0292 }, barranco: { n: 'Barranco', w: 1500, h: 818, cas: .0292 },
  vacio: { n: 'Solo casillas', w: 1500, h: 818, cas: .036 },
};

const BICHOS = {
  calavera: c => P('M32 9 C17 9 10 19 10 31 C10 39 14 43 19 46 V54 H45 V46 C50 43 54 39 54 31 C54 19 47 9 32 9Z', c || '#f1ece6', 3) + E(23, 31, 6, 7, TINTA, 0) + E(41, 31, 6, 7, TINTA, 0) + F('M32 37 L28 43 H36Z', TINTA) + L('M27 48 V54 M32 48 V54 M37 48 V54', TINTA, 2.5),
  lobo: c => P('M10 8 L24 18 H40 L54 8 L55 33 L43 47 L32 57 L21 47 L9 33Z', c || '#8d8f9c', 3) + F('M32 26 L42 40 L32 54 L22 40Z', '#e9e6ea') + E(23, 31, 3.2, 3.6, '#f3c75a', 2) + E(41, 31, 3.2, 3.6, '#f3c75a', 2) + P('M27 43 H37 L32 49Z', TINTA, 2) + F('M14 14 L21 20 L15 25Z M50 14 L43 20 L49 25Z', '#5a4a4f'),
  gusano: c => P('M20 58 C10 42 12 16 32 9 C52 16 54 42 44 58Z', c || '#a8776a', 3) + E(32, 27, 13, 13, '#5b2230', 3) + F('M32 15 L35 22 L29 22Z M32 39 L35 32 H29Z M20 27 L27 24 V30Z M44 27 L37 24 V30Z', '#fff3df') + L('M17 46 Q32 53 47 46', TINTA, 2.5),
  dragon: c => P('M24 19 C15 17 9 10 10 2 C17 5 26 9 30 17Z M40 19 C49 17 55 10 54 2 C47 5 38 9 34 17Z', '#efe2c4', 3) + P('M19 18 Q32 10 45 18 L60 24 L51 31 L58 38 L47 40 L43 51 Q32 61 21 51 L17 40 L6 38 L13 31 L4 24Z', c || '#c4453a', 3) + F('M22 42 Q32 36 42 42 L40 50 Q32 57 24 50Z', '#f2b27a') + F('M16 25 L29 31 L20 34Z M48 25 L35 31 L44 34Z', '#ffe07a') + F('M24 28 l2 1 l-1 4 l-2 1Z M40 28 l-2 1 l1 4 l2 1Z', TINTA) + E(28, 43, 1.7, 2.2, TINTA, 0) + E(36, 43, 1.7, 2.2, TINTA, 0) + P('M25 49 L28 55 L31 50Z M39 49 L36 55 L33 50Z', '#fff', 2) + L('M32 15 V25 M27 18 V22 M37 18 V22', TINTA, 2.5),
  arana: c => L('M20 28 L7 16 M18 34 L4 32 M19 40 L7 52 M44 28 L57 16 M46 34 L60 32 M45 40 L57 52', TINTA, 5) + E(32, 37, 17, 18, c || '#4a3a58', 3) + E(32, 26, 11, 10, c || '#4a3a58', 3) + [[27, 23], [37, 23], [29, 29], [35, 29]].map(([x, y]) => E(x, y, 2.2, 2.2, '#ff6b57', 0)).join(''),
  kraken: c => P('M32 6 C47 6 51 20 48 33 C56 40 60 50 53 57 C47 58 46 48 41 46 C43 53 40 60 35 59 L32 48 L29 59 C24 60 21 53 23 46 C18 48 17 58 11 57 C4 50 8 40 16 33 C13 20 17 6 32 6Z', c || '#7a4fa0', 3) + E(25, 28, 5, 6, '#fff3a0', 2.5) + E(39, 28, 5, 6, '#fff3a0', 2.5) + F('M24 25 h2 v7 h-2Z M38 25 h2 v7 h-2Z', TINTA),
  grifo: c => P('M12 9 L25 15 C38 11 51 18 51 31 C51 41 45 46 40 48 L34 59 L25 49 C14 45 11 35 13 25Z', c || '#d8a24d', 3) + P('M26 34 L46 34 L33 54Z', '#f3c75a', 3) + E(24, 28, 3.6, 4, TINTA, 0) + E(42, 27, 3.6, 4, TINTA, 0) + E(23, 27, 1.2, 1.2, '#fff', 0) + E(41, 26, 1.2, 1.2, '#fff', 0),
  ojo: c => P('M32 7 C48 7 57 19 56 33 C55 48 46 58 32 58 C18 58 9 48 8 33 C7 19 16 7 32 7Z', c || '#3f8f87', 3) + E(32, 29, 15, 13, '#fff3df', 3) + E(32, 29, 7, 8, '#7b45c0', 0) + E(32, 29, 3, 5, TINTA, 0) + P('M19 46 L24 51 L28 46 L32 52 L36 46 L40 51 L45 46Z', '#fff', 2.5),
  wendigo: c => L('M22 20 C12 16 10 9 11 3 M15 13 L5 13 M42 20 C52 16 54 9 53 3 M49 13 L59 13', TINTA, 5.5) + P('M18 21 Q32 13 46 21 L43 40 L36 59 H28 L21 40Z', c || '#e6dcc8', 3) + F('M21 28 L30 32 L23 38Z M43 28 L34 32 L41 38Z', TINTA) + F('M32 44 L29 50 H35Z', TINTA),
};

// Del manual. at: bono de ataque; dados: [cantidad, caras]; v: con ventaja
const BESTIARIO = [
  { n: 'Lobo', cara: 'lobo', pv: 9, at: 2, mit: 0, dados: [[1, 6]] }, { n: 'Lobo invernal', cara: 'lobo', col: '#cfe0ee', pv: 12, at: 3, mit: 0, dados: [[1, 6]], b: 1 },
  { n: 'Basilisco', cara: 'dragon', col: '#6fae4e', pv: 8, at: 2, mit: 0, dados: [[1, 8]], tam: .8 }, { n: 'Araña gigante', cara: 'arana', pv: 10, at: 4, mit: 0, dados: [[1, 10]] },
  { n: 'Sirena', cara: 'calavera', asp: { raza: 'pixie', piel: '#7dbb8c', pelo: 'largo', peloC: '#2f8f91', ojos: 'almendra' }, pv: 10, at: 3, mit: 0, dados: [[1, 8]] }, { n: 'Gárgola', cara: 'grifo', col: '#8e97a3', pv: 12, at: 3, mit: 2, dados: [[1, 10]] },
  { n: 'Grifo', cara: 'grifo', pv: 12, at: 3, mit: 0, dados: [[1, 10]] }, { n: 'Nosferatu salvaje', cara: 'calavera', asp: { raza: 'nosferatu', piel: '#b9a7c9', pelo: 'calvo', ojos: 'afilados', ojosC: '#c4303a', cejas: 'serias', boca: 'abierta' }, pv: 15, at: 4, mit: 3, dados: [[1, 12]] },
  { n: 'Wanamingo', cara: 'ojo', pv: 15, at: 3, mit: 1, dados: [[1, 10]] }, { n: 'Rey wanamingo', cara: 'ojo', col: '#b0486f', pv: 40, at: 5, mit: 3, dados: [[1, 10], [1, 6]], tam: 1.6 },
  { n: 'Gusano de mina', cara: 'gusano', pv: 20, at: 4, mit: 2, dados: [[1, 6]] }, { n: 'Guardián de la colmena', cara: 'gusano', col: '#6b5a8e', pv: 60, at: 6, mit: 5, dados: [[2, 8]], tam: 2.4 },
  { n: 'Kraken', cara: 'kraken', pv: 60, at: 5, mit: 3, dados: [[2, 8]], tam: 2.4 }, { n: 'Wendigo', cara: 'wendigo', pv: 70, at: 5, mit: 5, dados: [[3, 6]], tam: 1.6 },
  { n: 'Dragón', cara: 'dragon', pv: 90, at: 5, mit: 5, dados: [[1, 20]], v: 1, tam: 3.4 }, { n: 'Dragón marino', cara: 'dragon', col: '#2f8f91', pv: 90, at: 5, mit: 5, dados: [[1, 20]], v: 1, tam: 3.4 },
];
const TAMANOS = [[.8, 'Chico'], [1, 'Normal'], [1.6, 'Grande'], [2.4, 'Enorme'], [3.4, 'Colosal']];
const dadosTexto = f => f.dados.map(([n, c]) => `${n}d${c}`).join(' + ') + (f.v ? ' con ventaja' : '') + (f.b ? ` + ${f.b}` : '');

const mesaNueva = () => ({ fondo: 'bosque', giro: innerHeight > innerWidth, grilla: false, fichas: [] });
function sanearMesa(o) {
  const m = { fondo: 'bosque', giro: true, grilla: false, fichas: [] }; if (!o || typeof o !== 'object') return null;
  const num = (v, a, b, x) => (Number.isFinite(+v) && v !== null ? Math.min(b, Math.max(a, +v)) : x);
  m.fondo = MAPAS[o.fondo] || o.fondo === 'propio' ? o.fondo : 'bosque'; m.giro = !!o.giro; m.grilla = !!o.grilla;
  m.fichas = (Array.isArray(o.fichas) ? o.fichas : []).slice(0, 80).filter(f => f && ['pj', 'enemigo', 'aliado', 'area'].includes(f.t)).map(f => ({
    id: /^[a-z0-9]{6,24}$/.test(f.id) ? f.id : nuevoId(), t: f.t, x: num(f.x, 0, 1, .5), y: num(f.y, 0, 1, .5), n: String(f.n ?? '').slice(0, 40), tam: num(f.tam, .5, 20, 1),
    ...(f.t === 'pj' ? { pj: String(f.pj) } : f.t === 'area' ? {} : { max: num(Math.trunc(f.max), 1, 999, 15), pv: num(Math.trunc(f.pv), 0, 999, 15), cara: BICHOS[f.cara] ? f.cara : 'calavera', at: num(f.at, -9, 30, 2), mit: num(f.mit, 0, 40, 0), b: num(f.b, 0, 30, 0), ...(f.v && { v: 1 }),
      dados: (Array.isArray(f.dados) ? f.dados : []).slice(0, 4).filter(d => Array.isArray(d) && [4, 6, 8, 10, 12, 20].includes(d[1])).map(d => [num(Math.trunc(d[0]), 1, 9, 1), d[1]]), ...(/^#[0-9a-f]{6}$/i.test(f.col) && { col: f.col }), ...(f.asp && typeof f.asp === 'object' && { asp: sanear({ pts: {}, cls: {}, raza: f.asp.raza, asp: f.asp })?.asp }) }),
  }));
  m.fichas.forEach(f => { if (f.dados && !f.dados.length) f.dados = [[1, 10]]; });
  return m;
}

// h: lo que presta app.js (hojas, avisos, tiradas…). Devuelve la pantalla y sus acciones.
const crearMapa = h => {
  const { $, esc, ic, abrir, cerrar, aviso, mini, lanzar, app, DB } = h, CARA = '62 -30 176 210', PRIMER = '72 14 156 166';
  let sel = null, z = 1, px = 0, py = 0, W = 1, H = 1, propio = null, reloj;
  let prueba = null; // mapa de ejemplo del recorrido: no se guarda
  const M = () => prueba || (DB.mesa ||= mesaNueva());
  const guarda = () => { if (prueba) return; clearTimeout(reloj); reloj = setTimeout(Almacen.local, 250); };
  addEventListener('pagehide', () => DB.mesa && Almacen.local());
  const leerPropio = () => { if (propio) return propio; try { propio = JSON.parse(localStorage.getItem('lyteros.fondo')); } catch { /* sin fondo propio */ } return propio?.src?.startsWith('data:image/') ? propio : (propio = null); };
  const fondo = () => { const m = M(); if (m.fondo === 'propio') { const p = leerPropio(); if (p) return { n: 'Mi imagen', w: p.w, h: p.h, cas: .036, src: p.src }; m.fondo = 'bosque'; } return { ...MAPAS[m.fondo], src: m.fondo === 'vacio' ? null : `mapas/${m.fondo}.jpg` }; };
  const pjDe = f => DB.pj[f.pj], fichas = () => M().fichas.filter(f => f.t !== 'pj' || pjDe(f)), ficha = id => fichas().find(f => f.id === id);
  const nombre = f => (f.t === 'pj' ? pjDe(f).nombre : f.t === 'area' ? 'Área' : f.n), vida = f => (f.t === 'pj' ? [pv(pjDe(f)), pvMax(pjDe(f))] : [f.pv, f.max]);
  const casilla = () => fondo().cas * Math.max(W, H); // en píxeles sin zoom
  const distancia = (a, b) => Math.round(Math.hypot((a.x - b.x) * W, (a.y - b.y) * H) / casilla());
  const casillas = n => `${n} casilla${n === 1 ? '' : 's'}`;
  const bicho = f => (f.asp ? mini({ ...ASPECTO_BASE, ...f.asp }, PRIMER) : `<svg viewBox="0 0 64 64" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${BICHOS[f.cara](f.col)}</g></svg>`);
  const rostro = f => (f.t === 'pj' ? mini(pjDe(f).asp, PRIMER) : bicho(f));

  function pantalla() {
    const f = fondo(), uno = Object.values(DB.pj).sort((a, b) => b.act - a.act)[0]; h.pintarMundo(uno?.asp.escena || 'megapoli');
    app.innerHTML = `<main class="mesa"><div class="tablero" id="tablero"><div class="mundo" id="mundo"></div></div>
      <div class="sobre"><button class="redondo" data-a="salirMapa" aria-label="Volver">${ic('volver')}</button><button class="bt fondo-bt" data-a="mapaFondo">${ic('mapa')}${esc(f.n)}</button></div>
      <div class="lupa"><button class="redondo" data-a="mapaZoom" data-v="1.35" aria-label="Acercar">${ic('mas')}</button><button class="redondo" data-a="mapaZoom" data-v="0.74" aria-label="Alejar">${ic('menos')}</button><button class="redondo" data-a="mapaGirar" aria-label="Girar el mapa">${ic('girar')}</button></div>
      <div class="pie" id="pie"></div></main>`;
    medir(true); pintar(); pie(); eventos();
  }
  function medir(reinicia) {
    const t = $('#tablero'); if (!t) return;
    const f = fondo(), g = M().giro, a = g ? f.h : f.w, b = g ? f.w : f.h, k = Math.max(t.clientWidth / a, t.clientHeight / b), cx = (t.clientWidth / 2 - px) / z / W, cy = (t.clientHeight / 2 - py) / z / H;
    W = a * k; H = b * k; if (reinicia) { z = 1; px = (t.clientWidth - W) / 2; py = (t.clientHeight - H) / 2; } else { px = t.clientWidth / 2 - cx * W * z; py = t.clientHeight / 2 - cy * H * z; }
    const lw = f.w * k, lh = f.h * k, c = f.cas * Math.max(lw, lh), s = c / Math.sqrt(3), malla = M().grilla || M().fondo === 'vacio';
    $('#mundo').innerHTML = `<div class="lamina" style="width:${lw}px;height:${lh}px;${g ? `transform:translateX(${lh}px) rotate(90deg)` : ''}">${f.src ? `<img src="${f.src}" alt="" draggable="false">` : ''}${malla ? `<svg class="malla" width="100%" height="100%" aria-hidden="true"><defs><pattern id="hex" width="${3 * s}" height="${c}" patternUnits="userSpaceOnUse"><path d="M0 ${c / 2} L${s / 2} 0 H${1.5 * s} L${2 * s} ${c / 2} L${1.5 * s} ${c} H${s / 2}Z M${2 * s} ${c / 2} H${3 * s}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="1"/></pattern></defs><rect width="100%" height="100%" fill="url(#hex)"/></svg>` : ''}</div><div id="fichas"></div>`;
    $('#mundo').style.width = W + 'px'; $('#mundo').style.height = H + 'px'; mover();
  }
  function mover() {
    const t = $('#tablero'), min = Math.min(1, t.clientWidth / W, t.clientHeight / H); z = Math.min(6, Math.max(min, z));
    const lim = (p, v, m) => (m <= v ? (v - m) / 2 : Math.min(v * .35, Math.max(v * .65 - m, p)));
    px = lim(px, t.clientWidth, W * z); py = lim(py, t.clientHeight, H * z);
    const m = $('#mundo'); m.style.transform = `translate(${px}px, ${py}px) scale(${z})`; m.style.setProperty('--z', z);
  }
  function zoom(k, x, y) { const t = $('#tablero'), a = z; x ??= t.clientWidth / 2; y ??= t.clientHeight / 2; z = Math.min(6, Math.max(Math.min(1, t.clientWidth / W, t.clientHeight / H), z * k)); px = x - (x - px) * z / a; py = y - (y - py) * z / a; mover(); }

  const lado = f => casilla() * (f.t === 'area' ? 2 * f.tam : 1.5 * f.tam);
  function pintar() {
    const c = $('#fichas'); if (!c) return; const foco = document.activeElement?.dataset?.t;
    c.innerHTML = [...fichas()].sort((a, b) => (b.t === 'area') - (a.t === 'area')).map(f => {
      const [v, m] = f.t === 'area' ? [1, 1] : vida(f), est = `left:${f.x * 100}%;top:${f.y * 100}%;width:${lado(f)}px;height:${lado(f)}px`;
      return `<button class="tok ${f.t} ${sel === f.id ? 'sel' : ''} ${v ? '' : 'caido'}" data-t="${f.id}" style="${est}${f.t === 'pj' ? `;--anillo:${ESCENAS[pjDe(f).asp.escena].c.acento};--dentro:${ESCENAS[pjDe(f).asp.escena].c.alto}` : ''}" aria-label="${esc(nombre(f))}${f.t === 'area' ? '' : `, ${v} de ${m} PV`}">${f.t === 'area' ? '' : `<span class="cara-t">${rostro(f)}</span><i><u style="width:${v / m * 100}%"></u></i><em>${esc(nombre(f))}</em>`}</button>`;
    }).join('');
    if (foco) $(`[data-t="${foco}"]`)?.focus({ preventScroll: true });
  }
  function pie() {
    const e = $('#pie'), f = sel && ficha(sel); if (!e) return; if (!f) sel = null;
    if (!f) { e.className = 'pie'; e.innerHTML = `${fichas().length ? '' : '<p class="pista">Agrega a tus personajes y enemigos. Arrastra las fichas para moverlas y pellizca para acercar.</p>'}<button class="bt fuerte" data-a="mapaAgregar">${ic('mas')}Agregar</button>`; return; }
    const paso = (a, v, t, i) => `<button class="paso" data-a="${a}" data-v="${v}" data-rep aria-label="${t}">${i}</button>`;
    e.className = 'pie abierto';
    if (f.t === 'area') { e.innerHTML = `<div class="fila"><div style="flex:1"><h3>Área</h3><p class="suave">Radio de ${casillas(f.tam)}</p></div>${paso('mapaRadio', -1, 'Achicar', ic('menos'))}${paso('mapaRadio', 1, 'Agrandar', ic('mas'))}</div><div class="fila"><button class="bt" data-a="mapaQuitar">${ic('basura')}Quitar</button><button class="bt" data-a="mapaSoltar">Listo</button></div>`; return; }
    const [v, m] = vida(f), rival = x => (f.t === 'enemigo' ? x.t === 'pj' || x.t === 'aliado' : x.t === 'enemigo');
    const cerca = fichas().filter(x => x !== f && rival(x) && vida(x)[0] > 0).map(x => [nombre(x), distancia(f, x)]).sort((a, b) => a[1] - b[1]).slice(0, 3);
    e.innerHTML = `<div class="fila"><span class="cara-pie ${f.t}">${rostro(f)}</span><div style="flex:1">${f.t === 'pj' ? `<h3>${esc(nombre(f))}</h3>` : `<input id="mapa-n" data-m="n" maxlength="40" autocomplete="off" aria-label="Nombre de la ficha" value="${esc(f.n)}">`}<p class="suave">${f.t === 'pj' ? `Mitiga ${mitig(pjDe(f))}, mueve ${casillas(movimiento(pjDe(f)))}` : `Mitiga ${f.mit}, ataca ${con(f.at)}, ${dadosTexto(f)}`}</p></div><button class="paso" data-a="mapaSoltar" aria-label="Cerrar">${ic('cerrar')}</button></div>
      <div class="fila pv-t">${paso('mapaPv', -5, 'Quitar 5 PV', '−5')}${paso('mapaPv', -1, 'Quitar 1 PV', '−1')}<b>${v} <small>de ${m} PV</small></b>${paso('mapaPv', 1, 'Sumar 1 PV', '+1')}${paso('mapaPv', 5, 'Sumar 5 PV', '+5')}</div>
      ${cerca.length ? `<p class="cerca">${cerca.map(([n, d]) => `<span>${esc(n)} <b>a ${d}</b></span>`).join('')}</p>` : ''}
      <div class="fila">${f.t === 'pj' ? '<button class="bt fuerte" data-a="mapaFicha">Abrir ficha</button>' : '<button class="bt fuerte" data-a="mapaAtaca">Atacar</button>'}<button class="bt" data-a="mapaTam">Tamaño ${(TAMANOS.find(t => t[0] === f.tam) || TAMANOS[1])[1].toLowerCase()}</button><button class="paso" data-a="mapaQuitar" aria-label="Quitar del mapa">${ic('basura')}</button></div>`;
  }

  // si el panel tapa la ficha elegida, el mapa sube lo justo
  function asoma() { const f = sel && ficha(sel), t = $('#tablero'); if (!f || innerWidth >= 900) return; const tope = t.clientHeight - $('#pie').offsetHeight - 46, y = py + f.y * H * z + lado(f) * z / 2; if (y > tope) { py -= y - tope; $('#mundo').style.transform = `translate(${px}px, ${py}px) scale(${z})`; } }

  // ---------- dedos, ratón y teclado ----------
  function eventos() {
    const t = $('#tablero'), dedos = new Map(); let arr = null, pel = null, movio = false, toque = null;
    const loc = e => { const r = t.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const regla = () => { let r = $('#regla'); if (!r) { r = document.createElement('div'); r.id = 'regla'; t.append(r); } return r; };
    t.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button) return; t.setPointerCapture(e.pointerId); dedos.set(e.pointerId, loc(e)); document.activeElement?.matches('input') && document.activeElement.blur();
      if (dedos.size === 1) { const b = e.target.closest('.tok'), f = b && ficha(b.dataset.t); movio = false; toque = f || null; arr = f ? { f, b, x0: f.x, y0: f.y, p: loc(e) } : { p: loc(e), px, py }; }
      else if (dedos.size === 2) { if (arr?.f) { arr.f.x = arr.x0; arr.f.y = arr.y0; pintar(); } $('#regla')?.remove(); arr = null; toque = null; movio = true; const [a, b] = [...dedos.values()]; pel = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; }
    });
    t.addEventListener('pointermove', e => {
      if (!dedos.has(e.pointerId)) return; const p = loc(e); dedos.set(e.pointerId, p);
      if (dedos.size === 2 && pel) { const [a, b] = [...dedos.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; px += c[0] - pel.c[0]; py += c[1] - pel.c[1]; zoom(d / (pel.d || 1), ...c); pel = { d, c }; return; }
      if (!arr) return; const dx = p[0] - arr.p[0], dy = p[1] - arr.p[1]; if (!movio && Math.hypot(dx, dy) < 7) return; movio = true;
      if (!arr.f) { px = arr.px + dx; py = arr.py + dy; mover(); return; }
      const f = arr.f; f.x = Math.min(1, Math.max(0, arr.x0 + dx / z / W)); f.y = Math.min(1, Math.max(0, arr.y0 + dy / z / H)); arr.b.style.left = f.x * 100 + '%'; arr.b.style.top = f.y * 100 + '%'; arr.b.classList.add('mueve');
      const n = distancia({ x: arr.x0, y: arr.y0 }, f), x0 = px + arr.x0 * W * z, y0 = py + arr.y0 * H * z, x1 = px + f.x * W * z, y1 = py + f.y * H * z, r = regla();
      r.innerHTML = `<svg><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"/></svg><span style="left:${Math.min(t.clientWidth - 60, Math.max(60, x1))}px;top:${Math.max(70, y1 - lado(f) * z / 2 - 34)}px">${casillas(n)}</span>`;
    });
    const suelta = e => {
      if (!dedos.delete(e.pointerId)) return; pel = null; if (dedos.size) return; $('#regla')?.remove();
      if (e.type === 'pointerup' && !movio) { sel = toque && sel !== toque.id ? toque.id : toque ? sel : null; pintar(); pie(); asoma(); } else if (arr?.f) { pintar(); pie(); guarda(); }
      arr = null;
    };
    t.addEventListener('pointerup', suelta); t.addEventListener('pointercancel', suelta);
    t.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * .0015), ...loc(e)); }, { passive: false });
    t.addEventListener('contextmenu', e => e.preventDefault());
    t.addEventListener('keydown', e => {
      const f = ficha(e.target.dataset?.t); if (!f) return; const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (k) { e.preventDefault(); f.x = Math.min(1, Math.max(0, f.x + k[0] * casilla() / W)); f.y = Math.min(1, Math.max(0, f.y + k[1] * casilla() / H)); pintar(); pie(); guarda(); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sel = f.id; pintar(); pie(); }
    });
  }
  addEventListener('resize', () => { if ($('#tablero') && !document.activeElement?.matches('input')) { medir(); pintar(); } });

  // ---------- agregar ----------
  function pon(f, alto) {
    // busca un hueco cerca del centro de lo que se está viendo
    const t = $('#tablero'), x0 = (t.clientWidth / 2 - px) / z / W, y0 = (t.clientHeight * alto - py) / z / H, ocupa = fichas().filter(q => q.t !== 'area');
    for (let i = 0; i < 60; i++) { const a = i * 2.4, r = i ? Math.sqrt(i) * lado({ t: '', tam: 1 }) : 0; f.x = Math.min(.96, Math.max(.04, x0 + Math.cos(a) * r / W)); f.y = Math.min(.97, Math.max(.03, y0 + Math.sin(a) * r / H)); if (f.t === 'area' || ocupa.every(q => Math.hypot((q.x - f.x) * W * .85, (q.y - f.y) * H * .68) > (lado(q) + lado(f)) * .52)) break; }
    M().fichas.push(f); pintar(); guarda(); return f;
  }
  const numerado = n => { const u = M().fichas.map(f => f.n); if (!u.includes(n)) return n; let i = 2; while (u.includes(`${n} ${i}`)) i++; return `${n} ${i}`; };
  function hojaAgregar() {
    const l = Object.values(DB.pj).sort((a, b) => b.act - a.act), puestos = new Set(fichas().filter(f => f.t === 'pj').map(f => f.pj));
    abrir('Agregar al mapa', `${l.length ? `<p class="grupo" style="margin-top:4px">Tus personajes</p><div class="caras">${l.map(p => `<button class="cara" data-a="mapaPj" data-v="${p.id}" aria-pressed="${puestos.has(p.id)}">${mini(p.asp, CARA)}${esc(p.nombre)}</button>`).join('')}</div>` : '<p>Aún no tienes personajes, pero puedes usar fichas rápidas.</p>'}
      <p class="grupo">Fichas rápidas</p><div class="caras rapidas"><button class="cara" data-a="mapaRapida" data-v="enemigo"><span class="ic-t">${bicho({ cara: 'calavera' })}</span>Enemigo</button><button class="cara" data-a="mapaRapida" data-v="aliado"><span class="ic-t">${bicho({ asp: { cabeza: 'casco' } })}</span>Aliado</button><button class="cara" data-a="mapaRapida" data-v="area"><span class="ic-t"><b class="muestra-area"></b></span>Área</button></div>
      <p class="grupo">Bestiario</p>${BESTIARIO.map((b, i) => `<button class="objeto" data-a="mapaBicho" data-v="${i}"><span class="ic-b">${bicho(b)}</span><div><h3>${b.n}</h3><p>${b.pv} PV, mitiga ${b.mit}, ataca ${con(b.at)}, ${dadosTexto(b)}</p></div>${ic('mas')}</button>`).join('')}
      ${fichas().length ? `<button class="bt ancho" style="margin-top:16px" data-a="mapaLimpiar">${ic('basura')}Quitar todas las fichas</button>` : ''}`);
  }
  function hojaFondo() {
    const m = M(), p = leerPropio();
    abrir('Fondo', `<div class="vistas">${Object.entries(MAPAS).map(([k, f]) => `<button class="vista" data-a="mapaPonFondo" data-v="${k}" aria-pressed="${m.fondo === k}">${k === 'vacio' ? '' : `<img src="mapas/${k}-mini.jpg" alt="" loading="lazy">`}<b>${f.n}</b></button>`).join('')}${p ? `<button class="vista" data-a="mapaPonFondo" data-v="propio" aria-pressed="${m.fondo === 'propio'}"><img src="${p.src}" alt=""><b>Mi imagen</b></button>` : ''}</div>
      <button class="interruptor" style="margin-top:12px" role="switch" aria-checked="${m.grilla}" data-a="mapaGrilla">Mostrar casillas encima<i></i></button>
      <label class="bt ancho subir" tabindex="0">${ic('compartir')}${p ? 'Cambiar mi imagen' : 'Usar una imagen mía'}<input type="file" accept="image/*" id="mapa-img"></label><p class="suave" style="margin-top:10px">Tu imagen y las fichas quedan guardadas solo en este dispositivo.</p>`);
  }
  async function subir(file) {
    const u = URL.createObjectURL(file);
    try {
      const i = new Image(); i.src = u; await i.decode(); const k = Math.min(1, 1500 / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
      propio = { src: c.toDataURL('image/jpeg', .78), w: c.width, h: c.height }; let dura = true; try { localStorage.setItem('lyteros.fondo', JSON.stringify(propio)); } catch { dura = false; }
      acciones.mapaPonFondo('propio'); if (!dura) aviso('No hay espacio para guardarla: durará hasta que cierres la app');
    } catch { aviso('No se pudo abrir esa imagen. Prueba con un JPG o PNG'); } finally { URL.revokeObjectURL(u); }
  }
  document.addEventListener('change', e => { if (e.target.id === 'mapa-img' && e.target.files[0]) subir(e.target.files[0]); });
  document.addEventListener('input', e => { const f = e.target.dataset.m === 'n' && sel && ficha(sel); if (!f) return; f.n = e.target.value.slice(0, 40); const t = $(`[data-t="${f.id}"] em`); if (t) t.textContent = f.n; guarda(); });

  const acciones = {
    mapa: () => { h.desde = location.hash; h.ir('mapa'); }, salirMapa: () => h.ir((h.desde || '#personajes').slice(1) || 'personajes'),
    mapaZoom: v => zoom(+v), mapaAgregar: hojaAgregar, mapaFondo: hojaFondo, mapaSoltar: () => { sel = null; pintar(); pie(); },
    mapaGirar: () => { const m = M(); m.giro = !m.giro; for (const f of m.fichas) [f.x, f.y] = m.giro ? [1 - f.y, f.x] : [f.y, 1 - f.x]; medir(true); pintar(); guarda(); },
    mapaPonFondo: v => { const m = M(), antes = m.giro; m.fondo = v; m.grilla = v === 'propio'; const f = fondo(); // los fondos de la app ya traen casillas
       m.giro = innerHeight > innerWidth !== f.h > f.w; if (antes !== m.giro) for (const q of m.fichas) [q.x, q.y] = m.giro ? [1 - q.y, q.x] : [q.y, 1 - q.x]; cerrar(); guarda(); $('.fondo-bt').innerHTML = ic('mapa') + esc(f.n); medir(true); pintar(); },
    mapaGrilla: (v, b) => { const m = M(); m.grilla = !m.grilla; b.setAttribute('aria-checked', m.grilla); medir(); pintar(); guarda(); },
    mapaPj: v => { const ya = fichas().find(f => f.pj === v); if (ya) { sel = ya.id; cerrar(); pintar(); pie(); return; } pon({ id: nuevoId(), t: 'pj', pj: v, n: '', tam: 1 }, .6); pie(); hojaAgregarQuieta(); aviso(`${DB.pj[v].nombre} entra al mapa`); },
    mapaRapida: v => {
      if (v === 'area') { const f = pon({ id: nuevoId(), t: 'area', n: '', tam: 3 }, .45); sel = f.id; cerrar(); pintar(); pie(); return; }
      const en = v === 'enemigo', max = en ? 20 : 15, f = pon({ id: nuevoId(), t: v, n: numerado(en ? 'Enemigo' : 'Aliado'), tam: 1, max, pv: max, at: 2, mit: 1, b: 0, dados: [[1, 10]], cara: 'calavera', ...(en ? {} : { asp: aspectoAzar(azar(['humano', 'elfo', 'gato', 'zorro', 'capibara', 'nosferatu'])) }) }, en ? .32 : .6);
      pie(); hojaAgregarQuieta(); aviso(`${f.n}: en el mapa`);
    },
    mapaBicho: v => { const { n, ...b } = BESTIARIO[v], f = pon({ tam: 1, b: 0, ...structuredClone(b), id: nuevoId(), t: 'enemigo', n: numerado(n), max: b.pv }, .32); pie(); hojaAgregarQuieta(); aviso(`${f.n}: en el mapa`); },
    mapaPv: v => {
      const f = ficha(sel); if (!f) return; const antes = vida(f)[0];
      if (f.t === 'pj') { const p = pjDe(f); if (!antes && v > 0) return aviso(`${p.nombre} está sin vida. Revívelo desde su ficha`, 'Abrir ficha', () => h.verFicha(p.id)); p.dano = Math.min(pvMax(p), Math.max(0, p.dano - v)); Almacen.guardar(p); } else { f.pv = Math.min(f.max, Math.max(0, f.pv + +v)); guarda(); }
      const d = vida(f)[0] - antes; pintar(); pie(); if (d) $(`[data-t="${f.id}"]`)?.classList.add(d < 0 ? 'duele' : 'sana'); if (d < 0 && !vida(f)[0]) aviso(f.t === 'pj' ? `${nombre(f)} murió` : `${nombre(f)} cae a 0 PV`, 'Deshacer', () => { if (f.t === 'pj') { pjDe(f).dano = pvMax(pjDe(f)) - antes; Almacen.guardar(pjDe(f)); } else { f.pv = antes; guarda(); } pintar(); pie(); });
    },
    mapaRadio: v => { const f = ficha(sel); f.tam = Math.min(20, Math.max(1, f.tam + +v)); pintar(); pie(); guarda(); },
    mapaTam: () => { const f = ficha(sel), i = TAMANOS.findIndex(t => t[0] === f.tam); f.tam = TAMANOS[(i + 1) % TAMANOS.length][0]; pintar(); pie(); guarda(); },
    mapaQuitar: () => { const m = M(), i = m.fichas.findIndex(f => f.id === sel), f = m.fichas[i]; if (!f) return; const n = nombre(f); m.fichas.splice(i, 1); sel = null; pintar(); pie(); guarda(); aviso(`${n}: fuera del mapa`, 'Deshacer', () => { m.fichas.splice(i, 0, f); pintar(); pie(); guarda(); }); },
    mapaLimpiar: () => { const m = M(), l = m.fichas; m.fichas = []; sel = null; cerrar(); pintar(); pie(); guarda(); aviso('Mapa despejado', 'Deshacer', () => { m.fichas = [...l, ...m.fichas]; pintar(); pie(); guarda(); }); },
    mapaFicha: () => { const f = ficha(sel); h.verFicha(f.pj); },
    mapaAtaca: () => { const f = ficha(sel); h.d20(f.n, [['de ataque', f.at]], 10, ['Tirar daño', 'mapaDano', f.id]); },
    mapaDano: v => {
      const f = ficha(v); if (!f) return; let dados = f.dados.flatMap(([n, c]) => Array.from({ length: n }, () => ({ c, v: d(c) })));
      if (f.v) { const [a] = dados, b = { c: a.c, v: d(a.c) }; dados = [{ ...a, no: a.v < b.v }, { ...b, no: b.v <= a.v }]; }
      const s = dados.filter(q => !q.no).reduce((t, q) => t + q.v, 0), min = DB.reglas.dano === 'minimo';
      lanzar({ titulo: 'Daño: ' + f.n, dados, total: (min ? Math.max(s, f.at) : s + f.at) + f.b, detalle: `${s}${min ? `, mínimo ${f.at} por su ataque` : ` + ${f.at} de ataque`}${f.b ? ` + ${f.b}` : ''}` });
    },
  };
  const hojaAgregarQuieta = () => { const y = $('#hoja').scrollTop; hojaAgregar(); $('#hoja').scrollTop = y; };
  return { pantalla: () => { sel = null; pantalla(); }, acciones, probar: m => { prueba = m; } };
};
