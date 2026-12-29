// Hors réseau, dans le magasin : le réseau d'abord, sinon la dernière page vue.
const CACHE = 'cocktail-1'
const WAIT = 4000

/** Dès la première visite : la page et ses fichiers. */
const keep = async () => {
  const cache = await caches.open(CACHE)
  const page = await fetch('./', { cache: 'no-cache' })
  const files = [...(await page.clone().text()).matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1])
  await cache.put(new URL('./', location.href), page)
  await cache.addAll(files)
}

self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(keep())
})
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()))
self.addEventListener('fetch', (e) => {
  const { request } = e
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  const fresh = fetch(request).then(async (answer) => {
    if (answer.ok) await (await caches.open(CACHE)).put(request, answer.clone())
    return answer
  })
  const saved = () => caches.match(request, { ignoreVary: true })
  const late = new Promise((done) => setTimeout(done, WAIT)).then(saved).then((answer) => answer ?? fresh)
  e.respondWith(Promise.race([fresh, late]).catch(async () => (await saved()) ?? Response.error()))
  e.waitUntil(fresh.catch(() => undefined))
})
