/* The Watchlist - offline cache
   v45: a swipe follows the finger from its first pixel, the page arriving is
   always shown from its own top line, and a neighbour only draws the cards one
   screen can show. v44: the bundled posters move out of the page into their own cached file, so
   the page itself is a fifth of its old size and opens at once. v43: the page is stored only once a whole, complete copy has been fetched, so
   a half-downloaded page can never be served again. A stored copy is shown at
   once (the app opens instantly) and the newest build is fetched behind it.
   v42 was a recovery worker that dropped every cache and went network-first. */
const V = 'watchlist-v45';
const PAGE = './index.html';
const SHELL = [PAGE, './posters.js', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png'];

/* a copy worth keeping: a complete page, not a fragment or an error page */
async function whole(res){
  try{
    if(!res || !res.ok) return null;
    const body = await res.text();
    if(body.length < 20000) return null;
    if(!/<\/html>\s*$/i.test(body)) return null;
    if(body.indexOf('<title>The Watchlist</title>') < 0) return null;
    return body;
  }catch(e){ return null; }
}
async function refreshPage(){
  try{
    const res = await fetch(PAGE, { cache: 'reload' });
    const body = await whole(res);
    if(!body) return false;
    const c = await caches.open(V);
    await c.put(PAGE, new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8' } }));
    return true;
  }catch(e){ return false; }
}
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    self.skipWaiting();
    try{
      const c = await caches.open(V);
      await Promise.all(SHELL.filter(u => u !== PAGE).map(u => fetch(u, { cache: 'reload' }).then(r => r.ok && c.put(u, r)).catch(() => {})));
    }catch(x){}
    await refreshPage();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    try{
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k)));
    }catch(x){}
    try{ await self.clients.claim(); }catch(x){}
  })());
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const base = new URL(self.registration.scope).pathname;
  const isPage = req.mode === 'navigate' && (url.pathname === base || url.pathname === base + 'index.html');
  if (isPage) {
    e.respondWith((async () => {
      let hit = null;
      try{ hit = await caches.match(PAGE); }catch(x){}
      if (hit) { e.waitUntil(refreshPage()); return hit; }
      const fresh = await refreshPage();
      if (fresh) { try{ return await caches.match(PAGE); }catch(x){} }
      try{ const net = await fetch(req); if (net && net.ok) return net; }catch(x){}
      return new Response('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#0f0e0c;color:#f4e9d8;font:16px system-ui;padding:32px">The Watchlist could not load. Check your connection and open the app again.</body>', { headers: { 'content-type': 'text/html; charset=utf-8' } });
    })());
    return;
  }
  e.respondWith((async () => {
    try{
      const hit = await caches.match(req);
      if (hit) { e.waitUntil(fetch(req).then(r => { if (r && r.ok) return caches.open(V).then(c => c.put(req, r)); }).catch(() => {})); return hit; }
    }catch(x){}
    try{
      const net = await fetch(req);
      if (net && net.ok) { try{ const c = await caches.open(V); c.put(req, net.clone()); }catch(x){} }
      return net;
    }catch(x){
      return new Response('', { status: 504 });
    }
  })());
});
