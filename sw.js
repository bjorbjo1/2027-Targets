// Network first, so updates show up straight away; cache is the offline fallback.
const PREFIX = '2027-targets-';
const CACHE = PREFIX + 'v4';
const ASSETS = ['./', 'plan.js', 'backup.js', 'history.js', 'cheer.js', 'manifest.json', 'icon-180.png', 'icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  // Caches are shared with other apps on the same address: only clear our own.
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) {
      const copy = r.clone();
      e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy)));
    }
    return r;
  }).catch(async () => (await caches.match(e.request)) || Response.error()));
});
