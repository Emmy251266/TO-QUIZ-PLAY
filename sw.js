const CACHE_NAME = 'to-quiz-player-v7';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './profile.html',
  './waiting.html',
  './play.html',
  './assets/js/flow.js',
  './config.js',
  './manifest.json',
  './assets/css/fonts.css',
  './assets/css/tailwind.css',
  './assets/fonts/font-3.woff2',
  './assets/fonts/font-6.woff2',
  './assets/fonts/font-8.woff2',
  './assets/js/supabase.min.js',
  './assets/logos/to-badge-black-on-yellow-gold.png',
  './assets/logos/to-name-gold.png',
  './assets/images/bg_mobile.svg',
  './assets/images/avatar_lion.svg',
  './assets/images/avatar_fox.svg',
  './assets/images/avatar_bot.svg',
  './assets/images/avatar_owl.svg',
  './assets/images/avatar_cat.svg',
  './assets/images/avatar_bear.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  if (req.url.includes('supabase.co') || req.url.includes('/rest/v1/') || req.url.includes('/realtime/v1/')) {
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && res.status === 200 && req.url.startsWith(self.location.origin)) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
        }
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
