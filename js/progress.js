/* ================= Fortschritt (progress) ================= */
const SCHEMA = 1, APP = '1.5.2';
const newLang = () => ({lessons:{}, cards:{}, fav:{}, answers:[], days:{}});
const fresh = () => ({schema:SCHEMA, app:APP, settings:{rate:0.85, goal:20, lang:'es', sound:true, voice:'', photos:true, voiceMode:'rec', theme:'auto'}, langs:{es:newLang(), en:newLang()}, meta:{created:Date.now(), saved:0, lastBackup:0}});
function migrate(s){
 if (!s || typeof s !== 'object' || typeof s.schema !== 'number') return null;
 if (s.schema > SCHEMA) throw new Error('newer');
 const f = fresh();
 const out = {...f, ...s, settings:{...f.settings, ...(s.settings||{})}, meta:{...f.meta, ...(s.meta||{})}, langs:{}};
 for (const k of ['es','en']) out.langs[k] = {...newLang(), ...((s.langs||{})[k]||{})};
 out.schema = SCHEMA; out.app = APP;
 return out;
}
let S = fresh(), saveT = 0;
const LG = () => S.langs[S.settings.lang];
function saveNow(){ clearTimeout(saveT); saveT = 0; S.meta.saved = Date.now(); return Store.set('state', S); }
function save(){ clearTimeout(saveT); saveT = setTimeout(saveNow, 120); }
addEventListener('pagehide', () => { if (saveT) saveNow(); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && saveT) saveNow(); });
function logDay(tasks, ms){ const d = LG().days, k = dayKey(); d[k] = d[k] || {tasks:0, ms:0}; d[k].tasks += tasks; d[k].ms += Math.max(0, Math.min(ms, 10*MIN)); }
function streak(){ const d = LG().days; let n = 0, t = new Date(); if (!d[dayKey(t)]) t = new Date(t - DAY); while (d[dayKey(t)] && d[dayKey(t)].tasks > 0) { n++; t = new Date(t - DAY); } return n; }
