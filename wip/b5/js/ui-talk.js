/* ---------- Gesprächstrainer (Konversation) ----------
   Verzweigte Gespräche aus content/<sprache>/talk.json. Pietro wählt pro Schritt eine Antwort;
   unpassende Antworten zeigen eine Erklärung, dann wählt er neu. Regelbasiert, keine KI. */
let TK = null;   // {s: Szene, node, log:[{who,text,de,me,note}], wrong:{i:true}, why:'', steps, first, miss}
function talk(){
 if (TK) return talkRun();
 const sc = XT().talk, lg = LG();
 if (!sc.length) return `<h1>Konversation</h1><div class="card"><p>Für ${LANGS[LANG()].name} gibt es noch keine Gespräche.</p></div>`;
 return `<h1>Konversation</h1><p class="mute">Alltagsgespräche zum Üben: Du wählst deine Antwort, das Gespräch geht je nach Wahl anders weiter. Regelbasiert, ohne KI.</p>
 ${sc.map(s => { const r = extraOf(s.id), after = lessonById(s.after), ready = !after || lg.lessons[after.id];
  return `<button class="card row" style="width:100%;text-align:left" data-act="talkStart" data-id="${s.id}"><span class="uicon" style="--u:var(--acc)">${UNIT_ICON(s.icon || 'chat')}</span><div class="sp"><b>${esc(s.title)}</b><div class="mute">${esc(s.de)}</div><div class="note">${s.level}${after ? ` · passt nach Lektion ${after.nr}${ready ? '' : ' (noch offen)'}` : ''}${r ? ` · bestes Ergebnis ${r.best} %` : ''}</div></div></button>`; }).join('')}`;
}
function talkNode(){ return TK.s.nodes[TK.node]; }
function talkRun(){
 const s = TK.s, n = talkNode(), head = `<div class="prog"><button class="x" data-act="talkQuit" aria-label="Gespräch verlassen">×</button><div class="bar"><i style="width:${n.end ? 100 : Math.min(90, TK.steps * 15)}%"></i></div></div>`;
 const bubble = (m) => `<div class="line ${m.me ? 'me' : ''}">${sayBtn(m.text)}<div><div class="who">${esc(m.who)}</div><div class="es">${esc(m.text)}</div><div class="de">${esc(m.de)}</div>${m.note ? `<div class="note">${esc(m.note)}</div>` : ''}</div></div>`;
 let html = head + `<div class="card"><span class="tag">${esc(s.title)} · ${esc(s.de)}</span><p style="margin-top:10px">${esc(s.intro)}</p><p><b>Dein Ziel:</b> ${esc(s.goal)}</p></div>`;
 html += `<div class="card talk">${TK.log.map(bubble).join('')}${bubble({who:n.who, text:n.text, de:n.de})}</div>`;
 if (n.end) {
  const score = TK.steps ? Math.round(TK.first / TK.steps * 100) : 100;
  if (!TK.saved) { saveExtra(s.id, score); TK.saved = true; }
  return html + `<div class="card"><span class="tag">Gespräch beendet</span><h2 style="margin-top:10px">${score >= 80 ? 'Sehr gut gemacht' : score >= 50 ? 'Gut gemacht' : 'Weiter üben lohnt sich'}</h2><p>${TK.first} von ${TK.steps} Antworten beim ersten Versuch passend.</p><p class="note">Probier das Gespräch noch einmal mit anderen Antworten: Es geht dann anders weiter.</p></div>
  <div class="row"><button class="btn sec sp" data-act="talkQuit">Zur Übersicht</button><button class="btn sp" data-act="talkStart" data-id="${s.id}">Nochmal</button></div>`;
 }
 html += `<h3>Deine Antwort</h3><div class="opts">${n.opts.map((o, i) => `<button class="opt ${TK.wrong[i] ? 'bad' : ''}" data-act="talkPick" data-i="${i}" ${TK.wrong[i] ? 'disabled' : ''}>${esc(o.text)}${TK.wrong[i] ? `<span class="tr">${esc(o.de)}</span>` : ''}</button>`).join('')}</div>`;
 if (TK.why) html += `<div class="fb warn"><strong>${svg('hint')}Das passt hier nicht</strong>${esc(TK.why)}</div>`;
 return html;
}
Object.assign(act, {
 talkStart(b){ const s = XT().talk.find(x => x.id === b.dataset.id); if (!s) return; stopSeq(); TK = {s, node:s.start, log:[], wrong:{}, why:'', steps:0, first:0, miss:false, t:Date.now()}; view = 'talk'; render(); talkSay(); },
 talkQuit(){ stopSeq(); TK = null; render(); },
 talkPick(b){
  const n = talkNode(), i = +b.dataset.i, o = n.opts[i]; if (!o || n.end) return;
  const lg = LG();
  if (o.bad) {
   TK.wrong[i] = true; TK.why = o.bad; TK.miss = true; Sound.forResult({kind:'wrong'});
   lg.answers.push({t:Date.now(), task:'talk:' + TK.s.id + ':' + TK.node, kind:'wrong', tag:'gespraech', words:[]});
   save(); render(true); return;
  }
  TK.steps++; if (!TK.miss) TK.first++;
  Sound.forResult({kind:'ok'});
  lg.answers.push({t:Date.now(), task:'talk:' + TK.s.id + ':' + TK.node, kind:TK.miss ? 'retry' : 'ok', tag:'gespraech', words:[]});
  if (lg.answers.length > 1000) lg.answers.splice(0, lg.answers.length - 1000);
  logDay(1, Date.now() - TK.t); TK.t = Date.now(); save();
  TK.log.push({who:n.who, text:n.text, de:n.de}, {who:'Pietro', text:o.text, de:o.de, me:true, note:o.note});
  TK.node = o.next; TK.wrong = {}; TK.why = ''; TK.miss = false;
  render(true); talkSay();
  setTimeout(() => { const l = document.querySelector('.talk .line:last-child'); if (l && l.scrollIntoView) l.scrollIntoView({block:'center', behavior:'smooth'}); }, 50);
 }
});
/* Die Zeile der Gesprächsperson vorlesen (wenn Ton eingeschaltet). */
function talkSay(){ if (TK && S.settings.autoplay !== false) playSeq([talkNode().text]); }
