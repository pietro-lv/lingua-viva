"""Durchlauf im Browser (Playwright, simuliertes iPhone 13, kein echtes Gerät):
alle Lektionen einer Sprache werden von Anfang bis Ende mit den richtigen Antworten gelöst, jede Übung muss «Richtig» melden.
In Lektion 1 kommen absichtlich eine falsche Antwort und ein Akzentfehler dazu (Rückmeldung wird geprüft). Danach eine Konjugationsübung.
Aufruf: python3 tests/walkthrough.py [es|en] [lektions-id ...]   Bildschirmfotos nach $LV_SHOTS (Standard /tmp/)."""
import asyncio, os, sys
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import serve, launch, collect_errors
URL, _srv = serve()
T = os.environ.get('LV_SHOTS', '/tmp/')
ARGS = [a for a in sys.argv[1:] if not a.startswith('-')]
LANG = next((a for a in ARGS if a in ('es', 'en')), 'es')
ONLY = [a for a in ARGS if a not in ('es', 'en')]

ORDER_JS = """(t) => { const c = LV_TEST.canon, goal = c(t.answers[0]), tk = t.tokens.map(c), used = [];
  const go = (rest) => { if (!rest) return true; for (let i = 0; i < tk.length; i++) { if (used.includes(i)) continue; const w = tk[i];
    if (rest === w || rest.startsWith(w + ' ')) { used.push(i); if (go(rest.slice(w.length).trim())) return true; used.pop(); } } return false; };
  return go(goal) ? used : null; }"""

async def solve(pg, t, fails, wrong=None):
    """Löst die Übung t. wrong: 'wrong' = absichtlich falsch, 'accent' = ohne Akzente."""
    ty = t['type']
    if ty in ('mc', 'listen', 'pic', 'reply', 'error'):
        i = t['a'] if not wrong else (t['a'] + 1) % (len(t['tokens']) if ty == 'error' else len(t['opts']))
        await pg.click(f'main [data-act=pick][data-i="{i}"]'); await pg.click('main button[data-act=check]')
    elif ty == 'match':
        for i in range(len(t['pairs'])):
            await pg.click(f'.match .col:first-child button[data-i="{i}"]'); await pg.click(f'.match .col:last-child button[data-i="{i}"]')
    elif ty == 'order':
        idx = await pg.evaluate(ORDER_JS, t)
        if idx is None: fails.append(f"{t['id']}: Satz aus den Bausteinen nicht baubar"); idx = []
        for i in idx: await pg.click(f'.tok.pool button[data-i="{i}"]')
        await pg.click('main button[data-act=check]')
    else:
        a = t['answers'][0]
        if wrong == 'wrong': a = 'xyz falsch'
        if wrong == 'accent': a = await pg.evaluate("s => s.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '')", a)
        await pg.fill('#ans', a); await pg.click('main button[data-act=check]')
    await pg.wait_for_timeout(30)
    fb = await pg.evaluate("(() => { const f = document.querySelector('main .fb'); return f ? [f.className, f.innerText] : null; })()")
    want = 'ok' if not wrong else 'warn'
    if not fb or want not in fb[0].split():
        fails.append(f"{t['id']} ({ty}, erwartet {want}): {fb[1][:160] if fb else 'keine Rückmeldung'}")
    return fb

async def lesson(pg, lid, fails, first=False):
    await pg.evaluate("id => startLesson(id)", lid)
    sabotage = {}
    if first:   # Lektion 1: eine falsche Antwort und ein Akzentfehler
        ts = await pg.evaluate("id => LV_TEST.COURSE[id.split('-')[0]].lessons.find(l => l.id === id).tasks", lid)
        import unicodedata
        plain = lambda x: ''.join(c for c in unicodedata.normalize('NFD', x) if unicodedata.category(c) != 'Mn')
        acc = next((t for t in ts if t['type'] == 'translate' and not t.get('toDe') and t['answers'][0] != plain(t['answers'][0]) and all(plain(a).lower() != plain(t['answers'][0]).lower() or a == t['answers'][0] for a in t['answers'] if a == plain(a))), None)
        pic = next((t for t in ts if t['type'] == 'pic'), None)
        if acc: sabotage[acc['id']] = 'accent'
        if pic: sabotage[pic['id']] = 'wrong'
    n = 0
    for guard in range(80):
        st = await pg.evaluate("LV_TEST.step()")
        txt = await pg.inner_text('main')
        if 'undefined' in txt or 'NaN' in txt or '[object' in txt: fails.append(f'{lid} {st}: «undefined/NaN» im Text')
        if st == 'summary':
            score = await pg.inner_text('main .big')
            exp = round((n - len(sabotage)) / n * 100)
            if score.strip() != f'{exp} % richtig': fails.append(f'{lid}: Ergebnis «{score}», erwartet {exp} %')
            if first: await pg.screenshot(path=T + 'm-summary.png', full_page=True)
            print(f'{lid}: {n} Übungen, {score}')
            await pg.click('text=Fertig'); return
        if not st.startswith('task'):
            if first and st in ('intro', 'words', 'dialog', 'grammar'): await pg.screenshot(path=T + f'c-{st}.png', full_page=True)
            await pg.click('main button[data-act=next]'); continue
        t = await pg.evaluate("LV_TEST.cur()")
        fb = await solve(pg, t, fails, sabotage.get(t['id']))
        n += 1
        if first: await pg.screenshot(path=T + f"e-{n:02d}-{t['type']}.png", full_page=True)
        if t['type'] != 'match' or True:
            if await pg.locator('main button[data-act=next]').count(): await pg.click('main button[data-act=next]')
    fails.append(f'{lid}: Lektion endet nicht')

async def main():
    async with async_playwright() as p:
        b = await launch(p)
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, service_workers='block'); pg = await ctx.new_page()
        errs, fails = [], []
        collect_errors(pg, errs)
        await pg.goto(URL); await pg.wait_for_function('window.LV_TEST && LV_TEST.ready', timeout=20000)
        if LANG != 'es': await pg.click(f'header [data-act=lang][data-l={LANG}]')
        await pg.screenshot(path=T + 'a-home.png', full_page=True)
        await pg.click('nav.tabs >> text=Kurse'); await pg.screenshot(path=T + 'b-courses.png')
        ids = ONLY or await pg.evaluate(f"LV_TEST.ids('{LANG}')")
        if not ids: fails.append('keine Lektionen geladen')
        for k, lid in enumerate(ids): await lesson(pg, lid, fails, first=(k == 0))
        # Grammatik, Vokabeltrainer, Statistik öffnen
        for v in ('grammar', 'dict', 'stats', 'review', 'credits', 'more'):
            await pg.evaluate("v => { view = v; render(); }", v); txt = await pg.inner_text('main')
            if 'undefined' in txt or 'NaN' in txt: fails.append(f'Ansicht {v}: «undefined/NaN» im Text')
        await pg.evaluate("v => { view = v; render(); }", 'dict'); await pg.screenshot(path=T + 'n-dict.png', full_page=True)
        await pg.evaluate("v => { view = v; render(); }", 'grammar'); await pg.screenshot(path=T + 'o-grammar.png', full_page=True)
        if LANG == 'es':
            await pg.click('nav.tabs >> text=Üben'); await pg.click('main >> text=Konjugation')
            await pg.select_option('#vsel', 'decir'); await pg.click('button.chip[data-act=tense][data-t=ind]')
            await pg.screenshot(path=T + 'i-verbs.png', full_page=True)
            await pg.click('button.chip[data-act=selT][data-t=subj]')
            await pg.click('text=10 Aufgaben starten')
            for k in range(10):
                ans = await pg.evaluate("""()=>{const h=document.querySelector('main h2').textContent;const v=h.split('·')[1].trim();const per=h.split('·')[0].trim();const tag=document.querySelector('main .card .tag').textContent;return {v,per,tag}}""")
                form = await pg.evaluate("""(a)=>{const {CONJ,VB}=window.LV_TEST;const P=['yo','tú','él, ella, usted','nosotros','ellos, ellas, ustedes'];const I=['','tú','usted','nosotros','ustedes'];const tm={'Presente':'pres','Presente de subjuntivo':'subj','Pretérito indefinido':'ind'};const t=tm[a.tag];const i=t==='impv'?I.indexOf(a.per):P.indexOf(a.per);return CONJ(VB[a.v])[t][i]}""", ans)
                if k == 3: form = form.replace('é', 'e').replace('í', 'i').replace('á', 'a')
                await pg.fill('#dans', form); await pg.click('text=Prüfen')
                if k == 3: await pg.screenshot(path=T + 'j-drill.png', full_page=True)
                await pg.click('text=Weiter')
            print('drill:', (await pg.inner_text('main'))[:100].replace('\n', ' | '))
        await pg.set_viewport_size({'width': 1180, 'height': 820}); await pg.click('aside >> text=Sprachkurse'); await pg.wait_for_timeout(300); await pg.screenshot(path=T + 'k-ipad-courses.png')
        await pg.emulate_media(color_scheme='dark'); await pg.click('aside >> text=Startseite'); await pg.screenshot(path=T + 'l-ipad-dark.png')
        print('FEHLER IN ÜBUNGEN:', fails)
        print('ERRORS:', errs); await b.close()
        sys.exit(1 if errs or fails else 0)
asyncio.run(main())
