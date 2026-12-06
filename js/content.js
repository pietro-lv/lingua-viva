/* ================= Inhalte (content) =================
   Kursinhalte liegen als JSON in content/<sprache>/ (Format: docs/content-format.md).
   files.json (erzeugt mit tools/build_files.py) sagt, welche Lektionsdateien es gibt; nur diese werden geladen.
   Alles wird beim Start geladen (offline aus dem Speicher des Service Workers). */
const LANGS = {es:{name:'Spanisch', variant:'Lateinamerika', input:['á','é','í','ó','ú','ñ','ü'], tts:'es-MX'}, en:{name:'Englisch', variant:'amerikanisch', input:[], tts:'en-US'}};
const COURSE = {};            // COURSE[lang] = course.json + lessons[]
const WORDS = {};             // alle Wörter aller Sprachen nach ID
const TR = {es:new Map(), en:new Map()};   // Satz in der Lernsprache (normalisiert) → deutsche Übersetzung
const TAGS = {
 'wortschatz':['Wortschatz','Wiederhole die Wörter im Vokabeltrainer.'],
 'akzent':['Akzente','Akzente gehören zum Wort: días, cómo, está, tú, adiós.'],
 'wortstellung':['Satzbau','Achte auf die Reihenfolge und auf passende Verbformen.'],
 'konjugation':['Konjugation','Übe die betroffene Zeitform im Konjugationstrainer.'],
 'hoeren':['Hörverständnis','Höre die Aufnahme mehrmals, zuerst langsam.']
};
let FILES = [];
const LANG = () => (typeof S !== 'undefined' && S.settings && COURSE[S.settings.lang] ? S.settings.lang : 'es');
const CUR = () => COURSE[LANG()] || {lessons:[], units:[]};
const lessonById = id => { for (const c of Object.values(COURSE)) { const l = c.lessons.find(x => x.id === id); if (l) return l; } return null; };
const wordsOf = lang => Object.values(WORDS).filter(w => w.lang === lang);
const langOfWord = id => (WORDS[id] && WORDS[id].lang) || String(id).split('-')[0];

async function getJSON(u){ const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); }

async function loadContent(){
 try { FILES = (await getJSON('files.json')).files || []; } catch (e) { FILES = []; }
 for (const lang of Object.keys(LANGS)) {
  if (FILES.length && !FILES.includes(`content/${lang}/course.json`)) continue;
  let c;
  try { c = await getJSON(`content/${lang}/course.json`); } catch (e) { continue; }
  const have = u => !FILES.length || FILES.includes(u);
  const ls = await Promise.all(c.units.map(async u => {
   const f = `content/${lang}/${u.lesson.slice(lang.length + 1)}.json`;
   if (!have(f)) return null;
   try { return await getJSON(f); } catch (e) { return null; }
  }));
  c.lessons = ls.filter(Boolean);
  Object.assign(TAGS, c.tags || {});
  for (const l of c.lessons) indexLesson(l, lang);
  COURSE[lang] = c;
 }
}

function indexLesson(l, lang){
 Object.assign(TAGS, l.tags || {});
 const tr = TR[lang], add = (x, d) => { if (x && d && !tr.has(norm(x))) tr.set(norm(x), d); };
 for (const w of l.words || []) { WORDS[w.id] = {...w, lang, lesson:l.id}; add(w.text, w.de); add(w.ex, w.exde); }
 for (const d of l.dialog || []) add(d.text, d.de);
 for (const t of l.tasks || []) {
  if (t.optsDe) (t.opts || []).forEach((o, i) => add(o, t.optsDe[i]));
  for (const c of t.context || []) add(c.text, c.de);
  if (t.type === 'match') for (const [a, b] of t.pairs) add(a, b);
  if (t.type === 'gap' && t.answers) add(`${t.before} ${t.answers[0]} ${t.after}`, t.de);
  if (t.type === 'order' && t.answers) for (const a of t.answers) add(a, t.de);
  if (t.type === 'translate' && !t.toDe) for (const a of t.answers) add(a, t.de);
  if (t.type === 'translate' && t.toDe) add(t.de, t.answers[0]);
  if (t.type === 'error' && t.tokens) { const tk = [...t.tokens], w = tk[t.a]; tk[t.a] = (w.match(/^[¿¡«]+/) || [''])[0] + t.fix.replace(/^[¿¡«]+|[.,;:!?…»]+$/g, '') + (w.match(/[.,;:!?…»]+$/) || [''])[0]; add(tk.join(' '), t.de); }
 }
}
/* Deutsche Übersetzung eines Satzes oder Worts der Lernsprache ('' wenn unbekannt). */
const deOf = (t, lang = LANG()) => (TR[lang] && TR[lang].get(norm(t))) || '';
