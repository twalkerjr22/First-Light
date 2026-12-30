// ---------- trees: grown procedurally with photographic bark and leaves, then planted as instances ----------
const time = { value: 0 }, sunVU = { value: new THREE.Vector3() };
const KINDS = {   // preset and target height in metres
  pineA: { preset: 'Pine Large', h: 27, seed: 11 }, pineB: { preset: 'Pine Large', h: 23, seed: 4242 }, pineY: { h: 9.2, seed: 91 },   // pineY: the young pines among them (parted from pineB when the woods are planted)
  oak: { preset: 'Oak Large', h: 12.5, seed: 77, cw: 0.6, ch: 0.6, tr: 0.03, limbs: 3 }, ash: { preset: 'Ash Large', h: 13.5, seed: 31, cw: 0.47, ch: 0.62, tr: 0.026, limbs: 2 }, aspen: { preset: 'Aspen Medium', h: 9, seed: 5, tint: 0x9db36a, cw: 0.4, ch: 0.62, tr: 0.024, limbs: 2 },   // cw, ch: the crown's width and height as shares of the tree's height; tr: the trunk's foot; one build in three sizes, after the tree in Troy's picture: a fuller oak, the tall egg-shaped ash, a slim small aspen   /* the leafy trees were a fifth taller: Troy found them too large beside the pines */
  bush: { preset: 'Bush 1', h: 1.9, seed: 3, bush: true } };
// three versions of every tree: full detail beside you, a lighter one across the clearing, a sketch on the far slope
const LODS = ['near', 'mid', 'far'], RANGE = { near: 34, mid: 66, far: 460, bushMid: 75, bushFar: 175 };   // beside you with every branch; to 66 m without the small branches inside the crown; beyond that, the tree's own picture (see treePicture)
const forest = [], stats = { trees: 0, tris: {} }, dummy = new THREE.Object3D();
const triCount = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
function facets() {   // a growing list of flat triangles, each wound to face outward
  const pos = [], col = [], nor = [], a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  // round: 0 leaves each face flat; above 0, each corner's light leans that far toward the direction given for it (rp, rq, rr), so a mass of leaves reads as one rounded form and not as a pile of chips
  return { pos, col, tri(p, q, r, out, cp, cq, cr, round = 0, rp, rq, rr) { a.subVectors(q, p); b.subVectors(r, p); n.crossVectors(a, b); const flip = n.dot(out) < 0, v = flip ? [p, r, q] : [p, q, r], c = flip ? [cp, cr, cq] : [cp, cq, cr], rs = flip ? [rp, rr, rq] : [rp, rq, rr]; if (flip) n.negate(); n.normalize();
      for (let i = 0; i < 3; i++) { pos.push(v[i].x, v[i].y, v[i].z); col.push(c[i], c[i], c[i]); if (round) { const d = rs[i], x = n.x * (1 - round) + d.x * round, y = n.y * (1 - round) + d.y * round, z = n.z * (1 - round) + d.z * round, l = Math.hypot(x, y, z) || 1; nor.push(x / l, y / l, z / l); } else nor.push(n.x, n.y, n.z); } },
    build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.computeBoundingSphere(); return g; } };
}
function pineTrunk(h, seg, rows) {
  const pts = [], r0 = h * 0.0125 + 0.06; for (let i = 0; i <= rows; i++) { const t = i / rows; pts.push(new THREE.Vector2(r0 * (1 - 0.9 * t) + r0 * 0.55 * Math.exp(-t * 34), t * h * 0.97)); }
  const g = new THREE.LatheGeometry(pts, seg), uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * h / 3.4); return g;
}
function pineFoliage(h, tiers, M, rng) {   // overlapping skirts of boughs, each with a ragged, drooping hem
  const F = facets(), apex = new THREE.Vector3(), mid = new THREE.Vector3(), under = new THREE.Vector3(), out = new THREE.Vector3(), down = new THREE.Vector3(0, -1, 0);
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1), yb = h * (0.25 + 0.67 * t), R = h * lerp(0.21, 0.04, Math.pow(t, 0.8)) * (0.9 + rng() * 0.2), th = i === tiers - 1 ? h * 0.1 : h * 0.67 / (tiers - 1) * 2.5, off = rng() * 6.283;
    apex.set((rng() - 0.5) * R * 0.12, yb + th, (rng() - 0.5) * R * 0.12); under.set(0, yb + th * 0.2, 0);
    const ring = [], shade = 0.88 + rng() * 0.2;
    for (let k = 0; k < M; k++) { const ang = off + k / M * 6.283 + (rng() - 0.5) * 0.25, tip = k % 2 === 0, rr = R * (tip ? 1.1 : 0.74) * (0.88 + rng() * 0.24); ring.push({ v: new THREE.Vector3(Math.cos(ang) * rr, yb - (tip ? th * 0.2 : 0) + (rng() - 0.5) * th * 0.1, Math.sin(ang) * rr), c: (tip ? 1.0 : 0.74) * shade }); }
    for (let k = 0; k < M; k++) { const p = ring[k], q = ring[(k + 1) % M]; mid.addVectors(p.v, q.v).multiplyScalar(0.5); out.set(mid.x, R * 0.6, mid.z); F.tri(apex, p.v, q.v, out, 0.5 * shade, p.c, q.c); F.tri(under, p.v, q.v, down, 0.36, 0.56, 0.56); }
  }
  return F.build();
}
const ICO = [new THREE.IcosahedronGeometry(1, 0), new THREE.IcosahedronGeometry(1, 1), new THREE.IcosahedronGeometry(1, 2)];
const LEAF_ROUND = 1;
function addBlob(F, c, r, detail, shade, sd, cc) {   // a soft round mass of leaves; cc, the middle of the whole crown, lets the masses be lit together as one canopy
  const p = ICO[detail].attributes.position, v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], rd = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], cs = [0, 0, 0], out = new THREE.Vector3(), w = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    out.set(0, 0, 0);
    for (let k = 0; k < 3; k++) { const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k), f = 0.965 + 0.07 * hash(Math.round(x * 5) + sd * 131, Math.round(y * 5) * 31 + Math.round(z * 5) * 57 + sd); v[k].set(c.x + x * r * f, c.y + y * r * f * 0.9, c.z + z * r * f); rd[k].set(x, y, z); if (cc) { w.subVectors(v[k], cc).normalize(); rd[k].multiplyScalar(0.62).addScaledVector(w, 0.38).normalize(); } cs[k] = shade * (0.7 + 0.3 * smooth(-0.8, 0.9, y)); out.x += x; out.y += y; out.z += z; }
    F.tri(v[0], v[1], v[2], out, cs[0], cs[1], cs[2], LEAF_ROUND, rd[0], rd[1], rd[2]);
  }
}
function leafCards(list, per, size, coreK, seed) {   // list: the clumps [{ p, r, sh }]; per: cards to a clump; size: a card's half-width as a share of the clump's radius; coreK: the dark heart's size
  const pos = [], nor = [], col = [], uv = []; let sd = seed >>> 0; const rng = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const n = new THREE.Vector3(), q = new THREE.Vector3(), m = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), N = new THREE.Vector3(), A = new THREE.Vector3(), B = new THREE.Vector3(), P = [0, 1, 2, 3].map(() => new THREE.Vector3()), ip = ICO[per > 34 ? 1 : 0].attributes.position;   /* the dark heart is cut rounder near you, so no corner of it shows under the leaves */
  const push = (v, nn, c, u, w) => { pos.push(v.x, v.y, v.z); nor.push(nn.x, nn.y, nn.z); col.push(c[0], c[1], c[2]); uv.push(u, w); };
  for (const cl of list) {
    if (coreK > 0 || cl.fill) for (let i = 0; i < ip.count; i++) { const x = ip.getX(i), y = ip.getY(i), z = ip.getZ(i), k = cl.sh * (0.58 + 0.2 * smooth(-0.5, 0.8, y)); const ck = cl.fill ? 1 : coreK; q.set(cl.p.x + x * cl.r * ck, cl.p.y + y * cl.r * ck * (cl.fill ? 1 : 0.82), cl.p.z + z * cl.r * ck); N.set(x, y + 0.6, z).normalize(); push(q, N, [k * 0.78, k, k * 0.76], 0.25, 0.25); }   /* turned a little to the sky, so the heart reads as leaves in shade and never as a black ball */
    for (let k = 0; k < (cl.fill ? 0 : per); k++) {   /* a clump marked fill is only a dark heart, deep inside the crown, where no leaf would be seen */
      const yy = 1 - (k + 0.5) / per * 1.9, rad = Math.sqrt(Math.max(0, 1 - yy * yy)), ang = k * 2.39996 + rng() * 0.25; n.set(Math.cos(ang) * rad, yy, Math.sin(ang) * rad);
      const dd = 0.88 + rng() * 0.1; q.set(cl.p.x + n.x * cl.r * dd, cl.p.y + n.y * cl.r * dd * 0.84, cl.p.z + n.z * cl.r * dd);
      m.set(n.x + (rng() - 0.5) * 1.1, n.y + (rng() - 0.5) * 1.1 + 0.15, n.z + (rng() - 0.5) * 1.1).normalize();   /* the cards turn every way, so leaves stand out past the clump and its outline is leaves, not a ball */ t.set(-m.z, 0, m.x); if (t.lengthSq() < 1e-4) t.set(1, 0, 0); t.normalize(); b.crossVectors(m, t);
      const ro = rng() * 6.283, cr = Math.cos(ro), sr = Math.sin(ro), s = size * cl.r * (0.92 + rng() * 0.16); A.copy(t).multiplyScalar(cr * s).addScaledVector(b, sr * s); B.copy(t).multiplyScalar(-sr * s).addScaledVector(b, cr * s);
      if (list.o) { N.set(q.x - list.o.x, (q.y - list.o.y) * list.e, q.z - list.o.z).normalize().multiplyScalar(0.75); N.x += n.x * 0.5; N.y += n.y * 0.5 + 0.3; N.z += n.z * 0.5; N.normalize(); } else N.set(n.x * 0.8, n.y * 0.8 + 0.42, n.z * 0.8).normalize();   /* the crown is lit as one round mass, with each tuft showing in it */
      const lit = smooth(-0.6, 0.85, n.y), v = cl.sh * (0.95 + rng() * 0.1), c = [v * lerp(0.62, 1.0, lit), v * lerp(0.74, 1.04, lit), v * lerp(0.62, 0.74, lit)];   // warm and bright on top, cool and deep beneath
      const cell = (rng() * 4) | 0, u0 = (cell & 1) * 0.5 + 0.006, v0 = (cell >> 1) * 0.5 + 0.006, e = 0.488, U = [[u0, v0], [u0 + e, v0], [u0 + e, v0 + e], [u0, v0 + e]];
      P[0].copy(q).sub(A).sub(B); P[1].copy(q).add(A).sub(B); P[2].copy(q).add(A).add(B); P[3].copy(q).sub(A).add(B);
      for (const j of [0, 1, 2, 0, 2, 3]) push(P[j], N, c, U[j][0], U[j][1]);   // drawn from both sides by the material
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeBoundingSphere(); return g;
}
// A tidy broadleaved tree, after the picture Troy sent (2026-12-20): one straight trunk clear of branches for the lower third, a few limbs forking into the crown, and the crown one
// compact, seamless mass built of leaf clumps that overlap, with no gaps and nothing straggling. Its proportions come from the kind (K.cw, K.ch, K.tr, K.limbs).
function broadleaf(K, li) {
  let sd = K.seed * 2654435761 >>> 0; const rng = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const h = K.h, chh = h * K.ch / 2, cy = h - chh, cw = h * K.cw / 2, yb = cy - chh, r0 = h * K.tr + 0.05, yT = yb + chh * 0.7, P = [], seg = [8, 6, 4][li], rows = [8, 5, 3][li];
  const pts = []; for (let i = 0; i <= rows; i++) { const t = i / rows; pts.push(new THREE.Vector2(r0 * (1 - 0.55 * t) + r0 * 0.45 * Math.exp(-t * 14), t * yT)); }   /* one straight trunk, a little wider at the foot, running up into the crown */
  const add = g => { const q = (g.index ? g.toNonIndexed() : g).attributes.position; for (let i = 0; i < q.count; i++) P.push(q.getX(i), q.getY(i), q.getZ(i)); };
  add(new THREE.LatheGeometry(pts, seg)); const up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), qt = new THREE.Quaternion();
  for (let k = 0; k < K.limbs; k++) { const a = k / K.limbs * 6.283 + rng() * 0.8, y0 = yb - h * (0.03 + 0.05 * rng()), x1 = Math.cos(a) * cw * 0.5, z1 = Math.sin(a) * cw * 0.5, y1 = yb + chh * (0.25 + 0.2 * rng()); d.set(x1, y1 - y0, z1); const len = d.length(); if (li === 2) continue;   /* a few thin boughs leave the trunk just under the leaves */
    const g = new THREE.CylinderGeometry(r0 * 0.1, r0 * 0.26, len, li ? 4 : 5, 1, true); g.translate(0, len / 2, 0); g.applyQuaternion(qt.setFromUnitVectors(up, d.normalize())); g.translate(0, y0, 0); add(g); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.computeVertexNormals();
  // the crown: an egg, fuller below the middle, built of many small tufts in rings, each a little in or out of line so the outline is lumpy, over dark hearts on the axis
  const rc = Math.min(cw * 0.44, chh * 0.42) * (li === 2 ? 1.5 : 1), list = [], eggR = v => Math.max(0, cw - rc * 0.92) * Math.sqrt(Math.max(0, 1 - v * v)) * (1 - 0.18 * v), yAt = v => cy + v * (chh - rc * 0.8);
  for (const v of li === 2 ? [0.8, 0.3, -0.2, -0.68] : [0.92, 0.62, 0.3, -0.04, -0.4, -0.74]) { const R = eggR(v), y = yAt(v), n = R < rc * 0.75 ? 1 : Math.max(3, Math.round(6.283 * R / (rc * 1.5))), a0 = rng() * 6.283;
    for (let k = 0; k < n; k++) { const a = a0 + k / n * 6.283 + (rng() - 0.5) * 0.3, rr = n === 1 ? 0 : R * (0.88 + rng() * 0.24); list.push({ p: new THREE.Vector3(Math.cos(a) * rr, y + (rng() - 0.5) * rc * 0.4, Math.sin(a) * rr), r: rc * (0.86 + rng() * 0.26), sh: (0.8 + 0.26 * (v * 0.5 + 0.5)) * (0.95 + rng() * 0.1) }); } }
  for (const v of [0.62, 0.2, -0.22, -0.6]) list.push({ p: new THREE.Vector3(0, yAt(v), 0), r: Math.max(rc * 0.7, eggR(v) + rc * 0.25), sh: 0.86, fill: true }); list.o = new THREE.Vector3(0, cy, 0); list.e = cw / chh;   /* kept inside the tufts, so no flat face of a heart shows */
  return { bg, list };
}
function plant(name, G) {
  const K = KINDS[name], list = spots[name], n = list.length, kind = { K, trees: [], lod: {} };
  for (const p of list) { dummy.position.set(p.x, heightAt(p.x, p.z) - 0.25, p.z); dummy.rotation.set(0, p.yaw, 0); dummy.scale.setScalar(p.s); dummy.updateMatrix(); const v = 0.84 + rnd() * 0.3, w = rnd() * 0.12; kind.trees.push({ x: p.x, y: dummy.position.y + K.h * 0.5 * p.s, z: p.z, r: K.h * 0.62 * p.s, m: dummy.matrix.clone(), c: [v * (1 + w), v, v * (1 - w * 0.6)] }); if (!K.bush) addTrunk(p.x, p.z, (name === 'oak' ? 0.5 : name === 'pineY' ? 0.24 : 0.36) * p.s, true); }
  for (const lod of LODS) {
    const g = G[lod]; if (!g) continue;
    if (g.pic) { const o = new THREE.InstancedMesh(g.geo, g.mat, n); o.customDepthMaterial = g.depth; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.count = 0; o.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); o.userData.noFar = true; scene.add(o); kind.lod[lod] = [o, o]; continue; }
    const b = new THREE.InstancedMesh(g.bg, g.bark, n), l = new THREE.InstancedMesh(g.lg, g.leaf, n);
    b.castShadow = l.castShadow = SCULPT || lod !== 'far'; b.receiveShadow = true; l.receiveShadow = true; if (g.depth) l.customDepthMaterial = g.depth; if (SCULPT) l.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); b.frustumCulled = l.frustumCulled = false; b.count = l.count = 0;
    l.instanceMatrix = b.instanceMatrix;   // a tree's trunk and crown stand in the same place: one list of places serves both, so it is sent to the graphics card once, not twice
    b.userData.noFar = l.userData.noFar = true; scene.add(b, l); kind.lod[lod] = [b, l];
  }
  if (!K.bush && FARSH.ok) {   // the same trees once more, all of them and standing still, seen only by the picture of far shadows (see "shadows far from you")
    const g = G.cast, fb = new THREE.InstancedMesh(g.bg, FARSH.caster, n), fl = new THREE.InstancedMesh(g.lg, FARSH.caster, n);
    kind.trees.forEach((t, i) => { fb.setMatrixAt(i, t.m); fl.setMatrixAt(i, t.m); });
    for (const o of [fb, fl]) { o.layers.set(2); o.frustumCulled = false; o.userData.noFar = true; o.matrixAutoUpdate = false; scene.add(o); }
  }
  forest.push(kind); stats.trees += n;
}
// every frame each tree is handed to the version that suits its distance; trees you cannot see are skipped unless their shadow could reach you
const frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), sph = new THREE.Sphere(), forestSeen = { m: new Float32Array(16), ok: false, off: 0 };
function updateForest(cam) {
  frustum.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  // Speed (Troy, 23 Dec): this used to re-send every tree's place to the graphics card every frame, about two megabytes, even standing still. Now nothing is done
  // while the view has not changed, and when it has, only the places of the trees actually drawn are sent.
  { const e = pm.elements; let same = forestSeen.ok && (SPEEDOFF.trees ? 1 : SPEEDOFF.leafy ? 2 : 0) === forestSeen.off; for (let i = 0; same && i < 16; i++) if (e[i] !== forestSeen.m[i]) same = false; if (same) return; forestSeen.m.set(e); forestSeen.ok = true; forestSeen.off = SPEEDOFF.trees ? 1 : SPEEDOFF.leafy ? 2 : 0; }
  const cx = cam.position.x, cz = cam.position.z; stats.drawn = 0;
  if (SPEEDOFF.trees) { for (const kind of forest) for (const l in kind.lod) kind.lod[l][0].count = kind.lod[l][1].count = 0; return; }   // the speed test, with the woods taken away
  for (const kind of forest) {
    if (SPEEDOFF.leafy && !kind.K.bush && kind.K.h < 20) { for (const l in kind.lod) kind.lod[l][0].count = kind.lod[l][1].count = 0; continue; }   // the speed test, with the leafy trees taken away (the pines are the two tall kinds)
    const cnt = { near: 0, mid: 0, far: 0 }, L = kind.lod, bush = kind.K.bush, midR = bush ? RANGE.bushMid : RANGE.mid, nearR = bush ? RANGE.near * 0.8 : RANGE.near, farR = bush ? (RANGE.bushFar || 0) : RANGE.far, maxR = Math.max(farR, midR);
    for (const t of kind.trees) {
      const rx = t.x - cx, rz = t.z - cz, d = Math.hypot(rx, rz); if (d > maxR) continue;
      if (d > 40) {   // out of sight: skip it, unless it stands where its shadow can fall into view
        const casts = !bush && d < SH_HALF * 1.42 + 45;   /* inside the box the near shadows are drawn in, or standing where its shadow can reach into it, wherever the sun is */
        if (!casts) { sph.center.set(t.x, t.y, t.z); sph.radius = t.r; if (!frustum.intersectsSphere(sph)) continue; }
      }
      const lod = d < nearR && L.near ? 'near' : d < midR || !L.far ? 'mid' : 'far', pair = L[lod]; if (!pair) continue;
      const i = cnt[lod]++, arr = pair[0].instanceMatrix.array, o = i * 16; t.m.toArray(arr, o);
      if (d > maxR * 0.86) { const k = Math.max(0.02, 1 - smooth(maxR * 0.86, maxR, d)); for (let e = 0; e < 11; e++) if ((e & 3) !== 3) arr[o + e] *= k; }   // rises out of the haze at the edge of sight
      if (pair[1].instanceColor) pair[1].instanceColor.array.set(t.c, i * 3);
    }
    for (const lod of LODS) if (L[lod]) { const [b, l] = L[lod], n = cnt[lod]; b.count = l.count = n; if (n) { const im = b.instanceMatrix; im.clearUpdateRanges(); im.addUpdateRange(0, n * 16); im.needsUpdate = true; if (l.instanceColor) { const ic = l.instanceColor; ic.clearUpdateRanges(); ic.addUpdateRange(0, n * 3); ic.needsUpdate = true; } } b.visible = l.visible = n > 0; stats.drawn += n; }
  }
}

// ---------- grass: a carpet of clumps that follows you ----------
let grassMesh = null, grassB = null; const GC = 14, GN = 5, GPER = 1500, GA = Math.round(GPER * 0.6), GB = GPER - GA, grassCells = [], PLANTS = [];   // GA fine tufts and GB broad ones to a cell
function plantGeo(build) {   // a small plant from flat coloured faces; tri(a, b, c, colourA[, colourB, colourC])
  const pos = [], col = [], nor = [], tri = (a, b, c, ca, cb = ca, cc = ca) => { for (const [p, q] of [[a, ca], [b, cb], [c, cc]]) { pos.push(p[0], p[1], p[2]); col.push(q[0], q[1], q[2]); nor.push(0, 1, 0); } }; build(tri);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return g;
}
async function buildGrass(gltf) {
  let geo, geoB, mat;
  {   // painted tufts: a few crossed cards of blades, dark at the root, each tuft its own green (the pictures are blade.webp)
    let sd = 7; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }; const f = PNT.trees;
    const tuft = n => { const P = f(n + '.p'), g = new THREE.BufferGeometry(), c = P.length / 3, a = new Float32Array(c * 4); let h = 0; for (let i = 1; i < P.length; i += 3) h = Math.max(h, P[i]); for (let i = 0; i < c; i++) { const t = P[i * 3 + 1] / h; a[i * 4 + 1] = t; a[i * 4 + 3] = 0.35 + 0.65 * t; } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(P.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.BufferAttribute(f(n + '.u'), 2)); g.setAttribute('aC', new THREE.BufferAttribute(a, 4)); g.setIndex(new THREE.BufferAttribute(f(n + '.i'), 1)); return g; };
    geo = tuft('g1'); geoB = tuft('g3'); mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1, metalness: 0, envMapIntensity: 0.9 });
    // and the small things that grow in it. Each is a few flat faces; its colours are its own, so only light and shade are laid over them.
    const LC = hex => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; }, dim = (c, k) => c.map(v => v * k);
    const kinds = [
      { name: 'dandelion', per: LOW ? 14 : 22, camp: 0.5, size: [1.2, 1.8], geo: plantGeo(tri => { const D = LC(0x3e6a25), M = LC(0x5f8a2e), S = LC(0x86a34a), Y = LC(0xf2c41a), O = LC(0xd98a12);
          for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283 + r() * 0.6, len = 0.1 + r() * 0.05, c = Math.cos(a), s2 = Math.sin(a), w = 0.027, m1 = [c * len * 0.55 - s2 * w, 0.028, s2 * len * 0.55 + c * w], m2 = [c * len * 0.55 + s2 * w, 0.028, s2 * len * 0.55 - c * w]; tri([0, 0.004, 0], m1, m2, D, M, M); tri(m1, [c * len, 0.012, s2 * len], m2, M, S, D); }
          const hx = 0.012, hz = -0.008, hy = 0.15, R = 0.03; tri([-0.005, 0, 0], [0.005, 0, 0], [hx, hy, hz], S);
          for (let i = 0; i < 6; i++) { const a0 = i / 6 * 6.283, a1 = (i + 1) / 6 * 6.283; tri([hx, hy + 0.014, hz], [hx + Math.cos(a0) * R, hy, hz + Math.sin(a0) * R], [hx + Math.cos(a1) * R, hy, hz + Math.sin(a1) * R], O, Y, Y); }
          tri([hx - R, hy, hz], [hx + R, hy, hz], [hx, hy + 0.03, hz], Y, Y, O); tri([hx, hy, hz - R], [hx, hy, hz + R], [hx, hy + 0.03, hz], Y, Y, O); }) },
      { name: 'clover', per: LOW ? 16 : 26, camp: 0.6, size: [1.3, 2.0], geo: plantGeo(tri => { const C1 = LC(0x2f5e2a), C2 = LC(0x4f8236), W = LC(0xece5d4), Pk = LC(0xd9b5c0);
          for (let i = 0; i < 9; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * 0.15, x = Math.cos(a) * d, z = Math.sin(a) * d, y = 0.022 + r() * 0.03, rot = r() * 6.283, R = 0.021 + r() * 0.009, k = 0.85 + r() * 0.3; for (let q = 0; q < 3; q++) { const b = rot + q * 2.094; tri([x, y, z], [x + Math.cos(b - 0.62) * R, y + 0.005, z + Math.sin(b - 0.62) * R], [x + Math.cos(b + 0.62) * R, y + 0.005, z + Math.sin(b + 0.62) * R], dim(C2, k), dim(C1, k), dim(C1, k)); } }
          for (let i = 0; i < 2; i++) { const x = (r() - 0.5) * 0.18, z = (r() - 0.5) * 0.18, y = 0.062; tri([x - 0.002, 0, z], [x + 0.002, 0, z], [x, y, z], C1); tri([x - 0.013, y, z], [x + 0.013, y, z], [x, y + 0.026, z], Pk, Pk, W); tri([x, y, z - 0.013], [x, y, z + 0.013], [x, y + 0.026, z], Pk, Pk, W); } }) },
      { name: 'plantain', per: LOW ? 9 : 14, camp: 0.4, size: [1.2, 1.9], geo: plantGeo(tri => { const P1 = LC(0x789c3a), P2 = LC(0x55782b), Br = LC(0x6b5a34);
          for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + r() * 0.7, len = 0.12 + r() * 0.05, w = 0.04, c = Math.cos(a), s2 = Math.sin(a), l = [c * len * 0.5 - s2 * w, 0.028, s2 * len * 0.5 + c * w], rr = [c * len * 0.5 + s2 * w, 0.028, s2 * len * 0.5 - c * w], mid = [c * len * 0.55, 0.046, s2 * len * 0.55], t = [c * len, 0.018, s2 * len];
            tri([0, 0, 0], l, mid, P2, P1, P1); tri(l, t, mid, P1, dim(P1, 1.12), P1); tri([0, 0, 0], mid, rr, dim(P2, 0.85), dim(P1, 0.85), dim(P2, 0.85)); tri(mid, t, rr, dim(P1, 0.85), dim(P1, 0.95), dim(P2, 0.85)); }
          tri([-0.004, 0, 0], [0.004, 0, 0], [0.01, 0.17, 0.005], P1, P1, Br); tri([0.003, 0.11, 0.003], [0.017, 0.12, 0.007], [0.012, 0.21, 0.006], Br); }) },
      { name: 'daisy', per: LOW ? 26 : 40, camp: 0.75, drift: [0.045, 0.5], size: [1.3, 1.9], geo: plantGeo(tri => { const Wt = LC(0xf4f1e6), Sh = LC(0xcfd2c4), Yc = LC(0xe9b820), St = LC(0x5f8a2e), Sd = LC(0x41682a);
          for (let i = 0; i < 3; i++) { const a = i * 2.094 + r() * 1.2, d = 0.03 + r() * 0.07, bx = Math.cos(a) * d, bz = Math.sin(a) * d, h = 0.085 + r() * 0.07, tx = bx + Math.cos(a) * 0.03, tz = bz + Math.sin(a) * 0.03, R = 0.027 + r() * 0.008;
            tri([bx - 0.004, 0, bz], [bx + 0.004, 0, bz], [tx, h, tz], Sd, Sd, St); tri([bx - 0.02, 0, bz + 0.01], [bx + 0.01, 0, bz - 0.01], [bx - 0.03, 0.05, bz - 0.02], Sd, Sd, St);
            const lift = q => h + Math.cos(q - a) * 0.008; for (let q = 0; q < 5; q++) { const b = q * 1.2566 + a; tri([tx + Math.cos(b - 0.5) * 0.009, h + 0.003, tz + Math.sin(b - 0.5) * 0.009], [tx + Math.cos(b + 0.5) * 0.009, h + 0.003, tz + Math.sin(b + 0.5) * 0.009], [tx + Math.cos(b) * R, lift(b), tz + Math.sin(b) * R], q % 2 ? Sh : Wt, q % 2 ? Sh : Wt, Wt); }
            tri([tx - 0.009, h + 0.004, tz - 0.005], [tx + 0.009, h + 0.004, tz - 0.005], [tx, h + 0.006, tz + 0.01], Yc); } }) },
      { name: 'seedgrass', per: LOW ? 12 : 20, wild: true, size: [0.85, 1.3], geo: plantGeo(tri => { const G1 = LC(0x5f7f30), Sw = LC(0xa9a055), Hd = LC(0xc7b26c);
          for (let i = 0; i < 5; i++) { const a = r() * 6.283, d = r() * 0.08, bx = Math.cos(a) * d, bz = Math.sin(a) * d, lean = 0.08 + r() * 0.2, h = 0.55 + r() * 0.45, tx = bx + Math.cos(a) * lean, tz = bz + Math.sin(a) * lean, px = -Math.sin(a) * 0.012, pz = Math.cos(a) * 0.012;
            tri([bx - px, 0, bz - pz], [bx + px, 0, bz + pz], [tx, h, tz], G1, G1, Sw); tri([tx - px * 1.3, h - 0.09, tz - pz * 1.3], [tx + px * 1.3, h - 0.08, tz + pz * 1.3], [tx + Math.cos(a) * 0.03, h + 0.07, tz + Math.sin(a) * 0.03], Hd, Hd, Sw); } }) },
    ];
    for (const K of kinds) PLANTS.push(K);
  }
  const blades = new THREE.MeshStandardMaterial({ map: PNT.T.blade, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.9, metalness: 0, envMapIntensity: 0.7, alphaToCoverage: true });
  for (const mt of [mat, blades]) mt.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time;
    sh.vertexShader = (mt === blades ? 'attribute vec4 aC; varying vec4 vC;\n' : '') + 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      ${mt === blades ? 'vC = aC;' : ''} vec3 ip = instanceMatrix[3].xyz; float fade = 1.0 - smoothstep(${(GC * GN * 0.5 - 14).toFixed(1)}, ${(GC * GN * 0.5 - 3).toFixed(1)}, distance(ip.xz, cameraPosition.xz));
      transformed *= fade; float ph = ip.x * 0.7 + ip.z * 0.53;
      transformed.x += (sin(uTime * 1.5 + ph) * 0.07 + sin(uTime * 3.3 + ph * 2.1) * 0.03) * position.y;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);');
    if (mt === blades) sh.fragmentShader = 'varying vec4 vC;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= mix(0.95, 2.1, vC.g);').replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vC.a; reflectedLight.directSpecular *= 0.2; reflectedLight.indirectSpecular *= 0.2;');
  };
  const inst = (g2, n, mt = mat) => { const m = new THREE.InstancedMesh(g2, mt, GN * GN * n); m.frustumCulled = false; m.receiveShadow = true; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(GN * GN * n * 3), 3); scene.add(m); return m; };
  grassMesh = inst(geo, GA, blades); if (GB) grassB = inst(geoB, GB, blades); for (const K of PLANTS) K.mesh = inst(K.geo, K.per);
  for (let i = 0; i < GN * GN; i++) grassCells.push({ cx: 1e9, cz: 1e9 });
}
const GK = 1, gcol = new THREE.Color(), gA = new THREE.Color(GRASS_A), gB = new THREE.Color(GRASS_B), gDry = new THREE.Color(0xa39a4c), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
function fillGrassCell(slot, cx, cz) {
  const base = slot * GPER; let s = ((cx * 73856093) ^ (cz * 19349663)) >>> 0; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < GPER; i++) {
    const GM = i < GA ? grassMesh : grassB, gi = i < GA ? slot * GA + i : slot * GB + i - GA;
    const x = (cx + r()) * GC, z = (cz + r()) * GC, sc = 0.24 + r() * 0.2, yaw = r() * 6.283, shade = r();
    const patch = fbm(x * 0.06 + 31, z * 0.06 + 17, 3), fm = flatMask(x, z), camp = fm < 0.05, wild = smooth(0.04, 0.45, fm);   // wild: 0 on the camp's mown ground, 1 out in the open country
    if (Math.abs(x) > EDGE + 30 || Math.abs(z) > EDGE + 30 || clayAt(x, z) > 0.3 + r() * 0.2 || (!camp && patch > 0.66 + r() * 0.1) || (camp && inFootprint(x, z))) { GM.setMatrixAt(gi, ZERO); continue; }
    dummy.position.set(x, heightAt(x, z) - 0.03, z); dummy.rotation.set(0, yaw, 0); const hr = r(), wide = lerp(0.85 + hr * 0.6, 1.7 + hr * 1.2, wild); dummy.scale.set(wide, wide * lerp(0.62 + r() * 0.4, 1.05 + r() * 0.7, wild), wide); /* the camp is kept cut short and even; the grass grows long only beyond it */ dummy.updateMatrix(); GM.setMatrixAt(gi, dummy.matrix);
    { const mb = clamp(fbm(x * 0.021 + 9, z * 0.021 + 4, 3) * 290 - 20, 0, 255) / 255, k = (0.9 + shade * 0.25) * lerp(0.62, 1, shadeAt(x, z)), w = clamp(smooth(0.3, 0.7, mb) + (r() - 0.5) * 0.9, 0, 1); GM.setColorAt(gi, gcol.setRGB(lerp(0.80, 1.42, w) * k, lerp(1.02, 1.30, w) * k, lerp(0.62, 0.80, w) * k)); }   // every tuft its own green, some gone toward straw
  }
  // the small plants: dandelions, clover, plantain, daisies in drifts; seed grass only out in the long grass
  for (const K of PLANTS) for (let i = 0; i < K.per; i++) { const gi = slot * K.per + i, x = (cx + r()) * GC, z = (cz + r()) * GC, yaw = r() * 6.283, q = r(), keep = r(), k0 = r(), wild = smooth(0.04, 0.45, flatMask(x, z));
    if (Math.abs(x) > EDGE + 30 || Math.abs(z) > EDGE + 30 || clayAt(x, z) > 0.22 || (wild < 0.05 && inFootprint(x, z)) || (K.wild ? wild < 0.7 : keep > lerp(K.camp, 1, wild)) || (K.drift && fbm(x * K.drift[0] + 51, z * K.drift[0] + 23, 2) < K.drift[1])) { K.mesh.setMatrixAt(gi, ZERO); continue; }
    const sc = lerp(K.size[0], K.size[1], q); dummy.position.set(x, heightAt(x, z) - 0.004, z); dummy.rotation.set(0, yaw, 0); dummy.scale.set(sc, sc * (K.wild ? 1 : lerp(0.8, 1.15, wild)), sc); dummy.updateMatrix(); K.mesh.setMatrixAt(gi, dummy.matrix);
    const k = (0.9 + k0 * 0.2) * lerp(0.6, 1, shadeAt(x, z)); K.mesh.setColorAt(gi, gcol.setRGB(k, k, k)); }
}
function updateGrass(px, pz) {
  if (!grassMesh) return; const c0x = Math.floor(px / GC) - (GN >> 1), c0z = Math.floor(pz / GC) - (GN >> 1); let dirty = false;
  for (let a = 0; a < GN; a++) for (let b = 0; b < GN; b++) { const cx = c0x + a, cz = c0z + b, slot = (((cx % GN) + GN) % GN) * GN + (((cz % GN) + GN) % GN), c = grassCells[slot]; if (c.cx !== cx || c.cz !== cz) { c.cx = cx; c.cz = cz; fillGrassCell(slot, cx, cz); dirty = true; } }
  if (dirty) for (const m of [grassMesh, grassB, ...PLANTS.map(K => K.mesh)]) if (m) { m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
}

// ---------- rocks ----------
function boulder(v) {   // weathered stone: a lump broken along a few planes, its edges worn, lichen and light on its back
  const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position, q = new THREE.Vector3(), cut = [], c = new Float32Array(p.count * 3); for (let k = 0; k < 9; k++) { const a = hash(k, v * 7) * 6.283, y = hash(k * 3, v + 2) * 2 - 1, r = Math.sqrt(1 - y * y); cut.push([Math.cos(a) * r, y, Math.sin(a) * r, 0.62 + 0.3 * hash(k * 5, v + 9)]); }
  for (let i = 0; i < p.count; i++) { q.fromBufferAttribute(p, i); const x = q.x, y = q.y, z = q.z; for (const [a, b, e, d] of cut) { const o = q.x * a + q.y * b + q.z * e - d; if (o > 0) q.addScaledVector(q.clone().set(a, b, e), -o * 0.88); } q.multiplyScalar(1 + (fbm(x * 2.2 + v * 9 + 7, y * 2.2 + z * 2.2 + 11, 3) - 0.45) * 0.16); p.setXYZ(i, q.x, q.y, q.z); const t = (0.62 + 0.38 * smooth(-0.7, 0.8, y)) * (0.85 + 0.3 * vnoise(x * 4 + 9, z * 4 + y * 3 + 5)), m = smooth(0.35, 0.8, y) * smooth(0.45, 0.65, vnoise(x * 3 + 20, z * 3 + 4)) * 0.7; c[i * 3] = lerp(0.25, 0.17, m) * t; c[i * 3 + 1] = lerp(0.235, 0.20, m) * t; c[i * 3 + 2] = lerp(0.20, 0.07, m) * t; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.deleteAttribute('uv'); return asPainted(g, 0);
}
function buildRocks(gltfs) {
  if (SCULPT) {   // boulders cut in facets, pale on top where the light and lichen sit
    for (let v = 0; v < 3; v++) {
      const geo = boulder(v), n = LOW ? 40 : 80, im = new THREE.InstancedMesh(geo, campMat, n);
      for (let i = 0; i < n; i++) {
        let x, z, tries = 0; do { x = (rnd() - 0.5) * 600; z = (rnd() - 0.5) * 600; } while ((trailDT(x, z) < 3.4 || flatMask(x, z) < 0.3 || Math.abs(z - 20) < 7) && tries++ < 30);
        const sc = rnd() < 0.75 ? 0.3 + rnd() * 0.6 : 1.1 + rnd() * 1.6;
        const clear = trailD(x, z) < 3.6;   /* a stone that would now lie on the trail is not put down */
        dummy.position.set(x, heightAt(x, z) + sc * 0.15, z); dummy.rotation.set((rnd() - 0.5) * 0.5, rnd() * 6.283, (rnd() - 0.5) * 0.5); dummy.scale.set(sc * (0.9 + rnd() * 0.5), sc * (0.7 + rnd() * 0.4), sc * (0.9 + rnd() * 0.5)); if (clear) dummy.scale.setScalar(0.0001); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
        const t = 0.85 + rnd() * 0.3; im.setColorAt(i, gcol.setRGB(t, t * 0.98, t * 0.93)); if (sc > 0.7 && !clear) addTrunk(x, z, sc * 0.8, false);
      }
      im.castShadow = im.receiveShadow = true; scene.add(im);
    }
    return;
  }
  gltfs.forEach((gl, gi) => {
    const src = gl.scene.getObjectByProperty('isMesh', true); if (!src) return;
    const n = LOW ? 26 : 48, im = new THREE.InstancedMesh(src.geometry, src.material, n); src.material.envMapIntensity = 0.9;
    for (let i = 0; i < n; i++) {
      let x, z, tries = 0; do { const a = rnd() * 6.283, rr = Math.sqrt(rnd()) * 210; x = Math.cos(a) * rr; z = Math.sin(a) * rr + 105; } while (trailD(x, z) < 3.2 && tries++ < 20);
      const s = rnd() < 0.8 ? 0.25 + rnd() * 0.6 : 1 + rnd() * 1.5;
      dummy.position.set(x, heightAt(x, z) + s * 0.12, z); dummy.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); dummy.scale.set(s * (0.8 + rnd() * 0.5), s * (0.6 + rnd() * 0.4), s * (0.8 + rnd() * 0.5)); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
      if (s > 0.7) addTrunk(x, z, s * 0.75, false);
    }
    im.castShadow = im.receiveShadow = true; scene.add(im);
  });
}

// ---------- the far distance: three ranks of wooded mountains, each with its own slopes, spurs and gullies, fading into the haze ----------
function buildRidges() {
  for (const [half, hgt, lowHex, highHex, fogK, seedK, trees] of [[372, 100, 0x2c4726, 0x526c34, 0.44, 1, 8200], [540, 155, 0x38523a, 0x61765a, 0.36, 2, 4600], [800, 280, 0x4e6252, 0x93958a, 0.29, 3, 0]]) {
    const N = 220, R = 7, pos = [], col = [], lo = new THREE.Color(lowHex), hi = new THREE.Color(highHex), c = new THREE.Color();
    const memo = new Map(), at = (i, j) => { const key = (((i % N) + N) % N) * 16 + j; let v = memo.get(key); if (!v) memo.set(key, v = at0(i, j)); return v; };
    const at0 = (i, j) => {   // a point on the mountain: i round the horizon, j from its foot (0) up its face to the crest and a little down behind
      const k = ((i % N) + N) % N, a = k / N * 6.2832, sq = 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), f = j / (R - 1), wrap = Math.sin(k / N * Math.PI);   // wrap: 0 at the seam, so both ends meet
      const peak = hgt * (0.38 + 0.82 * lerp(fbm(k * 0.05 * seedK + seedK * 11, seedK * 3.7, 3), fbm(seedK * 11, seedK * 3.7, 3), 1 - Math.min(1, wrap * 8)));
      const face = Math.sin(Math.min(1, f / 0.82) * Math.PI * 0.5), prof = f < 0.82 ? Math.pow(face, 1.15) : 1 - (f - 0.82) / 0.18 * 0.22;
      const spur = (fbm(k * 0.36 + seedK * 5, j * 0.8 + seedK, 2) - 0.5) * hgt * 0.42 * Math.sin(f * Math.PI) * Math.min(1, wrap * 8);
      const r = half * sq * (0.93 + f * 0.4) + (fbm(k * 0.27 + 9, j * 1.2 + seedK * 2, 2) - 0.5) * half * 0.06 * Math.sin(f * Math.PI) * Math.min(1, wrap * 8);
      return [Math.cos(a) * r, -45 + (peak + 45) * prof + spur, Math.sin(a) * r];
    };
    const tri = (p, q, s, n) => { const hf = ((p[1] + q[1] + s[1]) / 3 + 45) / (hgt * 1.15 + 45), j = 0.9 + 0.2 * hash(n * 7 + seedK, seedK * 3); c.lerpColors(lo, hi, smooth(0.42, 1.0, hf)); for (const v of [p, q, s]) { pos.push(v[0], v[1], v[2]); col.push(c.r * j, c.g * j, c.b * j); } };
    for (let i = 0; i < N; i++) for (let j = 0; j < R - 1; j++) { const a = at(i, j), b = at(i + 1, j), d = at(i, j + 1), e = at(i + 1, j + 1); if ((i + j) & 1) { tri(a, b, d, i * 31 + j); tri(b, e, d, i * 31 + j + 500); } else { tri(a, b, e, i * 31 + j); tri(a, e, d, i * 31 + j + 500); } }
    {   // the nearer ranks are wooded: firs in tiers, standing in woods with open shoulders between, each on the slope itself
      const on = (i, j) => { const i0 = Math.floor(i), j0 = Math.floor(j), u = i - i0, v = j - j0, a = at(i0, j0), b = at(i0 + 1, j0), d = at(i0, j0 + 1), e = at(i0 + 1, j0 + 1), o = [0, 0, 0];
        for (let k = 0; k < 3; k++) o[k] = (i0 + j0) & 1 ? (u + v <= 1 ? a[k] + u * (b[k] - a[k]) + v * (d[k] - a[k]) : e[k] + (1 - u) * (d[k] - e[k]) + (1 - v) * (b[k] - e[k])) : (u >= v ? a[k] + u * (b[k] - a[k]) + v * (e[k] - b[k]) : a[k] + u * (e[k] - d[k]) + v * (d[k] - a[k])); return o; };
      const tiers = seedK === 1 ? 3 : 2, sides = seedK === 1 ? 5 : 4, dark = new THREE.Color(0x24402a), lite = new THREE.Color(0x4c6a34), tc = new THREE.Color(), jTop = seedK === 1 ? 4.7 : 4.3;
      const firs = [[], [], []], T = LOW ? trees * 0.55 : trees, crest = T * 0.14;   /* the last of them stand along the crest itself, so each range meets the sky in a line of tree tops */
      for (let n = 0; n < T + crest; n++) {
        const top = n >= T, i = hash(n, seedK * 17) * N, j = top ? 4.5 + hash(n * 3 + 1, seedK * 5) * 0.5 : 0.25 + hash(n * 3 + 1, seedK * 5) * (jTop - 0.25);
        const wood = top ? 0.6 : fbm(i * 0.11 + seedK * 3, j * 0.6 + 7, 3) + (hash(n * 13, 5) - 0.5) * 0.16 - Math.max(0, j - jTop + 1.2) * 0.12; if (wood < 0.37) continue;   // glades and bare shoulders
        const [x, y0, z] = on(i, j), s = (16 + hash(n * 5, seedK) * 12) * (seedK === 1 ? 1 : 1.25), rad = s * 0.21, a0 = hash(n * 9, 3) * 6.28, y = y0 - s * 0.06; tc.lerpColors(dark, lite, hash(n * 11, seedK) * 0.8 + (wood - 0.44) * 0.5);
        const kk = seedK === 1 ? n % 3 : n % 2; firs[kk].push([x, y, z, s, a0, 0.75 + 0.4 * hash(n * 11, seedK)]);
      }
      ['pineA', 'pineB', 'ash'].forEach((k, i) => { const P = PICS[k], L = firs[i]; if (!L.length) return; const o = new THREE.InstancedMesh(P.geo, P.mat, L.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color(); L.forEach(([x, y, z, s, a, t], j) => { const w = s * (i === 2 ? 0.8 : 1.15) / P.H; o.setMatrixAt(j, m.compose(new THREE.Vector3(x, y, z), q.setFromAxisAngle(up, a), new THREE.Vector3(w, w, w))); o.setColorAt(j, c.setRGB(t, t, t * 0.95)); }); o.frustumCulled = false; o.userData.noFar = true; scene.add(o); });   // the same painted trees as stand round the camp
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const g2 = asPainted(g, 0); { const a = g2.attributes.aS; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 0.03, a.getY(i) * 0.03); }
    /* the ranges once had a weaker haze of their own (fogK), which left the woods in front of them paler than they were: the one rule in the renderer now does for both */
    const mesh = new THREE.Mesh(g2, campMat); mesh.frustumCulled = false; scene.add(mesh);
  }
}

