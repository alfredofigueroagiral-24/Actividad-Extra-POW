/* ==========================================================================
   --- SERVICE WORKER (sw.js) ---
   Manejo de caché, modo Offline y sincronización de pedidos en cola
   ========================================================================== */

const CACHE_NAME = 'cloth-store-v3';
const ASSETS_TO_CACHE = [
    './',
    './index.html',
    './css/styles.css',
    './js/app.js',
    './js/models/StorageModel.js',
    './js/models/UserModel.js',
    './js/models/CartModel.js',
    './js/models/ProductModel.js',
    './js/controllers/AuthController.js',
    './js/controllers/LandingController.js',
    './js/controllers/CatalogController.js',
    './js/controllers/CartController.js',
    './js/controllers/AdminController.js',
    './js/controllers/CheckoutController.js',
    './js/views/AuthView.js',
    './js/views/LandingView.js',
    './js/views/CatalogView.js',
    './js/views/CartView.js',
    './js/views/AdminView.js',
    './js/views/CheckoutView.js',
    'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;700&family=Poppins:wght@400;600;700;800&display=swap',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// --- INSTALACIÓN: Pre-cachear todos los assets ---
self.addEventListener('install', (event) => {
    console.log('[SW] Instalando y pre-cacheando assets...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(ASSETS_TO_CACHE))
            .then(() => {
                console.log('[SW] Assets cacheados. Activando inmediatamente.');
                return self.skipWaiting();
            })
            .catch(err => console.error('[SW] Error al cachear:', err))
    );
});

// --- ACTIVACIÓN: Limpiar cachés obsoletas ---
self.addEventListener('activate', (event) => {
    console.log('[SW] Activado. Limpiando cachés antiguas...');
    event.waitUntil(
        caches.keys().then(keys => {
            return Promise.all(
                keys
                    .filter(key => key !== CACHE_NAME)
                    .map(key => {
                        console.log('[SW] Eliminando caché antigua:', key);
                        return caches.delete(key);
                    })
            );
        }).then(() => self.clients.claim())
    );
});

// --- FETCH: Estrategia Cache First (con fallback a red) ---
self.addEventListener('fetch', (event) => {
    // Ignorar peticiones que no sean GET
    if (event.request.method !== 'GET') return;

    // Para la API externa (FakeStore), usar Network First
    if (event.request.url.includes('fakestoreapi.com')) {
        event.respondWith(
            fetch(event.request)
                .then(response => {
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
                    return response;
                })
                .catch(() => caches.match(event.request))
        );
        return;
    }

    // Para los demás assets: Cache First → Red → Fallback offline
    event.respondWith(
        caches.match(event.request).then(cachedResponse => {
            if (cachedResponse) {
                return cachedResponse;
            }
            return fetch(event.request)
                .then(response => {
                    if (!response || response.status !== 200 || response.type === 'opaque') {
                        return response;
                    }
                    const clone = response.clone();
                    caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
                    return response;
                })
                .catch(() => {
                    // Fallback: Devolver index.html para rutas SPA
                    if (event.request.headers.get('accept')?.includes('text/html')) {
                        return caches.match('./index.html');
                    }
                });
        })
    );
});

// --- BACKGROUND SYNC: Sincronizar órdenes offline ---
self.addEventListener('sync', (event) => {
    if (event.tag === 'sync-offline-orders') {
        console.log('[SW] Sincronizando órdenes offline...');
        event.waitUntil(syncOfflineOrders());
    }
});

async function syncOfflineOrders() {
    // La sincronización real se maneja en CartController._syncOfflineQueue()
    // Este evento le notifica a todos los clientes abiertos
    const clients = await self.clients.matchAll({ includeUncontrolled: true });
    clients.forEach(client => {
        client.postMessage({ type: 'SYNC_OFFLINE_ORDERS' });
    });
}
