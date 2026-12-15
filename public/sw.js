const CACHE_NAME = 'eng-school-v1';

// Базовые файлы оболочки приложения
const CORE_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './icon-192.png',
    './icon-512.png',
    './favicon.png',
    './fonts/sprite.svg'
];

// 1. Установка: сохраняем базовые файлы
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
    );
    self.skipWaiting();
});

// 2. Активация: удаляем старые версии кэша (если сменили v1 на v2)
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keys) =>
            Promise.all(
                keys
                    .filter((key) => key !== CACHE_NAME)
                    .map((key) => caches.delete(key))
            )
        )
    );
    self.clients.claim();
});

// 3. Перехват запросов: сначала сеть, при сбое — кэш (запросы к Supabase не трогаем)
self.addEventListener('fetch', (event) => {
    const { request } = event;

    // Игнорируем POST/PATCH/DELETE и любые запросы к базе данных Supabase
    if (request.method !== 'GET' || request.url.includes('supabase.co')) {
        return;
    }

    event.respondWith(
        fetch(request)
            .then((networkResponse) => {
                // Если ответ успешный — обновляем его копию в кэше
                if (networkResponse && networkResponse.status === 200) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(request, responseClone);
                    });
                }
                return networkResponse;
            })
            .catch(() => {
                // Если сети нет или она зависла — достаём из кэша
                return caches.match(request);
            })
    );
});
