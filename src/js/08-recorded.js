// ---------- recorded movement ----------
// A few seconds each of a real person sitting down, sitting, drinking, talking, laughing and getting up, refitted to the soldier's skeleton on the workbench
// (tools/workbench: retarget, export). They come as one small table that the build packs in when it has it: assets/clips.json, which is NOT kept in the public
// repository (the recordings are Adobe Mixamo's, free to use inside a game but not to hand out as files). Without it REC is null and men sit the old way, posed by hand.
const CLIPDATA = /*{{CLIPS}}*/null;
const REC = (() => { if (!CLIPDATA) return null; const dec = s => { const r = atob(s), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return new Int16Array(u.buffer); };
  const R = { bones: CLIPDATA.bones, stand: CLIPDATA.stand, c: {} };
  for (const [k, c] of Object.entries(CLIPDATA.clips)) { const a = dec(c.q), q = new Float32Array(a.length); for (let i = 0; i < q.length; i++) q[i] = a[i] / 32767; const b = dec(c.h), h = new Float32Array(b.length); for (let i = 0; i < h.length; i++) h[i] = b[i] / 4000; R.c[k] = { fps: c.fps, n: c.n, dur: (c.n - 1) / c.fps, q, h }; }
  return R; })();
const SEAT_H = 0.54;   // how high a seated man's hips are above the floor, for a man of standard height: what the benches and boxes were built to
const recQ = new THREE.Quaternion(), recQ2 = new THREE.Quaternion(), recH = [0, 0, 0], recH2 = [0, 0, 0]; let HIP_REST;
const recAt = (c, t, loop) => { const last = c.n - 1; let f = t * c.fps; if (loop) f = ((f % last) + last) % last; else f = f < 0 ? 0 : f > last ? last : f; return f; };
// lay a recording's pose on a man: every body bone turned as it was at that moment, w of the way from however he is now
function recPose(m, name, t, w, loop, mask) {   // mask: only these bones (one true or false for each in REC.bones), when a recording is to take just an arm or the upper body
  const c = REC.c[name], nb = REC.bones.length, f = recAt(c, t, loop), i0 = Math.floor(f), i1 = Math.min(c.n - 1, i0 + 1), a = f - i0, q = c.q, bl = m.rb || (m.rb = REC.bones.map(n => m.B[n]));
  for (let j = 0; j < nb; j++) { const b = bl[j]; if (!b || (mask && !mask[j])) continue; recQ.fromArray(q, (i0 * nb + j) * 4); if (a > 0.002) { recQ2.fromArray(q, (i1 * nb + j) * 4); recQ.slerp(recQ2, a); } if (w >= 1) b.quaternion.copy(recQ); else b.quaternion.slerp(recQ, w); }
}
// where the recording has his hips at that moment, put in the seat's terms: out[0] sideways and out[2] back from where he ends up sitting (metres, his own left and back), out[1] their height above the floor
function recHip(name, t, loop, out) {
  const c = REC.c[name], f = recAt(c, t, loop), i0 = Math.floor(f), i1 = Math.min(c.n - 1, i0 + 1), a = f - i0, h = c.h, e = (c.n - 1) * 3;
  const x = lerp(h[i0 * 3], h[i1 * 3], a), y = lerp(h[i0 * 3 + 1], h[i1 * 3 + 1], a), z = lerp(h[i0 * 3 + 2], h[i1 * 3 + 2], a);
  if (name === 'sitDown') { out[0] = x - h[e]; out[2] = z - h[e + 2]; out[1] = SEAT_H + (y - h[e + 1]) / (h[1] - h[e + 1]) * (REC.stand - SEAT_H); }   // from standing height down to the seat, whatever chair the recording used
  else if (name === 'sitUp') { out[0] = x; out[2] = z; out[1] = SEAT_H + (y - h[1]) / (h[e + 1] - h[1]) * (REC.stand - SEAT_H); }
  else { out[0] = x; out[2] = z; out[1] = SEAT_H + (y - h[1]); }
  return out;
}
// Standing about in recorded movement (26 Dec; Troy: "Yea start with men", and of Defilade, a game sold on how its soldiers act: "it feels like really there. That's exactly what
// we are aiming for"). A man off duty stood in the bound pose with his arms set by hand and a tilt of the hips for the leg his weight was on: below the belt nothing ever moved.
// `shift` is ten seconds of a real man standing: he settles on one leg, stays there, moves over to the other. It is laid on his whole body, and his own way of standing (arms,
// lean, glance: atEase in 09-men.js) goes on top of it. The recording carries his hips from over one foot to over the other, so the man is moved with them, or his feet would
// slide on the ground. Each man has his own place in it and his own pace; it runs slowly while he is settled on a leg and at its true speed while he moves over, so men in a
// group never sway together and nobody fidgets. STAND_SIGN: which way the recording's sideways and forward run on our man (found by measuring which keeps his feet still).
const STAND_SETTLED = [[1.3, 3.3], [5.2, 7.0]], STAND_SIGN = [-1, 1];   // (measured 26 Dec, tests/run.sh stand: with -1 a standing foot stays within a centimetre and a half through the whole recording; with +1 it travels eleven)
function standRec(m, dt, w) {
  const c = REC.c.shift, h = c.h; if (c.mx === undefined) { let a = 1e9, b = -1e9, z = 0; for (let i = 0; i < c.n; i++) { a = Math.min(a, h[i * 3]); b = Math.max(b, h[i * 3]); z += h[i * 3 + 2] / c.n; } c.mx = (a + b) / 2; c.mz = z; }   // the middle of his sway: he sways about the place he stands
  const S = m.sr || (m.sr = { t: hash(m.i, 43) * c.dur, slow: 0.14 + hash(m.i, 47) * 0.2, rate: 1, amt: mannerOf(m).stance === 'behind' ? 0.6 : 0.72 + hash(m.i, 53) * 0.28 });   // (a man who stands with his hands behind him stands stiller)
  const tt = S.t % c.dur, settled = STAND_SETTLED.some(([a, b]) => tt > a && tt < b); S.rate = lerp(S.rate, settled ? S.slow : 1, 1 - Math.exp(-dt * 2)); S.t += dt * S.rate;
  const k = w * S.amt; recPose(m, 'shift', S.t, k, true);
  const f = recAt(c, S.t, true), i0 = Math.floor(f), i1 = Math.min(c.n - 1, i0 + 1), a = f - i0, sc = k * m.o.scale.y, cy = Math.cos(m.yaw), sy = Math.sin(m.yaw);
  const hx = (lerp(h[i0 * 3], h[i1 * 3], a) - c.mx) * STAND_SIGN[0] * sc, hy = (lerp(h[i0 * 3 + 1], h[i1 * 3 + 1], a) - REC.stand) * sc, hz = (lerp(h[i0 * 3 + 2], h[i1 * 3 + 2], a) - c.mz) * STAND_SIGN[1] * sc;   // to his left, up, back
  m.o.position.x += cy * hx - sy * hz; m.o.position.y += hy; m.o.position.z += -sy * hx - cy * hz; m.o.updateMatrixWorld(true);
}
// Two men standing near each other pass a word (26 Dec, with the above). Now and then a man with another close by and in front of him says something: the upper body of `talk`, a
// real man talking with his hands, his head turned to the other, who turns his to listen and gives a nod. The listener is the likelier to speak next, so it goes back and forth.
// Nobody talks through a salute or a cigarette, and when the lieutenant comes close and they turn to him the hands stop. Text only, as everywhere: no mouth moves and nothing is heard.
function talkStep(m, dt, w) {
  const T = m.tk, easy = o => o.o.visible && o.sitK <= 0 && !o.aim && (o.mode === 'hips' || (o.mode === 'stand' && o.easy)), to = (a, b) => { const r = Math.atan2(b.x - a.x, b.z - a.z) - a.yaw; return Math.atan2(Math.sin(r), Math.cos(r)); };
  if (T) { T.t += dt; const o = T.to; if (T.t >= T.dur || m.sal || !easy(o) || (m.x - o.x) ** 2 + (m.z - o.z) ** 2 > 12) { m.tk = null; return 0; }
    const e = smooth(0, 0.6, T.t) * (1 - smooth(T.dur - 0.7, T.dur, T.t)) * (1 - (m.track || 0)); T.e = e; m.glT = 1.5; m.glY = clamp(to(m, o), -1.1, 1.1); m.glP = 0;
    if (!T.say) return 0; recPose(m, 'talk', T.t0 + T.t, e * w, false, REC_UPPER); m.o.updateMatrixWorld(true); return e; }
  if ((m.tkT = (m.tkT ?? 3 + hash(m.i, 13) * 12) - dt) < 0) { const S = m.tr || (m.tr = { r: (m.i * 40503 + 99) >>> 0 }); m.tkT = 8 + recRnd(S) * 16;
    if (m.sal || (m.sm && m.sm.st !== 'wait') || (m.track || 0) > 0.3) return 0; let best = null, bd = 2.8 * 2.8;
    for (const o of men) { if (o === m || !easy(o) || (o.tk && o.tk.say)) continue; const d = (m.x - o.x) ** 2 + (m.z - o.z) ** 2; if (d < bd && d > 0.16 && Math.abs(to(m, o)) < 1.9 && Math.abs(to(o, m)) < 1.9) { bd = d; best = o; } }
    if (best) { const dur = 3.8 + recRnd(S) * 4.4; m.tk = { t: 0, to: best, dur, say: true, t0: recRnd(S) * (REC.c.talk.dur - dur - 0.1) }; best.tk = { t: 0, to: m, dur: dur + 0.5, say: false }; best.tkT = dur + 1 + recRnd(S) * 3; } }
  return 0;
}
const recRnd = S => (S.r = (S.r * 1664525 + 1013904223) >>> 0) / 4294967296;
// one step of a sitting man's recorded movement: which recording he is in and where in it. Going down and coming up follow how far he is through sitting (sitK); once seated he
// sits in a quiet loop and now and then does something: at a mess table a drink or a word to the man beside him, at cards a word or a laugh. One recording eases into the next.
function recStep(m, dt) {
  const k = m.sitK, p = m.over ? clamp((k - 0.5) * 2, 0, 1) : k; if (p <= 0) { m.rs = null; return null; }   // at a bench the first half is getting over it, done the old way
  const S = m.rs || (m.rs = { a: null, ta: 0, la: false, b: null, tb: 0, lb: false, f: 1, sw: 0, shot: null, r: (m.i * 7919 + 17) >>> 0, next: 0, hx: 0, hy: REC.stand, hz: 0, p: 0 }); if (!S.a) S.next = 6 + recRnd(S) * 24;   // most of the time at table a man just eats
  S.p = p; let want, loop = false, t = null;
  if (p < 1) { S.shot = null; if (m.sitDir < 0) { want = 'sitUp'; t = (1 - p) * REC.c.sitUp.dur * 0.97; } else { want = 'sitDown'; t = lerp(m.over ? 0.5 : 0.15, REC.c.sitDown.dur, p); } }
  else { if (S.shot) { if (S.a === S.shot && S.ta + dt >= REC.c[S.shot].dur - 0.45) { S.shot = null; S.next = 14 + recRnd(S) * 28; } }
    else if ((S.next -= dt) <= 0) { const u = recRnd(S); S.shot = m.over ? (u < 0.55 ? 'sitDrink' : 'sitTalk') : m.cards ? (u < 0.45 ? 'sitTalk' : u < 0.75 ? 'sitLaugh' : null) : null; if (!S.shot) S.next = 6 + recRnd(S) * 10; }
    want = S.shot || (m.over ? 'seated' : 'sitRest'); loop = !S.shot; }
  if (want !== S.a) { S.b = S.a; S.tb = S.ta; S.lb = S.la; S.a = want; S.la = loop; S.ta = t != null ? t : loop ? (m.seed * 3.7) % REC.c[want].dur : 0; S.f = S.b ? 0 : 1; }
  else if (t != null) S.ta = t; else S.ta += dt;
  S.f = Math.min(1, S.f + dt / 0.45); S.sw = clamp(S.sw + (S.shot && S.a === S.shot ? dt : -dt) / 0.45, 0, 1);
  recHip(S.a, S.ta, S.la, recH); if (S.b && S.f < 1) { const w = smooth(0, 1, S.f); recHip(S.b, S.tb, S.lb, recH2); for (let i = 0; i < 3; i++) recH[i] = lerp(recH2[i], recH[i], w); }
  S.hx = recH[0]; S.hy = recH[1]; S.hz = recH[2]; return S;
}
