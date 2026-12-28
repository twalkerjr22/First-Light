// ---------- a cigarette off duty, and a salute for the lieutenant ----------
// Both are recorded movement (see 08-recorded.js) laid over a standing man: the smoking clip (take one out, light it, a drag, flick it away) and the salute.
// Troy, 21 Dec: "guys can smoke cigarettes... randomly... that's what a lot of people around camp" did; never in ranks, at meals, on the range or on the run.
// Troy, 22 Dec: "we need to make sure we get the salute animation right."
const recMask = names => REC ? REC.bones.map(n => names.includes(n)) : null;
const REC_ARM_R = recMask(['RightShoulder', 'RightArm', 'RightForeArm', 'RightHand']), REC_ARMS = recMask(['RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand', 'Spine1', 'Spine2']),
  REC_UPPER = recMask(['Spine', 'Spine1', 'Spine2', 'Neck', 'Head', 'RightShoulder', 'RightArm', 'RightForeArm', 'RightHand', 'LeftShoulder', 'LeftArm', 'LeftForeArm', 'LeftHand']);
// Who smokes (Troy, 22 Dec: "not every soldier should smoke. Most should, and it should also be randomly"): about seven men in ten. Among the men whose types are written a few do not,
// to suit them (the kid, the stickler, the medic, the athlete); the rest are dealt. When a smoker has one is left to chance each time, so no two evenings look alike.
const SMOKERS = { 'Pvt. Avery': 0, 'Cpl. Dunne': 0, 'T/5 Pruitt': 0, 'Pvt. Lindqvist': 0, 'Capt. Rourke': 0, 'Pfc. Novak': 1, 'Pvt. Rudd': 1, 'Pvt. Oyler': 1, 'Pvt. Brennan': 1, 'Pfc. Marchetti': 1, 'Sgt. Whitlock': 1, 'Pvt. Hollis': 1, 'Pvt. Castellano': 1, 'Sgt. Hale': 1, 'S/Sgt. Tolliver': 1, 'Cpl. Baines': 1 };
const smokerOf = m => m.smk ?? (m.smk = m.name in SMOKERS ? !!SMOKERS[m.name] : hash(m.i, 31) < 0.7);
// moments in the smoking clip, in its own seconds: the cigarette is out of the pack, the match is at it, it is at his mouth, his hand is back down at his chest, he flicks it away, he is done
const SMK = { pack0: 0.9, out: 2.6, pack1: 4.7, lighter0: 5.2, flame0: 6.45, lit: 6.9, flame1: 7.6, lighter1: 8.5, mouth: 8.05, chest: 9.0, flick: 11.6, end: 12.8 };   // also: the pack is in his other hand from pack0 to pack1, the lighter from lighter0 to lighter1, its flame from flame0 to flame1
const PUFFS = []; let puffTex = null;
function puff(x, y, z, vx, vz, size = 1, life = 2.8) {   // a breath of smoke: a soft grey sprite that drifts, swells and thins
  if (!puffTex) puffTex = glowTex([[0, 'rgba(238,238,232,.7)'], [0.45, 'rgba(230,230,224,.3)'], [1, 'rgba(222,222,216,0)']]);
  let p = PUFFS.find(q => q.t <= 0); if (!p) { if (PUFFS.length >= 56) return; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, transparent: true, depthWrite: false })); scene.add(s); p = { s, t: 0 }; PUFFS.push(p); }
  Object.assign(p, { t: life, life, size, x, y, z, vx, vz }); p.s.visible = true;
}
function puffsStep(dt) { const dim = DAY.night ? 0.3 : 1; for (const p of PUFFS) if (p.t > 0) { p.t -= dt; const a = 1 - p.t / p.life; p.x += p.vx * dt * (1 - a); p.z += p.vz * dt * (1 - a); p.y += dt * (0.16 + 0.1 * a); p.s.position.set(p.x, p.y, p.z); p.s.scale.setScalar((0.07 + a * 0.34) * p.size); p.s.material.color.setScalar(dim); p.s.material.opacity = 0.78 * (1 - a) * Math.min(1, a * 9); if (p.t <= 0) p.s.visible = false; } }
const actV = new THREE.Vector3();
function breathe(m) { m.exh = 5; m.exhT = 0; }   // he lets the smoke out: a few puffs one after another from his mouth, drifting off ahead of him
function smokeAir(m, dt, lit, near) {   // the smoke itself: what he breathes out after a drag, and a thin thread rising off the lit end all the while (Troy, 22 Dec: "there's no cigarette. No smoke")
  if (m.exh > 0 && (m.exhT -= dt) <= 0 && m.B.Head) { m.exh--; m.exhT = 0.16; actV.setFromMatrixPosition(m.B.Head.matrixWorld); const sy = Math.sin(m.yaw), cy = Math.cos(m.yaw), j = (Math.random() - 0.5) * 0.3; puff(actV.x + sy * 0.15, actV.y + 0.065, actV.z + cy * 0.15, (sy + cy * j) * 0.55, (cy - sy * j) * 0.55, 1.5, 3.4); }
  if (lit && near && m.cig && (m.wispT = (m.wispT || 0) - dt) <= 0) { m.wispT = 0.45 + Math.random() * 0.3; m.cig.ember.getWorldPosition(actV); puff(actV.x, actV.y + 0.01, actV.z, (Math.random() - 0.5) * 0.06, (Math.random() - 0.5) * 0.06, 0.42, 2.2); }
}
function cigOf(m) { if (m.cig === undefined) { m.cig = cigMake(); if (m.cig && m.B.RightHand) m.B.RightHand.add(m.cig); else m.cig = null; } return m.cig; }
function cigShow(m, on, lit) { const c = cigOf(m); if (!c) return; c.visible = on; c.ember.visible = on && lit; }
// Bring the right hand to a place by his head: (hr, hu, hf) is the spot, measured from the joint at the top of his neck in his own terms (to his right, up, ahead); (dr, du, df) the way the hand
// points when it gets there; back is how far the wrist lies from the spot along the hand; k how far the move is taken. A recording was made on another body with another head, so a hand that
// must arrive somewhere (the brow in a salute, the mouth with a cigarette) is put there, not left where the recording leaves it (the same rule as hands on the mess table).
const actT = new THREE.Vector3(), actD = new THREE.Vector3(), actP = new THREE.Vector3(), actB = new THREE.Vector3(), actC = new THREE.Vector3(), actQ = new THREE.Quaternion(), actW = new THREE.Quaternion(), actPQ = new THREE.Quaternion(); let HAND_BACK = null;
function handTo(m, hr, hu, hf, dr, du, df, back, br, bu, bf, k, side = 'Right', pr = 0.9, pu = -0.25, pf = 0.1) {   // (pr, pu, pf): which way the elbow goes (out to the side for a salute; down for a hand at the mouth)
    // (br, bu, bf): which way the back of the hand faces when it is there (up for a salute's flat palm-down hand; away from his face with a cigarette)
  if (k < 0.01 || !m.B.Head) return; const B = m.B, c = Math.cos(m.yaw), s = Math.sin(m.yaw), sc = m.o.scale.y, W = (v, r, u, f) => v.set(-c * r + s * f, u, s * r + c * f), sg = side === 'Right' ? 1 : -1; m.o.updateMatrixWorld(true);
  W(actD, dr, du, df).normalize(); actT.setFromMatrixPosition(B.Head.matrixWorld).add(W(actP, hr, hu, hf).multiplyScalar(sc)).addScaledVector(actD, -back * sc); W(actP, pr * sg, pu, pf);
  const kw = POSE_W, hd = B[side + 'Hand']; POSE_W = k; reach(B[side + 'Arm'], B[side + 'ForeArm'], hd, actT, actP); const fg = B[side + 'HandMiddle1'] || B[side + 'HandIndex1']; if (fg) pointW(hd, fg, actD); POSE_W = kw;
  const H = HAND_AT[side]; if (H) { hd.getWorldQuaternion(actW); actB.copy(H.Z).applyQuaternion(actW); actB.addScaledVector(actD, -actB.dot(actD)).normalize(); W(actC, br, bu, bf); actC.addScaledVector(actD, -actC.dot(actD)).normalize();
    const ang = Math.atan2(actP.crossVectors(actB, actC).dot(actD), actB.dot(actC)); actQ.setFromAxisAngle(actD, ang * k); hd.parent.getWorldQuaternion(actPQ); hd.quaternion.copy(actPQ.invert().multiply(actQ).multiply(actW)); hd.updateMatrixWorld(true); }   // the hand turned about its own length until its back faces that way
}
const toMouth = (m, k) => handTo(m, 0.03, 0.05, 0.17, -0.45, 0.88, -0.05, 0.115, 0, 0.1, 1, k, 'Right', 0.45, -0.85, 0.15), toBrow = (m, k) => handTo(m, 0.098, 0.192, 0.085, -0.8, 0.5, 0.32, 0.185, 0.05, 1, 0.3, k);
// the left fist brought up in front of his mouth, thumb uppermost, so that the flame standing out of it is at the end of the cigarette
const toLight = (m, k) => handTo(m, 0.0, -0.045, 0.235, 0.5, 0.3, 0.7, 0.09, -0.8, 0.05, 0.5, k, 'Left', 0.4, -0.9, 0.1);
// Everything an action needs is there (Troy, 22 Dec: "Smoking a cigarette needs a cigarette and a lighter. So just add it. I shouldn't have to ask for that"): the pack he takes it from,
// the lighter and its flame, and the butt he treads out when he is done. These ride in his left hand and are made the first time he needs them.
function leftHold(m, what, flame) { if (m.pack === undefined) { m.pack = packMake(); m.lighter = lighterMake(); for (const o of [m.pack, m.lighter]) if (o && m.B.LeftHand) m.B.LeftHand.add(o); }
  if (m.pack) m.pack.visible = what === 'pack'; if (m.lighter) { m.lighter.visible = what === 'lighter'; const f = m.lighter.flame; f.visible = what === 'lighter' && flame; if (f.visible) { const q = 0.85 + Math.random() * 0.3; f.scale.set(1, q, 1); } } }
// A salute on the spot, for the end of a talk with the lieutenant. The same rules as the salute of a man who sees you coming: out of doors only (the Army did not
// salute under a roof, except when reporting), not from a bench or with a rifle up, and not from an officer in a cap, who is senior to you and is saluted first.
function saluteNow(m) {
  if (!REC || !REC.c.salute || (m.L && m.L.cap) || m.sitK > 0 || m.aim || m.asleep || m.mode === 'crawl') return false;
  if (floorAt(m.x, m.z) > heightAt(m.x, m.z) + 0.06 || (m.sm && m.sm.st !== 'wait')) return false;
  m.sal = { t: 0, walk: false }; m.salCd = 90 + Math.random() * 60; m.stay = REC.c.salute.dur + 0.9; return true;   // the salute and the moment its hold is stretched by
}
function actsStep(m, dt, md, ease, d2) {
  const out = floorAt(m.x, m.z) <= heightAt(m.x, m.z) + 0.06;   // out of doors: nobody salutes or lights up under a roof
  // --- a cigarette
  if (REC.c.smoke && (m.sm || (m.mate && smokerOf(m)))) {
    const S = m.sm || (m.sm = { st: 'wait', t: 0, next: 0, n: 0, day: -1 }), dk = save.day || 1, ok = ease && out && m.mate && DAY.block === 'free' && !m.sal, atCards = m.cards && m.sitK === 1;
    if (S.day !== dk && DAY.block === 'free') { S.day = dk; S.cardsRoll = Math.random(); if (S.st === 'wait') S.next = Math.random() < 0.55 ? 5 + Math.random() * 200 : 1e9; }   // each evening is dealt afresh: a little over half the smokers have one while they stand about, at some moment of their own; the rest do not tonight. (Without this they all lit up within a minute of each other and then all stopped.)
    if (atCards) {   // At the card table (Troy, 22 Dec: "walk to the table. Sit down. Pull out cigarette. Light it and smoke. Then start playing cards"): once he is down on his box he takes one out and lights it, the same way
      // he does standing, then plays with it going, a drag now and then with the hand that holds his cards. It lasts its two or three minutes, he treads it out, and after a while he has another.
      if (S.st !== 'cards' && S.st !== 'clight' && S.st !== 'cwait') { if ((S.cardsRoll ?? Math.random()) < 0.65) { S.st = 'clight'; S.t = -(4 + Math.random() * 130); } else { S.st = 'cwait'; S.next = 1e9; } S.pf = false; cigShow(m, false); if (m.pack !== undefined) leftHold(m, ''); }   // not the moment he sits: some time in the next couple of minutes, each man his own
      if (S.st === 'clight') { S.t += dt; const ct = S.t; if (ct > 0) { cigShow(m, ct > SMK.out, ct > SMK.lit); leftHold(m, ct > SMK.pack0 && ct < SMK.pack1 ? 'pack' : ct > SMK.lighter0 && ct < SMK.lighter1 ? 'lighter' : '', ct > SMK.flame0 && ct < SMK.flame1);
          recPose(m, 'smoke', ct, smooth(0, 0.6, ct) * (1 - smooth(SMK.chest - 0.7, SMK.chest, ct)), false, REC_UPPER); toMouth(m, smooth(5.9, 6.4, ct) * (1 - smooth(8.3, 8.75, ct))); toLight(m, smooth(5.9, 6.45, ct) * (1 - smooth(7.65, 8.2, ct)));
          if (ct > SMK.mouth + 0.5 && !S.pf) { S.pf = true; breathe(m); } if (ct >= SMK.chest) { S.st = 'cards'; S.t = 6 + hash(m.i, 43) * 8; S.d = 0; S.age = 0; S.life = 120 + Math.random() * 60; leftHold(m, ''); } } }
      else if (S.st === 'cwait') { if ((S.next -= dt) <= 0) { S.st = 'clight'; S.t = 0; S.pf = false; } }
      else { cigShow(m, true, true); S.age = (S.age || 0) + dt; if (S.life === undefined) S.life = 120 + Math.random() * 60;
        if (S.d > 0) { S.d += dt; m.dragK = smooth(0, 0.8, S.d) * (1 - smooth(1.8, 2.6, S.d)); toMouth(m, smooth(0.5, 1, m.dragK));   /* the last of the way to his lips is by reaching, as it is standing */ if (S.d > 1.9 && !S.pf) { S.pf = true; breathe(m); } if (S.d > 2.6) { S.d = 0; S.t = 8 + Math.random() * 9; m.dragK = 0; } }
        else if (S.age > S.life) { cigShow(m, false); const sy = Math.sin(m.yaw), cy = Math.cos(m.yaw); buttDrop(m.x - cy * 0.35, Math.max(heightAt(m.x, m.z), floorAt(m.x, m.z)), m.z + sy * 0.35, m.seed * 3); S.st = 'cwait'; S.next = 60 + Math.random() * 240; }
        else if ((S.t -= dt) < 0) { S.d = 0.001; S.pf = false; } } }
    else if (S.st === 'cards' || S.st === 'clight' || S.st === 'cwait') { S.st = 'wait'; S.next = 40 + Math.random() * 90; m.dragK = 0; cigShow(m, false); if (m.pack !== undefined) leftHold(m, ''); }
    else if (S.st === 'wait') { if (ok && (S.next -= dt) <= 0) { S.st = 'light'; S.t = 0; S.age = 0; S.life = 120 + Math.random() * 60; S.pf = false; }   /* a cigarette lasts two to three minutes (Troy, 22 Dec: "smoking a cigarette should last at least 2-3 minutes") */ }
    else if (!ok) { S.st = 'wait'; S.next = 50 + Math.random() * 120; cigShow(m, false); if (m.pack !== undefined) leftHold(m, ''); S.gl = 0; }   // called away: it is dropped and he is a soldier again
    else { S.t += dt; S.age += dt; let ct, w = 1, mask = REC_UPPER;
      if (S.st === 'light') { ct = S.t; w = smooth(0, 0.6, S.t); cigShow(m, ct > SMK.out, ct > SMK.lit); leftHold(m, ct > SMK.pack0 && ct < SMK.pack1 ? 'pack' : ct > SMK.lighter0 && ct < SMK.lighter1 ? 'lighter' : '', ct > SMK.flame0 && ct < SMK.flame1); S.gl = ct > SMK.pack0 && ct < SMK.pack1 ? 0.4 : ct > SMK.lighter0 && ct < SMK.lighter1 ? 0.75 : 0; if (ct > SMK.mouth + 0.5 && !S.pf) { S.pf = true; breathe(m); } if (ct >= SMK.chest) { S.st = 'hold'; S.t = 0; S.hold = 5 + Math.random() * 5; leftHold(m, ''); S.gl = 0; } }
      else if (S.st === 'hold') { ct = SMK.chest; mask = REC_ARM_R; w = 0.92; if (S.t > S.hold) { S.st = S.age < S.life - 5 ? 'drag' : 'end'; S.t = 0; S.pf = false; } }
      else if (S.st === 'drag') { const up = smooth(0, 1.0, S.t) * (1 - smooth(2.8, 3.8, S.t)); ct = lerp(SMK.chest, SMK.mouth, up); mask = REC_ARM_R; w = 0.92 + 0.08 * up;  if (S.t > 3.0 && !S.pf) { S.pf = true; breathe(m); } if (S.t > 3.8) { S.st = 'hold'; S.t = 0; S.hold = 6 + Math.random() * 7; } }   /* a drag about every ten seconds, the hand at his mouth for a good second and a half */
      else { ct = SMK.chest + S.t; w = 1 - smooth(SMK.end - SMK.chest - 0.6, SMK.end - SMK.chest, S.t); if (ct > SMK.flick && m.cig && m.cig.visible) { cigShow(m, false); const sy = Math.sin(m.yaw), cy = Math.cos(m.yaw); buttDrop(m.x + sy * 0.3 - cy * 0.12, Math.max(heightAt(m.x, m.z), floorAt(m.x, m.z)), m.z + cy * 0.3 + sy * 0.12, m.seed * 3); } if (ct >= SMK.end) { S.st = 'wait'; S.next = 60 + Math.random() * 240; } }
      if (S.st !== 'wait') { recPose(m, 'smoke', ct, w, false, mask); toMouth(m, smooth(S.st === 'light' ? 5.9 : 7.5, S.st === 'light' ? 6.4 : 7.95, ct) * (1 - smooth(8.3, 8.75, ct)) * (S.st === 'end' ? 0 : 1)); if (S.st === 'light') toLight(m, smooth(5.9, 6.45, ct) * (1 - smooth(7.65, 8.2, ct))); } } }   /* the cigarette is at his lips from before the flame comes up until after his first drag */
  if (m.sm) smokeAir(m, dt, !!(m.cig && m.cig.visible && m.cig.ember.visible), d2 < 28 * 28);
  // --- the salute: an enlisted man who sees the lieutenant come up out of doors salutes him, once, and not again for a good while
  if (REC.c.salute && !(m.L && m.L.cap)) { m.salCd = (m.salCd || 0) - dt;
    if (!m.sal && m.salCd <= 0 && d2 < 5.5 * 5.5 && d2 > 1 && out && inCamp() && !player.seat && !m.aim && m.sitK <= 0 && (ease || md === 'walk') && !(m.sm && m.sm.st !== 'wait')) {
      const dx = camP.x - m.x, dz = camP.z - m.z, d = Math.sqrt(d2), facing = (Math.sin(m.yaw) * dx + Math.cos(m.yaw) * dz) / d;   /* he must be able to see you: you are in front of him */
      if (facing > 0.2 && !m.wounds && !m.lit && !m.care && !m.lf && !m.dgD && !(typeof LT !== 'undefined' && LT.at === 'hurt') && floorAt(camP.x, camP.z) <= heightAt(camP.x, camP.z) + 0.06) { m.sal = { t: 0, walk: md === 'walk' }; m.salCd = 90 + Math.random() * 60; } }
    if (m.sal) { const A = m.sal, D = REC.c.salute.dur; A.t += dt * (A.t > 0.95 && A.t < 1.5 ? 0.38 : 1);   /* the hand is held at the brow a moment longer than the recording holds it */
      if (A.t >= D || m.sitK > 0 || m.aim) m.sal = null; else { recPose(m, 'salute', A.t, smooth(0, 0.22, A.t) * (1 - smooth(D - 0.4, D, A.t)), false, A.walk ? REC_ARM_R : REC_ARMS); toBrow(m, smooth(0.35, 0.75, A.t) * (1 - smooth(1.55, 1.95, A.t))); } } }   /* upper arm out level, forearm up, a flat hand, the forefinger's tip at the brow */
}
