const fs=require('fs');
function load(f){return fs.readFileSync(f,'utf8')}
const old=new Function(load('/home/user/lingua-viva/js/verbs.js')+';return {DE_CONJ,TENSES,VERBS};')();
const nw=new Function(load('verbs.js')+';return {DE_CONJ,TENSES,VERBS};')();
let n=0,bad=0;for(const v of old.VERBS)for(const t of old.TENSES)for(let p=0;p<5;p++){n++;const a=old.DE_CONJ(v.i,t[0],p),b=nw.DE_CONJ(v.i,t[0],p);if(a!==b){bad++;if(bad<5)console.log(v.i,t[0],p,a,'|',b)}}
console.log('gleich',n-bad,'von',n);
const E=new Function(load('verbs.js')+load('verbs-en.js')+';return {EN_VERBS,EN_TENSES,EN_CONJ,EN_DE,EN_ALTS,EN_VB};')();
for(const i of ['be','go','get up','like','travel','do','have'])for(const t of E.EN_TENSES){const r=E.EN_CONJ(E.EN_VB[i]);console.log(i,t[0],[0,1,2,3,4].map(p=>(r[t[0]][p]||'–')+' = '+E.EN_DE(i,t[0],p)).join(' ; '))}
let miss=0;for(const v of E.EN_VERBS)for(const t of E.EN_TENSES)for(let p=(t[0]==="impv"?1:0);p<5;p++){const d=E.EN_DE(v.i,t[0],p);if(!d||/undefined|null/.test(d)){miss++;console.log('MISS',v.i,t[0],p,d)}}
console.log('fehlend',miss, 'Verben', E.EN_VERBS.length);
