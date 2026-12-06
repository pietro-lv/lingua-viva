"""Alle Tests nacheinander. Aufruf im Projektordner: python3 tests/run_all.py [--skip-update]
Gibt am Ende eine Übersicht aus und endet mit Fehlercode, wenn ein Test nicht besteht."""
import os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = [('Dateiliste', ['python3', 'tools/build_files.py', '--check']), ('Inhalte', ['python3', 'tests/content_test.py']), ('Konjugation', ['node', 'tests/conj_test.js']), ('Konjugation Englisch', ['node', 'tests/conj_en_test.js']),
     ('Zusatzinhalte', ['python3', 'tests/extra_test.py']), ('Durchlauf', ['python3', 'tests/walkthrough.py']), ('Zusatzteile', ['python3', 'tests/extras_walk.py']), ('Durchlauf Englisch', ['python3', 'tests/walkthrough.py', 'en']), ('Offline', ['python3', 'tests/offline.py'])]
T.append(('Stimmenauswahl', ['python3', 'tests/voices_test.py'])); T.append(('Abnahme', ['python3', 'tests/abnahme.py']))
if '--skip-update' not in sys.argv: T.append(('Update', ['python3', 'tests/update.py']))
res = []
for name, cmd in T:
    if not os.path.exists(os.path.join(ROOT, cmd[1])): res.append((name, 'fehlt')); continue
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, timeout=1800)
    out = (r.stdout + r.stderr).strip().splitlines()
    print(f'== {name}: {"bestanden" if r.returncode == 0 else "NICHT BESTANDEN"}'); print('\n'.join(out[-8:]))
    res.append((name, 'bestanden' if r.returncode == 0 else 'NICHT BESTANDEN'))
print('\nÜbersicht:'); [print(f'  {n}: {s}') for n, s in res]
sys.exit(0 if all(s in ('bestanden', 'fehlt') for _, s in res) else 1)
