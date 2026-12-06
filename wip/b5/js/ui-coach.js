/* ---------- Sprachcoach (regelbasiert, keine KI) ----------
   Empfehlungen aus dem Lernstand: fällige Wiederholungen, nächste Lektion, Schwächen aus der Fehlerauswertung,
   passende Gespräche und Hörtexte. «Gezielt üben» stellt Übungen aus bearbeiteten Lektionen zu einer Fehlerkategorie zusammen.
   «Nachschlagen» durchsucht Grammatik, Fehlerkategorien und Wörter (einfache Textsuche). */
let coachQ = '';
function coachWeak(){
 const lg = LG(), since = Date.now() - 30*DAY, by = {};
 for (const a of lg.answers) {
  if (a.t < since || !a.tag) continue;
  const k = a.kind === 'accent' ? 'akzent' : a.tag, b = by[k] = by[k] || {n:0, bad:0};
  b.n++; if (a.kind === 'wrong' || a.kind === 'accent') b.bad++;
 }
 return Object.entries(by).filter(([, b]) => b.bad >= 2).map(([k, b]) => ({k, n:b.n, bad:b.bad, rate:b.bad / b.n})).sort((a, b) => b.bad - a.bad || b.rate - a.rate);
}
/* Übungen zu einer Fehlerkategorie aus bearbeiteten Lektionen (höchstens 8, gemischt). */
function coachTasks(tag){
 const lg = LG(), out = [];
 for (const l of CUR().lessons) {
  if (!lg.lessons[l.id]) continue;
  for (const t of l.tasks) if (t.tag === tag || (tag === 'akzent' && t.type === 'translate' && !t.toDe && LANG() === 'es')) out.push({...t, id:l.id + ':' + t.id});
 }
 for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
 return out.slice(0, 8);
}
function coachTips(){
 const lg = LG(), c = CUR(), tips = [], due = SRS.dueList().length, x = XT();
 const next = c.lessons.find(l => !lg.lessons[l.id]);
 const today = (lg.days[dayKey()] || {tasks:0}).tasks, goal = S.settings.goal;
 if (due) tips.push({t:`${due} ${due === 1 ? 'Wort ist' : 'Wörter sind'} zur Wiederholung fällig.`, d:'Wiederholen festigt das Gelernte am stärksten. Beginne damit.', b:`<button class="btn" data-act="go" data-v="review">Wiederholen</button>`});
 if (next) tips.push({t:`Nächste Lektion: ${next.nr}. ${next.title}`, d:`${next.de} · etwa ${next.minutes} Minuten.`, b:`<button class="btn" data-act="start" data-id="${next.id}">Starten</button>`});
 const weak = coachWeak()[0];
 if (weak && coachTasks(weak.k).length) tips.push({t:`Schwachpunkt: ${(TAGS[weak.k] || [weak.k])[0]}`, d:`${weak.bad} Fehler in den letzten 30 Tagen. ${(TAGS[weak.k] || ['', ''])[1]}`, b:`<button class="btn" data-act="coachDrill" data-tag="${esc(weak.k)}">Gezielt üben</button>`});
 const sc = x.talk.find(s => (!s.after || lg.lessons[s.after]) && !extraOf(s.id));
 if (sc) tips.push({t:`Gespräch üben: ${sc.title}`, d:sc.de, b:`<button class="btn sec" data-act="talkStart" data-id="${sc.id}">Gespräch starten</button>`});
 const hv = x.listen.find(h => (!h.after || lg.lessons[h.after]) && !extraOf(h.id));
 if (hv) tips.push({t:`Hörtext: ${hv.title}`, d:hv.de, b:`<button class="btn sec" data-act="hvStart" data-id="${hv.id}">Anhören</button>`});
 if (!lg.placement && x.placement.length) tips.push({t:'Einstufungstest', d:'Zehn Minuten, zeigt dir, wo du stehst (ohne Zertifikat).', b:`<button class="btn sec" data-act="go" data-v="placement">Test machen</button>`});
 if (today >= goal) tips.push({t:'Tagesziel erreicht.', d:'Alles Weitere heute ist ein Bonus. Regelmässig wenig ist besser als selten viel.', b:''});
 if (!S.meta.lastBackup || Date.now() - S.meta.lastBackup > 14*DAY) tips.push({t:'Datensicherung', d:'Deine letzte Sicherung ist älter als zwei Wochen. Eine Sicherungsdatei schützt deinen Lernstand.', b:`<button class="btn sec" data-act="go" data-v="more">Sichern</button>`});
 return tips;
}
function coachSearch(q){
 const n = strip(norm(q)); if (n.length < 2) return '';
 const hit = s => strip(norm(s)).includes(n), out = [];
 const mark = s => { const i = strip(s.toLowerCase()).indexOf(strip(q.toLowerCase().trim())); return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + q.trim().length)) + '</mark>' + esc(s.slice(i + q.trim().length)); };
 for (const l of CUR().lessons) {
  const parts = l.grammar.split(/(?=<h2>)/);
  for (const p of parts) {
   const plain = p.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
   if (!hit(plain)) continue;
   const h = (p.match(/<h2>(.*?)<\/h2>/) || ['', 'Grammatik'])[1].replace(/<[^>]+>/g, '');
   out.push(`<details class="card gram"><summary><b>${esc(h)}</b> <span class="mute">Lektion ${l.nr}: ${esc(l.title)}</span></summary>${p}</details>`);
  }
 }
 for (const [k, [t, tip]] of Object.entries(TAGS)) if (hit(t) || hit(tip)) out.push(`<div class="card"><b>${mark(t)}</b><p class="note">${mark(tip)}</p></div>`);
 const ws = wordsOf(LANG()).filter(w => hit(w.text) || hit(w.de)).slice(0, 12);
 if (ws.length) out.push(`<div class="card"><h3>Wörter</h3>${ws.map(w => `<div class="line">${sayBtn(w.text)}<div><b>${mark(w.text)}</b><div class="de">${mark(w.de)}</div><div class="note">${esc(w.ex || '')} · ${esc(w.exde || '')}</div></div></div>`).join('')}</div>`);
 return out.length ? out.slice(0, 20).join('') : '<p class="mute">Nichts gefunden. Versuche ein anderes Wort, deutsch oder in der Lernsprache.</p>';
}
function coach(){
 const tips = coachTips(), weak = coachWeak().slice(0, 4);
 return `<h1>Sprachcoach</h1><p class="mute">Persönliche Empfehlungen aus deinem Lernstand. Der Coach arbeitet mit festen Regeln, nicht mit KI, und alles bleibt auf deinem Gerät.</p>
 <div class="card"><h3>Heute für dich</h3>${tips.length ? tips.map(t => `<div class="line"><div class="sp"><b>${esc(t.t)}</b><div class="note">${esc(t.d)}</div></div>${t.b}</div>`).join('') : '<p>Alles erledigt. Schau morgen wieder vorbei.</p>'}</div>
 <div class="card"><h3>Deine Fehler (30 Tage)</h3>${weak.length ? weak.map(w => `<div class="line"><div class="sp"><b>${esc((TAGS[w.k] || [w.k])[0])}</b> · ${w.bad} von ${w.n} falsch<div class="note">${esc((TAGS[w.k] || ['', ''])[1])}</div></div>${coachTasks(w.k).length ? `<button class="btn sec" data-act="coachDrill" data-tag="${esc(w.k)}">Üben</button>` : ''}</div>`).join('') : '<p class="mute">Noch zu wenig Fehler für eine Auswertung. Gut so.</p>'}</div>
 <div class="card"><h3>Nachschlagen</h3><p class="note">Suche in Grammatik, Tipps und Wörtern, z. B. «Artikel», «ser», «Uhrzeit», «like».</p><input class="search" id="cq" type="search" placeholder="Stichwort" value="${esc(coachQ)}" aria-label="Im Kurs nachschlagen"><div id="cres">${coachSearch(coachQ)}</div></div>
 <div class="card"><h3>Mehr üben</h3><div class="chips"><button class="chip" data-act="go" data-v="talk">Gespräche</button><button class="chip" data-act="go" data-v="listen">Hörverständnis</button><button class="chip" data-act="go" data-v="placement">Einstufungstest</button><button class="chip" data-act="go" data-v="verbs">Konjugation</button></div></div>`;
}
Object.assign(act, {
 coachDrill(b){
  const tag = b.dataset.tag, tasks = coachTasks(tag); if (!tasks.length) return;
  const l = {id:'coach', coach:true, lang:LANG(), level:'', nr:'', minutes:5, title:'Gezielt üben', de:(TAGS[tag] || [tag])[0], intro:'', goal:'', dialog:[], words:[], grammar:'', tasks};
  P = {l, steps:[...tasks.map((t, i) => 'task' + i), 'summary'], i:0, res:{}, t:Date.now(), sel:null, inp:'', tok:[], m:{l:null, done:[], err:0, sh:null}};
  view = 'lesson'; render();
 }
});
document.addEventListener('input', e => { if (e.target.id === 'cq') { coachQ = e.target.value; const r = $('#cres'); if (r) r.innerHTML = coachSearch(coachQ); } });
