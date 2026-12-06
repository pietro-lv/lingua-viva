"""Block 4 in den Arbeitsstand übernehmen (englischer Konjugationstrainer)."""
import os, shutil, re
R = os.environ.get('LV_ROOT', '/home/user/lingua-viva'); S = os.path.dirname(os.path.abspath(__file__))
def rw(p, pairs):
    f = os.path.join(R, p); s = open(f).read()
    for a, b in pairs:
        if a not in s: raise SystemExit(f'{p}: nicht gefunden: {a[:70]}')
        s = s.replace(a, b, 1)
    open(f, 'w').write(s)
shutil.copy(os.path.join(S, 'verbs.js'), os.path.join(R, 'js/verbs.js'))
shutil.copy(os.path.join(S, 'verbs-en.js'), os.path.join(R, 'js/verbs-en.js'))
shutil.copy(os.path.join(S, 'ui-verbs.js'), os.path.join(R, 'js/ui-verbs.js'))
rw('index.html', [('<script src="js/verbs.js"></script>\n', '<script src="js/verbs.js"></script>\n<script src="js/verbs-en.js"></script>\n')])
rw('js/ui.js', [("let vb = {v:'tener', t:'pres', sel:['pres'], only:false}, D = null", "const VBS = {es:{v:'tener', t:'pres', sel:['pres'], only:false}, en:{v:'go', t:'pres', sel:['pres'], only:false}};\nlet vb = VBS.es, D = null"),
                (' navHTML();\n const f', ' navHTML();\n vb = VBS[LANG()] || VBS.es;\n const f')])
rw('js/actions.js', [
 ("drillStart(){ const pool = vb.only ? [VB[vb.v]] : VERBS, items = []; for (let k = 0; k < 10; k++) { const v = pool[Math.floor(Math.random() * pool.length)], t = vb.sel[Math.floor(Math.random() * vb.sel.length)]; items.push({v:v.i, t, p:t === 'impv' ? 1 + Math.floor(Math.random() * 4) : Math.floor(Math.random() * 5)}); } D = {items, i:0, res:[], inp:'', t:Date.now()}; view = 'verbs'; render(); },",
  "drillStart(){ const L = VL(), pool = vb.only && L.VB[vb.v] ? [L.VB[vb.v]] : L.VERBS, items = drillItems(L, pool, vb.sel); if (!items.length) return toast('Für diese Auswahl gibt es keine Formen. Wähle eine andere Zeitform oder «Alle Verben».'); D = {items, i:0, res:[], inp:'', t:Date.now()}; view = 'verbs'; render(); },"),
 ("const it = D.items[D.i], form = CONJ(VB[it.v])[it.t][it.p], val = ($('#dans') || {}).value ?? D.inp; const r = check(val, [form]);",
  "const L = VL(), it = D.items[D.i], v = L.VB[it.v], form = L.CONJ(v)[it.t][it.p], val = ($('#dans') || {}).value ?? D.inp; const r = check(val, L.alts(v, it.t, it.p, form));"),
 ("  if (lang === 'es') {\n   for (const t of TENSES) set.add(t[5]);\n   for (const v of VERBS) { set.add(v.i); const r = CONJ(v); for (const t of TENSES) { const f = r[t[0]]; if (Array.isArray(f)) f.forEach(x => x && set.add(x)); } }\n  }",
  "  const L = VL_ALL[lang];\n  if (L) {\n   for (const t of L.TENSES) set.add(t[5]);\n   for (const v of L.VERBS) { set.add(v.i); const r = L.CONJ(v); for (const t of L.TENSES) { const f = r[t[0]]; if (Array.isArray(f)) f.forEach(x => x && set.add(x)); } }\n  }"),
 ("canon, CONJ, VB, check, DE_CONJ,", "canon, CONJ, VB, check, DE_CONJ, VL_ALL, drillForm:() => { if (!D || !D.items[D.i]) return null; const L = VL(), it = D.items[D.i]; return L.CONJ(L.VB[it.v])[it.t][it.p]; },"),
])
for p in ['js/ui-home.js', 'js/ui-practice.js']:
    f = os.path.join(R, p); s = open(f).read()
    s2 = re.sub(r"\$\{LANG\(\) !== 'es' \? '' : `(<button[^`]*data-v=\"verbs\"[^`]*)`\}", r'\1', s)
    s2 = s2.replace('${VERBS.length} Verben', '${VL().VERBS.length} Verben')
    if s2 == s: raise SystemExit(p + ': unverändert')
    open(f, 'w').write(s2)
print('Block 4 übernommen')
