/* ---------- Kurse ---------- */
function unitCard(u){
 const lg = LG(), l = u.lesson && lessonById(u.lesson), done = l && lg.lessons[l.id];
 return `<button class="unit ${l ? '' : 'locked'}" style="--u:${u.color}" ${l ? `data-act="start" data-id="${u.lesson}"` : 'data-act="soonUnit"'} aria-label="Einheit ${u.nr}: ${esc(u.de)}"><span class="un">${u.level} · Einheit ${u.nr}</span><span class="ut">${esc(u.title)}</span><span class="ud">${esc(u.de)}</span><span class="ui">${UNIT_ICON(u.icon)}</span><span class="up">${l ? (done ? 'Fertig · ' + done.score + ' %' : l.tasks.length + ' Übungen') : 'In Vorbereitung'}</span>${done ? `<i class="ubar" style="width:${done.score}%"></i>` : ''}</button>`;
}
function courses(){
 const us = CUR().units.filter(u => u.level === lvSel), L = LANGS[LANG()];
 return `<h1>${L.name}</h1><p class="mute">${L.variant} · angelehnt an den GER, kein offizieller Sprachnachweis</p>
 <div class="seg" style="margin:14px 0 8px">${['A1','A2','B1','B2'].map(l => `<button data-act="lv" data-l="${l}" aria-pressed="${lvSel === l}">${l}</button>`).join('')}</div>
 <div class="carousel" id="car">${us.map(unitCard).join('')}</div>
 ${levelTestCard(lvSel)}
 <div class="dots"><button class="x" data-act="car" data-d="-1" aria-label="Zurück">‹</button><span class="note">${us.length} Einheiten · seitlich wischen</span><button class="x" data-act="car" data-d="1" aria-label="Weiter">›</button></div>`;
}

