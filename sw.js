/* The Watchlist - offline cache */
const V = 'watchlist-v25';
const SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-192.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon.png'
];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await Promise.all(SHELL.map(u =>
      c.add(new Request(u, { cache: 'reload' })).catch(() => {})
    ));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Same origin: app shell and icons.
  if (url.origin === location.origin) {
    if (req.mode === 'navigate') {
      e.respondWith((async () => {
        try {
          // Revalidate the page on every open: GitHub Pages caches HTML for ten
          // minutes, which otherwise serves a just-deployed build as the old one.
          const net = await fetch(new Request(req.url, { cache: 'reload', credentials: 'same-origin' }));
          const c = await caches.open(V);
          c.put('./index.html', net.clone());
          return net;
        } catch (_) {
          return (await caches.match('./index.html')) ||
                 (await caches.match('./')) ||
                 new Response('Offline', { status: 503, headers: { 'Content-Type': 'text/plain' } });
        }
      })());
      return;
    }
    e.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      try {
        const net = await fetch(req);
        if (net && net.ok) {
          const c = await caches.open(V);
          c.put(req, net.clone());
        }
        return net;
      } catch (_) {
        return new Response('', { status: 504 });
      }
    })());
    return;
  }

  // Web fonts: serve cached copy, refresh in the background.
  if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith((async () => {
      const hit = await caches.match(req);
      const net = fetch(req).then(res => {
        if (res && (res.ok || res.type === 'opaque')) {
          caches.open(V).then(c => c.put(req, res.clone())).catch(() => {});
        }
        return res;
      }).catch(() => null);
      return hit || (await net) || new Response('', { status: 504 });
    })());
  }
});
