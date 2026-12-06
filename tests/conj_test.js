const fs=require('fs');eval(fs.readFileSync(__dirname+'/../src/verbs.js','utf8')+';globalThis.CONJ=CONJ;globalThis.VB=VB;');
const exp={
 tener:{pres:'tengo tienes tiene tenemos tienen',ind:'tuve tuviste tuvo tuvimos tuvieron',fut:'tendré tendrás tendrá tendremos tendrán',subj:'tenga tengas tenga tengamos tengan',subjimp:'tuviera tuvieras tuviera tuviéramos tuvieran',impv:'_ ten tenga tengamos tengan'},
 pedir:{pres:'pido pides pide pedimos piden',ind:'pedí pediste pidió pedimos pidieron',subj:'pida pidas pida pidamos pidan',subjimp:'pidiera pidieras pidiera pidiéramos pidieran',ger:'pidiendo'},
 dormir:{pres:'duermo duermes duerme dormimos duermen',ind:'dormí dormiste durmió dormimos durmieron',subj:'duerma duermas duerma durmamos duerman',ger:'durmiendo'},
 empezar:{pres:'empiezo empiezas empieza empezamos empiezan',ind:'empecé empezaste empezó empezamos empezaron',subj:'empiece empieces empiece empecemos empiecen'},
 jugar:{pres:'juego juegas juega jugamos juegan',ind:'jugué jugaste jugó jugamos jugaron',subj:'juegue juegues juegue juguemos jueguen'},
 leer:{ind:'leí leíste leyó leímos leyeron',subjimp:'leyera leyeras leyera leyéramos leyeran',pp:'leído',ger:'leyendo'},
 decir:{pres:'digo dices dice decimos dicen',ind:'dije dijiste dijo dijimos dijeron',fut:'diré dirás dirá diremos dirán',subj:'diga digas diga digamos digan',impv:'_ di diga digamos digan',pp:'dicho',ger:'diciendo',subjimp:'dijera dijeras dijera dijéramos dijeran'},
 hacer:{pres:'hago haces hace hacemos hacen',ind:'hice hiciste hizo hicimos hicieron',fut:'haré harás hará haremos harán',subj:'haga hagas haga hagamos hagan',impv:'_ haz haga hagamos hagan',pp:'hecho'},
 ir:{pres:'voy vas va vamos van',ind:'fui fuiste fue fuimos fueron',imp:'iba ibas iba íbamos iban',fut:'iré irás irá iremos irán',subj:'vaya vayas vaya vayamos vayan',impv:'_ ve vaya vamos vayan',ger:'yendo',subjimp:'fuera fueras fuera fuéramos fueran'},
 ser:{impv:'_ sé sea seamos sean',subjimp:'fuera fueras fuera fuéramos fueran',fut:'seré serás será seremos serán',ger:'siendo'},
 estar:{ind:'estuve estuviste estuvo estuvimos estuvieron',impv:'_ está esté estemos estén',subjimp:'estuviera estuvieras estuviera estuviéramos estuvieran'},
 dar:{ind:'di diste dio dimos dieron',subjimp:'diera dieras diera diéramos dieran'},
 ver:{imp:'veía veías veía veíamos veían',subj:'vea veas vea veamos vean',pp:'visto',ger:'viendo'},
 saber:{pres:'sé sabes sabe sabemos saben',ind:'supe supiste supo supimos supieron',fut:'sabré sabrás sabrá sabremos sabrán',subj:'sepa sepas sepa sepamos sepan'},
 conocer:{pres:'conozco conoces conoce conocemos conocen',subj:'conozca conozcas conozca conozcamos conozcan'},
 preferir:{pres:'prefiero prefieres prefiere preferimos prefieren',ind:'preferí preferiste prefirió preferimos prefirieron',subj:'prefiera prefieras prefiera prefiramos prefieran',ger:'prefiriendo'},
 volver:{pres:'vuelvo vuelves vuelve volvemos vuelven',subj:'vuelva vuelvas vuelva volvamos vuelvan',pp:'vuelto',perf:'he vuelto|has vuelto|ha vuelto|hemos vuelto|han vuelto'},
 querer:{ind:'quise quisiste quiso quisimos quisieron',fut:'querré querrás querrá querremos querrán',subjimp:'quisiera quisieras quisiera quisiéramos quisieran'},
 poder:{pres:'puedo puedes puede podemos pueden',ind:'pude pudiste pudo pudimos pudieron',ger:'pudiendo',cond:'podría podrías podría podríamos podrían'},
 venir:{pres:'vengo vienes viene venimos vienen',ind:'vine viniste vino vinimos vinieron',fut:'vendré vendrás vendrá vendremos vendrán',impv:'_ ven venga vengamos vengan',ger:'viniendo'},
 salir:{pres:'salgo sales sale salimos salen',fut:'saldré saldrás saldrá saldremos saldrán',impv:'_ sal salga salgamos salgan'},
 poner:{ind:'puse pusiste puso pusimos pusieron',pp:'puesto',impv:'_ pon ponga pongamos pongan'},
 traer:{pres:'traigo traes trae traemos traen',ind:'traje trajiste trajo trajimos trajeron',pp:'traído',ger:'trayendo',subj:'traiga traigas traiga traigamos traigan'},
 hablar:{pres:'hablo hablas habla hablamos hablan',ind:'hablé hablaste habló hablamos hablaron',imp:'hablaba hablabas hablaba hablábamos hablaban',subj:'hable hables hable hablemos hablen',subjimp:'hablara hablaras hablara habláramos hablaran',impv:'_ habla hable hablemos hablen',ger:'hablando'},
 comer:{ind:'comí comiste comió comimos comieron',subjimp:'comiera comieras comiera comiéramos comieran',subj:'coma comas coma comamos coman'},
 vivir:{pres:'vivo vives vive vivimos viven',ind:'viví viviste vivió vivimos vivieron'},
 llegar:{ind:'llegué llegaste llegó llegamos llegaron',subj:'llegue llegues llegue lleguemos lleguen'},
 buscar:{ind:'busqué buscaste buscó buscamos buscaron',subj:'busque busques busque busquemos busquen'},
 escribir:{pp:'escrito'},abrir:{pp:'abierto'},
 encontrar:{pres:'encuentro encuentras encuentra encontramos encuentran'},
 entender:{pres:'entiendo entiendes entiende entendemos entienden',subj:'entienda entiendas entienda entendamos entiendan'},
 pensar:{subj:'piense pienses piense pensemos piensen',impv:'_ piensa piense pensemos piensen'}
};
let bad=0,n=0;
for(const[v,ts]of Object.entries(exp)){const r=CONJ(VB[v]);for(const[t,s]of Object.entries(ts)){n++;const want=s.includes('|')?s.split('|'):s.split(' ');let got=r[t];got=Array.isArray(got)?got.map(x=>x===null?'_':x):[got];if(want.join('|')!==got.join('|')){bad++;console.log('FAIL',v,t,'want',want.join(' '),'got',got.join(' '))}}}
console.log(`${n-bad}/${n} Prüfungen bestanden`);
