/* ================= Bilder (pictures), eigene Illustrationen ================= */
const PIC = (() => {
 const SK = ['#e8b48f','#b97a52','#f2cfae'], INK = '#2a1f1a';
 const face = (x, y) => `<circle cx="${x-4}" cy="${y-1}" r="1.5" fill="${INK}"/><circle cx="${x+4}" cy="${y-1}" r="1.5" fill="${INK}"/><path d="M${x-4} ${y+4}q4 3.5 8 0" stroke="${INK}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
 function person(x, b, o = {}){
  const shirt = o.shirt || '#c8462a', skin = o.skin || SK[0], hair = o.old ? '#d9d9d9' : (o.hair || '#3a2a22'), hy = b - 76, sh = b - 58, L = x - 12, R = x + 12, pants = o.pants || '#3d4660';
  const A = {down:[[L,sh,x-19,b-34],[R,sh,x+19,b-34]], wave:[[L,sh,x-19,b-34],[R,sh,x+24,b-90]], waveL:[[L,sh,x-24,b-90],[R,sh,x+19,b-34]], shakeR:[[L,sh,x-19,b-34],[R,sh,x+25,b-46]], shakeL:[[L,sh,x-25,b-46],[R,sh,x+19,b-34]], point:[[L,sh,x-19,b-34],[R,sh,x+31,b-62]], thumb:[[L,sh,x-19,b-34],[R,sh,x+22,b-58]], cane:[[L,sh,x-19,b-34],[R,sh,x+20,b-36]]}[o.arm || 'down'];
  let s = `<ellipse cx="${x}" cy="${b+1}" rx="18" ry="3.5" fill="#000" opacity=".12"/>`;
  s += `<rect x="${x-11}" y="${b-30}" width="9" height="31" rx="4.5" fill="${pants}"/><rect x="${x+2}" y="${b-30}" width="9" height="31" rx="4.5" fill="${pants}"/>`;
  s += `<rect x="${x-15}" y="${b-64}" width="30" height="38" rx="13" fill="${shirt}"/><path d="M${x-15} ${b-44}h30v6a12 12 0 0 1-12 12h-6a12 12 0 0 1-12-12z" fill="#000" opacity=".08"/>`;
  s += A.map(([x1, y1, x2, y2]) => `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${shirt}" stroke-width="7.5" stroke-linecap="round"/><circle cx="${x2}" cy="${y2}" r="4.2" fill="${skin}"/>`).join('');
  if (o.arm === 'thumb') s += `<rect x="${x+20}" y="${b-70}" width="4.4" height="9" rx="2.2" fill="${skin}"/>`;
  if (o.arm === 'cane') s += `<path d="M${x+20} ${b-36}V${b}M${x+20} ${b-36}q0-5 5-5" stroke="#6b4a2f" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  s += `<rect x="${x-4}" y="${hy+8}" width="8" height="8" fill="${skin}"/><circle cx="${x}" cy="${hy}" r="12.5" fill="${skin}"/>`;
  s += o.old ? `<path d="M${x-13} ${hy+2}a13 13 0 0 1 26 0q-3-9-13-9t-13 9z" fill="${hair}"/><circle cx="${x-4}" cy="${hy}" r="3.3" fill="none" stroke="${INK}" stroke-width="1.2"/><circle cx="${x+4}" cy="${hy}" r="3.3" fill="none" stroke="${INK}" stroke-width="1.2"/>`
   : `<path d="M${x-13} ${hy}a13 13 0 0 1 26 0q-7-6-13-5t-13 5z" fill="${hair}"/>${o.long ? `<path d="M${x-13} ${hy}q-2 12 2 18h4v-14z M${x+13} ${hy}q2 12-2 18h-4v-14z" fill="${hair}"/>` : ''}`;
  s += o.old ? `<path d="M${x-4} ${hy+5}q4 3 8 0" stroke="${INK}" stroke-width="1.5" fill="none" stroke-linecap="round"/>` : face(x, hy);
  if (o.arm === 'wave') s += `<path d="M${x+33} ${b-99}q5 6 0 12M${x+39} ${b-103}q8 10 0 20" stroke="${INK}" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if (o.arm === 'waveL') s += `<path d="M${x-33} ${b-99}q-5 6 0 12M${x-39} ${b-103}q-8 10 0 20" stroke="${INK}" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  return s;
 }
 const bubble = (x, y, t) => `<rect x="${x-14}" y="${y-14}" width="28" height="24" rx="9" fill="#fff"/><path d="M${x-5} ${y+9}l-4 8 10-8z" fill="#fff"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="16" font-weight="700" fill="#c8462a" font-family="-apple-system,system-ui,sans-serif">${t}</text>`;
 const clock = (x, y, h) => { const a = (h % 12) * 30 * Math.PI / 180; return `<circle cx="${x}" cy="${y}" r="12" fill="#fff" stroke="#3a3a3a" stroke-width="2"/><path d="M${x} ${y}L${(x + 6 * Math.sin(a)).toFixed(1)} ${(y - 6 * Math.cos(a)).toFixed(1)}M${x} ${y}V${y-9}" stroke="#3a3a3a" stroke-width="2" stroke-linecap="round"/>`; };
 const sun = (x, y, r, c) => `<g stroke="${c}" stroke-width="3" stroke-linecap="round">${[0,45,90,135,180,225,270,315].map(d => { const a = d * Math.PI / 180; return `<path d="M${(x + (r+5) * Math.cos(a)).toFixed(1)} ${(y + (r+5) * Math.sin(a)).toFixed(1)}L${(x + (r+11) * Math.cos(a)).toFixed(1)} ${(y + (r+11) * Math.sin(a)).toFixed(1)}"/>`; }).join('')}</g><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const ground = c => `<rect x="0" y="100" width="160" height="20" fill="${c}"/>`;
 const frame = (bg, s) => `<svg viewBox="0 0 160 120" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="160" height="120" fill="${bg}"/>${s}</svg>`;
 const houses = () => [['#e9b949',8,52],['#d65a3a',40,40],['#79b4cf',72,58],['#9cc26a',104,46],['#c56aa3',134,54]].map(([c, x, y]) => `<rect x="${x}" y="${y}" width="30" height="${100-y}" fill="${c}"/><rect x="${x+8}" y="${y+12}" width="6" height="8" fill="#fff" opacity=".7"/><rect x="${x+17}" y="${y+12}" width="6" height="8" fill="#fff" opacity=".7"/>`).join('');
 const S = {
  'intro': () => frame('#cfe8f1', sun(140,20,9,'#f7c948') + houses() + ground('#d9cbb2') + person(62,106,{arm:'wave',shirt:'#c8462a',long:true}) + person(100,106,{arm:'waveL',shirt:'#2f7d84',skin:SK[1]})),
  'es-hola': () => frame('#d6ebf2', sun(132,24,10,'#f7c948') + ground('#bcd7a4') + person(80,104,{arm:'wave',shirt:'#c8462a'})),
  'es-buenos-dias': () => frame('#fde2c4', sun(46,100,22,'#f4a62a') + ground('#e3c08f') + clock(22,22,8) + person(112,104,{arm:'wave',shirt:'#2f7d84'})),
  'es-buenas-tardes': () => frame('#f8d6a2', sun(124,30,13,'#ee8a2a') + ground('#d9b77f') + clock(22,22,3) + `<ellipse cx="96" cy="104" rx="30" ry="3" fill="#000" opacity=".1"/>` + person(66,104,{arm:'wave',shirt:'#5a6bb0',skin:SK[1],long:true})),
  'es-buenas-noches': () => frame('#25325a', [[20,50],[46,18],[78,30],[140,60],[100,14],[60,58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#fff" opacity=".8"/>`).join('') + `<circle cx="122" cy="28" r="13" fill="#f3e7b3"/><circle cx="128" cy="23" r="12" fill="#25325a"/>` + ground('#1b2442') + clock(22,22,10) + person(72,104,{arm:'wave',shirt:'#8592d6',pants:'#4b5576'})),
  'es-como-estas': () => frame('#e3eef0', ground('#c9dabb') + person(52,104,{shirt:'#c8462a'}) + person(108,104,{shirt:'#e3a33b',hair:'#8a5a3b',skin:SK[1],long:true}) + bubble(40,20,'?')),
  'es-como-esta-usted': () => frame('#ece5f2', ground('#d6cde0') + person(48,104,{shirt:'#2f7d84'}) + person(110,104,{old:true,arm:'cane',shirt:'#8b6f5a',pants:'#5b524a'}) + bubble(36,20,'?')),
  'es-bien-gracias': () => frame('#e1f1e4', ground('#c1ddb6') + person(76,104,{arm:'thumb',shirt:'#e3a33b',long:true}) + `<path d="M120 30c-4-6-13-3-11 4 1 4 11 10 11 10s10-6 11-10c2-7-7-10-11-4z" fill="#d65a3a"/>`),
  'es-y-tu': () => frame('#f3ece1', ground('#ddd0bb') + person(48,104,{arm:'point',shirt:'#c8462a'}) + person(116,104,{shirt:'#5a6bb0',skin:SK[1],hair:'#1f1f1f'}) + bubble(116,18,'?')),
  'es-mucho-gusto': () => frame('#f6e3d9', ground('#e2cbbd') + person(57,104,{arm:'shakeR',shirt:'#c8462a'}) + person(103,104,{arm:'shakeL',shirt:'#2f7d84',skin:SK[1],long:true})),
  'es-hasta-luego': () => frame('#e0eaf5', ground('#c3d1e2') + person(66,104,{arm:'wave',shirt:'#5a6bb0'}) + clock(128,40,4) + `<path d="M112 40a16 16 0 1 0 6-12" stroke="#5a6bb0" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M114 22l4 6-7 1z" fill="#5a6bb0"/>`),
  'es-adios': () => frame('#eee5d8', ground('#d8c9b1') + `<rect x="116" y="34" width="34" height="66" rx="3" fill="#8b5e3c"/><rect x="120" y="38" width="26" height="58" rx="2" fill="#a06d47"/><circle cx="141" cy="68" r="2.5" fill="#f0d27a"/>` + person(74,104,{arm:'waveL',shirt:'#c8462a',long:true}))
 };
 return id => S[id] ? S[id]() : frame('#eee', '');
})();

/* Themen-Symbole für die Einheitskarten */
const UNIT_ICON = (() => {
 const sh = (cx = 60, w = 34) => `<ellipse cx="${cx}" cy="104" rx="${w}" ry="6" fill="#000" opacity=".16"/>`;
 const I = {
  hola: sh() + `<rect x="14" y="26" width="64" height="44" rx="16" fill="#fff"/><path d="M30 68l-6 16 20-16z" fill="#fff"/><text x="46" y="55" text-anchor="middle" font-size="19" font-weight="700" fill="#2a2a2a" font-family="-apple-system,system-ui,sans-serif">¡Hola!</text><rect x="58" y="56" width="50" height="34" rx="13" fill="#2a2a2a" opacity=".85"/><path d="M96 88l6 12-16-12z" fill="#2a2a2a" opacity=".85"/><circle cx="72" cy="73" r="3" fill="#fff"/><circle cx="83" cy="73" r="3" fill="#fff"/><circle cx="94" cy="73" r="3" fill="#fff"/>`,
  badge: sh() + `<rect x="22" y="28" width="76" height="66" rx="10" fill="#fff"/><rect x="22" y="28" width="76" height="22" rx="10" fill="#c8462a"/><rect x="22" y="40" width="76" height="10" fill="#c8462a"/><rect x="34" y="62" width="52" height="7" rx="3.5" fill="#d9d4cc"/><rect x="34" y="76" width="34" height="7" rx="3.5" fill="#d9d4cc"/><rect x="52" y="18" width="16" height="16" rx="4" fill="#9a9a9a"/>`,
  numbers: sh() + [[22,'#fff','1'],[48,'#2a2a2a','2'],[74,'#fff','3']].map(([x, c, t], i) => `<rect x="${x}" y="${44 - i * 6}" width="26" height="${50 + i * 6}" rx="6" fill="${c}"/><text x="${x+13}" y="${82 - i * 3}" text-anchor="middle" font-size="22" font-weight="800" fill="${c === '#fff' ? '#2a2a2a' : '#fff'}" font-family="-apple-system,system-ui,sans-serif">${t}</text>`).join(''),
  house: sh() + `<path d="M24 58L60 26l36 32v38H24z" fill="#fff"/><path d="M18 60L60 22l42 38" stroke="#2a2a2a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M60 88c-9-7-16-12-16-19 0-5 4-8 8-8 4 0 7 3 8 5 1-2 4-5 8-5 4 0 8 3 8 8 0 7-7 12-16 19z" fill="#d65a3a"/>`,
  clock: sh() + `<circle cx="38" cy="30" r="10" fill="#2a2a2a"/><circle cx="82" cy="30" r="10" fill="#2a2a2a"/><circle cx="60" cy="62" r="36" fill="#fff"/><circle cx="60" cy="62" r="36" fill="none" stroke="#2a2a2a" stroke-width="6"/><path d="M60 62V40M60 62l14 8" stroke="#2a2a2a" stroke-width="5" stroke-linecap="round"/><path d="M40 98l-6 6M80 98l6 6" stroke="#2a2a2a" stroke-width="5" stroke-linecap="round"/>`,
  mug: sh() + `<path d="M28 44h52v38a14 14 0 0 1-14 14H42a14 14 0 0 1-14-14z" fill="#fff"/><path d="M80 52h6a12 12 0 0 1 0 24h-6" stroke="#fff" stroke-width="7" fill="none"/><path d="M28 44h52v8H28z" fill="#6b4a2f"/><path d="M44 36q-6-8 0-14M56 36q-6-8 0-14M68 36q-6-8 0-14" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" opacity=".85"/>`,
  ball: sh() + `<circle cx="60" cy="62" r="38" fill="#fff"/><path d="M60 46l14 10-5 16H51l-5-16z" fill="#2a2a2a"/><path d="M60 24v22M74 56l20-6M69 72l12 18M51 72L39 90M46 56l-20-6" stroke="#2a2a2a" stroke-width="3"/><circle cx="60" cy="62" r="38" fill="none" stroke="#2a2a2a" stroke-width="2" opacity=".2"/>`,
  avocado: sh() + `<path d="M60 18c18 0 24 22 30 40 7 22-8 42-30 42S23 80 30 58c6-18 12-40 30-40z" fill="#3f6b2a"/><path d="M60 26c13 0 18 18 23 33 6 18-6 33-23 33S31 77 37 59c5-15 10-33 23-33z" fill="#d9e59a"/><circle cx="60" cy="70" r="15" fill="#8a5a3b"/><circle cx="55" cy="65" r="4" fill="#fff" opacity=".3"/>`,
  bag: sh() + `<path d="M40 40a20 20 0 0 1 40 0" stroke="#2a2a2a" stroke-width="6" fill="none"/><path d="M24 40h72l-6 58H30z" fill="#fff"/><path d="M24 40h72l-1 10H25z" fill="#000" opacity=".08"/><circle cx="44" cy="52" r="4" fill="#2a2a2a"/><circle cx="76" cy="52" r="4" fill="#2a2a2a"/>`,
  plate: sh() + `<circle cx="60" cy="62" r="34" fill="#fff"/><circle cx="60" cy="62" r="24" fill="none" stroke="#e6e1d8" stroke-width="3"/><path d="M14 30v24M10 30v14q0 8 4 10q4-2 4-10V30M14 54v44" stroke="#2a2a2a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M106 30q-8 10-6 30h6v38" stroke="#2a2a2a" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  suitcase: sh() + `<rect x="44" y="20" width="32" height="16" rx="6" fill="none" stroke="#2a2a2a" stroke-width="6"/><rect x="22" y="34" width="76" height="62" rx="10" fill="#fff"/><rect x="40" y="34" width="8" height="62" fill="#2a2a2a" opacity=".85"/><rect x="72" y="34" width="8" height="62" fill="#2a2a2a" opacity=".85"/>`,
  key: sh() + `<circle cx="40" cy="56" r="22" fill="none" stroke="#fff" stroke-width="10"/><path d="M60 56h44M90 56v16M100 56v12" stroke="#fff" stroke-width="10" stroke-linecap="round"/>`,
  plane: sh() + `<path d="M60 14c5 0 7 6 7 12v22l34 18v10l-34-10v18l10 8v8l-17-5-17 5v-8l10-8V76L19 86V76l34-18V26c0-6 2-12 7-12z" fill="#fff"/>`,
  brief: sh() + `<path d="M46 34v-8a6 6 0 0 1 6-6h16a6 6 0 0 1 6 6v8" stroke="#2a2a2a" stroke-width="6" fill="none"/><rect x="18" y="34" width="84" height="62" rx="9" fill="#2a2a2a"/><path d="M18 56h84" stroke="#000" stroke-width="3" opacity=".4"/><rect x="54" y="50" width="12" height="12" rx="3" fill="#d8b36a"/>`,
  heart: sh() + `<path d="M60 96C34 76 20 64 20 46c0-12 9-22 21-22 9 0 15 5 19 12 4-7 10-12 19-12 12 0 21 10 21 22 0 18-14 30-40 50z" fill="#fff"/><path d="M30 56h14l6-12 10 24 6-12h24" stroke="#d65a3a" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`,
  plaster: sh() + `<g transform="rotate(-35 60 60)"><rect x="12" y="44" width="96" height="32" rx="16" fill="#f0c9a0"/><rect x="44" y="44" width="32" height="32" fill="#e3b083"/>${[[50,52],[58,52],[66,52],[50,62],[58,62],[66,62]].map(([x, y]) => `<circle cx="${x+2}" cy="${y+3}" r="1.8" fill="#c28a5d"/>`).join('')}</g>`,
  smile: sh() + `<circle cx="60" cy="60" r="38" fill="#f7c948"/><circle cx="46" cy="52" r="5" fill="#2a2a2a"/><circle cx="74" cy="52" r="5" fill="#2a2a2a"/><path d="M42 70q18 18 36 0" stroke="#2a2a2a" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  phone: sh() + `<rect x="36" y="16" width="48" height="86" rx="10" fill="#2a2a2a"/><rect x="41" y="25" width="38" height="64" rx="4" fill="#cfe8f1"/><rect x="52" y="93" width="16" height="4" rx="2" fill="#fff" opacity=".6"/>`,
  chat: sh() + `<rect x="12" y="24" width="60" height="40" rx="14" fill="#fff"/><path d="M26 62l-4 14 16-14z" fill="#fff"/><rect x="48" y="52" width="60" height="38" rx="14" fill="#2a2a2a" opacity=".85"/><path d="M94 88l4 12-16-12z" fill="#2a2a2a" opacity=".85"/>`,
  buoy: sh() + `<circle cx="60" cy="60" r="38" fill="none" stroke="#fff" stroke-width="22"/><circle cx="60" cy="60" r="38" fill="none" stroke="#d65a3a" stroke-width="22" stroke-dasharray="20 39.7" stroke-dashoffset="10"/>`,
  guitar: sh() + `<g transform="rotate(30 60 60)"><rect x="55" y="6" width="10" height="56" rx="3" fill="#6b4a2f"/><rect x="51" y="2" width="18" height="14" rx="4" fill="#2a2a2a"/><circle cx="60" cy="76" r="22" fill="#e9b46a"/><circle cx="60" cy="58" r="16" fill="#e9b46a"/><circle cx="60" cy="72" r="7" fill="#2a2a2a"/><rect x="52" y="86" width="16" height="4" rx="2" fill="#2a2a2a"/></g>`
 };
 return k => `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${I[k] || ''}</svg>`;
})();
const UNITS = [
 {lv:'A1',n:1,es:'Saludos',de:'Begrüssen und verabschieden',ic:'hola',c:'#e2a93b',lesson:'es-a1-01'},
 {lv:'A1',n:2,es:'Presentarse',de:'Sich vorstellen',ic:'badge',c:'#9bbf5c'},
 {lv:'A1',n:3,es:'Números',de:'Zahlen und Alter',ic:'numbers',c:'#d0583a'},
 {lv:'A1',n:4,es:'La familia',de:'Familie',ic:'house',c:'#8bbfd3'},
 {lv:'A1',n:5,es:'La hora',de:'Uhrzeit und Wochentage',ic:'clock',c:'#6b98cf'},
 {lv:'A1',n:6,es:'El día',de:'Alltag',ic:'mug',c:'#58ad75'},
 {lv:'A1',n:7,es:'El tiempo libre',de:'Gewohnheiten und Freizeit',ic:'ball',c:'#b9594f'},
 {lv:'A1',n:8,es:'Comer y beber',de:'Essen und Trinken',ic:'avocado',c:'#d4b268'},
 {lv:'A1',n:9,es:'De compras',de:'Einkaufen',ic:'bag',c:'#c46aa0'},
 {lv:'A1',n:10,es:'En el restaurante',de:'Im Restaurant, Abschluss A1',ic:'plate',c:'#5e8fbd'},
 {lv:'A2',n:11,es:'De viaje',de:'Reisen und Ferien',ic:'suitcase',c:'#4a95b3'},
 {lv:'A2',n:12,es:'El hotel',de:'Hotel und Unterkunft',ic:'key',c:'#a0b86e'},
 {lv:'A2',n:13,es:'El aeropuerto',de:'Flughafen und Verkehrsmittel',ic:'plane',c:'#6c6aa0'},
 {lv:'A2',n:14,es:'El trabajo',de:'Beruf und Arbeitsplatz',ic:'brief',c:'#7fc1ad'},
 {lv:'A2',n:15,es:'La salud',de:'Gesundheit und Körper',ic:'heart',c:'#bf5a62'},
 {lv:'A2',n:16,es:'En el médico',de:'Arztbesuche',ic:'plaster',c:'#9b8bd0'},
 {lv:'B1',n:17,es:'Pasatiempos',de:'Freizeit und Interessen',ic:'ball',c:'#e0a36d'},
 {lv:'B1',n:18,es:'Emociones',de:'Gefühle und Gedanken',ic:'smile',c:'#a983c9'},
 {lv:'B1',n:19,es:'Por teléfono',de:'Telefonieren',ic:'phone',c:'#5d9d84'},
 {lv:'B1',n:20,es:'Relaciones',de:'Gespräche und Beziehungen',ic:'chat',c:'#c8735a'},
 {lv:'B2',n:21,es:'Emergencias',de:'Notfälle und Hilfe',ic:'buoy',c:'#4f7fb0'},
 {lv:'B2',n:22,es:'Cultura',de:'Kultur und Redewendungen',ic:'guitar',c:'#b49a52'}
];
