"""Block 5 in den Arbeitsstand übernehmen: Gespräche, Hörverständnis, Einstufungstest, Sprachcoach."""
import os, shutil
R = os.environ.get('LV_ROOT', '/home/user/lingua-viva'); S = os.path.dirname(os.path.abspath(__file__))
def rw(p, pairs):
    f = os.path.join(R, p); s = open(f).read()
    for a, b in pairs:
        if a not in s: raise SystemExit(f'{p}: nicht gefunden: {a[:80]}')
        s = s.replace(a, b, 1)
    open(f, 'w').write(s)
for f in ['extras.js', 'ui-talk.js', 'ui-listen.js', 'ui-placement.js', 'ui-coach.js']:
    shutil.copy(os.path.join(S, 'js', f), os.path.join(R, 'js', f))
for lang in ['es', 'en']:
    for k in ['talk', 'listen', 'placement']:
        src = os.path.join(S, lang, k + '.json')
        if os.path.exists(src): shutil.copy(src, os.path.join(R, 'content', lang, k + '.json'))
shutil.copy(os.path.join(S, 'extras_walk.py'), os.path.join(R, 'tests', 'extras_walk.py'))
shutil.copy(os.path.join(S, 'extra_test.py'), os.path.join(R, 'tests', 'extra_test.py'))
rw('index.html', [('<script src="js/content.js"></script>\n', '<script src="js/content.js"></script>\n<script src="js/extras.js"></script>\n'),
                  ('<script src="js/actions.js"></script>\n', '<script src="js/actions.js"></script>\n<script src="js/ui-talk.js"></script>\n<script src="js/ui-listen.js"></script>\n<script src="js/ui-placement.js"></script>\n<script src="js/ui-coach.js"></script>\n')])
css = open(os.path.join(S, 'app-add.css')).read()
with open(os.path.join(R, 'css/app.css'), 'a') as f: f.write(css)
rw('js/main.js', [('loadContent().then(() =>', 'loadContent().then(loadExtras).then(() =>')])
rw('js/speech.js', [("u.rate = S.settings.rate;", "u.rate = SPEED || S.settings.rate;"),
                    ("a.playbackRate = {0.7:0.8, 0.85:1, 1:1.15}[S.settings.rate] || 1;", "a.playbackRate = {0.7:0.8, 0.85:1, 1:1.15}[SPEED || S.settings.rate] || 1;")])
rw('js/ui.js', [
 ("const top = {verbs:'practice', dict:'practice', review:'practice', grammar:'practice', talk:'practice', coach:'more',", "const top = {verbs:'practice', dict:'practice', review:'practice', grammar:'practice', talk:'practice', listen:'practice', placement:'practice', coach:'more',"),
 ("grammar, talk:soon('Konversation','Der Dialogtrainer mit verzweigten Gesprächen folgt in Block 0.6.'), coach:soon('Sprachcoach','Der regelbasierte Sprachcoach folgt in Block 0.6. Eine KI wird nur nach deiner ausdrücklichen Zustimmung angebunden.')}[view] || home;",
  "grammar, talk, listen:listenView, placement, coach}[view] || home;"),
 ("['talk','Konversation','chat'],", "['talk','Konversation','chat'],['listen','Hörverständnis','speak'],"),
])
rw('js/actions.js', [
 ("go(b){ view = b.dataset.v; if (view !== 'review') R = null; if (view !== 'verbs') D = null;", "go(b){ view = b.dataset.v; if (view !== 'review') R = null; if (view !== 'verbs') D = null; stopSeq(); TK = null; HV = null; PT = null; SPEED = null;"),
 ("R = null; D = null; P = null; save(); Speech.pick();", "R = null; D = null; P = null; TK = null; HV = null; PT = null; save(); Speech.pick();"),
 ("finish(){ P = null; view = 'home'; render(); },", "finish(){ view = P && P.l.coach ? 'coach' : 'home'; P = null; render(); },"),
 ("    for (const c of t.context || []) set.add(c.text);\n   }\n  }",
  "    for (const c of t.context || []) set.add(c.text);\n   }\n  }\n  const X = EXTRA[lang] || {talk:[], listen:[], placement:[]};\n  for (const s of X.talk) for (const n of Object.values(s.nodes || {})) { set.add(n.text); for (const o of n.opts || []) set.add(o.text); }\n  for (const it of X.listen) for (const l of it.lines || []) set.add(l.text);\n  for (const it of X.placement) if (it.say) set.add(it.say);"),
 ("COURSE, WORDS,", "COURSE, WORDS, extra:() => XT(),"),
])
rw('js/ui-practice.js', [
 ("<button class=\"card row\" style=\"width:100%;text-align:left\" data-act=\"go\" data-v=\"talk\"><div class=\"sp\"><b>Konversation</b><div class=\"mute\">folgt in Block 0.6</div></div>${svg('more')}</button>",
  "<button class=\"card row\" style=\"width:100%;text-align:left\" data-act=\"go\" data-v=\"talk\"><div class=\"sp\"><b>Konversation</b><div class=\"mute\">${XT().talk.length} Alltagsgespräche mit Antworten zur Wahl</div></div>${svg('chat')}</button>\n <button class=\"card row\" style=\"width:100%;text-align:left\" data-act=\"go\" data-v=\"listen\"><div class=\"sp\"><b>Hörverständnis</b><div class=\"mute\">${XT().listen.length} Hörtexte mit Fragen</div></div>${svg('speak')}</button>\n <button class=\"card row\" style=\"width:100%;text-align:left\" data-act=\"go\" data-v=\"placement\"><div class=\"sp\"><b>Einstufungstest</b><div class=\"mute\">Wo stehst du? A1 bis B2, ohne Zertifikat</div></div>${svg('chart')}</button>\n <button class=\"card row\" style=\"width:100%;text-align:left\" data-act=\"go\" data-v=\"coach\"><div class=\"sp\"><b>Sprachcoach</b><div class=\"mute\">Empfehlungen, Fehler gezielt üben, nachschlagen</div></div>${svg('coach')}</button>"),
])
rw('js/ui-lesson.js', [
 (" if (!P.saved) {\n", " if (!P.saved && l.coach) {\n  const lg = LG(); l.tasks.forEach(t => { const r = P.res[t.id]; if (r && r.kind !== 'ok' && r.kind !== 'typo' && !(r.kind === 'match' && !r.err)) (t.words || []).forEach(w => { if (lg.cards[w]) lg.cards[w] = SRS.next(lg.cards[w], 0); }); });\n  P.saved = true; save();\n }\n if (!P.saved) {\n"),
 ("Die Wörter dieser Lektion sind jetzt im Wiederholungsplan.</p>", "${l.coach ? 'Wörter mit Fehlern kommen bald wieder in die Wiederholung.' : 'Die Wörter dieser Lektion sind jetzt im Wiederholungsplan.'}</p>"),
])
fmt = open(os.path.join(S, 'format.md')).read()
with open(os.path.join(R, 'docs/content-format.md'), 'a') as f: f.write('\n' + fmt)
rw('tests/run_all.py', [("('Durchlauf', ['python3', 'tests/walkthrough.py']),", "('Zusatzinhalte', ['python3', 'tests/extra_test.py']), ('Durchlauf', ['python3', 'tests/walkthrough.py']), ('Zusatzteile', ['python3', 'tests/extras_walk.py']),")])
print('Block 5 übernommen')
