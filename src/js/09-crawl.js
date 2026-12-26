// --- the low crawl: a man on his belly under the wire.
// Troy, 26 Dec: "they look like they are swimming. And they are also just gliding on the ground and not even touching the ground they are in the air ... make the movement
// correlate with the arm and leg movement". Measured that day (tests/run.sh crawl): his trunk 14 cm clear of the ground, his legs 17, his arms 30; arms that waved out to the side on a
// clock of their own; and 2.7 m a second, which is a jog.
// Now: he lies on the ground, chest up off it on his arms. One hand is put down ahead of him and STAYS where it was put, in the world, while his body comes up to it; the foot of the
// other leg stays put the same way and that leg straightens behind him. When the hand is back under his shoulder the other hand, which has been carried forward meanwhile, goes down
// and takes over. So how fast his arms and legs go is how fast he is covering ground, and stopped, he is still. Nothing here runs on a clock.
const CRAWL = { pace: 1.0,   /* metres a second: a man hurrying on his belly, a hand put down five times in two seconds */ ahead: 0.38, back: -0.02,   /* how far ahead of his shoulder a hand goes down, and where it is when it comes up (for a man of standard height) */
  out: 0.19, lift: 0.08, footOut: 0.17, y: 0.15, tilt: 0.02, arch: 0.42, sway: 0.035, wrist: 0.035, ankle: 0.07, recPace: 0.6,   /* metres a second with the recording: the man recorded went a quarter of a metre a second, a creep; ours hurries at 2.4 times that */ recUp: 0, recSx: -1, recSz: 1 };   // recSx, recSz: which way the recording's sideways and forward run on our man (measured 26 Dec, FL_ONLY=signs tests/run.sh crawl: his elbows travel least with these)
const crS = new THREE.Vector3(), crT = new THREE.Vector3(), crK = new THREE.Vector3(), crD = new THREE.Vector3();
// With the recordings in (assets/clips.json), the crawl is a real man's: Mixamo's "Prone Forward", flat on his stomach, elbows on the ground, a knee drawn up, pulling himself along
// (Troy, 26 Dec: "Maybe you can find a crawl animation on Mixamo", and "We also need a low one without a rifle on his stomach"). His place in the recording is how far he has come,
// never the clock: the man recorded went CRAWL_REC.far metres in one turn of it, so ours is that far through it for every such stretch he covers, and he is moved on in the surges
// the recording has (a pull, a pause) so that an elbow that is down stays where it is. The hand-built crawl below is what a copy of the game without the recordings falls back to.
const crawlRec = () => REC && REC.c.crawl;
function crawlRecPlace(m, X, Z, YW, gy) { const c = REC.c.crawl, h = c.h, o = m.o, sc = o.scale.y || 1, e = (c.n - 1) * 3;
  if (c.far === undefined) { c.far = h[e + 2] - h[2]; let x = 0; for (let i = 0; i < c.n; i++) x += h[i * 3] / c.n; c.mx = x; }
  let S = m.cr; if (!S || !S.rec) S = m.cr = { rec: true, t: hash(m.i, 71) * c.dur, x: X, z: Z };
  const d = Math.hypot(X - S.x, Z - S.z); S.x = X; S.z = Z; if (d < 1) S.t += d / (Math.abs(c.far) * sc) * c.dur;
  const f = recAt(c, S.t, true), i0 = Math.floor(f), i1 = Math.min(c.n - 1, i0 + 1), a = f - i0, cy = Math.cos(YW), sy = Math.sin(YW);
  const hx = (lerp(h[i0 * 3], h[i1 * 3], a) - c.mx) * CRAWL.recSx * sc, hy = (lerp(h[i0 * 3 + 1], h[i1 * 3 + 1], a) - REC.stand) * sc, hz = (lerp(h[i0 * 3 + 2], h[i1 * 3 + 2], a) - h[2] - c.far * f / (c.n - 1)) * CRAWL.recSz * sc;   // to his left, up, back: how far the recording has him from where an even pace would
  o.rotation.set(0, YW + Math.PI, 0); o.position.set(X + cy * hx - sy * hz, gy + hy + CRAWL.recUp * sc, Z - sy * hx - cy * hz); }
function crawlPlace(m, X, Z, YW, gy) { if (crawlRec()) return crawlRecPlace(m, X, Z, YW, gy); const o = m.o, sc = o.scale.y || 1, c = m.cr;   // laid flat, his middle where the camp has him; he snakes a little from the feet as each arm pulls
  o.rotation.set(-Math.PI / 2 + CRAWL.tilt, YW + Math.PI, c ? CRAWL.sway * Math.sin(c.th) : 0); o.position.set(X - Math.sin(YW) * 0.92 * sc, gy + CRAWL.y * sc, Z - Math.cos(YW) * 0.92 * sc); }
function crawlPose(m) {
  if (crawlRec()) { if (m.cr && m.cr.rec) recPose(m, 'crawl', m.cr.t, 1, true); return; }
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
