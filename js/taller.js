// Lleva los personajes pintados a la página: pide cada dibujo a un pintor en segundo plano y lo coloca cuando está listo.
const Taller = (() => {
  const GUIONES = ['pincel', 'cuerpo', 'rostro', 'razas', 'pintor'], pedidos = new Map(), hechos = new Map(), cola = [], pintores = []; let sig = 0, enPagina = null;
  const CAMPOS = ['raza', 'rasgo', 'pelaje', 'alas', 'cuerpo', 'alto', 'pose', 'piel', 'ojos', 'ojosC', 'cejas', 'boca', 'barba', 'extra', 'pelo', 'peloC', 'ropa', 'ropaA', 'ropaB', 'pant', 'botas', 'cabeza', 'cabezaC', 'capa', 'capaC'];
  const claveDe = (a, arma, tipo) => tipo + '|' + (arma || '') + '|' + CAMPOS.map(c => a[c]).join();
  // anota un personaje y devuelve el número que lleva su etiqueta
  function anota(asp, arma, tipo, guardar) { const a = {}; for (const c of CAMPOS) a[c] = asp[c]; pedidos.set(++sig, { asp: a, arma: arma || null, tipo, guardar, clave: claveDe(a, arma, tipo) }); if (pedidos.size > 600) for (const k of [...pedidos.keys()].slice(0, 200)) pedidos.delete(k); return sig; }

  // ---------- pintores ----------
  function contrata() {
    if (typeof Worker !== 'function' || typeof OffscreenCanvas !== 'function') return enLaPagina();
    try {
      for (let i = 0; i < ((navigator.hardwareConcurrency || 2) > 3 ? 2 : 1); i++) {
        const w = new Worker('js/pintor-worker.js'), p = { w, t: null }; pintores.push(p);
        w.onmessage = ({ data: d }) => { p.vivo = true; recibe(p, d); };
        w.onerror = e => { e.preventDefault?.(); const k = pintores.indexOf(p); if (k < 0) return; pintores.splice(k, 1); w.terminate(); if (p.t) { p.t.capas = {}; cola.unshift(p.t); } if (!pintores.length) enLaPagina(); else reparte(); };
      }
    } catch { pintores.length = 0; enLaPagina(); }
  }
  // sin segundo plano se pinta en la misma página, capa por capa
  function enLaPagina() {
    if (enPagina) return; const p = { t: null }; enPagina = p; let i = 0;
    const carga = () => { if (i === GUIONES.length) { p.w = { postMessage: async t => { const respira = () => new Promise(ok => setTimeout(ok, 0)); await respira(); try { await hazTrabajo(t, (n, c, z) => recibe(p, { id: t.id, n, bm: c, z }), respira); if (t.tipo !== 'capas') recibe(p, { id: t.id, n: 'fin' }); } catch (e) { recibe(p, { id: t.id, n: 'error', m: e.message }); } } }; pintores.push(p); reparte(); return; } const s = document.createElement('script'); s.src = `js/${GUIONES[i++]}.js`; s.onload = carga; document.head.append(s); };
    carga();
  }
  const interesa = t => [...t.quien].some(f => f.sirve());
  function reparte() {
    for (const p of pintores) {
      if (p.t) continue;
      for (let i = cola.length - 1; i >= 0; i--) if (!interesa(cola[i])) { hechos.delete(cola[i].clave); cola.splice(i, 1); }
      // primero los personajes completos, después las miniaturas que se ven
      cola.sort((a, b) => a.peso - b.peso || a.id - b.id); const t = cola.shift(); if (!t) return;
      p.t = t; p.w.postMessage({ id: t.id, clave: t.clave, asp: t.asp, arma: t.arma, tipo: t.tipo, guardar: !!t.guardar });
    }
  }
  function recibe(p, d) {
    const t = p.t; if (!t || t.id !== d.id) return;
    if (d.n === 'error') { console.error('No se pudo pintar:', d.m); hechos.delete(t.clave); p.t = null; reparte(); return; }
    if (d.bm) t.capas[d.n] = { c: d.bm, z: d.z };
    if (d.n === 'listo' || d.n === 'fin') { t[d.n] = true; for (const f of t.quien) f(t, d.n); }
    if (d.n === 'fin') { t.quien.clear(); p.t = null; limpia(); reparte(); }
  }
  function limpia() { const cap = [...hechos.values()].filter(t => t.fin && t.tipo === 'capas'), min = [...hechos.values()].filter(t => t.fin && t.tipo !== 'capas'); for (const [l, m] of [[cap, 8], [min, 160]]) l.sort((a, b) => a.uso - b.uso).slice(0, Math.max(0, l.length - m)).forEach(t => { hechos.delete(t.clave); for (const k in t.capas) t.capas[k].c.close?.(); t.capas = {}; }); }
  // f(trabajo, 'listo' | 'fin'); f.sirve() dice si todavía hace falta
  function pide(pd, f) {
    let t = hechos.get(pd.clave); if (!t) { t = { ...pd, id: ++sig, capas: {}, quien: new Set(), peso: pd.tipo === 'capas' ? 0 : 1 }; hechos.set(pd.clave, t); cola.push(t); } t.uso = performance.now();
    if (t.listo || t.fin) f(t, t.fin ? 'fin' : 'listo'); if (!t.fin) { t.quien.add(f); if (pd.guardar) t.guardar = true; if (!pintores.length && !enPagina) contrata(); queueMicrotask(reparte); }
  }

  // ---------- montaje ----------
  const PIVOTE = { alas: [200, 214], cola: [234, 392], capa: [200, 192] }, CLASE = { alas: 'a-ala', cola: 'a-cola', capa: 'a-capa', normal: 'e-normal', cerrado: 'e-cerrado', feliz: 'e-feliz', golpe: 'e-golpe', ko: 'e-ko' }, Z = { x: -20, y: -112, w: 440, h: 764 };
  function copia(q, n) {
    const c = document.createElement('canvas'), [x, y, w, h] = q.z, s = c.style; c.width = q.c.width; c.height = q.c.height; c.getContext('2d').drawImage(q.c, 0, 0); if (CLASE[n]) c.className = CLASE[n];
    s.left = (x - Z.x) / Z.w * 100 + '%'; s.top = (y - Z.y) / Z.h * 100 + '%'; s.width = w / Z.w * 100 + '%'; s.height = h / Z.h * 100 + '%'; const p = PIVOTE[n]; if (p) s.transformOrigin = `${(p[0] - x) / w * 100}% ${(p[1] - y) / h * 100}%`; return c;
  }
  function monta(el) {
    const pd = pedidos.get(+el.dataset.p); if (!pd) return; el.removeAttribute('data-p');
    const f = (t, cual) => {
      if (pd.tipo !== 'capas') { const q = t.capas.plano; if (!q || el.firstChild) return; const c = document.createElement('canvas'); c.width = q.c.width; c.height = q.c.height; c.getContext('2d').drawImage(q.c, 0, 0); el.append(c); return; }
      const C = t.capas; if (!el.querySelector('.a-todo')) {
        const div = (cl, ...h) => { const d = document.createElement('div'); d.className = cl; d.append(...h.filter(Boolean)); return d; }, m = n => C[n] && copia(C[n], n), dy = C.cabeza.z[1] + 90, giro = d => { d.style.transformOrigin = `50% ${(172 + dy - Z.y) / Z.h * 100}%`; return d; };
        el.append(div('a-suelo'), div('a-todo', div('a-resp', m('alas'), m('cola'), m('capa'), C.pelo && giro(div('a-cabeza', m('pelo'))), m('cuerpo'), giro(div('a-cabeza a-cara', m('cabeza'), m('normal'), m('tocado')))))); el.classList.add('pintado'); el.dispatchEvent(new Event('pintado'));
      }
      const cara = el.querySelector('.a-cara'); if (cual === 'fin' && !cara.querySelector('.e-ko')) { const ant = cara.querySelector('.e-normal'); for (const n of ['cerrado', 'feliz', 'golpe', 'ko']) if (C[n]) ant.after(copia(C[n], n)); el.classList.add('completo'); }
    };
    f.sirve = () => el.isConnected; pide(pd, f);
  }
  // las miniaturas se piden cuando están por verse
  const ojo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { ojo.unobserve(e.target); monta(e.target); } }), { rootMargin: '240px' });
  const lejos = el => { const r = el.getBoundingClientRect(); return r.top > innerHeight + 240 || r.bottom < -240; };
  const revisa = n => { if (n.nodeType !== 1) return; for (const el of n.matches('[data-p]') ? [n] : n.querySelectorAll('[data-p]')) { const pd = pedidos.get(+el.dataset.p); if (pd && pd.tipo !== 'capas' && !hechos.get(pd.clave)?.fin && lejos(el)) ojo.observe(el); else monta(el); } };
  new MutationObserver(l => l.forEach(m => m.addedNodes.forEach(revisa))).observe(document.documentElement, { childList: true, subtree: true });
  // cambia el personaje sin que desaparezca mientras se pinta el nuevo
  function cambia(caja, html, listo) {
    for (const v of caja.querySelectorAll('.avatar:not(.pintado)')) v.remove();
    caja.insertAdjacentHTML('beforeend', html); const n = caja.lastElementChild, quita = () => { for (const v of [...caja.querySelectorAll('.avatar')]) if (v !== n) v.remove(); listo?.(); };
    n.addEventListener('pintado', quita, { once: true });
  }
  return { anota, cambia, pendientes: () => cola.length + pintores.filter(p => p.t).length, enPagina: () => !!enPagina };
})();
