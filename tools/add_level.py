#!/usr/bin/env python3
"""Trägt die Lektionen einer Stufe in course.json ein (ersetzt Platzhalter der Stufe).
Aufruf: python3 tools/add_level.py es|en B2"""
import json, sys, glob
lang, lv = sys.argv[1], sys.argv[2]
ICONS = ['suitcase','heart','clock','smile','phone','chat','key','brief','bag','plane']
COLORS = ['#e2a93b','#4a95b3','#8bbfd3','#d4b268','#6b98cf','#bf5a62','#6c6aa0','#a0b86e','#c46aa0','#7fc1ad']
p = f'content/{lang}/course.json'
c = json.load(open(p))
c['units'] = [u for u in c['units'] if u['level'] != lv]
for f in sorted(glob.glob(f'content/{lang}/{lv.lower()}-*.json')):
    d = json.load(open(f)); n = d['nr']
    c['units'].append({'level': lv, 'nr': n, 'title': d['title'], 'de': d.get('de') or d.get('titleDe'),
        'icon': ICONS[(n-1) % 10], 'color': COLORS[(n-1) % 10], 'lesson': d['id']})
json.dump(c, open(p, 'w'), ensure_ascii=False, indent=2)
print(lang, lv, len([u for u in c['units'] if u['level']==lv]))
