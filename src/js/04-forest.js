// ---------- trees: grown procedurally with photographic bark and leaves, then planted as instances ----------
const time = { value: 0 }, sunVU = { value: new THREE.Vector3() };
function leafMaterial(map, far) {
  const m = new THREE.MeshStandardMaterial({ map, alphaTest: far ? 0.2 : 0.34, side: THREE.DoubleSide, roughness: 0.72, metalness: 0, envMapIntensity: 0.9 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time; sh.uniforms.uSunV = sunVU;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = instanceMatrix[3].xyz; float ph = ip.x * 0.31 + ip.z * 0.27 + position.y * 0.35;
        float sw = (0.5 * sin(uTime * 0.9 + ph) + 0.3 * sin(uTime * 2.1 + ph * 1.7)) * 0.012 * position.y;
        transformed.x += sw; transformed.z += sw * 0.6;
      #endif`);
    // light coming through the leaves when you look toward the sun
    sh.fragmentShader = 'uniform vec3 uSunV;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float through = pow(max(dot(normalize(vViewPosition), -uSunV), 0.0), 3.0);
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.72, 0.42) * through * 1.9;`);
  };
  return m;
}
const KINDS = {   // preset and target height in metres
  pineA: { preset: 'Pine Large', h: 27, seed: 11 }, pineB: { preset: 'Pine Large', h: 23, seed: 4242 },
  oak: { preset: 'Oak Large', h: 17, seed: 77 }, ash: { preset: 'Ash Large', h: 15, seed: 31 }, aspen: { preset: 'Aspen Medium', h: 11, seed: 5, tint: 0x9db36a },
  bush: { preset: 'Bush 1', h: 1.9, seed: 3, bush: true } };
// three versions of every tree: full detail beside you, a lighter one across the clearing, a sketch on the far slope
const LODS = ['near', 'mid', 'far'], RANGE = SCULPT ? (LOW ? { near: 28, mid: 100, far: 340, bushMid: 50, bushFar: 120 } : { near: 46, mid: 150, far: 440, bushMid: 75, bushFar: 175 }) : LOW ? { near: 0, mid: 62, far: 200, bushMid: 48 } : { near: 30, mid: 112, far: 300, bushMid: 80 };
const forest = [], stats = { trees: 0, tris: {} }, dummy = new THREE.Object3D();
const triCount = g => (g.index ? g.index.count : g.attributes.position.count) / 3;
function growPhoto(name) {
  const K = KINDS[name], out = {};
  for (const lod of LODS) {
    if ((lod === 'near' && LOW) || (lod === 'far' && K.bush)) continue;   // (photo look only)
    const t = new Tree(); t.loadPreset(K.preset);
    const o = t.options, lv = o.branch.levels; o.seed = K.seed;
    const each = (obj, f) => { for (const k in obj) obj[k] = f(obj[k], +k); };
    if (K.bush && lod === 'near') { each(o.branch.sections, v => Math.max(2, Math.round(v * 0.34))); each(o.branch.segments, () => 3); each(o.branch.children, (v, k) => k === lv - 1 ? Math.max(2, Math.round(v * 0.6)) : v); o.leaves.count = Math.max(2, Math.round(o.leaves.count * 0.45)); o.leaves.size *= 1.5; }
    if (lod === 'mid') {
      each(o.branch.sections, v => Math.max(3, Math.round(v * 0.4))); each(o.branch.segments, v => Math.max(3, Math.round(v * 0.5)));
      if (o.type === 'evergreen') { o.branch.children['0'] = Math.round(o.branch.children['0'] * 0.42); o.leaves.count = Math.max(4, Math.round(o.leaves.count * 0.6)); o.leaves.size *= 1.7; }
      else { each(o.branch.sections, v => Math.max(2, Math.round(v * 0.7))); each(o.branch.children, (v, k) => k === lv - 1 ? Math.max(2, Math.round(v * (K.bush ? 0.3 : 0.36))) : k === lv - 2 ? Math.max(2, Math.round(v * 0.62)) : v); o.leaves.count = Math.max(2, Math.round(o.leaves.count * (K.bush ? 0.3 : 0.5))); o.leaves.size *= K.bush ? 2.3 : 2.1; }
    }
    if (lod === 'far') {
      each(o.branch.sections, (v, k) => k === 0 ? 4 : 2); each(o.branch.segments, () => 3);
      if (o.type === 'evergreen') { o.branch.children['0'] = Math.round(o.branch.children['0'] * 0.2); o.leaves.count = 4; o.leaves.size *= 2.7; }
      else { each(o.branch.children, (v, k) => k < lv ? Math.max(2, Math.round(v * (k === lv - 1 ? 0.25 : 0.45))) : v); o.leaves.count = Math.max(2, Math.round(o.leaves.count * 0.3)); o.leaves.size *= 3.6; }
    }
    t.generate();
    const bg = t.branchesMesh.geometry, lg = t.leavesMesh.geometry; bg.computeBoundingBox();
    const sc = K.h / (bg.boundingBox.max.y - bg.boundingBox.min.y); bg.scale(sc, sc, sc); lg.scale(sc, sc, sc); lg.computeBoundingSphere();
    // shade the crown as one soft mass rather than a pile of flat cards
    { const p = lg.attributes.position, n = lg.attributes.normal, c = new THREE.Vector3(0, K.h * 0.55, 0), v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).sub(c).normalize().multiplyScalar(0.75); v.y += 0.45; v.normalize(); n.setXYZ(i, v.x, v.y, v.z); } }
    const bm = t.branchesMesh.material, lmap = t.leavesMesh.material.map;
    for (const k of ['map', 'normalMap', 'aoMap', 'roughnessMap']) if (bm[k]) bm[k].anisotropy = 8;
    lmap.anisotropy = 8;
    const bark = new THREE.MeshStandardMaterial({ map: bm.map, normalMap: lod === 'far' ? null : bm.normalMap, aoMap: bm.aoMap, roughnessMap: bm.roughnessMap, roughness: 1, metalness: 0, color: 0xd8d2c8 });
    const leaf = leafMaterial(lmap, lod !== 'near'); leaf.color.setHex(K.tint || (name.startsWith('pine') ? 0x8fa672 : 0xb4c08c));
    const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: lmap, alphaTest: 0.3, side: THREE.DoubleSide });
    out[lod] = { bg, lg, bark, leaf, depth, tris: triCount(bg) + triCount(lg) };
  }
  stats.tris[name] = LODS.map(l => out[l] ? out[l].tris : 0);
  return out;
}

// ---------- sculpted foliage: the low-poly idea, built with more care and lit like the real thing ----------
function sculptMaterial(hex) {
  const m = new THREE.MeshStandardMaterial({ color: hex, vertexColors: true, flatShading: true, roughness: 0.86, metalness: 0, envMapIntensity: 0.85 });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time; sh.uniforms.uSunV = sunVU;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      #ifdef USE_INSTANCING
        vec3 ip = instanceMatrix[3].xyz; float ph = ip.x * 0.31 + ip.z * 0.27;
        float sw = (0.5 * sin(uTime * 0.8 + ph) + 0.3 * sin(uTime * 1.9 + ph * 1.7 + position.y * 0.2)) * 0.011 * position.y;
        transformed.x += sw; transformed.z += sw * 0.6;
      #endif`);
    sh.fragmentShader = 'uniform vec3 uSunV;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float through = pow(max(dot(normalize(vViewPosition), -uSunV), 0.0), 3.0);
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.74, 0.46) * through * 0.75;`);
  };
  return m;
}
const barkSrc = {};
function barkOf(preset, far) {
  if (!barkSrc[preset]) { const t = new Tree(); t.loadPreset(preset); barkSrc[preset] = t.branchesMesh.material; for (const k of ['map', 'normalMap', 'aoMap', 'roughnessMap']) if (barkSrc[preset][k]) barkSrc[preset][k].anisotropy = 8; }
  const bm = barkSrc[preset]; return new THREE.MeshStandardMaterial({ map: bm.map, normalMap: far ? null : bm.normalMap, aoMap: bm.aoMap, roughnessMap: bm.roughnessMap, roughness: 1, metalness: 0, color: 0xd8d2c8 });
}
// painted bark for the stylized look: one colour per species, cut in facets, darker at the root, with broad soft patches
const BARK_COL = { pineA: 0x614939, pineB: 0x5b4434, oak: 0x574a3d, ash: 0x70685c, aspen: 0xb0aa96, bush: 0x4f4132 }, barkMats = {};
function paintedBark(name) { return barkMats[name] || (barkMats[name] = new THREE.MeshStandardMaterial({ color: BARK_COL[name], vertexColors: true, flatShading: true, roughness: 0.93, metalness: 0, envMapIntensity: 0.85 })); }
function paintTrunk(g, h) {
  const p = g.attributes.position, c = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), v = (0.62 + 0.38 * smooth(0, h * 0.14, y)) * (0.84 + 0.3 * vnoise(x * 2.1 + z * 1.3 + 5, y * 0.55 + z * 1.7)); c[i * 3] = v * 1.03; c[i * 3 + 1] = v; c[i * 3 + 2] = v * 0.95; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
function facets() {   // a growing list of flat triangles, each wound to face outward
  const pos = [], col = [], a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  return { pos, col, tri(p, q, r, out, cp, cq, cr) { a.subVectors(q, p); b.subVectors(r, p); n.crossVectors(a, b); const flip = n.dot(out) < 0, v = flip ? [p, r, q] : [p, q, r], c = flip ? [cp, cr, cq] : [cp, cq, cr]; for (let i = 0; i < 3; i++) { pos.push(v[i].x, v[i].y, v[i].z); col.push(c[i], c[i], c[i]); } },
    build() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.computeBoundingSphere(); return g; } };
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
const ICO = [new THREE.IcosahedronGeometry(1, 0), new THREE.IcosahedronGeometry(1, 1)];
function addBlob(F, c, r, detail, shade, sd) {   // a rounded, slightly lumpy mass of leaves
  const p = ICO[detail].attributes.position, v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], cs = [0, 0, 0], out = new THREE.Vector3();
  for (let i = 0; i < p.count; i += 3) {
    out.set(0, 0, 0);
    for (let k = 0; k < 3; k++) { const x = p.getX(i + k), y = p.getY(i + k), z = p.getZ(i + k), f = 0.8 + 0.42 * hash(Math.round(x * 9) + sd * 131, Math.round(y * 9) * 31 + Math.round(z * 9) * 57 + sd); v[k].set(c.x + x * r * f, c.y + y * r * f * 0.8, c.z + z * r * f); cs[k] = shade * (0.64 + 0.36 * smooth(-0.7, 0.9, y)); out.x += x; out.y += y; out.z += z; }
    F.tri(v[0], v[1], v[2], out, cs[0], cs[1], cs[2]);
  }
}
function clusters(pts, N) {   // gather the leaf positions of a grown tree into N masses
  const seeds = [pts[0]]; const dmin = new Float32Array(pts.length).fill(1e9);
  while (seeds.length < N) { let bi = 0, bd = -1; const s = seeds[seeds.length - 1]; for (let i = 0; i < pts.length; i++) { const d = pts[i].distanceToSquared(s); if (d < dmin[i]) dmin[i] = d; if (dmin[i] > bd) { bd = dmin[i]; bi = i; } } seeds.push(pts[bi]); }
  const acc = seeds.map(() => ({ c: new THREE.Vector3(), n: 0, r: 0 })), own = new Int32Array(pts.length);
  for (let i = 0; i < pts.length; i++) { let bi = 0, bd = 1e9; for (let k = 0; k < N; k++) { const d = pts[i].distanceToSquared(seeds[k]); if (d < bd) { bd = d; bi = k; } } own[i] = bi; acc[bi].c.add(pts[i]); acc[bi].n++; }
  for (const a of acc) a.c.multiplyScalar(1 / Math.max(1, a.n)); for (let i = 0; i < pts.length; i++) acc[own[i]].r += pts[i].distanceToSquared(acc[own[i]].c);
  for (const a of acc) a.r = Math.sqrt(a.r / Math.max(1, a.n)); return acc.filter(a => a.n > 0);
}
const SCULPT_COL = { pineA: 0x35532c, pineB: 0x3d5a2e, oak: 0x55702c, ash: 0x64802f, aspen: 0x8b9440, bush: 0x4a6329 }, BLOBS = { oak: 17, ash: 15, aspen: 11 };
function growSculpt(name) {
  const K = KINDS[name], out = {}, leaf = sculptMaterial(SCULPT_COL[name]), bark = paintedBark(name); let sd = K.seed, pts = null, cl = null, top = 0; const rng = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  LODS.forEach((lod, li) => {
    let bg, lg;
    if (name.startsWith('pine')) {   // one shape at every distance, so nothing changes as you walk toward it
      if (li) { out[lod] = { ...out.near, bg: paintTrunk(pineTrunk(K.h, li === 1 ? 6 : 4, li === 1 ? 5 : 3), K.h) }; out[lod].tris = triCount(out[lod].bg) + triCount(out[lod].lg); return; }
      sd = K.seed; bg = paintTrunk(pineTrunk(K.h, 7, 8), K.h); lg = pineFoliage(K.h, 11, 11, rng);
    } else if (K.bush) {
      sd = K.seed; const F = facets(); for (let i = 0; i < 4; i++) { const a = i / 4 * 6.283 + rng(), d = i ? 0.45 + rng() * 0.3 : 0; addBlob(F, new THREE.Vector3(Math.cos(a) * d, 0.42 + rng() * 0.3, Math.sin(a) * d), 0.55 + rng() * 0.3, li === 0 ? 1 : 0, 0.82 + rng() * 0.24, i + 3); }
      lg = F.build(); bg = new THREE.CylinderGeometry(0.03, 0.05, 0.5, 3); bg.translate(0, 0.2, 0); paintTrunk(bg, 4);
    } else {
      const t = new Tree(); t.loadPreset(K.preset); const o = t.options, lv = o.branch.levels; o.seed = K.seed;
      const each = (obj, f) => { for (const k in obj) obj[k] = f(obj[k], +k); };
      each(o.branch.sections, v => Math.max(li ? 2 : 3, Math.round(v * [0.6, 0.4, 0.3][li]))); each(o.branch.segments, v => Math.max(li === 2 ? 3 : 4, Math.round(v * [0.62, 0.5, 0.4][li])));
      if (li === 0) { t.generate(); const lp = t.leavesMesh.geometry.attributes.position; pts = []; for (let i = 0; i + 3 < lp.count; i += 4) pts.push(new THREE.Vector3((lp.getX(i) + lp.getX(i + 2)) / 2, (lp.getY(i) + lp.getY(i + 2)) / 2, (lp.getZ(i) + lp.getZ(i + 2)) / 2)); cl = clusters(pts, BLOBS[name]); }
      o.branch.levels = Math.max(1, lv - (li === 0 ? 1 : 2)); o.leaves.count = 1; t.generate();   // fine twigs are hidden inside the foliage, so they are left out
      bg = t.branchesMesh.geometry; bg.computeBoundingBox(); if (li === 0) { top = bg.boundingBox.max.y; for (const q of pts) top = Math.max(top, q.y); }
      const sc = K.h / top; bg.scale(sc, sc, sc); paintTrunk(bg, K.h);
      // the same masses of leaves at every distance, only cut more coarsely far away
      const F = facets(); sd = K.seed;
      cl.forEach((c, i) => { const r = clamp(c.r * sc * 1.45, K.h * 0.085, K.h * 0.2) * (0.92 + rng() * 0.2); addBlob(F, c.c.clone().multiplyScalar(sc), r, li === 2 ? 0 : 1, (0.78 + 0.26 * clamp(c.c.y * sc / K.h, 0, 1)) * (0.92 + rng() * 0.16), i + 1); });
      lg = F.build();
    }
    out[lod] = { bg, lg, bark, leaf, tris: triCount(bg) + triCount(lg) };
  });
  stats.tris[name] = LODS.map(l => out[l] ? out[l].tris : 0);
  return out;
}
const growKind = name => SCULPT ? growSculpt(name) : growPhoto(name);
function plant(name, G) {
  const K = KINDS[name], list = spots[name], n = list.length, kind = { K, trees: [], lod: {} };
  for (const p of list) { dummy.position.set(p.x, heightAt(p.x, p.z) - 0.25, p.z); dummy.rotation.set(0, p.yaw, 0); dummy.scale.setScalar(p.s); dummy.updateMatrix(); const v = 0.84 + rnd() * 0.3, w = rnd() * 0.12; kind.trees.push({ x: p.x, y: dummy.position.y + K.h * 0.5 * p.s, z: p.z, r: K.h * 0.62 * p.s, m: dummy.matrix.clone(), c: [v * (1 + w), v, v * (1 - w * 0.6)] }); if (!K.bush) addTrunk(p.x, p.z, (name === 'oak' ? 0.5 : 0.36) * p.s, true); }
  for (const lod of LODS) {
    const g = G[lod]; if (!g) continue;
    const b = new THREE.InstancedMesh(g.bg, g.bark, n), l = new THREE.InstancedMesh(g.lg, g.leaf, n);
    b.castShadow = l.castShadow = SCULPT || lod !== 'far'; b.receiveShadow = l.receiveShadow = true; if (g.depth) l.customDepthMaterial = g.depth; if (SCULPT) l.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); b.frustumCulled = l.frustumCulled = false; b.count = l.count = 0;
    scene.add(b, l); kind.lod[lod] = [b, l];
  }
  forest.push(kind); stats.trees += n;
}
// every frame each tree is handed to the version that suits its distance; trees you cannot see are skipped unless their shadow could reach you
const frustum = new THREE.Frustum(), pm = new THREE.Matrix4(), sph = new THREE.Sphere();
const SUNX = SUN.x / Math.hypot(SUN.x, SUN.z), SUNZ = SUN.z / Math.hypot(SUN.x, SUN.z);
function updateForest(cam) {
  frustum.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const cx = cam.position.x, cz = cam.position.z; stats.drawn = 0;
  for (const kind of forest) {
    const cnt = { near: 0, mid: 0, far: 0 }, L = kind.lod, bush = kind.K.bush, midR = bush ? RANGE.bushMid : RANGE.mid, nearR = bush ? RANGE.near * 0.8 : RANGE.near, farR = bush ? (RANGE.bushFar || 0) : RANGE.far, maxR = Math.max(farR, midR);
    for (const t of kind.trees) {
      const rx = t.x - cx, rz = t.z - cz, d = Math.hypot(rx, rz); if (d > maxR) continue;
      if (d > 40) {   // out of sight: skip it, unless it stands where its shadow can fall into view
        const along = rx * SUNX + rz * SUNZ, side = Math.abs(rx * SUNZ - rz * SUNX), casts = SCULPT && !bush && side < SH_HALF + 10 && along > -SH_HALF && along < SH_HALF + (LOW ? 55 : 125);
        if (!casts) { sph.center.set(t.x, t.y, t.z); sph.radius = t.r; if (!frustum.intersectsSphere(sph)) continue; }
      }
      const lod = d < nearR && L.near ? 'near' : d < midR || !L.far ? 'mid' : 'far', pair = L[lod]; if (!pair) continue;
      const i = cnt[lod]++, arr = pair[0].instanceMatrix.array, o = i * 16; t.m.toArray(arr, o);
      if (d > maxR * 0.86) { const k = Math.max(0.02, 1 - smooth(maxR * 0.86, maxR, d)); for (let e = 0; e < 11; e++) if ((e & 3) !== 3) arr[o + e] *= k; }   // rises out of the haze at the edge of sight
      if (pair[1].instanceColor) pair[1].instanceColor.array.set(t.c, i * 3);
    }
    for (const lod of LODS) if (L[lod]) { const [b, l] = L[lod]; l.instanceMatrix.array.set(b.instanceMatrix.array.subarray(0, cnt[lod] * 16)); b.count = l.count = cnt[lod]; b.instanceMatrix.needsUpdate = l.instanceMatrix.needsUpdate = true; if (l.instanceColor) l.instanceColor.needsUpdate = true; b.visible = l.visible = cnt[lod] > 0; stats.drawn += cnt[lod]; }
  }
}

// ---------- grass: a carpet of clumps that follows you ----------
let grassMesh = null; const GC = 14, GN = LOW ? 5 : 7, GPER = SCULPT ? (LOW ? 440 : 820) : LOW ? 420 : 900, grassCells = [];
async function buildGrass(gltf) {
  let geo, mat;
  if (SCULPT) {   // tufts of pointed blades, cut in flat faces like the trees: dark at the root, the ground's green in the body, a warmer green at the tip
    const pos = [], col = [], nor = []; let sd = 7; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    const ROOT = [0.5, 0.58, 0.5], BODY = [0.94, 1.0, 0.82], TIP = [1.26, 1.22, 0.72];
    const V = (x, y, z, c, k) => { pos.push(x, y, z); col.push(c[0] * k, c[1] * k, c[2] * k); nor.push(0, 1, 0); };
    for (let i = 0; i < 6; i++) { const a = i / 5 * 6.283 + r(), d = i ? 0.18 + r() * 0.5 : 0, bx = Math.cos(a) * d, bz = Math.sin(a) * d, w = 0.058 + r() * 0.03, hh = i ? 0.7 + r() * 0.75 : 1.45 + r() * 0.3, fa = a + 1.57 + (r() - 0.5), lean = i ? 0.22 + r() * 0.42 : 0.1, cx = Math.cos(fa) * w, cz = Math.sin(fa) * w, lx = Math.cos(a) * lean, lz = Math.sin(a) * lean;
      const m = 0.5, mx = bx + lx * 0.28, mz = bz + lz * 0.28, my = hh * m, tx = bx + lx, tz = bz + lz, k = 0.9 + r() * 0.2, k2 = k * (r() < 0.5 ? 0.86 : 1.12);   // each blade its own brightness, and one face of it a step apart from the other
      V(bx - cx, 0, bz - cz, ROOT, k); V(bx + cx, 0, bz + cz, ROOT, k); V(mx + cx * 0.8, my, mz + cz * 0.8, BODY, k);
      V(bx - cx, 0, bz - cz, ROOT, k2); V(mx + cx * 0.8, my, mz + cz * 0.8, BODY, k2); V(mx - cx * 0.8, my, mz - cz * 0.8, BODY, k2);
      V(mx - cx * 0.8, my, mz - cz * 0.8, BODY, k); V(mx + cx * 0.8, my, mz + cz * 0.8, BODY, k); V(tx, hh, tz, TIP, k); }
    geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 1, metalness: 0, envMapIntensity: 0.9 });
  } else {
    const src = gltf.scene.getObjectByProperty('isMesh', true) || gltf.scene.children[0]; geo = src.geometry.clone();
    { const n = geo.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0); }
    mat = new THREE.MeshStandardMaterial({ map: src.material.map, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 1, metalness: 0, envMapIntensity: 0.8 });
  }
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = time;
    sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip = instanceMatrix[3].xyz; float fade = 1.0 - smoothstep(${(GC * GN * 0.5 - 14).toFixed(1)}, ${(GC * GN * 0.5 - 3).toFixed(1)}, distance(ip.xz, cameraPosition.xz));
      transformed *= fade; float ph = ip.x * 0.7 + ip.z * 0.53;
      transformed.x += (sin(uTime * 1.5 + ph) * 0.07 + sin(uTime * 3.3 + ph * 2.1) * 0.03) * position.y;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize((viewMatrix * vec4(0.0, 1.0, 0.0, 0.0)).xyz);');
  };
  grassMesh = new THREE.InstancedMesh(geo, mat, GN * GN * GPER); grassMesh.frustumCulled = false; grassMesh.receiveShadow = true;
  grassMesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(GN * GN * GPER * 3), 3);
  for (let i = 0; i < GN * GN; i++) grassCells.push({ cx: 1e9, cz: 1e9 });
  scene.add(grassMesh);
}
const GK = 1, gcol = new THREE.Color(), gA = new THREE.Color(GRASS_A), gB = new THREE.Color(GRASS_B), gDry = new THREE.Color(0xa39a4c), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
function fillGrassCell(slot, cx, cz) {
  const base = slot * GPER; let s = ((cx * 73856093) ^ (cz * 19349663)) >>> 0; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < GPER; i++) {
    const x = (cx + r()) * GC, z = (cz + r()) * GC, sc = 0.24 + r() * 0.2, yaw = r() * 6.283, shade = r();
    const patch = fbm(x * 0.06 + 31, z * 0.06 + 17, 3), fm = flatMask(x, z), camp = fm < 0.05, wild = smooth(0.04, 0.45, fm);   // wild: 0 on the camp's mown ground, 1 out in the open country
    if (Math.abs(x) > EDGE + 30 || Math.abs(z) > EDGE + 30 || clayAt(x, z) > 0.3 + r() * 0.2 || (!camp && patch > 0.66 + r() * 0.1) || (camp && inFootprint(x, z))) { grassMesh.setMatrixAt(base + i, ZERO); continue; }
    dummy.position.set(x, heightAt(x, z) - 0.03, z); dummy.rotation.set(0, yaw, 0); const hr = r(), wide = sc * lerp(1.15, 1.55, wild); dummy.scale.set(wide, lerp(0.1 + hr * 0.035, sc * (0.6 + hr * 0.7), wild), wide); /* the camp is kept cut short and even; the grass grows long only beyond it */ dummy.updateMatrix(); grassMesh.setMatrixAt(base + i, dummy.matrix);
    if (SCULPT) { const mb = clamp(fbm(x * 0.021 + 9, z * 0.021 + 4, 3) * 290 - 20, 0, 255) / 255, k = (0.84 + shade * 0.3) * lerp(0.6, 1, shadeAt(x, z)); gcol.copy(gA).lerp(gB, clamp(smooth(0.3, 0.7, mb) + (r() - 0.5) * 0.5, 0, 1)).multiplyScalar(k); if (r() < 0.06) gcol.lerp(gDry, 0.55); grassMesh.setColorAt(base + i, gcol); }   // every tuft its own green; a few gone to straw, never to white
    else { const dry = r() < 0.16; grassMesh.setColorAt(base + i, dry ? gcol.setRGB(0.46 + shade * 0.12, 0.38 + shade * 0.1, 0.15).multiplyScalar(GK) : gcol.setRGB(0.22 + shade * 0.12, 0.33 + shade * 0.14, 0.07 + shade * 0.04).multiplyScalar(GK)); }
  }
}
function updateGrass(px, pz) {
  if (!grassMesh) return; const c0x = Math.floor(px / GC) - (GN >> 1), c0z = Math.floor(pz / GC) - (GN >> 1); let dirty = false;
  for (let a = 0; a < GN; a++) for (let b = 0; b < GN; b++) { const cx = c0x + a, cz = c0z + b, slot = (((cx % GN) + GN) % GN) * GN + (((cz % GN) + GN) % GN), c = grassCells[slot]; if (c.cx !== cx || c.cz !== cz) { c.cx = cx; c.cz = cz; fillGrassCell(slot, cx, cz); dirty = true; } }
  if (dirty) { grassMesh.instanceMatrix.needsUpdate = true; grassMesh.instanceColor.needsUpdate = true; }
}

// ---------- rocks ----------
function buildRocks(gltfs) {
  if (SCULPT) {   // boulders cut in facets, pale on top where the light and lichen sit
    const mat = new THREE.MeshStandardMaterial({ color: 0x8d8a80, vertexColors: true, flatShading: true, roughness: 0.92, metalness: 0 });
    for (let v = 0; v < 3; v++) {
      const F = facets(); addBlob(F, new THREE.Vector3(0, 0, 0), 1, v === 2 ? 1 : 0, 1.05, 40 + v * 7); const geo = F.build(), n = LOW ? 40 : 80, im = new THREE.InstancedMesh(geo, mat, n);
      for (let i = 0; i < n; i++) {
        let x, z, tries = 0; do { x = (rnd() - 0.5) * 600; z = (rnd() - 0.5) * 600; } while ((trailD(x, z) < 3.4 || flatMask(x, z) < 0.3 || Math.abs(z - 20) < 7) && tries++ < 30);
        const sc = rnd() < 0.75 ? 0.3 + rnd() * 0.6 : 1.1 + rnd() * 1.6;
        dummy.position.set(x, heightAt(x, z) + sc * 0.15, z); dummy.rotation.set((rnd() - 0.5) * 0.5, rnd() * 6.283, (rnd() - 0.5) * 0.5); dummy.scale.set(sc * (0.9 + rnd() * 0.5), sc * (0.7 + rnd() * 0.4), sc * (0.9 + rnd() * 0.5)); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
        const t = 0.85 + rnd() * 0.3; im.setColorAt(i, gcol.setRGB(t, t * 0.98, t * 0.93)); if (sc > 0.7) addTrunk(x, z, sc * 0.8, false);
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

// ---------- the far distance: three ranks of forested ridges fading into the haze ----------
function buildRidges() {
  for (const [half, hgt, hex, fogK, seedK] of [[372, 96, 0x3f5a30, 0.62, 1], [540, 135, 0x4c6140, 0.5, 2], [800, 250, 0x566650, 0.4, 3]]) {
    const N = 120, pos = [], col = [], c = new THREE.Color(hex), pt = (i, y) => { const a = i / N * 6.2832, r = half / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return [Math.cos(a) * r, y, Math.sin(a) * r]; };
    const top = i => { const k = ((i % N) + N) % N; return hgt * (0.42 + 0.75 * fbm(k * 0.09 * seedK + seedK * 11, seedK * 3.7, 3)) + ((k & 1) ? hgt * 0.07 : 0); };
    for (let i = 0; i < N; i++) { const a0 = pt(i, -45), a1 = pt(i + 1, -45), m0 = pt(i, top(i) * 0.55), m1 = pt(i + 1, top(i + 1) * 0.55), t0 = pt(i, top(i)), t1 = pt(i + 1, top(i + 1)); m0[0] *= 1.03; m0[2] *= 1.03; m1[0] *= 1.03; m1[2] *= 1.03; t0[0] *= 1.08; t0[2] *= 1.08; t1[0] *= 1.08; t1[2] *= 1.08;
      for (const [q, k] of [[a0, 0.7], [m0, 0.85], [a1, 0.7], [a1, 0.7], [m0, 0.85], [m1, 0.85], [m0, 0.85], [t0, 1.05], [m1, 0.85], [m1, 0.85], [t0, 1.05], [t1, 1.05]]) { pos.push(q[0], q[1], q[2]); const j = k * (0.94 + 0.12 * hash(i * 13 + seedK, seedK * 7)); col.push(c.r * j, c.g * j, c.b * j); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1, metalness: 0, side: THREE.DoubleSide });
    m.onBeforeCompile = sh => { sh.vertexShader = sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef USE_FOG\n vFogDepth *= ' + fogK.toFixed(2) + ';\n#endif'); };
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh);
  }
}

