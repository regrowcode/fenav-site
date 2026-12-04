const CACHE_NAME = 'efma-campus-v1';

self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) =>
            cache.addAll(['/efma/']).catch(() => {})
        )
    );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
        )
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;

    const url = new URL(req.url);
    // Solo cachear recursos estáticos del tema y navegación /efma/*
    const isEfmaAsset =
        url.pathname.startsWith('/efma') ||
        url.pathname.includes('/wp-content/themes/tailpress/dist/');

    if (!isEfmaAsset) return;

    event.respondWith(
        fetch(req)
            .then((res) => {
                if (res && res.status === 200) {
                    const clone = res.clone();
                    caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
                }
                return res;
            })
            .catch(() => caches.match(req).then((cached) => cached || caches.match('/efma/')))
    );
});
