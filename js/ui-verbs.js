/* ---------- Konjugation ---------- */
/* Für Spanisch und Englisch: alle Daten kommen aus VL() (verbs-en.js). */
function conjRows(L, v, t){
 const r = L.CONJ(v);
 return t === 'impv' ? [1,2,3,4].map(p => [L.IMPV_P[p], r.impv[p], L.DE(v.i, 'impv', p)]) : L.PERS.map((p, i) => [p, r[t][i], L.DE(v.i, t, i)]);
}
const conjTable = (rows, say) => `<table class="conj">${rows.map(([p, f, d]) => `<tr><td>${esc(p)}</td><td>${f == null ? '–' : esc(f)}<span class="tr">${esc(d)}</span></td><td>${say && f != null ? sayBtn(f) : ''}</td></tr>`).join('')}</table>`;
/* Beispiel mit dem gewählten Verb: Zeitwort + Form (Sätze je Verb gibt es nicht, darum eine kurze Form) */
const EX_MARK = {
 es:{pres:['Todos los días','Jeden Tag'],ind:['Ayer','Gestern'],imp:['De niño','Als Kind'],perf:['Hoy','Heute'],plusc:['Antes','Davor'],fut:['Mañana','Morgen'],futp:['Para las diez','Bis zehn']},
 en:{pres:['Every day','Jeden Tag'],prog:['Right now','Gerade jetzt'],past:['Yesterday','Gestern'],pastprog:['Last night','Gestern Abend'],perf:['Already','Schon'],perfprog:['Since eight','Seit acht'],plusc:['Before that','Davor'],goingto:['Tomorrow','Morgen'],will:['Tomorrow','Morgen'],futprog:['At ten','Um zehn'],futp:['By six','Bis sechs']}
};
function ownEx(L, v, t){
 const p = t === 'impv' ? 1 : 0;
 const f = L.CONJ(v)[t][p]; if (f == null) return '';
 const m = (EX_MARK[L.lang] || {})[t], de = String(L.DE(v.i, t, p)).split(' · ')[0];
 const en = (m ? m[0] + ': ' : '') + (t === 'impv' ? f + '!' : (L.lang === 'en' ? 'I' : 'yo') + ' ' + f), dd = (m ? m[1] + ': ' : '') + de;
 return `<p class="note" style="margin:12px 0 0">Mit «${esc(v.i)}» (nur die Form, kein ganzer Satz):</p><div class="row" style="flex-wrap:nowrap"><div class="sp"><b lang="${L.lang}">${esc(en)}</b><div class="note">${esc(dd)}</div></div></div>`;
}
function verbs(){
 if (D) return drill();
 const L = VL(), v = L.VB[vb.v] || L.VERBS[0], r = L.CONJ(v), T = L.TN[vb.t] || L.TENSES[0], t = T[0];
 const rows = conjRows(L, v, t), none = rows.every(x => x[1] == null);
 const note = L.lang === 'es' && (t === 'imp' || t === 'ind') ? 'Indefinido und Imperfecto heissen auf Deutsch oft gleich. Der Unterschied liegt in der Verwendung: einmalig abgeschlossen (Indefinido) oder Gewohnheit und Hintergrund (Imperfecto).'
  : none ? (t === 'impv' ? `«${v.i}» ist ein Zustandsverb (Gefühl, Wissen, Wahrnehmung) und wird normalerweise nicht im Imperativ verwendet.` : `«${v.i}» ist ein Zustandsverb (Gefühl, Wissen, Wahrnehmung) und wird normalerweise nicht in der Verlaufsform (-ing) verwendet.`) : '';
 return `<h1>Konjugation</h1><p class="mute">${L.intro}</p>
 <div class="card"><select id="vsel" class="search" aria-label="Verb wählen">${L.groups.map(([g, n]) => `<optgroup label="${n}">${L.VERBS.filter(x => x.g === g).map(x => `<option value="${esc(x.i)}" ${x.i === v.i ? 'selected' : ''}>${esc(x.i)} · ${esc(x.de)}</option>`).join('')}</optgroup>`).join('')}</select>
 <div class="row"><div class="sp"><div class="es" lang="${L.lang}">${esc(L.lang === 'en' ? 'to ' + v.i : v.i)}</div><div class="mute">${esc(v.de)}</div></div>${sayBtn(v.i)}</div>
 <p class="note" style="margin:8px 0 0">${L.forms(v, r)}</p></div>
 <div class="tenses">${L.moods.map(m => `<div class="tg"><small>${m}</small><div class="chips">${L.TENSES.filter(x => x[2] === m).map(x => `<button class="chip" data-act="tense" data-t="${x[0]}" aria-pressed="${t === x[0]}">${x[1]} <span class="lv">${x[3]}</span></button>`).join('')}</div></div>`).join('')}</div>
 <div class="card"><div class="row"><h2 class="sp" style="margin:0">${T[1]}</h2><span class="tag">${T[3]}</span></div><p class="note" style="margin:6px 0 0">${esc(T[4])}</p>
 ${conjTable(rows, true)}${note ? `<p class="note" style="margin:8px 0 0">${esc(note)}</p>` : ''}
 <div class="row" style="margin-top:12px;flex-wrap:nowrap"><div class="sp"><b lang="${L.lang}">${esc(T[5])}</b><div class="note">${esc(T[6])}</div></div>${sayBtn(T[5])}</div>
 ${ownEx(L, v, t)}</div></div>
 <div class="card"><h3>Üben</h3><p class="note">Wähle eine oder mehrere Zeitformen. Du bekommst 10 Aufgaben.</p><div class="chips" style="margin-bottom:12px">${L.TENSES.map(x => `<button class="chip" data-act="selT" data-t="${x[0]}" aria-pressed="${vb.sel.includes(x[0])}">${x[1]}</button>`).join('')}</div>
 <div class="seg" style="margin-bottom:12px"><button data-act="only" data-o="0" aria-pressed="${!vb.only}">Alle Verben</button><button data-act="only" data-o="1" aria-pressed="${vb.only}">Nur «${esc(v.i)}»</button></div>
 <button class="btn wide" data-act="drillStart" ${vb.sel.length ? '' : 'disabled'}>10 Aufgaben starten</button></div>`;
}
/* Aufgaben ziehen: nur Formen, die es gibt (englische Zustandsverben haben keine Verlaufsform) */
function drillItems(L, pool, sel){
 const items = [];
 for (let k = 0, guard = 0; k < 10 && guard < 500; guard++) {
  const v = pool[Math.floor(Math.random() * pool.length)], t = sel[Math.floor(Math.random() * sel.length)];
  const p = t === 'impv' ? 1 + Math.floor(Math.random() * 4) : Math.floor(Math.random() * 5);
  if (L.CONJ(v)[t][p] == null) continue;
  items.push({v:v.i, t, p}); k++;
 }
 return items;
}
function drill(){
 const L = VL();
 if (D.i >= D.items.length) {
  const ok = D.res.filter(r => r.kind === 'ok' || r.kind === 'typo').length, bad = {};
  D.items.forEach((it, k) => { const r = D.res[k]; if (r && r.kind !== 'ok' && r.kind !== 'typo') bad[it.t] = (bad[it.t] || 0) + 1; });
  return `<div class="card"><span class="tag">Konjugation</span><h1 style="margin-top:10px">${ok >= 8 ? (L.lang === 'en' ? 'Excellent!' : '¡Excelente!') : ok >= 5 ? 'Gut gemacht' : 'Weiter üben lohnt sich'}</h1><div class="big">${ok} von ${D.items.length} richtig</div>
  ${Object.keys(bad).length ? '<h3 style="margin-top:14px">Noch unsicher</h3>' + Object.entries(bad).map(([t, n]) => `<p><b>${L.TN[t][1]}</b> · ${n}×<br><span class="note">${esc(L.TN[t][4])}</span></p>`).join('') : '<p style="margin-top:10px">Keine Fehler.</p>'}</div>
  <div class="row"><button class="btn sec sp" data-act="dquit">Zur Übersicht</button><button class="btn sp" data-act="drillStart">Nochmal 10</button></div>`;
 }
 const it = D.items[D.i], v = L.VB[it.v], form = L.CONJ(v)[it.t][it.p], res = D.res[D.i], T = L.TN[it.t], per = it.t === 'impv' ? L.IMPV_P[it.p] : L.PERS[it.p];
 const deT = L.DE(v.i, it.t, it.p);
 let fb = '';
 if (res) fb = res.kind === 'ok' ? `<div class="fb ok"><strong>${svg('ok')}Richtig</strong><b>${esc(form)}</b><span class="tr">${esc(deT)}</span></div>` : res.kind === 'typo' ? `<div class="fb ok"><strong>${svg('ok')}Richtig, mit kleinem Tippfehler</strong>Gemeint ist: <b>${esc(form)}</b><span class="tr">${esc(deT)}</span></div>`
  : `<div class="fb warn"><strong>${svg('hint')}${res.kind === 'accent' ? 'Fast richtig: Akzent beachten' : 'Noch nicht ganz'}</strong>Richtig ist: <b>${esc(form)}</b>${res.why ? `<span class="xp">${esc(res.why)}</span>` : ''}${conjTable(conjRows(L, v, it.t), false)}</div>`;
 return `<div class="prog"><button class="x" data-act="dquit" aria-label="Beenden">×</button><div class="bar"><i style="width:${D.i / D.items.length * 100}%"></i></div><small>${D.i + 1}/${D.items.length}</small></div>
 <div class="card"><div class="row"><span class="tag">${T[1]}</span><span class="note">${T[3]}</span></div><h2 style="margin:12px 0 2px">${esc(per)} · <span style="color:var(--acc)">${esc(v.i)}</span></h2><p class="mute">${esc(v.de)} · gesucht: <b>${esc(deT)}</b></p>
 <input class="ans" id="dans" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="${L.lang}" placeholder="Verbform eingeben" value="${esc(D.inp)}" ${res ? 'disabled' : ''} aria-label="Verbform">
 ${res || !L.keys.length ? '' : `<div class="keys">${L.keys.map(k => `<button data-act="key" data-k="${k}" aria-label="${k} einfügen">${k}</button>`).join('')}</div>`}${fb}</div>
 ${res ? `<div class="row"><button class="say" data-act="say" data-say="${esc(form)}" aria-label="Vorlesen">${svg('speak')}</button><button class="btn sp" data-act="dnext">Weiter</button></div>` : '<button class="btn wide" data-act="dcheck">Prüfen</button>'}`;
}
