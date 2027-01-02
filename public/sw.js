/* DeetWiz v15.7 PWA Service Worker — instant Cache-First shell boot, background revalidate, study sync & notification routing */
const CACHE = 'deetwiz-v15.7';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/privacy.html',
  '/css/styles.css?v=15.7',
  '/js/fisd-catalog.js?v=15.7',
  '/js/data.js?v=15.7',
  '/js/core.js?v=15.7',
  '/js/intro.js?v=15.7',
  '/js/app.js?v=15.7',
  '/js/views-grades.js?v=15.7',
  '/js/views-study.js?v=15.7',
  '/js/views-more.js?v=15.7',
  '/manifest.webmanifest?v=15.7',
];
const OPTIONAL_ASSETS = [
  '/logo.jpg',
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
];

function cacheKeyFor(urlOrReq) {
  const u = new URL(typeof urlOrReq === 'string' ? urlOrReq : urlOrReq.url, self.location.origin);
  return u.pathname;
}

async function cacheAsset(cache, assetUrl) {
  const res = await fetch(assetUrl);
  if (!res || !res.ok) throw new Error(`Asset fetch failed: ${assetUrl}`);
  await cache.put(cacheKeyFor(assetUrl), res);
}

function fetchWithTimeout(req, timeoutMs = 4500) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  return fetch(req, { signal: ctrl.signal }).finally(() => clearTimeout(timer));
}

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache =>
        Promise.all(CORE_ASSETS.map(url => cacheAsset(cache, url)))
          .then(() => Promise.allSettled(OPTIONAL_ASSETS.map(url => cacheAsset(cache, url))))
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Instant Cache-First + Stale-While-Revalidate for the PWA App Shell & Static Assets:
// Serves the cached app in ~15ms even if Render is completely asleep, while refreshing silently in the background!
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return;

  const key = cacheKeyFor(url.href);
  const revalidate = () => fetchWithTimeout(req, 5000)
    .then(res => {
      if (res && res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then(cache => cache.put(key, copy)).catch(() => {});
      }
      return res;
    });

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = (await cache.match(key)) || (await cache.match(req, { ignoreSearch: true }))
      || (req.mode === 'navigate'
        ? ((url.pathname === '/privacy' || url.pathname === '/privacy.html')
          ? ((await cache.match('/privacy.html')) || (await cache.match('/index.html')) || (await cache.match('/')))
          : ((await cache.match('/index.html')) || (await cache.match('/'))))
        : null);

    if (cached) {
      // Serve immediately (~15ms) and silently refresh in background so updates land seamlessly
      event.waitUntil(revalidate().catch(() => {}));
      return cached;
    }
    try {
      return await revalidate();
    } catch {
      return new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});

self.addEventListener('sync', event => {
  if (event.tag !== 'deetwiz-bg-sync') return;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        try { client.postMessage({ type: 'deetwiz-bg-sync', tag: event.tag }); } catch { }
      }
    }).catch(() => {})
  );
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const data = event.notification.data || {};
  const tag = String(event.notification.tag || '');
  const fallback = /^pack-ready|^study/i.test(tag) ? '/#/study' : '/#/home';
  const target = data.url || fallback;
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      for (const client of list) {
        if ('focus' in client) {
          client.postMessage({ type: 'deetwiz-open', url: target });
          return client.focus();
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
