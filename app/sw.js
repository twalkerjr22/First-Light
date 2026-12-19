// First Light service worker: keeps the game's files on the device so it opens fast and works offline
const V = 'first-light-__VERSION__', OWN = ['./', 'manifest.json', 'icon-192.png', 'icon-180.png', 'sky_rgb.png', 'sky_e.png', 'soldier.json', 'dirt_color.jpg', 'dirt_normal.jpg'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(V).then(c => c.addAll(OWN)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return; const u = new URL(r.url), own = u.origin === location.origin, lib = u.hostname === 'cdn.jsdelivr.net' || u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (!own && !lib) return;
  const keep = x => { if (x && (x.ok || x.type === 'opaque')) { const c = x.clone(); caches.open(V).then(k => k.put(r, c)); } return x; };
  if (own && (r.mode === 'navigate' || u.pathname.endsWith('/') || u.pathname.endsWith('index.html'))) e.respondWith(fetch(r).then(keep).catch(() => caches.match(r).then(m => m || caches.match('./'))));   // the page itself: newest when online
  else e.respondWith(caches.match(r).then(m => m || fetch(r).then(keep)));   // everything else: from the device once it has been fetched
});
