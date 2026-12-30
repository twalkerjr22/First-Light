// ---------- the painted men ----------
// 29 Dec 2026; Troy, of the painted look: "this is the new style we are going with period", then, asked whether that takes in the soldiers: "Yes. Everything."
// The man himself is painted/make/ (his body, clothes, gear and twenty-seven faces), fitted there to this game's skeleton, so every movement made for the men before him moves him too.
// This file puts him together. Clothes: body.bin holds each garment and piece of gear once, and an outfit is a list of them (OUTFITS). Heads: heads.bin holds one set of triangles
// that every face shares, and each face's own points, eyes and cut of hair; the skins are face_X.jpg, held in one block so that a whole company's heads are one material.
// His hands are his own too, but they close the way Troy had put right by eye and approved (round a stock, under the fore-end, on the trigger): painted/make/hands.py turned each joint until each
// finger lay where it lay before. Kept from the men before him as they were: the shoulder patch, and the officers' cap and rank.
const WEAR = { suit: /^(suit|(Left|Right)(cuff|hem|sole|heel)|tee|collar|placket|fly|boots|(pk|fl|bk|bp)-?1|bt\d)$/, jump: /^(cargo|slant)/, web: /^(belt|buckle|po|canteen|aid)/, belt: /^(belt|buckle)$/, helmet: /^(helmet|liner|lstrap|chin)$/, hands: /^hand[LR]$/, gym: /^(pt|(Left|Right)(sole|heel))/ };
const OUTFITS = { field: ['suit', 'jump', 'web'], officer: ['suit', 'jump', 'belt'], work: ['suit', 'belt'], gym: ['gym'] };
// The colours of what he has on, by what each thing is made of (`k` in body.bin). The cloth's own colour comes with the outfit.
const STUFF = [null, null, 0xcfc8b4, 0x8a8862, 0x4d2d1d, 0x1f1a15, 0x4d4e36, 0x33341f, 0x33291d, 0x6b5a36, 0x35568f, 0xd8d4c6, 0xffffff, 0xffffff];
function paintedOutfit(g, name, kit, hat, CL) {   // g: the pieces kept from the first drawing (its groups: 0 cloth, 1 hands). Gives back one geometry: his clothes, then his skin
  const f = PNT.body, P = f('b.p'), Nn = f('b.n'), A = f('b.a'), K = f('b.k'), Jn = f('b.j'), Wt = f('b.w'), Bd = f('b.b'), I = f('b.i'), parts = f.h['b.parts'], nb = P.length / 3;
  const list = ['hands', ...OUTFITS[kit], ...(hat ? ['helmet'] : [])].map(k => WEAR[k]);
  const take = (I, parts) => { const Ic = [], Is = []; for (const k in parts) { if (!list.some(r => r.test(k))) continue; const [a, n] = parts[k], to = /^(pt(legs|arms)|hand[LR])$/.test(k) ? Is : Ic; for (let i = a; i < a + n; i++) to.push(I[i]); } return [Ic, Is]; }, [Ic, Is] = take(I, parts), F2 = take(f('b.i2'), f.h['b.parts2']);
  const map = new Int32Array(nb).fill(-1), ids = []; for (const L of [Ic, Is]) for (let i = 0; i < L.length; i++) { const v = L[i]; if (map[v] < 0) { map[v] = ids.length; ids.push(v); } L[i] = map[v]; }
  const n0 = g.attributes.position.count, m = ids.length, n = n0 + m, at = (nm, sz, fill, T = Float32Array) => { const o = new T(n * sz), a = g.attributes[nm]; if (a) o.set(a.array.subarray(0, n0 * sz)); for (let i = 0; i < m; i++) fill(o, (n0 + i) * sz, ids[i], i); return new THREE.BufferAttribute(o, sz); };
  const H0 = f.h['b.hand0'], Hc = f('b.hc'), HM = { [GRIP_L]: f('b.gripL'), [GRIP_R]: f('b.gripR'), [TRIG_R]: f('b.trigR') };
  const cols = STUFF.map((h, i) => { const c = h === null ? CL.clone().multiplyScalar(i ? 0.94 : 1) : new THREE.Color(h); return c; }); if (kit === 'work') cols[3] = CL.clone().multiplyScalar(0.92);   // (the working suit's belt is of its own cloth)
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', at('position', 3, (o, k, v) => { o[k] = P[v * 3]; o[k + 1] = P[v * 3 + 1]; o[k + 2] = P[v * 3 + 2]; }));
  out.setAttribute('normal', at('normal', 3, (o, k, v) => { o[k] = Nn[v * 4] / 127; o[k + 1] = Nn[v * 4 + 1] / 127; o[k + 2] = Nn[v * 4 + 2] / 127; }));
  out.setAttribute('color', at('color', 3, (o, k, v) => { if (K[v] === 13) { const q = (v - H0) * 3; o[k] = Hc[q] / 127; o[k + 1] = Hc[q + 1] / 127; o[k + 2] = Hc[q + 2] / 127; return; } const c = cols[K[v]], s = K[v] === 12 ? 1 : 0.42 + 0.58 * (A[v] / 255); o[k] = c.r * s; o[k + 1] = c.g * s; o[k + 2] = c.b * s; }));
  out.setAttribute('aHand', at('aHand', 1, () => {}));
  out.setAttribute('skinIndex', at('skinIndex', 4, (o, k, v) => { for (let c = 0; c < 4; c++) o[k + c] = Jn[v * 4 + c]; }, Uint16Array));
  out.setAttribute('skinWeight', at('skinWeight', 4, (o, k, v) => { for (let c = 0; c < 4; c++) o[k + c] = Wt[v * 4 + c] / 255; }));
  const M = g.morphAttributes.position, none = new THREE.BufferAttribute(new Float32Array(n * 3), 3);
  out.morphAttributes.position = M.map((a, q) => { if (q >= 4 && !HM[q]) return none; const o = new Float32Array(n * 3); o.set(a.array.subarray(0, n0 * 3)); if (q < 4) for (let i = 0; i < m; i++) for (let c = 0; c < 3; c++) o[(n0 + i) * 3 + c] = Bd[(q * nb + ids[i]) * 3 + c] / 100; else for (let i = 0; i < m; i++) { const v = ids[i]; if (K[v] === 13) for (let c = 0; c < 3; c++) o[(n0 + i) * 3 + c] = HM[q][(v - H0) * 3 + c] / 1000; } return new THREE.BufferAttribute(o, 3); }); out.morphTargetsRelative = true;
  const g0 = g.groups[0], g1 = g.groups[1], gi = g.index.array, run = (o, Ic, Is, off) => { const IX = new Uint16Array(gi.length + Ic.length + Is.length); let q = 0; for (let i = g0.start; i < g0.start + g0.count; i++) IX[q++] = gi[i]; for (const v of Ic) IX[q++] = off[v] + n0; const c0 = q; for (let i = g1.start; i < g1.start + g1.count; i++) IX[q++] = gi[i]; for (const v of Is) IX[q++] = off[v] + n0; o.setIndex(new THREE.BufferAttribute(IX, 1)); o.addGroup(0, c0, 0); o.addGroup(c0, q - c0, 1); return o; };
  const same = Int32Array.from({ length: m }, (_, i) => i); run(out, Ic, Is, same); out.computeBoundingSphere(); out.userData.painted = true; return farOf(out, o => run(o, F2[0], F2[1], map));
}
// The same man drawn with a third of the triangles, for when he is too far off for anyone to tell. The points are the same ones, so it costs only a list. (09-men.js changes one for the other: manFar.)
const FAR_MAN = 16; function farOf(g, index) { const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.morphAttributes = g.morphAttributes; o.morphTargetsRelative = true; index(o); o.boundingSphere = g.boundingSphere; o.userData.near = g; g.userData.far = o; return g; }
function manFar(m, d) { const k = d > FAR_MAN + (m.isFar ? -1.5 : 0) ? 'far' : 'near'; m.isFar = k === 'far'; for (const o of [m.mesh, m.head3]) { const g = o && o.geometry.userData[k]; if (g) o.geometry = g; } }
// A small thing kept from the first drawing (the patch, a pin on a collar) was made to lie on that man's sleeve. Here each of its points is laid on this man's: over the nearest
// place on his cloth, as far off it as it stood before, and moved by the same bones as that place, so it stays put when the arm bends.
function layOnCloth(P, I, WT, from, to, near) {
  const f = PNT.body, Q = f('b.p'), Nn = f('b.n'), Jn = f('b.j'), Wt = f('b.w'), Ix = f('b.i'), parts = f.h['b.parts'], use = new Set(); for (const k in parts) if (near.includes(k)) for (let i = parts[k][0], e = i + parts[k][1]; i < e; i++) use.add(Ix[i]);
  let mid = [0, 0, 0]; for (let i = from; i < to; i++) for (let c = 0; c < 3; c++) mid[c] += P[i * 3 + c] / (to - from); const L = [...use].filter(v => Math.hypot(Q[v * 3] - mid[0], Q[v * 3 + 1] - mid[1], Q[v * 3 + 2] - mid[2]) < 14); if (!L.length) return;
  const find = i => { let b = -1, bd = 1e9; for (const v of L) { const d = (Q[v * 3] - P[i * 3]) ** 2 + (Q[v * 3 + 1] - P[i * 3 + 1]) ** 2 + (Q[v * 3 + 2] - P[i * 3 + 2]) ** 2; if (d < bd) { bd = d; b = v; } } return b; };
  const H = []; let lo = 1e9; for (let i = from; i < to; i++) { const v = find(i), n = [Nn[v * 4] / 127, Nn[v * 4 + 1] / 127, Nn[v * 4 + 2] / 127], h = (P[i * 3] - Q[v * 3]) * n[0] + (P[i * 3 + 1] - Q[v * 3 + 1]) * n[1] + (P[i * 3 + 2] - Q[v * 3 + 2]) * n[2]; H.push([v, n, h]); lo = Math.min(lo, h); }
  for (let i = from; i < to; i++) { const [v, n, h] = H[i - from], up = 0.22 + Math.min(0.5, (h - lo) * 0.12) - h; for (let c = 0; c < 3; c++) P[i * 3 + c] += n[c] * up; for (let c = 0; c < 4; c++) { I[i * 4 + c] = Jn[v * 4 + c]; WT[i * 4 + c] = Wt[v * 4 + c] / 255; } }
}
// ---- heads ----
// Who has which face. A named man has his own, made from who he is (painted/make/faces.py), and nobody else ever wears it. The men without names are each a mixture of two of the
// ten plain faces, with the skin and hair of the first, a little lighter or darker: so no two standing together are the same man.
const FACE_OF = {}; let FACE_PLAIN = null;
function faceFrom(pick) { const F = PNT.heads.h.faces; if (!FACE_PLAIN) { FACE_PLAIN = []; for (const k in F) if (/^d\d/.test(F[k].name)) FACE_PLAIN.push(k); else FACE_OF[F[k].name] = k; }
  if (FACE_OF[pick]) return { a: FACE_OF[pick], b: null, k: 0, t: 1, hk: 1 }; const i = typeof pick === 'number' ? pick : +String(pick).slice(1) || 0, h = k => { const v = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return v - Math.floor(v); }, n = FACE_PLAIN.length, a = (i * 7 + Math.floor(i / n) * 3) % n, b = (a + 1 + Math.floor(h(1) * (n - 1))) % n;
  return { a: FACE_PLAIN[a], b: FACE_PLAIN[b], k: 0.15 + 0.5 * h(2), t: 0.93 + 0.11 * h(3), hk: 0.75 + 0.5 * h(4) }; }
const facePick = m => m.L && m.L.own ? 'Lt. Mercer' : m.name && MEN_HEADS[m.name] ? m.name : 'd' + m.i;
function faceSkin(pick) { const w = faceFrom(pick), s = PNT.heads.h.faces[w.a].skin; return new THREE.Color(s[0] * w.t, s[1] * w.t, s[2] * w.t); }
let HEAD_MAT = null;
function headMat() { if (HEAD_MAT) return HEAD_MAT;
  const m = HEAD_MAT = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0, envMapIntensity: 0.95 });
  m.onBeforeCompile = sh => { sh.uniforms.uFaces = { value: PNT.faces }; sh.uniforms.uFaceN = { value: PNT.T.face_n }; sh.uniforms.uCl = PNT.cloud;
    sh.vertexShader = 'attribute vec4 aU; varying vec4 vU;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vU = aU;');
    sh.fragmentShader = 'uniform highp sampler2DArray uFaces; uniform sampler2D uFaceN, uCl; varying vec4 vU;\n' + sh.fragmentShader.replace('#include <normal_pars_fragment>', '#include <normal_pars_fragment>\n' + PNT_LEAN)
      .replace('#include <color_fragment>', `#include <color_fragment>
      float kd = floor(vU.w + 0.5), hairS = 0.0, wet = 0.0;   // 0 skin, 1 an eye, 2 hair, 3 wire
      if (kd < 0.5) diffuseColor.rgb *= texture(uFaces, vec3(vU.xy, floor(vU.z + 0.5))).rgb;
      else if (kd < 1.5) { vec3 iris = diffuseColor.rgb; float r = length(vU.xy), a = atan(vU.y, vU.x), up = vU.y; float br = 0.86 + 0.28 * texture2D(uCl, vec2(a * 0.6, r * 1.2 + vU.z)).r;
        vec3 white = vec3(0.56, 0.50, 0.45) * mix(1.0, 0.55, smoothstep(0.35, 0.95, r)); vec3 ir = iris * mix(1.55, 0.75, smoothstep(-0.32, 0.36, up)) * br; ir = mix(ir, ir * 0.30, smoothstep(0.34, 0.43, r));
        diffuseColor.rgb = mix(mix(vec3(0.006), ir, smoothstep(0.165, 0.20, r)), white, smoothstep(0.41, 0.47, r)); diffuseColor.rgb *= mix(1.0, 0.42, smoothstep(0.10, 0.52, up)); wet = 1.0; }   // the upper lid shades the eye under it
      else if (kd < 2.5) { float s1 = texture2D(uCl, vec2(vU.x * 0.17, vU.y * 0.022)).r, s2 = texture2D(uCl, vec2(vU.x * 0.41 + 0.3, vU.y * 0.05)).g; hairS = s1 * 0.65 + s2 * 0.35; diffuseColor.rgb *= 0.42 + 1.25 * hairS; }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = kd < 0.5 ? 0.60 : kd < 1.5 ? 0.16 : kd < 2.5 ? 0.62 : 0.4;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n if (kd < 0.5) { vec2 k2 = (texture2D(uFaceN, vU.xy).xy * 2.0 - 1.0) * 0.38; normal = leanBy(normal, vU.xy, vec2(k2.x, -k2.y)); } else if (kd > 1.5 && kd < 2.5) { vec3 e = dFdx(-vViewPosition), f = dFdy(-vViewPosition); normal = normalize(normal - (e * dFdx(hairS) / max(dot(e, e), 1e-9) + f * dFdy(hairS) / max(dot(f, f), 1e-9)) * 0.0016); }')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (wet > 0.5) { vec2 hp = vU.xy - vec2(-0.13, 0.17); totalEmissiveRadiance += vec3(0.42) * smoothstep(0.085, 0.045, length(hp)) * clamp(hemisphereLights[0].skyColor.g * 2.2, 0.03, 1.0); }')   // the light in his eye, put in with the brush: as strong as the day is bright
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
        if (kd < 0.5) { float nl = dot(normal, directionalLights[0].direction); reflectedLight.directDiffuse += diffuseColor.rgb * vec3(0.16, 0.045, 0.02) * directionalLights[0].color * smoothstep(-0.35, 0.25, nl) * smoothstep(0.55, 0.0, nl) * 0.32; }
      #endif`); };
  m.customProgramCacheKey = () => 'phead'; return m; }
const HEAD_GEO = {}, HEAD_MORPHS = 6;   // talk, brows down, brows up in the middle, eyes narrowed, teeth, eyes shut (09-face.js, 09-eyes.js)
function paintedHead(pick, hat, few) { const key = pick + (hat ? 'h' : 'b') + (few ? 'f' : '');   // few: fewer triangles, for the rest of the company asleep in the dark
   if (HEAD_GEO[key]) return HEAD_GEO[key];
  const f = PNT.heads, h = f.h, w = faceFrom(pick), F = h.faces[w.a], G = w.b && h.faces[w.b], pa = f(w.a + '.p'), na = f(w.a + '.n'), pb = G && f(w.b + '.p'), nb2 = G && f(w.b + '.n'), n1 = pa.length / 3, U = f('u'), Jn = f('j'), Wt = f('w'), Ao = f('a'), I1 = f(few ? 'i2' : 'i'), O = h.at, mix = (x, y) => y === undefined ? x : x + (y - x) * w.k;
  const wire = !hat && false, gl = h[w.a + '.gp'] ? f(w.a + '.gp') : null, hp = hat ? null : f(w.a + '.hp'), nE = 2 * (6 * 13 + 1), nH = hp ? hp.length / 3 : 0, nG = gl ? gl.length / 3 : 0, n = n1 + nE + nH + nG, P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3), A = new Float32Array(n * 4), SI = new Uint16Array(n * 4), SW = new Float32Array(n * 4), IX = [];
  for (let i = 0; i < n1; i++) { for (let c = 0; c < 3; c++) { P[i * 3 + c] = mix(pa[i * 3 + c], pb ? pb[i * 3 + c] : undefined) / 200 + O[c]; N[i * 3 + c] = mix(na[i * 4 + c], nb2 ? nb2[i * 4 + c] : undefined) / 127; } const s = (0.50 + 0.50 * Ao[i] / 255) * w.t; C[i * 3] = Math.min(1, s * 1.05); C[i * 3 + 1] = C[i * 3 + 2] = s; A[i * 4] = U[i * 2] / 65535; A[i * 4 + 1] = U[i * 2 + 1] / 65535; A[i * 4 + 2] = F.layer; for (let c = 0; c < 4; c++) { SI[i * 4 + c] = Jn[i * 4 + c]; SW[i * 4 + c] = Wt[i * 4 + c] / 255; } }
  for (let i = 0; i < I1.length; i++) IX.push(I1[i]);
  let v = n1; const HB = trooper.gptBones.Head, only = i => { SI[i * 4] = HB; SW[i * 4] = 1; };
  for (let e = 0; e < 2; e++) { const c = F.eyes[e].map((x, q) => mix(x, G ? G.eyes[e][q] : undefined)), r = mix(F.r, G ? G.r : undefined), v0 = v, ir = F.iris.map(x => Math.pow(x / 255, 2.2)), pt = (th, ph) => { const x = Math.sin(th) * Math.cos(ph), z = Math.sin(th) * Math.sin(ph), y = Math.cos(th), k = r * (1 + 0.045 * smooth(0.42, 0, th)); P.set([c[0] + x * k, c[1] + y * k, c[2] + z * k], v * 3); N.set([x, y, z], v * 3); C.set(ir, v * 3); A.set([-x, z, F.layer * 0.37 + e, 1], v * 4); only(v); v++; };
    pt(0, 0); for (let a = 1; a <= 6; a++) for (let q = 0; q < 13; q++) pt(a / 6 * 1.35, q / 13 * Math.PI * 2);
    for (let q = 0; q < 13; q++) { const q2 = (q + 1) % 13; IX.push(v0, v0 + 1 + q2, v0 + 1 + q); for (let a = 0; a < 5; a++) { const s = v0 + 1 + a * 13; IX.push(s + q, s + q2, s + 13 + q2, s + q, s + 13 + q2, s + 13 + q); } } }
  const hv = v; if (hp) { const hn = f(w.a + '.hn'), hu = f(w.a + '.hu'), hs = f(w.a + '.hs'), hj = f(w.a + '.hj'), hw = f(w.a + '.hw'), hi = f(w.a + (few ? '.hl' : '.hi')), hq = f(w.a + '.hq'), hc = F.hair.map(x => Math.pow(x / 255, 2.2) * 1.25 * w.hk);
    for (let i = 0; i < nH; i++, v++) { const q = hq[i]; for (let c = 0; c < 3; c++) { P[v * 3 + c] = hp[i * 3 + c] / 200 + O[c] + (pb ? (pb[q * 3 + c] - pa[q * 3 + c]) * w.k / 200 : 0); N[v * 3 + c] = hn[i * 4 + c] / 127; C[v * 3 + c] = hc[c] * hs[i] / 200; } A.set([hu[i * 2] * 100, hu[i * 2 + 1] * 100, 0, 2], v * 4); for (let c = 0; c < 4; c++) { SI[v * 4 + c] = hj[i * 4 + c]; SW[v * 4 + c] = hw[i * 4 + c] / 255; } }
    for (let i = 0; i < hi.length; i++) IX.push(hi[i] + hv); }
  const gv = v; if (gl) { const gn = f(w.a + '.gn'), gi = f(w.a + '.gi'); for (let i = 0; i < nG; i++, v++) { for (let c = 0; c < 3; c++) { P[v * 3 + c] = gl[i * 3 + c] / 200 + O[c]; N[v * 3 + c] = gn[i * 4 + c] / 127; } C.set([0.09, 0.075, 0.05], v * 3); A[v * 4 + 3] = 3; only(v); } for (let i = 0; i < gi.length; i++) IX.push(gi[i] + gv); }
  const g = new THREE.BufferGeometry(), at = (k, a, s) => g.setAttribute(k, new THREE.BufferAttribute(a, s)); at('position', P, 3); at('normal', N, 3); at('color', C, 3); at('aU', A, 4); at('skinIndex', SI, 4); at('skinWeight', SW, 4); g.setIndex(IX);
  g.morphAttributes.position = Array.from({ length: HEAD_MORPHS }, (_, q) => { const D = f('m' + q), o = new Float32Array(n * 3); for (let i = 0; i < n1 * 3; i++) o[i] = D[i] / 2000; return new THREE.BufferAttribute(o, 3); }); g.morphTargetsRelative = true; g.computeBoundingSphere();
  if (!few) { const L = Array.from(f('i2')); for (let i = I1.length; i < I1.length + 2 * 13 * 11 * 3; i++) L.push(IX[i]); if (hp) for (const q of f(w.a + '.hl')) L.push(q + hv); farOf(g, o => o.setIndex(L)); }
  return HEAD_GEO[key] = g; }
// The heads of men asleep in their bunks: the same faces with their eyes shut, lying on the pillow, gathered into one drawing. (P: a point of the head, in metres from between the ears.)
function paintedSleeper(pick, put, few) { const g = paintedHead(pick, false, few), P = g.attributes.position, N = g.attributes.normal, M = g.morphAttributes.position[5], U = PNT.mm, O = PNT.heads.h.at, I = g.index.array, C = g.attributes.color, A = g.attributes.aU;
  for (let k = 0; k < I.length; k++) { const i = I[k]; put([-(P.getX(i) + M.getX(i) - O[0]) * U, (P.getZ(i) + M.getZ(i) - O[2]) * U, (P.getY(i) + M.getY(i) - O[1]) * U], [-N.getX(i), N.getZ(i), N.getY(i)], [C.getX(i), C.getY(i), C.getZ(i)], [A.getX(i), A.getY(i), A.getZ(i), A.getW(i)]); } }
