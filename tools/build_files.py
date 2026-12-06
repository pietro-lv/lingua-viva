"""Schreibt files.json: die Liste aller App-Dateien, die der Service Worker (sw.js) beim Installieren speichert.
Fotos und Tonaufnahmen gehören nicht dazu; die lädt die App selbst in den Medienspeicher «lv-media» (js/media.js).
Aufruf nach jeder Änderung an Dateien der App: python3 tools/build_files.py  (die Tests prüfen, dass files.json aktuell ist)."""
import glob, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HIDDEN = []   # Sprachen in Arbeit: ihre Dateien liegen schon im Projekt, die App lädt sie aber erst nach der Freigabe

def files():
    os.chdir(ROOT)
    html = open('index.html').read()
    out = ['index.html', 'manifest.webmanifest']
    out += re.findall(r'<link rel="stylesheet" href="([^"]+)"', html)
    out += re.findall(r'<script src="([^"]+)"', html)
    out += sorted(glob.glob('icons/*.png'))
    # Lektionsdateien nur, wenn sie in course.json stehen (Entwürfe noch nicht freigegebener Stufen bleiben draussen)
    for f in sorted(glob.glob('content/*/*.json')):
        m = re.match(r'content/(\w+)/([a-c]\d-\d+)\.json$', f)
        if m:
            lessons = {u['lesson'] for u in json.load(open(f'content/{m.group(1)}/course.json'))['units']}
            if f'{m.group(1)}-{m.group(2)}' not in lessons: continue
        out.append(f)
    out += sorted(glob.glob('assets/audio/*/index.json'))
    if os.path.exists('assets/photos/credits.json'): out.append('assets/photos/credits.json')
    out = [f for f in out if not any(f.startswith(f'content/{h}/') or f.startswith(f'assets/audio/{h}/') for h in HIDDEN)]
    missing = [f for f in out if not os.path.exists(f)]
    if missing: sys.exit('Fehlt: ' + ', '.join(missing))
    return out

def build():
    return json.dumps({'files': files()}, ensure_ascii=False, indent=1) + '\n'

if __name__ == '__main__':
    txt = build()
    if '--check' in sys.argv:
        ok = os.path.exists(os.path.join(ROOT, 'files.json')) and open(os.path.join(ROOT, 'files.json')).read() == txt
        print('files.json ist aktuell' if ok else 'files.json ist veraltet: python3 tools/build_files.py ausführen'); sys.exit(0 if ok else 1)
    open(os.path.join(ROOT, 'files.json'), 'w').write(txt)
    print(len(json.loads(txt)['files']), 'Dateien in files.json')
