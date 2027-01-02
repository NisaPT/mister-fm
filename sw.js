var V = 'mister-v373', SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'golo/faiscas-camada.webp', 'golo/golo-dourado.webp', 'golo/golo-adversario-prata-vermelho.webp', 'golo/placa-marcador-dourada.webp', 'golo/placa-marcador-adversario.webp', 'golo/placa-assistente.webp', 'golo/icone-bola.webp', 'golo/icone-bota.webp'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || /\.mp4$/.test(u.pathname)) return; // v221: o vídeo de abertura (pedidos Range) vai direto à rede/cache do browser, sem passar por aqui
  // // Firebase e CDN vão sempre à rede
  // v126: rede primeiro, mas com tempo limite de 4 s: se a rede for lenta abre a cópia guardada (e a rede continua a atualizá-la)
  e.respondWith(new Promise(function (resolve) {
    var done = false, give = function (x) { if (!done && x) { done = true; resolve(x); return true; } return false; };
    var fallback = function () { return caches.match(r).then(function (m) { return m || caches.match('index.html'); }); };
    var t = setTimeout(function () { caches.match(r).then(give); }, 4000);
    fetch(r, { cache: 'no-store' }).then(function (res) { clearTimeout(t); var cp = res.clone(); caches.open(V).then(function (c) { c.put(r, cp); }); if (!give(res)) return; }).catch(function () { clearTimeout(t); fallback().then(function (m) { if (!give(m)) resolve(Response.error()); }); });
  }));
});
// avisos push (Firebase Cloud Messaging envia mensagens "data" com title/body)
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { data: { title: 'Mister', body: e.data ? e.data.text() : '' } }; }
  var m = d.data || d.notification || d;
  e.waitUntil(self.registration.showNotification(m.title || 'Mister', { body: m.body || 'É a tua vez!', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'mister-v172ez', renotify: true, vibrate: [200, 100, 200] }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) { for (var i = 0; i < cs.length; i++) if ('focus' in cs[i]) return cs[i].focus(); return self.clients.openWindow('./'); }));
});
