// Prima la rete, poi la copia: aggiornamenti subito, e funziona anche senza campo.
const C = "amore-lilla-12", F = ["./", "index.html", "data.js", "tedesco.js", "situazioni.js", "situazioni2.js", "perche.js", "fasi.js", "metodo.js", "sorprese.js", "style.css", "app.js", "manifest.webmanifest", "icon-512.png", "kathy-weber.jpg"];
self.addEventListener("install", e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith("amore-lilla-") && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request, { cache: "no-cache" }).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
