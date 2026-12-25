// Guardado. Siempre en este navegador; publicado en claude.ai, además en la cuenta de quien juega.
const Almacen = (() => {
  const CLAVE = 'lyteros.v1';
  let datos = { pj: {}, borrados: {}, reglas: { ...REGLAS_BASE } }, col = null, falla = false;
  const cola = new Map(); let alCambiar = () => {}, reloj;

  const local = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); falla = false; } catch { falla = true; } };
  function leer() {
    try {
      const o = JSON.parse(localStorage.getItem(CLAVE));
      if (o) { for (const x of Object.values(o.pj || {})) { const p = sanear(x); if (p) datos.pj[p.id] = p; } datos.borrados = o.borrados || {}; for (const r of REGLAS) if (r.op.some(q => q[0] === o.reglas?.[r.id])) datos.reglas[r.id] = o.reglas[r.id]; }
    } catch { /* sin guardado previo o navegador sin permiso */ }
  }
  // una escritura a la vez por personaje; si llegan más cambios, sale solo el último
  async function subir(id) {
    if (!col || cola.get(id) === 'en curso') { if (col) cola.set(id + '+', 1); return; }
    cola.set(id, 'en curso');
    try { const p = datos.pj[id]; await col.doc(id).set(p ? { json: JSON.stringify(p), act: p.act } : { borrado: true, act: datos.borrados[id] || Date.now() }); } catch (e) { if (e?.code === 'invalid_argument' || e?.code === 'revoked') col = null; console.warn('No se pudo sincronizar', e); }
    cola.delete(id); if (cola.delete(id + '+')) subir(id);
  }
  const pend = new Set();
  function guardar(p) {
    p.act = Date.now(); datos.pj[p.id] = p; pend.add(p.id); clearTimeout(reloj); reloj = setTimeout(vaciar, 350);
  }
  function vaciar() { clearTimeout(reloj); if (!pend.size) return; local(); pend.forEach(subir); pend.clear(); }
  function borrar(id) { delete datos.pj[id]; datos.borrados[id] = Date.now(); local(); subir(id); }
  function restaurar(p) { delete datos.borrados[p.id]; guardar(p); vaciar(); }

  async function nube() {
    try {
      if (!window.claude?.use) return;
      const [db, yo] = await Promise.all([claude.use('db'), claude.use('user')]);
      if (!db || !yo) return;
      const yoId = await yo.id(); if (!yoId) return;
      const c = db.collection('data/users/' + yoId);
      // espera la primera lectura confirmada: una copia vieja no sirve para decidir qué versión gana
      const s = await new Promise((ok, no) => { let fin; const u = c.onSnapshot(x => { if (fin || x.metadata.fromCache) return; fin = 1; ok(x); setTimeout(() => u()); }, no); });
      const vistos = new Set(); let cambio = false;
      for (const x of s.docs) {
        const v = x.data(), id = x.id, mio = datos.pj[id]; vistos.add(id);
        if (v.borrado) { if (mio && mio.act < v.act) { delete datos.pj[id]; datos.borrados[id] = v.act; cambio = true; } continue; }
        if ((datos.borrados[id] || 0) > v.act || (mio && mio.act >= v.act)) continue;
        try { const p = sanear(JSON.parse(v.json)); if (p) { datos.pj[id] = p; cambio = true; } } catch { /* fila ilegible: se deja como está */ }
      }
      col = c; if (cambio) local();
      const act = Object.fromEntries(s.docs.map(x => [x.id, x.data().act]));
      for (const p of Object.values(datos.pj)) if (!vistos.has(p.id) || p.act > act[p.id]) subir(p.id);
      for (const id in datos.borrados) if (vistos.has(id) && datos.borrados[id] > act[id]) subir(id);
      alCambiar(cambio);
    } catch (e) { console.warn('Sin sincronización', e); }
  }
  addEventListener('pagehide', vaciar); document.addEventListener('visibilitychange', () => document.hidden && vaciar());
  return { leer, guardar, vaciar, borrar, restaurar, nube, local, get datos() { return datos; }, get enNube() { return !!col; }, get falla() { return falla; }, set alCambiar(f) { alCambiar = f; } };
})();
