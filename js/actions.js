/* ================= Aktionen ================= */
const act = {
 go(b){ view = b.dataset.v; if (view !== 'review') R = null; if (view !== 'verbs') D = null; stopSeq(); TK = null; HV = null; PT = null; SPEED = null; dialog = null; render(); },
 tense(b){ vb.t = b.dataset.t; render(true); },
 selT(b){ const t = b.dataset.t, i = vb.sel.indexOf(t); if (i < 0) vb.sel.push(t); else vb.sel.splice(i, 1); render(true); },
 only(b){ vb.only = b.dataset.o === '1'; render(true); },
 drillStart(){ const L = VL(), pool = vb.only && L.VB[vb.v] ? [L.VB[vb.v]] : L.VERBS, items = drillItems(L, pool, vb.sel); if (!items.length) return toast('Für diese Auswahl gibt es keine Formen. Wähle eine andere Zeitform oder «Alle Verben».'); D = {items, i:0, res:[], inp:'', t:Date.now()}; view = 'verbs'; render(); },
 dcheck(){ if (!D || D.res[D.i]) return; const L = VL(), it = D.items[D.i], v = L.VB[it.v], form = L.CONJ(v)[it.t][it.p], val = ($('#dans') || {}).value ?? D.inp; const r = check(val, L.alts(v, it.t, it.p, form)); if (r.kind === 'empty') return; D.res[D.i] = r; Sound.forResult(r); D.inp = val; const lg = LG(); lg.answers.push({t:Date.now(), task:'conj:' + it.t + ':' + it.v + ':' + it.p, kind:r.kind, tag:'konjugation', words:[]}); logDay(1, Date.now() - D.t); D.t = Date.now(); save(); render(true); },
 dnext(){ D.i++; D.inp = ''; render(); },
 dquit(){ D = null; render(); },
 lv(b){ lvSel = b.dataset.l; render(true); },
 car(b){ const c = $('#car'); if (c) c.scrollBy({left:(+b.dataset.d) * c.clientWidth * 0.8, behavior:'smooth'}); },
 soonUnit(){ toast('Diese Einheit ist in Vorbereitung und folgt mit einem der nächsten Updates.'); },
 lang(b){ const l = b.dataset.l; if (!COURSE[l] || l === LANG()) return; S.settings.lang = l; R = null; D = null; P = null; TK = null; HV = null; PT = null; save(); Speech.pick(); if (['lesson', 'verbs'].includes(view)) view = 'home'; render(); },

 start(b){ startLesson(b.dataset.id); },
 say(b){ Speech.say(b.dataset.say); },
 playDialog(){ const ls = P.l.dialog.map(d => d.text); let i = 0; const step = () => { if (i < ls.length) Speech.say(ls[i++], () => setTimeout(step, 350)); }; step(); },
 next(){ P.i = Math.min(P.i + 1, P.steps.length - 1); P.sel = null; P.inp = ''; P.tok = []; P.showText = false; P.m = {l:null, done:[], err:0, sh:null}; P.t = P.t || Date.now(); render(); },
 quit(){ dialog = `<div class="dlg"><div class="card" role="dialog" aria-modal="true"><h3>Lektion verlassen?</h3><p class="note">Bereits gelöste Übungen bleiben in deiner Statistik.</p><div class="row"><button class="btn sec sp" data-act="closeDlg">Weiterlernen</button><button class="btn sp" data-act="quitYes">Verlassen</button></div></div></div>`; render(); },
 quitYes(){ dialog = null; P = null; view = 'courses'; render(); },
 finish(){ view = P && P.l.levelTest ? 'courses' : P && P.l.coach ? 'coach' : 'home'; P = null; render(); },
 pick(b){ P.sel = +b.dataset.i; render(true); },
 showText(){ P.showText = true; render(); },
 key(b){ const a = $('#ans') || $('#dans'); if (!a) return; const s = a.selectionStart ?? a.value.length, e = a.selectionEnd ?? s; a.value = a.value.slice(0, s) + b.dataset.k + a.value.slice(e); if (P) P.inp = a.value; if (D) D.inp = a.value; a.focus(); try { a.setSelectionRange(s + 1, s + 1); } catch (x) {} },
 tok(b){ P.tok.push(+b.dataset.i); render(); },
 untok(b){ P.tok.splice(+b.dataset.k, 1); render(); },
 mL(b){ P.m.l = +b.dataset.i; render(); },
 mR(b){
  const t = P.l.tasks[+P.steps[P.i].slice(4)], i = +b.dataset.i, m = P.m;
  if (m.l === null) return;
  if (m.l === i) { m.done.push(i); m.l = null; if (m.done.length === t.pairs.length) record(t, {kind:'match', err:m.err}); else Sound.play('tick'); }
  else { m.err++; m.l = null; Sound.play('bad'); b.classList.add('bad'); setTimeout(render, 450); return; }
  render();
 },
 check(){
  const t = P.l.tasks[+P.steps[P.i].slice(4)]; if (!t || P.res[t.id]) return;
  let r;
  if (PICKS.includes(t.type)) { if (P.sel === null) return; r = P.sel === t.a ? {kind:'ok'} : {kind:'wrong', a:t.type === 'pic' ? WORDS[t.opts[t.a]].text : t.type === 'error' ? fixed(t) : t.opts[t.a]}; }
  else if (t.type === 'order') r = check(P.tok.map(i => t.tokens[i]).join(' '), t.answers, t.wrongs);
  else { const v = ($('#ans') || {}).value ?? P.inp; P.inp = v; r = t.type === 'gap' ? check(v, t.answers, t.wrongs) : check(v, t.answers, t.wrongs); if (r.kind === 'empty') return; r.input = v; }
  if (t.type === 'order' && r.kind === 'typo') r = {kind:'wrong', a:t.answers[0]};
  record(t, r); render();
 },
 reveal(){ R.show = true; render(); if (WORDS[R.q[R.i]]) Speech.say(WORDS[R.q[R.i]].text); },
 grade(b){
  const id = R.q[R.i], g = +b.dataset.g, lg = LG();
  if (!R.free) { lg.cards[id] = SRS.next(lg.cards[id] || {}, g); if (g < 3) R.q.push(id); }
  lg.answers.push({t:Date.now(), task:'review:' + id, kind:g < 3 ? 'wrong' : 'ok', tag:'wortschatz', words:[id]});
  logDay(1, Date.now() - R.t); R.t = Date.now(); R.n++; R.i++; R.show = false; save(); render();
 },
 practiceAll(){ R = {q:Object.keys(LG().cards).filter(id => LG().cards[id].seen && WORDS[id]), i:0, show:false, free:true, t:Date.now(), n:0}; render(); },
 endReview(){ R = null; view = 'practice'; render(); },
 fav(b){ const f = LG().fav, id = b.dataset.id; if (f[id]) delete f[id]; else f[id] = true; save(); const l = $('#dlist'); if (l) l.innerHTML = dictList(); else render(); },
 dictF(b){ dictF = b.dataset.f; render(); },
 rate(b){ S.settings.rate = +b.dataset.r; save(); render(); },
 goal(b){ S.settings.goal = +b.dataset.g; save(); render(); },
 closeDlg(b, e){ if (e && e.target.closest('.card') && !e.target.closest('[data-act=closeDlg].btn')) return; dialog = null; render(); },
 export(){
  dialog = `<div class="dlg"><div class="card" role="dialog" aria-modal="true"><h3>Sicherung erstellen</h3><p class="note">Speichere die Datei in der Dateien-App oder in iCloud Drive. Im Prototyp-Fenster geht das Speichern als Datei nicht; kopiere dann den Text und lege ihn zum Beispiel in einer Notiz ab.</p><textarea id="bk" readonly>${esc(backupJSON())}</textarea><div class="row" style="margin-top:10px"><button class="btn sp" data-act="saveFile">Als Datei sichern</button><button class="btn sec sp" data-act="copy">Text kopieren</button></div><button class="btn sec wide" style="margin-top:10px" data-act="closeDlg">Schliessen</button></div></div>`;
  render();
 },
 async copy(){ const t = $('#bk').value; try { await navigator.clipboard.writeText(t); S.meta.lastBackup = Date.now(); save(); toast('Sicherung kopiert. Bewahre den Text gut auf.'); } catch (e) { $('#bk').select(); toast('Kopieren wurde blockiert. Markiere den Text im Feld und kopiere ihn von Hand.'); } },
 async saveFile(){
  const t = $('#bk').value, name = 'linguaviva-sicherung-' + dayKey() + '.json';
  try {
   const file = new File([t], name, {type:'application/json'});
   if (navigator.canShare && navigator.canShare({files:[file]})) { await navigator.share({files:[file], title:name}); }
   else { const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.append(a); a.click(); a.remove(); }
   S.meta.lastBackup = Date.now(); save(); toast('Sicherung erstellt: ' + name);
  } catch (e) { if (e && e.name === 'AbortError') return; toast('Speichern als Datei ist hier nicht möglich. Nutze «Text kopieren».'); }
 },
 importShow(){
  dialog = `<div class="dlg"><div class="card" role="dialog" aria-modal="true"><h3>Sicherung einlesen</h3><p class="note">Wähle eine Sicherungsdatei oder füge den kopierten Text ein. Vor dem Ersetzen zeigt die App, was die Sicherung enthält.</p><input type="file" id="bkf" accept=".json,application/json,text/plain" style="margin-bottom:10px"><textarea id="bkt" placeholder="Oder Text hier einfügen"></textarea><div class="row" style="margin-top:10px"><button class="btn sec sp" data-act="closeDlg">Abbrechen</button><button class="btn sp" data-act="importCheck">Prüfen</button></div></div></div>`;
  render();
 },
 async importCheck(){
  const f = $('#bkf').files && $('#bkf').files[0], txt = f ? await f.text() : $('#bkt').value;
  const v = validate(txt);
  if (v.err) { toast(v.err); return; }
  act._pending = v;
  const sum = k => { const x = v.data.langs[k]; return `${LANGS[k].name}: ${Object.keys(x.lessons).length} Lektionen, ${Object.values(x.cards).filter(c => c.seen).length} Wörter geübt`; };
  const older = v.created && S.meta.saved && v.created < S.meta.saved;
  dialog = `<div class="dlg"><div class="card" role="dialog" aria-modal="true"><h3>Sicherung gefunden</h3><p>Erstellt: ${fmtDate(v.created)}<br>${sum('es')}<br>${sum('en')}</p>${older ? '<p class="fb warn" style="margin-top:0">Diese Sicherung ist älter als dein aktueller Stand. Neuere Fortschritte gehen verloren.</p>' : ''}<p class="note">Dein aktueller Stand wird vorher intern gesichert.</p><div class="row"><button class="btn sec sp" data-act="closeDlg">Abbrechen</button><button class="btn sp" data-act="importYes">Ersetzen</button></div></div></div>`;
  render();
 },
 async importYes(){ const v = act._pending; if (!v) return; await Store.set('pre-import', S); S = v.data; applyTheme(); act._pending = null; dialog = null; save(); toast('Sicherung eingelesen.'); },
 swUpdate(){ dialog = null; Media.halt = true; render(true); if (act._sw) act._sw.postMessage('skipWaiting'); },
 sound(b){ S.settings.sound = b.dataset.o === '1'; save(); render(true); if (S.settings.sound) Sound.play('ok'); },
 voiceMode(b){ S.settings.voiceMode = b.dataset.o; save(); render(true); },
 theme(){ S.settings.theme = darkNow() ? 'light' : 'dark'; save(); applyTheme(); render(true); },
 themeSet(b){ S.settings.theme = b.dataset.o; save(); applyTheme(); render(true); },
 photos(b){ S.settings.photos = b.dataset.o === '1'; save(); render(true); },
 soundTest(){ const on = S.settings.sound; S.settings.sound = true; Sound.play('ok'); setTimeout(() => { Sound.play('bad'); S.settings.sound = on; }, 650); },
 resetAsk(){ dialog = `<div class="dlg"><div class="card" role="dialog" aria-modal="true"><h3>Wirklich alles zurücksetzen?</h3><p class="note">Aller Lernfortschritt auf diesem Gerät wird gelöscht. Erstelle vorher eine Sicherung, wenn du ihn behalten willst.</p><div class="row"><button class="btn sec sp" data-act="closeDlg">Abbrechen</button><button class="btn sp" data-act="resetYes">Zurücksetzen</button></div></div></div>`; render(); },
 async resetYes(){ await Store.set('pre-reset', S); S = fresh(); dialog = null; R = null; save(); view = 'home'; render(); }
};
document.addEventListener('click', e => {
 const b = e.target.closest('[data-act]'); if (!b) return;
 const a = b.dataset.act;
 if (a === 'closeDlg') { if (b.classList.contains('dlg') && e.target !== b) return; dialog = null; render(); return; }
 if (act[a]) { e.preventDefault(); act[a](b); }
});
document.addEventListener('change', e => { if (e.target.id === 'vsel') { vb.v = e.target.value; render(true); } if (e.target.id === 'vvoice') { S.settings.voices = {...(S.settings.voices || {}), [LANG()]:e.target.value}; if (LANG() === 'es') S.settings.voice = e.target.value; save(); Speech.pick(); Speech.tts(TEST_SAY[LANG()]); render(true); } });
document.addEventListener('input', e => { if (e.target.id === 'dq') { dictQ = e.target.value; const l = $('#dlist'); if (l) l.innerHTML = dictList(); } });

/* Alle Texte, die die App vorlesen kann, je Sprache (für die Erzeugung der Tonaufnahmen mit tools/make_audio.py). */
const TEST_SAY = {es:'Hola, ¿cómo estás? Mucho gusto.', en:'Hi, how are you? Nice to meet you.'};
function speakables(){
 const out = {};
 for (const lang of Object.keys(LANGS)) {
  const set = new Set([TEST_SAY[lang]]);
  for (const l of (COURSE[lang] || {lessons:[]}).lessons) {
   for (const d of l.dialog || []) set.add(d.text);
   for (const w of l.words || []) { set.add(w.text); set.add(w.ex); }
   for (const t of l.tasks || []) {
    if (t.say) set.add(t.say);
    if (t.type === 'translate' && t.toDe && t.de) set.add(t.de);
    for (const c of t.context || []) set.add(c.text);
   }
  }
  const X = EXTRA[lang] || {talk:[], listen:[], placement:[]};
  for (const s of X.talk) for (const n of Object.values(s.nodes || {})) { set.add(n.text); for (const o of n.opts || []) set.add(o.text); }
  for (const it of X.listen) for (const l of it.lines || []) set.add(l.text);
  for (const it of X.placement) if (it.say) set.add(it.say);
  const L = VL_ALL[lang];
  if (L) {
   for (const t of L.TENSES) set.add(t[5]);
   for (const v of L.VERBS) { set.add(v.i); const r = L.CONJ(v); for (const t of L.TENSES) { const f = r[t[0]]; if (Array.isArray(f)) f.forEach(x => x && set.add(x)); } }
  }
  out[lang] = [...set].filter(Boolean);
 }
 return out;
}
window.LV_TEST = {ready:false, cur:() => P && /^task/.test(P.steps[P.i]) ? P.l.tasks[+P.steps[P.i].slice(4)] : null, step:() => P ? P.steps[P.i] : view, ids:lang => ((COURSE[lang] || {}).lessons || []).map(l => l.id), canon, CONJ, VB, check, DE_CONJ, VL_ALL, drillForm:() => { if (!D || !D.items[D.i]) return null; const L = VL(), it = D.items[D.i]; return L.CONJ(L.VB[it.v])[it.t][it.p]; }, speakables, COURSE, WORDS, extra:() => XT(), mediaTotal:() => Media.list().length, audioUrl:(l, t) => Rec.url(l, t)};
