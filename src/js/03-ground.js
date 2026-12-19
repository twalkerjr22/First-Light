// ---------- the trail and the ground ----------
const WORLD = 720, SEG = LOW ? 200 : 300, EDGE = 322;
const PEAK = { x: 10, z: -265 };
const trailCurve = new THREE.CatmullRomCurve3([[0, -38], [24, -82], [-16, -122], [30, -162], [-6, -202], [34, -236], [10, -262]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
const TR = trailCurve.getSpacedPoints(420).map(p => ({ x: p.x, z: p.z, h: 0 }));
const flatMask = (x, z) => smooth(0, 70, Math.hypot(Math.max(Math.abs(x) - 150, 0), Math.max(Math.abs(z - 10) - 45, 0)));   // 0 on the camp's level ground
const rawH = (x, z) => { const m = flatMask(x, z), dp = Math.hypot(x - PEAK.x, z - PEAK.z); return m * ((fbm(x / 120 + 3, z / 120 + 9) - 0.45) * 24 + 86 * Math.exp(-(dp * dp) / (2 * 95 * 95)) * (0.9 + 0.2 * vnoise(x / 40, z / 40)) + 42 * smooth(255, 350, Math.max(Math.abs(x), Math.abs(z))) + (fbm(x * 0.03 + 7, z * 0.03 + 2) - 0.5) * 5); };
for (const p of TR) p.h = rawH(p.x, p.z);
for (let pass = 0; pass < 6; pass++) for (let i = 1; i < TR.length - 1; i++) TR[i].h = (TR[i - 1].h + TR[i].h * 2 + TR[i + 1].h) / 4;
function nearTrail(x, z) { let bd = 1e9, bi = 0; for (let i = 0; i < TR.length; i += 3) { const d = (TR[i].x - x) ** 2 + (TR[i].z - z) ** 2; if (d < bd) { bd = d; bi = i; } } for (let i = Math.max(0, bi - 3); i <= Math.min(TR.length - 1, bi + 3); i++) { const d = (TR[i].x - x) ** 2 + (TR[i].z - z) ** 2; if (d < bd) { bd = d; bi = i; } } return [Math.sqrt(bd), bi]; }
const trailD = (x, z) => z > -24 ? 999 : nearTrail(x, z)[0];
// how much bare earth shows (0 grass, 1 earth): the trail, the parade ground, the gate road, the camp road
function clayAt(x, z) {
  let c = 1 - smooth(1.6, 4.2, trailD(x, z)); const wob = (vnoise(x / 9, z / 9) - 0.5) * 6;
  c = Math.max(c, 1 - smooth(0.85, 1.1, Math.hypot(x / (46 + wob), (z - 2) / (20 + wob * 0.5))));
  c = Math.max(c, (1 - smooth(2.5, 4.5, Math.abs(x))) * smooth(-44, -38, z) * (1 - smooth(-20, -12, z)));
  c = Math.max(c, (1 - smooth(2.5, 3.5, Math.abs(z + 10))) * smooth(46, 50, x) * (1 - smooth(147, 152, x)));   // the obstacle course lane
  c = Math.max(c, (1 - smooth(4.4, 6.4, Math.abs(z - 10))) * smooth(53.5, 55.5, x) * (1 - smooth(72.6, 74.6, x)));   // trodden earth under the mess fly
  c = Math.max(c, (1 - smooth(1.6, 3.0, Math.abs(x + 45))) * (1 - smooth(15, 17.5, Math.abs(z + 15))));   // the firing line
  return Math.max(c, 1 - smooth(3.3, 5.4, Math.abs(z - 20)));
}
const N1 = SEG + 1, HM = new Float32Array(N1 * N1);
for (let j = 0; j < N1; j++) for (let i = 0; i < N1; i++) { const x = (i / SEG - 0.5) * WORLD, z = (j / SEG - 0.5) * WORLD, d = trailD(x, z), k = d < 20 ? nearTrail(x, z)[1] : 0; HM[j * N1 + i] = (d < 20 ? lerp(TR[k].h - 0.1 * Math.min(1, flatMask(x, z) * 8), rawH(x, z), smooth(1.6, 11, d)) : rawH(x, z)) + (hash(i * 7 + 3, j * 13 + 5) - 0.5) * 0.16 * smooth(3, 9, d) * Math.min(1, flatMask(x, z) * 20); }
function heightAt(x, z) { const fx = clamp((x / WORLD + 0.5) * SEG, 0, SEG - 1e-3), fz = clamp((z / WORLD + 0.5) * SEG, 0, SEG - 1e-3), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, a = HM[j * N1 + i], b = HM[j * N1 + i + 1], c = HM[(j + 1) * N1 + i], d = HM[(j + 1) * N1 + i + 1]; return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); }

// ---------- growing things: where they stand ----------
const trunks = [], trunkGrid = new Map();   // for collision and for the shade painted on the ground
function addTrunk(x, z, r, shade) { trunks.push({ x, z, r, shade }); const k = ((x / 6) | 0) + ',' + ((z / 6) | 0); (trunkGrid.get(k) || trunkGrid.set(k, []).get(k)).push(trunks[trunks.length - 1]); }
const spots = { pineA: [], pineB: [], oak: [], ash: [], aspen: [], bush: [] };
{
  const taken = new Map(), free = (x, z, r) => { const cx = Math.floor(x / 5), cz = Math.floor(z / 5); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of taken.get((cx + a) + ',' + (cz + b)) || []) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < (r + q[2]) ** 2) return false; return true; };
  const take = (x, z, r) => { const k = Math.floor(x / 5) + ',' + Math.floor(z / 5); (taken.get(k) || taken.set(k, []).get(k)).push([x, z, r]); };
  const tries = LOW ? 4600 : 9200;
  for (let i = 0; i < tries; i++) {
    const x = (rnd() - 0.5) * 690, z = (rnd() - 0.5) * 690, d = trailD(x, z), dp = Math.hypot(x - PEAK.x, z - PEAK.z);
    if (d < 4.2 || flatMask(x, z) < 0.3 || Math.abs(z - 20) < 7 || dp < 11 || (dp < 45 && rnd() < 0.55)) continue;
    const grove = fbm(x * 0.012 + 40, z * 0.012 + 11, 3), open = fbm(x * 0.02 + 5, z * 0.02 + 70, 2);
    if (open > 0.6 + (d < 16 ? 0.02 : 0.08)) continue;   // glades
    const u = rnd(); let kind, r, young = false;
    if (u < 0.17) { kind = 'bush'; r = 1.1; }
    else if (u < 0.24) { kind = 'pineB'; r = 1.3; young = true; }
    else if (grove > 0.5) { kind = rnd() < 0.82 ? (rnd() < 0.5 ? 'pineA' : 'pineB') : 'oak'; r = 2.6; }
    else { const w = rnd(); kind = w < 0.4 ? 'oak' : w < 0.7 ? 'ash' : w < 0.85 ? 'aspen' : 'pineA'; r = 3.1; }
    if (!free(x, z, r)) continue; take(x, z, r);
    spots[kind].push({ x, z, s: young ? 0.2 + rnd() * 0.22 : 0.78 + rnd() * 0.5, yaw: rnd() * 6.283 });
  }
}

// ---------- ground material: grass, bare earth on the trail, needle litter and shade under the trees ----------
const texLoader = new THREE.TextureLoader();
const rep = (t, srgb) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
let groundMat, shadeMap = null, shadeS = 0, splatCanvas = null;
const GRASS_A = 0x55772d, GRASS_B = 0x87a840;   // the two greens the stylized ground and its grass are both painted from
const shadeAt = (x, z) => shadeMap ? shadeMap[clamp(((z / WORLD + 0.5) * shadeS) | 0, 0, shadeS - 1) * shadeS + clamp(((x / WORLD + 0.5) * shadeS) | 0, 0, shadeS - 1)] / 255 : 1;
async function buildGround() {
  let grass, dirt, dirtN;
  if (!SCULPT) { [grass, dirt, dirtN] = await Promise.all([texLoader.loadAsync('grass.jpg'), texLoader.loadAsync('dirt_color.jpg'), texLoader.loadAsync('dirt_normal.jpg')]); rep(grass, true); rep(dirt, true); rep(dirtN, false); }
  else { [dirt, dirtN] = await Promise.all([texLoader.loadAsync('dirt_color.jpg'), texLoader.loadAsync('dirt_normal.jpg')]); rep(dirt, true); rep(dirtN, false); }
  // splat map: R = bare earth, G = light reaching the ground, B = broad colour variation
  const S = LOW ? 1024 : 2048, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), px = v => (v / WORLD + 0.5) * S, m = S / WORLD;
  g.fillStyle = '#00ff00'; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'multiply';   // shade pooled under each crown
  for (const kind in spots) for (const p of spots[kind]) { const big = kind !== 'bush', r = (big ? 6.5 : 2) * p.s * m, gr = g.createRadialGradient(px(p.x), px(p.z), 0, px(p.x), px(p.z), r); gr.addColorStop(0, big ? '#ff58ff' : '#ff90ff'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(px(p.x) - r, px(p.z) - r, r * 2, r * 2); }
  g.globalCompositeOperation = 'lighter';    // litter under conifers, then the trail itself
  for (const kind of ['pineA', 'pineB']) for (const p of spots[kind]) { const r = 5 * p.s * m, gr = g.createRadialGradient(px(p.x), px(p.z), 0, px(p.x), px(p.z), r); gr.addColorStop(0, 'rgba(255,0,0,.5)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = gr; g.fillRect(px(p.x) - r, px(p.z) - r, r * 2, r * 2); }
  g.lineCap = g.lineJoin = 'round'; g.shadowColor = '#ff0000'; g.shadowBlur = 1.6 * m; g.strokeStyle = '#ff0000'; g.lineWidth = 3.6 * m; g.beginPath(); TR.forEach((p, i) => i ? g.lineTo(px(p.x), px(p.z)) : g.moveTo(px(p.x), px(p.z))); g.stroke();
  g.shadowBlur = 0; g.shadowColor = 'transparent';
  { // broad colour variation (blue) and scattered bare patches (red), painted small and scaled up smoothly
    const Q = S / 4, nc = document.createElement('canvas'); nc.width = nc.height = Q; const ng = nc.getContext('2d'), im = ng.createImageData(Q, Q), d = im.data;
    for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) { const i = (y * Q + x) * 4, wx = (x / Q - 0.5) * WORLD, wz = (y / Q - 0.5) * WORLD; d[i] = Math.max(smooth(0.62, 0.8, fbm(wx * 0.06 + 31, wz * 0.06 + 17, 3)) * 150 * Math.min(1, flatMask(wx, wz) * 5), clayAt(wx, wz) * 255); d[i + 1] = 0; d[i + 2] = clamp(fbm(wx * 0.021 + 9, wz * 0.021 + 4, 3) * 290 - 20, 0, 255); d[i + 3] = 255; }
    ng.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(nc, 0, 0, S, S);
  }
  g.globalCompositeOperation = 'source-over';
  const splat = new THREE.CanvasTexture(cv); splat.flipY = false; splat.anisotropy = 8; splatCanvas = cv;
  { const d = g.getImageData(0, 0, S, S).data; shadeMap = new Uint8Array(S * S); shadeS = S; for (let i = 0; i < S * S; i++) shadeMap[i] = d[i * 4 + 1]; }
  if (SCULPT) {
    // a soft, tiling brush texture: the only "texture" the stylized ground uses
    const P = 256, pc = document.createElement('canvas'); pc.width = pc.height = P; const pg = pc.getContext('2d'); pg.fillStyle = '#808080'; pg.fillRect(0, 0, P, P);
    for (let i = 0; i < 240; i++) { const x = rnd() * P, y = rnd() * P, r = 8 + rnd() * 34, lite = rnd() < 0.5; for (const ox of [-P, 0, P]) for (const oy of [-P, 0, P]) { const gr = pg.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, lite ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.22)'); gr.addColorStop(1, lite ? 'rgba(255,255,255,0)' : 'rgba(0,0,0,0)'); pg.fillStyle = gr; pg.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
    const paint = new THREE.CanvasTexture(pc); paint.wrapS = paint.wrapT = THREE.RepeatWrapping; paint.anisotropy = 8;
    const L = hex => v3(new THREE.Color(hex));
    groundMat = new THREE.MeshStandardMaterial({ normalMap: dirtN, normalScale: new THREE.Vector2(0.5, 0.5), roughness: 0.96, metalness: 0, envMapIntensity: 0.9 });
    groundMat.onBeforeCompile = (sh) => {
      sh.uniforms.uSplat = { value: splat }; sh.uniforms.uPaint = { value: paint }; sh.uniforms.uDirt = { value: dirt };
      sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vWp; uniform sampler2D uSplat; uniform sampler2D uPaint; uniform sampler2D uDirt; float gDirtK = 0.0;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(mix(nonPerturbedNormal, normal, 0.12 + 0.88 * gDirtK));').replace('#include <map_fragment>', `
        vec2 wp = vWp.xz; vec4 sp = texture2D(uSplat, wp / ${WORLD.toFixed(1)} + 0.5);
        float p1 = texture2D(uPaint, wp * 0.085).r, p2 = texture2D(uPaint, wp * 0.019 + 0.37).r;
        vec3 grassC = mix(${L(GRASS_A)}, ${L(GRASS_B)}, smoothstep(0.3, 0.7, sp.b)) * (0.93 + p1 * 0.14);
        vec3 dirtC = mix(${L(0x775f40)}, ${L(0xa68b5f)}, smoothstep(0.38, 0.62, p2)) * (0.9 + p1 * 0.2);
        // a painted road with some real earth showing through: grit, small stones, a paler worn middle
        vec3 dA = texture2D(uDirt, wp * 0.21).rgb, dB = texture2D(uDirt, wp * 0.047 + 0.2).rgb; float grit = dot(dA * 0.65 + dB * 0.35, vec3(0.3, 0.55, 0.15)) / 0.05;
        dirtC *= mix(1.0, clamp(grit, 0.45, 1.9), 0.34) * (0.92 + 0.14 * smoothstep(0.55, 0.98, sp.r));
        dirtC = mix(dirtC, dirtC * (dA / max(dot(dA, vec3(0.333)), 0.004)), 0.08);
        float e = sp.r + (p1 - 0.5) * 0.26 + (grit - 1.0) * 0.05, k = smoothstep(0.38, 0.52, e), rim = smoothstep(0.24, 0.4, e) * (1.0 - k); gDirtK = k;
        vec3 col = mix(mix(grassC, ${L(0x4c5a26)}, rim * 0.7), dirtC, k);
        diffuseColor.rgb *= col * mix(0.6, 1.0, sp.g);`);
    };
  } else groundMat = new THREE.MeshStandardMaterial({ map: grass, normalMap: dirtN, normalScale: new THREE.Vector2(1.5, 1.5), roughness: 0.94, metalness: 0 });
  if (!SCULPT) groundMat.onBeforeCompile = (sh) => {
    sh.uniforms.uSplat = { value: splat }; sh.uniforms.uDirt = { value: dirt };
    sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vWp; uniform sampler2D uSplat; uniform sampler2D uDirt;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec2 wp = vWp.xz; vec4 sp = texture2D(uSplat, wp / ${WORLD.toFixed(1)} + 0.5);
      vec3 g1 = texture2D(map, wp * 0.29).rgb, g2 = texture2D(map, wp * 0.047 + 0.3).rgb, g3 = texture2D(map, wp * 0.0071).rgb;
      vec3 d1 = texture2D(uDirt, wp * 0.23).rgb, d2 = texture2D(uDirt, wp * 0.033 + 0.6).rgb;
      vec3 grassC = (g1 * 0.55 + g2 * 0.45) * (0.6 + g3 * 2.6) * mix(vec3(0.95, 0.9, 0.62), vec3(1.2, 1.28, 0.9), sp.b) * 1.5;
      vec3 dirtC = (d1 * 0.6 + d2 * 0.4) * mix(vec3(1.2, 1.24, 0.86), vec3(0.95, 0.98, 0.66), sp.b) * 1.35;
      float k = smoothstep(0.3, 0.62, sp.r + (d1.r - 0.16) * 1.1 + (g1.g - 0.22) * 0.5);
      diffuseColor.rgb *= mix(grassC, dirtC, k) * mix(0.38, 1.0, sp.g);`);
  };
  if (!SCULPT) dirtN.repeat.set(1, 1);
  const geo = new THREE.PlaneGeometry(WORLD, WORLD, SEG, SEG); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) { pos.setY(i, HM[i]); uv.setXY(i, pos.getX(i) / 2.6, pos.getZ(i) / 2.6); }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, groundMat); ground.receiveShadow = true; scene.add(ground);
}

