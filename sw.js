/* The Watchlist - recovery worker
   This version exists for one job: to get a phone that is stuck on a cached
   page opening again. It installs itself at once, takes over every open page,
   deletes every cache the app has ever made, and from then on asks the network
   for the page first, so a bad copy cannot be served again. It deliberately
   does not depend on any of the app's own code.
   Offline use comes back with the next normal version. */
const V = 'watchlist-v42-recovery';

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map(k => caches.delete(k)));
    } catch (e) {}
    try { await self.clients.claim(); } catch (e) {}
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const isPage = req.mode === 'navigate' || req.destination === 'document';
  event.respondWith((async () => {
    try {
      const fresh = await fetch(req, isPage ? { cache: 'no-store' } : {});
      return fresh;
    } catch (e) {
      try {
        const hit = await caches.match(req);
        if (hit) return hit;
      } catch (x) {}
      if (isPage) return new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#0f0e0c;color:#f4e9d8;font:16px system-ui;padding:32px">The Watchlist could not reach the network. Close this and open the app again when you are back online.</body>', { headers: { 'content-type': 'text/html; charset=utf-8' } });
      return Response.error();
    }
  })());
});
