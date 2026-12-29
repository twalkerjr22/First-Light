// ---------- kneeling and lying to shoot ----------
// 29 Dec. In the combat arena a man came up from behind a waist-high wall and fired standing upright. Troy: "Ok go ahead" (to kneeling and lying with a rifle, for every man),
// and of the arena: "the other chat will need these for combat no?" So these are the man's own moves, like the crawl and the jump: nothing here knows about a place.
// Looked up first. The Army's kneeling position for the M1 (FM 23-5; the Marine Corps' marksmanship sheet NAVMC 2550 gives it point by point): the right leg from knee to toe on the
// ground with most of the weight on it, the left foot flat and pointed at the target, the left elbow under the rifle and resting on, a little over, the left knee. Prone: flat, the
// elbows under and beside the rifle, legs apart.
// Mixamo first, by his rule. Its recordings (downloaded 26 Dec at his yes to each): Rifle Stand To Kneel, Rifle Kneel Idle, Rifle Kneel To Stand, Rifle Kneel To Prone,
// Rifle Prone To Kneel, Prone Idle, Prone Firing Rifle, Prone Reloading, Rifle Prone Hit Reaction, Prone Death. There is none of a shot fired kneeling: the kick is made here.
//   stanceTo(m, 'kneel' | 'prone' | 'stand')   tell him; he goes by way of the knee to the ground and back
//   stanceStep(m, dt)                          every frame while m.sn is set: plays what he is doing; true once he is there with his rifle on the line (or standing again, and then m.sn is gone)
//   stanceFire(m)                              a shot from where he is: the kick of it (the sound, the flash and what the bullet does are whoever's asked for the shot)
//   stanceReload(m)                          a fresh clip. Lying it is the recording (his right hand goes for the clip while the left keeps the rifle); kneeling he takes it down from his shoulder for as long and brings it back up
//   stanceHit(m)                             a hit that does not put him out: lying, the recorded flinch; kneeling, a jolt
//   (killed while down, he dies where he is: killMan asks stanceDead)
//   m.sn.pitch                                 radians his rifle is raised or lowered from level, if he aims up or down a slope
const STANCE = { on: !!(REC && REC.c.rifKneel && REC.c.rifKneelDn && REC.c.rifKneelUp && REC.c.rifKneelProne && REC.c.rifProneKneel && REC.c.rifProne && REC.c.rifProneFire),
  rate: { rifKneelDn: 1.3, rifKneelUp: 1.2, rifKneelProne: 1.35, rifProneKneel: 1.3 },   /* how fast each way between is played against how it was recorded */
  loadRate: 1.5, loadKneel: 2.8, hitKneel: 0.5,   /* the lying reload is played half as fast again as recorded (it is 6.4 s); seconds a kneeling man has his rifle down to reload; seconds a kneeling man's jolt lasts */
  aimIn: 0.4, line: 1, kick: 0.16, back: 0.028, up: 0.03,   /* seconds to bring the rifle on to the line; how much of the way to the true line it is brought; a shot's kick: how long, how far back, how far the muzzle lifts (radians) */
  pose: { kneel: { tw: 0.2, lean: 0.2, fwd: 0.56, in: 0.04, up: 0.075, fz: 0.1 }, prone: { tw: 0.06, lean: 0, fwd: 0.47, in: 0.04, up: 0.02, skew: 0.785, fz: 0.1 } },   /* settled and aiming: how far his trunk turns to lead with the left shoulder, how far he leans down over the knee, and where the rifle's middle lies from his right shoulder joint; skew: lying, his body is at an angle to the line of aim, legs away to the left (the wartime position: 45 degrees. The man recorded lies straight behind his rifle, which is how it is taught now); fz: his left hand comes back along the wood toward the balance, so the elbow can go under the rifle. Measured kneeling: the back of his left arm lies on his left knee with the elbow 14 cm past it */
  floor: 0.06,   /* lying, the middle of an elbow is this far off the ground: resting on it, not in it */
  one: [0.05, 0.2, 0.8, 0.95],   /* going to the ground and coming up off it: the share of the way through at which his left hand leaves the rifle, has left it, comes back, is back */
  el: { kneel: { R: [0.9, -0.5, -0.2], L: [-0.25, -1, 0.1] },   /* (17:05, of the elbow 8 cm above the shoulder joint: "Almost there. I think the elbow should be down a bit more". It is 3 cm below the joint now: level with the underside of the shoulder) */   /* (29 Dec; Troy, circling the kneeling man's right arm: "What's up with this elbow??"; of a first answer, the elbow hung down: "still has the same issue"; "Research what it suppose to look like". The wartime rule (The Ordnance Soldier's Guide, Aberdeen): "Right elbow above or at the height of the shoulder"; "Left arm well under the rifle, resting on left knee cap, point of elbow beyond the knee cap". And what made it a lump whichever way it pointed: the butt was put AT the shoulder joint, which is 9 cm inside the shoulder, so the hand was 25 cm from the joint and the arm folded to 65 degrees, forearm lying on upper arm. The butt is now against the front of the shoulder (fwd 0.56): the arm opens to about a right angle, upper arm out to his right at shoulder height, forearm in to the grip) */ prone: { R: [0.25, -0.95, -0.2], L: [-0.3, -0.9, 0.3] } } };   /* which way each elbow goes: to his right, up, forward as he faces */
const ST_WAY = { stand: { kneel: 'rifKneelDn', prone: 'rifKneelDn' }, kneel: { stand: 'rifKneelUp', prone: 'rifKneelProne' }, prone: { kneel: 'rifProneKneel', stand: 'rifProneKneel' } },
  ST_END = { rifKneelDn: 'kneel', rifKneelUp: 'stand', rifKneelProne: 'prone', rifProneKneel: 'kneel' }, ST_IDLE = { kneel: 'rifKneel', prone: 'rifProne' };
function stanceTo(m, want) { if (!STANCE.on) return false; const S = m.sn || (m.sn = { at: 'stand', way: null, t: 0, ox: 0, oz: 0, it: hash(m.i ?? 0, 71) * 3, shot: -1, load: -1, hit: -1, aim: 0, pitch: 0 }); S.want = want; return true; }
const stanceDown = m => m.sn && !m.sn.way && m.sn.at !== 'stand';
function stanceFire(m) { if (stanceDown(m) && m.sn.load < 0) m.sn.shot = 0; }
function stanceReload(m) { if (stanceDown(m) && m.sn.load < 0) { m.sn.load = 0; m.sn.shot = -1; } }
function stanceHit(m) { if (stanceDown(m)) { m.sn.hit = 0; m.sn.shot = -1; } }
function stanceDead(m) { const S = m.sn; if (!S || (S.at === 'stand' && !S.way) || !REC.c.rifProneDie) return; m.dead = 'rifProneDie'; const lying = S.at === 'prone' && !S.way; m.deadO = { x: S.ox, z: S.oz, sk: lying ? S.sk || 0 : 0 }; if (!lying) m.deadPre = ['rifKneelProne', 2.3]; m.sn = null; }
function stanceOff(m) { m.sn = null; if (m.mode === 'act') { m.mode = 'stand'; m.ac = null; } }
// The recordings carry his hips a little way as he goes down and comes up (a foot forward to kneel). That is kept beside him while he is down and given to the camp's own place for him when he stands.
function stanceFold(m) { const S = m.sn, sc = m.o.scale.y || 1, yw = m.o.rotation.y - Math.PI, cy = Math.cos(yw), sy = Math.sin(yw), hx = S.ox * CRAWL.recSx * sc, hz = S.oz * CRAWL.recSz * sc; m.x += cy * hx - sy * hz; m.z += -sy * hx - cy * hz; S.ox = S.oz = 0; }
function stanceStep(m, dt) { const S = m.sn; if (!S) return true; const C = REC.c;
  if (!S.way && S.at !== S.want) { S.way = ST_WAY[S.at][S.want]; S.t = 0; S.shot = S.load = S.hit = -1; }
  if (S.way) { const c = C[S.way]; S.t += dt * (STANCE.rate[S.way] || 1); S.aim = Math.max(0, S.aim - dt / STANCE.aimIn);
    if (S.t >= c.dur) { const e = (c.n - 1) * 3; S.ox += c.h[e] - c.h[0]; S.oz += c.h[e + 2] - c.h[2]; S.at = ST_END[S.way]; S.way = null; S.t = 0; if (S.at === 'stand') { stanceFold(m); if (S.want === 'stand') { stanceOff(m); return true; } } return stanceStep(m, 0); }
    actDo(m, S.way, Math.min(S.t, c.dur - 0.002), { once: true, x: S.ox, z: S.oz, rifle: true, after: rifleAimed, pose: stancePose }); return false; }
  if (S.at === 'stand') { stanceOff(m); return true; }
  const prone = S.at === 'prone', o = { x: S.ox, z: S.oz, rifle: true, after: rifleAimed, pose: stancePose }; S.it += dt; if (S.shot >= 0) S.shot += dt;
  if (S.hit >= 0) { S.hit += dt; if (S.hit >= (prone ? C.rifProneHit.dur - 0.03 : STANCE.hitKneel)) S.hit = -1; }
  if (S.load >= 0) { S.load += dt; if (S.load >= (prone ? C.rifProneLoad.dur / STANCE.loadRate - 0.03 : STANCE.loadKneel)) S.load = -1; }
  const down = !prone && S.load >= 0 && S.load < STANCE.loadKneel - STANCE.aimIn; S.aim = clamp(S.aim + (down ? -1 : 1) * dt / STANCE.aimIn, 0, 1);   /* (kneeling, he takes it down out of his shoulder to reload) */
  const fire = prone && S.shot >= 0 && S.shot < C.rifProneFire.dur - 0.03;   /* (lying, the shot is recorded: his whole body takes it) */
  if (prone && S.hit >= 0) actDo(m, 'rifProneHit', S.hit, { ...o, once: true }); else if (prone && S.load >= 0) actDo(m, 'rifProneLoad', S.load * STANCE.loadRate, { ...o, once: true }); else actDo(m, fire ? 'rifProneFire' : ST_IDLE[S.at], fire ? S.shot : S.it, { ...o, once: fire });
  return S.aim >= 1 && S.load < 0 && S.hit < 0; }
const stanceKickK = m => { const S = m.sn; return S && S.shot >= 0 && S.shot < STANCE.kick ? Math.sin(Math.PI * Math.min(1, S.shot / STANCE.kick + 0.25)) : 0; };   // the kick: at once, then gone
// Down and settled, he brings the rifle up. The recordings hold it low across the chest with the head up, which is a man waiting, not a man aiming. So, as for the standing shot
// (09-men.js): his trunk turns to put the left shoulder forward, and kneeling he leans down over his left knee until the elbow can rest on it; his face stays on the target.
const snS = new THREE.Vector3(), snT = new THREE.Vector3(), snQ = new THREE.Quaternion(), snQ2 = new THREE.Quaternion(), snW = new THREE.Quaternion(), snU = new THREE.Vector3(0, 1, 0);
function stancePose(m) { const S = m.sn, B = m.B; if (!S) return; S.sk = 0; const k = smooth(0, 1, S.aim), at = S.way ? '' : S.at, kk = stanceKickK(m), spine = [B.Spine, B.Spine1, B.Spine2].filter(Boolean); if (!k || !spine.length) return;
  const A = STANCE.pose[at] || STANCE.pose.kneel; S.sk = (A.skew || 0) * k; m.o.rotation.y -= S.sk; m.o.updateMatrixWorld(true); const yw = m.o.rotation.y - Math.PI + S.sk, s = Math.sin(yw), c = Math.cos(yw); let sg = 1;
  for (const b of spine) b.rotateY(A.tw * k); spine[0].updateMatrixWorld(true); snS.setFromMatrixPosition(B.LeftArm.matrixWorld); snT.setFromMatrixPosition(B.RightArm.matrixWorld);
  if ((snS.x - snT.x) * s + (snS.z - snT.z) * c < 0) { sg = -1; for (const b of spine) b.rotateY(-2 * A.tw * k); }   /* (whichever way round this skeleton turns: the left shoulder goes forward) */
  const jolt = at === 'kneel' && S.hit >= 0 ? Math.sin(Math.PI * Math.min(1, S.hit / STANCE.hitKneel)) : 0; for (const b of spine) b.rotateX((A.lean / spine.length - (at === 'kneel' ? 0.03 * kk + 0.09 * jolt : 0)) * k);
  if (B.Neck) { B.Neck.rotateY(-sg * A.tw * 1.5 * k * 0.5); B.Neck.rotateX(-A.lean * 0.45 * k); } if (B.Head) { B.Head.rotateY(-sg * A.tw * 1.5 * k * 0.5); B.Head.rotateX(-A.lean * 0.35 * k + 0.03 * kk); } spine[0].updateMatrixWorld(true);
  if (S.sk) for (const b of [B.Neck, B.Head]) if (b) { b.parent.getWorldQuaternion(snQ); snW.setFromAxisAngle(snU, S.sk * 0.5); b.quaternion.premultiply(snQ2.copy(snQ).invert().multiply(snW).multiply(snQ)); b.parent.updateMatrixWorld(true); } }   /* (his head is turned back on to the line, about the upright, however he lies) */
// His rifle. Going down and coming up it is in the hands the recording gives him: the small of the stock in his right palm, laid along the line to his left. Settled, it comes up
// into his right shoulder and on to the true line, the way he faces, so that what he aims at is what the muzzle points at. Both hands are then laid on it as for every other hold.
const snR = new THREE.Vector3(), snL = new THREE.Vector3(), snA = new THREE.Vector3(), snP = new THREE.Vector3();
function rifleAimed(m) { const S = m.sn, sc = m.o.scale.y || 1, at = S ? (S.way ? 'kneel' : S.at) : 'kneel', kk = stanceKickK(m), A = STANCE.pose[at] || STANCE.pose.kneel, yw = m.o.rotation.y - Math.PI + (S && S.sk || 0), s = Math.sin(yw), c = Math.cos(yw);
  // (between the knee and the ground his left hand goes down to take his weight, and the right has the rifle by itself, muzzle forward and clear of the dirt. Laid from palm to palm there it stood on end under him.)
  const u = S && S.way ? S.t / REC.c[S.way].dur : 0, one = S && S.way && /Prone/.test(S.way) ? smooth(STANCE.one[0], STANCE.one[1], u) * (1 - smooth(STANCE.one[2], STANCE.one[3], u)) : 0;
  const lu = S && S.at === 'prone' && !S.way && S.load >= 0 && !(S.hit >= 0) ? S.load * STANCE.loadRate / REC.c.rifProneLoad.dur : -1, oneL = lu > 0.05 && lu < 0.95;   /* (reloading on the ground, the left hand keeps the rifle where it is and the right is the recording's: to the belt, to the receiver) */
  rifleAt(m, 'sn', (p, d) => { palmAt(m, 'Right', snR); palmAt(m, 'Left', snL); d.copy(snL).sub(snR).normalize(); if (one > 0) { snA.set(s * 0.97 - c * 0.12, 0.2, c * 0.97 + s * 0.12); d.lerp(snA, one).normalize(); }
    p.copy(snR).addScaledVector(d, SMALL.z); const k = S ? smooth(0, 1, S.aim) * STANCE.line : 0; if (k <= 0) return;
    const pt = (S.pitch || 0) + STANCE.up * kk; snA.set(s * Math.cos(pt), Math.sin(pt), c * Math.cos(pt)); d.lerp(snA, k).normalize();
    snT.setFromMatrixPosition(m.B.RightArm.matrixWorld); snP.set(snT.x + (s * A.fwd + c * A.in) * sc, snT.y + A.up * sc, snT.z + (c * A.fwd - s * A.in) * sc).addScaledVector(snA, -STANCE.back * kk * sc); p.lerp(snP, k); });   /* (its middle, from where the butt sits: just inside and in front of the shoulder joint) */
  const k2 = S ? smooth(0, 1, S.aim) : 0, low = at === 'prone' || one > 0.5, E0 = STANCE.el[low ? 'prone' : 'kneel'], fz = lerp(FORE.z, A.fz ?? FORE.z, k2); if (!low) return gripRifle(m, E0, false, fz); const hands = one > 0.5 ? 'R' : oneL ? 'L' : false;
  // lying, his elbows go down to the ground and stop on it: each is sent straight down, and if that puts it in the dirt it is sent a little more out to the side until it rests
  const E = { R: [...E0.R], L: [...E0.L] }, gy = heightAt(m.x, m.z), fl = STANCE.floor * sc; for (let i = 0; i < 5; i++) { gripRifle(m, E, hands, fz); let ok = true; for (const [S2, n, d] of [['L', 'LeftForeArm', -0.22], ['R', 'RightForeArm', 0.22]]) { if ((hands === 'R' && S2 === 'L') || (hands === 'L' && S2 === 'R')) continue; snS.setFromMatrixPosition(m.B[n].matrixWorld); if (snS.y - gy < fl) { E[S2][0] += d; ok = false; } } if (ok) break; } }
