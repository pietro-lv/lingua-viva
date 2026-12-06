/* ---------- Wiederholungen ---------- */
function review(){
 if (!R) {
  const due = SRS.dueList(), seen = Object.keys(LG().cards).filter(id => LG().cards[id].seen && WORDS[id]);
  const nextDue = Object.values(LG().cards).filter(c => c.seen).map(c => c.due).sort((a, b) => a - b)[0];
  if (!due.length) return `<h1>Wiederholungen</h1><div class="card"><p>${seen.length ? 'Gerade ist nichts fällig. Nächste Wiederholung: ' + fmtDate(nextDue) + '.' : 'Noch keine Wörter gelernt. Starte zuerst Lektion 1.'}</p>${seen.length ? '<button class="btn sec" data-act="practiceAll">Trotzdem üben (ohne Wertung)</button>' : `<button class="btn" data-act="start" data-id="${LANG()}-a1-01">Lektion 1 starten</button>`}</div>`;
  R = {q:due.slice(0, 30), i:0, show:false, free:false, t:Date.now(), n:0};
 }
 if (R.i >= R.q.length) { const n = R.n; logDay(0, 0); R = null; return `<h1>Geschafft</h1><div class="card"><p>Du hast ${n} Karten wiederholt. Die nächsten kommen zum passenden Zeitpunkt wieder.</p><button class="btn" data-act="go" data-v="home">Zur Startseite</button></div>`; }
 const id = R.q[R.i], w = WORDS[id], c = LG().cards[id] || {};
 return `<div class="prog"><button class="x" data-act="endReview" aria-label="Beenden">×</button><div class="bar"><i style="width:${R.i / R.q.length * 100}%"></i></div><small>${R.i + 1}/${R.q.length}</small></div>
 <div class="card flash"><div class="pic" style="max-width:280px;margin:0 auto 14px">${PICTURE(id)}</div><small>Wie heisst das auf ${LANGS[langOfWord(id)].name}?</small><div class="es" style="color:var(--ink);margin:10px 0">${esc(w.de)}</div>
 ${R.show ? `<div class="row" style="justify-content:center"><div class="es" style="color:var(--acc)">${esc(w.text)}</div>${sayBtn(w.text)}</div><p class="note" style="margin-top:10px">${esc(w.ex || '')} · ${esc(w.exde || '')}</p>` : ''}</div>
 ${R.show ? (R.free ? `<button class="btn wide" data-act="grade" data-g="4">Weiter</button>` : `<div class="grade">${[[0,'Nochmal'],[3,'Schwer'],[4,'Gut'],[5,'Leicht']].map(([g, t]) => `<button data-act="grade" data-g="${g}">${t}<small>${SRS.label(c, g)}</small></button>`).join('')}</div>`) : `<button class="btn wide" data-act="reveal">Antwort zeigen</button>`}`;
}
