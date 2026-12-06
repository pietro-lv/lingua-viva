"""Durchlauf Zusatzteile im Browser (Playwright, simuliertes iPhone 13, kein echtes Gerät):
alle Gespräche (je ein Weg mit der ersten passenden Antwort, dazu einmal eine unpassende), alle Hörtexte (richtig beantwortet),
Einstufungstest (alles richtig → B2; danach alles falsch → Abbruch nach A1), Sprachcoach mit Nachschlagen und «Gezielt üben».
Aufruf: python3 tests/extras_walk.py [es|en]   Bildschirmfotos nach $LV_SHOTS (Standard /tmp/)."""
import asyncio, os, sys
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import serve, launch, collect_errors
URL, _srv = serve()
T = os.environ.get('LV_SHOTS', '/tmp/')
LANGS = [a for a in sys.argv[1:] if a in ('es', 'en')] or ['es', 'en']

async def run(b, lang, fails):
    errs = []
    ctx = await b.new_context(**{'viewport': {'width': 390, 'height': 844}, 'device_scale_factor': 1, 'is_mobile': True, 'has_touch': True})
    pg = await ctx.new_page(); collect_errors(pg, errs)
    await pg.goto(URL); await pg.wait_for_function('window.LV_TEST && LV_TEST.ready')
    await pg.evaluate("l => { S.settings.lang = l; S.settings.sound = false; render(); }", lang)
    X = await pg.evaluate("() => LV_TEST.extra()")
    if not X['talk'] or not X['listen'] or not X['placement']: fails.append(f'{lang}: Zusatzinhalte fehlen ({len(X["talk"])} Gespräche, {len(X["listen"])} Hörtexte, {len(X["placement"])} Testaufgaben)')
    # Gespräche
    for k, s in enumerate(X['talk']):
        await pg.evaluate("() => { view = 'talk'; TK = null; render(); }")
        await pg.click(f'main [data-act=talkStart][data-id="{s["id"]}"]')
        node, steps = s['start'], 0
        while not s['nodes'][node].get('end'):
            n = s['nodes'][node]
            bad = next((i for i, o in enumerate(n['opts']) if o.get('bad')), None)
            if k == 0 and steps == 0 and bad is not None:
                await pg.click(f'main [data-act=talkPick][data-i="{bad}"]')
                txt = await pg.inner_text('main')
                if 'Das passt hier nicht' not in txt: fails.append(f'{s["id"]}: keine Erklärung bei unpassender Antwort')
                if k == 0: await pg.screenshot(path=T + f'p-{lang}-talk-bad.png', full_page=True)
            good = next(i for i, o in enumerate(n['opts']) if o.get('next'))
            await pg.click(f'main [data-act=talkPick][data-i="{good}"]')
            node = n['opts'][good]['next']; steps += 1
            if steps > 20: fails.append(f'{s["id"]}: kein Ende'); break
        txt = await pg.inner_text('main')
        if 'Gespräch beendet' not in txt: fails.append(f'{s["id"]}: Ende nicht angezeigt')
        if k == 0: await pg.screenshot(path=T + f'p-{lang}-talk-end.png', full_page=True)
    # Hörtexte
    for k, it in enumerate(X['listen']):
        await pg.evaluate("() => { view = 'listen'; HV = null; render(); }")
        await pg.click(f'main [data-act=hvStart][data-id="{it["id"]}"]')
        await pg.click('main [data-act=hvPlay]')
        for qi, q in enumerate(it['qs']):
            await pg.click(f'main [data-act=hvPick][data-q="{qi}"][data-i="{q["a"]}"]')
        txt = await pg.inner_text('main')
        if f'{len(it["qs"])} von {len(it["qs"])} richtig' not in txt: fails.append(f'{it["id"]}: Ergebnis nicht voll richtig')
        if 'Text zum Mitlesen' not in txt: fails.append(f'{it["id"]}: Text nach dem Antworten fehlt')
        if k == 0: await pg.screenshot(path=T + f'q-{lang}-listen.png', full_page=True)
    await pg.evaluate("() => stopSeq()")
    # Einstufungstest: alles richtig
    await pg.evaluate("() => { view = 'placement'; PT = null; render(); }")
    await pg.click('main [data-act=ptStart]')
    for it in X['placement']:
        await pg.click(f'main [data-act=ptPick][data-i="{it["a"]}"]'); await pg.click('main [data-act=ptNext]')
    txt = await pg.inner_text('main')
    if 'Stufe B2' not in txt: fails.append(f'{lang}: Einstufung alles richtig ergibt nicht B2')
    await pg.screenshot(path=T + f'r-{lang}-placement.png', full_page=True)
    await pg.click('main [data-act=ptQuit]')
    # Einstufungstest: alles falsch → Abbruch nach A1, Empfehlung A1
    await pg.click('main [data-act=ptStart]')
    n = 0
    while await pg.locator('main [data-act=ptPick]').count():
        it = X['placement'][n]
        await pg.click(f'main [data-act=ptPick][data-i="{(it["a"] + 1) % len(it["opts"])}"]'); await pg.click('main [data-act=ptNext]'); n += 1
        if n > len(X['placement']): break
    txt = await pg.inner_text('main')
    a1 = sum(1 for x in X['placement'] if x['level'] == 'A1')
    if n != a1 or 'Einstieg bei A1' not in txt: fails.append(f'{lang}: Abbruch nach A1 erwartet, nach {n} Aufgaben beendet')
    await pg.click('main [data-act=ptQuit]')
    # Sprachcoach
    await pg.evaluate("() => { view = 'coach'; render(); }")
    txt = await pg.inner_text('main')
    if 'Heute für dich' not in txt: fails.append(f'{lang}: Coach zeigt keine Empfehlungen')
    await pg.fill('#cq', 'a'); await pg.fill('#cq', {'es': 'Uhrzeit', 'en': 'like'}[lang]); await pg.wait_for_timeout(50)
    res = await pg.inner_text('#cres')
    if 'Nichts gefunden' in res: fails.append(f'{lang}: Nachschlagen findet nichts')
    await pg.screenshot(path=T + f's-{lang}-coach.png', full_page=True)
    # Gezielt üben: eine Lektion als bearbeitet markieren und Fehler eintragen (nur in diesem Testbrowser)
    tag = await pg.evaluate("""() => { const l = CUR().lessons[0], t = l.tasks.find(x => x.tag); LG().lessons[l.id] = {done:true, score:50, date:Date.now(), runs:1};
      for (let i = 0; i < 3; i++) LG().answers.push({t:Date.now(), task:l.id + ':' + t.id, kind:'wrong', tag:t.tag, words:[]}); view = 'coach'; render(); return t.tag; }""")
    await pg.click(f'main [data-act=coachDrill][data-tag="{tag}"] >> nth=0')
    step = await pg.evaluate("() => LV_TEST.step()")
    if not str(step).startswith('task'): fails.append(f'{lang}: «Gezielt üben» startet keine Übung ({step})')
    await pg.screenshot(path=T + f't-{lang}-coachdrill.png', full_page=True)
    # Stufentest A1 (simulierter Durchlauf mit den richtigen Antworten gibt es im Lektionstest; hier: Start, erste Aufgabe, Abbruch)
    await pg.evaluate("() => { P = null; view = 'courses'; lvSel = 'A1'; render(); }")
    if 'Stufentest A1' not in await pg.inner_text('main'): fails.append(f'{lang}: Stufentest A1 fehlt in der Kursübersicht')
    await pg.click('main [data-act=levelTest][data-l=A1]')
    if not str(await pg.evaluate("() => LV_TEST.step()")).startswith('task'): fails.append(f'{lang}: Stufentest startet nicht')
    if await pg.evaluate("() => P.l.tasks.length") != 30: fails.append(f'{lang}: Stufentest hat nicht 30 Aufgaben')
    # Ansichten ohne «undefined»
    for v in ['talk', 'listen', 'placement', 'coach', 'practice']:
        await pg.evaluate("v => { P = null; TK = null; HV = null; PT = null; view = v; render(); }", v); txt = await pg.inner_text('main')
        if 'undefined' in txt or 'NaN' in txt: fails.append(f'{lang} Ansicht {v}: «undefined/NaN» im Text')
    for e in errs: fails.append(f'{lang}: {e}')
    await ctx.close()

async def main():
    fails = []
    async with async_playwright() as p:
        b = await launch(p)
        for lang in LANGS: await run(b, lang, fails)
        await b.close()
    print('FEHLER:', fails)
    sys.exit(1 if fails else 0)
asyncio.run(main())
