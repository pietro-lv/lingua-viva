/* ================= Speicher (storage) ================= */
const Store = {
 db:null, mode:'memory', mem:{},
 async open(){
  try {
   this.db = await new Promise((res, rej) => { const r = indexedDB.open('linguaviva', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
   this.mode = 'indexeddb'; return;
  } catch (e) {}
  try { localStorage.setItem('lv-test','1'); localStorage.removeItem('lv-test'); this.mode = 'local'; } catch (e) { this.mode = 'memory'; }
 },
 async get(k){
  try {
   if (this.mode === 'indexeddb') return await new Promise((res, rej) => { const r = this.db.transaction('kv').objectStore('kv').get(k); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
   if (this.mode === 'local') { const v = localStorage.getItem('lv-' + k); return v ? JSON.parse(v) : undefined; }
  } catch (e) {}
  return this.mem[k];
 },
 async set(k, v){
  this.mem[k] = v;
  try {
   if (this.mode === 'indexeddb') await new Promise((res, rej) => { const t = this.db.transaction('kv','readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); });
   else if (this.mode === 'local') localStorage.setItem('lv-' + k, JSON.stringify(v));
  } catch (e) {}
 }
};
