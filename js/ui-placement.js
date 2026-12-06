/* ---------- Einstufungstest ----------
   Aufgaben aus content/<sprache>/placement.json, nach Stufe geordnet (A1–B2). Auswertung je Stufe:
   ab 70 % gilt die Stufe als erreicht; unter 50 % endet der Test. Ohne Zertifikat, nur eine Empfehlung. */
const PL_LV = ['A1', 'A2', 'B1', 'B2'];
let PT = null;   // {items, i, res:[{id, ok}], pick, stop, t}
function placement(){
 if (PT) return placeRun();
 const items = XT().placement, last = (LG().placement || null);
 if (!items.length) return `<h1>Einstufungstest</h1><div class="card"><p>Für ${LANGS[LANG()].name} gibt es noch keinen Einstufungstest.</p></div>`;
 return `<h1>Einstufungstest</h1><p class="mute">${LANGS[LANG()].name}: etwa 10 Minuten, ${items.length} Aufgaben von A1 bis B2 (Grammatik, Wortschatz, Lesen, Hören). Im Stil der offiziellen Prüfungen, aber ohne Zertifikat.</p>
 ${last ? `<div class="card"><small>Letztes Ergebnis (${fmtDate(last.t)})</small><div class="big">${last.level || 'unter A1'}</div><p class="note">${esc(placeAdvice(last))}</p></div>` : ''}
 <div class="card"><p>Der Test wird schwieriger, je weiter du kommst. Er hört auf, sobald eine Stufe deutlich zu schwer ist. Rate nicht: Wenn du etwas nicht weisst, wähle einfach eine Antwort und mach weiter.</p><button class="btn wide" data-act="ptStart">Test starten</button></div>`;
}
function placeScores(res){
 const per = {};
 for (const r of res) { const p = per[r.level] = per[r.level] || {n:0, ok:0}; p.n++; if (r.ok) p.ok++; }
 return per;
}
function placeLevel(per){
 let lv = '';
 for (const L of PL_LV) { const p = per[L]; if (!p || p.ok / p.n < 0.7) break; lv = L; }
 return lv;
}
function placeAdvice(r){
 const ls = (COURSE[r.lang] || CUR()).lessons;
 if (!r.level) {
  const nr = (r.weak || []).map(id => (lessonById(id) || {}).nr).filter(Boolean).sort((a, b) => a - b)[0];
  return nr && nr > 1 ? `Beginne mit A1. Die Lektionen vor Lektion ${nr} kannst du schnell durchgehen; ab Lektion ${nr} lohnt sich genaues Lernen.` : 'Beginne mit A1, Lektion 1. Der Kurs baut Schritt für Schritt auf.';
 }
 const nextLv = PL_LV[PL_LV.indexOf(r.level) + 1];
 const have = nextLv && ls.some(l => l.level === nextLv);
 return `Du hast ${r.level} erreicht. ${nextLv ? (have ? `Weiter mit ${nextLv}.` : `Die Lektionen für ${nextLv} folgen in einer späteren Version. Bis dahin festigen die A1-Lektionen, der Konjugationstrainer und die Gespräche dein Wissen.`) : 'Sehr stark.'} Lektionen werden nicht automatisch als erledigt markiert.`;
}
function placeRun(){
 const it = PT.items[PT.i];
 if (!it || PT.stop) {
  const per = placeScores(PT.res), level = placeLevel(per);
  const weak = PT.res.filter(r => !r.ok && r.lesson).map(r => r.lesson);
  const r = {t:Date.now(), lang:LANG(), level, per, weak};
  if (!PT.saved) { LG().placement = r; save(); PT.saved = true; }
  return `<div class="card"><span class="tag">Einstufungstest · ohne Zertifikat</span><h1 style="margin-top:10px">${level ? 'Stufe ' + level : 'Einstieg bei A1'}</h1>
  <div class="lvbar">${PL_LV.map(L => `<span class="${level && PL_LV.indexOf(L) <= PL_LV.indexOf(level) ? 'on' : ''}">${L}</span>`).join('')}</div>
  ${PL_LV.filter(L => per[L]).map(L => `<p>${L}: ${per[L].ok} von ${per[L].n} richtig</p>`).join('')}
  <p><b>Empfehlung:</b> ${esc(placeAdvice(r))}</p><p class="note">Das Ergebnis ist eine Einschätzung der App (regelbasiert) und ersetzt keine offizielle Prüfung (DELE, SIELE, Cambridge).</p></div>
  <button class="btn wide" data-act="ptQuit">Fertig</button>`;
 }
 const done = PT.pick !== null, ok = done && PT.pick === it.a;
 const de = done ? (it.optsDe || []) : [];
 return `<div class="prog"><button class="x" data-act="ptQuit" aria-label="Test beenden">×</button><div class="bar"><i style="width:${PT.i / PT.items.length * 100}%"></i></div><small>${PT.i + 1}/${PT.items.length}</small></div>
 <div class="card"><div class="row"><span class="tag">${it.level}</span><span class="note">${{grammatik:'Grammatik', wortschatz:'Wortschatz', lesen:'Lesen', hoeren:'Hören'}[it.skill] || ''}</span></div>
 ${it.say ? `<div class="row" style="margin:12px 0">${sayBtn(it.say, 'Anhören')}<span class="note">${done ? esc(it.say) : 'Hör zu und beantworte die Frage.'}</span></div>` : ''}
 <h2 style="margin:12px 0 4px;white-space:pre-line">${esc(it.q)}</h2>${done ? `<p class="tr">${esc(it.de)}</p>` : ''}
 <div class="opts">${it.opts.map((o, i) => `<button class="opt ${done ? (i === it.a ? 'good' : i === PT.pick ? 'bad' : '') : ''}" data-act="ptPick" data-i="${i}" ${done ? 'disabled' : ''}>${esc(o)}${de[i] ? `<span class="tr">${esc(de[i])}</span>` : ''}</button>`).join('')}</div>
 ${done ? `<div class="fb ${ok ? 'ok' : 'warn'}"><strong>${svg(ok ? 'ok' : 'hint')}${ok ? 'Richtig' : 'Nicht ganz'}</strong>${esc(it.why)}</div>` : ''}</div>
 ${done ? '<button class="btn wide" data-act="ptNext">Weiter</button>' : ''}`;
}
Object.assign(act, {
 ptStart(){ PT = {items:XT().placement, i:0, res:[], pick:null, stop:false, t:Date.now()}; view = 'placement'; render(); },
 ptQuit(){ stopSeq(); PT = null; render(); },
 ptPick(b){
  if (!PT || PT.pick !== null) return;
  const it = PT.items[PT.i], i = +b.dataset.i, ok = i === it.a; PT.pick = i;
  PT.res.push({id:it.id, level:it.level, ok, lesson:it.lesson}); Sound.forResult({kind:ok ? 'ok' : 'wrong'});
  logDay(1, Date.now() - PT.t); PT.t = Date.now(); save(); render(true);
 },
 ptNext(){
  const it = PT.items[PT.i], nx = PT.items[PT.i + 1];
  PT.i++; PT.pick = null;
  if (!nx || nx.level !== it.level) {               /* Stufe abgeschlossen: weiter nur, wenn mindestens 50 % */
   const p = placeScores(PT.res)[it.level];
   if (p && p.ok / p.n < 0.5) PT.stop = true;
  }
  render();
 }
});
