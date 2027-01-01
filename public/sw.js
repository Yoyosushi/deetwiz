/* DeetWiz v12.10 PWA Service Worker — static shell caching, background study sync & notification routing */
const CACHE = 'deetwiz-v14.4';
const ASSETS = [
  '/',
  '/index.html',
  '/privacy.html',
  '/css/styles.css',
  '/js/fisd-catalog.js',
  '/js/data.js',
  '/js/core.js',
  '/js/intro.js',
  '/js/app.js',
  '/js/views-grades.js',
  '/js/views-study.js',
  '/js/views-more.js',
  '/manifest.webmanifest',
  '/logo.jpg',
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.allSettled(ASSETS.map(url => cache.add(url))))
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

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;
  if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return;

  event.respondWith(
    fetch(req)
      .then(res => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(req, { ignoreSearch: true });
        if (cached) return cached;
        if (req.mode === 'navigate') {
          return (await caches.match('/index.html')) || (await caches.match('/'));
        }
        return new Response('', { status: 504, statusText: 'Offline' });
      })
  );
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
          client.focus();
          client.postMessage({ type: 'deetwiz-open', url: target });
          return;
        }
      }
      return self.clients.openWindow(target);
    })
  );
});
