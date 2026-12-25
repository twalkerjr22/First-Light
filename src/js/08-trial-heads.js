// ---- The men's heads: the approved style ----
// (Approved by Troy on 24 Dec 2026: "Here is the style I approve, the 'yours' one", then, with the lips below, "YESSSS the faces look great now!!" The guide to making a
// new face in this style is docs/faces.md. Every other kind of face that was tried that day was taken out at his word.)
// Troy brought these in on 24 Dec as a zip of code-built heads ("could you try these faces out first? Just want to see them"). Each is a rigid low-poly head whose features
// are all shape and none paint: a brow ridge, a dark block for each eye, a wedge of a nose, two lips, on two of them a moustache, and a cap of hair with a few swept locks.
// Here they are put on our soldiers for him to look at, in the look test only. The numbers below are the studies' own (skin, hair, a width that nothing reads (the real one is W below), a jaw number that nothing reads since 24 Dec (the face's shape is the list `shape` below), nose, the heights of the
// fringe from left to right, moustache), and so is the way each surface is drawn from rings of points; what is ours is how a head is joined to a man: every surface goes
// into one mesh with a colour at each point (the studies had sixteen meshes a head), the bust under the neck is left off because our men have shoulders of their own, and
// under a helmet the swept locks are left off and the cropped hair kept.
const TRIAL_HEADS = [
  ['d4b4a2', '794439', 0.96, 0.68, 1, [2.55, 2.73, 2.68, 2.64, 2.78], true], ['b48970', '322522', 1.05, 0.84, 1.08, [2.68, 2.75, 2.72, 2.75, 2.68]], ['e0bca6', 'ad704a', 1, 0.78, 0.95, [2.65, 2.72, 2.66, 2.74, 2.68]], ['dbc0a9', 'b18e5e', 0.94, 0.75, 0.94, [2.58, 2.76, 2.8, 2.81, 2.68]],
  ['c49d83', '73503a', 1.04, 0.86, 1.09, [2.65, 2.68, 2.68, 2.68, 2.65]], ['b88970', '261d1b', 0.98, 0.74, 1, [2.58, 2.62, 2.7, 2.82, 2.6], true], ['d9baa7', '56382b', 0.96, 0.72, 0.91, [2.64, 2.75, 2.78, 2.8, 2.65]], ['c79f85', '422c23', 1, 0.77, 1, [2.68, 2.55, 2.65, 2.79, 2.62]]];
const TRIAL = { s: 0.00115, eye: 0.14, hat: 0.008, tone: 0.85, geo: {}, mat: null };   // one of the studies' units in metres on our head; how high its eyes stand on our head; how much higher the helmet rides on it than on our own head; how much deeper its colours are taken
function trialSurface(out, color, rows, M) {   // one closed surface from rings of points (the studies' own way: each ring joined to the next, the first and last capped), added to the head's one mesh
  const n = rows[0].length, last = (rows.length - 1) * n, P = rows.flat().map(([x, y, z]) => new THREE.Vector3(x, 392 - y, z)), idx = [];
  for (let k = 0; k < last; k++) { const j = k + 1 - (k % n === n - 1 ? n : 0); idx.push(k, j, k + n, j, j + n, k + n); }
  for (let k = 1; k < n - 1; k++) idx.push(0, k + 1, k, last, last + k, last + k + 1);
  if (M) for (const p of P) p.applyMatrix4(M);
  const c = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(); for (const p of P) c.add(p); c.multiplyScalar(1 / P.length); let vol = 0;
  for (let t = 0; t < idx.length; t += 3) { a.subVectors(P[idx[t]], c); b.subVectors(P[idx[t + 1]], c); d.subVectors(P[idx[t + 2]], c); vol += a.dot(b.cross(d)); }   // which way its faces look: every surface is turned to face outward, so one single-sided material serves them all
  for (let t = 0; t < idx.length; t += 3) for (const q of vol < 0 ? [idx[t], idx[t + 2], idx[t + 1]] : [idx[t], idx[t + 1], idx[t + 2]]) { out.pos.push(P[q].x, P[q].y, P[q].z); out.col.push(color.r, color.g, color.b); }
}
function trialHeadGeo(i, hat, shut) {   // shut: his eyes closed, for a man asleep
  const key = i + (hat ? 'h' : 'b') + (shut ? 's' : ''); if (TRIAL.geo[key]) return TRIAL.geo[key];
  const [skin, hair, , , nose, fringe, stache] = TRIAL_HEADS[i], out = { pos: [], col: [] }, N = 24, pi = Math.PI, seq = (n, f) => Array.from({ length: n }, (_, j) => f(j)), tone = (c, k) => new THREE.Color('#' + c).multiplyScalar(k * TRIAL.tone),   /* (tone: every colour a little deeper than the study gave it, because our noon sun is stronger than the light the studies were drawn under and washed the fair ones out) */ S = (color, rows, M) => trialSurface(out, typeof color === 'string' ? tone(color, 1) : color, rows, M);
  const W = [80, 88, 83, 78, 85, 83, 79, 82][i];
  const ring = (y, w, f, b, indent = 0) => seq(N, k => { const a = k * 2 * pi / N, c = Math.cos(a), s = Math.sin(a), x = w * Math.sign(s) * Math.abs(s) ** 0.88, z = c > 0 ? f * (1 - (1 - c) ** 1.6) - indent * Math.exp(-(((Math.abs(x) - 36) / 22) ** 2)) : b * -c; return [x, y, z]; });
  S(tone(skin, 0.93), [ring(326, 50, 42, -54), ring(267, 62, 51, -67), ring(216, 60, 46, -66)]);   // the neck (the study's bust and shoulders are left off: it goes down into our man's own collar)
  // The shape of each man's face below the cheekbones (24 Dec; Troy, of the eight as approved: "All of the characters have the same jaw / face shape", and to these eight: "Yes").
  // Until then one jaw number and one chin number moved every face a little along the same line, so all eight ran in to the same chin. Now each has a shape of his own:
  // [half-width of the flat chin, how much wider one ring up, the jaw's corner low down, the jaw's corner higher up, the cheek as a part of W, a longer (+) or shorter (-) chin, the chin set forward].
  // 0 long and lean, 1 heavy and square, 2 round and soft, 3 long and narrow, 4 square and short, 5 a full face, 6 short with a small chin, 7 a long block with a strong chin.
  const shape = [[22, 5, 50, 63, 0.91, 5, 0], [37, 10, 75, 85, 0.975, 0, 2], [28, 16, 66, 80, 1, -8, -2], [22, 6, 54, 66, 0.93, 9, 0], [35, 8, 71, 81, 0.965, -5, 0], [30, 14, 68, 82, 1, -2, 0], [20, 8, 53, 69, 0.94, -5, -1], [31, 6, 67, 78, 0.95, 6, 6]][i];
  const [chin, chinUp, jawLow, jawHigh, cheek, len, chinOut] = shape;
  S(skin, [[294 + len, chin, 66 + chinOut, -4], [282 + len, chin + chinUp, 91 + chinOut * 0.6, -29], [262 + len * 0.5, jawLow, 91, -49], [233, jawHigh, 94, -71], [204, W * cheek, 95, -89], [178, W * 0.975, 96, -99], [158, W, 94, -104, 2], [144, W, 94, -106, 8], [136, W, 99, -106, 3], [126, W, 99, -105], [98, W * 0.91, 91, -90], [72, W * 0.65, 68, -65], [65, W * 0.4, 40, -40], [61, 22, 23, -26]].map(row => ring(...row)));   // the face and skull
  const section = (y, w, f, b) => [[-w, y, f], [w, y, f], [w * 1.22, y, b], [-w * 1.22, y, b]], dark = tone(hair, 0.63);
  for (const s of [-1, 1]) {
    S(tone(skin, 0.96), [[193, 4], [184, 10], [159, 14], [142, 10], [137, 5]].map(([y, w]) => ring(y, w, w, -w).map(([x, h, z]) => [x + s * (W - 2 + (164 - y) * 0.12), h, z + 14])));   // an ear
    { const EM = new THREE.Matrix4().makeTranslation(s * 36, 244, 84).multiply(new THREE.Matrix4().makeRotationY(s * 0.12)).multiply(new THREE.Matrix4().makeTranslation(0, -244, -84));   // an eye is turned a little outward
      if (!shut) S('28292c', [section(154, 8, 90, 79), section(142, 8, 90, 79)], EM);   // an eye: one dark block
      // An eye shut (25 Dec; the heads had no way to close their eyes, and men in their bunks slept on the old round painted heads). In this style a feature is a shape, so a shut
      // eye is a shape too: the lid, a block of the skin a shade darker and as big as the eye was, and the lashes, one thin dark bar along its lower edge.
      else { S(tone(skin, 0.9), [section(151.6, 8.6, 90.4, 79), section(142, 8, 90.4, 79)], EM); S(tone(hair, 0.42).lerp(new THREE.Color(0x1a1512), 0.5), [section(154, 9.4, 91, 80), section(151.4, 9, 91, 80)], EM); } }
    const thick = [10, 13, 11, 9, 11, 11, 10, 12][i];
    S(dark, [[16, 135 - thick, 136, 102], [39, 134 - thick, 135, 101], [56, 134 - thick, 134, 97], [68, 131, 139, 89]].map(([x, top, bottom, z]) => { const tilt = (i % 3 - 1) * (x - 34) * 0.042; return [[top, z], [bottom, z], [bottom, z - 17], [top, z - 17]].map(([y, d]) => [s * x, y + tilt, d]); }));   // a brow: a tapered ridge that follows the temple
  }
  S(skin, [[212, 12, 105], [207, 16, 119], [201, 17, 124], [148, 10, 103], [135, 8, 99]].map(([y, w, z]) => { w *= nose; return [[-w * 0.72, y, z], [w * 0.72, y, z], [w, y, z - 5], [w * 1.19, y, 85], [-w * 1.19, y, 85], [-w, y, z - 5]]; }));   // the nose
  const mouth = [36, 39, 34, 32, 35, 37, 33, 36][i], lip = (y, w, z) => section(y, w, z, 87);
  // The lips (24 Dec; Troy, choosing these heads as the standard: "the lips look a bit off... too pink or wide... use the lips style from option B"): the mouth of a later
  // head that was itself turned down (option B), on these heads. A thin upper lip a shade darker than the skin, a dark line for the mouth, and a lower lip that is nearly the skin's own
  // colour; about four fifths of the width the studies gave it. The studies' lips were two wide wedges of pink.
  { const sk = tone(skin, 1), lipUp = sk.clone().lerp(new THREE.Color(0.36, 0.15, 0.13), 0.46), lipLow = sk.clone().lerp(new THREE.Color(0.6, 0.29, 0.26), 0.3), mw = mouth * 0.78, lp = (y, w, z) => section(y, w, z, 86);
    S(lipUp, [lp(226.7, mw * 0.54, 95.2), lp(229.1, mw * 0.86, 96.2), lp(231.1, mw, 95.4)]); S(tone(skin, 0.3), [lp(230.9, mw * 1.02, 96), lp(232.4, mw * 1.02, 96)]); S(lipLow, [lp(232.2, mw * 0.96, 95.8), lp(236.1, mw * 0.8, 96.6), lp(239.5, mw * 0.54, 95)]); }
  if (stache) S(tone(hair, 0.63).lerp(new THREE.Color(0x1c120b), 0.4), [lip(228.6, 37, 98.6), lip(223, 27, 99.4), lip(219, 9, 97)]);   // a moustache: above the upper lip and wider than the mouth, in the hair's colour pulled toward dark brown so that on a red-haired man it does not read as a second pair of lips
  const base = ring(0, W + 5, 103, -111), rim = base.map(([x, , z], k) => { const f = fringe.map(v => Math.round(391 - 110 * v)), h = [f[2], f[3], f[4], f[4] + 14, 136, 158, 140, 147, 187, 208, 218, 222, 224, 222, 218, 208, 187, 147, 140, 158, 133, f[0] + 17, f[0], f[1]]; return [x, h[k], z]; });   // (the study drew the hair in at the back, which left it inside the skull there: a bald patch from behind. Here it keeps its full depth)
  const height = [37, 35, 36, 40, 43, 35, 37, 37][i],   /* (the fifth was 47: from 44 up the skull comes through the hair at the back) */ dome = [0.11, 0.22, 0.34, 0.46, 0.58, 0.70, 0.81, 0.9, 0.96, 1].map(t => rim.map(([x, y, z], k) => { const a = t * pi / 2, scale = Math.cos(a * 0.91); return [x * scale * (1 + 0.095 * Math.sin(pi * t)) + Math.sin(i) * t * 6, y - (y - height) * Math.sin(a) + Math.sin(k * 3 + i) * 2, z * scale * (1 + 0.12 * Math.sin(pi * t))]; }));
  S(hair, [rim.map(([x, y, z]) => [x * 0.84, y + 4, z * 0.8]), rim, ...dome]);   // the cropped hair
  if (!hat) {   // the swept locks across the forehead and at one temple: left off under a helmet
    const lock = (path, r, color) => S(color, path.map(([x, y, z, size], k) => { const a = path[Math.max(0, k - 1)], b = path[Math.min(path.length - 1, k + 1)], theta = Math.atan2(b[1] - a[1], b[0] - a[0]); return seq(10, j => { const angle = j * pi / 5, dy = r * size * Math.cos(angle); return [x - dy * Math.sin(theta), y + dy * Math.cos(theta), z + r * size * 0.78 * Math.sin(angle)]; }); }));
    const styles = [[[-81, 133, 47], [-72, 94, 78], [-49, 78, 95], [-18, 79, 100], [14, 78, 99], [42, 65, 87], [57, 52, 55]], [[-83, 104, 42], [-72, 78, 72], [-44, 67, 89], [-9, 68, 97], [22, 66, 96], [54, 65, 84], [77, 74, 49]], [[-80, 108, 48], [-61, 81, 82], [-33, 70, 96], [-3, 78, 99], [26, 70, 96], [59, 65, 83], [78, 85, 51]], [[-77, 134, 51], [-68, 97, 77], [-45, 81, 92], [-19, 70, 99], [11, 69, 96], [40, 69, 88], [59, 66, 67]],
      [[-81, 115, 40], [-68, 82, 75], [-40, 74, 93], [-8, 78, 98], [20, 75, 98], [51, 72, 84], [78, 89, 50]], [[-81, 130, 45], [-69, 99, 78], [-45, 79, 94], [-17, 71, 101], [15, 61, 96], [42, 57, 85], [61, 49, 65]], [[-78, 120, 46], [-64, 93, 80], [-41, 76, 95], [-13, 72, 99], [17, 73, 98], [43, 75, 88], [61, 60, 64]], [[-85, 88, 51], [-65, 75, 78], [-37, 92, 99], [-10, 83, 104], [16, 65, 97], [43, 63, 89], [56, 56, 58]]];
    for (let j = 0; j < 3; j++) lock(styles[i].map(([x, y, z], k) => [x * (1 - j * 0.075), y - j * 10 + Math.sin(k + j + i) * 4 + (k === 6 ? j * 9 : 0), z - j * 15, [0.04, 0.83, 1, 1, 1, 0.85, 0.05][k]]), [20, 17, 18, 16, 13, 17, 17, 20][i] - j * 1.6, tone(hair, 1 - j * 0.07));
    if (![1, 2, 4].includes(i)) lock([[52, 57, 65, 0.25], [66, 72, 73, 1], [76, 91, 59, 1], [81, 135, 42, 0.1]], 15, tone(hair, 0.83));
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3)); g.computeBoundingSphere(); stats['tris_trial' + key] = out.pos.length / 9;
  return TRIAL.geo[key] = g;
}
function trialHead(i, hat) {   // one of the eight, ready to hang on a man's head bone: its eyes at the height of our own head's eyes, looking the way our head looks
  if (!TRIAL.mat) TRIAL.mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.86, metalness: 0, envMapIntensity: 0.62 });
  const o = new THREE.Mesh(trialHeadGeo(i, hat), TRIAL.mat); o.castShadow = o.receiveShadow = true; o.matrixAutoUpdate = false;
  o.matrix.copy(trooper.headM).multiply(new THREE.Matrix4().makeTranslation(0, TRIAL.eye - 244 * TRIAL.s, 0)).multiply(new THREE.Matrix4().makeRotationY(Math.PI)).multiply(new THREE.Matrix4().makeScale(TRIAL.s, TRIAL.s, TRIAL.s)); return o;
}
const trialPick = m => m.i % TRIAL_HEADS.length, trialSkin = i => new THREE.Color('#' + TRIAL_HEADS[i][0]).multiplyScalar(TRIAL.tone).getHex();   // which of the heads a man gets: by his number among all the men, so men made one after another differ and a man keeps his head whatever is done to his helmet, and that head's complexion for his hands
