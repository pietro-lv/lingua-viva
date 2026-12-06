/* ================= Antwortprüfung (exercises) ================= */
const strip = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const norm = s => String(s).toLowerCase().normalize('NFC').replace(/[¿¡?!.,;:"«»]/g, ' ').replace(/\s+/g, ' ').trim();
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
 const x = norm(input);
 if (!x) return {kind:'empty'};
 for (const a of answers) if (norm(a) === x) return {kind:'ok', a};
 for (const a of answers) if (strip(norm(a)) === strip(x)) {
  const aw = norm(a).split(' '), xw = x.split(' ');
  const miss = aw.filter((w, i) => xw[i] !== undefined && w !== xw[i] && strip(w) === strip(xw[i]));
  return {kind:'accent', a, miss};
 }
 for (const a of answers) { const t = norm(a); if (t.length >= 5 && dist(strip(t), strip(x)) <= 1) return {kind:'typo', a}; }
 const w = wrongs && (wrongs[x] || wrongs[strip(x)]);
 return {kind:'wrong', a:answers[0], why:w};
}
