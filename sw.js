const CACHE_NAME = 'urban-teen-v1';
const ASSETS = [
    'index.html',
    'catalog.html',
    'about.html',
    'contacts.html',
    'style.css',
    'catalog.css',
    'about.css',
    'contacts.css',
    'script.js',
    'manifest.json'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('SW: Кеширование файлов');
                return cache.addAll(ASSETS);
            })
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys.filter(key => key !== CACHE_NAME)
                    .map(key => caches.delete(key))
            );
        }).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(cachedResponse => {
                if (cachedResponse) {
                    fetch(event.request)
                        .then(networkResponse => {
                            caches.open(CACHE_NAME)
                                .then(cache => {
                                    cache.put(event.request, networkResponse);
                                });
                        })
                        .catch(() => {});
                    return cachedResponse;
                }
                return fetch(event.request)
                    .then(networkResponse => {
                        const responseClone = networkResponse.clone();
                        caches.open(CACHE_NAME)
                            .then(cache => {
                                cache.put(event.request, responseClone);
                            });
                        return networkResponse;
                    })
                    .catch(() => {
                        return new Response('Ой, что-то пошло не так', {
                            status: 404,
                            statusText: 'Not Found'
                        });
                    });
            })
    );
});