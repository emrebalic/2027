/* Uygulamayı internetsiz açar. Dosyalardan biri değişince sürümü artır. */
const PREFIX = '2027-app-', CACHE = PREFIX + 'v1';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Rubik:wght@400..800&display=swap';

async function cacheFonts(cache) {
  const res = await fetch(FONT_CSS, {mode: 'cors'});
  if (!res.ok) return;
  const css = await res.clone().text();
  await cache.put(FONT_CSS, res);
  /* yalnızca Türkçe için gereken latin ve latin-ext dosyaları */
  const urls = css.split('@font-face').filter(b => /U\+0000-00FF|U\+0100-/i.test(b)).map(b => b.match(/url\((https:[^)]+)\)/)?.[1]).filter(Boolean);
  await Promise.all([...new Set(urls)].map(u => cache.add(new Request(u, {mode: 'cors'}))));
}
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(f => new Request(f, {cache: 'reload'})));
    await cacheFonts(cache).catch(() => {}); /* yazı tipi inmezse uygulama yine çalışır */
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    /* aynı adresteki başka projelerin önbelleğine dokunma */
    for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  const {request} = e;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !font) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const hit = await cache.match(request.mode === 'navigate' ? './' : request, {ignoreSearch: !font, ignoreVary: true});
    if (hit) return hit;
    const res = await fetch(request);
    if (font && res.ok) cache.put(request, res.clone());
    return res;
  })());
});
