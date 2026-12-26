// Guardado. Siempre en este navegador; en la versión de claude.ai, además en la cuenta de quien juega.
// Hay dos listas privadas: personajes (pj) y objetos creados (obj).
const Almacen = (() => {
  const CLAVE = 'lyteros.v1';
  const datos = { pj: {}, borrados: {}, obj: {}, objBorrados: {}, reglas: { ...REGLAS_BASE }, reglasV: 3 };
  const LISTAS = { pj: { m: datos.pj, x: datos.borrados, sana: p => sanear(p), ruta: id => `data/users/${id}` }, obj: { m: datos.obj, x: datos.objBorrados, sana: o => sanearObjeto(o), ruta: id => `data/users/${id}/lists/objetos` } };
  let falla = false, alCambiar = () => {}, reloj;
  const pend = new Set();

  const local = () => { try { localStorage.setItem(CLAVE, JSON.stringify(datos)); falla = false; } catch { falla = true; } };
  function leer() {
    try {
      const o = JSON.parse(localStorage.getItem(CLAVE)); if (!o) return;
      for (const [k, l] of Object.entries(LISTAS)) for (const x of Object.values(o[k] || {})) { const v = l.sana(x); if (v) l.m[v.id] = v; }
      Object.assign(datos.borrados, o.borrados); Object.assign(datos.objBorrados, o.objBorrados);
      for (const r of REGLAS) if (r.op.some(q => q[0] === o.reglas?.[r.id])) datos.reglas[r.id] = o.reglas[r.id];
      // cuando cambia un valor predefinido, quien ya usaba la app lo recibe una sola vez
      if (!(o.reglasV >= 2)) datos.reglas.dano = REGLAS_BASE.dano;
      if (!(o.reglasV >= 3)) datos.reglas.tactica = REGLAS_BASE.tactica;
      localStorage.removeItem('lyteros.fondo'); // imagen del antiguo mapa de combate
    } catch { /* sin guardado previo o navegador sin permiso */ }
  }
  // una escritura a la vez por ficha; si llegan más cambios, sale solo el último
  async function subir(k, id) {
    const l = LISTAS[k]; if (!l.col) return; l.cola ||= new Map();
    if (l.cola.has(id)) { l.cola.set(id, true); return; }
    l.cola.set(id, false);
    try { const v = l.m[id]; await l.col.doc(id).set(v ? { json: JSON.stringify(v), act: v.act } : { borrado: true, act: l.x[id] || Date.now() }); } catch (e) { if (e?.code === 'invalid_argument' || e?.code === 'revoked') l.col = null; console.warn('No se pudo sincronizar', e); }
    const otra = l.cola.get(id); l.cola.delete(id); if (otra) subir(k, id);
  }
  function anotar(k, v) { v.act = Date.now(); LISTAS[k].m[v.id] = v; delete LISTAS[k].x[v.id]; pend.add(k + ' ' + v.id); clearTimeout(reloj); reloj = setTimeout(vaciar, 350); }
  function vaciar() { clearTimeout(reloj); if (!pend.size) return; local(); pend.forEach(x => subir(...x.split(' '))); pend.clear(); }
  function quitar(k, id) { pend.delete(k + ' ' + id); delete LISTAS[k].m[id]; LISTAS[k].x[id] = Date.now(); local(); subir(k, id); }

  async function traer(k, db, yo) {
    const l = LISTAS[k], c = db.collection(l.ruta(yo));
    // espera la primera lectura confirmada: una copia vieja no sirve para decidir qué versión gana
    const s = await new Promise((ok, no) => { let fin; const u = c.onSnapshot(x => { if (fin || x.metadata.fromCache) return; fin = 1; ok(x); setTimeout(() => u()); }, no); });
    const act = {}; let cambio = false;
    for (const x of s.docs) {
      const v = x.data(), id = x.id, mio = l.m[id]; act[id] = v.act;
      if (v.borrado) { if (mio && mio.act < v.act) { delete l.m[id]; l.x[id] = v.act; cambio = true; } continue; }
      if ((l.x[id] || 0) > v.act || (mio && mio.act >= v.act)) continue;
      try { const p = l.sana(JSON.parse(v.json)); if (p) { l.m[id] = p; cambio = true; } } catch { /* fila ilegible: se deja como está */ }
    }
    l.col = c;
    for (const p of Object.values(l.m)) if (!(p.id in act) || p.act > act[p.id]) subir(k, p.id);
    for (const id in l.x) if (id in act && l.x[id] > act[id]) subir(k, id);
    return cambio;
  }
  async function nube() {
    try {
      if (!window.claude?.use) return;
      const [db, yo] = await Promise.all([claude.use('db'), claude.use('user')]), id = db && yo && await yo.id();
      if (!id) return;
      const c = await Promise.all(Object.keys(LISTAS).map(k => traer(k, db, id).catch(e => { console.warn('Sin sincronización', e); return false; })));
      if (c.some(Boolean)) { local(); alCambiar(true); }
    } catch (e) { console.warn('Sin sincronización', e); }
  }
  addEventListener('pagehide', vaciar); document.addEventListener('visibilitychange', () => document.hidden && vaciar());
  return {
    leer, vaciar, nube, local, datos,
    guardar: p => anotar('pj', p), borrar: id => quitar('pj', id), restaurar: p => { anotar('pj', p); vaciar(); },
    guardarObjeto: o => anotar('obj', o), borrarObjeto: id => quitar('obj', id),
    get enNube() { return !!LISTAS.pj.col; }, get falla() { return falla; }, set alCambiar(f) { alCambiar = f; },
  };
})();
