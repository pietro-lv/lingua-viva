/* ---------- Einstellungen und Datensicherung ---------- */
function more(){
 const v = Speech.voice;
 return `<h1>Einstellungen</h1>
 <div class="card"><h3>Sprachausgabe</h3>
  <div class="seg" style="margin-bottom:12px">${[['rec','Aufnahmen (männlich)'],['tts','iOS-Stimme']].map(([o, t]) => `<button data-act="voiceMode" data-o="${o}" aria-pressed="${(S.settings.voiceMode || 'rec') === o}">${t}</button>`).join('')}</div>
  <p class="note">Aufnahmen: vorgefertigt mit männlichen Stimmen (Spanisch: Kokoro «Alex», lateinamerikanische Aussprache; Englisch: Kokoro, amerikanisch; freie Lizenz), in der App gespeichert. Wo keine Aufnahme vorhanden ist, liest die iOS-Stimme vor. <span id="mediastat">${esc(Media.status())}</span></p>
  ${Speech.ok ? ((Speech.list || []).length ? `<label class="note" for="vvoice">Stimme</label><select id="vvoice" class="search" aria-label="Stimme wählen"><option value="">Automatisch${v && !S.settings.voice ? ' (' + esc(v.name) + ')' : ''}</option>${Speech.list.map(x => `<option value="${esc(x.voiceURI)}" ${S.settings.voice === x.voiceURI ? 'selected' : ''}>${esc(x.name)} · ${esc(x.lang)} · ${esc(vq(x))}</option>`).join('')}</select>` : `<p class="note">Keine ${LANG() === 'es' ? 'spanische' : 'englische'} Stimme gefunden.</p>`) : '<p class="note">Dieses Gerät bietet keine Sprachausgabe.</p>'}
  <div class="seg" style="margin-bottom:12px">${[[0.7,'Langsam'],[0.85,'Normal'],[1,'Schnell']].map(([r, t]) => `<button data-act="rate" data-r="${r}" aria-pressed="${S.settings.rate === r}">${t}</button>`).join('')}</div>
  <button class="btn sec" data-act="say" data-say="${esc(TEST_SAY[LANG()])}">Stimme testen</button>
  <p class="note" style="margin-top:12px">Für Offline-Betrieb und bessere Qualität: iOS-Einstellungen › Bedienungshilfen › Gesprochene Inhalte › Stimmen › Spanisch bzw. Englisch (in neueren iOS-Versionen: Bedienungshilfen › Lesen & Sprechen › Stimmen), eine Stimme laden, am besten in der Qualität «Erweitert» oder «Premium». Männliche Stimmen erkennst du am Namen, zum Beispiel «Juan» aus Mexiko. Danach die App neu starten und hier die Stimme wählen.</p></div>
 <div class="card"><h3>Darstellung</h3><p class="note">Hell, dunkel oder wie das Gerät eingestellt ist. Du kannst auch den Knopf oben rechts (Sonne oder Mond) antippen.</p><div class="seg">${[['auto','Automatisch'],['light','Hell'],['dark','Dunkel']].map(([o, t]) => `<button data-act="themeSet" data-o="${o}" aria-pressed="${(S.settings.theme || 'auto') === o}">${t}</button>`).join('')}</div></div>
 <div class="card"><h3>Töne</h3><p class="note">Ein kurzer Ton bei richtigen und falschen Antworten. Ist der Lautlos-Schalter am iPhone aktiv, bleibt es still.</p><div class="row"><div class="seg sp">${[[true,'Ein'],[false,'Aus']].map(([o, t]) => `<button data-act="sound" data-o="${o ? 1 : 0}" aria-pressed="${S.settings.sound === o}">${t}</button>`).join('')}</div><button class="btn sec" data-act="soundTest">Testen</button></div></div>
 <div class="card"><h3>Bilder</h3><p class="note">Fotos von Wikimedia Commons (freie Lizenzen, in der App gespeichert) oder die eigenen Zeichnungen. Wörter ohne passendes Foto zeigen immer die Zeichnung.</p><div class="row"><div class="seg sp">${[[true,'Fotos'],[false,'Zeichnungen']].map(([o, t]) => `<button data-act="photos" data-o="${o ? 1 : 0}" aria-pressed="${(S.settings.photos !== false) === o}">${t}</button>`).join('')}</div><button class="btn sec" data-act="go" data-v="credits">Bildnachweis</button></div></div>
 <div class="card"><h3>Tagesziel</h3><div class="seg">${[10,20,30].map(g => `<button data-act="goal" data-g="${g}" aria-pressed="${S.settings.goal === g}">${g} Aufgaben</button>`).join('')}</div></div>
 <div class="card"><h3>Datensicherung</h3>
  <p>Deine Lerndaten liegen nur auf diesem Gerät. iOS kann sie in seltenen Fällen löschen, zum Beispiel bei Speichermangel oder wenn du die App entfernst. Sichere darum regelmässig.</p>
  <p class="note">Letzte Sicherung: ${fmtDate(S.meta.lastBackup)} · Speicherort: ${Store.mode === 'indexeddb' ? 'IndexedDB' : Store.mode === 'local' ? 'lokaler Speicher' : 'nur bis zum Schliessen (kein Speicher verfügbar)'} · Dauerhafte Speicherung: ${persisted}</p>
  <div class="row"><button class="btn" data-act="export">Sicherung erstellen</button><button class="btn sec" data-act="importShow">Sicherung einlesen</button></div></div>
 <div class="card"><h3>Lernstand zurücksetzen</h3><p class="note">Löscht allen Fortschritt auf diesem Gerät.</p><button class="btn sec" data-act="resetAsk">Zurücksetzen …</button></div>
  <p class="note">Lingua Viva ${APP} · keine Werbung, kein Konto, keine Datenübertragung.</p>`;
}
const photoWords = pid => Object.values(WORDS).filter(w => w.photo === pid).map(w => w.text).join(', ');
function credits(){
 const esc2 = t => esc(t || '');
 return `<h1>Bildnachweis</h1>
 <p class="mute">Die Fotos stammen von Wikimedia Commons und stehen unter freien Lizenzen. Sie wurden für die App zugeschnitten, verkleinert und als WebP gespeichert. Die App lädt sie nicht aus dem Internet, sie sind in der App enthalten.</p>
 <div class="card">${PHOTOS.length ? PHOTOS.map(p => `<div class="credit"><div class="thumb"><img src="assets/photos/${p.id}.webp" alt="" decoding="async" style="width:100%;height:100%;object-fit:cover"></div><div class="sp"><b>${esc2(p.motiv)}</b>${photoWords(p.id) ? ` <span class="mute">· ${esc2(photoWords(p.id))}</span>` : ''}<div class="note">Foto: ${esc2(p.artist)} · Lizenz: ${p.licenseUrl ? `<a href="${esc2(p.licenseUrl)}" target="_blank" rel="noopener">${esc2(p.license)}</a>` : esc2(p.license)} · <a href="${esc2(p.page)}" target="_blank" rel="noopener">Quelle</a></div></div></div>`).join('') : '<p class="mute">Noch keine Fotos.</p>'}</div>
 <p class="note">Die Zeichnungen sind eigene Arbeiten für Lingua Viva. Die Links öffnen Wikimedia Commons im Browser; die App selbst sendet keine Daten.</p>
 <button class="btn sec" data-act="go" data-v="more">Zurück zu den Einstellungen</button>`;
}
function backupJSON(){ return JSON.stringify({format:'linguaviva-backup', version:SCHEMA, created:new Date().toISOString(), data:S}); }
function validate(txt){
 let o; try { o = JSON.parse(txt); } catch (e) { return {err:'Die Datei ist keine gültige Sicherung (kein lesbares Format).'}; }
 if (!o || o.format !== 'linguaviva-backup' || !o.data) return {err:'Das ist keine Sicherung von Lingua Viva.'};
 if (o.version > SCHEMA) return {err:'Diese Sicherung stammt aus einer neueren Version. Bitte zuerst die App aktualisieren.'};
 let d; try { d = migrate(o.data); } catch (e) { return {err:'Diese Sicherung stammt aus einer neueren Version.'}; }
 if (!d) return {err:'Die Sicherung ist unvollständig.'};
 for (const k of ['es','en']) for (const c of Object.values(d.langs[k].cards)) if (typeof c !== 'object' || typeof (c.due || 0) !== 'number' || typeof (c.interval || 0) !== 'number') return {err:'Die Sicherung enthält fehlerhafte Lerndaten.'};
 return {data:d, created:Date.parse(o.created) || 0};
}
