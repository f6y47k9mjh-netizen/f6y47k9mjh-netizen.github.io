// Keeps a copy of Jarvis for when the network is away, and shows its notifications.
const KEPT = 'jarvis-1', PAGE = './';
self.addEventListener('install', (e) => e.waitUntil(caches.open(KEPT).then((c) => c.addAll([PAGE, 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'])).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k !== KEPT).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
// The network first, so that an update shows at once; the copy when it does not answer.
self.addEventListener('fetch', (e) => {
  const { request } = e, name = request.mode === 'navigate' ? PAGE : request;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith(fetch(request).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(KEPT).then((c) => c.put(name, copy))); }
    return r;
  }, () => caches.match(name).then((r) => r ?? Response.error())));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(([page]) => (page ? page.focus() : self.clients.openWindow(PAGE))));
});
