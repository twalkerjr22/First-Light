// ---------- sound: made on the spot, except the boots, which are recordings when the build has them (see "recorded boots" below) ----------
let ac = null, noiseBuf = null, master = null, eng = null, engGain = null;
function audioInit() {
  if (ac) { ac.resume?.(); return; }
  try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    if (window.FL_LOOK && navigator.audioSession) navigator.audioSession.type = 'playback';   // the look test is heard on an iPhone with its ringer switched off; the game itself keeps to the switch, as games do
    master = ac.createGain(); master.gain.value = 0.8; master.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ambInit();   // the low wind in the trees, and the rest of the sound of the place
    stepsInit(); keysInit(); sfxInit();   // the recorded boots and typewriter keys, when the build packed them in
  } catch (e) { ac = null; }
}
function burst(freq, q, dur, vol, type = 'bandpass', delay = 0, dest = null) {
  if (!ac) return; const t = ac.currentTime + delay, s = ac.createBufferSource(); s.buffer = noiseBuf;
  const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(f).connect(g).connect(dest || master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
function tone(freq, dur, vol, type = 'sine', delay = 0, slideTo = 0, dest = null) {
  if (!ac) return; const t = ac.currentTime + delay, o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  const g = ac.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(g).connect(dest || master); o.start(t); o.stop(t + dur + 0.05);
}
const sfx = {
  shot() { if (sfxRec('shot', SFXV.shot)) return; burst(1400, 0.4, 0.22, 1.1, 'lowpass'); burst(5200, 0.6, 0.07, 0.6, 'highpass'); tone(130, 0.2, 0.9, 'sine', 0, 42); burst(600, 0.3, 0.9, 0.16, 'lowpass', 0.07); },
  ping() { if (sfxRec('ping', SFXV.ping, { delay: 0.05 })) return; tone(2637, 0.7, 0.16, 'sine', 0.03); tone(3520, 0.5, 0.09, 'sine', 0.03); burst(3000, 3, 0.05, 0.3); },
  tink() { tone(1850, 0.18, 0.2, 'triangle', 0.12); burst(2400, 6, 0.08, 0.35, 'bandpass', 0.12); },
  step(run, hs) {   // your own boots: packed earth has grit in it, grass is a softer tread with a swish (hs: how fast you are going, when this is a step of your stride)
    if (stepRec(clayAt(player.x, player.z) > 0.45 ? 'earth' : 'grass', run, 1, 0, hs ? { next: 1 / stepRate(hs) } : {})) return;   // a recording when there is one; what follows is the old code-made step
    const j = 0.93 + Math.random() * 0.14;
    if (clayAt(player.x, player.z) > 0.45) { burst((run ? 260 : 190) * j, 0.8, 0.09, run ? 0.34 : 0.2, 'lowpass'); burst(2700 * j, 1.3, 0.05, AMB.grit * (run ? 1.5 : 1), 'bandpass', 0.012); }
    else { burst((run ? 215 : 160) * j, 0.7, 0.1, run ? 0.25 : 0.15, 'lowpass'); burst(4600 * j, 0.8, 0.12, AMB.swish * (run ? 1.5 : 1), 'bandpass', 0.02); } },
  board(run, hs) { if (stepRec('wood', run, 1, 0, hs ? { next: 1 / stepRate(hs) } : {})) return; burst(420, 1.2, 0.07, 0.3, 'bandpass'); tone(95, 0.08, 0.2, 'sine'); },
  whistle() { tone(2300, 0.5, 0.12, 'square'); tone(2360, 0.5, 0.08, 'square'); },
  bolt() { burst(2600, 2, 0.04, 0.3); burst(1500, 2, 0.06, 0.35, 'bandpass', 0.16); },
  good() { tone(660, 0.14, 0.12, 'triangle'); tone(880, 0.3, 0.12, 'triangle', 0.13); },
  key() { if (keyRec()) return; burst(2600, 1.6, 0.022, 0.13, 'bandpass'); burst(900, 1.2, 0.03, 0.07, 'bandpass'); },   // a typewriter key under text as it types out: a recording when the build has one (see keyRec), until then a dry tick of noise with no note in it
  voice(who) { let h = 0; for (const c of String(who)) h = (h * 31 + c.charCodeAt(0)) % 997; const f = 132 + (h % 11) * 13; tone(f, 0.07, 0.055, 'triangle'); tone(f * 1.13, 0.08, 0.05, 'triangle', 0.08); tone(f * 0.93, 0.11, 0.045, 'triangle', 0.17); },   // a spoken line: three short notes, no words, pitched by who is speaking so one man does not sound like another (Troy, 22 Dec: text only, with a short sound as each line appears)
  order() { if (sfxRec('order', SFXV.order)) return; for (const d of [0, 0.11, 0.22]) { burst(1900, 0.8, 0.045, 0.34, 'bandpass', d); burst(210, 1.1, 0.07, 0.22, 'lowpass', d); } tone(294, 0.3, 0.09, 'triangle', 0.38); tone(392, 0.5, 0.09, 'triangle', 0.52); },   // an order: three raps on a table, then two rising notes, until the recorded sounds are in; with them, a burst of typing (Troy, 27 Dec: "Sound affects sounds good!")
  orderOk() { burst(3400, 0.7, 0.07, 0.16, 'highpass'); burst(520, 1.2, 0.05, 0.2, 'bandpass', 0.05); },   // the slip put away
  bird() { const b = 2400 + Math.random() * 1600; for (let i = 0; i < 3; i++) tone(b + i * 220, 0.09, 0.035, 'sine', i * 0.12, b * 1.25); },
  far(m) { if (m) { const e = camera.matrixWorld.elements, dx = m.x - player.x, dz = m.z - player.z, d = Math.hypot(dx, dz) || 1; if (sfxRec('shot', SFXV.shot / (1 + d / 7), { rate: 0.94 + Math.random() * 0.1, low: 9000 / (1 + d / 22), pan: clamp((dx * e[0] + dz * e[2]) / d, -1, 1) * 0.6 })) return; } burst(900, 0.5, 0.3, 0.2, 'lowpass'); burst(300, 0.4, 0.5, 0.07, 'lowpass', 0.05); },
  gulp() { for (let i = 0; i < 3; i++) tone(210 - i * 18, 0.13, 0.13, 'sine', i * 0.34, 430); },
  door() { burst(300, 1.5, 0.16, 0.25, 'bandpass'); tone(150, 0.12, 0.1, 'triangle', 0.02, 90); },
};
// ---------- recorded boots ----------
// Troy, 23 Dec: the code-made sounds are "like they were made for a 8-bit game", the steps most of all. So the steps are recordings: a few different takes for
// each surface, packed into the page by the build (assets/steps.json, now made by tools/sfx.py; tools/steps.py made the first set). The game picks the surface under
// each boot (boards in a hut or the mess hall, packed earth, grass), never plays the same take twice running, and shifts each one a little in pitch. A running
// step is louder and a touch slower, which makes it heavier. Men near you are heard too, quieter with distance and from the side they are on.
// When the file is not there, the old code-made steps play instead, so the game is whole either way.
// NOBODY HAS HEARD THESE LEVELS YET: they are all in this one table so they can be set by ear.
const STEPDATA = /*{{STEPS}}*/null;   // { grass: [a short sound file as base64, ...], earth: [...], wood: [...] }
const STEP = {
  grass: 0.12, earth: 0.12, wood: 0.12,   // (27 Dec: Mercer's boots made for each surface, a man walking on dirt, grass and boards cut into single steps by tools/sfx.py; Troy: "The other SFX sound good. We can add those depending on the surface". Measured at the output: a walking step peaks at about 0.06 to 0.08, softer at its front than the old ones and longer.)  // how loud your own step is on each surface. Measured at the output (23 Dec): a walking step peaks at about 0.13 to 0.14 on all three, a little above the
                                       // chime (0.10) and the raps of an order (0.13). The old code-made step on earth or grass peaked at 0.02, the old step on boards at 0.16.
  run: 1.3,        // a running step is this much louder ...
  runRate: 0.92,   // ... and played this much slower
  vary: 0.07,      // each step is shifted in pitch by up to this much either way
  men: 0.5,        // another man's boots right beside you, against your own
  key: 0.16,       // a typewriter key under typed text (it comes many times a second, so under your own step)
  hear: 11,        // metres: beyond this another man's boots are not heard
  most: 3,         // other men whose boots are heard at one time: the nearest ones, and every step of theirs (see menSteps)
};
const stepBuf = {}, stepLast = {};
// How many steps you take a second at a given speed. Troy, 23 Dec: the sound ran slower than the steps, and should be quicker still at a sprint. Before, the sound and the
// bob of the head each kept their own time (the bob about 2.1 a second at a jog, the sound about 3); now both come from this, so they cannot drift apart.
// A stroll (3.4 m/s) is 2.7 steps a second, the jog (5.2) 3.5, a sprint (7.6) 4.5, a crouch (1.9) 2.0.
const stepRate = hs => hs * (0.44 + 1.2 / Math.max(hs, 1.5));
const STEP_AT = 0.65;   // where in a step the boot is heard, as a part of the bob: the head is lowest at 0.75, and the sound comes a moment before
function stepsInit() {
  if (!STEPDATA || !ac) return;
  for (const kind in STEPDATA) { stepBuf[kind] = []; for (const b64 of STEPDATA[kind]) { try { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
    ac.decodeAudioData(u.buffer, b => stepBuf[kind].push(b), () => {}); } catch (e) {} } }
}
function stepRec(kind, run, vol = 1, pan = 0, o = {}) {   // true when a recording was played. o.tune: this man's own pitch; o.low: a far step is duller; o.next: seconds to his next step, before which this one dies away
  const set = stepBuf[kind]; if (!ac || !set || !set.length) return false;
  let i = Math.floor(Math.random() * set.length); if (set.length > 1 && i === stepLast[kind]) i = (i + 1 + Math.floor(Math.random() * (set.length - 1))) % set.length; stepLast[kind] = i;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = set[i]; s.playbackRate.value = (run ? STEP.runRate : 1) * (o.tune || 1) * (1 + (Math.random() * 2 - 1) * STEP.vary);
  g.gain.value = (STEP[kind] ?? 0.5) * (run ? STEP.run : 1) * vol * (0.88 + Math.random() * 0.24);
  let n = s; if (o.low) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.low; n.connect(f); n = f; } n.connect(g); n = g; if (pan && ac.createStereoPanner) { const sp = ac.createStereoPanner(); sp.pan.value = pan; n.connect(sp); n = sp; } n.connect(master);
  if (o.next) { const t = ac.currentTime, v = g.gain.value; g.gain.setValueAtTime(v, t + o.next * 0.55); g.gain.linearRampToValueAtTime(v * 0.12, t + o.next * 0.92); }   /* (29 Dec) one step is out of the way before the next lands, at any pace: a walking step's tail ran on under the next step of a jog and blurred the beat */
  else if (run) { const t = ac.currentTime, v = g.gain.value; g.gain.setValueAtTime(v, t + 0.12); g.gain.linearRampToValueAtTime(v * 0.25, t + 0.26); }   /* at a run the heel and toe come down together and the next step is close behind */
  s.start(); return true;
}
// The typewriter under typed text: key strikes cut from a recording, packed in by the build as assets/keys.json when it is here. Until then sfx.key plays its tick of noise.
const KEYDATA = /*{{KEYS}}*/null; const keyBuf = []; let keyLast = -1;
function keysInit() { if (!KEYDATA || !ac) return; for (const b64 of KEYDATA) { try { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); ac.decodeAudioData(u.buffer, b => keyBuf.push(b), () => {}); } catch (e) {} } }
function keyRec(vol = 1) { if (!ac || !keyBuf.length) return false; let i = Math.floor(Math.random() * keyBuf.length); if (keyBuf.length > 1 && i === keyLast) i = (i + 1) % keyBuf.length; keyLast = i;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = keyBuf[i]; s.playbackRate.value = 0.96 + Math.random() * 0.08; g.gain.value = STEP.key * vol; s.connect(g).connect(master); s.start(); return true; }
// ---------- made sounds ----------
// 27 Dec; Troy: "if we can make SFX with elven labs that's awesome!", and of the first three (typing, a platoon marching, an M1): "Sound affects sounds good!". He hears each one in the
// chat before it goes in. tools/sfx.py cuts them from assets/sfx-src. Without the file the code-made sounds play.
const SFXDATA = /*{{SFX}}*/null, sfxBuf = {}, sfxLast = {}, SFXV = { shot: 0.8, order: 0.3, tramp: 0.34, ping: 0.3, trampFar: 55 };   // how loud each is; and metres: beyond this a marching platoon is not heard
function sfxInit() { if (!SFXDATA || !ac) return; for (const n in SFXDATA) { sfxBuf[n] = []; for (const b64 of SFXDATA[n]) { try { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); ac.decodeAudioData(u.buffer, b => sfxBuf[n].push(b), () => {}); } catch (e) {} } } }
function sfxRec(name, vol, o = {}) {   // true when it was played. o: rate, low (a lowpass, for far off), pan
  const set = sfxBuf[name]; if (!ac || !set || !set.length) return false; let i = Math.floor(Math.random() * set.length); if (set.length > 1 && i === sfxLast[name]) i = (i + 1) % set.length; sfxLast[name] = i;
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = set[i]; s.playbackRate.value = o.rate || 1; g.gain.value = vol; let n = s;
  if (o.low) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.low; n.connect(f); n = f; } n.connect(g); n = g; if (o.pan && ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = o.pan; n.connect(p); n = p; } n.connect(master); s.start(ac.currentTime + (o.delay || 0)); return true; }
// A platoon on the march is one tramp, sounded as the drill's foot comes down, so what is heard is what is seen: a step of the recording for each step of theirs, as loud as they are near.
const TRAMP = { k: 0, on: false, at: 0.13 };   // at: where in the drill's walk to start the sound: the foot lands at about 0.2, and the sound gathers for a moment first
function trampStep() {
  TRAMP.on = false; if (!sfxBuf.tramp || !sfxBuf.tramp.length || ac.state !== 'running') return; const w = trooper.clips.Walk.duration, k = Math.floor((drill.t * 1.03 / w - TRAMP.at) * 2), beat = k !== TRAMP.k; TRAMP.k = k;
  let n = 0, bd = SFXV.trampFar ** 2, b = null; for (const m of men) { if (m.mode !== 'march' || !(m.speed > 0.4) || !m.o.visible) continue; const d2 = (m.x - player.x) ** 2 + (m.z - player.z) ** 2; if (d2 > SFXV.trampFar ** 2) continue; n++; if (d2 < bd) { bd = d2; b = m; } }
  if (n < 6) return; TRAMP.on = true; if (!beat) return; const d = Math.sqrt(bd), e = camera.matrixWorld.elements, q = 1 - d / SFXV.trampFar;
  sfxRec('tramp', SFXV.tramp * q * q * Math.min(1, n / 14) * (floorAt(player.x, player.z) > -1e8 ? 0.4 : 1), { rate: 0.97 + Math.random() * 0.06, low: 900 + 9000 * q * q, pan: d > 1 ? clamp(((b.x - player.x) * e[0] + (b.z - player.z) * e[2]) / d, -1, 1) * 0.6 : 0 }); }
function groundKind(x, z) { return floorAt(x, z) > -1e8 ? 'wood' : clayAt(x, z) > 0.45 ? 'earth' : 'grass'; }
// (29 Dec, Troy: "It doesn't really match the steps being taken and it sounds awful for other soldiers".) Measured with a dozen men walking about off duty: their feet came
// down 30 times a second, and the rule then was one step at most every 0.07 s, whoever's foot happened to land next. So 30% of footfalls were heard, picked by chance:
// about nine a second from no man in particular, which is a patter and matches nobody. What games do is give the few nearest men every one of their steps and the rest
// none (a limit on voices, by nearness). So: the STEP.most nearest walking men are heard, each foot of theirs, each man at his own pitch, duller with distance.
const stepNear = [];
function menSteps(dt) {   // the boots of the men near you, each heard as his own foot comes down
  if (ac) trampStep(); if (!STEPDATA || !ac || ac.state !== 'running') return;
  const p = player, R = STEP.hear, e = camera.matrixWorld.elements;   // e[0], e[2]: which way is to your right
  stepNear.length = 0;
  for (const m of men) { const md = m.mode; if (!(m.speed > 0.4) || (md !== 'walk' && md !== 'run' && md !== 'march') || m.asleep || !m.o.visible || (TRAMP.on && md === 'march')) { if (m.ft) m.ft = null; continue; }   /* (a platoon marching is heard as one: trampStep) */
    const dx = m.x - p.x, dz = m.z - p.z, d2 = dx * dx + dz * dz; if (d2 > R * R) { if (m.ft) m.ft = null; continue; } m.stepD2 = d2; stepNear.push(m); }
  let far2 = Infinity; if (stepNear.length > STEP.most) { stepNear.sort((a, b) => a.stepD2 - b.stepD2); far2 = stepNear[STEP.most - 1].stepD2 * 1.0001; }
  for (const m of stepNear) { const md = m.mode, dx = m.x - p.x, dz = m.z - p.z, d2 = m.stepD2;
    const L = m.B.LeftFoot, Rt = m.B.RightFoot; if (!L || !Rt) continue; L.updateWorldMatrix(true, false); Rt.updateWorldMatrix(true, false);   // where his feet are this frame (the legs only)
    const base = m.o.position.y, y0 = L.matrixWorld.elements[13] - base, y1 = Rt.matrixWorld.elements[13] - base; if (Math.min(y0, y1) < -0.3 || Math.min(y0, y1) > 1) continue;   // a man only just shown has not been placed yet
    const f = m.ft || (m.ft = { lo: Math.min(y0, y1), up: [false, false] }); let land = false;
    f.lo = Math.min(f.lo + dt * 0.1, y0, y1);   // how high his ankle sits with the foot flat, found as he goes
    for (let i = 0; i < 2; i++) { const y = i ? y1 : y0; if (f.up[i] && y < f.lo + FOOT_DOWN) { f.up[i] = false; land = true; } else if (!f.up[i] && y > f.lo + FOOT_UP) f.up[i] = true; }
    if (!land || d2 > far2) continue;   // (every man's feet are followed, so that one who comes nearest is picked up on his very next step)
    const d = Math.sqrt(d2), k = 1 - d / R; if (m.stepTune == null) m.stepTune = 0.93 + ((men.indexOf(m) * 37) % 15) / 100;   // his own boots: a pitch that is his, between 0.93 and 1.07
    if (STEP.log) STEP.log.push(m);   // (for tests/steps.mjs: whose step this was)
    stepRec(groundKind(m.x, m.z), md === 'run', STEP.men * k * k, d > 0.3 ? clamp((dx * e[0] + dz * e[2]) / d, -1, 1) * 0.7 : 0, { tune: m.stepTune, low: 1400 + 9000 * k * k }); }
}
const FOOT_UP = 0.07, FOOT_DOWN = 0.03;   // metres above flat: a foot has to lift this far to count as a step, and is heard when it is back within this much of the ground
// ---------- the sound of the place ----------
// A quiet bed under everything, made on the spot like every other sound. Wind in the pines that rises and falls with the flag; birds by day, most of all
// at first light; crickets and katydids after dark, an owl, a whip-poor-will, a train a long way off. Near things are heard near them: the halyard
// tapping the flagpole, the cooks' pots at the mess hall. Indoors the outdoors is muffled.
// NOBODY HAS HEARD THESE YET: they were written without ears. Every level is in this one table so they can be set by ear; 0 switches a sound off.
// Measured at the output with the music off and no truck near (21 Dec, average level): the bed by day and by night about -46 to -48 dBFS, at the flagpole about -42,
// inside a hut about -54. For scale, measured the same way: the chime about -39, the whistle -34, a truck passing close about -30. So the bed sits under everything the game already had.
const AMB = {
  all: 1,            // everything below, together
  indoors: 0.5,      // how much of the outdoors comes through a hut's walls
  wind: 0.05,        // the steady air in the trees
  gust: 0.055,       // the hiss of the pines when the wind gets up
  birds: 0.03,       // single birds through the day
  chorus: 1.0,       // how much louder the birds are in the dawn chorus, about 0445 to 0700 (this one multiplies; the rest are levels)
  dove: 0.04, quail: 0.032, knock: 0.05,   // a mourning dove, a bobwhite, a woodpecker a long way off
  cicada: 0.01,      // the drone of a hot afternoon
  crickets: 0.012,   // after dark: the crickets near you
  field: 0.008,      // and the far field of them
  katydid: 0.009,
  owl: 0.06, whip: 0.03, train: 0.05,
  halyard: 0.04,     // the rope tapping the flagpole, heard near it
  flap: 0.02,        // the flag itself in a stiff wind
  kitchen: 0.035,    // pots and tins at the mess hall round meal times
  door: 0.05,        // a hut door somewhere in the company area
  grit: 0.035, swish: 0.03,   // in your own step: grit on earth, the swish of grass
};
const amb = { bus: null, lp: null, echo: null, acc: 0, T: {}, cr: [], on: false, gWind: null, gGust: null, fGust: null, gField: null, gCic: null, gKat: null };
function ambInit() {
  amb.bus = ac.createGain(); amb.bus.gain.value = 0; amb.lp = ac.createBiquadFilter(); amb.lp.type = 'lowpass'; amb.lp.frequency.value = 18000; amb.bus.connect(amb.lp).connect(master);
  // an echo off the hills, for the far voices
  { const d = ac.createDelay(1), fb = ac.createGain(), f = ac.createBiquadFilter(); d.delayTime.value = 0.34; fb.gain.value = 0.3; f.type = 'lowpass'; f.frequency.value = 1300; amb.echo = ac.createGain(); amb.echo.gain.value = 0.5; amb.echo.connect(d); d.connect(f); f.connect(fb); fb.connect(d); f.connect(amb.bus); }
  const loop = (rate, type, freq, q) => { const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true; s.playbackRate.value = rate; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ac.createGain(); g.gain.value = 0; s.connect(f).connect(g); s.start(0, Math.random()); return [f, g]; };
  const lfo = (freq, depth, param, type = 'sine') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = freq; g.gain.value = depth; o.connect(g).connect(param); o.start(); return o; };
  { const [, g] = loop(1, 'lowpass', 420, 0.7); g.connect(amb.bus); amb.gWind = g; }
  { const [f, g] = loop(0.83, 'bandpass', 900, 0.6); g.connect(amb.bus); amb.gGust = g; amb.fGust = f; }
  { const [, g] = loop(1.21, 'bandpass', 4700, 9); const tr = ac.createGain(); tr.gain.value = 0.6; lfo(17, 0.4, tr.gain); g.connect(tr).connect(amb.bus); amb.gField = g; }   // the far field of crickets: one shimmer
  { const [, g] = loop(0.91, 'bandpass', 6100, 13); const tr = ac.createGain(); tr.gain.value = 0.55; lfo(8.3, 0.45, tr.gain); g.connect(tr).connect(amb.bus); amb.gCic = g; }   // cicadas
  { const [, g] = loop(1.07, 'bandpass', 5300, 3.5); const a = ac.createGain(), b = ac.createGain(); a.gain.value = 0.5; b.gain.value = 0.5; lfo(9.2, 0.5, a.gain); const sq = ac.createOscillator(), sm = ac.createBiquadFilter(), sg = ac.createGain(); sq.type = 'square'; sq.frequency.value = 1.27; sm.type = 'lowpass'; sm.frequency.value = 18; sg.gain.value = 0.5; sq.connect(sm).connect(sg).connect(b.gain); sq.start(); g.connect(a).connect(b).connect(ambPan(-0.5)); amb.gKat = g; }   // a katydid: three rasps and a rest
  for (const [freq, rate, trill, pan] of [[4150, 2.25, 58, -0.7], [4480, 1.9, 66, 0.55], [3900, 2.6, 52, 0.1]]) {   // three crickets near you, each keeping his own time
    const o = ac.createOscillator(), a = ac.createGain(), b = ac.createGain(), g = ac.createGain(); o.frequency.value = freq; a.gain.value = 0.5; b.gain.value = 0.5; g.gain.value = 0; lfo(trill, 0.5, a.gain);
    const sq = ac.createOscillator(), sm = ac.createBiquadFilter(), sg = ac.createGain(); sq.type = 'square'; sq.frequency.value = rate; sm.type = 'lowpass'; sm.frequency.value = 22; sg.gain.value = 0.5; sq.connect(sm).connect(sg).connect(b.gain); sq.start();
    o.connect(a).connect(b).connect(g).connect(ambPan(pan)); o.start(); amb.cr.push({ g, k: 1, rest: 0 }); }
}
function ambPan(pan, far = false) {   // somewhere to send a sound: left or right of you, and for far things the echo too
  let n; if (ac.createStereoPanner) { n = ac.createStereoPanner(); n.pan.value = pan; } else n = ac.createGain(); n.connect(amb.bus); if (far) n.connect(amb.echo); return n;
}
function note(freq, dur, vol, o = {}) {   // a sung note: it swells in and dies away (tone() is struck)
  if (!ac || !(vol > 0)) return; const t = ac.currentTime + (o.at || 0), osc = ac.createOscillator(), g = ac.createGain(), a = Math.min(o.attack ?? 0.015, dur * 0.5);
  osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(freq, t); if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, t + Math.max(a, dur * 0.6)); g.gain.exponentialRampToValueAtTime(0.0006, t + dur);
  osc.connect(g).connect(o.dest || amb.bus); osc.start(t); osc.stop(t + dur + 0.05);
}
const rr = (a, b) => a + Math.random() * (b - a);
const BIRDS = {   // each a few notes; none is a recording of anything
  chirps(v, d) { const b = rr(2400, 4000); for (let i = 0; i < 3; i++) note(b + i * 220, 0.09, v, { at: i * 0.12, to: b * 1.25, dest: d }); },
  slurs(v, d) { const b = rr(3300, 3900), n = 3 + (Math.random() * 3 | 0); for (let i = 0; i < n; i++) note(b, 0.2, v, { at: i * 0.29, to: b * 0.55, dest: d }); },   // clear whistles falling away
  trill(v, d) { const b = rr(4200, 5200), n = 10 + (Math.random() * 7 | 0); for (let i = 0; i < n; i++) note(b, 0.035, v * 0.8, { at: i * 0.056, dest: d }); },
  phrase(v, d) { let t = 0; for (let i = 0, n = 3 + (Math.random() * 3 | 0); i < n; i++) { const f = rr(2000, 3300); note(f, 0.16, v, { at: t, to: f * rr(0.85, 1.2), dest: d }); t += rr(0.2, 0.3); } },   // a thrush trying a few notes
  pair(v, d) { const b = rr(2900, 3300); for (let i = 0; i < 3; i++) { note(b, 0.11, v, { at: i * 0.36, dest: d }); note(b * 0.8, 0.13, v, { at: i * 0.36 + 0.15, dest: d }); } },   // two notes, over and over
  dove(v, d) { note(440, 0.5, v, { attack: 0.12, to: 520, dest: d }); for (let i = 0; i < 3; i++) note(455, 0.42, v * 0.85, { at: 0.72 + i * 0.62, attack: 0.1, to: 440, dest: d }); },   // a mourning dove
  quail(v, d) { note(1750, 0.11, v * 0.7, { dest: d }); note(1950, 0.26, v, { at: 0.36, to: 3050, attack: 0.05, dest: d }); },   // bob-white
  knock(v, d) { for (let i = 0, n = 9 + (Math.random() * 6 | 0); i < n; i++) burst(1150, 5, 0.03, v * (1 - i / n * 0.5), 'bandpass', i * 0.052, d); },   // a woodpecker on a dead pine
};
const BIRD_PICK = ['chirps', 'chirps', 'chirps', 'slurs', 'slurs', 'phrase', 'phrase', 'trill', 'pair', 'pair', 'dove', 'quail', 'knock'];
function ambOwl(v) { const d = ambPan(rr(-0.8, 0.8), true), f = rr(290, 330); let t = 0; for (const [len, gap] of [[0.3, 0.14], [0.13, 0.09], [0.3, 0.42], [0.36, 0.38], [0.36, 0]]) { note(f, len, v, { at: t, attack: 0.07, to: f * 0.96, dest: d }); t += len + gap; } }   // hoo, hoo-hoo, hoo, hoo
function ambWhip(v) { const d = ambPan(rr(-0.8, 0.8), true), n = 4 + (Math.random() * 5 | 0); for (let i = 0; i < n; i++) { const t = i * 1.02; note(1500, 0.1, v * 0.8, { at: t, dest: d }); note(1290, 0.13, v * 0.6, { at: t + 0.2, dest: d }); note(1520, 0.24, v, { at: t + 0.42, to: 2250, attack: 0.05, dest: d }); } }   // whip-poor-will, again and again
function ambTrain(v) {   // a steam whistle on the main line, miles off: two long, a short, a long
  const d = ambPan(rr(-0.5, 0.5), true), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 950; f.connect(d); let t = 0;
  for (const len of [1.5, 1.5, 0.45, 2.4]) { for (const [hz, k] of [[311.1, 1], [370, 0.8], [466.2, 0.65]]) { note(hz, len, v * 0.3 * k, { at: t, attack: 0.16, to: hz * 0.975, type: 'triangle', dest: f }); note(hz * 1.004, len, v * 0.09 * k, { at: t, attack: 0.2, to: hz * 0.975, type: 'sawtooth', dest: f }); } t += len + 0.5; }
}
function ambTick(dt) {   // called every frame; does its thinking five times a second
  if (!ac || ac.state !== 'running' || !amb.bus) return; if ((amb.acc += dt) < 0.2) return; const step = amb.acc; amb.acc = 0;
  const now = ac.currentTime, t = DAY.t, p = player, set = (param, v, tc = 0.5) => param.setTargetAtTime(v, now, tc), due = (k, first) => { if (amb.T[k] === undefined) amb.T[k] = first; return (amb.T[k] -= step) <= 0; };
  const inside = floorAt(p.x, p.z) > 0.33, lightK = smooth(296, 345, t) * (1 - smooth(1185, 1235, t)), nightK = t < 720 ? 1 - smooth(280, 328, t) : smooth(1180, 1240, t), chorus = smooth(280, 304, t) * (1 - smooth(390, 450, t)), heat = smooth(610, 720, t) * (1 - smooth(1030, 1110, t));
  set(amb.bus.gain, AMB.all * (inside ? AMB.indoors : 1) * (mode === 'play' ? 1 : 0.6), 0.3); set(amb.lp.frequency, inside ? 1200 : 18000, 0.3);
  // the wind
  const w = WIND.k; set(amb.gWind.gain, AMB.wind * (0.55 + 0.9 * w), 0.8); set(amb.gGust.gain, AMB.gust * Math.pow(smooth(0.4, 0.95, w), 1.5), 0.8); set(amb.fGust.frequency, 700 + 900 * w, 0.8);
  // insects
  set(amb.gField.gain, AMB.field * nightK, 2); set(amb.gKat.gain, AMB.katydid * nightK * smooth(1200, 1260, t < 720 ? t + 1440 : t) * (1 - smooth(1560, 1700, t < 720 ? t + 1440 : t)), 2); set(amb.gCic.gain, AMB.cicada * heat * (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(now * 0.37), 2)), 1.5);
  for (const c of amb.cr) { if ((c.rest -= step) < 0) { c.rest = rr(4, 16); c.k = Math.random() < 0.22 ? 0 : rr(0.45, 1); } set(c.g.gain, AMB.crickets * nightK * c.k, 0.6); }   // each falls silent now and then, and starts again
  // birds
  if (lightK > 0.05 && due('bird', 2)) { amb.T.bird = chorus > 0.3 ? rr(0.7, 2.2) : rr(2.5, 9) / (0.4 + 0.6 * lightK); const kind = BIRD_PICK[Math.random() * BIRD_PICK.length | 0], far = Math.random() < 0.4, v = (AMB[kind] ?? AMB.birds) * (chorus > 0.3 ? AMB.chorus : 1) * rr(0.35, 1) * lightK; BIRDS[kind](v, ambPan(rr(-0.9, 0.9), far)); }
  // night voices
  if (nightK > 0.7) { if (due('owl', rr(25, 60))) { amb.T.owl = rr(50, 130); ambOwl(AMB.owl * rr(0.5, 1)); } if (due('whip', rr(8, 30))) { amb.T.whip = rr(70, 170); if (t > 1180 || t < 120) ambWhip(AMB.whip * rr(0.5, 1)); } }
  if ((nightK > 0.5 || chorus > 0.2 || t > 1140) && due('train', rr(40, 120))) { amb.T.train = rr(240, 480); ambTrain(AMB.train * rr(0.6, 1)); }
  // near the flagpole: the halyard taps the pole, and in a stiff wind the flag cracks
  { const d = Math.hypot(p.x - FLAG.x, p.z - FLAG.z), k = Math.pow(clamp(1 - d / 48, 0, 1), 2); if (k > 0.01 && due('tap', 1)) { amb.T.tap = rr(0.25, 1.7) / (0.45 + w); const v = AMB.halyard * k * (0.3 + 0.7 * w) * rr(0.5, 1), dst = ambPan(clamp((FLAG.x - p.x) / 30, -0.8, 0.8));
      for (let i = 0, n = Math.random() < 0.3 ? 2 : 1; i < n; i++) { tone(1320, 0.1, v, 'triangle', i * 0.13, 0, dst); tone(2870, 0.05, v * 0.5, 'sine', i * 0.13, 0, dst); burst(2400, 6, 0.03, v * 1.2, 'bandpass', i * 0.13, dst); }
      if (w > 0.55 && FLAG.flag && FLAG.flag.m.visible && Math.random() < 0.6) burst(210, 0.7, 0.13, AMB.flap * k * w, 'lowpass', rr(0, 0.2), dst); } }
  // the mess hall: the cooks at their pots before a meal, tins and trays during it
  { const h = MESS.hall, d = Math.hypot(Math.max(h.x0 - p.x, 0, p.x - h.x1), Math.max(h.z0 - p.z, 0, p.z - h.z1)), k = Math.pow(clamp(1 - d / 38, 0, 1), 2), meal = CALLS.some(c => c.id === 'mess' && t > c.at - 40 && t < c.at + 62), eating = inCamp() && DAY.block === 'mess';
    if (k > 0.01 && meal && due('pot', 1)) { amb.T.pot = eating ? rr(0.35, 1.6) : rr(1.2, 4.5); const inHall = d === 0, v = AMB.kitchen * (inHall ? 1 : k * 0.7) * rr(0.4, 1), dst = inHall ? master : ambPan(clamp((MESS.cx - p.x) / 25, -0.8, 0.8)), f = rr(2100, 3700);
      if (Math.random() < 0.72) { tone(f, rr(0.05, 0.12), v, 'triangle', 0, 0, dst); burst(f * 1.1, 5, 0.04, v * 1.3, 'bandpass', 0, dst); if (Math.random() < 0.3) tone(f * 1.19, 0.06, v * 0.7, 'triangle', rr(0.06, 0.14), 0, dst); }   // tin on tin
      else { const b = rr(560, 760); tone(b, 0.32, v * 0.9, 'triangle', 0, 0, dst); tone(b * 2.32, 0.2, v * 0.5, 'sine', 0, 0, dst); burst(b * 1.5, 2, 0.06, v, 'bandpass', 0, dst); } } }   // a pot lid, a ladle on the rim
  // a hut door banging somewhere in the company area, at the hours men come and go
  if (inCamp() && ((t > 300 && t < 372) || (t > 1080 && t < 1330)) && due('door', rr(10, 40))) { amb.T.door = rr(28, 90); const d = Math.hypot(p.x, p.z - 50), k = clamp(1 - d / 110, 0, 1); if (k > 0.05) { const dst = ambPan(clamp(-p.x / 40, -0.8, 0.8)), f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500; f.connect(dst); burst(280, 1.3, 0.15, AMB.door * k, 'bandpass', 0, f); tone(140, 0.12, AMB.door * k * 0.5, 'triangle', 0.02, 85, f); } }
}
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

