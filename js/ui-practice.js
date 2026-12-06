/* ---------- Üben ---------- */
function practice(){
 const due = SRS.dueList().length;
 return `<h1>Üben</h1>
 <button class="card row" style="width:100%;text-align:left" data-act="go" data-v="review"><div class="sp"><b>Wiederholungen</b><div class="mute">${due ? due + ' Karten fällig' : 'Gerade nichts fällig'}</div></div>${svg('cards')}</button>
 <button class="card row" style="width:100%;text-align:left" data-act="go" data-v="dict"><div class="sp"><b>Vokabeltrainer</b><div class="mute">Wörterbuch, Suche, Favoriten</div></div>${svg('book')}</button>
 <button class="card row" style="width:100%;text-align:left" data-act="go" data-v="verbs"><div class="sp"><b>Konjugation</b><div class="mute">${VL().VERBS.length} Verben, alle Zeitformen, mit Übungen</div></div>${svg('conj')}</button>
 <button class="card row" style="width:100%;text-align:left" data-act="go" data-v="grammar"><div class="sp"><b>Grammatik</b><div class="mute">Alle Grammatikthemen deiner Lektionen</div></div>${svg('book')}</button>
 <button class="card row" style="width:100%;text-align:left" data-act="go" data-v="talk"><div class="sp"><b>Konversation</b><div class="mute">${XT().talk.length} Alltagsgespräche mit Antworten zur Wahl</div></div>${svg('chat')}</button>
 <button class="card row" style="width:100%;text-align:left" data-act="go" data-v="listen"><div class="sp"><b>Hörverständnis</b><div class="mute">${XT().listen.length} Hörtexte mit Fragen</div></div>${svg('speak')}</button>
 <button class="card row" style="width:100%;text-align:left" data-act="go" data-v="placement"><div class="sp"><b>Einstufungstest</b><div class="mute">Wo stehst du? A1 bis B2, ohne Zertifikat</div></div>${svg('chart')}</button>
 <button class="card row" style="width:100%;text-align:left" data-act="go" data-v="coach"><div class="sp"><b>Sprachcoach</b><div class="mute">Empfehlungen, Fehler gezielt üben, nachschlagen</div></div>${svg('coach')}</button>`;
}
function grammar(){
 const lg = LG(), ls = CUR().lessons;
 return `<h1>Grammatik</h1><p class="mute">${LANGS[LANG()].name}: Grammatik aller Lektionen. Tippe ein Thema an.</p>` + ls.map((l, i) => `<details class="card gram" ${i === 0 && ls.length === 1 ? 'open' : ''}><summary><b>${l.level} · Lektion ${l.nr}: ${esc(l.title)}</b> <span class="mute">${esc(l.de)}</span>${lg.lessons[l.id] ? ' <span class="st gelernt">bearbeitet</span>' : ''}</summary>${l.grammar}</details>`).join('');
}

function dictList(){
 const lg = LG(), q = strip(norm(dictQ));
 const list = wordsOf(LANG()).filter(w => (!q || strip(norm(w.text)).includes(q) || strip(norm(w.de)).includes(q)) && (dictF === 'alle' || (dictF === 'fav' ? lg.fav[w.id] : SRS.status(lg.cards[w.id]) === 'unsicher')));
 return list.length ? list.map(w => { const s = SRS.status(lg.cards[w.id]); return `<div class="word"><div class="thumb">${PICTURE(w.id)}</div><div class="sp"><b>${esc(w.text)}</b> <span class="st ${s}">${{neu:'Neu',bearbeitung:'In Bearbeitung',unsicher:'Unsicher',gelernt:'Gelernt',gefestigt:'Gefestigt'}[s]}</span><div class="mute">${esc(w.de)}</div><div class="note">${esc(w.ex || '')} · ${esc(w.exde || '')}</div></div>${sayBtn(w.text)}<button class="star" data-act="fav" data-id="${w.id}" aria-pressed="${!!lg.fav[w.id]}" aria-label="Favorit">${svg(lg.fav[w.id] ? 'starOn' : 'star')}</button></div>`; }).join('') : '<p class="mute">Keine Wörter gefunden.</p>';
}
function dict(){
 return `<h1>Vokabeltrainer</h1>
 <input class="search" id="dq" type="search" placeholder="Suchen, ${LANGS[LANG()].name.toLowerCase()} oder deutsch" value="${esc(dictQ)}" aria-label="Wörter suchen">
 <div class="seg" style="margin-bottom:14px">${[['alle','Alle'],['fav','Favoriten'],['unsicher','Unsicher']].map(([k, t]) => `<button data-act="dictF" data-f="${k}" aria-pressed="${dictF === k}">${t}</button>`).join('')}</div>
 <div class="card" id="dlist">${dictList()}</div>`;
}
