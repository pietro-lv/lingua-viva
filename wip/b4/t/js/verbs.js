/* ================= Konjugation (verbs) ================= */
const PERS = ['yo','tú','él, ella, usted','nosotros','ellos, ellas, ustedes'];
const IMPV_P = ['','tú','usted','nosotros','ustedes'];
const VERBS = [
 {i:'hablar',de:'sprechen',g:'r'},{i:'trabajar',de:'arbeiten',g:'r'},{i:'estudiar',de:'lernen, studieren',g:'r'},{i:'comprar',de:'kaufen',g:'r'},{i:'llegar',de:'ankommen',g:'r'},{i:'buscar',de:'suchen',g:'r'},
 {i:'comer',de:'essen',g:'r'},{i:'beber',de:'trinken',g:'r'},{i:'aprender',de:'lernen',g:'r'},{i:'vender',de:'verkaufen',g:'r'},{i:'vivir',de:'leben, wohnen',g:'r'},{i:'escribir',de:'schreiben',g:'r',pp:'escrito'},{i:'abrir',de:'öffnen',g:'r',pp:'abierto'},
 {i:'empezar',de:'anfangen',g:'s',st:'ie'},{i:'pensar',de:'denken',g:'s',st:'ie'},{i:'entender',de:'verstehen',g:'s',st:'ie'},{i:'preferir',de:'lieber mögen',g:'s',st:'ie'},{i:'jugar',de:'spielen',g:'s',st:'ue'},{i:'encontrar',de:'finden',g:'s',st:'ue'},{i:'volver',de:'zurückkommen',g:'s',st:'ue',pp:'vuelto'},{i:'dormir',de:'schlafen',g:'s',st:'ue'},{i:'pedir',de:'bestellen, bitten',g:'s',st:'i'},
 {i:'ser',de:'sein (Wesen, Herkunft)',g:'u',pp:'sido',ov:{pres:['soy','eres','es','somos','son'],ind:['fui','fuiste','fue','fuimos','fueron'],imp:['era','eras','era','éramos','eran'],subj:['sea','seas','sea','seamos','sean']},im:'sé'},
 {i:'estar',de:'sein (Zustand, Ort)',g:'u',pt:'estuv',ov:{pres:['estoy','estás','está','estamos','están'],subj:['esté','estés','esté','estemos','estén']}},
 {i:'ir',de:'gehen, fahren',g:'u',pp:'ido',ger:'yendo',im:'ve',imn:'vamos',ov:{pres:['voy','vas','va','vamos','van'],ind:['fui','fuiste','fue','fuimos','fueron'],imp:['iba','ibas','iba','íbamos','iban'],subj:['vaya','vayas','vaya','vayamos','vayan']}},
 {i:'tener',de:'haben',g:'u',yo:'tengo',st:'ie',pt:'tuv',fu:'tendr',im:'ten'},
 {i:'hacer',de:'machen, tun',g:'u',yo:'hago',pt:'hic',fu:'har',im:'haz',pp:'hecho'},
 {i:'poder',de:'können',g:'u',st:'ue',pt:'pud',fu:'podr',ger:'pudiendo'},
 {i:'querer',de:'wollen, lieben',g:'u',st:'ie',pt:'quis',fu:'querr'},
 {i:'decir',de:'sagen',g:'u',yo:'digo',st:'i',pt:'dij',fu:'dir',im:'di',pp:'dicho'},
 {i:'venir',de:'kommen',g:'u',yo:'vengo',st:'ie',pt:'vin',fu:'vendr',im:'ven'},
 {i:'ver',de:'sehen',g:'u',yo:'veo',pp:'visto',ov:{pres:['veo','ves','ve','vemos','ven'],ind:['vi','viste','vio','vimos','vieron'],imp:['veía','veías','veía','veíamos','veían']}},
 {i:'dar',de:'geben',g:'u',ov:{pres:['doy','das','da','damos','dan'],ind:['di','diste','dio','dimos','dieron'],subj:['dé','des','dé','demos','den']}},
 {i:'saber',de:'wissen',g:'u',yo:'sé',sj:'sep',pt:'sup',fu:'sabr'},
 {i:'poner',de:'legen, stellen',g:'u',yo:'pongo',pt:'pus',fu:'pondr',im:'pon',pp:'puesto'},
 {i:'salir',de:'ausgehen, abfahren',g:'u',yo:'salgo',fu:'saldr',im:'sal'},
 {i:'conocer',de:'kennen',g:'u',yo:'conozco'},
 {i:'traer',de:'bringen',g:'u',yo:'traigo',pt:'traj'},
 {i:'leer',de:'lesen',g:'u',ov:{ind:['leí','leíste','leyó','leímos','leyeron']}}
];
const HAB = {pres:['he','has','ha','hemos','han'],imp:['había','habías','había','habíamos','habían'],fut:['habré','habrás','habrá','habremos','habrán'],cond:['habría','habrías','habría','habríamos','habrían'],subj:['haya','hayas','haya','hayamos','hayan'],subjimp:['hubiera','hubieras','hubiera','hubiéramos','hubieran']};
const TENSES = [
 ['pres','Presente','Indikativ','A1','Was jetzt passiert oder regelmässig geschieht.','Hablo español todos los días.','Ich spreche jeden Tag Spanisch.'],
 ['ind','Pretérito indefinido','Indikativ','A2','Eine abgeschlossene Handlung in der Vergangenheit. In Lateinamerika die häufigste Vergangenheitsform.','Ayer hablé con Ana.','Gestern habe ich mit Ana gesprochen.'],
 ['imp','Pretérito imperfecto','Indikativ','A2','Gewohnheiten, Hintergrund und Beschreibungen in der Vergangenheit.','De niño vivía en Roma.','Als Kind wohnte ich in Rom.'],
 ['perf','Pretérito perfecto','Indikativ','A2','Vergangenes mit Bezug zu heute. In Lateinamerika seltener als das Indefinido.','Hoy he trabajado mucho.','Heute habe ich viel gearbeitet.'],
 ['plusc','Pluscuamperfecto','Indikativ','B1','Was vor einem anderen Ereignis schon geschehen war.','Cuando llegué, ya habían comido.','Als ich ankam, hatten sie schon gegessen.'],
 ['fut','Futuro simple','Indikativ','B1','Zukunft und Vermutungen. Im Alltag oft ersetzt durch «ir a» + Infinitiv.','Mañana hablaré con él.','Morgen werde ich mit ihm sprechen.'],
 ['futp','Futuro perfecto','Indikativ','B2','Was in der Zukunft abgeschlossen sein wird.','A las diez habré vuelto.','Um zehn werde ich zurück sein.'],
 ['cond','Condicional','Indikativ','B1','Höfliche Wünsche und das deutsche «würde».','¿Podría hablar más despacio?','Könnten Sie langsamer sprechen?'],
 ['condp','Condicional perfecto','Indikativ','B2','Was unter anderen Umständen geschehen wäre.','Habría venido, pero estaba enfermo.','Ich wäre gekommen, aber ich war krank.'],
 ['subj','Presente de subjuntivo','Subjuntivo','B1','Nach Wünschen, Gefühlen, Zweifeln und Aufforderungen: «Quiero que …», «Ojalá …».','Quiero que vengas.','Ich will, dass du kommst.'],
 ['subjimp','Imperfecto de subjuntivo','Subjuntivo','B2','In «wenn»-Sätzen, die nicht wirklich sind, und nach Wünschen in der Vergangenheit.','Si tuviera tiempo, viajaría.','Wenn ich Zeit hätte, würde ich reisen.'],
 ['subjperf','Perfecto de subjuntivo','Subjuntivo','B2','Wie das Presente de subjuntivo, aber für Abgeschlossenes.','Espero que hayas dormido bien.','Ich hoffe, du hast gut geschlafen.'],
 ['subjplusc','Pluscuamperfecto de subjuntivo','Subjuntivo','B2','Für «hätte» und «wäre» in der Vergangenheit.','Si lo hubiera sabido, habría venido.','Hätte ich es gewusst, wäre ich gekommen.'],
 ['impv','Imperativo','Imperativo','A2','Aufforderungen und Bitten. «usted» und «ustedes» übernehmen die Formen des Subjuntivo.','¡Habla más despacio, por favor!','Sprich bitte langsamer!']
];
const TN = Object.fromEntries(TENSES.map(t => [t[0], t]));
const CONJ = (() => {
 const cache = {};
 const acc = {a:'á',e:'é',i:'í',o:'ó',u:'ú'};
 const changeLast = (s, from, to) => { const k = s.lastIndexOf(from); return k < 0 ? s : s.slice(0, k) + to + s.slice(k + from.length); };
 function stemChange(s, st, weak){
  if (!st) return s;
  if (weak) return st === 'ue' ? changeLast(s, 'o', 'u') : changeLast(s, 'e', 'i');
  if (st === 'ie') return changeLast(s, 'e', 'ie');
  if (st === 'i') return changeLast(s, 'e', 'i');
  return s.lastIndexOf('o') >= 0 ? changeLast(s, 'o', 'ue') : changeLast(s, 'u', 'ue');
 }
 function join(stem, end, v){
  if (/^[eé]/.test(end) && v.i.endsWith('ar')) {
   if (stem.endsWith('c')) stem = stem.slice(0, -1) + 'qu';
   else if (stem.endsWith('g')) stem = stem + 'u';
   else if (stem.endsWith('z')) stem = stem.slice(0, -1) + 'c';
  }
  return stem + end;
 }
 function conj(v){
  if (cache[v.i]) return cache[v.i];
  const ov = v.ov || {}, cls = v.i.slice(-2), base = v.i.slice(0, -2), ar = cls === 'ar', ir = cls === 'ir';
  const r = {};
  const E = {pres: ar ? ['o','as','a','amos','an'] : cls === 'er' ? ['o','es','e','emos','en'] : ['o','es','e','imos','en']};
  r.pres = ov.pres || E.pres.map((e, p) => p === 0 && v.yo ? v.yo : (p === 3 ? base : stemChange(base, v.st)) + e);
  if (ov.ind) r.ind = ov.ind;
  else if (v.pt) { const s = v.pt; r.ind = ['e','iste','o','imos', s.endsWith('j') ? 'eron' : 'ieron'].map(e => s + e); if (s === 'hic') r.ind[2] = 'hizo'; }
  else r.ind = (ar ? ['é','aste','ó','amos','aron'] : ['í','iste','ió','imos','ieron']).map((e, p) => join(ir && v.st && (p === 2 || p === 4) ? stemChange(base, v.st, true) : base, e, v));
  r.imp = ov.imp || (ar ? ['aba','abas','aba','ábamos','aban'] : ['ía','ías','ía','íamos','ían']).map(e => base + e);
  const fs = v.fu || v.i;
  r.fut = ['é','ás','á','emos','án'].map(e => fs + e);
  r.cond = ['ía','ías','ía','íamos','ían'].map(e => fs + e);
  if (ov.subj) r.subj = ov.subj;
  else {
   const ys = v.sj || (v.yo ? v.yo.slice(0, -1) : stemChange(base, v.st));
   const ns = v.sj || v.yo ? ys : ir && v.st ? stemChange(base, v.st, true) : base;
   r.subj = (ar ? ['e','es','e','emos','en'] : ['a','as','a','amos','an']).map((e, p) => join(p === 3 ? ns : ys, e, v));
  }
  const st3 = r.ind[4].slice(0, -3), st3a = st3.slice(0, -1) + (acc[st3.slice(-1)] || st3.slice(-1));
  r.subjimp = ['ra','ras','ra','ramos','ran'].map((e, p) => (p === 3 ? st3a : st3) + e);
  r.pp = v.pp || (ar ? base + 'ado' : /[aeo]$/.test(base) ? base + 'ído' : base + 'ido');
  r.ger = v.ger || (ar ? base + 'ando' : /[aeo]$/.test(base) ? base + 'yendo' : (ir && v.st ? stemChange(base, v.st, true) : base) + 'iendo');
  r.perf = HAB.pres.map(h => h + ' ' + r.pp);
  r.plusc = HAB.imp.map(h => h + ' ' + r.pp);
  r.futp = HAB.fut.map(h => h + ' ' + r.pp);
  r.condp = HAB.cond.map(h => h + ' ' + r.pp);
  r.subjperf = HAB.subj.map(h => h + ' ' + r.pp);
  r.subjplusc = HAB.subjimp.map(h => h + ' ' + r.pp);
  r.impv = [null, v.im || r.pres[2], r.subj[2], v.imn || r.subj[3], r.subj[4]];
  return cache[v.i] = r;
 }
 return conj;
})();
const VB = Object.fromEntries(VERBS.map(v => [v.i, v]));

/* ================= Deutsche Übersetzung der Verbformen ================= */
/* imS: Imperativ Sie/wir, falls nicht gleich wie wir-Form (seien) · pr: ich, du, er/sie, wir · pt: ich, du, wir (Präteritum) · pp: Partizip II · aux: haben/sein · im: Imperativ du · sep: abtrennbare Vorsilbe · kii: Konjunktiv II ich, du, er, wir */
const DEV = {
 hablar:{inf:'sprechen',pr:['spreche','sprichst','spricht','sprechen'],pt:['sprach','sprachst','sprachen'],pp:'gesprochen',im:'sprich'},
 trabajar:{inf:'arbeiten',pr:['arbeite','arbeitest','arbeitet','arbeiten'],pt:['arbeitete','arbeitetest','arbeiteten'],pp:'gearbeitet',im:'arbeite'},
 estudiar:{inf:'studieren',pr:['studiere','studierst','studiert','studieren'],pt:['studierte','studiertest','studierten'],pp:'studiert',im:'studiere'},
 comprar:{inf:'kaufen',pr:['kaufe','kaufst','kauft','kaufen'],pt:['kaufte','kauftest','kauften'],pp:'gekauft',im:'kauf'},
 llegar:{inf:'kommen',sep:'an',pr:['komme','kommst','kommt','kommen'],pt:['kam','kamst','kamen'],pp:'angekommen',aux:'sein',im:'komm'},
 buscar:{inf:'suchen',pr:['suche','suchst','sucht','suchen'],pt:['suchte','suchtest','suchten'],pp:'gesucht',im:'such'},
 comer:{inf:'essen',pr:['esse','isst','isst','essen'],pt:['ass','assest','assen'],pp:'gegessen',im:'iss'},
 beber:{inf:'trinken',pr:['trinke','trinkst','trinkt','trinken'],pt:['trank','trankst','tranken'],pp:'getrunken',im:'trink'},
 aprender:{inf:'lernen',pr:['lerne','lernst','lernt','lernen'],pt:['lernte','lerntest','lernten'],pp:'gelernt',im:'lern'},
 vender:{inf:'verkaufen',pr:['verkaufe','verkaufst','verkauft','verkaufen'],pt:['verkaufte','verkauftest','verkauften'],pp:'verkauft',im:'verkauf'},
 vivir:{inf:'leben',pr:['lebe','lebst','lebt','leben'],pt:['lebte','lebtest','lebten'],pp:'gelebt',im:'leb'},
 escribir:{inf:'schreiben',pr:['schreibe','schreibst','schreibt','schreiben'],pt:['schrieb','schriebst','schrieben'],pp:'geschrieben',im:'schreib'},
 abrir:{inf:'öffnen',pr:['öffne','öffnest','öffnet','öffnen'],pt:['öffnete','öffnetest','öffneten'],pp:'geöffnet',im:'öffne'},
 empezar:{inf:'fangen',sep:'an',pr:['fange','fängst','fängt','fangen'],pt:['fing','fingst','fingen'],pp:'angefangen',im:'fang'},
 pensar:{inf:'denken',pr:['denke','denkst','denkt','denken'],pt:['dachte','dachtest','dachten'],pp:'gedacht',im:'denk'},
 entender:{inf:'verstehen',pr:['verstehe','verstehst','versteht','verstehen'],pt:['verstand','verstandest','verstanden'],pp:'verstanden',im:'versteh'},
 preferir:{inf:'ziehen',sep:'vor',pr:['ziehe','ziehst','zieht','ziehen'],pt:['zog','zogst','zogen'],pp:'vorgezogen',im:'zieh'},
 jugar:{inf:'spielen',pr:['spiele','spielst','spielt','spielen'],pt:['spielte','spieltest','spielten'],pp:'gespielt',im:'spiel'},
 encontrar:{inf:'finden',pr:['finde','findest','findet','finden'],pt:['fand','fandest','fanden'],pp:'gefunden',im:'finde'},
 volver:{inf:'kommen',sep:'zurück',pr:['komme','kommst','kommt','kommen'],pt:['kam','kamst','kamen'],pp:'zurückgekommen',aux:'sein',im:'komm'},
 dormir:{inf:'schlafen',pr:['schlafe','schläfst','schläft','schlafen'],pt:['schlief','schliefst','schliefen'],pp:'geschlafen',im:'schlaf'},
 pedir:{inf:'bestellen',pr:['bestelle','bestellst','bestellt','bestellen'],pt:['bestellte','bestelltest','bestellten'],pp:'bestellt',im:'bestell'},
 ser:{inf:'sein',pr:['bin','bist','ist','sind'],pt:['war','warst','waren'],pp:'gewesen',aux:'sein',im:'sei',imS:'seien',kii:['wäre','wärst','wäre','wären']},
 estar:{inf:'sein',pr:['bin','bist','ist','sind'],pt:['war','warst','waren'],pp:'gewesen',aux:'sein',im:'sei',imS:'seien',kii:['wäre','wärst','wäre','wären']},
 ir:{inf:'gehen',pr:['gehe','gehst','geht','gehen'],pt:['ging','gingst','gingen'],pp:'gegangen',aux:'sein',im:'geh'},
 tener:{inf:'haben',pr:['habe','hast','hat','haben'],pt:['hatte','hattest','hatten'],pp:'gehabt',im:'hab',kii:['hätte','hättest','hätte','hätten']},
 hacer:{inf:'machen',pr:['mache','machst','macht','machen'],pt:['machte','machtest','machten'],pp:'gemacht',im:'mach'},
 poder:{inf:'können',pr:['kann','kannst','kann','können'],pt:['konnte','konntest','konnten'],pp:'gekonnt',im:null,kii:['könnte','könntest','könnte','könnten']},
 querer:{inf:'wollen',pr:['will','willst','will','wollen'],pt:['wollte','wolltest','wollten'],pp:'gewollt',im:'wolle'},
 decir:{inf:'sagen',pr:['sage','sagst','sagt','sagen'],pt:['sagte','sagtest','sagten'],pp:'gesagt',im:'sag'},
 venir:{inf:'kommen',pr:['komme','kommst','kommt','kommen'],pt:['kam','kamst','kamen'],pp:'gekommen',aux:'sein',im:'komm'},
 ver:{inf:'sehen',pr:['sehe','siehst','sieht','sehen'],pt:['sah','sahst','sahen'],pp:'gesehen',im:'sieh'},
 dar:{inf:'geben',pr:['gebe','gibst','gibt','geben'],pt:['gab','gabst','gaben'],pp:'gegeben',im:'gib'},
 saber:{inf:'wissen',pr:['weiss','weisst','weiss','wissen'],pt:['wusste','wusstest','wussten'],pp:'gewusst',im:'wisse',kii:['wüsste','wüsstest','wüsste','wüssten']},
 poner:{inf:'stellen',pr:['stelle','stellst','stellt','stellen'],pt:['stellte','stelltest','stellten'],pp:'gestellt',im:'stell'},
 salir:{inf:'gehen',sep:'aus',pr:['gehe','gehst','geht','gehen'],pt:['ging','gingst','gingen'],pp:'ausgegangen',aux:'sein',im:'geh'},
 conocer:{inf:'kennen',pr:['kenne','kennst','kennt','kennen'],pt:['kannte','kanntest','kannten'],pp:'gekannt',im:'kenne'},
 traer:{inf:'bringen',pr:['bringe','bringst','bringt','bringen'],pt:['brachte','brachtest','brachten'],pp:'gebracht',im:'bring'},
 leer:{inf:'lesen',pr:['lese','liest','liest','lesen'],pt:['las','last','lasen'],pp:'gelesen',im:'lies'}
};
const DE_AUX = {
 haben:{pr:['habe','hast','hat','haben'],pt:['hatte','hattest','hatten'],kii:['hätte','hättest','hätte','hätten']},
 sein:{pr:['bin','bist','ist','sind'],pt:['war','warst','waren'],kii:['wäre','wärst','wäre','wären']},
 werden:{pr:['werde','wirst','wird','werden']}, wuerde:{pr:['würde','würdest','würde','würden']}
};
/* DE_ONE: eine deutsche Verbform (Zeit t, Person q 0–4, Subjekt s); auch für Englisch (verbs-en.js) */
const DE_SUBJ = ['ich','du','er, sie','wir','sie'];
function DE_ONE(d, t, q, s){
 const f4 = (a, p) => a[p === 4 ? 3 : p];                       /* sie (Plural) = wir-Form */
 const f3 = (a, p) => a[[0, 1, 0, 2, 2][p]];                    /* Präteritum ich, du, er=ich, wir, sie=wir */
 const sep = d.sep ? ' ' + d.sep : '', full = (d.sep || '') + d.inf, aux = DE_AUX[d.aux || 'haben'], auxInf = d.aux || 'haben';
 const kii = d.kii ? f4(d.kii, q) : null;
 switch (t) {
  case 'pres': return `${s} ${f4(d.pr, q)}${sep}`;
  case 'ind': case 'imp': return `${s} ${f3(d.pt, q)}${sep}`;
  case 'perf': return `${s} ${f4(aux.pr, q)} ${d.pp}`;
  case 'plusc': return `${s} ${f3(aux.pt, q)} ${d.pp}`;
  case 'fut': return `${s} ${f4(DE_AUX.werden.pr, q)} ${full}`;
  case 'futp': return `${s} ${f4(DE_AUX.werden.pr, q)} ${d.pp} ${auxInf}`;
  case 'cond': return kii ? `${s} ${kii}` : `${s} ${f4(DE_AUX.wuerde.pr, q)} ${full}`;
  case 'condp': return `${s} ${f4(aux.kii, q)} ${d.pp}`;
  case 'subj': return `dass ${s} ${d.sep ? d.sep + f4(d.pr, q) : f4(d.pr, q)}`;
  case 'subjimp': return kii ? `wenn ${s} ${kii}` : `wenn ${s} ${full} ${f4(DE_AUX.wuerde.pr, q)}`;
  case 'subjperf': return `dass ${s} ${d.pp} ${f4(aux.pr, q)}`;
  case 'subjplusc': return `wenn ${s} ${d.pp} ${f4(aux.kii, q)}`;
 }
 return '';
}
const DE_CONJ = (inf, t, p) => {
 const d = DEV[inf]; if (!d) return '';
 const sep = d.sep ? ' ' + d.sep : '';
 if (t === 'impv') {
  if (!d.im && p) return '–';
  return ['', `${d.im}${sep}!`, `${d.imS || d.pr[3]} Sie${sep}!`, `${d.imS || d.pr[3]} wir${sep}!`, `${d.imS || d.pr[3]} Sie${sep}! (mehrere)`][p];
 }
 const base = DE_ONE(d, t, p, DE_SUBJ[p]);
 if (p === 2) return base + ' · ' + DE_ONE(d, t, 3, 'Sie');
 if (p === 4) return base.replace(/\bsie\b/, 'sie, Sie');
 return base;
};
const DE_FORM = inf => { const d = DEV[inf]; return d ? {ger:(d.sep || '') + d.inf + 'd', pp:d.pp, inf:(d.sep || '') + d.inf} : null; };
