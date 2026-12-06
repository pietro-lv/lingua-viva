/* ================= Konjugation Englisch (verbs-en) ================= */
/* Amerikanisches Englisch (gotten, traveled); britische Formen (got, travelled) gelten als richtig (alt).
   f: 3. Person Einzahl | Präteritum | Partizip | -ing-Form · st: Zustandsverb (keine Verlaufsform)
   d: deutsche Formen, als Schlüssel aus DEV (verbs.js) oder als eigenes Objekt im selben Format */
const EN_PERS = ['I','you','he, she, it','we','they'];
const EN_IMPV_P = ['','you','you (verneint)',"let's (wir)","let's (verneint)"];
const EN_DEV = {
 schauen:{inf:'schauen',sep:'an',pr:['schaue','schaust','schaut','schauen'],pt:['schaute','schautest','schauten'],pp:'angeschaut',im:'schau'},
 zuhoeren:{inf:'hören',sep:'zu',pr:['höre','hörst','hört','hören'],pt:['hörte','hörtest','hörten'],pp:'zugehört',im:'hör'},
 kochen:{inf:'kochen',pr:['koche','kochst','kocht','kochen'],pt:['kochte','kochtest','kochten'],pp:'gekocht',im:'koch'},
 moegen:{inf:'mögen',pr:['mag','magst','mag','mögen'],pt:['mochte','mochtest','mochten'],pp:'gemocht',im:null,kii:['möchte','möchtest','möchte','möchten']},
 brauchen:{inf:'brauchen',pr:['brauche','brauchst','braucht','brauchen'],pt:['brauchte','brauchtest','brauchten'],pp:'gebraucht',im:'brauch',kii:['bräuchte','bräuchtest','bräuchte','bräuchten']},
 helfen:{inf:'helfen',pr:['helfe','hilfst','hilft','helfen'],pt:['half','halfst','halfen'],pp:'geholfen',im:'hilf'},
 warten:{inf:'warten',pr:['warte','wartest','wartet','warten'],pt:['wartete','wartetest','warteten'],pp:'gewartet',im:'warte'},
 besuchen:{inf:'besuchen',pr:['besuche','besuchst','besucht','besuchen'],pt:['besuchte','besuchtest','besuchten'],pp:'besucht',im:'besuch'},
 reisen:{inf:'reisen',pr:['reise','reist','reist','reisen'],pt:['reiste','reistest','reisten'],pp:'gereist',aux:'sein',im:'reise'},
 aufhoeren:{inf:'hören',sep:'auf',pr:['höre','hörst','hört','hören'],pt:['hörte','hörtest','hörten'],pp:'aufgehört',im:'hör'},
 versuchen:{inf:'versuchen',pr:['versuche','versuchst','versucht','versuchen'],pt:['versuchte','versuchtest','versuchten'],pp:'versucht',im:'versuch'},
 tanzen:{inf:'tanzen',pr:['tanze','tanzt','tanzt','tanzen'],pt:['tanzte','tanztest','tanzten'],pp:'getanzt',im:'tanz'},
 anrufen:{inf:'rufen',sep:'an',pr:['rufe','rufst','ruft','rufen'],pt:['rief','riefst','riefen'],pp:'angerufen',im:'ruf'},
 lieben:{inf:'lieben',pr:['liebe','liebst','liebt','lieben'],pt:['liebte','liebtest','liebten'],pp:'geliebt',im:'lieb'},
 tun:{inf:'tun',pr:['tue','tust','tut','tun'],pt:['tat','tatest','taten'],pp:'getan',im:'tu'},
 bekommen:{inf:'bekommen',pr:['bekomme','bekommst','bekommt','bekommen'],pt:['bekam','bekamst','bekamen'],pp:'bekommen',im:'bekomm'},
 aufstehen:{inf:'stehen',sep:'auf',pr:['stehe','stehst','steht','stehen'],pt:['stand','standst','standen'],pp:'aufgestanden',aux:'sein',im:'steh'},
 nehmen:{inf:'nehmen',pr:['nehme','nimmst','nimmt','nehmen'],pt:['nahm','nahmst','nahmen'],pp:'genommen',im:'nimm'},
 bezahlen:{inf:'bezahlen',pr:['bezahle','bezahlst','bezahlt','bezahlen'],pt:['bezahlte','bezahltest','bezahlten'],pp:'bezahlt',im:'bezahl'},
 treffen:{inf:'treffen',pr:['treffe','triffst','trifft','treffen'],pt:['traf','trafst','trafen'],pp:'getroffen',im:'triff'},
 weggehen:{inf:'gehen',sep:'weg',pr:['gehe','gehst','geht','gehen'],pt:['ging','gingst','gingen'],pp:'weggegangen',aux:'sein',im:'geh'},
 schwimmen:{inf:'schwimmen',pr:['schwimme','schwimmst','schwimmt','schwimmen'],pt:['schwamm','schwammst','schwammen'],pp:'geschwommen',aux:'sein',im:'schwimm'},
 fahren:{inf:'fahren',pr:['fahre','fährst','fährt','fahren'],pt:['fuhr','fuhrst','fuhren'],pp:'gefahren',aux:'sein',im:'fahr'},
 vergessen:{inf:'vergessen',pr:['vergesse','vergisst','vergisst','vergessen'],pt:['vergass','vergassest','vergassen'],pp:'vergessen',im:'vergiss'},
 reden:{inf:'reden',pr:['rede','redest','redet','reden'],pt:['redete','redetest','redeten'],pp:'geredet',im:'rede'}
};
const EN_VERBS = [
 /* regelmässig */
 {i:'work',de:'arbeiten',g:'r',f:'works|worked|worked|working',d:'trabajar'},
 {i:'live',de:'leben, wohnen',g:'r',f:'lives|lived|lived|living',d:'vivir'},
 {i:'study',de:'lernen, studieren',g:'r',f:'studies|studied|studied|studying',d:'estudiar'},
 {i:'talk',de:'reden, sprechen',g:'r',f:'talks|talked|talked|talking',d:'reden'},
 {i:'play',de:'spielen',g:'r',f:'plays|played|played|playing',d:'jugar'},
 {i:'watch',de:'anschauen',g:'r',f:'watches|watched|watched|watching',d:'schauen'},
 {i:'listen',de:'zuhören',g:'r',f:'listens|listened|listened|listening',d:'zuhoeren'},
 {i:'cook',de:'kochen',g:'r',f:'cooks|cooked|cooked|cooking',d:'kochen'},
 {i:'help',de:'helfen',g:'r',f:'helps|helped|helped|helping',d:'helfen'},
 {i:'wait',de:'warten',g:'r',f:'waits|waited|waited|waiting',d:'warten'},
 {i:'open',de:'öffnen',g:'r',f:'opens|opened|opened|opening',d:'abrir'},
 {i:'visit',de:'besuchen',g:'r',f:'visits|visited|visited|visiting',d:'besuchen'},
 {i:'travel',de:'reisen',g:'r',f:'travels|traveled|traveled|traveling',d:'reisen',alt:{traveled:'travelled',traveling:'travelling'}},
 {i:'stop',de:'aufhören',g:'r',f:'stops|stopped|stopped|stopping',d:'aufhoeren'},
 {i:'try',de:'versuchen',g:'r',f:'tries|tried|tried|trying',d:'versuchen'},
 {i:'dance',de:'tanzen',g:'r',f:'dances|danced|danced|dancing',d:'tanzen'},
 {i:'call',de:'anrufen',g:'r',f:'calls|called|called|calling',d:'anrufen'},
 {i:'arrive',de:'ankommen',g:'r',f:'arrives|arrived|arrived|arriving',d:'llegar'},
 {i:'start',de:'anfangen',g:'r',f:'starts|started|started|starting',d:'empezar'},
 {i:'like',de:'mögen',g:'r',f:'likes|liked|liked|liking',d:'moegen',st:1},
 {i:'love',de:'lieben',g:'r',f:'loves|loved|loved|loving',d:'lieben',st:1},
 {i:'want',de:'wollen',g:'r',f:'wants|wanted|wanted|wanting',d:'querer',st:1},
 {i:'need',de:'brauchen',g:'r',f:'needs|needed|needed|needing',d:'brauchen',st:1},
 /* unregelmässig */
 {i:'be',de:'sein',g:'u',f:'is|was|been|being',d:'ser',st:1},
 {i:'have',de:'haben',g:'u',f:'has|had|had|having',d:'tener'},
 {i:'do',de:'tun, machen',g:'u',f:'does|did|done|doing',d:'tun'},
 {i:'make',de:'machen, herstellen',g:'u',f:'makes|made|made|making',d:'hacer'},
 {i:'go',de:'gehen, fahren',g:'u',f:'goes|went|gone|going',d:'ir'},
 {i:'get',de:'bekommen',g:'u',f:'gets|got|gotten|getting',d:'bekommen',alt:{gotten:'got'}},
 {i:'get up',de:'aufstehen',g:'u',f:'gets up|got up|gotten up|getting up',d:'aufstehen',alt:{gotten:'got'}},
 {i:'take',de:'nehmen',g:'u',f:'takes|took|taken|taking',d:'nehmen'},
 {i:'come',de:'kommen',g:'u',f:'comes|came|come|coming',d:'venir'},
 {i:'see',de:'sehen',g:'u',f:'sees|saw|seen|seeing',d:'ver',st:1},
 {i:'know',de:'wissen, kennen',g:'u',f:'knows|knew|known|knowing',d:'saber',st:1},
 {i:'understand',de:'verstehen',g:'u',f:'understands|understood|understood|understanding',d:'entender',st:1},
 {i:'say',de:'sagen',g:'u',f:'says|said|said|saying',d:'decir'},
 {i:'speak',de:'sprechen',g:'u',f:'speaks|spoke|spoken|speaking',d:'hablar'},
 {i:'eat',de:'essen',g:'u',f:'eats|ate|eaten|eating',d:'comer'},
 {i:'drink',de:'trinken',g:'u',f:'drinks|drank|drunk|drinking',d:'beber'},
 {i:'write',de:'schreiben',g:'u',f:'writes|wrote|written|writing',d:'escribir'},
 {i:'read',de:'lesen',g:'u',f:'reads|read|read|reading',d:'leer'},
 {i:'buy',de:'kaufen',g:'u',f:'buys|bought|bought|buying',d:'comprar'},
 {i:'sell',de:'verkaufen',g:'u',f:'sells|sold|sold|selling',d:'vender'},
 {i:'pay',de:'bezahlen',g:'u',f:'pays|paid|paid|paying',d:'bezahlen'},
 {i:'meet',de:'treffen',g:'u',f:'meets|met|met|meeting',d:'treffen'},
 {i:'think',de:'denken',g:'u',f:'thinks|thought|thought|thinking',d:'pensar'},
 {i:'find',de:'finden',g:'u',f:'finds|found|found|finding',d:'encontrar'},
 {i:'give',de:'geben',g:'u',f:'gives|gave|given|giving',d:'dar'},
 {i:'bring',de:'bringen',g:'u',f:'brings|brought|brought|bringing',d:'traer'},
 {i:'put',de:'legen, stellen',g:'u',f:'puts|put|put|putting',d:'poner'},
 {i:'leave',de:'weggehen, abfahren',g:'u',f:'leaves|left|left|leaving',d:'weggehen'},
 {i:'sleep',de:'schlafen',g:'u',f:'sleeps|slept|slept|sleeping',d:'dormir'},
 {i:'swim',de:'schwimmen',g:'u',f:'swims|swam|swum|swimming',d:'schwimmen'},
 {i:'drive',de:'fahren (Auto)',g:'u',f:'drives|drove|driven|driving',d:'fahren'},
 {i:'forget',de:'vergessen',g:'u',f:'forgets|forgot|forgotten|forgetting',d:'vergessen'}
];
/* [Kürzel, Name, Gruppe, Stufe, Erklärung, Beispiel, Übersetzung, deutsche Zeit, Zusatzwort] */
const EN_TENSES = [
 ['pres','Simple present','Gegenwart','A1','Gewohnheiten, Fakten und Regelmässiges. Bei he, she, it kommt -s dazu.','I work in an office.','Ich arbeite in einem Büro.','pres'],
 ['prog','Present continuous','Gegenwart','A1','Was gerade jetzt passiert: am, is, are + -ing. Auch für feste Pläne.','I am working right now.','Ich arbeite gerade.','pres','gerade'],
 ['past','Simple past','Vergangenheit','A2','Abgeschlossenes zu einem bestimmten Zeitpunkt (yesterday, last week). Im Amerikanischen die häufigste Vergangenheitsform.','I worked late yesterday.','Gestern habe ich lange gearbeitet.','ind'],
 ['pastprog','Past continuous','Vergangenheit','A2','Was in der Vergangenheit gerade im Gang war: was, were + -ing.','I was working when you called.','Ich arbeitete gerade, als du anriefst.','ind','gerade'],
 ['perf','Present perfect','Vergangenheit','A2','Vergangenes mit Bezug zu jetzt, ohne genauen Zeitpunkt: have, has + Partizip.','I have already worked today.','Ich habe heute schon gearbeitet.','perf'],
 ['perfprog','Present perfect continuous','Vergangenheit','B1','Was seit einer Weile andauert: have, has been + -ing. Deutsch meist Gegenwart mit «seit».','I have been working since eight.','Ich arbeite seit acht Uhr.','pres','seit einer Weile'],
 ['plusc','Past perfect','Vergangenheit','B1','Was vor einem anderen vergangenen Ereignis geschah: had + Partizip.','When I arrived, they had already eaten.','Als ich ankam, hatten sie schon gegessen.','plusc'],
 ['goingto','Going to','Zukunft','A2','Pläne und Absichten: am, is, are going to + Grundform.','I am going to work tomorrow.','Ich werde morgen arbeiten.','fut'],
 ['will','Will future','Zukunft','A2','Spontane Entschlüsse, Versprechen und Vorhersagen: will + Grundform.','I will help you.','Ich werde dir helfen.','fut'],
 ['futprog','Future continuous','Zukunft','B2','Was zu einem Zeitpunkt in der Zukunft gerade im Gang sein wird.','At ten I will be working.','Um zehn werde ich gerade arbeiten.','fut','gerade'],
 ['futp','Future perfect','Zukunft','B2','Was bis zu einem Zeitpunkt in der Zukunft abgeschlossen sein wird.','By six I will have finished.','Bis sechs werde ich fertig sein.','futp'],
 ['cond','Conditional (would)','Bedingung','B1','Das deutsche «würde» und höfliche Wünsche: would + Grundform.','I would like a coffee.','Ich möchte einen Kaffee.','cond'],
 ['condp','Conditional perfect','Bedingung','B2','Was unter anderen Umständen geschehen wäre: would have + Partizip.','I would have come, but I was sick.','Ich wäre gekommen, aber ich war krank.','condp'],
 ['impv','Imperative','Imperativ','A1','Aufforderungen: Grundform ohne Person, verneint mit «don\'t», für «wir» mit «let\'s». Gleich für du, ihr und Sie.','Please wait here.','Bitte warte hier.','impv']
];
const EN_TN = Object.fromEntries(EN_TENSES.map(t => [t[0], t]));
const EN_VB = Object.fromEntries(EN_VERBS.map(v => [v.i, v]));
const EN_PROG = ['prog','pastprog','perfprog','futprog'];
const EN_CONJ = (() => {
 const cache = {};
 const BE = ['am','are','is','are','are'], WAS = ['was','were','was','were','were'], HAVE = ['have','have','has','have','have'];
 const five = f => [0,1,2,3,4].map(f);
 function conj(v){
  const [s3, past, pp, ing] = v.f.split('|'), b = v.i, be = b === 'be';
  const r = {
   pres: be ? BE.slice() : five(p => p === 2 ? s3 : b),
   prog: five(p => BE[p] + ' ' + ing),
   past: be ? WAS.slice() : five(() => past),
   pastprog: five(p => WAS[p] + ' ' + ing),
   perf: five(p => HAVE[p] + ' ' + pp),
   perfprog: five(p => HAVE[p] + ' been ' + ing),
   plusc: five(() => 'had ' + pp),
   goingto: five(p => BE[p] + ' going to ' + b),
   will: five(() => 'will ' + b),
   futprog: five(() => 'will be ' + ing),
   futp: five(() => 'will have ' + pp),
   cond: five(() => 'would ' + b),
   condp: five(() => 'would have ' + pp),
   impv: [null, b, "don't " + b, "let's " + b, "let's not " + b],
   ger: ing, pp
  };
  if (v.st) { for (const t of EN_PROG) r[t] = five(() => null); if (!be) r.impv = five(() => null); }
  return r;
 }
 return v => cache[v.i] || (cache[v.i] = conj(v));
})();
/* Andere richtige Schreibweisen: britisch (travelled, got) und mit Person davor (he works) */
function EN_ALTS(v, t, p, form){
 const out = [form];
 if (v.alt) { const b = form.split(' ').map(w => v.alt[w] || w).join(' '); if (b !== form) out.push(b); }
 if (t !== 'impv') { const subj = [['I'],['you'],['he','she','it'],['we'],['they']][p]; for (const f of out.slice()) for (const s of subj) out.push(s + ' ' + f); }
 return out;
}
/* Deutsche Übersetzung: Zeit aus EN_TENSES (Spalte 8), Zusatzwort (Spalte 9) nach dem gebeugten Verb */
const EN_DE = (inf, t, p) => {
 const v = EN_VB[inf]; if (!v) return '';
 const d = typeof v.d === 'string' ? (EN_DEV[v.d] || DEV[v.d]) : v.d; if (!d) return '';
 if (EN_CONJ(v)[t][p] == null) return '–';
 const T = EN_TN[t], sep = d.sep ? ' ' + d.sep : '', full = (d.sep || '') + d.inf;
 if (t === 'impv') {
  if (!d.im) return '–';
  return ['', `${d.im}${sep}! · ${d.imS || d.pr[3]} Sie${sep}!`, `${d.im} nicht${sep}! · ${d.imS || d.pr[3]} Sie nicht${sep}!`, `lass uns ${full}!`, `lass uns nicht ${full}!`][p];
 }
 const add = (s) => { if (!T[8]) return s; const w = s.split(' '); w.splice(2, 0, T[8]); return w.join(' '); };
 const one = (q, s) => add(DE_ONE(d, T[7], q, 'X')).replace(/^X/, s);
 if (p === 1) return one(1, 'du') + ' · ' + one(3, 'Sie');
 return one(p, ['ich', 'du', 'er, sie, es', 'wir', 'sie'][p]);
};
const EN_DE_FORM = inf => { const v = EN_VB[inf], d = v && (typeof v.d === 'string' ? (EN_DEV[v.d] || DEV[v.d]) : v.d); return d ? {ger:(d.sep || '') + d.inf + 'd', pp:d.pp, inf:(d.sep || '') + d.inf} : null; };

/* ================= Konjugation je Sprache (VL) ================= */
const VL_ALL = {
 es:{lang:'es', PERS, IMPV_P, VERBS, VB, TENSES, TN, CONJ, DE:DE_CONJ, DE_FORM, alts:(v, t, p, f) => [f],
  groups:[['r','Regelmässig'],['s','Mit Stammwechsel'],['u','Unregelmässig']], moods:['Indikativ','Subjuntivo','Imperativo'], keys:['á','é','í','ó','ú','ñ'],
  intro:'Lateinamerikanisches Spanisch: fünf Formen pro Zeit. «vosotros» wird dort nicht verwendet.',
  forms:(v, r) => `Gerundio: <b>${r.ger}</b> (${esc(DE_FORM(v.i).ger)}) · Partizip: <b>${r.pp}</b> (${esc(DE_FORM(v.i).pp)})`},
 en:{lang:'en', PERS:EN_PERS, IMPV_P:EN_IMPV_P, VERBS:EN_VERBS, VB:EN_VB, TENSES:EN_TENSES, TN:EN_TN, CONJ:EN_CONJ, DE:EN_DE, DE_FORM:EN_DE_FORM, alts:EN_ALTS,
  groups:[['r','Regelmässig'],['u','Unregelmässig']], moods:['Gegenwart','Vergangenheit','Zukunft','Bedingung','Imperativ'], keys:[],
  intro:'Amerikanisches Englisch: «you» gilt für du, ihr und Sie. Britische Schreibweisen (travelled, got) gelten auch als richtig.',
  forms:(v, r) => `Simple past: <b>${esc(r.past[0])}</b> · Partizip: <b>${esc(r.pp)}</b> (${esc(EN_DE_FORM(v.i).pp)}) · -ing: <b>${esc(r.ger)}</b>`}
};
const VL = () => VL_ALL[typeof LANG === 'function' ? LANG() : 'es'] || VL_ALL.es;
