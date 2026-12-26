// 离线缓存：本站文件先用缓存打开，同时在后台取新版本更新缓存
const C = 'uk-history-v1';
const CORE = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "app.js", "data-china.js", "data-events.js", "data-graphs.js", "data-laws.js", "data-media.js", "data-people.js", "data-periods.js", "data-places.js", "data-pms.js", "data-rulers.js", "data-stories.js", "data-world.js", "en-a.js", "en-b.js", "en-c.js", "lib/uk-geo.js"];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request, {ignoreSearch: true}).then(hit => {
    const net = fetch(e.request).then(r => { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(() => hit);
    return hit || net;
  })));
});
