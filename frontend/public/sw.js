// This application registers no service worker. Another app served from the same origin (for example localhost:3000) may have
// left one behind, and it keeps answering with its cached shell. Browsers re-fetch a registered worker script, so serving this
// one at the usual address makes the stale worker replace itself with a worker that clears its caches and unregisters.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) await caches.delete(key);
    await self.registration.unregister();
    for (const client of await self.clients.matchAll({ type: 'window' })) client.navigate(client.url);
  })());
});
