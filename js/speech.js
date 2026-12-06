/* ================= Sprachausgabe (speech) ================= */
const MALE = new Set(['juan', 'diego', 'jorge', 'carlos', 'pablo', 'enrique', 'andrés', 'andres', 'miguel', 'francisco', 'eddy', 'reed', 'rocko', 'grandpa', 'daniel', 'alex', 'aaron', 'fred', 'arthur', 'gordon', 'tom', 'oliver', 'rishi', 'lee', 'evan', 'nathan', 'ralph']);
const shortName = v => String(v.name).split(/[\s(]/)[0];
const Speech = {
 voice:null, ok:'speechSynthesis' in window,
 pick(){
  if (!this.ok) return;
  try {
   const lg = LANG(), vs = speechSynthesis.getVoices().filter(v => v.lang.toLowerCase().startsWith(lg));
   const pref = CUR().ttsLangs || [LANGS[lg].tts];
   vs.sort((a, b) => { const ia = pref.indexOf(a.lang.replace('_','-')), ib = pref.indexOf(b.lang.replace('_','-')); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || (b.localService - a.localService); });
   /* Doppelte Einträge (gleicher Name und gleiche Sprache, etwa Paulina einfach und erweitert) zusammenfassen: die beste Qualität bleibt */
   const rank = v => ({Premium:0, erweitert:1, Standard:2, einfach:3})[vq(v)] ?? 2, seen = new Map();
   for (const v of vs) { const k = shortName(v) + '|' + v.lang.replace('_', '-').toLowerCase(), o = seen.get(k); if (!o || rank(v) < rank(o)) seen.set(k, v); }
   const uniq = vs.filter(v => seen.get(shortName(v) + '|' + v.lang.replace('_', '-').toLowerCase()) === v);
   this.list = uniq;
   const want = (S.settings.voices || {})[lg] || (lg === 'es' ? S.settings.voice : ''), chosen = want && uniq.find(v => v.voiceURI === want);
   /* «Automatisch»: eine männliche Stimme bevorzugen, wenn eine installiert ist, sonst die bisherige Reihenfolge */
   this.voice = chosen || uniq.find(v => MALE.has(shortName(v).toLowerCase())) || uniq[0] || null;
  } catch (e) {}
 },
 say(text, onend){
  if (S.settings.voiceMode !== 'tts' && Rec.play(LANG(), text, onend, () => this.tts(text, onend))) return;
  this.tts(text, onend);
 },
 tts(text, onend){
  if (!this.ok) { toast('Sprachausgabe ist auf diesem Gerät nicht verfügbar.'); return; }
  try {
   speechSynthesis.cancel();
   const u = new SpeechSynthesisUtterance(text);
   u.lang = this.voice ? this.voice.lang : LANGS[LANG()].tts; if (this.voice) u.voice = this.voice;
   u.rate = SPEED || S.settings.rate; if (onend) u.onend = onend;
   speechSynthesis.speak(u);
  } catch (e) { toast('Sprachausgabe nicht möglich.'); }
 }
};
if (Speech.ok) { Speech.pick(); try { speechSynthesis.onvoiceschanged = () => { Speech.pick(); if (typeof view !== 'undefined' && view === 'more') render(true); }; } catch (e) {} }

/* ================= Tonaufnahmen (vorgefertigt, männliche Stimme, offline) =================
   Index pro Sprache: assets/audio/<lang>/index.json (Text → Datei), erzeugt mit tools/make_audio.py.
   Ein einziges Audio-Element für alle Aufnahmen, damit iOS auch Folgen (Dialog) ohne erneutes Antippen abspielt. */
const Rec = {
 idx:{}, el:null,
 async load(lang){ try { const r = await fetch(`assets/audio/${lang}/index.json`); if (r.ok) this.idx[lang] = (await r.json()).files || {}; } catch (e) {} },
 url(lang, text){ const f = this.idx[lang] && this.idx[lang][text]; return f ? `assets/audio/${lang}/${f}` : null; },
 has(lang, text){ return !!this.url(lang, text); },
 play(lang, text, onend, fallback){
  const u = this.url(lang, text); if (!u) return false;
  try {
   if (!this.el) this.el = new Audio();
   const a = this.el; try { speechSynthesis.cancel(); } catch (e) {}
   a.pause(); a.onended = null; a.onerror = null;
   a.src = u; a.preservesPitch = true; a.webkitPreservesPitch = true;
   a.playbackRate = {0.7:0.8, 0.85:1, 1:1.15}[SPEED || S.settings.rate] || 1;
   let failed = false; const fail = () => { if (failed) return; failed = true; a.onended = null; fallback && fallback(); };
   a.onended = () => { a.onended = null; onend && onend(); };
   a.onerror = fail;
   const p = a.play(); if (p && p.catch) p.catch(fail);
   return true;
  } catch (e) { return false; }
 }
};

/* ================= Offline-Medien (Fotos und Tonaufnahmen) =================
   Eigener, dauerhafter Speicher «lv-media», der bei App-Updates erhalten bleibt (der Service Worker löscht ihn nicht).
   Nach dem Start lädt die App fehlende Dateien im Hintergrund nach, damit alles im Flugmodus da ist. */
const Media = {
 CACHE:'lv-media', total:0, done:0, running:false, err:0, halt:false,
 list(){
  const l = PHOTOS.map(p => `assets/photos/${p.id}.webp`);
  for (const [lang, m] of Object.entries(Rec.idx)) for (const f of new Set(Object.values(m))) l.push(`assets/audio/${lang}/${f}`);
  return l;
 },
 async sync(){
  if (this.running || this.halt || !('caches' in window) || !navigator.onLine) return;
  this.running = true; this.err = 0;
  try {
   const c = await caches.open(this.CACHE), all = this.list(), have = new Set((await c.keys()).map(r => new URL(r.url).pathname.replace(/^.*?\/assets\//, 'assets/')));
   const miss = all.filter(u => !have.has(u)); this.total = all.length; this.done = all.length - miss.length; this.upd();
   for (let i = 0; i < miss.length && !this.halt; i += 6) {
    await Promise.all(miss.slice(i, i + 6).map(async u => { try { const r = await fetch(u, {cache:'no-cache'}); if (r.ok) { await c.put(u, r); this.done++; } else this.err++; } catch (e) { this.err++; } }));
    this.upd();
   }
  } catch (e) {}
  this.running = false; this.upd();
 },
 upd(){ const el = document.getElementById('mediastat'); if (el) el.textContent = this.status(); },
 status(){ return !this.total ? 'Noch nicht geprüft.' : this.done >= this.total ? `Alle ${this.total} Dateien (Fotos und Tonaufnahmen) sind offline verfügbar.` : `${this.done} von ${this.total} Dateien offline verfügbar${this.running ? ', lade …' : this.err ? '. Einige konnten nicht geladen werden, bitte später mit Internet erneut öffnen.' : '.'}`; }
};

const vq = v => /premium/i.test(v.voiceURI) ? 'Premium' : /enhanced/i.test(v.voiceURI) ? 'erweitert' : /compact/i.test(v.voiceURI) ? 'einfach' : 'Standard';
