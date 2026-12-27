// ---------- the men's voices ----------
// Troy, 27 Dec 2026: voices, made with ElevenLabs, in place of the rule that the game's talk is text only. The words stay on screen. Each man who speaks has one voice of his
// own, invented (nobody real). A recording is a small sound file that lies beside the page (assets/voices, made by tools/voice.py) and is fetched when it is about to be
// wanted, so the page itself stays small. assets/voices/voices.json says who has which voice, and for each recording its words and when each line begins and ends.
// Where there is no recording, or it has not arrived, the words come up as they always did, with the old three-note murmur.
const VOICES = /*{{VOICES}}*/null, VO = { buf: {}, env: {}, asked: {}, now: null, vol: 0.95 };
function voiceLoad(name) {   // ask for a recording ahead of time
  const T = VOICES && VOICES.tracks[name]; if (!T || !ac || VO.asked[name]) return; VO.asked[name] = true;
  fetch(T.file).then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); }).then(a => new Promise((ok, no) => ac.decodeAudioData(a, ok, no))).then(b => { VO.buf[name] = b; VO.env[name] = voiceEnv(b); }).catch(e => { VO.asked[name] = false; console.warn('voice ' + name + ' did not load: ' + (e && e.message)); });
}
function voicePlay(name, from = 0) {   // from: seconds into it
  if (!ac || ac.state !== 'running' || !VO.buf[name]) return false; voiceStop(0.02);
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = VO.buf[name]; g.gain.value = VO.vol; s.connect(g).connect(master); s.start(0, from);
  VO.now = { name, s, g, t0: ac.currentTime - from }; VO.done = null; s.onended = () => { if (VO.now && VO.now.s === s) { VO.now = null; VO.done = name; } }; return true;
}
function voiceStop(fade = 0.25) { const n = VO.now; if (!n) return; VO.now = null; try { n.g.gain.setTargetAtTime(0, ac.currentTime, fade / 3); n.s.stop(ac.currentTime + fade + 0.05); } catch (e) {} }
// How open his mouth is, fifty times a second, listened out of the recording itself, so it needs nothing done by hand and works for any line there will ever be. Loud is open. A
// hiss (s, f, sh: the sound crosses nought very often) is made with the teeth nearly shut, so it closes the mouth however loud it is. A dip between two words shuts it.
const VO_HZ = 50;
function voiceEnv(b) { const d = b.getChannelData(0), step = Math.round(b.sampleRate / VO_HZ), n = Math.floor(d.length / step), e = new Float32Array(n), z = new Float32Array(n);
  for (let k = 0; k < n; k++) { let s = 0, c = 0; for (let i = k * step, j = i + step; i < j; i++) { s += d[i] * d[i]; if (i && (d[i] > 0) !== (d[i - 1] > 0)) c++; } e[k] = Math.sqrt(s / step); z[k] = c / step * b.sampleRate / 2; }   // z: about how high the sound is, in Hz
  const top = Float32Array.from(e).sort()[Math.floor(n * 0.93)] || 1, o = new Float32Array(n);
  for (let k = 0; k < n; k++) o[k] = Math.pow(clamp((e[k] / top - 0.1) / 0.85, 0, 1), 0.85) * (1 - 0.65 * clamp((z[k] - 2200) / 2200, 0, 1));
  for (let k = n - 2; k > 0; k--) o[k] = o[k - 1] * 0.22 + o[k] * 0.56 + o[k + 1] * 0.22; return o; }
function voiceMouth(who) {   // 0 shut, 1 wide open; for the man whose recording is playing, and nought for everyone else
  const name = VO.now ? VO.now.name : VO.peek ? VO.peek[0] : null; if (!who || !name || VOICES.tracks[name].who !== who) return 0; const E = VO.env[name]; if (!E) return 0;
  const t = (VO.now ? ac.currentTime - VO.now.t0 + 0.03 : VO.peek[1]) * VO_HZ, i = Math.floor(t); return i < 0 || i >= E.length - 1 ? 0 : E[i] + (E[i + 1] - E[i]) * (t - i); }   // (a shade early: a mouth opens before the sound comes; `peek` lets the tests look at a moment without playing it)
const voiceAt = () => VO.now ? ac.currentTime - VO.now.t0 : -1;   // how far into it he is
// A scene with a voice keeps time by the voice, not by the frames: on a slow machine the picture drops frames and the words and the cuts still fall where he says them.
function voiceScene(V) {   // V: { track, at (when in the scene it begins), far (how far the camera is from him) }
  const T = VOICES && VOICES.tracks[V.track]; if (!T || !ac) return; const want = SC.t - V.at; if (want < 0) { VO.done = null; return; } if (want >= T.dur) return;
  if (VO.done === V.track) { VO.done = null; SC.t = V.at + T.dur; return; }   // he finished between two frames: go on from there, and do not say the end again
  if (VO.now && VO.now.name === V.track) { const at = voiceAt(); if (ac.state === 'running' && at > want - 0.5) SC.t = V.at + at; else if (ac.state === 'running') voicePlay(V.track, want); else ac.resume && ac.resume(); }
  else if (want < T.dur - 0.5) voicePlay(V.track, want);   // it begins; or it arrived late, and he is picked up where the words have got to
  if (VO.now && V.far) VO.now.g.gain.setTargetAtTime(VO.vol * clamp(1.08 - V.far() / 90, 0.72, 1), ac.currentTime, 0.15);   // a little further off when the camera is
}
