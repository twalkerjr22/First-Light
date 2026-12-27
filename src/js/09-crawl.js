// --- the low crawl: a man on his belly under the wire.
// Troy, 26 Dec: "they look like they are swimming. And they are also just gliding on the ground and not even touching the ground they are in the air ... make the movement
// correlate with the arm and leg movement". Measured that day (tests/run.sh crawl): his trunk 14 cm clear of the ground, his legs 17, his arms 30; arms that waved out to the side on a
// clock of their own; and 2.7 m a second, which is a jog.
// Now: he lies on the ground, chest up off it on his arms. One hand is put down ahead of him and STAYS where it was put, in the world, while his body comes up to it; the foot of the
// other leg stays put the same way and that leg straightens behind him. When the hand is back under his shoulder the other hand, which has been carried forward meanwhile, goes down
// and takes over. So how fast his arms and legs go is how fast he is covering ground, and stopped, he is still. Nothing here runs on a clock.
const CRAWL = { pace: 1.0,   /* metres a second: a man hurrying on his belly, a hand put down five times in two seconds */ ahead: 0.38, back: -0.02,   /* how far ahead of his shoulder a hand goes down, and where it is when it comes up (for a man of standard height) */
  out: 0.19, lift: 0.08, footOut: 0.17, y: 0.15, tilt: 0.02, arch: 0.42, sway: 0.035, wrist: 0.035, ankle: 0.07, footUp: 0.24, recPace: 0.85,   /* metres a second with the recording: the man recorded went a quarter of a metre a second, a creep; ours hurries at well over three times that (0.6 at first; Troy, 26 Dec: "we can make them crawl a bit faster though. It's pretty slow right now") */ from: 87.2,   /* where along the course a man gets down: the wire's near end, or a dive's length short of it when he dives */ recUp: 0, recSx: -1, recSz: 1 };   // recSx, recSz: which way the recording's sideways and forward run on our man (measured 26 Dec, FL_ONLY=signs tests/run.sh crawl: his elbows travel least with these)
const crS = new THREE.Vector3(), crT = new THREE.Vector3(), crK = new THREE.Vector3(), crD = new THREE.Vector3();
// With the recordings in (assets/clips.json), the crawl is a real man's: Mixamo's "Prone Forward", flat on his stomach, elbows on the ground, a knee drawn up, pulling himself along
// (Troy, 26 Dec: "Maybe you can find a crawl animation on Mixamo", and "We also need a low one without a rifle on his stomach"). His place in the recording is how far he has come,
// never the clock: the man recorded went CRAWL_REC.far metres in one turn of it, so ours is that far through it for every such stretch he covers, and he is moved on in the surges
// the recording has (a pull, a pause) so that an elbow that is down stays where it is. The hand-built crawl below is what a copy of the game without the recordings falls back to.
const crawlRec = () => REC && REC.c.crawl;
// Getting down and getting up (Troy, 26 Dec: "when the character goes from standing to crawling it looks bad since it just goes from standing and appears in the crawl position
// without any transition. Really the transition should be a dive into the crawling position since this is what soldiers do like a lunge forward and dive into the crawl").
// A man who comes to the wire at a run dives: Mixamo's "Run To Dive" (three strides, a leap, the body going over flat), taken as far as the moment his hips reach the ground. The
// man recorded goes on down into water; ours lands, turning into the crawl's own pose as he comes down, and slides to a stop on his belly. At the far end he scrambles up:
// "Getting Up" from the stomach, played at more than twice its pace, and only then runs on.
// Both are worked into where the camp HAS him (crawlGate, straight after his orders each frame): through the dive he is carried forward as the recording goes, and while he gets
// up he is kept on the spot; the camp's reckoning goes on from wherever that leaves him. A man who comes to the wire at a walk still simply lies down (to do: kneel, then down).
const DIVE = { slide: 0.3, in: 0.12, blend: 0.22, rate: 1.5 },   /* rate: the dive is played half as fast again as it was recorded (Troy, 26 Dec, of it at its recorded pace: "The dive animation is a bit too slow and needs to be faster"); the other figures are in the recording's own seconds */
   GETUP = { t0: 2.15, t1: 6.25, rate: 2.3, in: 0.25 };
const crawlMoves = () => crawlRec() && REC.c.dive && REC.c.getUp;
function recHat(c, t, k) { const f = recAt(c, t, false), i0 = Math.floor(f), i1 = Math.min(c.n - 1, i0 + 1); return lerp(c.h[i0 * 3 + k], c.h[i1 * 3 + k], f - i0); }   // the recording's hips at a moment: k 0 sideways, 1 height, 2 back
function diveSet() { const c = REC.c.dive, lie = REC.c.crawl.h[1]; if (c.land !== undefined) return c; let i = c.n - 1; while (i > 0 && c.h[i * 3 + 1] < lie) i--;   // the last frame at which his hips are still above where they lie in the crawl
  const y0 = c.h[i * 3 + 1], y1 = c.h[(i + 1) * 3 + 1]; c.land = (i + (y0 - lie) / (y0 - y1 || 1)) / c.fps; c.v = Math.abs(recHat(c, c.land, 2) - recHat(c, c.land - 0.1, 2)) / 0.1; c.len = Math.abs(recHat(c, c.land, 2)) + c.v * DIVE.slide / 2; c.T = c.land + DIVE.slide; return c; }
function diveFar(t) { const c = diveSet(), u = Math.max(0, t - c.land); return Math.abs(recHat(c, Math.min(t, c.land), 2)) + c.v * (u - u * u / (2 * DIVE.slide)); }   // how far forward he has come: as recorded until he lands, then a slide that dies away
function crawlGate(m, dt, px, pz) {
  if (!crawlMoves()) return; const sc = m.o.scale.y || 1;
  if (m.gu) { const G = m.gu; G.t += dt; if (G.t * GETUP.rate >= GETUP.t1 - GETUP.t0) { m.gu = null; m.cw = false; m.x = G.x - Math.sin(G.yaw) * G.back; m.z = G.z - Math.cos(G.yaw) * G.back; m.up0 = { x: G.x, z: G.z }; return; }   /* (up: he goes on from where his feet are, which is a step back from where his hips lay; he does not get down again for that step) */ m.x = G.x; m.z = G.z; m.yaw = G.yaw; m.mode = 'crawl'; m.speed = 0; m.lift = 0; return; }
  if (m.dv) { const D = m.dv, c = diveSet(); D.t += dt * DIVE.rate; const far = diveFar(Math.min(D.t, c.T)) * sc; m.x = D.x + Math.sin(D.yaw) * far; m.z = D.z + Math.cos(D.yaw) * far; m.yaw = D.yaw; m.mode = 'crawl'; m.speed = 0; m.lift = 0; if (D.t >= c.T) m.dv = null; m.cw = true; return; }
  if (m.up0) { if (Math.hypot(m.x - m.up0.x, m.z - m.up0.z) > 1.2) m.up0 = null; else if (m.mode === 'crawl') { m.mode = 'run'; m.cw = false; return; } }
  const now = m.mode === 'crawl', jump = Math.hypot(m.x - px, m.z - pz) > 1.5;
  if (now && !m.cw && !jump && m.vs > 2.4) m.dv = { t: 0, x: m.x, z: m.z, yaw: m.yaw };   // he came to it at a run
  else if (!now && m.cw && !jump && m.cr && m.cr.rec && (m.mode === 'run' || m.mode === 'walk')) { const c = REC.c.getUp; m.gu = { t: 0, x: px, z: pz, yaw: m.yaw, back: (recHat(c, GETUP.t1, 2) - recHat(c, GETUP.t0, 2)) * CRAWL.recSz * sc }; m.x = px; m.z = pz; m.mode = 'crawl'; m.speed = 0; return; }
  m.cw = now; }
function crawlMovePlace(m, X, Z, YW, gy) {   // the dive and the getting up, as shown: his hips where the recording has them, over the place the camp has him
  const o = m.o, sc = o.scale.y || 1, cy = Math.cos(YW), sy = Math.sin(YW), S = m.cr, lie = REC.c.crawl.h[1]; let hx = 0, hy = 0, hz = 0;
  if (m.dv) { const c = diveSet(), t = Math.min(m.dv.t, c.T); hx = recHat(c, Math.min(t, c.land), 0) * CRAWL.recSx * sc * (1 - smooth(c.land - 0.3, c.land, t)); hy = (Math.max(recHat(c, t, 1), lie) - REC.stand) * sc; }
  else { const c = REC.c.getUp, t = GETUP.t0 + m.gu.t * GETUP.rate; hx = (recHat(c, t, 0) - recHat(c, GETUP.t0, 0)) * CRAWL.recSx * sc; hz = (recHat(c, t, 2) - recHat(c, GETUP.t0, 2)) * CRAWL.recSz * sc; hy = (lerp(lie, recHat(c, t, 1), smooth(0, GETUP.in, m.gu.t)) - REC.stand) * sc; }
  if (S) { S.x = X; S.z = Z; }   // (his place in the crawl stands still meanwhile)
  o.rotation.set(0, YW + Math.PI, 0); o.position.set(X + cy * hx - sy * hz, gy + hy, Z - sy * hx - cy * hz); }
function crawlMovePose(m) { const S = m.cr;
  if (m.dv) { const c = diveSet(), t = Math.min(m.dv.t, c.T); recPose(m, 'dive', Math.min(t, c.land + 0.02), smooth(0, DIVE.in, t), false); if (S) recPose(m, 'crawl', S.t, smooth(c.land - DIVE.blend, c.land + 0.06, t), true); }
  else { const g = m.gu, T = (GETUP.t1 - GETUP.t0) / GETUP.rate; if (S) recPose(m, 'crawl', S.t, 1, true); recPose(m, 'getUp', GETUP.t0 + g.t * GETUP.rate, smooth(0, GETUP.in, g.t), false); } }
function crawlRecPlace(m, X, Z, YW, gy) { const c = REC.c.crawl, h = c.h, o = m.o, sc = o.scale.y || 1, e = (c.n - 1) * 3;
  if (c.far === undefined) { c.far = h[e + 2] - h[2]; let x = 0; for (let i = 0; i < c.n; i++) x += h[i * 3] / c.n; c.mx = x; }
  let S = m.cr; if (!S || !S.rec) S = m.cr = { rec: true, t: hash(m.i, 71) * c.dur, x: X, z: Z };
  if (m.dv || m.gu) return crawlMovePlace(m, X, Z, YW, gy);
  const d = Math.hypot(X - S.x, Z - S.z); S.x = X; S.z = Z; if (d < 1) S.t += d / (Math.abs(c.far) * sc) * c.dur;
  const f = recAt(c, S.t, true), i0 = Math.floor(f), i1 = Math.min(c.n - 1, i0 + 1), a = f - i0, cy = Math.cos(YW), sy = Math.sin(YW);
  const hx = (lerp(h[i0 * 3], h[i1 * 3], a) - c.mx) * CRAWL.recSx * sc, hy = (lerp(h[i0 * 3 + 1], h[i1 * 3 + 1], a) - REC.stand) * sc, hz = (lerp(h[i0 * 3 + 2], h[i1 * 3 + 2], a) - h[2] - c.far * f / (c.n - 1)) * CRAWL.recSz * sc;   // to his left, up, back: how far the recording has him from where an even pace would
  o.rotation.set(0, YW + Math.PI, 0); o.position.set(X + cy * hx - sy * hz, gy + hy + CRAWL.recUp * sc, Z - sy * hx - cy * hz); }
function crawlPlace(m, X, Z, YW, gy) { if (crawlRec()) return crawlRecPlace(m, X, Z, YW, gy); const o = m.o, sc = o.scale.y || 1, c = m.cr;   // laid flat, his middle where the camp has him; he snakes a little from the feet as each arm pulls
  o.rotation.set(-Math.PI / 2 + CRAWL.tilt, YW + Math.PI, c ? CRAWL.sway * Math.sin(c.th) : 0); o.position.set(X - Math.sin(YW) * 0.92 * sc, gy + CRAWL.y * sc, Z - Math.cos(YW) * 0.92 * sc); }
// Troy, 26 Dec, of a man crawling with his boots up in the air behind him: "What's going on with the legs?" The man recorded lifts his shins as he draws each knee up; under
// wire that gets a man caught. So an ankle is never more than CRAWL.footUp above the ground: past that the shin is laid down along the way it already points. (The boot is NOT turned to lie
// back along the ground: that was tried and broke the boot off the leg; see ankleClamp. At this height its toe rests on the ground.)
function crawlFeetDown(m) { const B = m.B, sc = m.o.scale.y || 1, sy = Math.sin(m.yaw), cy = Math.cos(m.yaw); m.o.updateMatrixWorld(true);
  for (const [S, s] of [['Left', -1], ['Right', 1]]) { const K = crS.setFromMatrixPosition(B[S + 'Leg'].matrixWorld), F = crT.setFromMatrixPosition(B[S + 'Foot'].matrixWorld), lim = heightAt(F.x, F.z) + CRAWL.footUp * sc; if (F.y <= lim) continue;
    const over = smooth(0, 0.12 * sc, F.y - lim), L = K.distanceTo(F), dy = Math.max(-L * 0.98, Math.min(L * 0.98, lim - K.y)), hl = Math.hypot(F.x - K.x, F.z - K.z) || 1e-4, nh = Math.sqrt(Math.max(1e-6, L * L - dy * dy));
    pointW(B[S + 'Leg'], B[S + 'Foot'], crD.set((F.x - K.x) / hl * nh, dy, (F.z - K.z) / hl * nh).normalize()); } }
function crawlPose(m) {
  if (crawlRec()) { if (m.dv || m.gu) crawlMovePose(m); else if (m.cr && m.cr.rec) { recPose(m, 'crawl', m.cr.t, 1, true); crawlFeetDown(m); } return; }
  const B = m.B, K = CRAWL, sc = m.o.scale.y || 1, sy = Math.sin(m.yaw), cy = Math.cos(m.yaw), gy = m.o.position.y - K.y * sc, N = s => s > 0 ? 'Right' : 'Left';
  const spot = (v, bone, f, r, u) => { v.setFromMatrixPosition(bone.matrixWorld); v.x += sy * f - cy * r; v.z += cy * f + sy * r; v.y = gy + u; return v; };   // a place on the ground given from a joint: so far ahead of it, so far to his right
  for (const [a, b, e] of [[B.Spine, B.Spine1, 0.35], [B.Spine1, B.Spine2, 0.8], [B.Spine2, B.Neck, 1.15]]) { const an = K.arch * e; crD.set(sy * Math.cos(an), Math.sin(an), cy * Math.cos(an)); pointW(a, b, crD); }   // his back bends up from the hips, so his belly and legs lie on the ground and his chest is clear of it
  point(m, B.Neck, B.Head, 0, 0.86, 0.5);   // head up: he looks where he is going
  const stride = (K.ahead - K.back) * sc, leg = crS.setFromMatrixPosition(B.LeftUpLeg.matrixWorld).distanceTo(crT.setFromMatrixPosition(B.LeftLeg.matrixWorld)) + crT.distanceTo(crK.setFromMatrixPosition(B.LeftFoot.matrixWorld)), fin = -(leg * 0.95 - stride);   // where a foot is put down, behind its hip: so that the leg is all but straight when that foot is let go
  let c = m.cr, d = 0;
  if (c) { crS.setFromMatrixPosition(B[N(c.P) + 'Arm'].matrixWorld); d = (c.hx - crS.x) * sy + (c.hz - crS.z) * cy; if (d > K.ahead * sc + 0.25 || d < K.back * sc - 0.25 || Math.abs((c.hx - crS.x) * cy - (c.hz - crS.z) * sy) > 0.6) c = null; }   // (put somewhere else in one go: start afresh)
  if (!c) { const P = hash(m.i, 71) < 0.5 ? 1 : -1, u = hash(m.i, 73); c = m.cr = { P, th: 0 }; d = (K.ahead - (K.ahead - K.back) * u) * sc;   // each man starts at his own place in the stroke
    spot(crT, B[N(P) + 'Arm'], d, P * K.out * sc, 0); c.hx = crT.x; c.hz = crT.z; spot(crT, B[N(-P) + 'UpLeg'], fin - stride * u, -P * K.footOut * sc, 0); c.fx = crT.x; c.fz = crT.z; }
  else if (d < K.back * sc) { const P = c.P = -c.P; d = K.ahead * sc;   // the hand that was carried forward goes down and takes over, and with it the foot of the other leg
    spot(crT, B[N(P) + 'Arm'], d, P * K.out * sc, 0); c.hx = crT.x; c.hz = crT.z; spot(crT, B[N(-P) + 'UpLeg'], fin, -P * K.footOut * sc, 0); c.fx = crT.x; c.fz = crT.z; }
  const P = c.P, pr = clamp((K.ahead * sc - d) / stride, 0, 1), e = pr * pr * (3 - 2 * pr), up = Math.sin(Math.PI * pr); c.th = (P > 0 ? pr : 1 + pr) * Math.PI;
  const pole = (s, u, f) => crK.set(-cy * s + sy * f, u, sy * s + cy * f);
  // the hand that is down, and the one being carried forward (it leaves from under its shoulder, is lifted clear and goes down ahead)
  reach(B[N(P) + 'Arm'], B[N(P) + 'ForeArm'], B[N(P) + 'Hand'], crT.set(c.hx, gy + K.wrist * sc, c.hz), pole(P, -0.3, -0.25));
  reach(B[N(-P) + 'Arm'], B[N(-P) + 'ForeArm'], B[N(-P) + 'Hand'], spot(crT, B[N(-P) + 'Arm'], (K.back + (K.ahead - K.back) * e) * sc, -P * K.out * sc * (1 + 0.3 * up), (K.wrist + K.lift * up) * sc), pole(-P, -0.3 + 0.5 * up, -0.25));
  // the foot that is down pushes; the other leg is drawn up, knee out, its foot dragged forward along the ground
  reach(B[N(-P) + 'UpLeg'], B[N(-P) + 'Leg'], B[N(-P) + 'Foot'], crT.set(c.fx, gy + K.ankle * sc, c.fz), pole(-P, -0.1, 0.2));
  reach(B[N(P) + 'UpLeg'], B[N(P) + 'Leg'], B[N(P) + 'Foot'], spot(crT, B[N(P) + 'UpLeg'], fin - stride * (1 - e), P * K.footOut * sc, (K.ankle + 0.02 * up) * sc), pole(P, -0.1, 0.2));
  for (const s of [-1, 1]) { const hd = B[N(s) + 'Hand'], fg = B[N(s) + 'HandMiddle1'] || B[N(s) + 'HandIndex1'], ft = B[N(s) + 'Foot'], toe = B[N(s) + 'ToeBase'];
    if (hd && fg) pointW(hd, fg, pole(-s * 0.3, s === P ? -0.04 : 0.02, 0.95).normalize());   /* his hands flat, fingers ahead and a little in */
    if (ft && toe) pointW(ft, toe, pole(s * 0.45, -0.1, -0.9).normalize()); }   /* his feet laid back along the ground, toes turned out */
}

// --- the running jump. Troy, 26 Dec: "Well they need a running jump period no?" and "All of these animations should be in the characters not just for the obstacle training".
// So these moves are the MAN's, not the course's. Any man told to crawl anywhere dives into it if he came at a run and gets up out of it when he is done (crawlGate, above, goes by
// what he is doing, not where he is). And any running man can jump: whatever needs him to clear something calls manJump(m) a little short of it (jumpLead(m) metres short puts the
// top of his jump over it). The hurdles on the course are only the first thing to ask.
// The jump is Mixamo's "Running Jump" (jumping from a sprint), under a second, and like the crawl it is tied to the ground he covers: he is as far through it as he has come since
// he took off, so it fits whatever pace he is running at. `jumpHigh` (Mixamo's "Jump", a leap twice as high) is in the recordings and not used.
const RJUMP = { rise: 0.6,   /* metres his hips go up over a log of the course: at 0.5 the toe of a boot passed 3 cm under the top of the log, at 0.6 it is clear */ pre: 0.1, off: 0, land: 0.63,   /* the recording: he is off the ground from its first frame until 0.63 s (found from how the hips move: fastest up at the start, fastest down at 0.57 s, level from 0.67) */
  hang: 0.5, out: 0.12, pace: 4.9, clip: 'jump', hurdles: [61, 69, 77] };
// Troy, 26 Dec, of the first version (twice the recorded height in the recorded time, and played a third too fast): "shouldn't jumping be leaping off one foot? Then land on the
// opposite while continue to run? Right now the legs just keep moving ... it's not obeying the laws of physics it almost looks like they are sorta floating when jumping".
// So now: a jump is so high (rise), and from that alone comes how long he is in the air, by gravity (0.64 s for half a metre), and his hips follow the arc a thrown thing follows.
// The recording's own time in the air (0.6 s for the 0.48 m its man rose) is laid on to that, so his legs do in the air what the man recorded did, at the pace he did it. He is
// brought into the take-off over a tenth of a second before he leaves the ground, and lands into the recording's own first strides. What gets him over a log is no longer extra
// height but his legs: in the middle of the jump neither foot hangs lower than half a metre under his hips, so his knees come up (measured: at the recorded height a foot trailed
// a metre under him and went through the log).
const canJump = () => REC && REC.c[RJUMP.clip];
const jumpAir = rise => 2 * Math.sqrt(2 * rise / 9.81);
const jumpLead = (m, rise) => (m.speed || 6.4) * (RJUMP.pre + jumpAir((rise || RJUMP.rise) * (m.o.scale.y || 1)) / 2);   // how far short of a thing he must start for the top of his jump to be over it
function manJump(m, rise) { if (canJump() && !m.jp && !m.dv && !m.gu && m.mode === 'run') { const h = (rise || RJUMP.rise) * (m.o.scale.y || 1); m.jp = { t: 0, h, T: jumpAir(h) }; } }
function jumpGate(m, dt, px) { if (!canJump()) return;
  if (m.mode === 'run' && inLane(m) && m.x > px && m.x - px < 1) { const lead = jumpLead(m, RJUMP.rise); for (const h of RJUMP.hurdles) if (px < h - lead && m.x >= h - lead) manJump(m, RJUMP.rise); }   // the course: a hurdle is coming
  const J = m.jp; if (!J) return; J.t += dt; const c = REC.c[RJUMP.clip], after = (c.dur - RJUMP.land) / ((m.speed || RJUMP.pace) / RJUMP.pace);
  if (J.t >= RJUMP.pre + J.T + after || m.mode !== 'run') m.jp = null; }
function jumpAt(m) { const J = m.jp, c = REC.c[RJUMP.clip], s = (J.t - RJUMP.pre) / J.T;   // where he is in it: s, how far through his time in the air (under 0 before, over 1 after); tau, the moment of the recording; w, how much of the recording is on him
  if (s <= 0) return { s: 0, air: false, tau: RJUMP.off, w: smooth(0, RJUMP.pre, J.t) };
  if (s < 1) return { s, air: true, tau: lerp(RJUMP.off, RJUMP.land, s), w: 1 };
  const tau = RJUMP.land + (J.t - RJUMP.pre - J.T) * ((m.speed || RJUMP.pace) / RJUMP.pace); return { s: 1, air: false, tau, w: 1 - smooth(c.dur - RJUMP.out, c.dur, tau) }; }
function jumpUp(m) { const a = jumpAt(m); return a.air ? m.jp.h * 4 * a.s * (1 - a.s) : 0; }
function jumpPose(m) { const a = jumpAt(m), B = m.B; recPose(m, RJUMP.clip, a.tau, a.w, false); if (!a.air) return;
  m.o.updateMatrixWorld(true); const sc = m.o.scale.y || 1, wT = smooth(0.08, 0.42, a.s) * (1 - smooth(0.58, 0.92, a.s)), low = crS.setFromMatrixPosition(B.Hips.matrixWorld).y - RJUMP.hang * sc, sy = Math.sin(m.yaw), cy = Math.cos(m.yaw);
  for (const S of ['Left', 'Right']) { crT.setFromMatrixPosition(B[S + 'Foot'].matrixWorld); if (crT.y < low) { const y0 = crT.y; crT.y = lerp(crT.y, low, wT); reach(B[S + 'UpLeg'], B[S + 'Leg'], B[S + 'Foot'], crT, crK.set(sy, 0.25, cy)); if (RJUMP.dbg) { m.o.updateMatrixWorld(true); RJUMP.dbg.push([S[0], +a.s.toFixed(2), +wT.toFixed(2), +low.toFixed(2), +y0.toFixed(2), +crT.y.toFixed(2), +crS.setFromMatrixPosition(B[S + 'Foot'].matrixWorld).y.toFixed(2)]); } } } }

// --- ankles. A jump boot is one stiff piece, laced up the shin, and it is fastened whole to the FOOT bone ("Make each boot one rigid piece"). So when an ankle bends far, the leg
// of the boot swings away from the shin it is laced round and the boot looks broken off the leg. Troy, 27 Dec, of a crawling man and of a man pushing off into a jump:
// "The issue is the boot is disconnected from the leg or something". Recorded movement bends ankles much further than our walk and run do (a foot pointed back in a crawl, a
// toe pushed off in a leap). So no ankle of any man may be more than ANKLE_MAX from the way it sits when he stands: anything past that is given up, and the boot stays on the leg.
const ANKLE_MAX = 0.5, ankM = new THREE.Matrix4(), ankQ = new THREE.Quaternion(), ankP = new THREE.Vector3(), ankS = new THREE.Vector3();
function ankleRest(m) { const sk = m.mesh && m.mesh.skeleton, out = {}; if (!sk) return null;   // how each foot sits on its shin in the figure as it was made
  for (const S of ['Left', 'Right']) { const f = m.B[S + 'Foot'], i = f ? sk.bones.indexOf(f) : -1, p = f ? sk.bones.indexOf(f.parent) : -1; if (i < 0 || p < 0) return null; ankM.copy(sk.boneInverses[i]).invert().premultiply(sk.boneInverses[p]); const q = new THREE.Quaternion(); ankM.decompose(ankP, q, ankS); out[S] = q; } return out; }
function ankleClamp(m) { const R = m.ankR === undefined ? (m.ankR = ankleRest(m)) : m.ankR; if (!R) return;
  for (const S of ['Left', 'Right']) { const f = m.B[S + 'Foot'], a = R[S].angleTo(f.quaternion); if (a > ANKLE_MAX) f.quaternion.copy(ankQ.copy(R[S]).slerp(f.quaternion, ANKLE_MAX / a)); } }

// --- turning on the spot. A man standing easy who has to face another way used to be spun round like a figure on a turntable, his feet sliding. Now, for a turn of more than
// TURN.min, he steps round: Mixamo's "Left Turn 90" / "Right Turn 90" (a quarter turn in two steps, just under a second). The recording does the turning itself, in his hips,
// so while it plays the way he is SHOWN facing is held where it was, and it is let go to the new heading only as the recording is taken off him at the end: the two cancel, and
// he ends facing the new way, standing. A turn that is not a quarter turn has the difference spread evenly through it; more than TURN.two is taken as two turns.
// Only for a man standing easy and near enough to be posed: men in ranks face about together by the drill, which this is not (to do), and a far man still pivots.
const TURN = { min: 0.7, two: 2.4, rec: Math.PI / 2, rate: 1.2, in: 0.1, out: 0.16, sign: 1 };   // sign: which of the two recordings turns our man which way (found by measuring: tests/run.sh turn)
const canTurn = () => REC && REC.c.turnL && REC.c.turnR;
function turnStep(m, dt, md, moving) {   // called from shownStep: true while a turn is in hand or waiting, and then it has set which way he is shown facing
  let T = m.tn; const easy = (md === 'hips' || (md === 'stand' && m.easy)) && !m.aim && !(m.sitK > 0), ok = easy && !moving && m.nr && !m.jp && canTurn();
  if (T && !ok) { m.ys = T.from + T.d * clamp(T.t / T.dur, 0, 1); m.tn = T = null; }   // he was sent off, sat down, or went out of sight: let it go where it had got to
  if (!T) { if (!ok || m.sal) return false;   /* (a man at the salute finishes it first: he pivots, as before) */ const need = wrapA(m.yaw - m.ys); if (Math.abs(need) < TURN.min) return false;
    if (!(m.vs < 0.3)) return true;   // still coming to rest from a walk: he keeps facing the way he came until he has stopped, and then steps round (he used to be spun as he slowed)
    const d = Math.abs(need) > TURN.two ? need / 2 : need, clip = (d > 0) === (TURN.sign > 0) ? 'turnL' : 'turnR'; T = m.tn = { t: 0, from: m.ys, d, clip, dur: REC.c[clip].dur, rec: Math.sign(d) * TURN.rec }; }
  T.t += dt * TURN.rate; if (T.t >= T.dur) { m.ys = T.from + T.d; m.tn = null; return true; }
  m.ys = T.from + (T.d - T.rec) * (T.t / T.dur) + T.rec * smooth(T.dur - TURN.out, T.dur, T.t); return true; }
function turnPose(m) { const T = m.tn; recPose(m, T.clip, T.t, smooth(0, TURN.in, T.t) * (1 - smooth(T.dur - TURN.out, T.dur, T.t)), false); }

// --- starting to walk. A standing man told to walk was at full walking pace within a fifth of a second, legs already mid-stride. Now he steps off: Mixamo's "Start Walking",
// from the moment the first foot (the right) comes off the ground to the moment the second step is on its way: his weight goes over, he takes one step, and by the next he is walking.
// For that long (three quarters of a second) he is SHOWN going forward exactly as far as the recording's hips go, so his feet do not slide; the place his orders have him at gets
// about half a metre ahead of him meanwhile, and he makes it up over the next few seconds at a slightly brisker walk (SW.catch). The recording is handed to the walk in step: the
// walk is set to the moment in its cycle with the same foot forward (measured: tests/run.sh feet). He starts from whatever way he was standing: his last pose is eased into the recording.
// Only for a man near enough to matter (SW.near) who goes from standing to a walk: not the march (ranks step off together, by the drill), not a run.
const SW = { back: 0.095, t0: 0.5, t1: 1.45, fade: 0.3, rate: 1.25, in: 0.22, walkAt: 0.77, catch: 1.3, more: 0.5, near: 40 }, swQ = new THREE.Quaternion();
function startStep(m, dt, md, lift) {   // called from shownStep: true while he is stepping off or making up the ground, and then it has put him where he is shown
  let S = m.sw; if (S && (md !== 'walk' || m.sitK > 0 || m.jp || m.dv || m.gu)) m.sw = S = null;
  if (!S && !m.cu) { if (!(md === 'walk' && (m.pmd === 'stand' || m.pmd === 'hips') && m.nr && REC && REC.c.startWalk && m.vs < 0.4 && !m.aim && !m.tn && !m.sal)) return false;
    const bl = m.rb || (m.rb = REC.bones.map(n => m.B[n])); S = m.sw = { t: SW.t0, k: 0, q: bl.map(b => b ? b.quaternion.clone() : null), hx: m.B.Hips.position.x, hz: m.B.Hips.position.z, set: false }; }
  const ease = 1 - Math.exp(-dt * 10), turn = 6.5 * dt; m.ys += clamp(wrapA(m.yaw - m.ys), -turn, turn); m.ls += (lift - m.ls) * ease;
  if (S) { const c = REC.c.startWalk, sc = m.o.scale.y || 1, was = S.t; S.t = Math.min(SW.t1, S.t + dt * SW.rate); S.k += dt;
    const dd = Math.abs(recHat(c, S.t, 2) - recHat(c, was, 2)) * sc; m.xs += Math.sin(m.ys) * dd; m.zs += Math.cos(m.ys) * dd; m.vs = dd / dt;
    if (!S.set && S.t >= SW.t1 - SW.fade) { S.set = true; if (LOCO.on) m.lp = SW.walkAt / trooper.clips.Walk.duration - LOCO.at.Walk; else m.acts.Walk.time = SW.walkAt; }   // the walk picks up with the same foot forward
    if (S.t >= SW.t1) { m.sw = null; m.cu = { v: m.vs = Math.abs(recHat(c, SW.t1, 2) - recHat(c, SW.t1 - 0.1, 2)) * 10 * sc * SW.rate }; } return true; }   /* (the pace he had reached, not the part-frame the recording ended on) */
  const C = m.cu; if (md !== 'walk') { m.cu = null; return false; }
  const dx = m.x - m.xs, dz = m.z - m.zs, d = Math.hypot(dx, dz); if (d <= m.speed * 0.1 + 0.02) { m.cu = null; return false; }   // he is as close behind his orders as a walking man always is: done
  C.v += (Math.min(m.speed * SW.catch, m.speed + SW.more) - C.v) * (1 - Math.exp(-dt * 3)); const st = Math.min(d, C.v * dt); m.xs += dx / d * st; m.zs += dz / d * st; m.vs = C.v; return true; }
function startPose(m) { const S = m.sw, B = m.B, c = REC.c.startWalk, o = m.o, sc = o.scale.y || 1, w = 1 - smooth(SW.t1 - SW.fade, SW.t1, S.t);
  recPose(m, 'startWalk', S.t, w, false);
  { const up = SW.back * (1 - smooth(SW.t0, 1.0, S.t)) * w; if (B.Spine) B.Spine.rotateX(up * 0.5); if (B.Spine1) B.Spine1.rotateX(up * 0.5); }   // the man recorded stood leaning back six degrees, a slouch ours do not have: taken out while it lasts (measured: FL_LEAN=1 tests/run.sh feet)
  if (S.k < SW.in) { const k = smooth(0, SW.in, S.k), bl = m.rb; for (let j = 0; j < bl.length; j++) if (bl[j] && S.q[j]) bl[j].quaternion.copy(swQ.copy(S.q[j]).slerp(bl[j].quaternion, k)); }   // from the way he was standing
  B.Hips.position.x = lerp(B.Hips.position.x, S.hx, w); B.Hips.position.z = lerp(B.Hips.position.z, S.hz, w);   // the walk underneath sways and bobs to its own step, not this one: his hips go as recorded
  o.position.y += (recHat(c, S.t, 1) * sc - (B.Hips.matrixWorld.elements[13] - o.position.y)) * w; }
