// The rifle on its strap: over the right shoulder, swung round his right side into the left hand, and back. Troy's plan of 30 Dec 2026, fitted to our own skeleton.
// Everything here is worked out without making new objects while the game runs.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// The moments, as parts of the whole move (0 to 1), as Troy does it. When another recording drives his body these are the numbers to set to it.
//   LIFT: the strap is clear of the shoulder.  GO: his fist is out to the right as far as it goes, and lets the rifle come round.  CATCH: the wood meets his left palm.  SETTLE: the right hand has the grip.
export const UNSLING = { clip: 'unsling', LIFT: .27, GO: .52, CATCH: .80, SETTLE: .90, dur: 1.16, back: 1.12, rec: 1.42, onRifleCatch: null,
  // your own, seen from behind your eyes: seconds out and back, and its three moments
  fp: { out: .68, away: .55, PULL: .235, CATCH: .647, SETTLE: .824 }, onFPRifleCatch: null };

// A line through given moments that never stops at one of them: what keeps a move from looking like a row of poses
export function curve(...k) {
  const n = k.length, m = k.map(([t, v], i) => i === 0 || i === n - 1 ? 0 : (k[i + 1][1] - k[i - 1][1]) / (k[i + 1][0] - k[i - 1][0]));
  return t => { if (t <= k[0][0]) return k[0][1]; if (t >= k[n - 1][0]) return k[n - 1][1]; let i = 0; while (t > k[i + 1][0]) i++; const h = k[i + 1][0] - k[i][0], s = (t - k[i][0]) / h, a = s * s, b = a * s; return (2 * b - 3 * a + 1) * k[i][1] + (b - 2 * a + s) * h * m[i] + (3 * a - 2 * b) * k[i + 1][1] + (b - a) * h * m[i + 1]; };
}
// from 0 to 1 with a push already in it at the start and speed left at the end, so that the rifle arrives with weight
export const swing = (s, m0 = .55, m1 = 1.15) => { s = clamp(s, 0, 1); const a = s * s, b = a * s; return (b - 2 * a + s) * m0 + 3 * a - 2 * b + (b - a) * m1; };

// Troy doing it, filmed on 30 Dec 2026 and measured (two takes, averaged): nothing but directions. Thirty-four moments, each with the way his right upper arm points, his right forearm, his left upper arm, his left
// forearm (his left is +x, up +y, forward +z), how far the right shoulder is raised, how far he is turned, and how far he sways to his left
const FILM = [[-0.554,-0.681,0.479,0.639,0.203,0.742,0.167,-0.982,-0.084,0.169,-0.984,0.064,0.0,0.0,0.0],[-0.588,-0.645,0.489,0.654,0.198,0.73,0.151,-0.987,-0.053,0.174,-0.983,0.058,0.021,-0.012,0.008],[-0.625,-0.615,0.48,0.695,0.173,0.698,0.125,-0.991,-0.046,0.17,-0.982,0.08,0.058,-0.021,0.014],[-0.652,-0.583,0.484,0.719,0.166,0.675,0.097,-0.995,-0.036,0.142,-0.982,0.124,0.096,-0.025,0.021],[-0.677,-0.536,0.504,0.706,0.196,0.68,0.068,-0.998,-0.004,0.083,-0.979,0.184,0.116,-0.042,0.029],[-0.713,-0.492,0.5,0.673,0.256,0.694,0.049,-0.999,0.017,-0.019,-0.976,0.219,0.122,-0.072,0.033],[-0.728,-0.509,0.459,0.59,0.324,0.739,0.03,-0.999,0.028,-0.148,-0.956,0.253,0.122,-0.099,0.033],[-0.702,-0.575,0.42,0.417,0.406,0.813,0.021,-0.999,0.037,-0.221,-0.927,0.301,0.114,-0.116,0.035],[-0.639,-0.659,0.398,0.192,0.482,0.855,0.027,-0.999,0.033,-0.209,-0.918,0.336,0.096,-0.121,0.035],[-0.576,-0.722,0.382,0.03,0.518,0.855,0.038,-0.999,0.024,-0.156,-0.918,0.364,0.074,-0.122,0.034],[-0.532,-0.761,0.371,-0.051,0.519,0.853,0.045,-0.998,0.033,-0.127,-0.908,0.399,0.057,-0.133,0.032],[-0.507,-0.78,0.368,-0.088,0.509,0.856,0.069,-0.997,0.047,-0.086,-0.914,0.397,0.032,-0.137,0.031],[-0.52,-0.773,0.365,-0.15,0.509,0.847,0.107,-0.993,0.043,-0.005,-0.947,0.32,-0.003,-0.132,0.031],[-0.54,-0.762,0.357,-0.29,0.496,0.819,0.14,-0.99,0.014,0.083,-0.965,0.248,-0.03,-0.119,0.033],[-0.539,-0.76,0.364,-0.418,0.457,0.785,0.181,-0.982,-0.056,0.202,-0.963,0.176,-0.045,-0.085,0.034],[-0.528,-0.757,0.386,-0.477,0.407,0.779,0.244,-0.964,-0.107,0.3,-0.944,0.139,-0.05,-0.052,0.032],[-0.521,-0.747,0.413,-0.48,0.343,0.808,0.31,-0.944,-0.116,0.358,-0.923,0.143,-0.04,-0.04,0.027],[-0.516,-0.731,0.446,-0.415,0.268,0.869,0.362,-0.927,-0.102,0.396,-0.902,0.171,-0.027,-0.035,0.02],[-0.499,-0.729,0.468,-0.256,0.175,0.951,0.382,-0.922,-0.062,0.417,-0.872,0.256,-0.021,-0.024,0.015],[-0.488,-0.736,0.469,-0.001,0.063,0.998,0.377,-0.926,0.0,0.386,-0.839,0.383,-0.012,-0.016,0.009],[-0.484,-0.729,0.483,0.324,-0.002,0.946,0.369,-0.928,0.057,0.307,-0.825,0.474,-0.008,-0.007,0.0],[-0.479,-0.709,0.518,0.594,0.014,0.804,0.374,-0.923,0.088,0.216,-0.82,0.53,-0.019,0.024,-0.012],[-0.486,-0.685,0.543,0.708,0.032,0.705,0.383,-0.912,0.148,0.149,-0.7,0.699,-0.019,0.058,-0.021],[-0.515,-0.655,0.553,0.737,0.042,0.675,0.391,-0.88,0.27,0.142,-0.242,0.96,-0.009,0.08,-0.029],[-0.548,-0.631,0.549,0.735,0.08,0.674,0.389,-0.844,0.37,0.14,0.26,0.955,0.009,0.075,-0.039],[-0.552,-0.647,0.526,0.678,0.165,0.717,0.338,-0.854,0.395,0.059,0.562,0.825,0.019,0.035,-0.048],[-0.518,-0.711,0.475,0.576,0.274,0.771,0.228,-0.888,0.399,-0.025,0.705,0.709,0.009,-0.031,-0.058],[-0.457,-0.784,0.421,0.454,0.328,0.829,0.156,-0.901,0.406,0.008,0.698,0.716,-0.012,-0.074,-0.066],[-0.387,-0.824,0.414,0.355,0.291,0.889,0.205,-0.898,0.389,0.175,0.524,0.834,-0.037,-0.046,-0.069],[-0.328,-0.844,0.425,0.307,0.226,0.924,0.284,-0.892,0.353,0.234,0.259,0.937,-0.061,-0.007,-0.071],[-0.284,-0.861,0.423,0.287,0.18,0.941,0.343,-0.891,0.296,0.213,0.041,0.976,-0.078,0.022,-0.073],[-0.259,-0.869,0.421,0.292,0.162,0.942,0.366,-0.898,0.246,0.194,-0.089,0.977,-0.092,0.039,-0.075],[-0.248,-0.87,0.426,0.304,0.156,0.94,0.356,-0.904,0.236,0.173,-0.151,0.973,-0.098,0.036,-0.078],[-0.261,-0.868,0.422,0.324,0.147,0.935,0.34,-0.911,0.234,0.183,-0.144,0.972,-0.094,0.028,-0.079]];
export function filmed(u, i, o) { const x = clamp(u, 0, 1) * (FILM.length - 1), k = Math.min(FILM.length - 2, Math.floor(x)), f = x - k, a = FILM[k], b = FILM[k + 1]; return o ? o.set(a[i] + (b[i] - a[i]) * f, a[i + 1] + (b[i + 1] - a[i + 1]) * f, a[i + 2] + (b[i + 2] - a[i + 2]) * f).normalize() : a[i] + (b[i] - a[i]) * f; }
// the moments of the film against the moments the curves below were made to
// He had no rifle in his hands. A real one falls and swings by its own weight, so it comes round quicker than he showed it: this is where in the film we are at each part of the move
export const pace = curve([0, 0], [.30, .27], [.545, .52], [.735, .80], [.86, .905], [1, 1]);
export const inBody = curve([0, 0], [.27, .22], [.52, .42], [.80, .62], [.90, .82], [1, 1]);

// What his body does with it, by the moment of the move: weight, hips, back, shoulder, head. Turning left (his right shoulder forward) is +.
export const BODY = {
  hx: curve([0, 0], [.18, .024], [.46, .034], [.68, -.006], [.86, -.004], [1, 0]), hy: curve([0, 0], [.20, .005], [.44, -.008], [.67, -.034], [.82, -.010], [1, 0]), hz: curve([0, 0], [.20, -.010], [.46, .014], [.68, .022], [.86, .006], [1, 0]),
  hipYaw: curve([0, 0], [.16, -.06], [.44, .15], [.66, .12], [.86, .02], [1, 0]),
  yaw: curve([0, 0], [.17, -.17], [.42, .36], [.62, .24], [.80, -.03], [1, 0]), pitch: curve([0, 0], [.18, .02], [.44, .11], [.66, .17], [.84, .04], [1, 0]), tilt: curve([0, 0], [.16, -.05], [.36, .13], [.60, .05], [.80, -.02], [1, 0]),
  clav: curve([0, 0], [.14, .16], [.30, -.04], [.44, -.12], [.70, 0], [1, 0]), clavF: curve([0, 0], [.14, -.08], [.40, .26], [.66, .10], [.86, 0], [1, 0]),
  hy_: curve([0, 0], [.16, -.42], [.40, -.36], [.62, .04], [.84, .06], [1, 0]), hp_: curve([0, 0], [.18, .16], [.42, .22], [.64, .34], [.84, .16], [1, 0]) };

// The strap: a band of webbing from ring to ring. Loose, it hangs by its own length and lags behind the rifle a little; the caller gives the points it runs through when it goes over a shoulder or a hand.
const SEG = 48, W = .032, TH = .0013, LEN = .815, FREE = 5;
export const REAR = V(0, -.166, -.247), FRONT = V(0, -.058, .408), SLUNG = V(-.216, 1.102, -.128);   // SLUNG: where the rifle hangs on a man standing at rest: the upper ring just behind the top of his shoulder
export function makeStrap(mat, parent) {
  const n = SEG + 1, R = 8, P = new Float32Array(n * R * 3), N = new Float32Array(n * R * 3), uv = new Float32Array(n * R * 2), C = new Uint8Array(n * R * 4), M = new Uint8Array(n * R * 4), I = [];
  // round the band: top, right edge, underside, left edge, two corners each
  for (let i = 0; i < n; i++) for (let e = 0; e < R; e++) { const k = i * R + e, right = e >= 1 && e <= 4, edge = e === 2 || e === 3 || e >= 6, w = (i % 2 ? 1 : .95) * (edge ? .72 : e > 3 ? .86 : 1); uv[k * 2] = (right ? 1 : 0) * W / 1.6; uv[k * 2 + 1] = i / SEG * LEN / 1.6; C.set([122 * w, 112 * w, 80 * w, 235], k * 4); M.set([242, 0, 229, 0], k * 4); }
  for (let i = 0; i < SEG; i++) for (let e = 0; e < R; e += 2) { const a = i * R + e, b = a + 1, c = a + R, d = b + R; I.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('aC', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('aM', new THREE.BufferAttribute(M, 4, true)); g.setIndex(I);
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = true; parent.add(mesh);
  const MAX = 24, pt = [], sd = [], tg = [], len = new Float32Array(MAX); for (let i = 0; i < MAX; i++) { pt.push(V()); sd.push(V()); tg.push(V()); }
  const sag = V(0, -.17, 0), vel = V(), want = V(), a = V(), c = V(), d = V(), t = V(), w = V(), nr = V(), rx = V(), ry = V(); let first = true;
  const CX = [-1, 1, 1, 1, 1, -1, -1, -1], CY = [1, 1, 1, -1, -1, -1, -1, 1];
  // rifle: where it lies in the parent's space. pin: the points between the rings, from the butt's ring to the upper one, or null; k: how much they hold (1 all, 0 it hangs free). side: which way is across the strap there, one for all or one for each. floor(x, z) -> height, or null
  function set(rp, rq, dt, pin, k, side, floor) {
    const m = pin ? pin.length : FREE, Z = m + 1; pt[0].copy(REAR).applyQuaternion(rq).add(rp); pt[Z].copy(FRONT).applyQuaternion(rq).add(rp); rx.set(1, 0, 0).applyQuaternion(rq); ry.set(0, 1, 0).applyQuaternion(rq);
    d.subVectors(pt[Z], pt[0]); const ch = d.length(); d.multiplyScalar(1 / ch); want.set(0, -1, 0).addScaledVector(d, d.y); want.addScaledVector(ry, -.45).normalize().multiplyScalar(Math.sqrt(Math.max(.0004, .375 * ch * (LEN - ch))));
    if (first || dt > .2) { sag.copy(want); vel.set(0, 0, 0); first = false; } else for (let i = 0, h = Math.min(dt, .1) / 2; i < 2; i++) { vel.addScaledVector(a.subVectors(want, sag), 190 * h).multiplyScalar(Math.exp(-7.5 * h)); sag.addScaledVector(vel, h); }
    sd[0].copy(rx); sd[Z].copy(rx); let L = 0, u = 0;
    if (pin && k > 0) { a.copy(pt[0]); for (let i = 1; i <= Z; i++) { c.copy(i < Z ? pin[i - 1] : pt[Z]); len[i] = L += c.distanceTo(a); a.copy(c); } }
    for (let i = 1; i < Z; i++) { const s = pin && k > 0 ? len[i] / L : i / Z; pt[i].lerpVectors(pt[0], pt[Z], s).addScaledVector(sag, 4 * s * (1 - s)); sd[i].copy(rx); if (pin && k > 0) { pt[i].lerp(pin[i - 1], k); sd[i].lerp(Array.isArray(side) ? side[i - 1] : side, k); } }
    // the line through the points, each stretch by its own length so that it never swells between two that lie close together
    L = 0; len[0] = 0; for (let i = 1; i <= Z; i++) len[i] = L += Math.max(1e-4, pt[i].distanceTo(pt[i - 1])); for (let i = 0; i <= Z; i++) { const p = Math.max(0, i - 1), q = Math.min(Z, i + 1); tg[i].subVectors(pt[q], pt[p]).multiplyScalar(1 / (len[q] - len[p])); }
    for (let i = 0; i < n; i++) {
      const s = i / SEG * L; while (u < Z - 1 && s > len[u + 1]) u++; const h = len[u + 1] - len[u], f = clamp((s - len[u]) / h, 0, 1), f2 = f * f, f3 = f2 * f, p1 = pt[u], p2 = pt[u + 1];
      c.copy(p1).multiplyScalar(2 * f3 - 3 * f2 + 1).addScaledVector(tg[u], (f3 - 2 * f2 + f) * h).addScaledVector(p2, 3 * f2 - 2 * f3).addScaledVector(tg[u + 1], (f3 - f2) * h);
      t.copy(p1).multiplyScalar((6 * f2 - 6 * f) / h).addScaledVector(tg[u], 3 * f2 - 4 * f + 1).addScaledVector(p2, (6 * f - 6 * f2) / h).addScaledVector(tg[u + 1], 3 * f2 - 2 * f).normalize();
      if (floor) { const y = floor(c.x, c.z) + .012; if (c.y < y) c.y = y; }
      w.lerpVectors(sd[u], sd[u + 1], f * f * (3 - 2 * f)); w.addScaledVector(t, -w.dot(t)); if (w.lengthSq() < 1e-6) w.copy(rx); w.normalize(); nr.crossVectors(w, t);
      const ring = Math.min(i, SEG - i), wd = W / 2 * (ring < 2 ? .82 + .09 * ring : 1);   // drawn in a little where it goes through the ring
      for (let e = 0; e < R; e++) { const o = (i * R + e) * 3, x = CX[e] * wd, y = CY[e] * TH, flat = e < 2 || e === 4 || e === 5, nx = flat ? 0 : CX[e], ny = flat ? CY[e] : 0; P[o] = c.x + w.x * x + nr.x * y; P[o + 1] = c.y + w.y * x + nr.y * y; P[o + 2] = c.z + w.z * x + nr.z * y; N[o] = w.x * nx + nr.x * ny; N[o + 1] = w.y * nx + nr.y * ny; N[o + 2] = w.z * nx + nr.z * ny; }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true;
  }
  return { mesh, set };
}

// Where the strap lies on him: points on his own shirt, from the chest up over the right shoulder to the back, found once by looking at him from outside. They move with the cloth, so the strap lies on it in every pose
const OVER = [];
export function findShoulder(geo, rest) {
  const ray = new THREE.Raycaster(), me = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), C = V(-.126, 1.405, .022), o = V(), d = V(), hit = [], J = geo.attributes.skinIndex, SW = geo.attributes.skinWeight, pos = geo.attributes.position, nor = geo.attributes.normal, bc = V(), tri = new THREE.Triangle();
  for (let a = 122; a >= -26; a -= 11) { const r = a * Math.PI / 180; d.set(0, Math.cos(r), Math.sin(r)); o.copy(C).addScaledVector(d, .4); ray.set(o, d.clone().negate()); const h = ray.intersectObject(me)[0]; if (!h) continue; const f = [h.face.a, h.face.b, h.face.c]; tri.setFromAttributeAndIndices(pos, ...f).getBarycoord(h.point, bc); const n = V(); f.forEach((v, i) => n.addScaledVector(o.fromBufferAttribute(nor, v), bc.getComponent(i))); hit.push({ p: h.point.clone(), n: n.normalize(), f, bc: bc.toArray() }); }
  const P = hit.map(h => h.p.clone()), N = hit.map(h => h.n.clone()), m = hit.length, at = (A, i) => A[clamp(i, 0, m - 1)];
  hit.forEach((h, i) => { const n = N[i].clone().multiplyScalar(2).add(at(N, i - 1)).add(at(N, i + 1)); n.x *= .5; n.normalize(); const p = P[i].clone().multiplyScalar(2).add(at(P, i - 1)).add(at(P, i + 1)).multiplyScalar(.25); p.addScaledVector(n, Math.max(0, P[i].clone().sub(p).dot(n)) + .0045);
    const W_ = {}; h.f.forEach((v, q) => { for (let k = 0; k < 4; k++) { const w = SW.getComponent(v, k) * h.bc[q], j = J.getComponent(v, k); if (w > 1e-4) W_[j] = (W_[j] || 0) + w; } }); const sum = Object.values(W_).reduce((a, b) => a + b, 0);
    OVER.push({ b: Object.entries(W_).map(([j, w]) => ({ j: +j, w: w / sum, p: p.clone().sub(rest[j]) })), n }); });
}
// Those points on this man as he stands now, and pulled tight: the strap leaves the cloth where the straight line to the ring, or to his hand, no longer goes through him.
// inG(bone, out): the bone in the man's space. H: where his hand holds it. out: points and ways across, ready for makeStrap (the first of them is halfway from the butt's ring to the hand)
export function overShoulder(B, inG, A, H, Z, out, dt = 1 / 60) {
  const n = OVER.length, S = out.S ||= OVER.map(() => V()), N = out.N ||= OVER.map(() => V()); out.pin ||= [...Array(n + 2)].map(() => V()); out.side ||= [...Array(n + 2)].map(() => V()); const M = out.M ||= new THREE.Matrix4(), v = out.v ||= V(), t = out.t ||= V();
  for (let i = 0; i < n; i++) { const o = OVER[i]; S[i].set(0, 0, 0); N[i].set(0, 0, 0); for (const b of o.b) { inG(B[b.j], M); S[i].addScaledVector(v.copy(b.p).applyMatrix4(M), b.w); N[i].addScaledVector(v.copy(o.n).transformDirection(M), b.w); } N[i].normalize(); }
  const P = out.pin, D = out.side; P[0].lerpVectors(A, H, .5); P[1].copy(H); let lo = 0, hi = n - 1; const mid = n >> 1; while (lo < mid && v.subVectors(H, S[lo]).dot(N[lo]) > 0) lo++; while (hi > mid && v.subVectors(Z, S[hi]).dot(N[hi]) > 0) hi--;
  for (let i = 0; i < n; i++) { const p = P[i + 2]; if (i < lo) p.lerpVectors(H, S[lo], (i + 1) / (lo + 1)); else if (i > hi) p.lerpVectors(S[hi], Z, (i - hi) / (n - hi)); else p.copy(S[i]); }
  // where it leaves the cloth can go from one point to the next in a moment: it slides there, it doesn't jump
  const O = out.off ||= P.map(() => V()), L = out.last ||= P.map(() => V()), e = Math.exp(-dt / .07); if (out.lo !== undefined && dt < .2 && (out.lo !== lo || out.hi !== hi)) for (let i = 2; i < n + 2; i++) { O[i].subVectors(L[i], P[i]); if (O[i].lengthSq() > .0144) O[i].set(0, 0, 0); } else for (const o of O) o.multiplyScalar(e); out.lo = lo; out.hi = hi;
  for (let i = 2; i < n + 2; i++) { P[i].add(O[i]); L[i].copy(P[i]); }
  for (let i = 0; i < n; i++) { t.subVectors(i < n - 1 ? P[i + 3] : Z, P[i + 1]).normalize(); D[i + 2].crossVectors(t, N[clamp(i, lo, hi)]).normalize(); if (D[i + 2].x < 0) D[i + 2].negate(); }
  D[1].copy(D[2]); D[0].copy(D[2]); return out;
}
