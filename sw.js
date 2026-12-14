// Service worker para las direcciones viejas de la app (frigurso.vercel.app y
// fernandoanzisi.github.io/frigurso-footgolf/), que ahora redirigen a Firebase Hosting.
// Las apps instaladas desde ahí tienen un SW que les sirve la página desde caché;
// éste lo reemplaza, borra esos caches, se da de baja y lleva cada ventana a la dirección nueva.
// Solo toca caches "frigurso-v*": en github.io el origen es compartido con otras apps.
const NUEVA = 'https://frigurso-footgolf.web.app/'

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    await self.clients.claim()
    for (const k of await caches.keys()) if (k.startsWith('frigurso-v')) await caches.delete(k)
    const ventanas = await self.clients.matchAll({ type: 'window' })
    await self.registration.unregister()
    await Promise.all(ventanas.map(c => {
      const u = new URL(c.url)
      return c.navigate(NUEVA + u.search + u.hash).catch(() => {})
    }))
  })())
})
