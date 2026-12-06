/* ================= Töne bei richtig und falsch ================= */
/* Kurze, weiche Töne direkt im Browser erzeugt (keine Tondateien, funktioniert offline). Auf dem iPhone stumm, wenn der Lautlos-Schalter aktiv ist. */
const Sound = {
 ctx:null,
 play(kind){
  if (!S.settings.sound) return;
  try {
   const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
   const c = this.ctx = this.ctx || new C(); if (c.state === 'suspended') c.resume();
   const t = c.currentTime + 0.02;
   const notes = kind === 'ok' ? [[659.25, 0], [987.77, 0.1]] : kind === 'near' ? [[587.33, 0], [698.46, 0.12]] : kind === 'tick' ? [[880, 0]] : [[329.63, 0], [261.63, 0.14]];
   for (const [f, d] of notes) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = kind === 'bad' ? 'triangle' : 'sine'; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t + d); g.gain.exponentialRampToValueAtTime(kind === 'tick' ? 0.08 : 0.16, t + d + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d + (kind === 'tick' ? 0.12 : 0.32));
    o.connect(g); g.connect(c.destination); o.start(t + d); o.stop(t + d + 0.35);
   }
  } catch (e) {}
 },
 forResult(r){ this.play(r.kind === 'ok' || r.kind === 'typo' || (r.kind === 'match' && !r.err) ? 'ok' : r.kind === 'accent' ? 'near' : 'bad'); }
};
