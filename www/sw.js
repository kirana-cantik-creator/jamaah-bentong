/* Service worker: web tetap bisa dibuka tanpa internet.
   Strategi: ambil dari internet dulu (selalu versi terbaru), kalau gagal pakai salinan tersimpan. */
self.window = self;
importScripts('version.js');
const NAMA = 'jb-' + self.APP_VERSION;
const AWAL = ['./', 'index.html', 'style.css', 'version.js', 'data.js', 'config.js', 'dalil.js', 'doa.js', 'sholat.js', 'qr.js', 'core.js', 'pages.js',
  'logo.jpg', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/amiri-arabic-400-normal.woff2', 'fonts/amiri-arabic-700-normal.woff2'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(NAMA).then(c => Promise.all(AWAL.map(u => c.add(new Request(u, { cache: 'reload' })).catch(() => { })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('jb-') && x !== NAMA).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const res = await fetch(new Request(r, { cache: 'no-cache' }));
      if (res && res.ok) { const c = await caches.open(NAMA); c.put(r, res.clone()); }
      return res;
    } catch (err) {
      const c = await caches.match(r, { ignoreSearch: true });
      if (c) return c;
      if (r.mode === 'navigate') { const i = await caches.match('index.html'); if (i) return i; }
      throw err;
    }
  })());
});
