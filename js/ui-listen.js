/* ---------- Hörverständnis ----------
   Hörtexte aus content/<sprache>/listen.json. Erst hören, dann Fragen beantworten; der Text mit Übersetzung
   erscheint erst danach. Zeilen werden nacheinander als Aufnahme abgespielt (sonst iOS-Stimme). */
let HV = null;   // {it, ans:{qi: gewählte Antwort}, plays, show}
function listenView(){
 if (HV) return listenRun();
 const items = XT().listen, lg = LG();
 if (!items.length) return `<h1>Hörverständnis</h1><div class="card"><p>Für ${LANGS[LANG()].name} gibt es noch keine Hörtexte.</p></div>`;
 return `<h1>Hörverständnis</h1><p class="mute">Kurze Gespräche und Durchsagen. Hör zu, so oft du willst, und beantworte die Fragen. Den Text siehst du danach.</p>
 ${items.map(it => { const r = extraOf(it.id), after = lessonById(it.after), ready = !after || lg.lessons[after.id];
  return `<button class="card row" style="width:100%;text-align:left" data-act="hvStart" data-id="${it.id}"><span class="say" aria-hidden="true">${svg('speak')}</span><div class="sp"><b>${esc(it.title)}</b><div class="mute">${esc(it.de)}</div><div class="note">${it.level}${after ? ` · passt nach Lektion ${after.nr}${ready ? '' : ' (noch offen)'}` : ''}${r ? ` · bestes Ergebnis ${r.best} %` : ''}</div></div></button>`; }).join('')}`;
}
function listenRun(){
 const it = HV.it, done = it.qs.every((q, i) => HV.ans[i] !== undefined);
 const good = it.qs.filter((q, i) => HV.ans[i] === q.a).length;
 let h = `<div class="prog"><button class="x" data-act="hvQuit" aria-label="Hörtext verlassen">×</button><div class="bar"><i style="width:${Object.keys(HV.ans).length / it.qs.length * 100}%"></i></div></div>
 <div class="card"><span class="tag">Hörverständnis · ${it.level}</span><h2 style="margin:10px 0 2px">${esc(it.title)}</h2><p class="mute">${esc(it.de)}</p><p>${esc(it.intro)}</p>
 <div class="row"><button class="btn sp" data-act="hvPlay">${svg('speak')} ${HV.plays ? 'Nochmal hören' : 'Anhören'}</button><button class="btn sec" data-act="hvSlow" aria-pressed="${!!HV.slow}">Langsam</button></div>
 ${HV.plays ? '' : '<p class="note" style="margin-top:8px">Tipp: Lies zuerst die Fragen, dann hör zu.</p>'}</div>
 <div class="card qs">${it.qs.map((q, qi) => { const a = HV.ans[qi], ok = a === q.a;
  return `<div class="q"><b>${qi + 1}. ${esc(q.q)}</b><div class="opts" style="margin-top:8px">${q.opts.map((o, i) => `<button class="opt ${a === undefined ? '' : i === q.a ? 'good' : i === a ? 'bad' : ''}" data-act="hvPick" data-q="${qi}" data-i="${i}" ${a !== undefined ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>
  ${a === undefined ? '' : `<div class="fb ${ok ? 'ok' : 'warn'}"><strong>${svg(ok ? 'ok' : 'hint')}${ok ? 'Richtig' : 'Nicht ganz'}</strong>${esc(q.why)}</div>`}</div>`; }).join('')}</div>`;
 if (done) {
  const score = Math.round(good / it.qs.length * 100);
  if (!HV.saved) { saveExtra(it.id, score); HV.saved = true; }
  h += `<div class="card"><span class="tag">Ergebnis</span><div class="big" style="margin-top:8px">${good} von ${it.qs.length} richtig</div></div>
  <div class="card"><div class="row"><h3 class="sp" style="margin:0">Text zum Mitlesen</h3><button class="btn sec" data-act="hvPlay">Alles anhören</button></div>${it.lines.map(l => `<div class="line">${sayBtn(l.text)}<div><div class="who">${esc(l.who)}</div><div class="es">${esc(l.text)}</div><div class="de">${esc(l.de)}</div></div></div>`).join('')}</div>
  <div class="row"><button class="btn sec sp" data-act="hvQuit">Zur Übersicht</button>${nextListen() ? `<button class="btn sp" data-act="hvStart" data-id="${nextListen().id}">Nächster Hörtext</button>` : ''}</div>`;
 }
 return h;
}
const nextListen = () => { const xs = XT().listen, i = xs.findIndex(x => x.id === HV.it.id); return xs[i + 1] || null; };
Object.assign(act, {
 hvStart(b){ const it = XT().listen.find(x => x.id === b.dataset.id); if (!it) return; stopSeq(); HV = {it, ans:{}, plays:0, t:Date.now()}; view = 'listen'; render(); },
 hvQuit(){ stopSeq(); SPEED = null; HV = null; render(); },
 hvSlow(){ HV.slow = !HV.slow; render(true); },
 hvPlay(){ HV.plays++; SPEED = HV.slow ? 0.7 : null; playSeq(HV.it.lines.map(l => l.text), () => { SPEED = null; }); render(true); },
 hvPick(b){
  const qi = +b.dataset.q, i = +b.dataset.i, q = HV.it.qs[qi]; if (HV.ans[qi] !== undefined) return;
  HV.ans[qi] = i; const ok = i === q.a; Sound.forResult({kind:ok ? 'ok' : 'wrong'});
  const lg = LG(); lg.answers.push({t:Date.now(), task:'hv:' + HV.it.id + ':' + qi, kind:ok ? 'ok' : 'wrong', tag:'hoeren', words:[]});
  if (lg.answers.length > 1000) lg.answers.splice(0, lg.answers.length - 1000);
  logDay(1, Date.now() - HV.t); HV.t = Date.now(); save(); render(true);
 }
});
