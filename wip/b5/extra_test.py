"""Prüft Gespräche (talk.json), Hörtexte (listen.json) und Einstufungstest (placement.json).
Aufruf: python3 tests/extra_test.py [datei …]   (ohne Angabe: alle unter content/*/)
Format: docs/content-format.md. Endet mit Fehlercode, wenn etwas nicht stimmt."""
import glob, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICONS = 'hola badge numbers house clock mug ball avocado bag plate suitcase key plane brief heart plaster smile phone chat buoy guitar'.split()
LEVELS = ['A1', 'A2', 'B1', 'B2']
err, warn = [], []
E = lambda f, m: err.append(f'{f}: {m}')
W = lambda f, m: warn.append(f'{f}: {m}')

def lesson_ids(lang):
    return {json.load(open(p))['id'] for p in glob.glob(os.path.join(ROOT, 'content', lang, '[ab][12]-*.json'))}

def txt(f, where, o, keys=('text', 'de')):
    for k in keys:
        if not isinstance(o.get(k), str) or not o[k].strip(): E(f, f'{where}: «{k}» fehlt')
    if 'ß' in json.dumps(o, ensure_ascii=False): E(f, f'{where}: «ß» statt «ss»')

def talk(f, d, lang):
    ids, les = set(), lesson_ids(lang)
    for s in d.get('scenes', []):
        sid = s.get('id', '?'); w = f'{sid}'
        if not re.fullmatch(lang + r'-talk-\d\d', sid): E(f, f'{w}: id muss {lang}-talk-NN sein')
        if sid in ids: E(f, f'{w}: id doppelt')
        ids.add(sid)
        for k in ('title', 'de', 'intro', 'goal', 'start'):
            if not s.get(k): E(f, f'{w}: «{k}» fehlt')
        if s.get('level') not in LEVELS: E(f, f'{w}: level')
        if s.get('icon') not in ICONS: E(f, f'{w}: icon «{s.get("icon")}» unbekannt')
        if s.get('after') and s['after'] not in les: W(f, f'{w}: after «{s["after"]}» ist keine vorhandene Lektion')
        N = s.get('nodes', {})
        if s.get('start') not in N: E(f, f'{w}: start-Knoten fehlt'); continue
        for nid, n in N.items():
            txt(f, f'{w}/{nid}', n, ('who', 'text', 'de'))
            if n.get('end'):
                if n.get('opts'): E(f, f'{w}/{nid}: Endknoten mit Antworten')
                continue
            o = n.get('opts', [])
            if not 2 <= len(o) <= 4: E(f, f'{w}/{nid}: 2–4 Antworten nötig')
            good = [x for x in o if x.get('next')]; bad = [x for x in o if x.get('bad')]
            if not good: E(f, f'{w}/{nid}: keine passende Antwort')
            if len(bad) > 2: E(f, f'{w}/{nid}: mehr als 2 unpassende Antworten')
            for i, x in enumerate(o):
                txt(f, f'{w}/{nid}/opt{i}', x)
                if bool(x.get('next')) == bool(x.get('bad')): E(f, f'{w}/{nid}/opt{i}: genau eines von next/bad')
                if x.get('next') and x['next'] not in N: E(f, f'{w}/{nid}/opt{i}: next «{x["next"]}» fehlt')
        # Erreichbarkeit, Kreise, Weglängen
        seen, branch = set(), False
        def walk(nid, depth, path):
            nonlocal branch
            if nid in path: E(f, f'{w}: Kreis bei {nid}'); return
            seen.add(nid); n = N[nid]
            if n.get('end'):
                if not 5 <= depth <= 9: W(f, f'{w}: Weg mit {depth} Schritten bis {nid} (5–9 erwünscht)')
                return
            nx = {x['next'] for x in n.get('opts', []) if x.get('next') in N}
            if len(nx) > 1: branch = True
            for m in nx: walk(m, depth + 1, path | {nid})
        walk(s['start'], 1, frozenset())
        for nid in N:
            if nid not in seen: E(f, f'{w}: Knoten {nid} nicht erreichbar')
        if not branch: E(f, f'{w}: keine Verzweigung')
    if len(ids) < 6: W(f, f'nur {len(ids)} Gespräche (6–7 erwünscht)')

def listen(f, d, lang):
    ids, les = set(), lesson_ids(lang)
    for it in d.get('items', []):
        iid = it.get('id', '?'); w = iid
        if not re.fullmatch(lang + r'-hv-\d\d', iid): E(f, f'{w}: id muss {lang}-hv-NN sein')
        if iid in ids: E(f, f'{w}: id doppelt')
        ids.add(iid)
        for k in ('title', 'de', 'intro'):
            if not it.get(k): E(f, f'{w}: «{k}» fehlt')
        if it.get('level') not in LEVELS: E(f, f'{w}: level')
        if it.get('after') and it['after'] not in les: W(f, f'{w}: after «{it["after"]}» ist keine vorhandene Lektion')
        L = it.get('lines', [])
        if not 3 <= len(L) <= 8: E(f, f'{w}: 3–8 Zeilen')
        for i, l in enumerate(L):
            txt(f, f'{w}/line{i}', l, ('who', 'text', 'de'))
            if re.search(r'\d', l.get('text', '')): W(f, f'{w}/line{i}: Ziffern im Hörtext, besser in Worten')
        Q = it.get('qs', [])
        if not 2 <= len(Q) <= 3: E(f, f'{w}: 2–3 Fragen')
        for i, q in enumerate(Q):
            if not q.get('q') or not q.get('why'): E(f, f'{w}/q{i}: q und why nötig')
            if len(q.get('opts', [])) != 3: E(f, f'{w}/q{i}: 3 Antworten')
            if not isinstance(q.get('a'), int) or not 0 <= q['a'] < len(q.get('opts', [])): E(f, f'{w}/q{i}: a ungültig')
            if len(set(q.get('opts', []))) != len(q.get('opts', [])): E(f, f'{w}/q{i}: Antworten doppelt')
    if len(ids) < 10: W(f, f'nur {len(ids)} Hörtexte (10 erwünscht)')

def placement(f, d, lang):
    ids, les, per = set(), lesson_ids(lang), {}
    last = 0
    for it in d.get('items', []):
        iid = it.get('id', '?'); w = iid
        if iid in ids: E(f, f'{w}: id doppelt')
        ids.add(iid)
        lv = it.get('level')
        if lv not in LEVELS: E(f, f'{w}: level'); continue
        if LEVELS.index(lv) < last: E(f, f'{w}: Aufgaben nicht nach Stufe geordnet')
        last = LEVELS.index(lv); per.setdefault(lv, []).append(it)
        if it.get('skill') not in ('grammatik', 'wortschatz', 'lesen', 'hoeren'): E(f, f'{w}: skill')
        if not it.get('q') or not it.get('de') or not it.get('why'): E(f, f'{w}: q, de und why nötig')
        o = it.get('opts', [])
        if not 3 <= len(o) <= 4: E(f, f'{w}: 3–4 Antworten')
        if len(set(o)) != len(o): E(f, f'{w}: Antworten doppelt')
        if not isinstance(it.get('a'), int) or not 0 <= it['a'] < len(o): E(f, f'{w}: a ungültig')
        if it.get('optsDe') is not None and len(it['optsDe']) != len(o): E(f, f'{w}: optsDe Länge')
        if it.get('skill') == 'hoeren' and not it.get('say'): E(f, f'{w}: Höraufgabe ohne say')
        if lv == 'A1' and it.get('lesson') not in les: E(f, f'{w}: A1-Aufgabe braucht lesson (vorhandene Lektion)')
        if '___' in it.get('q', '') and it.get('a') is not None and 0 <= it['a'] < len(o) and it.get('skill') != 'hoeren':
            pass
    for lv in LEVELS:
        n = len(per.get(lv, []))
        if n != 8: W(f, f'{lv}: {n} Aufgaben (8 erwünscht)')
        if sum(1 for x in per.get(lv, []) if x.get('skill') == 'hoeren') < 2: W(f, f'{lv}: weniger als 2 Höraufgaben')

KIND = {'talk.json': talk, 'listen.json': listen, 'placement.json': placement}
files = sys.argv[1:] or sorted(p for k in KIND for p in glob.glob(os.path.join(ROOT, 'content', '*', k)))
for p in files:
    name = os.path.basename(p); lang = os.path.basename(os.path.dirname(os.path.abspath(p)))
    if name not in KIND: E(p, 'unbekannte Datei'); continue
    try: d = json.load(open(p))
    except Exception as e: E(p, f'kein gültiges JSON: {e}'); continue
    KIND[name](os.path.relpath(p, ROOT) if p.startswith(ROOT) else p, d, lang)
for m in warn: print('Hinweis:', m)
for m in err: print('FEHLER:', m)
print(f'{len(files)} Dateien, {len(err)} Fehler, {len(warn)} Hinweise')
sys.exit(1 if err else 0)
