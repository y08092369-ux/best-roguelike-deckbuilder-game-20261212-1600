// Tiny WebAudio synth: no audio files, everything is oscillators and noise,
// created lazily on the first user gesture so browsers allow it. M mutes.
let ctx = null;
let muted = false;
export const toggleMute = () => (muted = !muted);
export const isMuted = () => muted;

function ac() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', vol = 0.16, slideTo = null, delay = 0) {
  if (muted) return;
  try {
    const a = ac(), t = a.currentTime + delay;
    const o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t); o.stop(t + dur + 0.02);
  } catch { /* audio is decoration; never break the game for it */ }
}
function noise(dur, vol = 0.12, delay = 0) {
  if (muted) return;
  try {
    const a = ac(), t = a.currentTime + delay;
    const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = a.createBufferSource(); src.buffer = buf;
    const g = a.createGain(); g.gain.value = vol;
    const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900;
    src.connect(f).connect(g).connect(a.destination);
    src.start(t);
  } catch { /* see above */ }
}

export function sfx(name) {
  switch (name) {
    case 'card': tone(520, 0.09, 'triangle', 0.1, 760); break;
    case 'slash': noise(0.16, 0.16); tone(880, 0.14, 'sawtooth', 0.05, 220); break;
    case 'hit': tone(160, 0.16, 'square', 0.12, 70); noise(0.1, 0.1); break;
    case 'hurt': tone(220, 0.22, 'sawtooth', 0.13, 110); break;
    case 'block': tone(340, 0.14, 'triangle', 0.13, 300); tone(680, 0.1, 'sine', 0.07); break;
    case 'deny': tone(140, 0.16, 'square', 0.09, 120); break;
    case 'die': tone(420, 0.4, 'triangle', 0.14, 60); noise(0.3, 0.08); break;
    case 'gold': tone(1180, 0.1, 'sine', 0.1); tone(1560, 0.16, 'sine', 0.1, null, 0.08); break;
    case 'win': [523, 659, 784].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, null, i * 0.11)); break;
    case 'fanfare': [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.34, 'triangle', 0.14, null, i * 0.14)); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.13, null, i * 0.18)); break;
    case 'step': tone(300, 0.08, 'triangle', 0.08, 420); break;
  }
}
