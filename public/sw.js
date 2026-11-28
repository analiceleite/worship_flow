const CACHE_NAME = 'worship-flow-v5'

// WF-49: `/` virou a página pública de apresentação, então nunca serve de fallback offline.
// HTML de navegação não é cacheado; sem rede, mostramos uma página offline própria.
function offlinePage() {
  const html = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width,initial-scale=1"><title>Sem conexão · Worship Flow</title>'
    + '<style>body{font-family:system-ui,sans-serif;display:grid;place-items:center;min-height:100dvh;margin:0;padding:24px;'
    + 'background:#1c1c1e;color:#f5f5f5;text-align:center}button{margin-top:16px;min-height:44px;padding:0 20px;'
    + 'border-radius:10px;border:0;font:inherit;cursor:pointer}</style></head><body><main>'
    + '<h1>Sem conexão</h1><p>Verifique sua internet e tente novamente.</p>'
    + '<button type="button" onclick="location.reload()">Tentar novamente</button></main></body></html>'
  return new Response(html, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } })
}

// Antes os fallbacks eram encadeados com `||` sobre a Promise do cache. Como uma Promise é
// sempre truthy, os fallbacks seguintes nunca rodavam; agora encadeiam com `.then`.
function cachedOrNetworkError(request) {
  return caches.match(request).then((cached) => cached || new Response('Network error', { status: 503 }))
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([
        '/manifest.webmanifest',
        '/logo.jpg',
        '/logo-192.jpg',
        '/logo-512.jpg',
        '/logo-192.png',
        '/logo-512.png'
      ])
    })
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') {
    return
  }

  const url = new URL(event.request.url)

  if (url.origin !== self.location.origin) {
    return
  }

  // APIs autenticadas e dinâmicas não passam pelo service worker
  if (url.pathname.startsWith('/api/')) {
    return
  }

  if (url.pathname.startsWith('/_next/') || url.pathname === '/sw.js') {
    event.respondWith(
      fetch(event.request).catch(() => cachedOrNetworkError(event.request))
    )
    return
  }

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => offlinePage())
    )
    return
  }

  const shouldCacheAsset =
    event.request.destination === 'image' ||
    event.request.destination === 'font' ||
    url.pathname.endsWith('.webmanifest') ||
    url.pathname.endsWith('.jpg') ||
    url.pathname.endsWith('.jpeg') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.svg')

  if (!shouldCacheAsset) {
    event.respondWith(
      fetch(event.request).catch(() => cachedOrNetworkError(event.request))
    )
    return
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse
      }

      return fetch(event.request)
        .then((networkResponse) => {
          const responseToCache = networkResponse.clone()
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache)
          })
          return networkResponse
        })
        .catch(() => Response.error())
    })
  )
})
