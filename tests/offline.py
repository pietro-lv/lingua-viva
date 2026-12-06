"""Offline-Test: App einmal online öffnen (Service Worker installiert, Medien geladen), dann offline neu starten und
prüfen: Startseite, Lektion, Fotos und eine Tonaufnahme kommen aus dem Offline-Speicher. Aufruf: python3 tests/offline.py"""
import asyncio, os, sys
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import serve, launch, collect_errors

async def main():
    base, srv = serve(max_age=600); ok = True; errs = []
    async with async_playwright() as p:
        b = await launch(p); ctx = await b.new_context(viewport={'width': 390, 'height': 844}); pg = await ctx.new_page(); pg.set_default_timeout(20000)
        collect_errors(pg, errs)
        await pg.goto(base); st = await pg.evaluate("navigator.serviceWorker.ready.then(r => r.active && r.active.state)"); print('Service Worker:', st)
        await pg.goto(base); await pg.wait_for_timeout(1000)
        # warten, bis alle Medien im Offline-Speicher sind
        for _ in range(240):
            s = await pg.evaluate("(async () => { const c = await caches.open('lv-media'); return (await c.keys()).length; })()")
            tot = await pg.evaluate("window.LV_TEST && LV_TEST.mediaTotal ? LV_TEST.mediaTotal() : 0")
            if tot and s >= tot: break
            await pg.wait_for_timeout(500)
        print(f'Medien offline: {s} von {tot}'); ok = ok and tot > 0 and s >= tot
        await ctx.set_offline(True)
        await pg.goto(base); await pg.wait_for_timeout(1200)
        main_txt = await pg.inner_text('main'); print('offline Startseite:', main_txt[:60].replace('\n', ' | ')); ok = ok and len(main_txt) > 20
        await pg.click('nav.tabs >> text=Kurse'); await pg.click('main .unit >> nth=0'); await pg.wait_for_timeout(400)
        imgs = await pg.evaluate("Promise.all([...document.querySelectorAll('main img')].map(i => i.complete ? i.naturalWidth : new Promise(r => { i.onload = () => r(i.naturalWidth); i.onerror = () => r(0); })))")
        print('Fotos offline geladen:', imgs); ok = ok and bool(imgs) and all(w > 0 for w in imgs)
        audio = await pg.evaluate("""(async () => { const u = LV_TEST.audioUrl('es', 'hola'); if (!u) return 'keine Aufnahme'; const r = await fetch(u); return r.ok ? (await r.arrayBuffer()).byteLength : 'Fehler ' + r.status; })()""")
        print('Tonaufnahme offline:', audio); ok = ok and isinstance(audio, int) and audio > 500
        await b.close()
    srv.shutdown()
    errs = [e for e in errs if 'Failed to load resource' not in e and 'ERR_INTERNET_DISCONNECTED' not in e]
    print('Fehler im Browser:', errs); ok = ok and not errs
    print('OFFLINE-TEST', 'BESTANDEN' if ok else 'NICHT BESTANDEN'); sys.exit(0 if ok else 1)

asyncio.run(main())
