/* Eerst het netwerk, zodat updates meteen werken. Zonder verbinding komt alles uit de cache. */
const VOOR = 'eten-en-bewegen-';
const CACHE = VOOR + 'v1';
const BESTANDEN = [
  './',
  'css/app.css',
  'js/app.js',
  'js/gegevens.js',
  'js/profiel.js',
  'js/opslag.js',
  'js/claude.js',
  'data/recepten.json',
  'fonts/figtree-400.woff2',
  'fonts/figtree-600.woff2',
  'fonts/figtree-800.woff2',
  'manifest.json',
  'icon-192.png',
  'icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then(c => c.addAll(BESTANDEN))
      .then(() => self.skipWaiting()),
  );
});

// alleen eigen oude caches opruimen: DiabeFit Pro draait op hetzelfde domein
self.addEventListener('activate', e => {
  e.waitUntil(
    caches
      .keys()
      .then(ks => Promise.all(ks.filter(k => k.startsWith(VOOR) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      try {
        const r = await fetch(e.request);
        if (r.ok) e.waitUntil(cache.put(e.request, r.clone()));
        return r;
      } catch (fout) {
        const r = (await cache.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && (await cache.match('./')));
        if (r) return r;
        throw fout;
      }
    })(),
  );
});
