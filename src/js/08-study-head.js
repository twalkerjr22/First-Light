// ---- A head toward the picture ----
// On 24 Dec Troy sent a picture of eight low-poly soldiers' heads ("Could we achieve this?"): a head of clear planes (brow ridge, eye sockets, cheekbones, a square jaw
// and a flat chin), eyes set into the sockets with a white, an iris and a dark lid line under heavy low brows, a wedge of a nose, two lips, and short hair in a faceted
// cap with a clean hairline and short sides. The picture is a picture, not a model, so nothing of it is used: this is our own head built toward that manner, by the
// method of the eight studies in 08-trial-heads.js (surfaces drawn from rings of points, every feature a shape and none paint), with their measure (y runs downward from
// 392, the eyes are at 148, the chin at 294) so it hangs on a man the same way. One head so far, for Troy to judge before any more are made.
const STUDY = { geo: {}, ANG: [0, 14, 30, 48, 68, 80, 90, 115, 140, 162, 180, 198, 220, 245, 270, 280, 292, 312, 330, 346] };   // where round the head each ring has a point, in degrees from straight ahead: close together across the face, wide apart round the back
function studySurface(out, color, rows, caps = true) {   // one closed surface from rings of points. color: one colour, or a function of the middle of a face (x, y, z) that gives one, so that each flat face has a single tone
  const n = rows[0].length, last = (rows.length - 1) * n, P = rows.flat().map(([x, y, z]) => new THREE.Vector3(x, 392 - y, z)), idx = [];
  for (let r = 0; r < rows.length - 1; r++) for (let q = 0; q < n; q++) { const k = r * n + q, j = r * n + (q + 1) % n; if ((r + q) & 1) idx.push(k, j, j + n, k, j + n, k + n); else idx.push(k, j, k + n, j, j + n, k + n); }   // each four-sided patch is cut into two faces, the cut turning the other way on the next patch, so the faces do not run in stripes
  if (caps) for (let k = 1; k < n - 1; k++) idx.push(0, k + 1, k, last, last + k, last + k + 1);
  const c = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(); for (const p of P) c.add(p); c.multiplyScalar(1 / P.length); let vol = 0;
  for (let t = 0; t < idx.length; t += 3) { a.subVectors(P[idx[t]], c); b.subVectors(P[idx[t + 1]], c); d.subVectors(P[idx[t + 2]], c); vol += a.dot(b.cross(d)); }
  for (let t = 0; t < idx.length; t += 3) { const tri = vol < 0 ? [idx[t], idx[t + 2], idx[t + 1]] : [idx[t], idx[t + 1], idx[t + 2]], A = P[tri[0]], B = P[tri[1]], C = P[tri[2]];
    const col = typeof color === 'function' ? color((A.x + B.x + C.x) / 3, 392 - (A.y + B.y + C.y) / 3, (A.z + B.z + C.z) / 3) : color; for (const p of [A, B, C]) { out.pos.push(p.x, p.y, p.z); out.col.push(col.r, col.g, col.b); } }
}
function studyHeadGeo(skinHex, hairHex, eyeHex, hat) {
  const key = [skinHex, hairHex, eyeHex, hat ? 1 : 0].join('|'); if (STUDY.geo[key]) return STUDY.geo[key];
  const out = { pos: [], col: [] }, pi = Math.PI, skin = new THREE.Color(skinHex).multiplyScalar(0.9), hair = new THREE.Color(hairHex),   /* (the skin a shade deeper than the man's hands: a fair face in full sun lost its planes) */ mul = (c, k) => c.clone().multiplyScalar(k), mix = (a, b, t) => a.clone().lerp(b, t), S = (color, rows, caps) => studySurface(out, color, rows, caps);
  const flush = new THREE.Color(skin.r * 1.02, skin.g * 0.85, skin.b * 0.8), lipLow = mix(skin, new THREE.Color(0.6, 0.29, 0.26), 0.3), lipUp = mix(skin, new THREE.Color(0.36, 0.15, 0.13), 0.46), browC = mix(hair, new THREE.Color(0x1c120b), 0.5 + 0.42 * Math.min(1, (hair.r + hair.g + hair.b) * 1.2)), lash = new THREE.Color(0x1c130d), white = new THREE.Color(0xd4cdbf), iris = mix(new THREE.Color(eyeHex), new THREE.Color(0x120e0b), 0.5).multiplyScalar(0.3);   // a fair man's brows are pulled further toward brown so they still read; the lid line is dark on every man
  const hash = (x, y, z) => { const v = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return v - Math.floor(v); };
  // one ring of the head at a height: so wide, so deep in front and behind. The front is nearly flat and turns back at the cheek; the sides are boxy. In front it can be
  // pressed in for the eye sockets, stand out at the cheekbones, or stand forward round the mouth.
  const ring = (y, w, f, b, e = {}) => STUDY.ANG.map(dg => { const a = dg * pi / 180, c = Math.cos(a), s = Math.sin(a), x = Math.abs(s) < 1e-9 ? 0 : w * Math.sign(s) * Math.abs(s) ** 0.8, ax = Math.abs(x);
    let z = c > 0 ? f * (1 - (1 - c) ** 2) : b * (-c) ** 0.9; if (c > 0.05) z += -(e.socket || 0) * Math.exp(-(((ax - 37) / 19) ** 2)) + (e.cheek || 0) * Math.exp(-(((ax - 58) / 15) ** 2)) + (e.muzzle || 0) * Math.exp(-((ax / 24) ** 2)); return [x, y, z]; });
  const skinAt = (x, y, z) => { const ax = Math.abs(x); let k = 1;   // shade built into the skin where light does not reach, and a little colour in the cheeks: one tone to a face
    if (z > 40 && y > 139 && y < 159 && ax > 14 && ax < 60) k *= 0.84; if (z > 40 && y > 236 && y < 258 && ax < 26) k *= 0.94; if (y > 292) k *= 0.78;
    const c = mul(skin, k); if (z > 30 && y > 166 && y < 218 && ax > 26 && ax < 74) c.lerp(flush, 0.14); return c; };
  S((x, y) => mul(skin, y > 300 ? 0.84 : 0.8), [ring(332, 56, 44, -58), ring(296, 63, 47, -66), ring(262, 64, 48, -70), ring(226, 62, 44, -68)]);   // the neck
  const SK = [[297, 31, 60, -6], [290, 37, 88, -24], [276, 52, 94, -42], [262, 64, 93, -56], [246, 73.5, 92, -68, { muzzle: -1 }], [230, 77, 95, -80, { muzzle: 3 }], [206, 80, 95, -91, { muzzle: 2, cheek: 1.5 }],
    [178, 83, 95.5, -101, { cheek: 5 }], [162, 82.5, 95, -104, { cheek: 3, socket: 4 }], [153, 82, 94, -105, { socket: 9 }], [144, 82, 94.5, -106, { socket: 9.5 }], [137, 82.5, 100, -106, { socket: -1 }], [121, 83, 98.5, -106],
    [96, 78.5, 91, -100], [76, 66, 72, -86], [64, 45, 46, -58], [58, 20, 20, -24]];
  S(skinAt, SK.map(r => ring(...r)));   // the face and skull, from under the chin to the crown
  const R8 = (y, w) => [0, 1, 2, 3, 4, 5, 6, 7].map(k => [w * Math.sin(k * pi / 4), y, w * Math.cos(k * pi / 4)]), earC = mix(skin, flush, 0.3);
  for (const s of [-1, 1]) {
    S(earC, [[196, 4], [186, 10.5], [160, 14.5], [142, 11], [136, 5]].map(([y, w]) => R8(y, w).map(([x, h, z]) => [x * 0.5 + s * (81.5 + (164 - y) * 0.1), h, z - 6])));   // an ear
    const E = [[21.5, 150.2, 89.5], [30, 144.2, 89.6], [44.5, 144.8, 88.4], [53, 149.8, 86.2], [44.5, 155.4, 88.2], [30, 155.8, 89.4]];   // the eye: its white is a flat almond set into the socket
    S(white, [E.map(([x, y, z]) => [s * x, y, z]), E.map(([x, y, z]) => [s * x, y, z - 6])]);
    const I = [[32.2, 145.6], [42.8, 145.6], [44.2, 149.8], [42.8, 154.4], [32.2, 154.4], [30.8, 149.8]]; S(iris, [I.map(([x, y]) => [s * x, y, 90.2]), I.map(([x, y]) => [s * x, y, 86])]);   // the iris: one dark shape, its top tucked under the lid
    S(lash, [[19.5, 150.6, 153, 90.8], [29.5, 142.6, 146.2, 91.2], [45, 143.2, 146.8, 90], [55, 149.6, 152.2, 87.4]].map(([x, top, bot, z]) => [[top, z], [bot, z + 0.3], [bot, z - 4], [top, z - 4]].map(([y, dz]) => [s * x, y, dz])));   // the upper lid: a dark line over the eye
    S(browC, [[11, 130, 141.5, 105], [24, 126.5, 140, 105.5], [40, 125.5, 138, 104], [56, 127, 137, 99.5], [68, 131.5, 137.5, 91], [75, 135.5, 138.5, 80]].map(([x, top, bot, z]) => [[top, z - 2.5], [bot, z], [bot, z - 14], [top, z - 14]].map(([y, dz]) => [s * x, y, dz])));   // the brow: a heavy block, low over the eye and lowest toward the nose
  }
  S((x, y, z) => mul(skin, y > 209 ? 0.8 : 1), [[214, 11, 104], [210, 17, 116], [203, 16, 124], [192, 12.5, 119], [165, 9.5, 108], [142, 8.5, 101.5], [132, 10, 101]].map(([y, w, z]) => [[-w * 0.6, y, z], [w * 0.6, y, z], [w, y, z - 6], [w * 1.25, y, 86], [-w * 1.25, y, 86], [-w, y, z - 6]]));   // the nose: a wedge with a flat front, widest at the wings, shaded underneath
  const lip = (y, w, z) => [[-w, y, z], [w, y, z], [w * 1.2, y, 86], [-w * 1.2, y, 86]];
  S(lipUp, [lip(225.2, 15, 98.8), lip(227.6, 24, 99.8), lip(229.6, 28, 99)]); S(mul(skin, 0.3), [lip(229.4, 28.5, 99.5), lip(230.9, 28.5, 99.5)]); S(lipLow, [lip(230.7, 27, 99.4), lip(234.6, 22.5, 100.2), lip(238, 15, 98.6)]);   // the upper lip, the line of the mouth, the lower lip
  { const HL = [99, 95, 90, 100, 124, 152, 137, 152, 192, 211, 215, 211, 192, 152, 137, 152, 124, 100, 90, 95], quiff = hat ? 0 : 1;   // the hair. How low the hairline comes at each point round the head: straight across the brow with a small peak, back at the temples, down in a short sideburn just in front of the ear, over the ear, and low on the nape
    const skAt = y => { let i = SK.length - 1; while (i > 1 && SK[i - 1][0] < y) i--; const A0 = SK[i], B0 = SK[i - 1], k = Math.min(1, Math.max(0, (y - A0[0]) / (B0[0] - A0[0]))); return [1, 2, 3].map(j => A0[j] + (B0[j] - A0[j]) * k); };   // the skull's width and depths at any height
    const thick = y => 3.4 + 9.6 * Math.min(1, Math.max(0, (132 - y) / 62));   // short at the back and sides, fuller on top
    const row = ys => STUDY.ANG.map((dg, k) => { const y = Math.min(ys, HL[k]), [w, f, b] = skAt(y), th = thick(y), a = dg * pi / 180, front = Math.max(0, Math.cos(a)) ** 3, up = quiff * front * Math.max(0, 1 - Math.abs(y - 80) / 30), j = (hash(k, ys, 3) - 0.5) * 2.4;
      const [x, , z] = ring(y, w + th, f + th, b - th)[k]; return [x + (y < 100 ? j : 0), y - th * Math.min(1, Math.max(0, (112 - y) / 54)) - up * 7 + (y < 100 ? j : 0), z + up * 8]; });   // each point of the hair stands off the skull by the hair's thickness there; a point that would fall below the hairline stays on it
    const rim = row(999);
    S((x, y, z) => mul(hair, 0.88 + 0.24 * hash(Math.round(x), Math.round(y), Math.round(z))), [rim.map(([x, y, z]) => [x * 0.9, y + 4, z * 0.9]), ...[999, 205, 185, 165, 150, 137, 121, 104, 88, 74, 64, 58].map(row)]); }   // cropped close at the sides and back, fuller on top and standing up a little over the brow; each face of it a slightly different tone
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(out.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(out.col, 3)); g.computeBoundingSphere(); stats.tris_study = out.pos.length / 9;
  return STUDY.geo[key] = g;
}
