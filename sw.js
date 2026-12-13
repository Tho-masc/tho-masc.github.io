/* TCG Manager — service worker (v0.4.4)
 * But : permettre l'ouverture de l'appli hors connexion, sans jamais servir une vieille version
 * quand le réseau fonctionne, et sans jamais mettre en cache de données utilisateur.
 *  - Pages et fichiers de l'appli : réseau d'abord, copie locale en secours.
 *  - Scripts externes (Tailwind, SheetJS) : réseau d'abord, copie locale en secours.
 *  - Tout le reste (Supabase, Web3Forms, requêtes POST…) : non intercepté, comportement inchangé.
 */
const VERSION = 'tcg-0.4.4';
const LOCAL = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];
const CDN = [
  'https://cdn.tailwindcss.com/3.4.17',
  'https://cdn.sheetjs.com/xlsx-0.20.2/package/dist/xlsx.full.min.js'
];
const NETWORK_TIMEOUT_MS = 5000;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    // un fichier manquant ne doit pas faire échouer l'installation
    await Promise.allSettled(LOCAL.map(async (u) => {
      const res = await fetch(u, { cache: 'reload' });
      if (res.ok) await cache.put(u, res);
    }));
    await Promise.allSettled(CDN.map(async (u) => {
      const res = await fetch(new Request(u, { mode: 'no-cors' }));
      if (res.ok || res.type === 'opaque') await cache.put(new Request(u, { mode: 'no-cors' }), res);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('tcg-') && k !== VERSION).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

async function networkFirst(request, isNavigation) {
  const cache = await caches.open(VERSION);
  try {
    const res = await withTimeout(fetch(request), NETWORK_TIMEOUT_MS);
    if (res.ok || res.type === 'opaque') {
      let key = request;
      if (isNavigation) { const u = new URL(request.url); u.search = ''; key = u.href; }
      cache.put(key, res.clone()).catch(() => {});
    }
    return res;
  } catch (err) {
    const cached = (await cache.match(request, { ignoreSearch: true })) ||
      (isNavigation ? ((await cache.match('./index.html')) || (await cache.match('./'))) : null);
    if (cached) return cached;
    throw err;
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isCdn = CDN.includes(req.url);
  if (!sameOrigin && !isCdn) return; // Supabase, Web3Forms, etc. : on n'y touche pas
  event.respondWith(networkFirst(req, req.mode === 'navigate'));
});
