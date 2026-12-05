// Service worker: katalog ve sayfa her zaman önce internetten alınır, internet yoksa son kopya kullanılır.
// CACHE_NAME her yayında program tarafından otomatik artırılır (yer tutucu).
const CACHE_NAME = 'katalog-20261205184215750';

self.addEventListener('install', (e) => { self.skipWaiting(); });

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((adlar) => Promise.all(adlar.filter((a) => a !== CACHE_NAME).map((a) => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const istek = e.request;
  if (istek.method !== 'GET' || !istek.url.startsWith(self.location.origin)) return;
  const foto = istek.url.includes('/foto/');
  if (foto) {
    // Fotoğraflar adı içeriğe bağlı olduğu için önce önbellek
    e.respondWith(caches.match(istek).then((c) => c || fetch(istek).then((r) => {
      const kopya = r.clone();
      caches.open(CACHE_NAME).then((k) => k.put(istek, kopya));
      return r;
    })));
    return;
  }
  e.respondWith(
    fetch(istek, { cache: 'no-cache' }).then((r) => {
      const kopya = r.clone();
      caches.open(CACHE_NAME).then((k) => k.put(istek, kopya));
      return r;
    }).catch(() => caches.match(istek))
  );
});
