      // sw.js di github

const CACHE_NAME = 'rekap-kuliner-v2'; // Versi dinaikkan agar cache lama terhapus
const ASSETS = [
  './',
  './index.html'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => {
    return Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  if (e.request.url.startsWith('chrome-extension') || e.request.url.includes('script.google.com')) return;

  // Jika yang diminta adalah halaman HTML (navigasi), ambil dari internet dulu (Network-First)
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request).then(response => {
        return caches.open(CACHE_NAME).then(cache => {
          cache.put(e.request, response.clone());
          return response;
        });
      }).catch(() => {
        return caches.match('./index.html'); // Fallback ke cache jika offline
      })
    );
    return;
  }

  // Untuk file lain (CSS, JS, Gambar), gunakan Cache-First
  e.respondWith(
    caches.match(e.request).then((res) => {
      return res || fetch(e.request);
    })
  );
});
