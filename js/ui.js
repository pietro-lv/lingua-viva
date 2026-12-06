/* ================= Oberfläche (ui) ================= */
const NAV = [['home','Start','home'],['courses','Kurse','book'],['practice','Üben','cards'],['stats','Statistik','chart'],['more','Mehr','more']];
const SIDE = [['home','Startseite','home'],['courses','Sprachkurse','book'],['dict','Vokabeltrainer','cards'],['verbs','Konjugation','conj'],['grammar','Grammatik','book'],['talk','Konversation','chat'],['review','Wiederholungen','cards'],['stats','Lernstatistik','chart'],['coach','Sprachcoach','coach'],['more','Einstellungen','gear']];
const VBS = {es:{v:'tener', t:'pres', sel:['pres'], only:false}, en:{v:'go', t:'pres', sel:['pres'], only:false}};
let vb = VBS.es, D = null, lvSel = 'A1';
let view = 'home', P = null, R = null, dictQ = '', dictF = 'alle', dialog = null, persisted = 'unbekannt';
const main = $('#main');

function navHTML(){
 for (const [k, b] of [['es', $('#langEs')], ['en', $('#langEn')]]) if (b) { b.setAttribute('aria-pressed', LANG() === k); b.disabled = !COURSE[k] || !COURSE[k].lessons.length; }
 const top = {verbs:'practice', dict:'practice', review:'practice', grammar:'practice', talk:'practice', coach:'more', credits:'more', lesson:'courses'}[view] || view;
 $('#tabs').innerHTML = NAV.map(([v, t, i]) => `<button data-act="go" data-v="${v}" ${top === v ? 'aria-current="page"' : ''}>${svg(i)}${t}</button>`).join('');
 $('#side').innerHTML = SIDE.map(([v, t, i]) => `<button data-act="go" data-v="${v}" ${view === v || (v === 'courses' && view === 'lesson') ? 'aria-current="page"' : ''}>${svg(i)}${t}</button>`).join('');
}
function render(keep){
 navHTML();
 vb = VBS[LANG()] || VBS.es;
 const f = {home, courses, practice, verbs, dict, review, stats, more, credits, lesson:lessonView, grammar, talk:soon('Konversation','Der Dialogtrainer mit verzweigten Gesprächen folgt in Block 0.6.'), coach:soon('Sprachcoach','Der regelbasierte Sprachcoach folgt in Block 0.6. Eine KI wird nur nach deiner ausdrücklichen Zustimmung angebunden.')}[view] || home;
 main.innerHTML = f() + (dialog ? dialog : '');
 afterLesson();
 if (!keep) window.scrollTo({top:0});
}
const soon = (t, txt) => () => `<h1>${t}</h1><div class="card"><p>${txt}</p><button class="btn sec" data-act="go" data-v="home">Zur Startseite</button></div>`;
function toast(msg){ dialog = `<div class="dlg" data-act="closeDlg"><div class="card" role="dialog" aria-modal="true"><p>${esc(msg)}</p><button class="btn wide" data-act="closeDlg">OK</button></div></div>`; render(); }
