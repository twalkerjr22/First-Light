// ---------- faces that live: a man near you turns his face to yours, and blinks ----------
// The faces are painted, and stay painted. What paint cannot do is move, so two things are added for the men close to you:
// the neck and head swing to bring the face round to you, and a lid of skin closes over each painted eye for an instant.
// All the lids of all the men are one instanced mesh, so the cost does not grow with the platoon.
const EYE = { max: 28, near: 9.5, n: 0 };
const eyeLids = (() => {
  const m = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 8), new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0 }), EYE.max * 2); m.frustumCulled = false; m.count = 0; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(EYE.max * 6), 3); scene.add(m); return m;
})();
function eyeFramesPainted(L) {   // where this man's painted eyes sit on his head, from the same numbers his face was painted with
  const F = L.face || {}, eg = F.eyeGap ?? 27, ew = F.eyeW ?? 11, eh = F.eyeH ?? 6, a = eg / 256 * Math.PI * 2, W = 0.1, D = 0.117, hw = ew / 256 * Math.PI * 2 * 0.108 + 0.004, hh = eh / 224 * 0.29 + 0.0035;
  if (F.low) return [-1, 1].map(sd => new THREE.Matrix4().makeRotationY(Math.PI).setPosition(sd * eg / 36 * 0.0588, 0.1385 + eh * 0.15 * 0.001295, -D * 0.809 - 0.002).premultiply(trooper.headM).multiply(new THREE.Matrix4().makeScale(ew / 36 * 0.0588 + 0.0035, (eh * 0.9 + 1.6) * 0.001295, 0.004)));   // the low-poly head: both eyes lie on the one flat plane of the face, whose edges stand 36 of the sheet's steps either side of the middle
  return [-1, 1].map(sd => { const x = sd * Math.sin(a) * W, z = -Math.cos(a) * D, yaw = Math.atan2(x / (W * W), -z / (D * D));   // the surface turns away from straight ahead by this much at the eye
    return new THREE.Matrix4().makeRotationY(Math.PI - yaw).setPosition(x + Math.sin(yaw) * 0.0015, 0.1385, z - Math.cos(yaw) * 0.0015).premultiply(trooper.headM).multiply(new THREE.Matrix4().makeScale(hw, hh, 0.0045)); });
}
function eyeFrames(L, inf) {   // where this man's eyes sit on his carved head, from the same numbers his face was painted with
  if (HEAD_STYLE === 'painted') return eyeFramesPainted(L);
  const F = L.face || {}, gap = clamp(((F.eyeGap ?? 27) - 27) / 3, -1, 1), hw = 0.0152 * (1 + (clamp(F.eyeW ?? 11, 9.6, 12.8) - 11) * 0.085) + 0.0022, hh = 0.0068 * (1 + (clamp(F.eyeH ?? 6, 3.8, 7.2) - 5.6) * 0.14) * 2.05 + 0.0018, E = HEAD_EYE;
  return [-1, 1].map(sd => new THREE.Matrix4().makeRotationY(Math.PI + sd * E.yaw).setPosition(sd * (E.x + 0.0032 * gap), E.y + hh * 0.18, E.z - 0.0012).premultiply(trooper.headM).multiply(new THREE.Matrix4().makeScale(hw, hh, 0.0042)));
}
const hP = new THREE.Vector3(), hF = new THREE.Vector3(), hT = new THREE.Vector3(), hA = new THREE.Vector3(), hQ = new THREE.Quaternion(), hW = new THREE.Quaternion(), hPq = new THREE.Quaternion(), eW = new THREE.Matrix4(), eB = new THREE.Matrix4(), eC = new THREE.Color(), eS = new THREE.Color(0x3a1408);
// A bone's turn in the world, read from where it already stands. Three's own getWorldQuaternion first works out every bone above it again; straight after that has been done
// for a bone, its parent's is already current, and doing it a second time was half the cost of posing a man (23 Dec, when Troy found the game slowest among the men).
const wqP = new THREE.Vector3(), wqS = new THREE.Vector3();
function worldQ(o, q) { o.matrixWorld.decompose(wqP, q, wqS); return q; }
const faceP = new THREE.Vector3();   // what the man in hand is looking at: the camera as a rule; in a scene, whoever the scene says (SC.watch), so men listen to the man who is speaking and not to the lens
function faceBone(bone, head, k, limit) {   // swing a bone so the face comes round toward the camera: a share k of the way, never past `limit` radians
  hP.setFromMatrixPosition(head.matrixWorld); hF.copy(trooper.headFwd).transformDirection(head.matrixWorld); hT.copy(faceP).sub(hP).normalize(); const ang = hF.angleTo(hT); if (ang < 1e-3) return;
  hQ.setFromAxisAngle(hA.crossVectors(hF, hT).normalize(), Math.min(ang, limit) * k); bone.getWorldQuaternion(hW); worldQ(bone.parent, hPq); bone.quaternion.copy(hPq.invert()).multiply(hQ).multiply(hW); bone.updateMatrixWorld(true);
}
function eyeMan(m, dt, d) {   // one man's face for this frame; called for men close enough for it to show
  if (EYE.n >= EYE.max || !trooper.headM) return; const B = m.B, still = m.mode === 'stand' || m.mode === 'hips' || m.mode === 'sit';
  const at = SC.on && SC.watch ? SC.watch(m) : null; if (at) faceP.set(at[0], at[1], at[2]); else faceP.copy(camP);
  let rel = Math.atan2(faceP.x - m.x, faceP.z - m.z) - m.yaw; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
  m.track = lerp(m.track || 0, (at || (still && d < 5.5)) && Math.abs(rel) < 1.6 && mode !== 'menu' ? 1 : 0, 1 - Math.exp(-dt * 3.5));
  B.Head.updateWorldMatrix(true, false);   /* only the bones from his hips up to his head are worked out again here, which is all a turned head and a blink read (it was the whole man: 68 parts for every man near you, every frame) */
  if (m.track > 0.01) { faceBone(B.Neck, B.Head, 0.35 * m.track, 0.4); faceBone(B.Head, B.Head, m.track, 0.85); }
  m.blink = (m.blink ?? 1 + Math.random() * 3) - dt; if (m.blink < -0.16) m.blink = 1.6 + Math.random() * 4.4; if (m.hd3) { lidShow(m, m.blink <= 0 || !!m.fxShut); return; } if (m.blink > 0) return;   /* (a trial head's eyes are blocks of their own, with no painted eye for a lid to close over) */   // between blinks there is nothing to draw
  const shut = Math.sin(-m.blink / 0.16 * Math.PI), E = m.eyeM || (m.eyeM = eyeFrames(m.FL || m.L)); eC.set(m.skin).lerp(eS, 0.2);
  for (let s = 0; s < 2; s++) { const k = EYE.n * 2 + s; eW.multiplyMatrices(B.Head.matrixWorld, E[s]).multiply(eB.makeTranslation(0, 1 - shut, 0).scale(hT.set(1, Math.max(shut, 0.05), 1))); eyeLids.setMatrixAt(k, eW); eyeLids.setColorAt(k, eC); }   // the lid comes down from the top of the eye
  EYE.n++;
}
// A blink on one of the approved heads: his two lids, made the first time he blinks near you and hung on his head bone where his head is hung, shown while the blink lasts.
function lidShow(m, on) { if (m.head3 && m.head3.userData.painted) { const inf = m.head3.morphTargetInfluences; if (inf) { const to = on ? 1 : 0; inf[5] = Math.abs(to - inf[5]) < 0.05 ? to : inf[5] + (to - inf[5]) * 0.55; } return; }
  if (on && !m.lid && m.head3) { const o = m.lid = new THREE.Mesh(trialLids(trialPick(m)), TRIAL.mat); o.matrixAutoUpdate = false; o.matrix.copy(m.head3.isSkinnedMesh ? trooper.gptHeadM : m.head3.matrix); o.frustumCulled = false; o.receiveShadow = true;   /* (or a lid stands lit by the low sun on a face that is in the shade of its helmet: it showed as two bright orange blocks) */ m.B.Head.add(o); }
  if (m.lid && m.lid.visible !== on) m.lid.visible = on; }
function eyesDone() { eyeLids.count = EYE.n * 2; eyeLids.instanceMatrix.needsUpdate = eyeLids.instanceColor.needsUpdate = true; EYE.n = 0; }
