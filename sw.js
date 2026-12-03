      // sw.js di github
      
const CACHE_NAME = 'rekap-kuliner-v1';
// Hanya cache file milik kita sendiri untuk menghindari blokir CORS dari CDN luar
const ASSETS = [
  './',
  './index.html'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => {
    return Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)));
  }));
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  // Jangan ganggu request ke ekstensi browser atau API eksternal
  if (e.request.url.startsWith('chrome-extension') || e.request.url.includes('script.google.com')) return;

  e.respondWith(
    caches.match(e.request).then((res) => {
      // Jika ada di cache, pakai itu
      if (res) return res;
      
      // Jika tidak ada, ambil dari internet
      return fetch(e.request).then(response => {
        // (Opsional) Simpan file yang berhasil didownload ke cache
        return response;
      }).catch(() => {
        // Jika offline total, tampilkan index.html
        return caches.match('./index.html');
      });
    })
  );
});
