/* ================= Start ================= */
(async () => {
 await Store.open();
 try { const s = migrate(await Store.get('state')); if (s) S = s; } catch (e) { toast('Gespeicherter Lernstand stammt aus einer neueren Version und wurde nicht geladen.'); }
 try { if (navigator.storage && navigator.storage.persist) { const p = await navigator.storage.persisted() || await navigator.storage.persist(); persisted = p ? 'gewährt' : 'nicht gewährt'; } } catch (e) {}
 try { if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) && window.top === window.self) navigator.serviceWorker.register('sw.js').then(reg => { const ask = w => { dialog = `<div class="dlg"><div class="card" role="dialog" aria-modal="true"><h3>Neue Version bereit</h3><p class="note">Dein Lernstand bleibt erhalten.</p><div class="row"><button class="btn sec sp" data-act="closeDlg">Später</button><button class="btn sp" data-act="swUpdate">Jetzt aktualisieren</button></div></div></div>`; act._sw = w; render(true); }; if (reg.waiting && navigator.serviceWorker.controller) ask(reg.waiting); reg.addEventListener('updatefound', () => { const w = reg.installing; w && w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) ask(w); }); }); }).catch(() => {}); let reloaded = false; const hadCtl = !!navigator.serviceWorker.controller; navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtl && !reloaded) { reloaded = true; location.reload(); } }); } catch (e) {}
 await Promise.all([loadContent().then(loadExtras).then(() => Promise.all(Object.keys(LANGS).filter(l => !FILES.length || FILES.includes(`assets/audio/${l}/index.json`)).map(l => Rec.load(l)))), loadPhotos()]);
 Speech.pick();
 applyTheme();
 render();
 LV_TEST.ready = true;
 setTimeout(() => Media.sync(), 2500);
 window.addEventListener('online', () => Media.sync());
})();
