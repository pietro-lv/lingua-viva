/* ================= Zusatzinhalte: Gespräche, Hörtexte, Einstufungstest (extras) =================
   content/<sprache>/talk.json, listen.json, placement.json (Format: docs/content-format.md).
   Geladen wird nur, was in files.json steht. Alle Sätze kommen auch in die Übersetzungstabelle TR. */
const EXTRA = {};             // EXTRA[lang] = {talk:[], listen:[], placement:[]}
const EXTRA_KINDS = {talk:'scenes', listen:'items', placement:'items'};
TAGS.gespraech = ['Gespräche', 'Lies die Frage genau: Was will die Person wissen? Achte auch auf höfliche Formen.'];
TAGS.einstufung = ['Einstufungstest', 'Die Fehler im Einstufungstest zeigen, welche Themen du wiederholen solltest.'];

async function loadExtras(){
 for (const lang of Object.keys(LANGS)) {
  const e = EXTRA[lang] = {talk:[], listen:[], placement:[]};
  for (const [k, key] of Object.entries(EXTRA_KINDS)) {
   const f = `content/${lang}/${k}.json`;
   if (FILES.length && !FILES.includes(f)) continue;
   try { e[k] = (await getJSON(f))[key] || []; } catch (x) { e[k] = []; }
  }
  const tr = TR[lang], add = (x, d) => { if (x && d && !tr.has(norm(x))) tr.set(norm(x), d); };
  for (const s of e.talk) for (const n of Object.values(s.nodes || {})) { add(n.text, n.de); for (const o of n.opts || []) add(o.text, o.de); }
  for (const it of e.listen) for (const l of it.lines || []) add(l.text, l.de);
  for (const it of e.placement) { if (it.optsDe) it.opts.forEach((o, i) => add(o, it.optsDe[i])); }
 }
}
const XT = () => EXTRA[LANG()] || {talk:[], listen:[], placement:[]};
/* SPEED: vorübergehendes Sprechtempo (z. B. «Langsam» im Hörverständnis), sonst null = Einstellung */
let SPEED = null;
/* Texte nacheinander vorlesen (Aufnahme, sonst iOS-Stimme); stopSeq() bricht ab. */
let seqId = 0;
function playSeq(texts, done){
 const id = ++seqId; let i = 0;
 const step = () => { if (id !== seqId) return; if (i >= texts.length) { if (done) done(); return; } Speech.say(texts[i++], () => setTimeout(step, 450)); };
 step();
}
const stopSeq = () => { seqId++; try { if (Rec.el) { Rec.el.onended = null; Rec.el.pause(); } } catch (e) {} try { speechSynthesis.cancel(); } catch (e) {} };
/* Ergebnis eines Zusatzteils speichern: LG().extra[id] = {best, runs, date} */
function saveExtra(id, score){
 const lg = LG(); lg.extra = lg.extra || {};
 const p = lg.extra[id]; lg.extra[id] = {best:Math.max(score, p ? p.best : 0), last:score, runs:(p ? p.runs : 0) + 1, date:Date.now()};
 save();
}
const extraOf = id => (LG().extra || {})[id];
