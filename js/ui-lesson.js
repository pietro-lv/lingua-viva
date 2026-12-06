/* ---------- Lektion ---------- */
function startLesson(id){
 const l = COURSE.es.lessons.find(x => x.id === id); if (!l) return;
 P = {l, steps:['intro','dialog','words','grammar', ...l.tasks.map((t, i) => 'task' + i), 'summary'], i:0, res:{}, t:Date.now(), sel:null, inp:'', tok:[], m:{l:null, done:[], err:0, sh:null}};
 view = 'lesson'; render();
}
function lessonView(){
 const l = P.l, s = P.steps[P.i], pr = P.i / (P.steps.length - 1) * 100;
 const head = `<div class="prog"><button class="x" data-act="quit" aria-label="Lektion verlassen">×</button><div class="bar"><i style="width:${pr}%"></i></div></div>`;
 const next = (t = 'Weiter') => `<button class="btn wide" data-act="next" style="margin-top:10px">${t}</button>`;
 if (s === 'intro') return head + `<div class="card"><div class="lhero">${PICTURE('intro')}</div><span class="tag">Lektion ${l.nr} · ${l.minutes} Min.</span><h1 style="margin-top:10px">${esc(l.title)}</h1><p class="mute">${esc(l.de)}</p><p>${esc(l.intro)}</p><p><b>Dein Ziel:</b> ${esc(l.goal)}</p></div>` + next('Los geht’s');
 if (s === 'dialog') return head + `<div class="card"><div class="row"><h2 class="sp">Dialog</h2><button class="btn sec" data-act="playDialog">Alles anhören</button></div>${l.dialog.map(d => `<div class="line">${sayBtn(d.es)}<div><div class="who">${esc(d.who)}</div><div class="es">${esc(d.es)}</div><div class="de">${esc(d.de)}</div></div></div>`).join('')}</div>` + next();
 if (s === 'words') return head + `<h2>Neue Wörter</h2><div class="tiles">${l.words.map(w => `<div class="tile"><div class="pic">${PICTURE(w.id)}</div><div class="tb"><div class="row" style="flex-wrap:nowrap;align-items:flex-start"><div class="sp"><b class="es2">${esc(w.es)}</b><div class="de">${esc(w.de)}</div></div>${sayBtn(w.es)}</div><div class="note">${esc(w.note)}</div><div style="margin-top:8px;font-size:15px"><b>${esc(w.ex)}</b><span class="tr">${esc(w.exde)}</span></div></div></div>`).join('')}</div>` + next();
 if (s === 'grammar') return head + `<div class="card gram">${l.grammar}</div>` + next('Zu den Übungen');
 if (s === 'summary') return head + summary();
 return head + taskView(l.tasks[+s.slice(4)]);
}
function taskView(t){
 const r = P.res[t.id], done = !!r;
 let body = '';
 if (t.type === 'pic') {
  const hide = t.audio && !P.showText && !done;
  body = `<div class="row" style="margin-bottom:14px">${sayBtn(t.say, 'Anhören')}${hide ? '<button class="btn sec" data-act="showText">Text zeigen</button>' : `<div class="es">${esc(t.say)}${done ? `<span class="tr">${esc(deOf(t.say))}</span>` : ''}</div>`}</div><div class="picopts">${t.opts.map((id, i) => `<button class="picopt ${done ? (i === t.a ? 'good' : i === P.sel ? 'bad' : '') : P.sel === i ? 'sel' : ''}" data-act="pick" data-i="${i}" ${done ? 'disabled' : ''} aria-label="Bild ${i + 1}">${PICTURE(id)}${done ? `<span>${esc(WORDS[id].es)}<br><small>${esc(WORDS[id].de)}</small></span>` : ''}</button>`).join('')}</div>`;
 } else if (t.type === 'mc' || t.type === 'listen') {
  body = (t.type === 'listen' ? `<div class="row" style="margin-bottom:14px">${sayBtn(t.say, 'Satz anhören')}<button class="btn sec" data-act="showText" ${P.showText ? 'disabled' : ''}>${P.showText ? esc(t.say) : 'Kein Ton? Text zeigen'}</button></div>` : '') +
   `<div class="opts">${t.opts.map((o, i) => `<button class="opt ${done ? (i === t.a ? 'good' : i === P.sel ? 'bad' : '') : P.sel === i ? 'sel' : ''}" data-act="pick" data-i="${i}" ${done ? 'disabled' : ''}>${esc(o)}${done && deOf(o) && t.type !== 'mc' || (done && t.type === 'mc' && deOf(o) && deOf(o) !== o) ? `<span class="tr">${esc(deOf(o))}</span>` : ''}</button>`).join('')}</div>`;
 } else if (t.type === 'match') {
  const m = P.m; if (!m.sh) m.sh = t.pairs.map((_, i) => i).sort((a, b) => ((a * 7 + 3) % 5) - ((b * 7 + 3) % 5));
  body = `<div class="match"><div class="col">${t.pairs.map((p, i) => `<button class="opt ${m.done.includes(i) ? 'done' : m.l === i ? 'sel' : ''}" data-act="mL" data-i="${i}" ${m.done.includes(i) ? 'disabled' : ''}>${esc(p[0])}</button>`).join('')}</div><div class="col">${m.sh.map(i => `<button class="opt ${m.done.includes(i) ? 'done' : ''}" data-act="mR" data-i="${i}" ${m.done.includes(i) ? 'disabled' : ''}>${esc(t.pairs[i][1])}</button>`).join('')}</div></div>`;
 } else if (t.type === 'order') {
  const pool = t.tokens.map((x, i) => i).filter(i => !P.tok.includes(i));
  body = `<div class="tok" aria-label="Dein Satz">${P.tok.map((i, k) => `<button data-act="untok" data-k="${k}" ${done ? 'disabled' : ''}>${esc(t.tokens[i])}</button>`).join('') || '<span class="mute" style="padding:10px">Tippe die Wörter in der richtigen Reihenfolge an.</span>'}</div><div class="tok pool">${pool.map(i => `<button data-act="tok" data-i="${i}" ${done ? 'disabled' : ''}>${esc(t.tokens[i])}</button>`).join('')}</div>`;
 } else {
  body = `${t.de && t.type === 'translate' ? `<div class="row" style="margin-bottom:12px">${t.toDe ? sayBtn(t.de) : ''}<div class="es">${esc(t.de)}</div></div>` : ''}
  ${t.type === 'gap' ? `<div class="es" style="margin-bottom:10px">${esc(t.before)} <span style="color:var(--acc)">____</span> ${esc(t.after)}${t.de ? `<span class="tr">${esc(t.de)}</span>` : ''}</div>` : ''}
  <input class="ans" id="ans" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="${t.toDe ? 'de' : 'es'}" placeholder="${t.toDe ? 'Auf Deutsch' : 'Auf Spanisch'}" value="${esc(P.inp)}" ${done ? 'disabled' : ''} aria-label="Deine Antwort">
  ${t.toDe || done ? '' : `<div class="keys">${['á','é','í','ó','ú','ñ','ü'].map(k => `<button data-act="key" data-k="${k}" aria-label="${k} einfügen">${k}</button>`).join('')}</div>`}`;
 }
 const can = t.type === 'match' ? false : t.type === 'order' ? P.tok.length > 0 : (t.type === 'mc' || t.type === 'listen' || t.type === 'pic') ? P.sel !== null : true;
 return `<div class="card"><span class="tag">Übung</span><h2 style="margin-top:10px">${esc(t.q)}</h2>${body}${done ? feedback(r, t) : ''}</div>` +
  (done ? `<button class="btn wide" data-act="next">Weiter</button>` : t.type === 'match' ? '' : `<button class="btn wide" data-act="check" ${can ? '' : 'disabled'}>Prüfen</button>`);
}
function feedback(r, t){
 if (r.kind === 'ok') return `<div class="fb ok"><strong>${svg('ok')}Richtig</strong>${t.type === 'gap' || t.type === 'order' || (t.type === 'translate' && !t.toDe) ? `<span class="tr">${esc(t.type === 'order' ? t.q.replace(/^.*«|»$/g, '') : t.de)}</span>` : ''}${r.a && norm(r.a) !== norm(r.input || '') && r.input ? '' : ''}${t.answers && t.answers.length > 1 ? `<span class="note">Auch richtig: ${t.answers.filter(a => norm(a) !== norm(r.a || '')).map(esc).join(' · ')}</span>` : ''}</div>`;
 if (r.kind === 'typo') return `<div class="fb ok"><strong>${svg('ok')}Richtig, mit kleinem Tippfehler</strong>Gemeint ist: <b>${esc(r.a)}</b></div>`;
 if (r.kind === 'accent') return `<div class="fb warn"><strong>${svg('hint')}Fast richtig</strong>Achte auf den Akzent: <b>${(r.miss.length ? r.miss : [r.a]).map(esc).join(', ')}</b>. Akzente gehören im Spanischen zum Wort und können die Bedeutung ändern (sí heisst «ja», si heisst «wenn»).</div>`;
 if (r.kind === 'match') return `<div class="fb ${r.err ? 'warn' : 'ok'}"><strong>${svg(r.err ? 'hint' : 'ok')}${r.err ? 'Geschafft, mit ' + r.err + (r.err === 1 ? ' Fehlversuch' : ' Fehlversuchen') : 'Alles richtig zugeordnet'}</strong></div>`;
 const tde = t.toDe ? '' : (t.type === 'translate' ? t.de : t.type === 'gap' ? t.de : deOf(r.a));
 return `<div class="fb warn"><strong>${svg('hint')}Noch nicht ganz</strong>Richtig ist: <b>${esc(r.a)}</b>${tde ? `<span class="tr">${esc(tde)}</span>` : ''}${esc(r.why || t.explain)}</div>`;
}
function record(t, res){
 P.res[t.id] = res; Sound.forResult(res);
 const lg = LG(); lg.answers.push({t:Date.now(), task:L1.id + ':' + t.id, kind:res.kind === 'match' ? (res.err ? 'wrong' : 'ok') : res.kind, tag:t.tag, words:t.words});
 if (lg.answers.length > 1000) lg.answers.splice(0, lg.answers.length - 1000);
 logDay(1, Date.now() - P.t); P.t = Date.now(); save();
}
function summary(){
 const l = P.l, res = Object.values(P.res), good = res.filter(r => r.kind === 'ok' || r.kind === 'typo' || (r.kind === 'match' && !r.err)).length, score = Math.round(good / l.tasks.length * 100);
 const tags = {}; l.tasks.forEach(t => { const r = P.res[t.id]; if (r && (r.kind === 'wrong' || r.kind === 'accent' || (r.kind === 'match' && r.err))) { const k = r.kind === 'accent' ? 'akzent' : t.tag; tags[k] = (tags[k] || 0) + 1; } });
 if (!P.saved) {
  const lg = LG(), weak = new Set(); l.tasks.forEach(t => { const r = P.res[t.id]; if (r && r.kind !== 'ok' && r.kind !== 'typo' && !(r.kind === 'match' && !r.err)) (t.words || []).forEach(w => weak.add(w)); });
  for (const w of l.words) { const c = lg.cards[w.id]; if (c && c.seen) { if (weak.has(w.id)) lg.cards[w.id] = SRS.next(c, 0); continue; } lg.cards[w.id] = weak.has(w.id) ? {...SRS.next({}, 0), lapses:0} : SRS.next({}, 4); }
  const prev = lg.lessons[l.id]; lg.lessons[l.id] = {done:true, score:Math.max(score, prev ? prev.score : 0), date:Date.now(), runs:(prev ? prev.runs : 0) + 1};
  P.saved = true; save();
 }
 const tl = Object.entries(tags);
 return `<div class="card"><span class="tag">Lernkontrolle</span><h1 style="margin-top:10px">${score >= 80 ? '¡Muy bien!' : score >= 50 ? 'Gut gemacht' : 'Ein guter Anfang'}</h1><div class="big" style="margin-bottom:8px">${score} % richtig</div><p class="mute">${good} von ${l.tasks.length} Übungen ohne Fehler. Die Wörter dieser Lektion sind jetzt im Wiederholungsplan.</p></div>
 <div class="card"><h3>Deine Fehlerauswertung</h3>${tl.length ? tl.map(([k, n]) => `<p><b>${esc(TAGS[k][0])}</b> · ${n}×<br><span class="note">${esc(TAGS[k][1])}</span></p>`).join('') + '<p class="note">Wörter mit Fehlern kommen in 10 Minuten wieder, die übrigen morgen.</p>' : '<p>Keine Fehler. Die Wörter kommen morgen zur ersten Wiederholung.</p>'}</div>
 <button class="btn wide" data-act="finish">Fertig</button>`;
}
function afterLesson(){
 const d = $('#dans');
 if (d) { d.addEventListener('input', () => { D.inp = d.value; }); d.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); act.dcheck(); } }); }
 const a = $('#ans');
 if (a) { a.addEventListener('input', () => { P.inp = a.value; }); a.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); act.check(); } }); }
}
