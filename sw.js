/* Service worker : l'appli marche hors connexion.
   Stratégie « réseau d'abord » : la version en ligne est toujours prise si possible,
   la copie en cache ne sert que sans connexion (pas de souci de vieille version). */
const CACHE = "defi-v1";
const BASE = ["./", "index.html", "style.css", "fun.css", "app.js", "questions.js", "manifest.webmanifest", "icon-192.png"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).catch(() => {})); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  if (req.url.includes("/pyodide/") || req.url.includes("/mihail/")) return; // Python (gros fichiers) et appli de Mihail : pas de cache
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("index.html")))
  );
});
