// 有網路抓最新版，沒網路（或超過 4 秒）用上次存的版本
const CACHE = 'diary-v1';
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.add('./');
    await c.add('icon.png').catch(() => {});
  }));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const net = fetch(r, { cache: 'no-cache' }).then(res => {
      if (res.ok) c.put(r, res.clone());
      return res;
    });
    const old = await c.match(r, { ignoreSearch: true });
    if (!old) return net;
    const wait = new Promise(ok => setTimeout(() => ok(old), 4000));
    return Promise.race([net.then(res => res.ok ? res : old).catch(() => old), wait]);
  })());
});
