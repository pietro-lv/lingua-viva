"""Update-Test: Eine ältere Version (Standard: origin/main, sonst Argument git-ref) läuft mit Cache-Headern wie GitHub Pages
(max-age=600). Im alten Stand wird ein Lernfortschritt gespeichert. Dann werden die neuen Dateien eingespielt, die App
aktualisiert sich, und geprüft wird: neue Versionsnummer sichtbar, Lernfortschritt vollständig erhalten, keine Fehler.
Aufruf im Projektordner: python3 tests/update.py [git-ref]"""
import asyncio, json, os, shutil, subprocess, sys, tempfile
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import ROOT, serve, launch, collect_errors

REF = sys.argv[1] if len(sys.argv) > 1 else 'origin/main'
IDB_GET = """() => new Promise((res, rej) => { const r = indexedDB.open('linguaviva', 1); r.onsuccess = () => { const q = r.result.transaction('kv').objectStore('kv').get('state'); q.onsuccess = () => res(q.result); q.onerror = rej; }; r.onerror = rej; })"""
IDB_PUT = """(s) => new Promise((res, rej) => { const r = indexedDB.open('linguaviva', 1); r.onsuccess = () => { const t = r.result.transaction('kv','readwrite'); t.objectStore('kv').put(s, 'state'); t.oncomplete = () => res(true); t.onerror = rej; }; r.onerror = rej; })"""
MARK = {'seen': True, 'last': 4, 'interval': 7, 'ease': 2.4, 'reps': 4, 'lapses': 1, 'due': 1900000000000}


def copy_tree(src, dst):
    for item in ['index.html', 'sw.js', 'files.json', 'manifest.webmanifest', 'icons', 'assets', 'js', 'content', 'css']:
        s = os.path.join(src, item)
        if os.path.isdir(s): shutil.copytree(s, os.path.join(dst, item), dirs_exist_ok=True)
        elif os.path.exists(s): shutil.copy(s, os.path.join(dst, item))


async def app_version(pg):
    return await pg.evaluate("(() => { const n = [...document.querySelectorAll('main .note')].map(x => x.textContent).find(t => /Lingua Viva \\d/.test(t) || /Prototyp \\d/.test(t)); return n || ''; })()")


async def main():
    site = tempfile.mkdtemp()
    subprocess.run(f'git archive {REF} | tar -x -C {site}', shell=True, cwd=ROOT, check=True)
    base, srv = serve(site, max_age=600)
    ok = True; errs = []
    async with async_playwright() as p:
        b = await launch(p); ctx = await b.new_context(viewport={'width': 390, 'height': 844}); pg = await ctx.new_page(); pg.set_default_timeout(20000)
        collect_errors(pg, errs)
        await pg.goto(base); await pg.evaluate("navigator.serviceWorker.ready.then(() => 1)"); await pg.wait_for_timeout(800)
        await pg.goto(base); await pg.wait_for_timeout(1500)
        st = await pg.evaluate(IDB_GET)
        if not st:  # alte Version speichert erst bei einer Änderung: Tagesziel antippen
            await pg.click('nav.tabs >> text=Mehr'); await pg.click('button[data-act=goal][data-g="30"]'); await pg.wait_for_timeout(500)
            st = await pg.evaluate(IDB_GET)
        st['langs']['es']['cards']['es-hola'] = dict(MARK)
        st['langs']['es']['lessons'] = {**st['langs']['es'].get('lessons', {}), 'es-a1-01': {'done': True, 'score': 93, 'date': 1765000000000, 'runs': 1}}
        st['settings']['goal'] = 30
        await pg.evaluate(IDB_PUT, st)
        await pg.goto(base); await pg.wait_for_timeout(1000)
        await pg.click('nav.tabs >> text=Mehr'); before = await app_version(pg); print('vorher:', before)
        copy_tree(ROOT, site)
        await pg.evaluate("navigator.serviceWorker.getRegistration().then(r => r.update())"); await pg.wait_for_timeout(4000)
        try:
            await pg.click('text=Jetzt aktualisieren', timeout=8000)
        except Exception:
            print('FEHLER: Hinweis «Neue Version bereit» nicht erschienen'); ok = False
        # Die alte Version lädt im Hintergrund Medien; Chrome aktiviert die neue Version erst, wenn diese Anfragen fertig sind.
        try: await pg.wait_for_function("!document.querySelector('.dlg') && document.readyState === 'complete'", timeout=30000)
        except Exception: pass
        await pg.wait_for_timeout(3000)
        dlg = await pg.evaluate("(() => { const d = document.querySelector('.dlg'); return d ? d.innerText : ''; })()")
        if dlg:
            # Ältere Versionen (bis 0.3.0) laden Medien weiter, während die neue Version wartet; Chromium aktiviert sie dann
            # erst beim nächsten Start der App. Das entspricht dem Schliessen und Öffnen der App auf dem iPhone.
            print('HINWEIS: Update erst nach Neustart der App wirksam (alte Version lud gerade Medien).')
            await pg.close(); pg = await ctx.new_page(); pg.set_default_timeout(20000); collect_errors(pg, errs)
            await pg.goto(base); await pg.wait_for_timeout(2500)
        await pg.click('nav.tabs >> text=Mehr'); after = await app_version(pg); print('nachher:', after)
        if after == before: print('FEHLER: Versionsnummer unverändert'); ok = False
        st2 = await pg.evaluate(IDB_GET)
        card = st2['langs']['es']['cards'].get('es-hola', {})
        kept = all(card.get(k) == v for k, v in MARK.items()) and 'es-a1-01' in st2['langs']['es'].get('lessons', {}) and st2['settings'].get('goal') == 30
        print('Lernstand erhalten:', kept); ok = ok and kept
        await b.close()
    srv.shutdown(); shutil.rmtree(site, ignore_errors=True)
    errs = [e for e in errs if 'Failed to load resource' not in e]
    print('Fehler im Browser:', errs); ok = ok and not errs
    print('UPDATE-TEST', 'BESTANDEN' if ok else 'NICHT BESTANDEN'); sys.exit(0 if ok else 1)

asyncio.run(main())
