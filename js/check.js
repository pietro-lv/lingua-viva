/* ================= Antwortprüfung (exercises) ================= */
const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const norm = s => String(s).toLowerCase().normalize('NFC').replace(/[’‘`´]/g, "'").replace(/[¿¡?!.,;:"«»]/g, ' ').replace(/\s+/g, ' ').trim();
/* Englische Kurzformen: I'm = I am, don't = do not, can't = cannot = can not, I'd = I would (gelten gleich). */
const SHORT = [[/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bwon't\b/g, 'will not'], [/\bshan't\b/g, 'shall not'], [/\bain't\b/g, 'is not'], [/n't\b/g, ' not'],
 [/'m\b/g, ' am'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will'], [/'d\b/g, ' would'], [/\b(it|that|what|he|she|there|where|who|here|how|this)'s\b/g, '$1 is'], [/\blet's\b/g, 'let us']];
const APOS = {im:"i'm", dont:"don't", doesnt:"doesn't", didnt:"didn't", isnt:"isn't", arent:"aren't", wasnt:"wasn't", werent:"weren't", havent:"haven't", hasnt:"hasn't", couldnt:"couldn't", wouldnt:"wouldn't", shouldnt:"shouldn't", youre:"you're", theyre:"they're", ive:"i've", youve:"you've", weve:"we've", theyve:"they've", thats:"that's", whats:"what's", shes:"she's", lets:"let's"};
const NOAPOS = new RegExp('\\b(' + Object.keys(APOS).join('|') + ')\\b', 'g');
const canon = s => { let x = norm(s); if (x.includes("'") || /\bcannot\b/.test(x)) for (const [r, t] of SHORT) x = x.replace(r, t); return x.replace(/\s+/g, ' ').trim(); };
/* Unterscheiden sich zwei Wörter nur in der Endung (o/a, Einzahl/Mehrzahl), ist das ein Grammatikfehler, kein Tippfehler. */
function endingDiff(a, b){
 if (a === b) return false;
 const [s, l] = a.length <= b.length ? [a, b] : [b, a];
 if (l.startsWith(s) && ['s', 'es', 'n'].includes(l.slice(s.length))) return true;
 return a.length === b.length && a.length > 1 && a.slice(0, -1) === b.slice(0, -1) && /[oae]/.test(a.slice(-1)) && /[oae]/.test(b.slice(-1));
}
function dist(a, b){
 const m = a.length, n = b.length, d = Array.from({length:m+1}, (_, i) => [i, ...Array(n).fill(0)]);
 for (let j = 1; j <= n; j++) d[0][j] = j;
 for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
  d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1]) d[i][j] = Math.min(d[i][j], d[i-2][j-2] + 1);
 }
 return d[m][n];
}
function check(input, answers, wrongs){
 const x = canon(input);
 if (!x) return {kind:'empty'};
 for (const a of answers) if (canon(a) === x) return {kind:'ok', a};
 for (const a of answers) if (strip(canon(a)) === strip(x)) {
  const aw = canon(a).split(' '), xw = x.split(' ');
  const miss = aw.filter((w, i) => xw[i] !== undefined && w !== xw[i] && strip(w) === strip(xw[i]));
  return {kind:'accent', a, miss};
 }
 const wk = wrongs && Object.entries(wrongs).find(([k]) => strip(canon(k)) === strip(x));
 if (wk) return {kind:'wrong', a:answers[0], why:wk[1]};
 /* Englische Kurzform ohne Apostroph (im, dont, isnt …): Tippfehler, gilt als richtig. */
 const xa = x.replace(NOAPOS, m => APOS[m]);
 if (xa !== x) for (const a of answers) if (canon(a) === canon(xa)) return {kind:'typo', a};
 for (const a of answers) {
  const t = canon(a); if (t.length < 5 || dist(strip(t), strip(x)) > 1) continue;
  const aw = strip(t).split(' '), xw = strip(x).split(' ');
  if (aw.length === xw.length) { const k = aw.findIndex((w, i) => w !== xw[i]); if (k >= 0 && endingDiff(aw[k], xw[k])) return {kind:'wrong', a, why:`Achte auf die Endung: «${t.split(' ')[k]}», nicht «${x.split(' ')[k]}».`}; }
  return {kind:'typo', a};
 }
 return {kind:'wrong', a:answers[0]};
}
