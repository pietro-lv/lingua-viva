/* ---------- Konjugation ---------- */
function verbs(){
 if (D) return drill();
 const v = VB[vb.v], r = CONJ(v), T = TN[vb.t];
 const rows = vb.t === 'impv' ? [1,2,3,4].map(p => [IMPV_P[p], r.impv[p], DE_CONJ(v.i, 'impv', p)]) : PERS.map((p, i) => [p, r[vb.t][i], DE_CONJ(v.i, vb.t, i)]);
 return `<h1>Konjugation</h1><p class="mute">Lateinamerikanisches Spanisch: fünf Formen pro Zeit. «vosotros» wird dort nicht verwendet.</p>
 <div class="card"><select id="vsel" class="search" aria-label="Verb wählen">${[['r','Regelmässig'],['s','Mit Stammwechsel'],['u','Unregelmässig']].map(([g, t]) => `<optgroup label="${t}">${VERBS.filter(x => x.g === g).map(x => `<option value="${x.i}" ${x.i === vb.v ? 'selected' : ''}>${x.i} · ${esc(x.de)}</option>`).join('')}</optgroup>`).join('')}</select>
 <div class="row"><div class="sp"><div class="es">${v.i}</div><div class="mute">${esc(v.de)}</div></div>${sayBtn(v.i)}</div>
 <p class="note" style="margin:8px 0 0">Gerundio: <b>${r.ger}</b> (${esc(DE_FORM(v.i).ger)}) · Partizip: <b>${r.pp}</b> (${esc(DE_FORM(v.i).pp)})</p></div>
 <div class="tenses">${['Indikativ','Subjuntivo','Imperativo'].map(m => `<div class="tg"><small>${m}</small><div class="chips">${TENSES.filter(t => t[2] === m).map(t => `<button class="chip" data-act="tense" data-t="${t[0]}" aria-pressed="${vb.t === t[0]}">${t[1]} <span class="lv">${t[3]}</span></button>`).join('')}</div></div>`).join('')}</div>
 <div class="card"><div class="row"><h2 class="sp" style="margin:0">${T[1]}</h2><span class="tag">${T[3]}</span></div><p class="note" style="margin:6px 0 0">${esc(T[4])}</p>
 <table class="conj">${rows.map(([p, f, d]) => `<tr><td>${p}</td><td>${esc(f)}<span class="tr">${esc(d)}</span></td><td>${sayBtn(f)}</td></tr>`).join('')}</table>${vb.t === 'imp' || vb.t === 'ind' ? '<p class="note" style="margin:8px 0 0">Indefinido und Imperfecto heissen auf Deutsch oft gleich. Der Unterschied liegt in der Verwendung: einmalig abgeschlossen (Indefinido) oder Gewohnheit und Hintergrund (Imperfecto).</p>' : ''}
 <div class="row" style="margin-top:12px;flex-wrap:nowrap"><div class="sp"><b>${esc(T[5])}</b><div class="note">${esc(T[6])}</div></div>${sayBtn(T[5])}</div></div>
 <div class="card"><h3>Üben</h3><p class="note">Wähle eine oder mehrere Zeitformen. Du bekommst 10 Aufgaben.</p><div class="chips" style="margin-bottom:12px">${TENSES.map(t => `<button class="chip" data-act="selT" data-t="${t[0]}" aria-pressed="${vb.sel.includes(t[0])}">${t[1]}</button>`).join('')}</div>
 <div class="seg" style="margin-bottom:12px"><button data-act="only" data-o="0" aria-pressed="${!vb.only}">Alle Verben</button><button data-act="only" data-o="1" aria-pressed="${vb.only}">Nur «${v.i}»</button></div>
 <button class="btn wide" data-act="drillStart" ${vb.sel.length ? '' : 'disabled'}>10 Aufgaben starten</button></div>`;
}
function drill(){
 if (D.i >= D.items.length) {
  const ok = D.res.filter(r => r.kind === 'ok' || r.kind === 'typo').length, bad = {};
  D.items.forEach((it, k) => { const r = D.res[k]; if (r && r.kind !== 'ok' && r.kind !== 'typo') bad[it.t] = (bad[it.t] || 0) + 1; });
  return `<div class="card"><span class="tag">Konjugation</span><h1 style="margin-top:10px">${ok >= 8 ? '¡Excelente!' : ok >= 5 ? 'Gut gemacht' : 'Weiter üben lohnt sich'}</h1><div class="big">${ok} von ${D.items.length} richtig</div>
  ${Object.keys(bad).length ? '<h3 style="margin-top:14px">Noch unsicher</h3>' + Object.entries(bad).map(([t, n]) => `<p><b>${TN[t][1]}</b> · ${n}×<br><span class="note">${esc(TN[t][4])}</span></p>`).join('') : '<p style="margin-top:10px">Keine Fehler.</p>'}</div>
  <div class="row"><button class="btn sec sp" data-act="dquit">Zur Übersicht</button><button class="btn sp" data-act="drillStart">Nochmal 10</button></div>`;
 }
 const it = D.items[D.i], v = VB[it.v], r = CONJ(v), form = r[it.t][it.p], res = D.res[D.i], T = TN[it.t], per = it.t === 'impv' ? IMPV_P[it.p] : PERS[it.p];
 const full = it.t === 'impv' ? [1,2,3,4].map(p => [IMPV_P[p], r.impv[p], DE_CONJ(v.i, 'impv', p)]) : PERS.map((p, i) => [p, r[it.t][i], DE_CONJ(v.i, it.t, i)]);
 const deT = DE_CONJ(v.i, it.t, it.p);
 let fb = '';
 if (res) fb = res.kind === 'ok' ? `<div class="fb ok"><strong>${svg('ok')}Richtig</strong><b>${esc(form)}</b><span class="tr">${esc(deT)}</span></div>` : res.kind === 'typo' ? `<div class="fb ok"><strong>${svg('ok')}Richtig, mit kleinem Tippfehler</strong>Gemeint ist: <b>${esc(form)}</b></div>`
  : `<div class="fb warn"><strong>${svg('hint')}${res.kind === 'accent' ? 'Fast richtig: Akzent beachten' : 'Noch nicht ganz'}</strong>Richtig ist: <b>${esc(form)}</b><table class="conj">${full.map(([p, f, d]) => `<tr><td>${p}</td><td>${esc(f)}<span class="tr">${esc(d)}</span></td><td></td></tr>`).join('')}</table></div>`;
 return `<div class="prog"><button class="x" data-act="dquit" aria-label="Beenden">×</button><div class="bar"><i style="width:${D.i / D.items.length * 100}%"></i></div><small>${D.i + 1}/${D.items.length}</small></div>
 <div class="card"><div class="row"><span class="tag">${T[1]}</span><span class="note">${T[3]}</span></div><h2 style="margin:12px 0 2px">${per} · <span style="color:var(--acc)">${v.i}</span></h2><p class="mute">${esc(v.de)} · gesucht: <b>${esc(deT)}</b></p>
 <input class="ans" id="dans" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="es" placeholder="Verbform eingeben" value="${esc(D.inp)}" ${res ? 'disabled' : ''} aria-label="Verbform">
 ${res ? '' : `<div class="keys">${['á','é','í','ó','ú','ñ'].map(k => `<button data-act="key" data-k="${k}" aria-label="${k} einfügen">${k}</button>`).join('')}</div>`}${fb}</div>
 ${res ? `<div class="row"><button class="say" data-act="say" data-say="${esc(form)}" aria-label="Vorlesen">${svg('speak')}</button><button class="btn sp" data-act="dnext">Weiter</button></div>` : '<button class="btn wide" data-act="dcheck">Prüfen</button>'}`;
}
