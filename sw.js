// Hält die App-Dateien offline bereit. Die (verschlüsselten) Daten lädt die App selbst.
const VERSION = "mailputzer-v3";
const DATEIEN = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(DATEIEN)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((namen) =>
    Promise.all(namen.filter((n) => n !== VERSION).map((n) => caches.delete(n)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/daten/")) return;
  // Erst aus dem Netz (damit Updates ankommen), sonst aus dem Zwischenspeicher
  e.respondWith(fetch(e.request).then((antwort) => {
    const kopie = antwort.clone();
    caches.open(VERSION).then((c) => c.put(e.request, kopie));
    return antwort;
  }).catch(() => caches.match(e.request)));
});
