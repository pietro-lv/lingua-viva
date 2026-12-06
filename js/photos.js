/* ================= Fotos (Wikimedia Commons, lokal gespeichert) =================
   Liste und Bildnachweis: assets/photos/credits.json, erzeugt mit tools/fetch_photos.py (Auswahl in tools/photo_picks.json).
   Die App lädt die Fotos nur von der eigenen Adresse (Offline-Speicher), nie von Wikimedia. */
let PHOTOS = [], PHOTO = {};
async function loadPhotos(){ try { const r = await fetch('assets/photos/credits.json'); if (r.ok) { PHOTOS = await r.json(); PHOTO = Object.fromEntries(PHOTOS.map(p => [p.id, p])); } } catch (e) {} }
/* Foto, wenn vorhanden und eingeschaltet, sonst die eigene Zeichnung. alt bleibt leer, damit das Bild in Übungen die Lösung nicht verrät. */
const PICTURE = id => PHOTO[id] && S.settings.photos !== false ? `<img src="assets/photos/${id}.webp" alt="" decoding="async">` : PIC(id);
