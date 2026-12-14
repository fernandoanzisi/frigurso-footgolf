const CACHE = 'frigurso-v1797209968'
// Rutas relativas a donde vive el SW: en GitHub Pages la app está en /frigurso-footgolf/, no en la raíz.
const BASE = new URL('./', self.location).pathname
const PRECACHE = ['./', './index.html', './icon-192.png', './icon-512.png', './manifest.json', 'https://cdn.jsdelivr.net/npm/remixicon@4.3.0/fonts/remixicon.css', 'https://cdn.jsdelivr.net/npm/remixicon@4.3.0/fonts/remixicon.woff2']

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      Promise.all(PRECACHE.map(url => c.add(url).catch(() => {})))
    ).then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      // En github.io el origen es compartido con las otras apps de la cuenta: borrar solo los caches propios.
      keys.filter(k => k.startsWith('frigurso-v') && k !== CACHE).map(k => caches.delete(k))
    )).then(() => self.clients.claim())
  )
})

self.addEventListener('message', e => {
  if (e.data?.type === 'SKIP_WAITING') self.skipWaiting()
})

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return

  if (e.request.url.includes('supabase') || e.request.url.includes('open-meteo') || e.request.url.includes('nominatim')) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)))
    return
  }

  const url = new URL(e.request.url)
  if (url.pathname === BASE || url.pathname === BASE + 'index.html') {
    e.respondWith(
      fetch(e.request).then(res => {
        const clone = res.clone()
        caches.open(CACHE).then(c => c.put(e.request, clone))
        return res
      }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    )
    return
  }

  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request).then(res => {
      const clone = res.clone()
      caches.open(CACHE).then(c => c.put(e.request, clone))
      return res
    }).catch(() => caches.match(BASE)))
  )
})
