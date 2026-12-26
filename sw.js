// Deja la app disponible sin conexión: primero la red, y si no hay, lo guardado. Sube el número al publicar cambios.
const CACHE = 'lyteros-11';
const ARCHIVOS = ['index.html', 'css/app.css', 'manifest.webmanifest', 'iconos/icono-192.png', 'iconos/icono-512.png', ...['megapoli', 'capstalia', 'kastedely', 'viflos', 'dawar', 'devise', 'siklain', 'phada'].map(f => `escenas/${f}.webp`), ...['daga', 'espada', 'hacha', 'maza', 'lanza', 'baston', 'stalamina', 'arco', 'ballesta', 'revolver', 'rifle', 'escopeta'].map(f => `armas/${f}.webp`),
  ...['datos', 'taller', 'pincel', 'cuerpo', 'rostro', 'razas', 'pintor', 'pintor-worker', 'avatar', 'escenas', 'dados', 'reglas', 'objetos', 'almacen', 'guia', 'app'].map(f => `js/${f}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('lyteros-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  // los archivos propios siempre se revalidan, para no mezclar versiones tras una actualización
  const propio = new URL(e.request.url).origin === location.origin;
  e.respondWith(fetch(e.request, propio ? { cache: 'no-cache' } : undefined).then(r => {
    if (r.ok || r.type === 'opaque') { const copia = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copia))); }
    return r;
  }).catch(async () => {
    // solo lo guardado por esta app: en el mismo sitio puede haber otras
    const c = await caches.open(CACHE), r = await c.match(e.request, { ignoreSearch: true });
    return r || (e.request.mode === 'navigate' && await c.match('index.html')) || Response.error();
  }));
});
