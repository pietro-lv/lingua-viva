/* ---------- Statistik ---------- */
function stats(){
 const lg = LG(), ws = wordsOf(LANG()).map(w => w.id), cards = Object.entries(lg.cards).filter(([id]) => WORDS[id]), total = Math.max(1, ws.length);
 const cnt = {neu:0, bearbeitung:0, unsicher:0, gelernt:0, gefestigt:0};
 for (const w of ws) cnt[SRS.status(lg.cards[w])]++;
 const ans = lg.answers, good = ans.filter(a => a.kind !== 'wrong').length, rate = ans.length ? Math.round(good / ans.length * 100) : 0;
 const errs = {}; for (const a of ans) if (a.kind === 'wrong' || a.kind === 'accent') { const t = a.kind === 'accent' ? 'akzent' : a.tag; errs[t] = (errs[t] || 0) + 1; }
 const errList = Object.entries(errs).sort((a, b) => b[1] - a[1]);
 const hard = cards.filter(([, c]) => c.lapses).sort((a, b) => b[1].lapses - a[1].lapses).slice(0, 5);
 const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(Date.now() - i*DAY), k = dayKey(d); days.push([d.toLocaleDateString('de-CH',{weekday:'short'}), (lg.days[k] || {}).tasks || 0]); }
 const mx = Math.max(1, ...days.map(d => d[1])), mins = Math.round(Object.values(lg.days).reduce((s, d) => s + d.ms, 0) / MIN);
 const lbl = {neu:'Neu', bearbeitung:'In Bearbeitung', unsicher:'Unsicher', gelernt:'Gelernt', gefestigt:'Gefestigt'};
 return `<h1>Lernstatistik</h1><p class="mute">${LANGS[LANG()].name}</p>
 <div class="grid"><div class="card"><small>Trefferquote</small><div class="big">${ans.length ? rate + ' %' : '–'}</div><small>${ans.length} Antworten</small></div><div class="card"><small>Lernzeit gesamt</small><div class="big">${mins} Min.</div></div></div>
 <div class="card"><h3>Diese Woche</h3><div class="week">${days.map(([t, n]) => `<div><span>${n || ''}</span><i style="height:${n / mx * 80}%"></i>${t}</div>`).join('')}</div></div>
 <div class="card"><h3>Wörter nach Lernstatus</h3>${Object.keys(cnt).map(k => `<div class="stat"><span>${lbl[k]}</span><div class="bar"><i style="width:${cnt[k] / total * 100}%"></i></div><span>${cnt[k]}</span></div>`).join('')}</div>
 <div class="card"><h3>Deine häufigsten Fehler</h3>${errList.length ? errList.map(([t, n]) => `<p><b>${esc((TAGS[t] || [t])[0])}</b> · ${n}×<br><span class="note">${esc((TAGS[t] || ['', ''])[1])}</span></p>`).join('') : '<p class="mute">Noch keine Fehler gespeichert.</p>'}</div>
 <div class="card"><h3>Schwierigste Wörter</h3>${hard.length ? hard.map(([id, c]) => `<p><b>${esc(WORDS[id].text)}</b> · ${esc(WORDS[id].de)} <span class="note">· ${c.lapses}× vergessen</span></p>`).join('') : '<p class="mute">Noch keine.</p>'}</div>`;
}
