"""Prüft alle Kursinhalte in content/ auf Vollständigkeit und Lösbarkeit (Format: docs/content-format.md).
Aufruf im Projektordner: python3 tests/content_test.py [datei.json ...]
Ohne Argumente werden alle Lektionen geprüft. Fehler führen zu Fehlercode 1, Hinweise nicht."""
import glob, json, os, re, sys, unicodedata
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TYPES = {'mc', 'match', 'gap', 'order', 'translate', 'listen', 'pic', 'reply', 'error'}
WTYPES = {'Substantiv', 'Verb', 'Adjektiv', 'Adverb', 'Pronomen', 'Präposition', 'Zahl', 'Wendung', 'Frage', 'Gruss', 'Konjunktion', 'Artikel'}
CONTR = {"i'm": "i am", "you're": "you are", "he's": "he is", "she's": "she is", "it's": "it is", "we're": "we are", "they're": "they are",
         "don't": "do not", "doesn't": "does not", "isn't": "is not", "aren't": "are not", "can't": "cannot", "i'd": "i would",
         "what's": "what is", "that's": "that is", "there's": "there is", "let's": "let us", "i'll": "i will", "won't": "will not",
         "didn't": "did not", "wasn't": "was not", "weren't": "were not", "haven't": "have not", "hasn't": "has not", "i've": "i have"}


def norm(s):
    s = unicodedata.normalize('NFC', str(s).lower()).replace('’', "'").replace('‘', "'")
    s = re.sub(r'[¿¡?!.,;:"«»]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()


def strip(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if unicodedata.category(c) != 'Mn')


def german_ok(s):
    return isinstance(s, str) and s.strip() and 'ß' not in s


def check_lesson(path, all_words, errs, warns):
    L = json.load(open(path))
    name = os.path.relpath(path, ROOT)
    E = lambda m: errs.append(f'{name}: {m}')
    W = lambda m: warns.append(f'{name}: {m}')
    lang = L.get('lang')
    for k in ['id', 'lang', 'level', 'nr', 'title', 'de', 'minutes', 'can', 'goal', 'intro', 'dialog', 'words', 'grammar', 'tasks']:
        if k not in L: E(f'Feld «{k}» fehlt')
    if errs and errs[-1].startswith(name + ': Feld'): return L
    if not re.fullmatch(rf'{lang}-(a1|a2|b1|b2)-\d\d', L['id']): E(f'id «{L["id"]}» hat falsches Format')
    base = os.path.basename(path)[:-5]
    if L['id'] != f'{lang}-{base}': E(f'id «{L["id"]}» passt nicht zum Dateinamen {base}')
    if not (3 <= len(L['can']) <= 5): W('3–4 Kann-Beschreibungen erwartet')
    for c in L['can']:
        if not german_ok(c) or not c.startswith('Kann'): E(f'Kann-Beschreibung muss mit «Kann» beginnen: {c}')
    for f in ['de', 'goal', 'intro']:
        if not german_ok(L[f]): E(f'«{f}» fehlt oder enthält ß')
    if not (5 <= len(L['dialog']) <= 12): W(f'Dialog hat {len(L["dialog"])} Zeilen (6–10 erwartet)')
    for d in L['dialog']:
        if not d.get('who') or not d.get('text') or not german_ok(d.get('de')): E(f'Dialogzeile unvollständig: {d}')
    ids = set()
    for w in L['words']:
        for k in ['id', 'text', 'de', 'type', 'note', 'ex', 'exde', 'emoji']:
            if not w.get(k): E(f'Wort {w.get("id")}: Feld «{k}» fehlt')
        if not w.get('id', '').startswith(lang + '-'): E(f'Wort-ID {w.get("id")} muss mit «{lang}-» beginnen')
        if w.get('id') in ids: E(f'Wort-ID doppelt in der Lektion: {w["id"]}')
        if w.get('id') in all_words and all_words[w['id']] != L['id']: E(f'Wort-ID {w["id"]} schon in {all_words[w["id"]]}')
        ids.add(w.get('id'))
        if w.get('type') not in WTYPES: E(f'Wort {w.get("id")}: unbekannte Wortart «{w.get("type")}»')
        if lang == 'es' and w.get('type') == 'Substantiv':
            if w.get('gender') not in ('m', 'f'): E(f'Wort {w["id"]}: gender m/f fehlt')
            if not re.match(r'^(el|la|los|las) ', w.get('text', '')): E(f'Wort {w["id"]}: spanisches Substantiv ohne Artikel')
        for k in ['de', 'note', 'exde']:
            if 'ß' in str(w.get(k, '')): E(f'Wort {w.get("id")}: ß in «{k}»')
    if not (10 <= len(L['words']) <= 16): W(f'{len(L["words"])} Wörter (12–14 erwartet)')
    if 'ß' in L['grammar']: E('ß in der Grammatik')
    if '<h2>' not in L['grammar']: E('Grammatik ohne <h2>-Überschrift')
    known = dict(all_words); known.update({i: L['id'] for i in ids})
    tids, types, used = set(), set(), set()
    for t in L['tasks']:
        tid = t.get('id'); ty = t.get('type')
        P = lambda m: E(f'Übung {tid} ({ty}): {m}')
        if tid in tids: P('id doppelt')
        tids.add(tid); types.add(ty)
        if ty not in TYPES: P('unbekannter Typ'); continue
        for k in ['tag', 'q', 'explain']:
            if not t.get(k): P(f'Feld «{k}» fehlt')
        if not german_ok(t.get('q')) or not german_ok(t.get('explain')): P('q/explain fehlt oder enthält ß')
        for wid in t.get('words', []):
            if wid not in known: P(f'unbekannte Wort-ID {wid}')
            used.add(wid)
        if ty in ('mc', 'listen', 'reply'):
            o = t.get('opts', [])
            if not (2 <= len(o) <= 5): P('2–5 Optionen erwartet')
            if not isinstance(t.get('a'), int) or not (0 <= t['a'] < len(o)): P('a ausserhalb der Optionen')
            if len(set(map(norm, o))) != len(o): P('Optionen doppelt')
            if ty in ('listen', 'reply') and len(t.get('optsDe', [])) != len(o): P('optsDe fehlt oder falsche Länge')
            if ty == 'mc' and 'optsDe' in t and len(t['optsDe']) != len(o): P('optsDe falsche Länge')
            if ty == 'listen' and not t.get('say'): P('say fehlt')
            if ty == 'listen' and norm(t.get('say', '')) != norm(o[t['a']]) and strip(norm(t.get('say', ''))) != strip(norm(o[t['a']])): W(f'Übung {tid}: say entspricht nicht der richtigen Option')
            if ty == 'reply':
                c = t.get('context', [])
                if not c or not all(x.get('who') and x.get('text') and german_ok(x.get('de')) for x in c): P('context unvollständig')
        if ty == 'mc' and lang and any(re.search(r'[¿¡áéíóúñ]', x) for x in t.get('opts', [])) and 'optsDe' not in t:
            P('fremdsprachige Optionen ohne optsDe')
        if ty == 'match':
            p = t.get('pairs', [])
            if not (3 <= len(p) <= 6) or not all(len(x) == 2 and x[0] and german_ok(x[1]) for x in p): P('pairs ungültig')
            if len(set(norm(x[0]) for x in p)) != len(p) or len(set(norm(x[1]) for x in p)) != len(p): P('pairs nicht eindeutig')
        if ty == 'gap':
            if not t.get('answers') or not german_ok(t.get('de')): P('answers oder de fehlt')
            if 'before' not in t or 'after' not in t: P('before/after fehlt')
        if ty == 'order':
            toks = [norm(x) for x in t.get('tokens', [])]
            if not t.get('answers') or not german_ok(t.get('de')): P('answers oder de fehlt')
            for a in t.get('answers', []):
                aw = norm(a).split(' '); pool = list(' '.join(toks).split(' '))
                for x in aw:
                    if x in pool: pool.remove(x)
                    else: P(f'Antwort «{a}» lässt sich aus den Satzteilen nicht bilden (fehlt «{x}»)'); break
        if ty == 'translate':
            if not t.get('answers') or not t.get('de'): P('answers oder de fehlt')
            if t.get('toDe') and not all(german_ok(a) for a in t['answers']): P('deutsche Antworten mit ß')
        if ty == 'pic':
            o = t.get('opts', [])
            if not all(x in known for x in o): P('opts müssen Wort-IDs sein')
            if not isinstance(t.get('a'), int) or not (0 <= t['a'] < len(o)): P('a ausserhalb')
            if not t.get('say'): P('say fehlt')
        if ty == 'error':
            tk = t.get('tokens', [])
            if not isinstance(t.get('a'), int) or not (0 <= t['a'] < len(tk)): P('a ausserhalb der tokens')
            if not t.get('fix') or not german_ok(t.get('de')): P('fix oder de fehlt')
            if t.get('fix') and tk and norm(t['fix']) == norm(tk[t['a']]): P('fix ist gleich dem falschen Wort')
    if not (12 <= len(L['tasks']) <= 18): W(f'{len(L["tasks"])} Übungen (14–16 erwartet)')
    if len(types) < 7 and L['id'] != 'es-a1-01': E(f'nur {len(types)} Übungstypen (mindestens 7)')
    missing = [i for i in ids if i not in used]
    if missing: W(f'Wörter ohne Übung: {", ".join(missing)}')
    if lang == 'es':
        blob = json.dumps(L, ensure_ascii=False).lower()
        for bad in ['vosotros', 'vosotras', 'habéis', 'tenéis', 'sois ']:
            if bad in blob: E(f'Form aus Spanien gefunden: {bad}')
    for k, v in (L.get('tags') or {}).items():
        if not (isinstance(v, list) and len(v) == 2 and all(german_ok(x) for x in v)): E(f'tag {k} ungültig')
    return L


def main():
    files = sys.argv[1:] or sorted(glob.glob(os.path.join(ROOT, 'content', '*', '[abc][12]-*.json')))
    errs, warns = [], []
    all_words = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'content', '*', '[abc][12]-*.json'))):
        try:
            L = json.load(open(f))
            for w in L.get('words', []): all_words.setdefault(w.get('id'), L.get('id'))
        except Exception as e:
            errs.append(f'{f}: kein gültiges JSON ({e})')
    n = 0
    for f in files:
        try:
            check_lesson(os.path.abspath(f), all_words, errs, warns); n += 1
        except json.JSONDecodeError as e:
            errs.append(f'{f}: kein gültiges JSON ({e})')
    # Jede Fehlerkategorie (tag) einer Übung muss definiert sein: Standard, course.json oder eine Lektion derselben Sprache.
    BASE = {'wortschatz', 'akzent', 'wortstellung', 'konjugation', 'hoeren'}
    for lang in ('es', 'en'):
        known, used = set(BASE), {}
        cp = os.path.join(ROOT, 'content', lang, 'course.json')
        if os.path.exists(cp): known |= set((json.load(open(cp)).get('tags') or {}).keys())
        for f in sorted(glob.glob(os.path.join(ROOT, 'content', lang, '[abc][12]-*.json'))):
            try: L = json.load(open(f))
            except Exception: continue
            known |= set((L.get('tags') or {}).keys())
            for t in L.get('tasks', []): used.setdefault(t.get('tag'), L.get('id'))
        for k, lid in used.items():
            if k not in known: errs.append(f'{lid}: Fehlerkategorie «{k}» ist nirgends definiert')
        if lang == 'en':
            for f in sorted(glob.glob(os.path.join(ROOT, 'content', 'en', '[abc][12]-*.json'))):
                for k in (json.load(open(f)).get('tags') or {}): 
                    if not k.startswith('en-'): errs.append(f'{os.path.basename(f)}: englische Fehlerkategorie «{k}» muss mit «en-» beginnen')
    for lang in ('es', 'en'):
        cp = os.path.join(ROOT, 'content', lang, 'course.json')
        if os.path.exists(cp):
            c = json.load(open(cp))
            for u in c.get('units', []):
                for k in ['level', 'nr', 'title', 'de', 'icon', 'color', 'lesson']:
                    if k not in u: errs.append(f'{lang}/course.json: Einheit {u.get("nr")} ohne «{k}»')
    for w in warns: print('Hinweis:', w)
    for e in errs: print('FEHLER:', e)
    print(f'{n} Lektionen geprüft, {len(errs)} Fehler, {len(warns)} Hinweise')
    sys.exit(1 if errs else 0)


if __name__ == '__main__':
    main()
