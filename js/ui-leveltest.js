/* ---------- Stufentest ---------- */
/* Stufentest: 3 Aufgaben je Lektion der gewählten Stufe, gemischt; ab 70 % gilt die Stufe als bestanden. Ohne Zertifikat. */
function levelLessons(lv){ return CUR().lessons.filter(l => l.level === lv); }
function levelTestCard(lv){
 const ls = levelLessons(lv), n = CUR().units.filter(u => u.level === lv).length, r = (LG().levels || {})[lv];
 if (!ls.length || ls.length < n) return '';
 return `<div class="card" style="margin-top:14px"><div class="row"><div class="sp"><b>Stufentest ${lv}</b><div class="note">${ls.length * 3} Aufgaben aus allen Lektionen, im Stil von ${LANG() === 'es' ? 'DELE/SIELE' : 'Cambridge'}, aber ohne Zertifikat.${r ? ` Bestes Ergebnis: ${r.best} %${r.best >= 70 ? ' (bestanden)' : ''}.` : ''}</div></div><button class="btn sec" data-act="levelTest" data-l="${lv}">Test starten</button></div></div>`;
}
Object.assign(act, {
 levelTest(b){
  const lv = b.dataset.l, ls = levelLessons(lv), tasks = [];
  for (const l of ls) { const pool = l.tasks.filter(t => t.type !== 'match'); for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; } pool.slice(0, 3).forEach(t => tasks.push({...t, id:l.id + ':' + t.id})); }
  for (let i = tasks.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [tasks[i], tasks[j]] = [tasks[j], tasks[i]]; }
  if (!tasks.length) return;
  const l = {id:'stufentest-' + lv, coach:true, levelTest:lv, lang:LANG(), level:lv, nr:'', minutes:20, title:'Stufentest ' + lv, de:'Stufentest ' + lv, intro:'', goal:'', dialog:[], words:[], grammar:'', tasks};
  P = {l, steps:[...tasks.map((t, i) => 'task' + i), 'summary'], i:0, res:{}, t:Date.now(), sel:null, inp:'', tok:[], m:{l:null, done:[], err:0, sh:null}};
  view = 'lesson'; render();
 }
});
