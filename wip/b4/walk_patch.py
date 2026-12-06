"""Block 4: Konjugationsübung im Durchlauf für beide Sprachen (über LV_TEST.drillForm), englischer Konjugationstest in run_all."""
import os, re
R = os.environ.get('LV_ROOT', '/home/user/lingua-viva')
p = R + '/tests/walkthrough.py'; s = open(p).read()
a = s.index("        if LANG == 'es':\n            await pg.click('nav.tabs >> text=Üben')")
b = s.index("            print('drill:'")
b = s.index('\n', b) + 1
new = """        V = {'es': ('decir', 'ind', 'subj'), 'en': ('go', 'past', 'perf')}[LANG]
        await pg.click('nav.tabs >> text=Üben'); await pg.click('main >> text=Konjugation')
        await pg.select_option('#vsel', V[0]); await pg.click(f'button.chip[data-act=tense][data-t={V[1]}]')
        await pg.screenshot(path=T + f'i-verbs-{LANG}.png', full_page=True)
        await pg.click(f'button.chip[data-act=selT][data-t={V[2]}]')
        await pg.click('text=10 Aufgaben starten')
        for k in range(10):
            form = await pg.evaluate("() => LV_TEST.drillForm()")
            if not form: fails.append(f'Konjugation Aufgabe {k + 1}: keine Form'); break
            acc = k == 3 and LANG == 'es' and any(c in form for c in 'áéíóú')
            if acc: form = form.replace('é', 'e').replace('í', 'i').replace('á', 'a').replace('ó', 'o').replace('ú', 'u')
            await pg.fill('#dans', form); await pg.click('text=Prüfen')
            fb, cls = await pg.inner_text('main .fb'), await pg.get_attribute('main .fb', 'class')
            if ('Fast richtig' not in fb) if acc else ('ok' not in cls.split()): fails.append(f'Konjugation Aufgabe {k + 1} ({form}): {fb[:60]}')
            if k == 3: await pg.screenshot(path=T + f'j-drill-{LANG}.png', full_page=True)
            await pg.click('text=Weiter')
        print('drill:', (await pg.inner_text('main'))[:100].replace('\\n', ' | '))
"""
s = s[:a] + new + s[b:]
open(p, 'w').write(s)
p = R + '/tests/run_all.py'; s = open(p).read()
s = s.replace("('Konjugation', ['node', 'tests/conj_test.js']),", "('Konjugation', ['node', 'tests/conj_test.js']), ('Konjugation Englisch', ['node', 'tests/conj_en_test.js']),", 1)
open(p, 'w').write(s)
print('Tests für Block 4 angepasst')
