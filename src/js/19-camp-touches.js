// ---------- camp touches: the small things that make the camp feel lived in ----------
// Light after dark (lamps, lit windows, tents glowing, light lying on the ground), things that move a little in the wind (the flag, the washing, the smoke),
// fireflies at the wood's edge, and the Army's own clutter round the huts. Everything here is built once at load. What changes through the day is a handful
// of numbers handed to the pictures' own programs each frame (touchTick); nothing is rebuilt, and nothing here scales with the size of the camp.

// --- the wind: one slow number the flag, the smoke, the washing and the sound of the pines all follow
const WIND = { x: 1, z: 0, k: 0.45, u: { value: new THREE.Vector3(1, 0, 0.45) } };   // where it blows toward, and how hard (0 calm, 1 a stiff breeze)

// --- light after dark
// Four switches, worked out from the clock: 0 the men's quarters (lit from dusk to lights out, and from 0500 until the company has fallen out),
// 1 the mess hall (the cooks are up first; the hall is lit through the evening), 2 lamps that burn all night (headquarters, the guard, the street), 3 spare.
// Each lit thing also has a place in the queue (0 to 1), so the huts light one after another at dusk and go dark one after another at lights out.
const NIGHT = { uK: { value: new THREE.Vector4() }, uFly: { value: 0 }, uMote: { value: 0 }, uDay: { value: 0 }, uDark: { value: 1 }, uH: { value: 720 }, g: 0, off: 0, known: new Set(),
  panes: { pos: [], col: [], uv: [], go: [], ctr: [] }, pools: { pos: [], col: [], uv: [], go: [], ctr: [] }, glints: { pos: [], par: [], col: [] }, flies: 0 };
const WARM = [1.0, 0.62, 0.27];   // lamplight
function nightCtx(g, off) { NIGHT.g = g; NIGHT.off = off; }   // what is built next belongs to this switch, at this place in the queue
function glowQuad(dst, P, cols, uvs, far = 0, ctr = null) {   // one four-cornered patch of light: corners P, a colour and a place in the picture for each
  for (const i of [0, 1, 2, 0, 2, 3]) { dst.pos.push(P[i][0], P[i][1], P[i][2]); dst.col.push(cols[i][0], cols[i][1], cols[i][2]); dst.uv.push(uvs[i][0], uvs[i][1]); dst.go.push(NIGHT.g, NIGHT.off, far); dst.ctr.push(ctr ? ctr[0] : 1e5, ctr ? ctr[1] : 1e5); }
}
const tint = (c, k) => [c[0] * k, c[1] * k, c[2] * k], UV0 = [[0, 0], [0, 0], [0, 0], [0, 0]], UVQ = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
function faceQuad(cx, cy, cz, yaw, w, h) {   // the corners of an upright board facing `yaw` (0 faces south, +z), placed like everything else a building is made of
  if (XF) { [cx, cz] = xfP(cx, cz); yaw += XF.a; } const rx = Math.cos(yaw) * w / 2, rz = -Math.sin(yaw) * w / 2;
  return [[cx - rx, cy - h / 2, cz - rz], [cx + rx, cy - h / 2, cz + rz], [cx + rx, cy + h / 2, cz + rz], [cx - rx, cy + h / 2, cz - rz]];
}
function nightPane(cx, cy, cz, yaw, w, h, k = 1) {   // a lit window, seen from outside
  const c = tint(WARM, k); glowQuad(NIGHT.panes, faceQuad(cx, cy, cz, yaw, w, h), [tint(c, 0.8), tint(c, 0.8), tint(c, 1.3), tint(c, 1.3)], UV0);
}
// Glass in the hut windows (Troy, 22 Dec: from a distance, moving, "the windows at the barracks" shimmer and flicker). An open window showed, in a few dots of the screen, its own thin bars, the
// bunks inside, the far wall's window and the trees beyond that, all sliding past one another with every step. A pane now stands in each window: close to, it is glass you see through, faintly
// dark; from far off it closes over to a dark pane with the bars painted on it, and a painted picture is smoothed by the graphics chip at any distance where thin modelled bars are not.
const GLASS = { pos: [], uv: [] };
function glassPane(cx, cy, cz, yaw, w, h) { const P = faceQuad(cx, cy, cz, yaw, w, h), U = [[0, 0], [1, 0], [1, 1], [0, 1]]; for (const i of [0, 1, 2, 0, 2, 3]) { GLASS.pos.push(P[i][0], P[i][1], P[i][2]); GLASS.uv.push(U[i][0], U[i][1]); } }
function buildGlass() {
  if (!GLASS.pos.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(GLASS.pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(GLASS.uv, 2)); g.computeVertexNormals();
  const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#1d282e'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#cfc6aa'; x.fillRect(30, 0, 4, 64); x.fillRect(0, 30.5, 64, 3.4);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  m.onBeforeCompile = sh => { sh.uniforms.uDark = NIGHT.uDark; sh.fragmentShader = 'uniform float uDark;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float gd = length(vViewPosition); diffuseColor.rgb = mix(vec3(0.014, 0.022, 0.028), diffuseColor.rgb, smoothstep(13.0, 28.0, gd)); diffuseColor.a = mix(0.14, 0.95, smoothstep(7.0, 26.0, gd)) * (1.0 - 0.8 * uDark);   /* after dark the glass clears, so a lit window still shows its light */'); };
  const mesh = new THREE.Mesh(g, m); mesh.renderOrder = 1; mesh.frustumCulled = false; scene.add(mesh); GLASS.mesh = mesh;
}
function nightPool(cx, cz, rx, rz, k = 1, y = 0.035) {   // lamplight lying on the ground: a soft round patch, brightest in the middle
  const P = [[-rx, -rz], [-rx, rz], [rx, rz], [rx, -rz]].map(([dx, dz]) => { const [wx, wz] = xfP(cx + dx, cz + dz); return [wx, y, wz]; }), c = tint(WARM, k);
  glowQuad(NIGHT.pools, P, [c, c, c, c], UVQ, 1);
}
function nightHalo(x, y, z, size = 1.1, k = 1) {   // the glow round a lamp
  const [wx, wz] = xfP(x, z); NIGHT.glints.pos.push(wx, y, wz); NIGHT.glints.par.push(size, 0, NIGHT.off, NIGHT.g); NIGHT.glints.col.push(WARM[0] * k * 1.5, WARM[1] * k * 1.7, WARM[2] * k * 2.0);
}
function moths(x, y, z, n = 4) { const [wx, wz] = xfP(x, z); for (let i = 0; i < n; i++) { NIGHT.glints.pos.push(wx, y, wz); NIGHT.glints.par.push(0.05, 2, hash(i * 13 + (wx * 7 | 0), wz * 5 | 0), NIGHT.g); NIGHT.glints.col.push(1.5, 1.4, 1.1); } }
function outdoorLamp(x, y, z, o = {}) {   // a shaded lamp out of doors: its glow, the pool of light under it, and a few moths. It can be the one real light when you stand near (see the sky)
  const [wx, wz] = xfP(x, z), e = [wx, y - 0.1, wz, 1]; SKY.lamps.push(e); NIGHT.known.add(e);
  nightHalo(x, y, z, o.size || 1.9, o.k || 1); if (o.moths !== 0) moths(x, y - 0.05, z, o.moths || 3);
  const pc = o.pool || [x, z]; nightPool(pc[0], pc[1], o.r || 2.8, o.r2 || o.r || 2.8, o.pk || 0.55);
}
function gooseneck(x, y, z, dx, dz, len = 0.5) {   // an enamel shade on a bent arm, reaching out from (x, z) toward (dx, dz)
  const lx = x + dx * len, lz = z + dz * len; beam(x, y + 0.16, z, lx, y + 0.16, lz, 0.035, C.steel); put(bx(0.035, 0.16, 0.035), C.steel, lx, y + 0.08, lz);
  put(new THREE.ConeGeometry(0.21, 0.13, 8, 1, true), 0x2f3a2a, lx, y - 0.04, lz, 0, { lo: 0.9, hi: 1.2 }); put(new THREE.IcosahedronGeometry(0.05, 0), 0xe6e0cc, lx, y - 0.1, lz, 0, flat(1.05)); return [lx, y - 0.1, lz];   /* plain glass by day: out in the sun a lit bulb would flare. After dark its glow is drawn over it */
}
const glowVS = `attribute vec3 aCol; attribute vec3 aGO; attribute vec2 aC; uniform vec4 uK; uniform float uDark; varying vec3 vC; varying vec2 vUv;
  float sw(float g){ return g < 0.5 ? uK.x : g < 1.5 ? uK.y : g < 2.5 ? uK.z : uK.w; }
  void main(){ float k = smoothstep(aGO.y * 0.8, aGO.y * 0.8 + 0.2, sw(aGO.x)); vec2 d = abs(cameraPosition.xz - aC); k *= smoothstep(2.45, 3.3, max(d.x, d.y));   /* a tent's canvas only glows for someone outside it */
    vec4 mv = modelViewMatrix * vec4(position, 1.0); vC = aCol * k * mix(1.0, uDark, aGO.z) * (1.0 - aGO.z * smoothstep(170.0, 250.0, -mv.z));   /* light lying on the ground shows only as far as the day has gone dark: a lamp still burning at dawn throws no pool on sunlit earth */ vUv = uv; gl_Position = k > 0.003 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0); }`;
const glowFS = `varying vec3 vC; varying vec2 vUv;
  void main(){ float a = 1.0 - smoothstep(0.0, 1.0, length(vUv)); gl_FragColor = vec4(vC * a * a, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;
function glowMesh(src, opt) {
  if (!src.pos.length) return null; const g = new THREE.BufferGeometry(), F = (a, n) => new THREE.Float32BufferAttribute(a, n);
  g.setAttribute('position', F(src.pos, 3)); g.setAttribute('aCol', F(src.col, 3)); g.setAttribute('uv', F(src.uv, 2)); g.setAttribute('aGO', F(src.go, 3)); g.setAttribute('aC', F(src.ctr, 2));
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uK: NIGHT.uK, uDark: NIGHT.uDark }, vertexShader: glowVS, fragmentShader: glowFS, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, ...opt }));
  m.frustumCulled = false; m.renderOrder = 2; scene.add(m); return m;
}
function buildGlints() {   // every small light in one drawing: lamp glows, fireflies, moths. Each is a little card that always faces you
  const G = NIGHT.glints, n = G.pos.length / 3; if (!n) return;
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  g.setAttribute('iPos', new THREE.InstancedBufferAttribute(new Float32Array(G.pos), 3)); g.setAttribute('iPar', new THREE.InstancedBufferAttribute(new Float32Array(G.par), 4)); g.setAttribute('iCol', new THREE.InstancedBufferAttribute(new Float32Array(G.col), 3)); g.instanceCount = n;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uK: NIGHT.uK, uTime: time, uFly: NIGHT.uFly, uH: NIGHT.uH, uMote: NIGHT.uMote, uSun: skyU.uSun }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `attribute vec3 iPos; attribute vec4 iPar; attribute vec3 iCol; uniform vec4 uK; uniform float uTime, uFly, uH, uMote; uniform vec3 uSun; varying vec3 vC; varying vec2 vUv; varying float vLamp;
      float sw(float g){ return g < 0.5 ? uK.x : g < 1.5 ? uK.y : g < 2.5 ? uK.z : uK.w; }
      void main(){ vec3 p = iPos; float k, size = iPar.x, ph = iPar.z * 6.2832; vLamp = 0.0;
        if (iPar.y < 0.5) { k = smoothstep(iPar.z * 0.8, iPar.z * 0.8 + 0.2, sw(iPar.w)); vLamp = 1.0; }
        else if (iPar.y < 1.5) {   /* a firefly: it drifts, and every few seconds lifts a little as it lights and fades */
          float f = fract(uTime / (3.2 + iPar.w * 5.5) + iPar.z * 7.0), on = smoothstep(0.0, 0.07, f) * (1.0 - smoothstep(0.13, 0.34, f));
          p.x += sin(uTime * 0.31 + ph) * 0.8 + sin(uTime * 0.13 + ph * 2.3) * 1.3; p.z += cos(uTime * 0.27 + ph * 1.7) * 0.8 + sin(uTime * 0.11 + ph) * 1.3; p.y += sin(uTime * 0.4 + ph * 3.1) * 0.3 + on * 0.22; k = on * uFly; }
        else if (iPar.y < 2.5) {   /* a moth: round and round its lamp */
          float a = uTime * (2.4 + iPar.z * 2.2) + ph, r = 0.24 + 0.15 * sin(uTime * 1.7 + ph * 2.0); p += vec3(cos(a) * r, sin(a * 1.31 + ph) * 0.13, sin(a) * r); k = sw(iPar.w) * 0.8; }
        else {   /* dust in the low evening sun: a few motes hanging in the air round you, brightest looking toward the sun */
          vec3 q = iPos + vec3(sin(uTime * 0.21 + ph), 0.0, cos(uTime * 0.19 + ph * 1.3)) * 0.5 + uTime * vec3(0.22, 0.0, 0.05); p.xz = cameraPosition.xz + mod(q.xz - cameraPosition.xz + 11.0, 22.0) - 11.0; p.y = cameraPosition.y - 1.6 + iPos.y + sin(uTime * 0.17 + ph * 2.0) * 0.3;
          vec3 to = p - cameraPosition; float dC = length(to); k = uMote * smoothstep(9.0, 5.0, dC) * smoothstep(0.7, 2.2, dC) * (0.12 + 0.88 * pow(max(dot(to / max(dC, 0.01), uSun), 0.0), 2.0)); }
        vec4 mv = modelViewMatrix * vec4(p, 1.0); float px = projectionMatrix[1][1] * uH * 0.5, least = 2.6 * -mv.z / px;   /* never smaller than a couple of dots of the screen, so far lights hold steady and do not sparkle */
        if (size < least) { k *= (size * size) / (least * least); size = least; }
        mv.xy += position.xy * size * 0.5; vUv = position.xy; vC = iCol * k; gl_Position = k > 0.003 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec3 vC; varying vec2 vUv; varying float vLamp;
      void main(){ float r = length(vUv); if (r > 1.0) discard; float s = (1.0 - r) * (1.0 - r), a = mix(s, s * 0.16 + exp(-r * r * 70.0) * 1.6, vLamp); gl_FragColor = vec4(vC * a, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; m.renderOrder = 3; scene.add(m); NIGHT.glintMesh = m;
}
function plantFireflies() {   // Georgia in summer: at dusk they come up out of the grass along the edge of the woods
  let sd = 77031; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, G = NIGHT.glints, want = LOW ? 220 : 640; let n = 0;
  for (let i = 0; i < 6000 && n < want; i++) {
    const x = -150 + r() * 330, z = -70 + r() * 180, edge = Math.min(Math.abs(z - 78), Math.abs(z + 38), Math.abs(x + 120), Math.abs(x - 156)), h = r(), per = r(), ph = r();   // near the fence, either side of it
    const lawn = x > 24 && x < 92 && z > 26 && z < 76 && r() < 0.16, back = Math.abs(x) < 26 && z > 60 && r() < 0.3;   // and a few over the grass among the tents and behind the huts
    if (!(edge < 18 && r() < 1 - edge / 20) && !lawn && !back) continue; if (clayAt(x, z) > 0.3 || inFootprint(x, z) || Math.abs(z - 20) < 8) continue;
    G.pos.push(x, heightAt(x, z) + 0.35 + h * h * 2.4, z); G.par.push(0.1, 1, ph, per); G.col.push(1.5, 2.3, 0.55); n++;
  }
  NIGHT.flies = n;
  for (let i = 0, m = LOW ? 60 : 150; i < m; i++) { G.pos.push(r() * 22, 0.25 + r() * 4.2, r() * 22); G.par.push(0.028, 3, r(), 0); G.col.push(1.25, 0.8, 0.34); }   // and the motes of dust that show in the last of the sun
}

// --- butterflies over the grass on a warm day: a dozen or so, each two small wings that beat as it wanders. One drawing, moved entirely by the picture's own program
function buildButterflies() {
  let sd = 5150; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, pos = [], par = [], col = [], COLS = [[0.92, 0.9, 0.8], [0.95, 0.82, 0.3], [0.92, 0.9, 0.8], [0.9, 0.5, 0.16]];
  const PATCH = [[26, 37, 31, 68], [104, 120, 4, 13], [-24, -6, 72.5, 76], [6, 24, 72.5, 76], [42, 86, 68.5, 75], [76, 100, -6, 3], [-40, -28, 27, 60]];   // stretches of open grass: x0, x1, z0, z1
  for (let i = 0, n = LOW ? 8 : 18; i < n; i++) { const P = PATCH[i % PATCH.length], c = COLS[r() * COLS.length | 0]; pos.push(lerp(P[0], P[1], r()), 0.55 + r() * 0.6, lerp(P[2], P[3], r())); par.push(r(), 0.7 + r() * 0.6, 1.2 + r() * 1.6, 0); col.push(...c); }
  const g = new THREE.InstancedBufferGeometry(), W = []; for (const s of [-1, 1]) W.push(0, 0, 0.02, s * 0.05, 0, 0.034, s * 0.042, 0, -0.012, 0, 0, 0.02, s * 0.042, 0, -0.012, 0, 0, -0.024);
  g.setAttribute('position', new THREE.Float32BufferAttribute(W, 3)); g.setAttribute('iPos', new THREE.InstancedBufferAttribute(new Float32Array(pos), 3)); g.setAttribute('iPar', new THREE.InstancedBufferAttribute(new Float32Array(par), 4)); g.setAttribute('iCol', new THREE.InstancedBufferAttribute(new Float32Array(col), 3)); g.instanceCount = pos.length / 3;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uTime: time, uDay: NIGHT.uDay }, side: THREE.DoubleSide, fog: false,
    vertexShader: `attribute vec3 iPos; attribute vec4 iPar; attribute vec3 iCol; uniform float uTime, uDay; varying vec3 vC;
      void main(){ float ph = iPar.x * 6.2832, t = uTime * iPar.y, R = iPar.z;
        vec3 c = iPos + vec3(sin(t * 0.37 + ph) * R + sin(t * 1.3 + ph * 2.0) * 0.4, sin(t * 0.9 + ph * 1.7) * 0.28 + sin(t * 3.1 + ph) * 0.07, cos(t * 0.29 + ph * 1.3) * R + cos(t * 1.1 + ph) * 0.4);
        vec2 v = vec2(cos(t * 0.37 + ph) * 0.37 * R + cos(t * 1.3 + ph * 2.0) * 0.52, -sin(t * 0.29 + ph * 1.3) * 0.29 * R - sin(t * 1.1 + ph) * 0.44);   /* which way it is heading */
        float h = atan(v.x, v.y), fl = 0.15 + 1.1 * abs(sin(uTime * (8.0 + iPar.x * 4.0) + ph)), ax = abs(position.x);
        vec3 p = vec3(sign(position.x) * ax * cos(fl), ax * sin(fl), position.z) * uDay, w = vec3(p.x * cos(h) + p.z * sin(h), p.y, -p.x * sin(h) + p.z * cos(h));
        vC = iCol * (0.72 + 0.28 * cos(fl)); gl_Position = uDay > 0.02 ? projectionMatrix * viewMatrix * vec4(c + w, 1.0) : vec4(2.0, 2.0, 2.0, 1.0); }`,
    fragmentShader: `varying vec3 vC;
      void main(){ gl_FragColor = vec4(vC, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` }));
  m.frustumCulled = false; scene.add(m); NIGHT.flyMesh = m;
}

// --- cloth in the wind
const FLAG = { flag: null, guidon: null, x: 0, z: 0 };
function waver(w, h, nx, ny, mat) {   // a flag: a small sheet whose every point is moved a little each frame (a few dozen points, so it costs nothing)
  const g = new THREE.PlaneGeometry(w, h, nx, ny); g.translate(w / 2, 0, 0); const m = new THREE.Mesh(g, mat); m.castShadow = true; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(w / 2, -w / 3, 0), w * 1.3);
  return { m, p: g.attributes.position, base: g.attributes.position.array.slice(), w, h, ph: hash(w * 100 | 0, h * 100 | 0) * 6 };
}
function waveTick(F, t, k) {   // it streams out and ripples when the wind is up, and hangs from the pole when it drops
  const p = F.p.array, b = F.base, sag = (1 - clamp(k * 2.2, 0, 1)) * 1.1 + 0.07, sp = 4.2 + k * 4.5, amp = (0.05 + 0.16 * k) * F.w / 2.9;
  for (let i = 0; i < p.length; i += 3) { const u = b[i] / F.w, v = b[i + 1] / F.h, a = sag * (0.55 + 0.45 * u), d = u * F.w;
    p[i] = d * Math.cos(a) + v * F.h * Math.sin(a) * 0.25 * u; p[i + 1] = b[i + 1] - d * Math.sin(a) * (0.75 + 0.25 * u) + Math.sin(u * 5.2 - t * sp * 0.8 + F.ph) * amp * 0.25 * u;
    p[i + 2] = (Math.sin(u * 7.4 - t * sp + v * 1.6 + F.ph) + 0.45 * Math.sin(u * 12.7 - t * sp * 1.7 + v * 3.1)) * amp * (0.25 + u); }
  F.p.needsUpdate = true;
}
function buildFlag(FX, FZ, tex) {   // the camp's flag: raised before reveille, flying all day, taken down at sunset
  const F = waver(2.9, 1.6, 12, 3, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.9, flatShading: true })); F.m.position.set(FX + 0.09, 11, FZ); scene.add(F.m); FLAG.flag = F; FLAG.x = FX; FLAG.z = FZ;
  put(new THREE.IcosahedronGeometry(0.11, 1), 0xc9a13a, FX, 12.08, FZ, 0, { lo: 0.9, hi: 1.5 });   // the gilt ball on the truck
  put(cyl(0.008, 0.008, 10.6, 4), 0xd8d0b8, FX + 0.1, 6.5, FZ + 0.02); put(bx(0.05, 0.16, 0.1), C.steel, FX + 0.08, 1.25, FZ + 0.02);   // the halyard, made fast to its cleat
}
function buildGuidon(x, z) {   // the company's guidon on its staff at the head of the company street: our own parachute mark and the company's letter
  const c = document.createElement('canvas'); c.width = 256; c.height = 192; const g = c.getContext('2d'); g.fillStyle = '#27406e'; g.beginPath(); g.moveTo(0, 0); g.lineTo(256, 0); g.lineTo(196, 96); g.lineTo(256, 192); g.lineTo(0, 192); g.closePath(); g.fill();
  gateChute(g, 84, 74, 0.86, '#ece6d2'); g.fillStyle = '#ece6d2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 84px Oswald, Impact, "Arial Narrow", sans-serif'; g.save(); g.translate(168, 100); g.scale(-1, 1); g.fillText('D', 0, 0); g.restore();   /* drawn turned about, so it reads the right way from the main street, which is the side it is seen from */
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const F = waver(0.74, 0.52, 6, 2, new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9, flatShading: true, alphaTest: 0.5 })); F.m.position.set(x + 0.03, 2.42, z); scene.add(F.m); FLAG.guidon = F;
  put(cyl(0.022, 0.026, 2.75, 6), C.wood, x, 1.375, z, 0, WD); put(new THREE.ConeGeometry(0.035, 0.12, 6), 0xc9a13a, x, 2.81, z, 0, { lo: 0.9, hi: 1.4 }); put(cyl(0.12, 0.16, 0.14, 8), C.foot, x, 0.07, z); addBox(x - 0.14, x + 0.14, z - 0.14, z + 0.14);
}
const WASH_LINE = { pos: [], col: [], sw: [], mesh: null };
function washLine(x, z0, z1, seed) {   // a line of washing strung between two posts, along z, so the wind takes it broadside
  const y0 = 1.95, sag = 0.16, L = z1 - z0, lineY = s => y0 - sag * 4 * s * (1 - s), W = WASH_LINE; let sd = seed; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  for (const pz of [z0, z1]) { put(bx(0.09, 2.15, 0.09), C.wood, x, 1.075, pz, 0, WD); put(bx(0.7, 0.07, 0.07), C.wood, x, 2.06, pz, 0, WD); addBox(x - 0.08, x + 0.08, pz - 0.08, pz + 0.08); }
  for (let i = 0; i < 8; i++) beam(x, lineY(i / 8), z0 + L * i / 8, x, lineY((i + 1) / 8), z0 + L * (i + 1) / 8, 0.014, 0xcfc6a8);
  const strip = (zc, top, w, len, col, ph, n = 4, taper = 0) => {   // one hanging piece of cloth, cut in bands so it can bend
    const c = new THREE.Color(col); for (let j = 0; j < n; j++) { const a = j / n, b = (j + 1) / n, wa = w * (1 - taper * a) / 2, wb = w * (1 - taper * b) / 2, ya = top - len * a, yb = top - len * b, f = 0.92 + 0.14 * hash(j + (zc * 31 | 0), seed);
      for (const [zz, yy, hg] of [[zc - wa, ya, a], [zc + wa, ya, a], [zc + wb, yb, b], [zc - wa, ya, a], [zc + wb, yb, b], [zc - wb, yb, b]]) { W.pos.push(x, yy, zz); W.col.push(c.r * f, c.g * f, c.b * f); W.sw.push(hg * len, ph); } } };
  const WHITE = 0xe2ddcc, OD = UNI.jacket, KHAKI = 0xb7a777, GREY = 0x9aa0a0;
  const order = [0, 1, 4, 3, 2, 5].sort(() => r() - 0.5); let q = 0;
  for (let s = 0.07; s < 0.94;) { const kind = order[q++ % 6], zc = z0 + L * s, top = lineY(s) + 0.01, ph = r() * 6.28;
    if (kind === 0) { strip(zc, top, 0.52, 0.66, WHITE, ph); strip(zc - 0.33, top - 0.02, 0.16, 0.2, WHITE, ph + 0.4, 2); strip(zc + 0.33, top - 0.02, 0.16, 0.2, WHITE, ph - 0.4, 2); s += 0.95 / L; }   // an undershirt
    else if (kind === 1) { strip(zc, top, 0.54, 0.72, OD, ph); strip(zc - 0.36, top - 0.02, 0.17, 0.62, OD, ph + 0.5, 4, 0.25); strip(zc + 0.36, top - 0.02, 0.17, 0.62, OD, ph - 0.5, 4, 0.25); s += 1.05 / L; }   // a wool shirt, its sleeves hanging
    else if (kind === 2) { strip(zc - 0.12, top, 0.22, 0.98, UNI.trousers, ph, 5, 0.2); strip(zc + 0.12, top, 0.22, 0.98, UNI.trousers, ph + 0.3, 5, 0.2); s += 0.62 / L; }   // trousers, pegged by the cuffs
    else if (kind === 3) { for (let j = 0; j < 4; j++) strip(zc - 0.24 + j * 0.16, top, 0.09, 0.36, j < 2 ? GREY : KHAKI, ph + j, 2); s += 0.82 / L; }   // socks, two pair
    else if (kind === 4) { strip(zc, top, 0.44, 0.74, 0xd0cab8, ph); s += 0.62 / L; }   // a towel
    else { strip(zc, top, 0.46, 0.4, WHITE, ph, 3); s += 0.64 / L; }   // drawers
  }
  addSolid(x - 0.12, x + 0.12, z0, z1, 1.05, 2.0);   // you can duck under the washing, not walk through it
}
function buildWashing() {
  const W = WASH_LINE; if (!W.pos.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(W.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(W.col, 3)); g.setAttribute('aSw', new THREE.Float32BufferAttribute(W.sw, 2)); g.computeVertexNormals();
  const sway = sh => { sh.uniforms.uTime = time; sh.uniforms.uWind = WIND.u;   // the lower a point hangs, the further the wind carries it
    sh.vertexShader = 'attribute vec2 aSw; uniform float uTime; uniform vec3 uWind;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float hg = aSw.x * aSw.x, fl = sin(uTime * (1.5 + uWind.z * 1.6) + aSw.y + aSw.x * 2.6) * (0.035 + 0.09 * uWind.z) + sin(uTime * 3.9 + aSw.y * 1.7 + aSw.x * 5.0) * 0.016 * uWind.z;
      transformed.xz += uWind.xy * (hg * (0.05 + 0.3 * uWind.z) + fl * aSw.x); transformed.y += hg * 0.1 * uWind.z;`); };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true, roughness: 0.95, metalness: 0 }); mat.onBeforeCompile = sway;
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); m.customDepthMaterial.onBeforeCompile = sway; scene.add(m); W.mesh = m;
}

// --- signs: every board's lettering is on one sheet, so all of them are one drawing
const SIGNS = { list: [], tex: null };
function sign(lines, x, y, z, yaw, w, h, style = 'board') { SIGNS.list.push({ lines: Array.isArray(lines) ? lines : [[lines, 1]], q: faceQuad(x, y, z, yaw, w, h), w, h, style }); }
function signBoard(lines, x, y, z, yaw, w, h, style) {   // lettering on its own plank, hung at (x, y, z) facing yaw
  put(bx(w + 0.06, h + 0.06, 0.04), C.wallD, x - Math.sin(yaw) * 0.028, y, z - Math.cos(yaw) * 0.028, yaw, flat(0.95)); sign(lines, x, y, z, yaw, w, h, style);
}
function signPost(lines, x, z, yaw, w, h, style, top = 1.75) {   // the same, on a post in the ground
  put(bx(0.09, top - h / 2, 0.09), C.wood, x, (top - h / 2) / 2, z, yaw, WD); put(bx(w + 0.06, h + 0.06, 0.045), C.wallD, x, top, z, yaw, flat(0.95)); sign(lines, x + Math.sin(yaw) * 0.03, top, z + Math.cos(yaw) * 0.03, yaw, w, h, style); addBox(x - 0.1, x + 0.1, z - 0.1, z + 0.1);
}
function buildSigns() {
  const L = SIGNS.list; if (!L.length) return; const RES = 300, CW = 2048, CH = 1024, c = document.createElement('canvas'); c.width = CW; c.height = CH; const g = c.getContext('2d');
  let cx = 0, cy = 0, rowH = 0; for (const s of L) { s.pw = Math.min(1000, Math.round(s.w * RES)); s.ph = Math.round(s.h * RES * s.pw / (s.w * RES)); if (cx + s.pw > CW) { cx = 0; cy += rowH + 4; rowH = 0; } s.px = cx; s.py = cy; cx += s.pw + 4; rowH = Math.max(rowH, s.ph); }
  const STY = { board: ['#e4dcc4', '#22231b', 1], od: ['#4a5233', '#e8e2cc', 0], red: ['#8f241d', '#efe8d4', 0], paper: ['#ece6d4', '#2a2a26', 0], stencil: [null, '#e6dfc8', 0] };
  const draw = () => { g.clearRect(0, 0, CW, CH); for (const s of L) { const [bg, ink, frame] = STY[s.style]; g.save(); g.translate(s.px, s.py); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, s.pw, s.ph); }
      if (bg) for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(${i % 2 ? '255,250,235' : '40,34,24'},${0.035 + hash(i, s.px) * 0.04})`; g.fillRect(0, hash(i * 7, s.py + s.px) * s.ph, s.pw, s.ph * (0.08 + hash(i * 3, s.px) * 0.2)); }   // a little brushwork in the paint
      if (frame) { g.strokeStyle = ink; g.lineWidth = Math.max(3, s.ph * 0.045); g.strokeRect(g.lineWidth, g.lineWidth, s.pw - 2 * g.lineWidth, s.ph - 2 * g.lineWidth); }
      g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; const tot = s.lines.reduce((a, l) => a + l[1], 0), pad = s.ph * (frame ? 0.14 : 0.1), band = s.ph - 2 * pad; let y = pad;
      for (const [text, k] of s.lines) { const hh = band * k / tot; g.font = `700 ${Math.round(hh * (s.style === 'paper' ? 0.62 : 0.8))}px ${s.style === 'paper' ? '"Courier Prime", "Courier New", monospace' : '"Stardos Stencil", Oswald, Impact, "Arial Narrow", sans-serif'}`; g.fillText(text, s.pw / 2, y + hh / 2 + hh * 0.04, s.pw * (frame ? 0.86 : 0.92)); y += hh; }
      g.restore(); } };
  draw(); const t = SIGNS.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  try { Promise.all([document.fonts.load('700 40px "Stardos Stencil"'), document.fonts.load('700 30px "Courier Prime"')]).then(() => { draw(); t.needsUpdate = true; }).catch(() => {}); } catch (e) {}   // the stencil face may arrive after the camp is up
  const pos = [], uv = []; for (const s of L) { const u0 = s.px / CW, u1 = (s.px + s.pw) / CW, v1 = 1 - s.py / CH, v0 = 1 - (s.py + s.ph) / CH, U = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...s.q[i]); uv.push(...U[i]); } }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); sg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); sg.computeVertexNormals();
  const m = new THREE.Mesh(sg, new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, color: 0xc9c4b6, alphaTest: 0.4, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.receiveShadow = true; scene.add(m);
}

// --- round the huts
const RED = 0x9c2a22, GALV = 0x9ca5a4, WHITEWASH = 0xe8e3d4;
function stone(x, z, k = 1) { put(new THREE.IcosahedronGeometry(0.13 + 0.05 * hash(x * 9 | 0, z * 9 | 0), 0), WHITEWASH, x, 0.07, z, hash(z * 5 | 0, x * 3 | 0) * 6, { lo: 0.84, hi: 1.05 }); }   // a whitewashed stone: the Army edges everything with them
function bucket(x, y, z, hex = RED) { put(cyl(0.15, 0.11, 0.27, 9), hex, x, y, z, 0, { lo: 0.8, hi: 1.12 }); put(cyl(0.158, 0.158, 0.025, 9), hex, x, y + 0.13, z, 0, flat(1.2)); put(new THREE.TorusGeometry(0.14, 0.008, 4, 8, Math.PI), C.steel, x, y + 0.13, z, 0, flat(1.1)); }
function barrel(x, z) {   // a rain barrel: staves, iron hoops, water standing in it
  put(cyl(0.3, 0.27, 0.88, 10), 0x7b6240, x, 0.44, z, 0, { tex: 'wood', lo: 0.78, hi: 1.05 }); for (const h of [0.14, 0.44, 0.74]) put(cyl(0.31 - Math.abs(h - 0.44) * 0.06, 0.31 - Math.abs(h - 0.44) * 0.06, 0.04, 10), 0x34363a, x, h, z, 0, flat(1.1)); put(cyl(0.27, 0.27, 0.012, 10), 0x35444c, x, 0.82, z, 0, flat(1.15)); addBox(x - 0.3, x + 0.3, z - 0.3, z + 0.3);
}
function trashCan(x, z, lidOff = 0) {   // a galvanised can with a lid
  put(cyl(0.27, 0.23, 0.7, 10), GALV, x, 0.35, z, 0, { lo: 0.72, hi: 1.08 }); for (const h of [0.2, 0.5]) put(cyl(0.275, 0.262, 0.03, 10), GALV, x, h, z, 0, flat(1.15)); put(cyl(0.12, 0.29, 0.09, 10), GALV, x + lidOff, 0.745, z, 0, { rz: lidOff * 0.6, lo: 0.9, hi: 1.2 }); put(bx(0.14, 0.03, 0.03), C.steel, x + lidOff, 0.8, z); addBox(x - 0.28, x + 0.28, z - 0.28, z + 0.28);
}
let hutNo = 0;
function hutDress(b) {   // what stands round a hut's door, and the light in its windows. Called while the hut is being put up, so it turns with the hut
  const { x, z, L, W, T, s, door, wins, ED, o } = b, grp = o.night || 0, own = !o.fit, key = Math.round(x * 3 + z * 7 + (XF ? 5 : 0));
  nightCtx(grp, grp === 0 ? hash(key, 11) * 0.9 : hash(key, 5) * 0.3);
  // light in the windows, and a little of it lying on the ground outside
  for (const sd of [-1, 1]) for (const w of wins(sd)) { const wz = z + sd * (W / 2 - T / 2), k = 0.72 + 0.4 * hash(w.cx * 10 | 0, key + sd); nightPane(w.cx, 2.075, wz, sd > 0 ? 0 : Math.PI, 1.05, 1.15, k); glassPane(w.cx, 2.075, wz + sd * 0.05, sd > 0 ? 0 : Math.PI, 1.07, 1.17); nightPool(w.cx, wz + sd * 1.55, 0.95, 1.5, 0.2 * k); }
  // the lamp over the door
  if (ED) { const gx = x - L / 2, lp = gooseneck(gx, 3.0, z, -1, 0, 0.5); outdoorLamp(lp[0], lp[1], lp[2], { pool: [gx - 1.25, z], r: 2.3, r2: 2.7, moths: o.fit ? 4 : 2 }); }
  else { const zf = z + s * W / 2, lp = gooseneck(door, 3.0, zf, 0, s, 0.5); outdoorLamp(lp[0], lp[1], lp[2], { pool: [door, zf + s * 1.25], r: 2.6, r2: 2.2 }); }
  if (!ED) return;
  const gx = x - L / 2;   // the gable's outer face; the door is in the middle of it and the step reaches out toward -x
  { const sx = gx - 0.72, sz = z - 1.2; for (const k of [-0.15, 0.15]) put(bx(0.045, 0.2, 0.045), C.wood, sx, 0.1, sz + k); put(bx(0.035, 0.05, 0.34), 0x2b2c2e, sx, 0.2, sz, 0, flat(1.1)); }   // a boot scraper by the step
  if (own) {   // a barracks hut: its number, a fire point, a can for cigarette ends, a rain barrel at the back corner
    const n = ++hutNo; signBoard([['DOG CO.', 0.7], ['HUT ' + n, 1.3]], gx - 0.045, 2.02, z - 1.17, -Math.PI / 2, 0.56, 0.42);
    const fz = z + 2.1; for (const k of [-0.48, 0.48]) put(bx(0.07, 1.3, 0.07), RED, gx - 0.23, 0.65, fz + k, 0, { lo: 0.8, hi: 1.05 }); put(bx(0.06, 0.07, 1.1), RED, gx - 0.23, 1.12, fz, 0, flat(1)); put(bx(0.055, 0.055, 1.0), RED, gx - 0.23, 0.42, fz, 0, flat(0.9));
    for (const k of [-0.22, 0.22]) { bucket(gx - 0.41, 0.9, fz + k); put(bx(0.012, 0.1, 0.012), C.steel, gx - 0.41, 1.06, fz + k); put(bx(0.2, 0.012, 0.012), C.steel, gx - 0.32, 1.11, fz + k); }
    signBoard([['FIRE', 1]], gx - 0.045, 1.52, fz, -Math.PI / 2, 0.52, 0.2, 'red'); addBox(gx - 0.58, gx, fz - 0.56, fz + 0.56);
    { const bz = z - 2.35, bxp = gx - 0.3; put(bx(0.07, 0.95, 0.07), C.wood, bxp, 0.475, bz, 0, WD); put(cyl(0.095, 0.085, 0.2, 9), RED, bxp - 0.1, 0.84, bz, 0, { lo: 0.85, hi: 1.1 }); put(cyl(0.08, 0.08, 0.012, 9), 0x6f6a5c, bxp - 0.1, 0.925, bz, 0, flat(1)); addBox(bxp - 0.2, bxp + 0.08, bz - 0.1, bz + 0.1); }
    barrel(x + L / 2 - 0.7, z - (W / 2 + 0.5));
  }
}
function tentDress(x, z, a, h, top) {   // a lantern-lit tent after dark: the canvas glows dimly all over, brighter where the lantern hangs behind it, and light falls out of the door on to the lane
  nightCtx(0, 0.08 + hash(x | 0, z | 0) * 0.9); const k = 0.7 + 0.3 * hash(z | 0, x | 0), lo = tint(WARM, 0.07 * k), mid = tint(WARM, 0.2 * k), hot = tint(WARM, 0.5 * k), A = a + 0.05, E = a * 1.05 + 0.03, ctr = [x, z], G = NIGHT.pools;
  const wall = (x0, z0, x1, z1, u0, u1) => { const P = [[x0, 0.07, z0], [x1, 0.07, z1], [x1, h, z1], [x0, h, z0]]; glowQuad(G, P, [lo, lo, mid, mid], UV0, 0, ctr); glowQuad(G, P, [hot, hot, hot, hot], [[u0, 0.95], [u1, 0.95], [u1, 0.12], [u0, 0.12]], 0, ctr); };
  wall(x - A, z + A, x + A, z + A, -0.8, 0.8); wall(x - A, z - A, x - A, z + A, -0.8, 0.8); wall(x + A, z + A, x + A, z - A, -0.8, 0.8); wall(x - A, z - A, x - 0.72, z - A, -0.8, -0.25); wall(x + 0.72, z - A, x + A, z - A, 0.25, 0.8);
  for (const [sx, sz, tx, tz] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) { const P = [[x + sx * E, h + 0.01, z + sz * E], [x + tx * E, h + 0.01, z + tz * E], [x, top + 0.045, z]];
    for (const [col, U] of [[mid, [[0, 0], [0, 0], [0, 0]]], [hot, [[-0.75, 0.3], [0.75, 0.3], [0, -0.55]]]]) for (const i of [0, 1, 2]) { G.pos.push(...P[i]); G.col.push(...col); G.uv.push(...U[i]); G.go.push(NIGHT.g, NIGHT.off, 0); G.ctr.push(x, z); } }
  nightPool(x, z - a - 1.0, 0.95, 1.5, 0.42 * k);
}
function campDress() {   // the rest of the Army's clutter, placed by hand. Called from buildCamp while the camp is still being put together
  nightCtx(2, 0);
  // the company street: whitewashed stones down both edges, broken at each hut's step and at the ways through between the huts
  for (const sd of [-1, 1]) for (let zz = 27.2; zz < 70.6; zz += 1.12) { if (BARRACKS.rows.some(r => Math.abs(zz - r) < 1.5 || Math.abs(zz - r - 5.5) < 1.0)) continue; stone(sd * (4.42 + (hash(zz * 10 | 0, sd) - 0.5) * 0.08), zz); }
  for (const dz of [-1.5, 1.5]) for (let i = 0; i < 3; i++) stone(MESS.hall.x0 - 1.5 - i * 0.95, MESS.z + dz);   // and either side of the way in to the mess hall
  // the company's board and its guidon, where the company street leaves the main street
  { const sx = -6.4, sz = 26.5; for (const k of [-1.0, 1.0]) put(bx(0.11, 1.95, 0.11), C.trim, sx + k, 0.975, sz, 0, { lo: 0.85, hi: 1.02 }); put(bx(2.14, 1.06, 0.06), C.trim, sx, 1.38, sz, 0, flat(0.9)); addBox(sx - 1.1, sx + 1.1, sz - 0.1, sz + 0.1);
    for (const f of [0, Math.PI]) sign([['DOG COMPANY', 1.25], ['2ND BATTALION', 0.8], ['506TH PARACHUTE INFANTRY', 0.7]], sx, 1.38, sz + (f ? -0.045 : 0.045), f, 2.0, 0.94);
    for (let i = 0; i < 5; i++) stone(sx - 1.3 + i * 0.65, sz - 0.5); buildGuidon(sx + 1.75, sz - 0.2); }
  // headquarters: a notice board under its own little roof, by the door
  { const nx = HQ.x - 2.75, nz = HQ.z + 9.95; for (const k of [-0.74, 0.74]) put(bx(0.09, 2.15, 0.09), C.trim, nx + k, 1.075, nz, 0, { lo: 0.85, hi: 1.02 }); put(bx(1.5, 1.0, 0.05), 0x5f6a4c, nx, 1.5, nz, 0, flat(0.95)); put(bx(1.8, 0.05, 0.42), C.roof, nx, 2.2, nz + 0.08, 0, { rx: 0.32, lo: 1, hi: 1.2 }); addBox(nx - 0.8, nx + 0.8, nz - 0.1, nz + 0.1);
    sign([['NOTICES', 1]], nx, 1.89, nz + 0.036, 0, 1.3, 0.17, 'od');
    sign([['THE DAY', 1.1], ...CALLS.map(c => [hhmm(c.at) + '  ' + c.name.toUpperCase(), 0.8])], nx - 0.36, 1.42, nz + 0.036, 0, 0.62, 0.7, 'paper');   /* the day's calls, read off the game's own timetable, so the board is always right */
    sign([['FIRE', 1.2], ['SHOUT FIRE', 0.8], ['USE THE BUCKETS', 0.8], ['AT YOUR HUT', 0.8]], nx + 0.36, 1.56, nz + 0.036, 0, 0.5, 0.36, 'paper'); sign([['ALL RANKS', 0.9], ['FACE THE FLAG', 0.9], ['AT SUNSET', 0.9]], nx + 0.38, 1.2, nz + 0.036, 0, 0.42, 0.26, 'paper'); }
  barrel(HQ.x - 3.62, HQ.z - 8.3);
  // the mess hall's back door trade: cans for the swill, a stack of stove wood and the block it is split on
  { const h = MESS.hall; trashCan(h.x1 - 2.2, h.z1 + 0.62); trashCan(h.x1 - 1.45, h.z1 + 0.66, 0.05); trashCan(h.x1 - 0.7, h.z1 + 0.6);
    const wx = h.x1 - 3.4, wz = h.z0 - 0.62; for (let row = 0; row < 4; row++) for (let i = 0; i < 9 - row; i++) put(cyl(0.085, 0.095, 0.5, 6).rotateX(Math.PI / 2), row % 2 ? 0x8a6c45 : 0x7b6040, wx + (i + row * 0.5) * 0.2, 0.1 + row * 0.165, wz + (hash(i, row) - 0.5) * 0.05, 0, { tex: 'wood', lo: 0.85, hi: 1.1 }); addBox(wx - 0.15, wx + 1.85, wz - 0.3, wz + 0.3);
    const cx = wx + 2.7, cz = wz - 0.5; put(cyl(0.24, 0.27, 0.46, 9), 0x7b6040, cx, 0.23, cz, 0, { tex: 'wood', lo: 0.8, hi: 1.08 }); beam(cx + 0.02, 0.44, cz, cx + 0.42, 0.94, cz + 0.2, 0.034, C.wood, WD); put(bx(0.035, 0.12, 0.2), 0x3a3d40, cx + 0.03, 0.5, cz + 0.01, 0.46, { rz: 0.65, lo: 1, hi: 1.3 }); addBox(cx - 0.27, cx + 0.27, cz - 0.27, cz + 0.27);
    signPost([['WASH MESS KITS', 1], ['HERE', 0.9]], h.x0 + 1.25, h.z0 - 1.2, -Math.PI / 2, 0.95, 0.4, 'board', 1.55);
    for (let i = 0; i < 9; i++) put(bx(0.3, 0.035, 0.9), C.wood, h.x0 + 1.7 + i * 0.36, 0.045, h.z0 - 1.9, 0, { tex: 'wood', lo: 0.8 + (i % 3) * 0.06, hi: 0.9 + (i % 3) * 0.06 }); for (const k of [-0.32, 0.32]) put(bx(3.3, 0.03, 0.07), C.wallD, h.x0 + 3.14, 0.018, h.z0 - 1.9 + k); }   // duckboards where the men stand to wash their kits
  // a water trailer by the mess hall. You can fill your canteen at its taps
  { const tx = 50.6, tz = 14.7, T = (g, hex, x, y, z, ry, o) => put(g, hex, tx + x, y, tz + z, ry, o);
    T(cyl(0.52, 0.52, 2.0, 12).rotateZ(Math.PI / 2), V.od, 0, 1.18, 0, 0, { lo: 0.8, hi: 1.12 }); for (const k of [-1.0, 1.0]) T(cyl(0.5, 0.36, 0.14, 12).rotateZ(Math.PI / 2), V.od, k * 1.06, 1.18, 0, k > 0 ? 0 : Math.PI, flat(0.95));
    T(cyl(0.16, 0.16, 0.08, 8), V.odD, 0, 1.73, 0, 0, flat(1.1)); T(cbox(2.5, 0.1, 1.0, 0.03), V.steel, 0, 0.62, 0); for (const k of [-0.55, 0.55]) T(bx(0.1, 0.16, 0.9), V.odD, k, 0.7, 0);
    moved(() => wheel(0, 0, 0, 0.42, 0.26, 0.7), (x, y, z) => [tx + z, y + 0.42, tz - 0.66 + x]); moved(() => wheel(0, 0, 0, 0.42, 0.26, 2.1), (x, y, z) => [tx + z, y + 0.42, tz + 0.66 + x]);
    for (const sd of [-1, 1]) T(cbox(0.9, 0.05, 0.34, 0.02), V.od, 0, 0.9, sd * 0.66, 0, { lo: 0.9, hi: 1.05 });
    beam(tx + 1.25, 0.62, tz, tx + 2.35, 0.5, tz, 0.09, V.steel); T(bx(0.07, 0.5, 0.07), V.steel, 2.2, 0.25, 0); T(cyl(0.1, 0.1, 0.04, 8), V.steel, 2.2, 0.02, 0);
    for (const k of [-0.3, 0.3]) { T(bx(0.05, 0.05, 0.16), 0xb9a467, -1.22, 0.92, k, 0, flat(1.3)); T(bx(0.04, 0.1, 0.04), 0xb9a467, -1.22, 0.86, k + 0.06, 0, flat(1.2)); }   // brass taps at the back
    sign([['DRINKING WATER', 1]], tx, 1.2, tz - 0.527, Math.PI, 1.3, 0.2, 'stencil'); addBox(tx - 1.3, tx + 2.3, tz - 0.8, tz + 0.8);
    usables.push({ x: tx - 1.45, z: tz, reach: 2.1, label: () => !hasCanteen() ? 'Water trailer' : game.water >= 3 ? 'Canteen is full' : 'Fill your canteen', act: () => fillCanteen(), hl: { c: [tx, 1.0, tz], s: [2.7, 1.7, 1.5] } }); }
  // the motor pool: cans of gasoline on a rack, a spare wheel, and a warning
  { const jx = -79.4, jz = 39.4; put(bx(0.5, 0.1, 2.3), C.wood, jx, 0.2, jz, 0, WD); for (const k of [-1.0, 0, 1.0]) put(bx(0.5, 0.15, 0.1), C.wallD, jx, 0.075, jz + k);
    for (let i = 0; i < 6; i++) { const cz = jz - 0.95 + i * 0.38; put(cbox(0.34, 0.44, 0.16, 0.035).rotateY(Math.PI / 2), i === 4 ? 0x6b3a2c : V.od, jx, 0.47, cz, 0, { lo: 0.82, hi: 1.1 }); put(bx(0.2, 0.035, 0.03), V.odD, jx, 0.725, cz); put(cyl(0.03, 0.03, 0.05, 6), V.steel, jx + 0.11, 0.71, cz); }
    addBox(jx - 0.3, jx + 0.3, jz - 1.2, jz + 1.2); signPost([['GASOLINE', 1.1], ['NO SMOKING', 0.9]], jx + 0.1, jz - 1.75, Math.PI, 0.9, 0.36, 'red', 1.5);
    moved(() => wheel(0, 0, 0, 0.52, 0.34, 0.3), (x, y, z) => [-82.2 + y, 0.18 + x, 36.5 + z]); addBox(-82.7, -81.7, 36.0, 37.0); }   /* a spare, lying flat */
  // by each gate, inside: slow down
  signPost([['SLOW', 1.2], ['TROOPS MARCHING', 0.8]], 146.5, 15.3, Math.PI / 2, 1.3, 0.5, 'board', 1.6); signPost([['SLOW', 1.2], ['TROOPS MARCHING', 0.8]], -110.4, 25.6, -Math.PI / 2, 1.3, 0.5, 'board', 1.6);
  // the camp is still being built: sawn lumber stacked on bearers, a pair of sawhorses, a wheelbarrow
  { const lx = 30.5, lz = 61; for (const k of [-1.1, 1.1]) put(bx(0.1, 0.1, 1.3), C.wallD, lx + k, 0.05, lz); for (let row = 0; row < 4; row++) for (let i = 0; i < 6 - (row === 3 ? 2 : 0); i++) put(bx(3.0 + (hash(i, row) - 0.5) * 0.3, 0.05, 0.19), row % 2 ? 0xb89a68 : 0xa88b5c, lx + (hash(row, i) - 0.5) * 0.14, 0.13 + row * 0.056, lz - 0.52 + i * 0.205, 0, { tex: 'wood', lo: 0.92, hi: 1.06 }); addBox(lx - 1.6, lx + 1.6, lz - 0.7, lz + 0.7);
    for (const hx of [-0.8, 0.8]) { const sx = lx + hx, sz = lz + 2.0; put(bx(0.09, 0.09, 1.2), C.wood, sx, 0.74, sz, 0, WD); for (const e of [-0.48, 0.48]) for (const q of [-1, 1]) put(bx(0.06, 0.8, 0.05), C.wood, sx + q * 0.16, 0.37, sz + e, 0, { rz: -q * 0.4, tex: 'wood' }); } put(bx(2.6, 0.045, 0.24), 0xb89a68, lx, 0.81, lz + 2.0, 0.06, { tex: 'wood', lo: 0.95, hi: 1.08 }); addBox(lx - 1.3, lx + 1.3, lz + 1.4, lz + 2.6);
    const bw = lx + 2.6, bz = lz + 0.3, B = (g, hex, x, y, z, ry, o) => put(g, hex, bw + x, y, bz + z, ry, o);   // the wheelbarrow
    B(loft([[-0.42, [[-0.2, 0.3], [0.2, 0.3], [0.3, 0.6], [-0.3, 0.6]]], [0.36, [[-0.26, 0.36], [0.26, 0.36], [0.36, 0.66], [-0.36, 0.66]]]]), 0x4d5544, 0, 0, 0, 0, { lo: 0.8, hi: 1.1 }); moved(() => wheel(0, 0, 0, 0.19, 0.08, 0.2), (x, y, z) => [bw + x, y + 0.19, bz - 0.62 + z]);
    B(new THREE.IcosahedronGeometry(0.3, 1).scale(0.95, 0.36, 1.2), 0x9a8660, 0, 0.64, -0.03, 0, { lo: 0.85, hi: 1.1 });   /* a load of sand */
    for (const k of [-0.25, 0.25]) { beam(bw + k * 0.5, 0.2, bz - 0.62, bw + k * 1.25, 0.52, bz + 1.1, 0.045, C.wood, WD); B(bx(0.04, 0.36, 0.04), C.steel, k * 1.05, 0.18, 0.3); } addBox(bw - 0.4, bw + 0.4, bz - 0.8, bz + 0.6); }
  // washing on the line, in two of the ways between the huts
  washLine(10.6, 48.7, 52.3, 311); washLine(12.6, 48.7, 52.3, 977); washLine(-11.4, 59.7, 63.3, 4242);
  // lamps: at the north gate, in each guard hut (see campGate), and one at the motor pool
  for (const sd of [-1, 1]) { const lp = gooseneck(sd * 4.2, 4.6, -37.8, 0, 1, 0.6); outdoorLamp(lp[0], lp[1], lp[2], { pool: [sd * 4.6, -36.3], r: 3.4, size: 2.2 }); }
  { const px = -77.5, pz = 34.2; put(cyl(0.07, 0.09, 4.6, 6), C.wood, px, 2.3, pz, 0, WD); addBox(px - 0.1, px + 0.1, pz - 0.1, pz + 0.1); const lp = gooseneck(px, 4.3, pz, -0.6, 0.8, 0.7); outdoorLamp(lp[0], lp[1], lp[2], { pool: [px - 0.8, pz + 1.2], r: 4.2, size: 2.2 }); }
  plantFireflies();
}
function touchBuild() {   // once the camp is up: turn what was collected into the few drawings that show it
  nightCtx(0, 0.35); for (const e of SKY.lamps) if (!NIGHT.known.has(e)) { NIGHT.known.add(e); nightHalo(e[0], e[1] + 0.05, e[2], 1.0); }   // lanterns that others put out (the card tables) glow too
  buildGlass();
  NIGHT.paneMesh = glowMesh(NIGHT.panes, { side: THREE.FrontSide }); NIGHT.poolMesh = glowMesh(NIGHT.pools, { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -6 });
  buildGlints(); buildButterflies(); buildWashing(); buildSigns(); setTimeout(contactShade, 0);
}
function contactShade() {   // a soft shade painted on the ground at the foot of every wall, so buildings stand on the earth and not on top of it. Painted once into the ground's own picture of light and shade
  if (!splatCanvas || !splatTex) return; const S = splatCanvas.width, g = splatCanvas.getContext('2d'), m = S / WORLD, X = v => (v / WORLD + 0.5) * S; g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(255,230,255)';   /* five thin washes, each a little further in, so the shade deepens toward the wall */
  for (const f of footprints) for (let k = 0; k < 5; k++) { const a = k * 0.15; g.fillRect(X(f[0] + a), X(f[2] + a), (f[1] - f[0] - 2 * a) * m, (f[3] - f[2] - 2 * a) * m); }
  g.restore(); splatTex.needsUpdate = true;
}
const lifeCol = new THREE.Color();
function touchTick(dt) {   // the few numbers that move: the wind, the switches of the lamps, the fireflies, the flag
  const T = time.value, t = DAY.t;
  WIND.k = clamp(0.46 + 0.2 * Math.sin(T * 0.071) + 0.15 * Math.sin(T * 0.19 + 1.3) + 0.11 * Math.sin(T * 0.53 + 4.1), 0.04, 1); WIND.u.value.set(WIND.x, WIND.z, WIND.k);
  const pre = t < 720, dusk = smooth(1166, 1202, t), dawnOff = 1 - smooth(334, 358, t), K = NIGHT.uK.value;
  K.x = pre ? smooth(296, 306, t) * dawnOff : dusk * (1 - smooth(1318, 1334, t)); K.y = pre ? smooth(262, 272, t) * dawnOff : dusk * (1 - smooth(1264, 1276, t)); K.z = pre ? 1 - smooth(320, 338, t) : dusk; K.w = K.z; NIGHT.uDark.value = clamp(SKY.night * 1.7, 0, 1);   /* the street lamps go out as reveille sounds; the huts stay lit a little longer while the men turn out */
  NIGHT.uFly.value = smooth(1150, 1200, t) * (1 - smooth(1385, 1435, t)); NIGHT.uH.value = renderer.domElement.height; NIGHT.uMote.value = t > 900 ? SKY.sunK * (1 - smooth(0.1, 0.45, SUN.y)) : 0; NIGHT.uDay.value = smooth(440, 500, t) * (1 - smooth(1085, 1140, t));   /* butterflies are out from about eight until the sun gets low */
  { const lit = K.x + K.y + K.z > 0.003; if (NIGHT.paneMesh) NIGHT.paneMesh.visible = lit; if (NIGHT.poolMesh) NIGHT.poolMesh.visible = lit; if (NIGHT.glintMesh) NIGHT.glintMesh.visible = lit || NIGHT.uFly.value > 0.003 || NIGHT.uMote.value > 0.003; if (NIGHT.flyMesh) NIGHT.flyMesh.visible = NIGHT.uDay.value > 0.02; }   // what cannot be seen at this hour is not drawn at all
  const F = FLAG.flag; if (F) { const up = smooth(316, 328, t) * (1 - smooth(1172, 1184, t)); F.m.visible = up > 0.004; if (F.m.visible) { F.m.position.y = lerp(2.1, 11, up); F.m.rotation.y = Math.sin(T * 0.23) * 0.16 + Math.sin(T * 0.61) * 0.05; waveTick(F, T, WIND.k * (0.35 + 0.65 * up)); } }
  if (FLAG.guidon) { FLAG.guidon.m.rotation.y = Math.sin(T * 0.31 + 2) * 0.22; waveTick(FLAG.guidon, T * 1.25, WIND.k * 0.9); }
}
