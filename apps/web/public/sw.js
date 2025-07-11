const CACHE_NAME = 'financial-tools-v1';
const OFFLINE_URL = '/offline';

// Files to cache for offline functionality
const ESSENTIAL_CACHE_FILES = [
    '/',
    '/offline',
    '/manifest.json',
    '/icons/icon-192x192.png',
    '/icons/icon-512x512.png',
];

// Cache strategies
const CACHE_STRATEGIES = {
    // Cache first for static assets
    CACHE_FIRST: 'cache-first',
    // Network first for dynamic content
    NETWORK_FIRST: 'network-first',
    // Stale while revalidate for API calls
    STALE_WHILE_REVALIDATE: 'stale-while-revalidate',
};

// Install event - cache essential files
self.addEventListener('install', (event) => {
    console.log('Service Worker installing...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('Caching essential files');
                return cache.addAll(ESSENTIAL_CACHE_FILES);
            })
            .then(() => {
                console.log('Service Worker installed successfully');
                return self.skipWaiting();
            })
            .catch((error) => {
                console.error('Service Worker installation failed:', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('Service Worker activating...');
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames
                        .filter((cacheName) => cacheName !== CACHE_NAME)
                        .map((cacheName) => {
                            console.log('Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        })
                );
            })
            .then(() => {
                console.log('Service Worker activated successfully');
                return self.clients.claim();
            })
            .catch((error) => {
                console.error('Service Worker activation failed:', error);
            })
    );
});

// Fetch event - handle network requests
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip cross-origin requests
    if (url.origin !== location.origin) {
        return;
    }

    // Handle different request types
    if (request.method === 'GET') {
        event.respondWith(handleGetRequest(request));
    }
});

// Handle GET requests with different caching strategies
async function handleGetRequest(request) {
    const url = new URL(request.url);
    const pathname = url.pathname;

    try {
        // Static assets - cache first
        if (isStaticAsset(pathname)) {
            return await cacheFirstStrategy(request);
        }

        // API calls - stale while revalidate
        if (pathname.startsWith('/api/')) {
            return await staleWhileRevalidateStrategy(request);
        }

        // HTML pages - network first with offline fallback
        if (pathname.endsWith('/') || pathname.endsWith('.html') || isPageRoute(pathname)) {
            return await networkFirstStrategy(request);
        }

        // Default - network first
        return await networkFirstStrategy(request);
    } catch (error) {
        console.error('Fetch error:', error);

        // Return offline page for navigation requests
        if (request.mode === 'navigate') {
            return await getOfflinePage();
        }

        throw error;
    }
}

// Cache first strategy
async function cacheFirstStrategy(request) {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(request);

    if (cachedResponse) {
        return cachedResponse;
    }

    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            await cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (error) {
        console.error('Network request failed:', error);
        throw error;
    }
}

// Network first strategy
async function networkFirstStrategy(request) {
    try {
        const networkResponse = await fetch(request);
        if (networkResponse.ok) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    } catch (error) {
        console.error('Network request failed, trying cache:', error);
        const cache = await caches.open(CACHE_NAME);
        const cachedResponse = await cache.match(request);

        if (cachedResponse) {
            return cachedResponse;
        }

        // Return offline page for navigation requests
        if (request.mode === 'navigate') {
            return await getOfflinePage();
        }

        throw error;
    }
}

// Stale while revalidate strategy
async function staleWhileRevalidateStrategy(request) {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(request);

    // Start network request (don't await)
    const networkPromise = fetch(request).then(async (networkResponse) => {
        if (networkResponse.ok) {
            await cache.put(request, networkResponse.clone());
        }
        return networkResponse;
    }).catch((error) => {
        console.error('Background network request failed:', error);
    });

    // Return cached response immediately if available
    if (cachedResponse) {
        return cachedResponse;
    }

    // If no cached response, wait for network
    return await networkPromise;
}

// Get offline page
async function getOfflinePage() {
    const cache = await caches.open(CACHE_NAME);
    const offlineResponse = await cache.match(OFFLINE_URL);

    if (offlineResponse) {
        return offlineResponse;
    }

    // Fallback offline response
    return new Response(
        `
    <!DOCTYPE html>
    <html>
      <head>
        <title>Offline - FinHatch</title>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            margin: 0;
            padding: 20px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-align: center;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
          }
          .container {
            max-width: 400px;
            padding: 40px;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 20px;
            backdrop-filter: blur(10px);
          }
          h1 { margin-bottom: 20px; }
          p { margin-bottom: 30px; opacity: 0.9; }
          button {
            background: #8b5cf6;
            color: white;
            border: none;
            padding: 15px 30px;
            border-radius: 10px;
            font-size: 16px;
            cursor: pointer;
            transition: all 0.3s ease;
          }
          button:hover { background: #7c3aed; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>📱 You're Offline</h1>
          <p>Don't worry! You can still use FinHatch when you're back online.</p>
          <button onclick="window.location.reload()">Try Again</button>
        </div>
      </body>
    </html>
    `,
        {
            headers: { 'Content-Type': 'text/html' },
        }
    );
}

// Helper functions
function isStaticAsset(pathname) {
    return pathname.match(/\.(js|css|png|jpg|jpeg|gif|svg|ico|woff|woff2|ttf|eot)$/i);
}

function isPageRoute(pathname) {
    const pageRoutes = [
        '/emi-calculator',
        '/budget-tracker',
        '/auth/login',
        '/auth/signup',
        '/dashboard',
        '/settings',
    ];
    return pageRoutes.some(route => pathname.startsWith(route));
}

// Background sync for form submissions
self.addEventListener('sync', (event) => {
    if (event.tag === 'background-sync') {
        event.waitUntil(doBackgroundSync());
    }
});

async function doBackgroundSync() {
    try {
        // Handle queued form submissions when back online
        const queuedData = await getQueuedData();
        if (queuedData.length > 0) {
            for (const data of queuedData) {
                await submitQueuedData(data);
            }
            await clearQueuedData();
        }
    } catch (error) {
        console.error('Background sync failed:', error);
    }
}

// Push notifications
self.addEventListener('push', (event) => {
    if (event.data) {
        const data = event.data.json();
        const options = {
            body: data.body,
            icon: '/icons/icon-192x192.png',
            badge: '/icons/icon-72x72.png',
            vibrate: [100, 50, 100],
            data: data.data,
            actions: [
                {
                    action: 'view',
                    title: 'View',
                    icon: '/icons/action-view.png'
                },
                {
                    action: 'dismiss',
                    title: 'Dismiss',
                    icon: '/icons/action-dismiss.png'
                }
            ]
        };

        event.waitUntil(
            self.registration.showNotification(data.title, options)
        );
    }
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'view') {
        event.waitUntil(
            clients.openWindow(event.notification.data.url || '/')
        );
    }
});

// Utility functions for queued data (you might want to implement these with IndexedDB)
async function getQueuedData() {
    // Implementation for getting queued data from IndexedDB
    return [];
}

async function submitQueuedData(data) {
    // Implementation for submitting queued data
    return Promise.resolve();
}

async function clearQueuedData() {
    // Implementation for clearing queued data
    return Promise.resolve();
}
