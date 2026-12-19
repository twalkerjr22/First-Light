// ---------- sound: everything is made on the spot, nothing is downloaded ----------
let ac = null, noiseBuf = null, master = null, eng = null, engGain = null;
function audioInit() {
  if (ac) { ac.resume?.(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const w = ac.createBufferSource(); w.buffer = noiseBuf; w.loop = true;   // a low wind in the trees
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 420; const g = ac.createGain(); g.gain.value = 0.045;
    w.connect(f).connect(g).connect(master); w.start();
  } catch (e) { ac = null; }
}
function burst(freq, q, dur, vol, type = 'bandpass', delay = 0) {
  if (!ac) return; const t = ac.currentTime + delay, s = ac.createBufferSource(); s.buffer = noiseBuf;
  const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(f).connect(g).connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
function tone(freq, dur, vol, type = 'sine', delay = 0, slideTo = 0) {
  if (!ac) return; const t = ac.currentTime + delay, o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.05);
}
const sfx = {
  shot() { burst(1400, 0.4, 0.22, 1.1, 'lowpass'); burst(5200, 0.6, 0.07, 0.6, 'highpass'); tone(130, 0.2, 0.9, 'sine', 0, 42); burst(600, 0.3, 0.9, 0.16, 'lowpass', 0.07); },
  ping() { tone(2637, 0.7, 0.16, 'sine', 0.03); tone(3520, 0.5, 0.09, 'sine', 0.03); burst(3000, 3, 0.05, 0.3); },
  tink() { tone(1850, 0.18, 0.2, 'triangle', 0.12); burst(2400, 6, 0.08, 0.35, 'bandpass', 0.12); },
  step(run) { burst(run ? 260 : 190, 0.8, 0.09, run ? 0.34 : 0.2, 'lowpass'); },
  board() { burst(420, 1.2, 0.07, 0.3, 'bandpass'); tone(95, 0.08, 0.2, 'sine'); },
  whistle() { tone(2300, 0.5, 0.12, 'square'); tone(2360, 0.5, 0.08, 'square'); },
  bolt() { burst(2600, 2, 0.04, 0.3); burst(1500, 2, 0.06, 0.35, 'bandpass', 0.16); },
  good() { tone(660, 0.14, 0.12, 'triangle'); tone(880, 0.3, 0.12, 'triangle', 0.13); },
  bird() { const b = 2400 + Math.random() * 1600; for (let i = 0; i < 3; i++) tone(b + i * 220, 0.09, 0.035, 'sine', i * 0.12, b * 1.25); },
  far() { burst(900, 0.5, 0.3, 0.2, 'lowpass'); burst(300, 0.4, 0.5, 0.07, 'lowpass', 0.05); },
  gulp() { for (let i = 0; i < 3; i++) tone(210 - i * 18, 0.13, 0.13, 'sine', i * 0.34, 430); },
  door() { burst(300, 1.5, 0.16, 0.25, 'bandpass'); tone(150, 0.12, 0.1, 'triangle', 0.02, 90); },
};
// music: an original slow theme for strings and horn, played live
const music = (() => {
  const BEAT = 60 / 66;
  const CHORDS = [[50, 57, 62, 66], [50, 55, 59, 67], [47, 54, 59, 62], [45, 52, 57, 61], [43, 50, 55, 59], [42, 50, 57, 62], [40, 50, 55, 59], [45, 52, 57, 62]];
  const TUNE = [[[66, 2], [69, 1], [74, 1]], [[71, 3], [69, 1]], [[66, 2], [71, 1], [74, 1]], [[73, 3], [0, 1]], [[74, 2], [71, 1], [67, 1]], [[69, 3], [66, 1]], [[67, 2], [64, 1], [67, 1]], [[69, 4]]];
  let gain = null, next = 0, bar = 0, on = true; try { on = localStorage.getItem('fl2-music') !== 'off'; } catch (e) {}
  function voice(midi, t, dur, vol, type, cutoff, attack) {
    const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12); o.detune.value = (Math.random() - 0.5) * 12; f.type = 'lowpass'; f.frequency.value = cutoff;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.setValueAtTime(vol, t + Math.max(attack, dur - 0.25)); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.6);
    o.connect(f).connect(g).connect(gain); o.start(t); o.stop(t + dur + 0.7);
  }
  function update() {
    if (!ac || ac.state !== 'running') return;
    if (!gain) { gain = ac.createGain(); gain.gain.value = on ? 0.55 : 0; gain.connect(master); next = ac.currentTime + 1.5; }
    if (!on) { next = ac.currentTime + 0.5; return; }
    if (ac.currentTime > next + 1) next = ac.currentTime + 0.2;
    while (ac.currentTime > next - 0.6) {
      const b = bar % 8, cycle = (bar / 8 | 0) % 3, len = BEAT * 4;
      for (const m of CHORDS[b]) voice(m, next, len, 0.034, 'sawtooth', 720, 0.9);          // strings
      voice(CHORDS[b][0] - 12, next, len, 0.075, 'sine', 400, 0.5);                           // bass
      if (cycle > 0) { let t = next; for (const [m, d] of TUNE[b]) { if (m) { voice(m - (cycle === 1 ? 12 : 0), t, d * BEAT - 0.06, 0.05, 'triangle', 1500, 0.14); voice(m - (cycle === 1 ? 12 : 0), t, d * BEAT - 0.06, 0.018, 'sawtooth', 1100, 0.2); } t += d * BEAT; } }   // horn
      next += len; bar++;
    }
  }
  return { update, isOn: () => on, toggle() { on = !on; if (gain) gain.gain.value = on ? 0.55 : 0; try { localStorage.setItem('fl2-music', on ? 'on' : 'off'); } catch (e) {} return on; } };
})();

