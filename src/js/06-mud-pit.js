// ---------- the mud under the balance log ----------
// Troy, 29 Dec: "the mud looks awful". It was a flat brown slab laid on the ground with five darker discs on it: a rug, not mud. Looked up first. The Army's wartime
// courses had logs laid across dug ditches and running water, and mud pits (Army Heritage Center; the 14th Infantry's course in Panama, c. 1942, photographs in the
// Wisconsin Historical Society). How mud is made to read as mud in games comes down to four things: it is wet (dark, with a sheen), water stands in its low places
// and the line where water meets soil shows, its shapes are soft (lumps, ruts, boot holes), and it is not overdone.
// So: a pit with a bank of dug earth round it, a churned surface that rises and falls, standing water wherever that surface dips under one level (so every pool's
// outline is the mud's own), a sheen that is strongest low down and gone on the dry bank, and the tracks of men who fell off the log and waded out to the side.
// The ground's own grid is 2.4 m a square, too coarse to dig into, so nothing is cut out of the ground: the bank stands on it and the mud lies inside the bank.
// Nothing here throws the game's dice (hash and the painter's own counter only), and nothing lies in one plane with anything else.
const MUD = { x: 128, a: 7.0, b: 2.2, r: 0.9,   /* the pit: its middle along the lane, half its length, half its width, how round its corners are */
  water: 0.047, bed: 0.02,   /* the level water stands at, and the floor of a pool (above the ground, which is at 0 here, and under the water where it is never seen) */
  cell: 0.13, hx: 8.4, hz: 3.4,   /* the surface's grid, and half its extent */
  wet: 0x2b2018, mid: 0x4a3828, crust: 0x6f5a42, bank: 0x8f7b5c, toe: 0xb7a37c, pool: 0x46382a };
function mudEdge(x, z) {   // metres inside the pit's edge (+) or outside it (-); the edge wanders
  const u = Math.abs(x - MUD.x) - (MUD.a - MUD.r), w = Math.abs(z - CZ) - (MUD.b - MUD.r);
  return MUD.r - Math.hypot(Math.max(u, 0), Math.max(w, 0)) - Math.min(Math.max(u, w), 0) + (fbm(x * 0.9 + 3.1, z * 0.9 + 7.7, 3) - 0.44) * 0.7; }
function mudAt(x, z) {   // [height, metres inside the edge, how much of a pool (0 to 1), churn]
  const d = mudEdge(x, z), di = Math.max(d, 0), c = fbm(x * 1.1 + 11.3, z * 1.1 + 5.9, 3), lump = vnoise(x * 4.3 + 1.7, z * 4.3 + 9.2) - 0.5, w = (z - CZ) / 1.2;
  const p = 1 - smooth(0.33, 0.41, c + 0.16 * (1 - smooth(0, 0.9, di)) - 0.05 * Math.exp(-w * w));   // water lies in the low churn, more of it under the log, none against the bank
  const top = Math.max(0.058, 0.076 + 0.17 * (c - 0.44) + 0.02 * lump + 0.035 * (1 - smooth(0, 0.6, di))), inside = lerp(top, MUD.bed, p);   // the mud lies low: well under the bank's crest, so it reads as a pit
  if (d >= 0) return [inside, d, p, c];
  const t = -d, crest = 0.17 + 0.1 * (fbm(x * 1.7 + 20.5, z * 1.7 + 31.2, 2) / 0.75 - 0.5) + 0.04 * lump + 0.03 * (vnoise(x * 8.1 + 3.3, z * 8.1 + 6.1) - 0.5);   // the bank: up from the mud to a crest, down to the ground, then well under it
  return [lerp(inside, crest, smooth(0, 0.3, t)) * (1 - smooth(0.24, 0.92, t)) - 0.4 * smooth(0.9, 1.15, t), d, 0, c]; }   // (a short inner face, a long easy slope outside: trodden spoil, not a kerb)
function mudSheet() {   // brush marks, and boot tracks from under the log out to the nearer bank. One sheet for colour and for relief
  const W = 2048, H = 840, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), sx = W / (2 * MUD.hx), sz = H / (2 * MUD.hz);
  let sd = 4177; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, X = x => (x - MUD.x + MUD.hx) * sx, Z = z => (z - CZ + MUD.hz) * sz;
  g.fillStyle = '#e4e0da'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
  for (let i = 0; i < 800; i++) {   // brush marks that follow the churn round
    let x = MUD.x + (r() * 2 - 1) * MUD.hx, z = CZ + (r() * 2 - 1) * MUD.hz; const dark = r() < 0.55, n = 5 + (r() * 7 | 0);
    g.strokeStyle = dark ? `rgba(40,24,12,${0.04 + r() * 0.07})` : `rgba(255,244,222,${0.05 + r() * 0.09})`; g.lineWidth = (0.03 + r() * 0.08) * sx; g.beginPath(); g.moveTo(X(x), Z(z));
    for (let k = 0; k < n; k++) { const a = fbm(x * 0.55 + 40, z * 0.55 + 60, 2) * 9; x += Math.cos(a) * 0.09; z += Math.sin(a) * 0.09; g.lineTo(X(x), Z(z)); } g.stroke(); }
  const print = (x, z, a, k) => { const [, d, p] = mudAt(x, z); if (d < 0.1 || p > 0.25) return;   // a boot hole: dark, with the mud it pushed up pale along one side. None in water
    g.save(); g.translate(X(x), Z(z)); g.scale(sx, sz); g.rotate(a);
    g.fillStyle = `rgba(255,240,214,${0.2 * k})`; g.beginPath(); g.ellipse(0.012, 0.03, 0.17, 0.085, 0, 0, 7); g.fill();
    g.fillStyle = `rgba(14,8,4,${0.62 * k})`; g.beginPath(); g.ellipse(0.02, 0, 0.1, 0.05, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(-0.115, 0, 0.045, 0.042, 0, 0, 7); g.fill(); g.restore(); };
  for (let i = 0; i < 13; i++) {   // a man who came off the log: where he landed, and his way out to the side
    const side = r() < 0.5 ? -1 : 1; let x = MUD.x + (r() * 2 - 1) * (MUD.a - 1.2), z = CZ + side * (0.35 + r() * 0.5), a = side * (Math.PI / 2) + (r() - 0.5) * 0.7; const k = 0.55 + r() * 0.45;
    for (let q = 0; q < 9; q++) { const b = r() * 7, e = 0.1 + r() * 0.3; g.strokeStyle = `rgba(20,12,6,${0.16 * k})`; g.lineWidth = (0.03 + r() * 0.04) * sx; g.beginPath(); g.moveTo(X(x), Z(z)); g.lineTo(X(x + Math.cos(b) * e), Z(z + Math.sin(b) * e)); g.stroke(); }
    for (let s = 0; s < 9; s++) { const f = s % 2 ? 1 : -1; print(x - Math.sin(a) * 0.1 * f, z + Math.cos(a) * 0.1 * f, a + f * 0.12, k); x += Math.cos(a) * 0.5; z += Math.sin(a) * 0.5; a += (r() - 0.5) * 0.3; if (mudEdge(x, z) < -0.25) break; } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function buildMudPit() {
  const nx = Math.round(2 * MUD.hx / MUD.cell), nz = Math.round(2 * MUD.hz / MUD.cell), pos = [], col = [], uv = [], ro = [], idx = [], ys = [];
  const cW = new THREE.Color(MUD.wet), cM = new THREE.Color(MUD.mid), cC = new THREE.Color(MUD.crust), cB = new THREE.Color(MUD.bank), cT = new THREE.Color(MUD.toe), k = new THREE.Color();
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) {
    const x = MUD.x - MUD.hx + 2 * MUD.hx * i / nx, z = CZ - MUD.hz + 2 * MUD.hz * j / nz, [h, d, p, c] = mudAt(x, z), t = -d; pos.push(x, h, z); ys.push(h); uv.push(i / nx, 1 - j / nz);
    if (d >= 0) { k.copy(cW).lerp(cM, smooth(MUD.water - 0.005, MUD.water + 0.035, h)).lerp(cC, 0.6 * smooth(0.09, 0.13, h)); ro.push(lerp(0.22, 0.56, smooth(MUD.water, 0.12, h))); }   // wet and shining low down, drying on the lumps
    else { k.copy(cM).lerp(cC, smooth(0, 0.12, t)).lerp(cB, smooth(0.08, 0.32, t)).lerp(cT, smooth(0.35, 0.9, t)); ro.push(lerp(0.56, 0.96, smooth(0, 0.22, t))); }   // the bank: damp where it meets the mud, turned earth on top, the lane's own earth at its foot
    k.multiplyScalar(0.9 + 0.2 * vnoise(x * 2.1 + 5.5, z * 2.1 + 2.5)); col.push(k.r, k.g, k.b); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, e = a + nx + 1, f = e + 1; if (Math.max(ys[a], ys[b], ys[e], ys[f]) < -0.06) continue; idx.push(a, e, b, b, e, f); }   // (what is all under the ground is left out)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aRough', new THREE.Float32BufferAttribute(ro, 1)); g.setIndex(idx); g.computeVertexNormals();
  const sheet = mudSheet(), mat = new THREE.MeshStandardMaterial({ map: sheet, bumpMap: sheet, bumpScale: 0.6, vertexColors: true, roughness: 1, metalness: 0, envMapIntensity: 0.85 });
  mat.onBeforeCompile = sh => { sh.vertexShader = 'attribute float aRough; varying float vRough;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vRough = aRough;'); sh.fragmentShader = 'varying float vRough;\n' + sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = vRough;'); };   // how wet it is, point by point
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m);
  const w = new THREE.Mesh(new THREE.PlaneGeometry(2 * (MUD.a - 0.3), 2 * (MUD.b - 0.3)).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: MUD.pool, roughness: 0.07, metalness: 0, envMapIntensity: 1.25 }));   // one sheet of brown water under all of it: it shows only where the mud dips below it
  w.position.set(MUD.x, MUD.water, CZ); w.receiveShadow = true; scene.add(w);
  return [m, w]; }
