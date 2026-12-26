// service worker: appen (skallet og ikonene) virker uten nett. Modellen (huset.enc) lagres av siden selv i «huset-data».
const SKALL = "huset-skall-405231a7";
const FILER = ["./", "index.html", "manifest.webmanifest", "ikon-192.png", "ikon-512.png", "ikon-maskable-512.png", "apple-touch-icon.png"];
self.addEventListener("install", ev => { ev.waitUntil(caches.open(SKALL).then(c => c.addAll(FILER)).then(() => self.skipWaiting())); });
self.addEventListener("activate", ev => { ev.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("huset-skall-") && n !== SKALL).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", ev => {
  const u = new URL(ev.request.url);
  if (ev.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.endsWith("versjon.json") || u.pathname.endsWith("huset.enc")) return;      // alltid fra nettet (siden lagrer modellen)
  ev.respondWith(caches.match(ev.request, { ignoreSearch: true }).then(treff => {
    const nett = fetch(ev.request).then(svar => { if (svar.ok) caches.open(SKALL).then(c => c.put(ev.request, svar.clone())); return svar; })
      .catch(() => treff || (ev.request.mode === "navigate" ? caches.match("index.html") : Response.error()));
    return treff || nett;
  }));
});
