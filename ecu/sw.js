/* ENG:Datrix service worker
   navigation (فتح الصفحة): network-first — الكاش fallback للأوفلاين بس
   أصول ثابتة (أيقونات، manifest): cache-first
   اسم الكاش فيه رقم الإصدار، والكاشات القديمة بتتمسح في activate
   VERSION هنا لازم يساوي APP_VERSION في index.html — الاتنين بيتكتبوا من build2.py */
const VERSION='3.21.24-dev';
const CACHE = 'eng-datrix-' + VERSION;
const BASE = new URL('./', self.location).href;
const SHELL = new URL('index.html', BASE).href;
const ROOT = BASE;
const ASSETS = [ROOT, SHELL, new URL('manifest.webmanifest', BASE).href,
                new URL('defs/index.json.gz', BASE).href,
                new URL('icon-32.png', BASE).href, new URL('icon-192.png', BASE).href,
                new URL('icon-512.png', BASE).href];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(ASSETS.map((a) => c.add(new Request(a, { cache: 'reload' })).catch(() => null)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function networkFirst(req) {
  const c = await caches.open(CACHE);
  try {
    const res = await fetch(req, { cache: 'no-store' });
    if (res && res.ok) { c.put(SHELL, res.clone()).catch(() => {}); }
    return res;
  } catch (err) {
    const hit = (await c.match(SHELL)) || (await c.match(ROOT));
    if (hit) return hit;
    return new Response('<!doctype html><meta charset="utf-8"><h1>ENG:Datrix</h1><p>offline — الصفحة مش محفوظة على الجهاز</p>',
      { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

async function cacheFirst(req) {
  const c = await caches.open(CACHE);
  const hit = await c.match(req);
  if (hit) return hit;
  try {
    const res = await fetch(req);
    if (res && res.ok) { c.put(req, res.clone()).catch(() => {}); }
    return res;
  } catch (err) {
    return Response.error();
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  let url;
  try { url = new URL(req.url); } catch (_) { return; }
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') { e.respondWith(networkFirst(req)); return; }
  /* أي طلب فيه ?ts= (فحص الإصدار) يروح للشبكة بس — مش بيتخزن في الكاش */
  if (url.search) { e.respondWith(fetch(req, { cache: 'no-store' })); return; }
  e.respondWith(cacheFirst(req));
});
