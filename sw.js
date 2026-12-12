// Guarda la app en el celular para abrirla sin internet.
// Con internet siempre trae la última versión publicada en GitHub; sin señal usa la copia guardada.
const CACHE = 'riego-v2';
const ARCHIVOS = ['./', './index.html', './manifest.webmanifest', './icono-192.png', './icono-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Pide a la red con un tiempo máximo; si no responde a tiempo (señal débil en campo), usa la copia guardada
function redPrimero(req, ms) {
  return caches.open(CACHE).then(c => new Promise(resolve => {
    let listo = false;
    const desdeCache = () => c.match(req, { ignoreSearch: true }).then(r => r || c.match('./index.html'));
    const t = setTimeout(() => { if (!listo) { listo = true; desdeCache().then(resolve); } }, ms);
    fetch(req, { cache: 'no-store' }).then(r => {
      if (r.ok) c.put(req, r.clone());
      if (!listo) { listo = true; clearTimeout(t); resolve(r); }
    }).catch(() => { if (!listo) { listo = true; clearTimeout(t); desdeCache().then(resolve); } });
  }));
}

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;   // Google Sheets va directo a la red
  const esPagina = e.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html');
  if (esPagina) { e.respondWith(redPrimero(e.request, 4000)); return; }
  // Íconos y manifiesto: lo guardado y se actualiza en segundo plano
  e.respondWith(caches.open(CACHE).then(async c => {
    const guardado = await c.match(e.request, { ignoreSearch: true });
    const red = fetch(e.request).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(() => guardado);
    return guardado || red;
  }));
});
