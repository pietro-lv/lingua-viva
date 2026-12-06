/* Englische Verbformen gegen Erwartung (node tests/conj_en_test.js). Lädt js/verbs.js und js/verbs-en.js. */
const fs = require('fs'), J = f => fs.readFileSync(__dirname + '/../js/' + f, 'utf8');
const E = new Function(J('verbs.js') + J('verbs-en.js') + ';return {EN_VB, EN_VERBS, EN_TENSES, EN_CONJ, EN_DE, EN_ALTS};')();
const exp = {
 be:{pres:'am|are|is|are|are', past:'was|were|was|were|were', perf:'have been|have been|has been|have been|have been', goingto:'am going to be|are going to be|is going to be|are going to be|are going to be', impv:'_|be|don\'t be|let\'s be|let\'s not be', prog:'_|_|_|_|_'},
 have:{pres:'have|have|has|have|have', past:'had|had|had|had|had', plusc:'had had|had had|had had|had had|had had'},
 go:{pres:'go|go|goes|go|go', past:'went|went|went|went|went', perf:'have gone|have gone|has gone|have gone|have gone', prog:'am going|are going|is going|are going|are going'},
 study:{pres:'study|study|studies|study|study', past:'studied|studied|studied|studied|studied', prog:'am studying|are studying|is studying|are studying|are studying'},
 watch:{pres:'watch|watch|watches|watch|watch'},
 stop:{past:'stopped|stopped|stopped|stopped|stopped', pastprog:'was stopping|were stopping|was stopping|were stopping|were stopping'},
 get:{perf:'have gotten|have gotten|has gotten|have gotten|have gotten', futp:'will have gotten|will have gotten|will have gotten|will have gotten|will have gotten'},
 'get up':{pres:'get up|get up|gets up|get up|get up', past:'got up|got up|got up|got up|got up'},
 travel:{past:'traveled|traveled|traveled|traveled|traveled'},
 swim:{perfprog:'have been swimming|have been swimming|has been swimming|have been swimming|have been swimming', past:'swam|swam|swam|swam|swam'},
 do:{pres:'do|do|does|do|do', past:'did|did|did|did|did'},
 eat:{condp:'would have eaten|would have eaten|would have eaten|would have eaten|would have eaten', will:'will eat|will eat|will eat|will eat|will eat'},
 write:{futprog:'will be writing|will be writing|will be writing|will be writing|will be writing', cond:'would write|would write|would write|would write|would write'},
 know:{prog:'_|_|_|_|_', past:'knew|knew|knew|knew|knew', impv:'_|_|_|_|_'},
 forget:{perf:'have forgotten|have forgotten|has forgotten|have forgotten|have forgotten'}
};
let n = 0, bad = 0;
const ok = (c, msg) => { n++; if (!c) { bad++; console.log('FEHLER', msg); } };
for (const [v, ts] of Object.entries(exp)) for (const [t, s] of Object.entries(ts)) {
 const got = E.EN_CONJ(E.EN_VB[v])[t].map(x => x == null ? '_' : x).join('|');
 ok(got === s, `${v} ${t}: erwartet ${s}, erhalten ${got}`);
}
const de = [['go','pres',2,'er, sie, es geht'],['go','perf',0,'ich bin gegangen'],['get up','prog',0,'ich stehe gerade auf'],['work','perfprog',3,'wir arbeiten seit einer Weile'],
 ['be','cond',1,'du wärst · Sie wären'],['be','impv',1,'sei! · seien Sie!'],['call','impv',2,'ruf nicht an! · rufen Sie nicht an!'],['like','cond',0,'ich möchte'],['eat','past',4,'sie assen'],['know','prog',0,'–']];
for (const [v, t, p, s] of de) { const g = E.EN_DE(v, t, p); ok(g === s, `Deutsch ${v} ${t} ${p}: erwartet «${s}», erhalten «${g}»`); }
ok(E.EN_ALTS(E.EN_VB.travel, 'past', 0, 'traveled').includes('travelled'), 'britisch travelled');
ok(E.EN_ALTS(E.EN_VB.get, 'perf', 2, 'has gotten').includes('he has got'), 'britisch got mit Person');
for (const v of E.EN_VERBS) for (const t of E.EN_TENSES) for (let p = t[0] === 'impv' ? 1 : 0; p < 5; p++) {
 const f = E.EN_CONJ(v)[t[0]][p], d = E.EN_DE(v.i, t[0], p);
 ok(f === null || (typeof f === 'string' && /^[a-z' ]+$/.test(f)), `Form ${v.i} ${t[0]} ${p}: ${f}`);
 ok(d && !/undefined|null/.test(d), `Deutsch fehlt ${v.i} ${t[0]} ${p}: ${d}`);
}
console.log(`${n - bad}/${n} Prüfungen bestanden (Englisch, ${E.EN_VERBS.length} Verben)`);
process.exit(bad ? 1 : 0);
