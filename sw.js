/* Lingua Viva Service Worker: speichert alle Dateien für den Offline-Betrieb.
   Bei jeder neuen Version VERSION erhöhen (tools/build_files.py prüft das nicht, die Tests schon).
   Die Liste der App-Dateien steht in files.json (erzeugt mit tools/build_files.py): Oberfläche, Skripte, Kursinhalte, Ton-Index.
   Fotos und Tonaufnahmen liegen im eigenen Speicher «lv-media». Er wird bei Updates NICHT gelöscht;
   die App füllt ihn im Hintergrund (Media in js/speech.js). */
const VERSION = 'lv-0.8.0';
const MEDIA = 'lv-media';
self.addEventListener('install', e => {
  /* cache:'reload' holt jede Datei frisch vom Server und nie aus dem Zwischenspeicher des Browsers,
     sonst kann eine neue Version die alten Dateien übernehmen (Fehler in 0.2.2, behoben in 0.2.3). */
  e.waitUntil((async () => {
    const list = await (await fetch('./files.json', {cache: 'reload'})).json();
    const c = await caches.open(VERSION);
    await c.addAll(['./', './files.json', ...list.files].map(u => new Request(u, {cache: 'reload'})));
  })());
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== MEDIA).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'skipWaiting') e.waitUntil(self.skipWaiting()); });
const isMedia = p => /\/assets\/(photos\/[^/]+\.webp|audio\/[a-z]+\/[0-9a-f]+\.mp3)$/.test(p);
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (isMedia(url.pathname)) {
    e.respondWith(caches.open(MEDIA).then(c => c.match(e.request, {ignoreSearch: true}).then(hit => hit || fetch(e.request).then(res => {
      if (res.ok) c.put(e.request, res.clone());
      return res;
    }))));
    return;
  }
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request, {ignoreSearch: true})).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match('./index.html'))));
});
