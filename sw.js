/* The Watchlist - offline cache
   v40: a swipe follows the finger from its first pixel, the page arriving is
   always shown from its own top line, and the neighbours are kept to one
   screenful each so a slow phone has less to paint and to hold in memory.
   v39: a swipe slides the next page in from the edge the whole way, drawn ahead
   of time, so nothing is redrawn between the finger and the settle.
   v38: the tab strip is placed instantly, so a theme change cannot leave it half
   scrolled. v37: the tab strip shows its first tabs again when the active tab is one of
   them. v36: a page pan is always settled, so the list can never be left shifted
   sideways, swiping between pages works again, the picture swipe settles itself
   and the tab strip no longer cuts the first tabs off. v33: the cushion is
   topped back up whenever the app comes back to the front.
   v32: back keeps two entries above the app, so a press can never land on the
   entry the app was opened on. v31: back with nothing open goes home to the
   Watched list. v30: back never leaves the app, at any level. v29: pictures are
   picked and saved in one tap. v28: the app opens from the phone's own copy
   first and updates itself in the background. */
const V = 'watchlist-v40';
const PAGE = './index.html';
const SHELL = [
  PAGE,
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
    // Only throw the old copy away once the new one is really on the phone.
    // v27 deleted it either way, which could leave the app with no page at all.
    let haveNew = false;
    try {
      const c = await caches.open(V);
      haveNew = !!(await c.match(PAGE));
    } catch (_) {}
    if (haveNew) {
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)));
    }
    await self.clients.claim();
  })());
});

async function cachedPage() {
  try {
    const c = await caches.open(V);
    const hit = (await c.match(PAGE)) || (await c.match('./'));
    if (hit) return hit;
  } catch (_) {}
  try {
    return (await caches.match(PAGE)) || (await caches.match('./')) || null;
  } catch (_) { return null; }
}

/* Fetch a fresh copy and keep it for next time. Never awaited by the page. */
function refresh(url) {
  let ctrl = null, timer = 0;
  try { ctrl = new AbortController(); timer = setTimeout(() => ctrl.abort(), 20000); } catch (_) {}
  return fetch(new Request(url, {
    cache: 'reload',
    credentials: 'same-origin',
    signal: ctrl ? ctrl.signal : undefined
  })).then(async res => {
    if (timer) clearTimeout(timer);
    if (res && res.ok) {
      try { const c = await caches.open(V); await c.put(PAGE, res.clone()); } catch (_) {}
    }
    return res;
  }).catch(() => { if (timer) clearTimeout(timer); return null; });
}

/* Last resort: a page that can fix itself, never a blank screen. */
function retryPage() {
  const html = '<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">' +
    '<meta name="theme-color" content="#0f0e0c"><title>The Watchlist</title></head>' +
    '<body style="margin:0;min-height:100vh;display:flex;flex-direction:column;align-items:center;' +
    'justify-content:center;gap:14px;padding:28px;box-sizing:border-box;text-align:center;' +
    'background:#0f0e0c;color:#ece5d6;font:400 15px/1.5 system-ui,sans-serif">' +
    '<div style="font:600 26px/1.2 Georgia,serif;color:#d4af5f">The Watchlist</div>' +
    '<div style="max-width:30ch;color:#b3a794">Your list is safe on this phone. The app just could not load its page.</div>' +
    '<button onclick="location.reload()" style="min-height:46px;padding:0 26px;border:1px solid #d4af5f;' +
    'border-radius:12px;background:#d4af5f;color:#0f0e0c;font:600 15px system-ui,sans-serif">Try again</button>' +
    '<script>setTimeout(function(){location.reload()},4000)<\/script></body></html>';
  return new Response(html, {
    status: 200,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' }
  });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Same origin: the app itself.
  if (url.origin === location.origin) {
    const base = new URL(self.registration.scope).pathname;
    const isShell = url.pathname === base || url.pathname === base + 'index.html';
    if (req.mode === 'navigate' && isShell) {
      e.respondWith((async () => {
        const hit = await cachedPage();
        if (hit) {
          // Show it now; fetch the newest build in the background for next open.
          e.waitUntil(refresh(req.url));
          return hit;
        }
        const net = await refresh(req.url);
        if (net && net.ok) return net;
        return retryPage();
      })());
      return;
    }
    if (req.mode === 'navigate') {
      // Some other page in the app's folder: always straight from the network.
      e.respondWith(fetch(req).catch(() => retryPage()));
      return;
    }
    e.respondWith((async () => {
      const hit = await caches.match(req);
      if (hit) return hit;
      try {
        const net = await fetch(req);
        if (net && net.ok) {
          const c = await caches.open(V);
          c.put(req, net.clone()).catch(() => {});
        }
        return net;
      } catch (_) {
        return new Response('', { status: 504 });
      }
    })());
    return;
  }

  // Web fonts: serve the cached copy, refresh in the background.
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
