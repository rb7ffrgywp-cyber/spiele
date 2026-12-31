/* Legt das ganze Spiel auf dem Gerät ab. Bei Änderungen V hochzählen. */
const V = 'loch-1', FILES = ["./", "index.html", "manifest.webmanifest", "css/style.css", "js/three.min.js", "js/audio.js", "js/models.js", "js/game.js", "js/app.js", "fonts/bagel.woff2", "fonts/nunito-800.woff2", "fonts/nunito-900.woff2", "icon-180.png", "icon-192.png", "icon-512.png"];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('loch-') && n !== V).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method !== 'GET') return; e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
