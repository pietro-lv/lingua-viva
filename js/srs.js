/* ================= Lernalgorithmus (srs), SM-2-Prinzip ================= */
const SRS = {
 status(c){ if (!c || !c.seen) return 'neu'; if (c.last < 3) return 'unsicher'; if (c.interval >= 60) return 'gefestigt'; if (c.interval >= 7) return 'gelernt'; return 'bearbeitung'; },
 next(c, g){
  const n = {...c, seen:true, last:g, ease:c.ease || 2.5, reps:c.reps || 0, interval:c.interval || 0, lapses:c.lapses || 0};
  if (g < 3) { n.reps = 0; n.lapses++; n.interval = 0; n.due = Date.now() + 10*MIN; n.ease = Math.max(1.3, n.ease - 0.2); return n; }
  n.reps++;
  n.interval = n.reps === 1 ? (g === 5 ? 3 : 1) : n.reps === 2 ? (g === 3 ? 2 : g === 5 ? 5 : 3) : Math.max(n.interval + 1, Math.round(n.interval * n.ease * (g === 3 ? 0.8 : g === 5 ? 1.3 : 1)));
  n.ease = Math.max(1.3, n.ease + (0.1 - (5 - g) * (0.08 + (5 - g) * 0.02)));
  const d = new Date(); d.setHours(4,0,0,0); n.due = d.getTime() + n.interval * DAY;
  return n;
 },
 label(c, g){ const n = this.next(c, g); return n.interval === 0 ? '10 Min.' : n.interval === 1 ? '1 Tag' : n.interval + ' Tage'; },
 dueList(){ const now = Date.now(); return Object.entries(LG().cards).filter(([id, c]) => c.seen && c.due <= now && WORDS[id]).sort((a, b) => a[1].due - b[1].due).map(([id]) => id); }
};
