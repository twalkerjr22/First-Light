// ---------- walking and running, from recordings ----------
// 27 Dec; Troy: "Is our running animations from Mixamo?" They were not: one short run and one walk had come with the skeleton, shared by every man and only played faster or slower.
// Then: "We will need a tired version too especially for combat stuff later on. We also need this for the mountain run men will get tired". So a man's legs are now a MIX of
// recordings of real men, all kept on the same foot at the same moment, and how much of each he gets follows from what he is doing:
//   walking: his own walk (one of two; Capt. Rourke always has the upright one), giving way to a worn-out trudge as he tires;
//   running: his own jog (one of three) at a jog's pace, giving way to a flat-out run the faster he really goes, and to a bent, head-down run as he tires.
// His feet keep to the ground because the step rate is worked out from the ground he covers and the length of stride of the very mix he is in. Playing a jog twice as fast would
// flutter; mixing toward the fast run lengthens the stride as a man does. Any man anywhere gets this; nothing here knows about the mountain but the way tiring follows a slope.
// Without the recordings (the public source has none) men walk and run as they did before.
//   len: how far he goes in one full turn of the clip (two steps), for a man of standard height, from the recording itself.  at: where in the clip his left foot is furthest ahead (measured: node tests/loco.mjs).
const LOCO = { on: !!(REC && REC.c.jog && REC.c.walkStd), of: { WalkB: 'walkStd', WalkT: 'walkTired', JogA: 'jog', JogB: 'jog2', JogC: 'runHard', Fast: 'sprint', RunT: 'runTired', ...(REC && REC.c.balance && REC.c.wobble ? { Bal: 'balance', Wob: 'wobble' } : {}) }, len: {}, at: { Walk: 0.18, WalkB: 0.18, WalkT: 0.15, JogA: 0.23, JogB: 0.23, JogC: 0.23, Fast: 0.23, RunT: 0.18, Bal: 0.12, Wob: 0 }, jogs: ['JogA', 'JogB', 'JogC'], made: false,
  tire: 560, rest: 45 };   // tire: seconds of level running at a jog that wear out a middling man; rest: seconds of standing that put him right again
function locoMake(o, B) {   // once, from the first man built: each recording as a clip of our own skeleton, with the ground it covers taken out (the game moves the man)
  LOCO.made = true; o.updateMatrixWorld(true); const M = B.Hips.parent.matrixWorld.clone().invert().multiply(o.matrixWorld), tn = {}, v = new THREE.Vector3(); for (const t of trooper.clips.Walk.tracks) if (t.name.endsWith('.quaternion')) tn[t.name.replace(/^mixamorig:?/, '').replace('.quaternion', '')] = t.name;
  LOCO.len.Walk = 1.573 * trooper.clips.Walk.duration;
  for (const [name, rec] of Object.entries(LOCO.of)) { const c = REC.c[rec], n = c.n, nb = REC.bones.length, times = [], tr = REC.bones.map(() => []), hp = [], h = c.h, e = (n - 1) * 3, dx = h[e] - h[0], dz = h[e + 2] - h[2]; let mx = 0, mz = 0;
    for (let i = 0; i < n; i++) { const u = i / (n - 1); mx += (h[i * 3] - u * dx) / n; mz += (h[i * 3 + 2] - u * dz) / n; }
    for (let i = 0; i < n; i++) { const u = i / (n - 1); times.push(i / c.fps); for (let j = 0; j < nb; j++) for (let k = 0; k < 4; k++) tr[j].push(c.q[(i * nb + j) * 4 + k]); v.set(h[i * 3] - u * dx - mx, h[i * 3 + 1], h[i * 3 + 2] - u * dz - mz).applyMatrix4(M); hp.push(v.x, v.y, v.z); }
    const tracks = REC.bones.map((b, j) => tn[b] && new THREE.QuaternionKeyframeTrack(tn[b], times, tr[j])).filter(Boolean); tracks.push(new THREE.VectorKeyframeTrack(tn.Hips.replace('.quaternion', '.position'), times, hp));
    trooper.clips[name] = new THREE.AnimationClip(name, (n - 1) / c.fps, tracks); LOCO.len[name] = Math.abs(dz); } }
const locoWalk = m => m.name === 'Capt. Rourke' || hash(m.i, 71) < 0.5 ? 'WalkB' : 'Walk', locoJog = m => LOCO.jogs[Math.floor(hash(m.i, 73) * 3) % 3];
// How tired he is, 0 to 1. Running wears him down, the faster and the steeper the sooner, and one man lasts far longer than another; walking lets some of it back and standing the
// rest. It is kept for every man all the time, seen or not, so a man who has sprinted in a fight will show it the same way.
function tireStep(m, gy, dt) {
  const v = m.vs || 0, was = m.tgy ?? gy; m.tgy = gy; if (v > 0.5) m.gr = lerp(m.gr || 0, clamp((gy - was) / (v * dt), -0.5, 0.5), 1 - Math.exp(-dt * 1.5));
  const fit = m.fit ?? (m.fit = 0.4 + hash(m.i, 61) * 1.15);   // (above 1: he tires sooner)
  m.tire = clamp((m.tire || 0) + dt * (m.mode === 'run' && v > 2 ? fit * (v / 3) ** 1.3 * (1 + 5 * Math.max(0, m.gr)) * (m.gr < -0.06 ? -0.25 : 1) / LOCO.tire : v > 0.5 ? (m.gr > 0.1 ? 0 : -0.5 / LOCO.rest) : m.mode === 'pt' ? 0 : -1 / LOCO.rest), 0, 1); }
let colTired = 0;   // how tired the platoon is as a whole, for the length of its column
const tiredLook = m => smooth(0.3, 0.95, m.tire || 0);   // it begins to show a third of the way to worn out
function locoAct(m, n) { return m.acts[n] || (m.acts[n] = m.mx.clipAction(trooper.clips[n])); }
function loco(m, md, v, dt) {   // set his legs going for this frame: which recordings, how much of each, and where in the step
  const h = m.o.scale.y || 1, W = m.lw || (m.lw = {}), T = {}, t = md === 'march' ? 0 : tiredLook(m);
  if (m.wob && trooper.clips.Wob) T.Wob = 1; else if (m.bal && md !== 'march' && trooper.clips.Bal) { T.Bal = 1 - BAL.plain; T[locoWalk(m) === 'Walk' ? 'WalkB' : locoWalk(m)] = BAL.plain; }   // on a log: the balance walk, or catching himself (the balance log, further down)
  else if (md === 'run') { const j = locoJog(m), vj = LOCO.len[j] / trooper.clips[j].duration, vf = LOCO.len.Fast / trooper.clips.Fast.duration, s = clamp((v / h - vj) / (vf - vj), 0, 1), b = t * (1 - 0.3 * s); T[j] = (1 - s) * (1 - b); T.Fast = s * (1 - b); T.RunT = b; }
  else if (md === 'march') T.Walk = 1; else { T[locoWalk(m)] = 1 - t; T.WalkT = t; }
  const fresh = m.cur !== 'Loco'; if (fresh) { const b = m.acts[m.cur]; if (b) b.fadeOut(0.25); m.cur = 'Loco'; m.lf = 0; for (const n in W) W[n] = 0; for (const n in T) W[n] = T[n]; if (m.lp === undefined) m.lp = hash(m.i, 79); }
  m.lf = Math.min(1, m.lf + dt / 0.25); let sum = 0, len = 0, top = 0; const k = 1 - Math.exp(-dt * 7); for (const n in T) if (!(n in W)) W[n] = 0;
  for (const n in W) { W[n] += ((T[n] || 0) - W[n]) * k; if (W[n] < 0.004 && !T[n]) W[n] = 0; sum += W[n]; }
  for (const n in W) { const w = W[n] / sum; len += w * LOCO.len[n]; if (w > top) { top = w; m.ld = n; } }
  const rate = md === 'march' || len < 0.05 ? 0 : clamp(v / (len * h), md === 'run' ? 0.8 : m.bal ? 0 : 0.3, 2.05); m.lr = rate;   // turns of the step a second (none while he stands catching his balance)
  if (md === 'march') m.lp = drill.t * 1.03 / trooper.clips.Walk.duration - LOCO.at.Walk; else m.lp += rate * dt; m.lp -= Math.floor(m.lp);   // (a march is the drill's step, every man on it)
  for (const n in W) { const a = m.acts[n]; if (W[n] <= 0) { if (a && a.isRunning()) a.stop(); continue; } const b = locoAct(m, n), d = trooper.clips[n].duration; if (!b.isRunning()) b.reset().play(); b.setEffectiveWeight(m.lf * W[n] / sum); b.timeScale = 0; b.time = n === 'Wob' ? clamp(BAL.w0 + (m.wob ? m.wob.t : 0) * BAL.wRate, 0, d - 0.02) : ((m.lp + LOCO.at[n]) % 1) * d; } }
function locoLeave(m) { for (const n in m.lw || {}) { const a = m.acts[n]; if (a && a.isRunning()) { a.timeScale = (m.lr || 0) * trooper.clips[n].duration; a.fadeOut(0.25); } } }
// Getting his wind back. A man who stops worn out bends over with his hands on his knees (Mixamo has no such recording, so it is made here), or stands with his hands on his hips and his
// chin up. (Mixamo's "Running Tired" was tried: the man recorded holds his hands over his face, and it read as weeping.) His back heaves, slower as he recovers, and he straightens up when he is most of the way right. Not in ranks: only on the mountain
// or standing easy.
const WINDED = { from: 0.42 }, wdA = new THREE.Vector3(), wdB = new THREE.Vector3(), wdK = new THREE.Vector3();
const winded = m => LOCO.on && (m.tire || 0) > WINDED.from && (m.mode === 'stand' || m.mode === 'hips') && !m.aim && !m.sal && !m.tn && !(m.sitK > 0) && (m.easy || m.mode === 'hips' || (m.mate && game.stage === 'run')) && (m.vs || 0) < 0.3 && m.name !== 'Capt. Rourke';
function windPose(m, dt) {
  const on = winded(m), going = m.mode === 'run' || m.mode === 'walk'; m.wd = clamp((m.wd || 0) + (on ? dt / 0.9 : -dt / (going ? 0.35 : 1.1)), 0, 1); if (m.wd <= 0) return; m.wt = (m.wt || 0) + dt * (0.55 + 0.75 * (m.tire || 0)); const w = smooth(0, 1, m.wd), B = m.B, o = m.o, sc = o.scale.y || 1, heave = Math.sin(m.wt * 5.2 + m.seed);
  if (hash(m.i, 83) < 0.45) { m.o.updateMatrixWorld(true); POSE_W = w; for (const [S, sd] of [['Left', -1], ['Right', 1]]) { const [a, f] = STANCE_POSE.hips(sd); point(m, B[S + 'Arm'], B[S + 'ForeArm'], a[0], a[1], a[2], B[S + 'Hand']); point(m, B[S + 'ForeArm'], B[S + 'Hand'], f[0], f[1], f[2]); } POSE_W = 1;
    if (B.Spine) B.Spine.rotateX((-0.03 - 0.02 * heave) * w); if (B.Spine2) B.Spine2.rotateX((-0.05 - 0.04 * heave) * w); if (B.Neck) B.Neck.rotateX(-0.16 * w); if (B.Head) B.Head.rotateX((-0.14 - 0.03 * heave) * w); return; }
  const c = Math.cos(m.yaw), s = Math.sin(m.yaw), man = (v, r, u, f) => v.set(-c * r + s * f, u, s * r + c * f);
  if (B.Hips) B.Hips.rotateX(0.52 * w); if (B.Spine) B.Spine.rotateX((0.25 + 0.02 * heave) * w); if (B.Spine1) B.Spine1.rotateX((0.2 + 0.025 * heave) * w); if (B.Spine2) B.Spine2.rotateX((0.1 + 0.03 * heave) * w); if (B.Neck) B.Neck.rotateX(-0.3 * w); if (B.Head) B.Head.rotateX((-0.12 + 0.04 * heave) * w);
  o.position.x -= s * 0.13 * w * sc; o.position.z -= c * 0.13 * w * sc; o.position.y -= 0.065 * w * sc; o.updateMatrixWorld(true); POSE_W = w;   // his seat goes back and a little down as his chest comes forward, so his feet stay under him
  if (!going) for (const [S, sd] of [['Left', -1], ['Right', 1]]) { point(m, B[S + 'UpLeg'], B[S + 'Leg'], sd * 0.13, -0.93, 0.34, B[S + 'Foot']); point(m, B[S + 'Leg'], B[S + 'Foot'], sd * 0.03, -0.99, -0.08); }
  o.updateMatrixWorld(true); POSE_W = 1;
  for (const [S, sd] of [['Left', -1], ['Right', 1]]) { wdK.setFromMatrixPosition(B[S + 'Leg'].matrixWorld).add(man(wdA, sd * 0.01, 0.115, 0.03).multiplyScalar(sc)); POSE_W = w; windHand(m, S, wdK, man(wdA, -sd * 0.22, -0.92, 0.3), man(wdB, 0, -0.3, -0.95), sd); }
  POSE_W = 1; }   // (a man called on while he is bent over comes up as he goes)
function windHand(m, S, at, fingers, palm, sd, pole) { const w = POSE_W, B = m.B, was = [B[S + 'Arm'], B[S + 'ForeArm'], B[S + 'Hand']].map(b => b.quaternion.clone()); POSE_W = 1; gripAt(m, S, at.x, at.y, at.z, fingers.normalize(), palm.normalize(), pole ? pole[0] : 0.75 * sd, pole ? pole[1] : 0.1, pole ? pole[2] : 0); [B[S + 'Arm'], B[S + 'ForeArm'], B[S + 'Hand']].forEach((b, i) => { const to = b.quaternion.clone(); b.quaternion.copy(was[i]).slerp(to, w); }); m.o.updateMatrixWorld(true); }
// Capt. Rourke paces with his hands behind him, as he stands. (His arms had swung as he walked and gone behind him when he stopped.)
const pacer = m => m.name === 'Capt. Rourke' && m.mode === 'walk';
function pacePose(m) { const B = m.B, P = STANCE_POSE.behind; m.o.updateMatrixWorld(true); for (const [S, s] of [['Left', -1], ['Right', 1]]) { const [a, f] = P(s); point(m, B[S + 'Arm'], B[S + 'ForeArm'], a[0], a[1], a[2], B[S + 'Hand']); point(m, B[S + 'ForeArm'], B[S + 'Hand'], f[0], f[1], f[2]); } }
// ---------- the balance log ----------
// 29 Dec; Troy: "In the training course when soldiers walk across the rope can we have an animation for that. How people normally walk across rope". The men were taking the
// log over the mud at 3.4 m/s on their ordinary walk, legs a blur, as if it were a path. Looked up first: the Army's own description of its balancing logs is that a man
// steps up and walks along the log keeping his balance; what that looks like is short placed steps, arms out from the sides, eyes on the far end. Mixamo first (his rule):
// it has no beam or tightrope walk; it has a careful walk with the arms held out ("Walking", Careful Walk: `balance`) and a man catching his balance on an edge
// ("Wobbling": `wobble`). So: on the log a man walks the careful walk at a walking pace, his place in the recording set by the ground he covers so his boots do not slide,
// and some men, a tired man more often, stop once on the way over and catch themselves. Like the crawl and the jump, this is the man's own move: anything that sets m.bal
// gets it, and nothing here knows about the course but the two calls in 09-men.js that say he is on the log.
const BAL = { pace: 1.15,   /* metres a second along the log */ w0: 0.25, wRate: 1.25, wFor: 2.3,   /* the catch: where in the recording it starts, how fast it plays, how long he stands */ some: 0.3, tired: 0.5, plain: 0.25,   /* plain: how much of his ordinary walk is mixed in, which takes the lean out of the careful one */ gap: 2.4, up: 0.3 };   /* up: radians his body is tipped forward at the hips. The man recorded leans back 11 degrees on average as he feels his way (measured hips to neck); a man on a log stands over his feet */   // gap: metres he keeps behind the man ahead of him on the log   // some: the share of fresh men who wobble; tired: how much more a worn-out man does
function balGate(m, on, x, dt) {   // true while he stands catching his balance. on: he is on the log now; x: how far along it he is, 0 to 1
  if (!on || !trooper.clips || !trooper.clips.Bal) { m.bal = false; m.wob = null; m.wobAt = undefined; return false; }
  if (!m.bal) { m.bal = true; const r = hash(m.i ?? 0, 131 + ((typeof game !== 'undefined' && game.day) || 0)); m.wobAt = r < BAL.some + BAL.tired * (m.tire || 0) ? 0.2 + 0.6 * hash(m.i ?? 0, 137) : 2; }   // (who wobbles, and where, is his own from day to day)
  if (m.wob) { m.wob.t += dt; if (m.wob.t >= BAL.wFor) m.wob = null; return !!m.wob; }
  if (x >= m.wobAt) { m.wobAt = 2; m.wob = { t: 0 }; return true; }
  return false; }
function logWait(m) { if (!(m.x > 117.6 && m.x < 136.8)) return false; for (const o of men) if (o !== m && o.bal && o.o.visible && o.x > m.x && o.x - m.x < BAL.gap) return true; return false; }   // one at a time: he does not step up, or go on, into the back of the man ahead
const balQ = new THREE.Quaternion(), balX = new THREE.Vector3(1, 0, 0);
function balPose(m) {   // his body above the hips is tipped forward as one piece, and his thighs are turned back by the same amount, so his feet stay where the recording put them
  const B = m.B, W = m.lw, sum = Object.values(W).reduce((a, c) => a + c, 0) || 1, th = (m.lf || 0) * (W.Bal || 0) / sum * BAL.up; if (!th || !B.Hips) return;
  B.Hips.rotateX(th); balQ.setFromAxisAngle(balX, -th); for (const n of ['LeftUpLeg', 'RightUpLeg']) if (B[n]) B[n].quaternion.premultiply(balQ); }

