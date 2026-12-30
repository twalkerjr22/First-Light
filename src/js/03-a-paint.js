// ---------- the painted style: its pictures, and the one material nearly everything in the camp is made of ----------
// Troy, 29 Dec 2026, of the painted look in the Toccoa street test: "this is the new style we are going with period", and "Everything should be done in our current new style. Everything."
// The guide to it is docs/painted-style.md. In short: real shapes and real light, with every surface laid on by a brush. Each kind of surface (siding, bare wood, roof felt, canvas,
// block, cloth, paint) has a pair of pictures: its DETAIL, with the average colour divided out, so that the colour given to put() decides the hue and the picture only the brushwork; and the LEAN of
// the surface, which catches the light. The pictures are made by painted/make/game.py.
const PNT = { T: {}, lay: ['paint', 'siding', 'wood', 'roof', 'canvas', 'block', 'cloth'], K: 0.24, det: { value: null }, nor: { value: null }, cloud: { value: null }, sun: { value: LIGHT } };
const SRF = { paint: 0, siding: 1, wood: 2, roof: 3, canvas: 4, block: 5, cloth: 6 }, SRF_M = [1.5, 2.4, 2, 2, 2, 1.6, 1];   // which picture, and how many metres one picture covers
const PNT_DIR = 'painted/';
async function paintLoad() {
  const img = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Could not load ' + u)); i.src = PNT_DIR + u; });
  const S = PHONE ? 512 : 1024, an = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const stack = async (tail, srgb) => {   // the seven surfaces as one block of pictures, so that a whole camp of different stuffs is still one drawing
    const ims = await Promise.all(PNT.lay.map(n => img(n + tail))), c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }), D = new Uint8Array(S * S * 4 * ims.length);
    ims.forEach((im, k) => { g.drawImage(im, 0, 0, S, S); D.set(g.getImageData(0, 0, S, S).data, k * S * S * 4); });
    const t = new THREE.DataArrayTexture(D, S, S, ims.length); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = an; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; return t; };
  const one = async (f, o = {}) => { const t = new THREE.Texture(await img(f)); t.colorSpace = o.lin ? THREE.NoColorSpace : THREE.SRGBColorSpace; t.wrapS = t.wrapT = o.clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = an; t.flipY = !o.noflip; t.needsUpdate = true; PNT.T[f.replace(/\.\w+$/, '')] = t; };
  const bin = async f => { const b = await (await fetch(PNT_DIR + f)).arrayBuffer(), l = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, l))), K = { float32: Float32Array, int8: Int8Array, uint8: Uint8Array, uint16: Uint16Array, int16: Int16Array, uint32: Uint32Array }, get = k => { const [d, s, off] = h[k], A = K[d]; return new A(b.slice(4 + l + off, 4 + l + off + s.reduce((a, c) => a * c, 1) * A.BYTES_PER_ELEMENT)); }; get.h = h; return get; };
  const faces = async () => {   // every man's skin, one above another in one block of pictures
    const f = PNT.heads = await bin('heads.bin'), L = Object.keys(f.h.faces), Z = PHONE ? 512 : 1024, ims = await Promise.all(L.map(k => img('face_' + k + '.jpg'))), c = document.createElement('canvas'); c.width = c.height = Z; const g = c.getContext('2d', { willReadFrequently: true }), D = new Uint8Array(Z * Z * 4 * L.length); ims.forEach((im, k) => { g.drawImage(im, 0, 0, Z, Z); D.set(g.getImageData(0, 0, Z, Z).data, f.h.faces[L[k]].layer * Z * Z * 4); });
    const t = PNT.faces = new THREE.DataArrayTexture(D, Z, Z, L.length); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = Math.min(4, an); t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; };
  const men = Promise.all([faces(), bin('body.bin').then(b => { PNT.body = b; }), one('face_n.jpg', { noflip: true, lin: true, clamp: true })]);
  const [d, n, tr, pr] = await Promise.all([stack('_d.jpg', true), stack('_n.jpg', false), bin('trees.bin'), bin('props.bin'), ...['grass.jpg', 'dirt.jpg', 'needles.jpg'].map(f => one(f)), ...['grass_n.jpg', 'dirt_n.jpg', 'needles_n.jpg', 'cloud.jpg'].map(f => one(f, { lin: true })), one('clouds.jpg', { lin: true }), one('tuft.webp', { noflip: true, clamp: true }), one('leaf.webp', { noflip: true, clamp: true }), one('blade.webp', { noflip: true }), one('trunk.jpg', { noflip: true }), one('trunk_n.jpg', { noflip: true, lin: true }), one('bark.jpg', { noflip: true })]);
  PNT.det.value = d; PNT.nor.value = n; PNT.cloud.value = PNT.T.cloud; skyU.uClouds.value = PNT.T.clouds; PNT.trees = tr; PNT.props = pr; await men;
}
const VWP = `vec4 wqP = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
  wqP = instanceMatrix * wqP;
#endif
  vWp = (modelMatrix * wqP).xyz;`;
// the lean of a surface, laid on without stored tangents: worked out from how its picture runs across the screen
const PNT_LEAN = `vec3 leanBy(vec3 N, vec2 st, vec2 nxy) { vec3 q0 = dFdx(-vViewPosition), q1 = dFdy(-vViewPosition); vec2 s0 = dFdx(st), s1 = dFdy(st); vec3 q1p = cross(q1, N), q0p = cross(N, q0); vec3 Tt = q1p * s0.x + q0p * s1.x, Bb = q1p * s0.y + q0p * s1.y; float dd = max(dot(Tt, Tt), dot(Bb, Bb)); if (dd <= 1e-20) return N; float sc = inversesqrt(dd); return normalize(Tt * sc * nxy.x + Bb * sc * nxy.y + N * sqrt(max(0.05, 1.0 - dot(nxy, nxy)))); }`;
function paintMat(o = {}) {   // o.still: it never moves, so large soft changes of tone and the red dust at the foot of a wall can be fixed to the ground it stands on
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.rough ?? 0.92, metalness: 0, envMapIntensity: o.env ?? 1, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide });
  m.onBeforeCompile = sh => {
    sh.uniforms.uDet = PNT.det; sh.uniforms.uNor = PNT.nor; sh.uniforms.uCl = PNT.cloud;
    sh.vertexShader = 'attribute vec3 aS; varying vec3 vS; varying vec3 vWp;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vS = aS;\n' + VWP);
    sh.fragmentShader = 'uniform highp sampler2DArray uDet, uNor; uniform sampler2D uCl; varying vec3 vS; varying vec3 vWp;\n' + sh.fragmentShader.replace('#include <normal_pars_fragment>', '#include <normal_pars_fragment>\n' + PNT_LEAN)
      .replace('#include <map_fragment>', `float ly = floor(vS.z + 0.5); diffuseColor.rgb *= texture(uDet, vec3(vS.xy, ly)).rgb * ${(1 / PNT.K).toFixed(4)};`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.still ? `{ vec3 cl = texture2D(uCl, vec2(vWp.x + vWp.z * 0.7, vWp.y * 0.8 + vWp.z * 0.31) * 0.11).rgb; diffuseColor.rgb *= 0.84 + 0.32 * cl.r;
        float dk = ly == 1.0 || ly == 5.0 ? 0.9 : ly == 4.0 ? 0.6 : ly == 2.0 ? 0.22 : 0.0; if (dk > 0.0 && vWp.y < 1.4) { float sp = smoothstep(0.95, 0.0, vWp.y - (cl.g - 0.35) * 0.9) * dk; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.15, 0.075) * (0.6 + 0.8 * cl.g), sp * 0.55); } }` : ''))
      .replace('#include <normal_fragment_maps>', `{ vec3 nn = texture(uNor, vec3(vS.xy, ly)).xyz; vec2 k2 = (nn.xy * 2.0 - 1.0) * (ly == 6.0 ? 0.30 : ly == 0.0 ? 0.3 : 0.5); normal = leanBy(normal, vS.xy, vec2(k2.x, -k2.y)); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      #if NUM_DIR_LIGHTS > 0
        if (ly == 4.0) totalEmissiveRadiance += diffuseColor.rgb * vec3(1.0, 0.86, 0.62) * directionalLights[0].color * max(dot(-normal, directionalLights[0].direction), 0.0) * 0.10;   // sun on the far side of canvas glows through it
      #endif`);
  };
  m.customProgramCacheKey = () => 'paint' + (o.still ? 1 : 0); return m;
}
const campMat = paintMat({}), campMatStill = paintMat({ still: true });   // for things that move (or are drawn many times over), and for everything that stands where it was built
// Which picture a colour takes when put() is not told: the camp's own colours are each made of something.
let SRF_OF = null; const srfOf = hex => { if (!SRF_OF) { SRF_OF = new Map(); const S = (k, ...l) => l.forEach(h => SRF_OF.set(h, SRF[k]));
    S('siding', C.wall, C.wallD, 0xb9b08a); S('roof', C.roof); S('canvas', C.canvas, V.canvas, V.canvasD, 0xd9d4c4, 0xb9b39c); S('wood', C.wood, C.trim, C.crate, V.wood, 0x8b6f48, 0x9a7c52, 0x6f5a3e, 0x9a8868, 0x5e4a2f, 0x7b6040, 0xb89a68, 0xa88b5c, 0x8a6d49, 0x8a6c48, 0x6b4425, 0x3a3024); S('block', 0xc6c7c4, 0x8f887a); S('cloth', 0xd6cfb6, 0x6a6f49, 0xdcd6c2, 0x55603a, 0x6b6a45, 0xe6e2d2, 0xe9e4d2, 0xe8e2d0); }
  return SRF_OF.get(hex) ?? 0; };
// smooth where a surface bends gently, sharp where it turns a corner
function easedNormals(g, ang = 0.75) {
  const q = g.index ? g.toNonIndexed() : g, p = q.attributes.position, n = p.count, F = new Float32Array(n * 3), key = new Map(), id = new Int32Array(n), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), cs = Math.cos(ang);
  for (let i = 0; i < n; i++) { const k = Math.round(p.getX(i) * 2e4) + '_' + Math.round(p.getY(i) * 2e4) + '_' + Math.round(p.getZ(i) * 2e4); let v = key.get(k); if (v === undefined) key.set(k, v = key.size); id[i] = v; }
  const at = Array.from({ length: key.size }, () => []);
  for (let i = 0; i < n; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1).sub(a); c.fromBufferAttribute(p, i + 2).sub(a); b.cross(c); for (let k = 0; k < 3; k++) at[id[i + k]].push(b.x, b.y, b.z); F[i] = b.x; F[i + 1] = b.y; F[i + 2] = b.z; }
  const N = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const t = i - i % 3, x = F[t], y = F[t + 1], z = F[t + 2], l = Math.hypot(x, y, z) || 1, L = at[id[i]]; let X = 0, Y = 0, Z = 0; for (let k = 0; k < L.length; k += 3) { const m = Math.hypot(L[k], L[k + 1], L[k + 2]) || 1; if ((x * L[k] + y * L[k + 1] + z * L[k + 2]) / (l * m) >= cs) { X += L[k]; Y += L[k + 1]; Z += L[k + 2]; } } const m = Math.hypot(X, Y, Z) || 1; N[i * 3] = X / m; N[i * 3 + 1] = Y / m; N[i * 3 + 2] = Z / m; }
  q.setAttribute('normal', new THREE.BufferAttribute(N, 3)); return q;
}
function kitGeo(f, n, keep) {   // a model of the kit, ready for paintMat: position, light, picture, colour. keep(x, y, z): leave out triangles whose middle it refuses
  const P = f(n + '.p'), Nn = f(n + '.n'), U = f(n + '.u'), I = f(n + '.i'), Cc = f.h[n + '.c'] ? f(n + '.c') : null, KIT = { siding: 1, planks: 2, roof: 3, canvas: 4, block: 5, paint: 0, web: 6, glass: 0 }, MEAN = { 1: [0.4325, 0.366, 0.214], 2: [0.1782, 0.0946, 0.0365], 3: [0.0159, 0.0179, 0.0133], 4: [0.1405, 0.1227, 0.0389], 5: [0.2075, 0.1897, 0.1522], 0: [0.5932, 0.5932, 0.5932], 6: [0.591, 0.591, 0.591] };
  const pos = [], nor = [], col = [], srf = [];
  for (const [t, a, c] of f.h[n + '.g'] || [['paint', 0, I.length]]) { const L = KIT[t], M = MEAN[L]; if (t === 'glass') continue; for (let i = a; i < a + c; i += 3) { const v = [I[i], I[i + 1], I[i + 2]]; if (keep && !keep((P[v[0] * 3] + P[v[1] * 3] + P[v[2] * 3]) / 3, (P[v[0] * 3 + 1] + P[v[1] * 3 + 1] + P[v[2] * 3 + 1]) / 3, (P[v[0] * 3 + 2] + P[v[1] * 3 + 2] + P[v[2] * 3 + 2]) / 3, t)) continue;
      for (const k of v) { pos.push(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]); nor.push(Nn[k * 4] / 127, Nn[k * 4 + 1] / 127, Nn[k * 4 + 2] / 127); const ao = Cc ? Cc[k * 4 + 3] / 255 : 1, sh = 0.42 + 0.58 * ao; for (let q = 0; q < 3; q++) col.push(M[q] * (Cc ? Math.pow(Cc[k * 4 + q] / 255, 2.2) * 2 : 1) * sh); srf.push(U[k * 2], -U[k * 2 + 1], L); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(srf, 3)); g.computeBoundingSphere(); return g;
}

function asPainted(geo, layer = 0) {   // a mesh made of loose triangles with a colour at each point, made ready for campMat: eased edges, and its picture laid on from whichever side each face looks
  const g = easedNormals(geo, 1.0), p = g.attributes.position, S = 1 / SRF_M[layer], a = new Float32Array(p.count * 3), n = g.attributes.normal;
  for (let i = 0; i < p.count; i += 3) { let x = 0, y = 0, z = 0; for (let k = 0; k < 3; k++) { x += Math.abs(n.getX(i + k)); y += Math.abs(n.getY(i + k)); z += Math.abs(n.getZ(i + k)); } for (let k = i; k < i + 3; k++) { const u = y >= x && y >= z ? [p.getX(k), p.getZ(k)] : x >= z ? [p.getZ(k), -p.getY(k)] : [p.getX(k), -p.getY(k)]; a[k * 3] = u[0] * S; a[k * 3 + 1] = u[1] * S; a[k * 3 + 2] = layer; } }
  g.setAttribute('aS', new THREE.BufferAttribute(a, 3)); return g;
}
const stoneGeo = g => { const c = g.attributes.color; for (let i = 0; i < c.count; i++) { const t = c.getX(i); c.setXYZ(i, 0.25 * t, 0.235 * t, 0.20 * t); } return asPainted(g, 0); };   // loose grey shapes turned to stone

// ---- the men's cloth, leather and skin in the painted style ----
// A man's clothes bend with him, so their picture is fixed to him as he was first drawn (before any bone moves him) and laid on from three sides at once. The weave is kept faint; what shows is the brush.
const BODYU = { uMm: { value: 1 }, uHeadY: { value: 1e9 }, uUp: { value: new THREE.Vector3(0, 1, 0) } };   // metres to a unit of the body's own space; how high (along uUp) his clothes end and his headgear begins
function bodyPaint(m, o = {}) {   // o.skin: flesh, not cloth
  const k0 = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => { if (k0) k0.call(m, sh, r); Object.assign(sh.uniforms, BODYU); sh.uniforms.uDet = PNT.det; sh.uniforms.uNor = PNT.nor;
    sh.vertexShader = 'varying vec3 vBp; varying vec3 vBn;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vBp = position; vBn = normal;');
    sh.fragmentShader = `uniform highp sampler2DArray uDet, uNor; uniform float uMm, uHeadY; uniform vec3 uUp; varying vec3 vBp; varying vec3 vBn;
      vec3 bodyTex(highp sampler2DArray t, float l, float k) { vec3 w = pow(abs(normalize(vBn)), vec3(4.0)); w /= w.x + w.y + w.z; vec3 p = vBp * uMm * k; return texture(t, vec3(p.zy, l)).rgb * w.x + texture(t, vec3(p.xz, l)).rgb * w.y + texture(t, vec3(p.xy, l)).rgb * w.z; }\n` + sh.fragmentShader
      .replace('#include <normal_pars_fragment>', '#include <normal_pars_fragment>\n' + PNT_LEAN)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.skin ? `{ vec3 a = bodyTex(uDet, 0.0, 3.1) * ${(1 / PNT.K).toFixed(3)}; diffuseColor.rgb *= mix(vec3(1.0), a, 0.25); }`
        : `{ float hat = step(uHeadY, dot(vBp, uUp)), lea = smoothstep(1.25, 1.6, diffuseColor.r / max(diffuseColor.g, 0.001)); vec3 a = mix(bodyTex(uDet, 6.0, 1.35), bodyTex(uDet, 0.0, 1.9), max(hat, lea)), b = bodyTex(uDet, 0.0, 0.7); diffuseColor.rgb *= mix(vec3(1.0), a * ${(1 / PNT.K).toFixed(3)}, 0.30) * mix(vec3(1.0), b * ${(1 / PNT.K).toFixed(3)}, 0.30); }`))
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = ' + (o.skin ? '0.62;' : 'mix(0.93, 0.70, max(step(uHeadY, dot(vBp, uUp)), smoothstep(1.25, 1.6, vColor.r / max(vColor.g, 0.001))));'))
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + (o.skin ? '#if NUM_DIR_LIGHTS > 0\n reflectedLight.directDiffuse += diffuseColor.rgb * vec3(0.16, 0.045, 0.02) * directionalLights[0].color * smoothstep(-0.35, 0.25, dot(normal, directionalLights[0].direction)) * smoothstep(0.55, 0.0, dot(normal, directionalLights[0].direction)) * 0.32;   /* light carried through flesh warms the edge of the shade */\n#endif' : '')); };
  const c0 = m.customProgramCacheKey.bind(m), tag = (o.skin ? 'bs' : 'bc') + (k0 ? k0.toString().length : 0); m.customProgramCacheKey = () => tag; return m;
}
