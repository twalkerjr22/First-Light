// The rifle on its strap: over the right shoulder, swung round his right side into the left hand, and back. Troy's plan of 30 Dec 2026, fitted to our own skeleton.
// Everything here is worked out without making new objects while the game runs.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// The three moments, as parts of the whole move (0 to 1). When a recording drives his body these are the numbers to set to it.
//   LIFT: the strap has been pulled clear of the shoulder.  CATCH: the wood meets his left palm.  SETTLE: the right hand has the grip.
//   mid: the outermost place of the rifle on its way round, from the middle of his chest (his right is -x, forward is +z)
export const UNSLING = { clip: 'unsling', LIFT: .22, CATCH: .62, SETTLE: .84, dur: 1.55, back: 1.50, mid: [-.47, -.24, .20], roll: .45, onRifleCatch: null,
  // your own, seen from behind your eyes: seconds out and back, and its three moments
  fp: { out: .68, away: .55, PULL: .235, CATCH: .647, SETTLE: .824 }, onFPRifleCatch: null };

// A line through given moments that never stops at one of them: what keeps a move from looking like a row of poses
export function curve(...k) {
  const n = k.length, m = k.map(([t, v], i) => i === 0 || i === n - 1 ? 0 : (k[i + 1][1] - k[i - 1][1]) / (k[i + 1][0] - k[i - 1][0]));
  return t => { if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1]; let i = 0; while (t > k[i + 1][0]) i++; const h = k[i + 1][0] - k[i][0], s = (t - k[i][0]) / h, a = s * s, b = a * s; return (2 * b - 3 * a + 1) * k[i][1] + (b - 2 * a + s) * h * m[i] + (3 * a - 2 * b) * k[i + 1][1] + (b - a) * h * m[i + 1]; };
}
// from 0 to 1 with a push already in it at the start and speed left at the end, so that the rifle arrives with weight
export const swing = (s, m0 = .55, m1 = 1.15) => { s = clamp(s, 0, 1); const a = s * s, b = a * s; return (b - 2 * a + s) * m0 + 3 * a - 2 * b + (b - a) * m1; };

// What his body does with it, by the moment of the move: weight, hips, back, shoulder, head. Turning left (his right shoulder forward) is +.
export const BODY = {
  hx: curve([0, 0], [.18, .024], [.46, .034], [.68, -.006], [.86, -.004], [1, 0]), hy: curve([0, 0], [.20, .005], [.44, -.008], [.67, -.034], [.82, -.010], [1, 0]), hz: curve([0, 0], [.20, -.010], [.46, .014], [.68, .022], [.86, .006], [1, 0]),
  hipYaw: curve([0, 0], [.16, -.06], [.44, .15], [.66, .12], [.86, .02], [1, 0]),
  yaw: curve([0, 0], [.17, -.17], [.42, .36], [.62, .24], [.80, -.03], [1, 0]), pitch: curve([0, 0], [.18, .02], [.44, .11], [.66, .17], [.84, .04], [1, 0]), tilt: curve([0, 0], [.16, -.05], [.36, .13], [.60, .05], [.80, -.02], [1, 0]),
  clav: curve([0, 0], [.14, .16], [.30, -.04], [.44, -.12], [.70, 0], [1, 0]), clavF: curve([0, 0], [.14, -.08], [.40, .26], [.66, .10], [.86, 0], [1, 0]),
  hy_: curve([0, 0], [.16, -.42], [.40, -.36], [.62, .04], [.84, .06], [1, 0]), hp_: curve([0, 0], [.18, .16], [.42, .22], [.64, .34], [.84, .16], [1, 0]) };

// The strap: a strip through five points. Loose, it hangs from its two rings by its own length and lags behind the rifle a little; the caller pins the three points between when it goes over a shoulder or an arm.
const SEG = 18, W = .032, LEN = .815;
export const REAR = V(0, -.166, -.247), FRONT = V(0, -.058, .408);
export function makeStrap(mat, parent) {
  const n = SEG + 1, P = new Float32Array(n * 6), N = new Float32Array(n * 6), uv = new Float32Array(n * 4), C = new Uint8Array(n * 8), M = new Uint8Array(n * 8), I = [];
  for (let i = 0; i < n; i++) for (let e = 0; e < 2; e++) { const k = i * 2 + e; uv[k * 2] = e * W / 1.6; uv[k * 2 + 1] = i / SEG * LEN / 1.6; const w = i % 2 ? 1 : .93; C.set([127 * w, 117 * w, 87 * w, 255], k * 4); M.set([242, 0, 229, 0], k * 4); }
  for (let i = 0; i < SEG; i++) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aM', new THREE.BufferAttribute(M, 4, true)); g.setIndex(I);
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; parent.add(mesh);
  const pt = [V(), V(), V(), V(), V()], sag = V(0, -.17, 0), vel = V(), want = V(), a = V(), b = V(), c = V(), d = V(), t = V(), w = V(), nr = V(), rx = V(), ry = V(); let first = true;
  // rifle: where it lies in the parent's space. pin: three points, or null; k: how much they hold (1 all, 0 it hangs free). side: which way is across the strap where it is pinned. floor(x, z) -> height, or null
  function set(rp, rq, dt, pin, k, side, floor) {
    const A = pt[0].copy(REAR).applyQuaternion(rq).add(rp), Z = pt[4].copy(FRONT).applyQuaternion(rq).add(rp); rx.set(1, 0, 0).applyQuaternion(rq); ry.set(0, 1, 0).applyQuaternion(rq);
    d.subVectors(Z, A); const ch = d.length(); d.multiplyScalar(1 / ch); want.set(0, -1, 0).addScaledVector(d, d.y); want.addScaledVector(ry, -.45).normalize().multiplyScalar(Math.sqrt(Math.max(.0004, .375 * ch * (LEN - ch))));
    if (first || dt > .2) { sag.copy(want); vel.set(0, 0, 0); first = false; } else for (let i = 0, h = Math.min(dt, .1) / 2; i < 2; i++) { vel.addScaledVector(a.subVectors(want, sag), 190 * h).multiplyScalar(Math.exp(-7.5 * h)); sag.addScaledVector(vel, h); }
    for (let i = 1; i < 4; i++) { const s = i / 4; pt[i].lerpVectors(A, Z, s).addScaledVector(sag, 4 * s * (1 - s)); if (pin && k > 0) pt[i].lerp(pin[i - 1], k); }
    for (let i = 0; i < n; i++) {
      const s = i / SEG * 4, j = Math.min(3, Math.floor(s)), f = s - j, p1 = pt[j], p2 = pt[j + 1]; a.subVectors(j ? p2 : p1, pt[Math.max(0, j - 1)]).multiplyScalar(j ? .5 : 0); if (!j) a.subVectors(p2, p1); b.subVectors(pt[Math.min(4, j + 2)], p1).multiplyScalar(j < 3 ? .5 : 1);
      const f2 = f * f, f3 = f2 * f; c.copy(p1).multiplyScalar(2 * f3 - 3 * f2 + 1).addScaledVector(a, f3 - 2 * f2 + f).addScaledVector(p2, 3 * f2 - 2 * f3).addScaledVector(b, f3 - f2);
      t.copy(p1).multiplyScalar(6 * f2 - 6 * f).addScaledVector(a, 3 * f2 - 4 * f + 1).addScaledVector(p2, 6 * f - 6 * f2).addScaledVector(b, 3 * f2 - 2 * f).normalize();
      if (floor) { const y = floor(c.x, c.z) + .012; if (c.y < y) c.y = y; }
      w.copy(rx); if (pin && k > 0) w.lerp(side, k * Math.min(1, 1.6 * Math.sin(Math.PI * i / SEG))); w.addScaledVector(t, -w.dot(t)); if (w.lengthSq() < 1e-6) w.copy(rx); w.normalize(); nr.crossVectors(w, t);
      const o = i * 6; P[o] = c.x - w.x * W / 2; P[o + 1] = c.y - w.y * W / 2; P[o + 2] = c.z - w.z * W / 2; P[o + 3] = c.x + w.x * W / 2; P[o + 4] = c.y + w.y * W / 2; P[o + 5] = c.z + w.z * W / 2; for (let e = 0; e < 6; e += 3) { N[o + e] = nr.x; N[o + e + 1] = nr.y; N[o + e + 2] = nr.z; }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }
  return { mesh, set };
}
