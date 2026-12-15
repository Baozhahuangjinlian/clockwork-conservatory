// Tiny WebAudio chimes, synthesized so the game ships no sound files.

let ctx = null;
function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, at, dur, type = 'sine', gain = 0.16) {
  const a = audio(), o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(gain, a.currentTime + at);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + at + dur);
  o.connect(g).connect(a.destination);
  o.start(a.currentTime + at); o.stop(a.currentTime + at + dur + 0.02);
}
export const sfx = {
  found(streak) { tone(660 + streak * 60, 0, 0.18); tone(990 + streak * 60, 0.08, 0.24); },
  wrong() { tone(160, 0, 0.22, 'triangle', 0.2); },
  hint() { tone(880, 0, 0.3, 'sine', 0.1); tone(1174, 0.12, 0.3, 'sine', 0.08); },
  clear() { [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.13, 0.4)); },
  tick() { tone(1200, 0, 0.05, 'square', 0.04); },
};
