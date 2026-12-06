"""Abnahmeprüfung für Version 1.0 (docs/master-prompt.md, Abschnitt 22/23), soweit automatisch prüfbar.
Alles im Browser-Simulator (Playwright, Chromium); keine Prüfung auf einem echten iPhone oder iPad.
Aufruf: python3 tests/abnahme.py   Ausgabe: je Kriterium BESTANDEN / NICHT BESTANDEN, Ende mit Fehlercode bei einem Fehlschlag."""
import asyncio, glob, json, os, re, sys
from playwright.async_api import async_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import serve, launch, collect_errors, ROOT
URL, _srv = serve()
res = []
def chk(name, ok, detail=''): res.append((name, ok, detail)); print(('BESTANDEN      ' if ok else 'NICHT BESTANDEN'), name, detail, flush=True)

def static():
    for lang in ['es', 'en']:
        fs = sorted(glob.glob(f'{ROOT}/content/{lang}/a1-*.json'))
        L = [json.load(open(f)) for f in fs]
        ids = {w['id'] for d in L for w in d['words']}
        types = {t['type'] for d in L for t in d['tasks']}
        chk(f'{lang}: zehn Lektionen A1', len(L) == 10, f'{len(L)}')
        chk(f'{lang}: mindestens 100 Wörter und Redewendungen', len(ids) >= 100, f'{len(ids)}')
        chk(f'{lang}: mindestens fünf Übungsformen', len(types) >= 5, ', '.join(sorted(types)))
        chk(f'{lang}: Grammatik in jeder Lektion', all(len(d['grammar']) > 200 for d in L))
        chk(f'{lang}: Tonaufnahmen vorhanden', os.path.exists(f'{ROOT}/assets/audio/{lang}/index.json'))
    # Keine fremden Adressen im App-Code (ausser Links in Texten: Bildnachweis zeigt auf Commons-Seiten, wird nicht geladen)
    bad = []
    for f in ['index.html', 'sw.js', 'manifest.webmanifest'] + glob.glob(f'{ROOT}/js/*.js') + glob.glob(f'{ROOT}/css/*.css'):
        p = f if os.path.isabs(f) else f'{ROOT}/{f}'
        for m in re.finditer(r'(?:src|href)=["\']https?://|url\(["\']?https?://|fetch\(["\']https?://|import ["\']https?://', open(p).read()): bad.append((os.path.basename(p), m.group(0)))
    chk('keine externen Skripte, Schriften oder Anfragen im Code', not bad, str(bad))

async def dynamic():
    async with async_playwright() as p:
        b = await launch(p)
        ctx = await b.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True, has_touch=True)
        pg = await ctx.new_page(); errs = []; collect_errors(pg, errs); ext = []
        pg.on('request', lambda r: ext.append(r.url) if not r.url.startswith(URL) and not r.url.startswith('data:') and not r.url.startswith('blob:') else None)
        await pg.goto(URL); await pg.wait_for_function('window.LV_TEST && LV_TEST.ready')
        # Wiederholungsalgorithmus
        r = await pg.evaluate("""() => { let c = {}, iv = []; for (let i = 0; i < 6; i++) { c = SRS.next(c, 4); iv.push(c.interval); }
          const lapse = SRS.next(c, 1); const hard = SRS.next({}, 3).interval, easy = SRS.next({}, 5).interval;
          return {iv, lapseInterval: lapse.interval, lapseDue: lapse.due - Date.now(), hard, easy, ease: lapse.ease}; }""")
        mono = all(r['iv'][i] <= r['iv'][i + 1] for i in range(5)) and r['iv'][0] == 1 and r['iv'][-1] >= 15
        chk('Wiederholungsintervalle wachsen (SM-2)', mono, str(r['iv']))
        chk('Fehler setzt Wort auf 10 Minuten zurück', r['lapseInterval'] == 0 and 0 < r['lapseDue'] <= 11 * 60000 and r['ease'] < 2.5)
        chk('«Leicht» wächst schneller als «Schwer»', r['easy'] >= r['hard'])
        # Fortschritt speichern, Neustart, Sicherung und Wiederherstellung
        await pg.evaluate("""() => { const lg = S.langs.es; lg.lessons['es-a1-01'] = {done:true, score:90, date:Date.now(), runs:1};
          const w = Object.keys(WORDS).find(k => k.startsWith('es-')); lg.cards[w] = SRS.next({}, 4); S.settings.goal = 30; save(); }""")
        await pg.wait_for_timeout(600)
        await pg.reload(); await pg.wait_for_function('window.LV_TEST && LV_TEST.ready')
        kept = await pg.evaluate("() => ({l: !!S.langs.es.lessons['es-a1-01'], g: S.settings.goal, c: Object.keys(S.langs.es.cards).length})")
        chk('Lernstand bleibt nach Neustart erhalten', kept['l'] and kept['g'] == 30 and kept['c'] >= 1, str(kept))
        r = await pg.evaluate("""async () => { const txt = backupJSON(), before = JSON.stringify(S);
          S.langs.es.lessons = {}; S.langs.es.cards = {}; S.settings.goal = 5; save();
          const v = validate(txt); if (v.err) return {err: v.err}; act._pending = v; await act.importYes();
          return {same: JSON.stringify(S.langs.es.lessons) === JSON.stringify(JSON.parse(before).langs.es.lessons), goal: S.settings.goal, pre: !!(await Store.get('pre-import'))}; }""")
        chk('Sicherung erstellen und wiederherstellen', r.get('same') and r.get('goal') == 30, str(r))
        chk('Stand vor dem Einlesen wird zusätzlich gesichert', r.get('pre') is True)
        bad = await pg.evaluate("() => [validate('kein json').err, validate('{\"format\":\"x\"}').err]")
        chk('Fehlerhafte Sicherung wird mit Meldung abgelehnt', all(bad), str(bad))
        # Funktionsumfang: alle Ansichten erreichbar, ohne Fehler und ohne undefined
        views = {'home': 'Dashboard', 'courses': 'Kurse', 'practice': 'Üben', 'stats': 'Statistik', 'more': 'Mehr', 'dict': 'Vokabeltrainer/Wörterbuch', 'review': 'Wiederholung', 'grammar': 'Grammatik', 'verbs': 'Konjugation', 'talk': 'Dialogtrainer', 'listen': 'Hörverständnis', 'placement': 'Einstufungstest', 'coach': 'Sprachcoach'}
        for lang in ['es', 'en']:
            await pg.evaluate("l => { S.settings.lang = l; render(); }", lang)
            bad = []
            for v in views:
                await pg.evaluate("v => { P = null; D = null; R = null; TK = null; HV = null; PT = null; view = v; render(); }", v)
                t = await pg.inner_text('main')
                if len(t) < 40 or 'undefined' in t or 'NaN' in t: bad.append(v)
            chk(f'{lang}: alle Bereiche öffnen ohne Fehler', not bad, ', '.join(bad))
        # Responsiv: kein seitliches Überlaufen auf iPhone- und iPad-Breite, Hoch- und Querformat
        for w, h in [(390, 844), (844, 390), (820, 1180), (1180, 820)]:
            await pg.set_viewport_size({'width': w, 'height': h}); bad = []
            for v in ['home', 'courses', 'practice', 'verbs', 'grammar', 'coach', 'more']:
                await pg.evaluate("v => { view = v; render(); }", v); await pg.wait_for_timeout(60)
                if await pg.evaluate("() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1"): bad.append(v)
            chk(f'Kein seitliches Überlaufen bei {w}×{h}', not bad, ', '.join(bad))
        chk('Keine Anfragen an fremde Server während der Prüfung', not ext, str(ext[:5]))
        chk('Keine Fehler in der Browserkonsole', not errs, str(errs[:3]))
        await b.close()

static(); asyncio.run(dynamic())
ok = all(o for _, o, _ in res)
print(f'\n{sum(o for _, o, _ in res)} von {len(res)} Kriterien bestanden. Alles nur im Simulator, nicht auf einem echten Gerät.')
sys.exit(0 if ok else 1)
