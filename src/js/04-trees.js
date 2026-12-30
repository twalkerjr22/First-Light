// ---------- the trees of the painted style ----------
// Near you a tree is a real shape: a trunk and branches in painted bark, and tufts of needles or sprays of leaves painted on small cards that turn every way, lit as one crown (dark inside, bright where the sun
// comes through). Past RANGE.mid it is a picture of that same tree, taken here at load from eight sides, together with how each part of it leans. So the light on it is worked out fresh from wherever the
// sun stands, at every hour, and a wood of thousands of trees costs two triangles a tree.
const treeU = { uTime: time, uSunV: sunVU };
const CROWN_AO = `{ float ao = vC.a; reflectedLight.indirectDiffuse *= ao; reflectedLight.indirectSpecular *= ao * 0.35; reflectedLight.directSpecular *= 0.35; reflectedLight.directDiffuse *= mix(0.72, 1.0, ao); }`;
const THROUGH = `{ float th = pow(max(dot(normalize(vViewPosition), -uSunV), 0.0), 3.0); totalEmissiveRadiance += diffuseColor.rgb * vec3(1.35, 1.05, 0.45) * th * uGlow * mix(0.4, 1.0, vC.a); }`;   // light coming through the leaves when you look toward the sun
const leafGlow = { value: 0.6 };   // how strong that is: follows the sun (skyTick)
function crownMat(map, tint, a0 = 0.33) {
  const m = new THREE.MeshStandardMaterial({ map, color: tint, alphaTest: a0, side: THREE.DoubleSide, roughness: 0.82, metalness: 0, envMapIntensity: 0.9, alphaToCoverage: true });
  m.onBeforeCompile = sh => { Object.assign(sh.uniforms, treeU, { uGlow: leafGlow });
    sh.vertexShader = 'uniform float uTime; attribute vec4 aC; varying vec4 vC;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vC = aC;
      #ifdef USE_INSTANCING
        vec3 ip = instanceMatrix[3].xyz; float ph = ip.x * 0.31 + ip.z * 0.27, sw = (0.5 * sin(uTime * 0.8 + ph) + 0.3 * sin(uTime * 1.9 + ph * 1.7 + position.y * 0.2)) * 0.010 * position.y;
        transformed.x += sw + sin(uTime * 1.3 + position.y * 0.9 + position.z * 1.3) * 0.02 * smoothstep(2.0, 9.0, position.y); transformed.z += sw * 0.6;
      #endif`);
    sh.fragmentShader = 'uniform vec3 uSunV; uniform float uGlow; varying vec4 vC;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= mix(vec3(0.90, 0.92, 0.86), vec3(1.28, 1.20, 1.02), vC.r); diffuseColor.a *= 1.25;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal); nonPerturbedNormal = normal;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + THROUGH).replace('#include <aomap_fragment>', CROWN_AO); };
  m.customProgramCacheKey = () => 'crown'; return m;
}
function barkMat(map, nor, tint = 0xffffff) { const m = new THREE.MeshStandardMaterial({ map, normalMap: nor || null, color: tint, roughness: 0.96, metalness: 0, envMapIntensity: 0.8 }); if (nor) m.normalScale.setScalar(0.6); return m; }
// the kit's pines: brought in, thinned and set to height
function kitPine(n, h, o = {}) {
  const f = PNT.trees, get = part => { if (!f.h[`${n}.${part}.p`]) return null; const P = f(`${n}.${part}.p`), Nn = f(`${n}.${part}.n`), U = f(`${n}.${part}.u`), I = f(`${n}.${part}.i`), N = new Float32Array(P.length); for (let i = 0; i < N.length / 3; i++) for (let k = 0; k < 3; k++) N[i * 3 + k] = Nn[i * 4 + k] / 127; return { P, N, U, I }; };
  const tw = get('twig'), bk = get('bark'), tk = get('trunk'); let H = 0; for (const q of [tw, bk, tk]) if (q) for (let i = 1; i < q.P.length; i += 3) H = Math.max(H, q.P[i]); const S = h / H;
  const crown = keep => {   // each tuft is two crossed cards: eight points. Some are left out and the rest drawn a little larger, so the crown stays as full
    const T = tw.P.length / 24, P = [], N = [], U = [], C = [], I = [], big = Math.min(1.5, Math.pow(1 / keep, 0.42)); let sd = 77; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }; let rad = 0; for (let i = 0; i < tw.P.length; i += 3) rad = Math.max(rad, Math.hypot(tw.P[i], tw.P[i + 2]));
    for (let t = 0; t < T; t++) { const q = r(), tone = r(); if (q > keep) continue; const b = t * 8, c = [0, 0, 0]; for (let k = 0; k < 8; k++) for (let e = 0; e < 3; e++) c[e] += tw.P[(b + k) * 3 + e] / 8; const v0 = P.length / 3;
      for (let k = 0; k < 8; k++) { const j = b + k, x = c[0] + (tw.P[j * 3] - c[0]) * big, y = c[1] + (tw.P[j * 3 + 1] - c[1]) * big, z = c[2] + (tw.P[j * 3 + 2] - c[2]) * big; P.push(x * S, y * S, z * S); N.push(tw.N[j * 3], tw.N[j * 3 + 1], tw.N[j * 3 + 2]); U.push(tw.U[j * 2], tw.U[j * 2 + 1]);
        const ty = y / H, rr = Math.hypot(x, z) / (rad * (1.1 - ty * 0.75)); C.push(tone, 0, 0, clamp(0.34 + 0.5 * rr + 0.28 * ty, 0, 1)); }
      for (const [a, b2, d] of [[0, 1, 2], [0, 2, 3], [4, 5, 6], [4, 6, 7]]) I.push(v0 + a, v0 + b2, v0 + d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aC', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); g.computeBoundingSphere(); return g; };
  const wood = parts => { const P = [], N = [], U = [], I = [], g = new THREE.BufferGeometry(); parts.forEach(([q, mi]) => { if (!q) return; const v0 = P.length / 3, i0 = I.length; for (let i = 0; i < q.P.length; i++) { P.push(q.P[i] * S); N.push(q.N[i]); } for (const u of q.U) U.push(u); for (const i of q.I) I.push(v0 + i); g.addGroup(i0, I.length - i0, mi); });
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere(); return g; };
  const full = wood([[bk, 0], [tk, 1]]), plain = tk ? wood([[tk, 1]]) : full, c1 = crown(o.keep ?? 0.62);
  return { near: { bg: full, lg: c1 }, mid: { bg: plain, lg: c1 } };
}
// a broadleaved tree: the same trunk, limbs and egg of clumps Troy settled on (20 Dec: "I want our trees to look exactly like this one"), its leaves now painted sprays
function paintedBroadleaf(K, li) {
  const B = broadleaf(K, li), p = B.bg.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); uv[i * 2] = 0.52 + 0.10 * Math.atan2(z, x) / 3.1416; uv[i * 2 + 1] = 0.60 - 0.42 * ((y * 0.16) % 1); } B.bg.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); B.bg.computeBoundingSphere();
  return { bg: B.bg, lg: toCrown(leafCards(B.list, [30, 18, 9][li], [0.60, 0.74, 0.95][li], [0.56, 0, 0][li], K.seed * 131 + 17)) };
}
function toCrown(g) {   // the shading worked into the cards' colours becomes how open each is to the sky
  const c = g.attributes.color, n = c.count, a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { const t = (i / 6) | 0; a[i * 4] = hash(t, 31); a[i * 4 + 3] = clamp((c.getY(i) - 0.36) * 1.55, 0.30, 1); } g.setAttribute('aC', new THREE.BufferAttribute(a, 4)); g.deleteAttribute('color'); return g;
}
// ---- the picture of a tree ----
const PICV = 8;
function treePicture(parts, H, WR) {
  const cw = PHONE ? 128 : 256, ch = cw * 2, W = H * WR, rt = new THREE.WebGLRenderTarget(cw * PICV, ch * 2, { samples: 4, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, type: THREE.UnsignedByteType }); rt.texture.anisotropy = 2;
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-W / 2, W / 2, H, 0, 0.1, 200), mk = (P, mode) => new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { t: { value: P.map }, tint: { value: P.tint }, leaf: { value: P.leaf ? 1 : 0 } },
    vertexShader: 'attribute vec4 aC; varying vec2 u; varying vec3 n; varying vec4 c; void main(){ u = uv; n = normal; c = aC; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D t; uniform vec3 tint; uniform float leaf; varying vec2 u; varying vec3 n; varying vec4 c; void main(){ vec4 q = texture2D(t, u); if (leaf > 0.5 && q.a * 1.25 < 0.33) discard; ${mode ? 'gl_FragColor = vec4(normalize(n) * 0.5 + 0.5, leaf > 0.5 ? c.a : 0.7);' : 'vec3 k = q.rgb * tint * (leaf > 0.5 ? mix(vec3(0.90, 0.92, 0.86), vec3(1.28, 1.20, 1.02), c.r) : vec3(1.0)); gl_FragColor = vec4(pow(k, vec3(0.4545)), 1.0);'} }` });
  const ms = parts.map(P => { const o = new THREE.Mesh(P.geo, null); sc.add(o); return [o, mk(P, 0), mk(P, 1)]; }), R = renderer, k0 = R.getClearColor(new THREE.Color()).clone(), a0 = R.getClearAlpha(), rt0 = R.getRenderTarget(), au = R.autoClear, su = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false; R.autoClear = false; R.setRenderTarget(rt); rt.scissorTest = true;
  const lf = parts.find(P => P.leaf), bg = lf ? lf.bg : [0.2, 0.25, 0.1];
  for (let mode = 0; mode < 2; mode++) { for (const m of ms) m[0].material = m[1 + mode]; for (let v = 0; v < PICV; v++) { const a = v / PICV * 6.2831853; cam.position.set(Math.sin(a) * 60, 0, Math.cos(a) * 60); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); rt.viewport.set(v * cw, mode * ch, cw, ch); rt.scissor.set(v * cw, mode * ch, cw, ch); R.setRenderTarget(rt);
      R.setClearColor(mode ? new THREE.Color().setRGB(0.5, 0.75, 0.5, THREE.LinearSRGBColorSpace) : new THREE.Color().setRGB(...bg, THREE.LinearSRGBColorSpace), mode ? 0.6 : 0); R.clear(); R.render(sc, cam); } }
  R.setRenderTarget(rt0); R.setClearColor(k0, a0); R.autoClear = au; R.shadowMap.autoUpdate = su;
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0], 3)); pg.setAttribute('normal', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], 3)); pg.setIndex([0, 1, 2, 0, 2, 3]);
  const U = { tP: { value: rt.texture }, uPW: { value: W }, uPH: { value: H } }, VP = 'uniform float uPW, uPH; varying vec2 vPu; varying vec2 vPa; varying vec2 vPy;\n', VB = `
    vec3 pI = instanceMatrix[3].xyz; float pS = length(instanceMatrix[1].xyz); vec2 cy = vec2(instanceMatrix[0].x, -instanceMatrix[0].z) / pS;
    vec3 dw = isOrthographic ? vec3(viewMatrix[0][2], viewMatrix[1][2], viewMatrix[2][2]) : cameraPosition - pI; vec2 dh = normalize(dw.xz + vec2(1e-5, 0.0)), dl = vec2(cy.x * dh.x - cy.y * dh.y, cy.y * dh.x + cy.x * dh.y);
    float a8 = atan(dl.x, dl.y) / 6.2831853 * ${PICV}.0; if (a8 < 0.0) a8 += ${PICV}.0; vPa = vec2(floor(a8), fract(a8)); vPu = vec2(position.x + 0.5, position.y); vPy = cy;
    vec3 transformed = vec3(dl.y, 0.0, -dl.x) * position.x * uPW + vec3(0.0, position.y * uPH, 0.0);`,
    FP = `uniform sampler2D tP; varying vec2 vPu; varying vec2 vPa; varying vec2 vPy;
    vec4 pic(float row) { vec2 u = vec2(clamp(vPu.x, 0.012, 0.988), clamp(vPu.y, 0.004, 0.996) * 0.5 + row * 0.5); float v0 = floor(vPa.x + 0.5), v1 = v0 > float(${PICV}) - 1.5 ? 0.0 : v0 + 1.0, w = smoothstep(0.3, 0.7, vPa.y); return mix(texture2D(tP, vec2((v0 + u.x) / ${PICV}.0, u.y)), texture2D(tP, vec2((v1 + u.x) / ${PICV}.0, u.y)), w); }\n`;
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, envMapIntensity: 0.9, side: THREE.DoubleSide, alphaToCoverage: true });
  mat.onBeforeCompile = sh => { Object.assign(sh.uniforms, U, treeU, { uGlow: leafGlow }); sh.uniforms.uSunW = PNT.sun; sh.vertexShader = 'uniform vec3 uSunW;\n' + VP + sh.vertexShader.replace('#include <begin_vertex>', VB).replace('#include <shadowmap_vertex>', '#ifdef USE_SHADOWMAP\n worldPosition.xyz += uSunW * uPW * 0.62 * pS;\n#endif\n#include <shadowmap_vertex>');   /* a picture asks for its shade a crown's width nearer the sun, or the tree would stand in its own shadow */
    sh.fragmentShader = 'uniform vec3 uSunV; uniform float uGlow; vec4 vC = vec4(0.5, 0.0, 0.0, 1.0);\n' + FP + sh.fragmentShader.replace('#include <map_fragment>', 'vec4 pA = pic(0.0); float al = (pA.a - 0.40) / max(fwidth(pA.a), 0.0002) + 0.5; if (al < 0.02) discard; vec4 pN = pic(1.0); vC.a = pN.a; diffuseColor.rgb *= pow(pA.rgb, vec3(2.2)); diffuseColor.a = clamp(al, 0.0, 1.0);')
      .replace('#include <normal_fragment_maps>', 'vec3 nT = normalize(pN.xyz * 2.0 - 1.0); normal = normalize(mat3(viewMatrix) * vec3(vPy.x * nT.x + vPy.y * nT.z, nT.y, -vPy.y * nT.x + vPy.x * nT.z));').replace('#include <emissivemap_fragment>', THROUGH).replace('#include <aomap_fragment>', CROWN_AO + ' reflectedLight.directDiffuse *= 0.55 + 0.35 * vC.a;'); };
  mat.customProgramCacheKey = () => 'treepic';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); depth.onBeforeCompile = sh => { Object.assign(sh.uniforms, U); sh.vertexShader = VP + sh.vertexShader.replace('#include <begin_vertex>', VB); sh.fragmentShader = FP + sh.fragmentShader.replace('#include <map_fragment>', 'if (pic(0.0).a < 0.4) discard;'); }; depth.customProgramCacheKey = () => 'treepicD';
  return { pic: true, geo: pg, mat, depth, H, W };
}
const PICS = {};   // the pictures by kind: the far hills plant with them too
const LEAF_TINT = { pineA: 0xd2f2d8, pineB: 0xdcf4d2, pineY: 0xe0f6d0, oak: 0xd6bf94, ash: 0xe2c896, aspen: 0xf0d49a, bush: 0xccb88c };
function growKind(name) {
  const K = KINDS[name], T = PNT.T, tint = new THREE.Color(LEAF_TINT[name]), pine = name.startsWith('pine'), leaf = crownMat(pine ? T.tuft : T.leaf, tint), out = {};
  if (pine) { const [src, keep] = { pineA: ['t1', 0.55], pineB: ['t2', 0.62], pineY: ['s0', 0.8] }[name], G = kitPine(src, K.h, { keep }), bark = [barkMat(T.bark, null, 0xe0c8b0), barkMat(T.trunk, T.trunk_n, 0xffe6d0)]; for (const l of ['near', 'mid']) out[l] = { ...G[l], bark, leaf }; }
  else if (K.bush) { let sd = K.seed; const rng = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, bl = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + rng(), d = i ? 0.45 + rng() * 0.3 : 0; bl.push({ p: new THREE.Vector3(Math.cos(a) * d, 0.42 + rng() * 0.4, Math.sin(a) * d), r: 0.55 + rng() * 0.32, sh: 0.84 + rng() * 0.2 }); }
    const bg = new THREE.CylinderGeometry(0.03, 0.05, 0.5, 5); bg.translate(0, 0.2, 0); const bark = barkMat(T.bark); out.near = { bg, lg: toCrown(leafCards(bl, 18, 0.62, 0.6, K.seed * 7 + 3)), bark, leaf }; out.mid = out.near; }
  else { const bark = barkMat(T.trunk, null, 0xb8a48c); out.near = { ...paintedBroadleaf(K, 0), bark, leaf }; out.mid = out.near; }
  if (!K.bush) { const N = out.near, bm = Array.isArray(N.bark) ? N.bark : [N.bark], parts = [{ geo: N.lg, map: leaf.map, tint, leaf: true, bg: pine ? [0.30, 0.34, 0.12] : [0.32, 0.40, 0.18] }];
    const sub = (gi, mi) => { const g = new THREE.BufferGeometry(); for (const k in N.bg.attributes) g.setAttribute(k, N.bg.attributes[k]); if (N.bg.groups.length) { const q = N.bg.groups.find(e => e.materialIndex === mi); if (!q) return; g.setIndex(new THREE.BufferAttribute(N.bg.index.array.slice(q.start, q.start + q.count), 1)); } parts.push({ geo: g, map: bm[mi].map, tint: bm[mi].color }); }; bm.forEach((m, i) => sub(0, i));
    N.lg.computeBoundingBox(); const b = N.lg.boundingBox, w = Math.max(-b.min.x, b.max.x, -b.min.z, b.max.z) * 2.05, H = b.max.y * 1.01; out.far = PICS[name] = treePicture(parts, H, w / H);
    if (pine) { let sd = K.seed; const rng = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }; out.cast = { bg: pineTrunk(K.h, 4, 3), lg: pineFoliage(K.h, 6, 7, rng) }; } else { const B = broadleaf(K, 2); out.cast = { bg: B.bg, lg: leafCards(B.list, 1, 0.9, 0.95, 5) }; } }
  stats.tris[name] = LODS.map(l => out[l] ? out[l].pic ? 2 : triCount(out[l].bg) + triCount(out[l].lg) : 0); return out;
}
