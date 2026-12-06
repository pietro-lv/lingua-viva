/* ---------- Startseite ---------- */
function home(){
 const lg = LG(), today = lg.days[dayKey()] || {tasks:0, ms:0}, goal = S.settings.goal, pct = Math.min(1, today.tasks / goal);
 const due = SRS.dueList().length, learned = Object.values(lg.cards).filter(c => ['gelernt','gefestigt'].includes(SRS.status(c))).length;
 const seen = Object.values(lg.cards).filter(c => c.seen).length, st = streak();
 const next = COURSE.es.lessons.find(l => l.words && !lg.lessons[l.id]) || COURSE.es.lessons[0];
 const C = 326.7, backupOld = !S.meta.lastBackup || Date.now() - S.meta.lastBackup > 7*DAY;
 const go = due ? `<button class="btn wide" data-act="go" data-v="review">${due} Wiederholungen starten</button>` : `<button class="btn wide" data-act="start" data-id="${next.id}">${lg.lessons[next.id] ? 'Lektion wiederholen' : 'Weiterlernen'}</button>`;
 return `<section class="card hero">
  <div class="ring" role="img" aria-label="Tagesziel: ${today.tasks} von ${goal} Aufgaben"><svg viewBox="0 0 132 132"><circle class="bgc" cx="66" cy="66" r="52"/><circle class="fg" cx="66" cy="66" r="52" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - pct)}"/></svg><b>${today.tasks}<small>von ${goal}</small></b></div>
  <div><h1>${pct >= 1 ? 'Tagesziel erreicht' : today.tasks ? 'Schön, weiter so' : '¡Hola, Pietro!'}</h1><p class="mute">Spanisch · Lateinamerika · Niveau A1</p>${go}</div>
 </section>
 <div class="grid">
  <div class="card"><small>Fällige Wiederholungen</small><div class="big">${due}</div></div>
  <div class="card"><small>Wörter geübt</small><div class="big">${seen}</div><small>${learned} gelernt</small></div>
  <div class="card"><small>Lernserie</small><div class="big">${st} ${st === 1 ? 'Tag' : 'Tage'}</div><small>Pausen kosten keinen Fortschritt</small></div>
  <div class="card"><small>Lernzeit heute</small><div class="big">${Math.round(today.ms / MIN)} Min.</div></div>
 </div>
 <div class="row" style="margin:6px 0 2px"><h2 class="sp" style="margin:0">Spanisch A1</h2><button class="chip" data-act="go" data-v="courses">Alle Einheiten</button></div>
 <div class="carousel">${UNITS.filter(u => u.lv === 'A1').map(unitCard).join('')}</div>
 <button class="card dl" data-act="go" data-v="verbs"><span class="say">${svg('conj')}</span><div class="sp"><b>Konjugation</b><div class="mute">${VERBS.length} Verben in allen Zeitformen</div></div></button>
 <div class="card"><div class="row"><div class="sp"><b>Datensicherung</b><div class="note">Letzte Sicherung: ${fmtDate(S.meta.lastBackup)}</div></div><button class="btn sec" data-act="go" data-v="more">${backupOld ? 'Jetzt sichern' : 'Öffnen'}</button></div></div>
 <p class="note">Prototyp 0.2.5 · Englisch folgt in Block 0.5. Die Lernhilfen sind regelbasiert, keine KI.</p>`;
}
