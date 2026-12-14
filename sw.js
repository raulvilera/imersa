/* Service worker da Aprenviva.
   Estratégia: rede primeiro (sempre a versão mais nova quando há conexão) e,
   sem conexão, a última cópia guardada. Nunca guarda chamadas à API nem pagamentos. */
const VERSAO = 'imersa-v4';
const SHELL = ['/', '/index.html', '/manifest.webmanifest', '/js/app.js', '/js/divulgacao.js', '/js/agentes.js', '/dados/bncc.js', '/dados/simuladores.js', '/icons/icon-192.png', '/icons/icon-512.png'];

self.addEventListener('install', e => {
 e.waitUntil(caches.open(VERSAO).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
 e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
 const req = e.request;
 if (req.method !== 'GET') return;
 const url = new URL(req.url);
 if (url.origin !== self.location.origin) return;
 if (url.pathname.startsWith('/api/')) return;

 e.respondWith(
  fetch(req).then(res => {
   if (res && res.status === 200 && res.type === 'basic') {
    const copia = res.clone();
    caches.open(VERSAO).then(c => c.put(req, copia)).catch(() => {});
   }
   return res;
  }).catch(() => caches.match(req).then(r => r || (req.mode === 'navigate' ? caches.match('/index.html') : Response.error())))
 );
});
