// Pinta en segundo plano, para que la app no se trabe, y guarda lo pintado para la próxima vez.
importScripts('pincel.js', 'cuerpo.js', 'rostro.js', 'razas.js', 'pintor.js');
const VERSION = 1, MAX = 40; // subir VERSION cuando cambien los dibujos
let base;
const abrir = () => (base ||= new Promise(ok => { try { const r = indexedDB.open('lyteros-pinturas', VERSION); r.onupgradeneeded = () => { for (const n of [...r.result.objectStoreNames]) r.result.deleteObjectStore(n); r.result.createObjectStore('p', { keyPath: 'k' }); }; r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } }));
const pide = r => new Promise(ok => { r.onsuccess = () => ok(r.result); r.onerror = () => ok(null); });
async function lee(k) { const b = await abrir(); if (!b) return null; try { return await pide(b.transaction('p').objectStore('p').get(k)); } catch { return null; } }
async function escribe(k, capas) {
  const b = await abrir(); if (!b) return;
  try { const s = b.transaction('p', 'readwrite').objectStore('p'); s.put({ k, t: Date.now(), capas }); const l = await pide(s.getAll()); if (l?.length > MAX) l.sort((a, z) => a.t - z.t).slice(0, l.length - MAX).forEach(x => s.delete(x.k)); } catch { /* sin espacio: se vuelve a pintar */ }
}
onmessage = async ({ data: t }) => {
  const manda = (n, bm, z) => postMessage({ id: t.id, n, bm, z }, bm ? [bm] : []);
  try {
    const g = t.tipo === 'capas' && await lee(t.clave);
    if (g) { for (const c of g.capas) { if (c.n === 'listo' || c.n === 'fin') manda(c.n); else manda(c.n, await createImageBitmap(c.b), c.z); } return; }
    const copias = [];
    await hazTrabajo(t, async (n, c, z) => { if (c && t.guardar) copias.push(c.convertToBlob().then(b => ({ n, b, z }))); else if (!c) copias.push({ n }); manda(n, c && await createImageBitmap(c), z); });
    if (t.tipo !== 'capas') manda('fin'); else if (t.guardar) escribe(t.clave, await Promise.all(copias));
  } catch (e) { postMessage({ id: t.id, n: 'error', m: String(e?.message || e) }); }
};
