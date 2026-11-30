const V = 'smartcap-v4', KEEP = [V, 'ext'];

// Install: precache the app shell
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(['./', 'index.html', 'manifest.json', 'icons/icon-192.png', 'icons/icon-512.png'])));
  self.skipWaiting();
});

// Activate: drop old caches
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => !KEEP.includes(x)).map(x => caches.delete(x)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // Open Food Facts (API + photos) and the scanner library: network-first, fall back to last copy
  if (u.hostname.endsWith('openfoodfacts.org') || u.hostname === 'cdn.jsdelivr.net')
    return e.respondWith(fetch(r).then(x => { const c = x.clone(); caches.open('ext').then(h => h.put(r, c)); return x; }).catch(() => caches.match(r)));
  if (u.origin !== location.origin) return;
  // App shell: network-first for pages (fresh updates), cache-first for static files
  e.respondWith(r.mode === 'navigate'
    ? fetch(r).catch(() => caches.match('index.html'))
    : caches.match(r).then(m => m || fetch(r)));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => l[0] ? l[0].focus() : clients.openWindow('./')));
});
