// ---------- camp: painted timber, canvas and steel, cut from a few big planes ----------
const boxes = [];   // what you cannot walk through: [minX, maxX, minZ, maxZ]
let XF = null;   // set while a building is being put up turned about its middle: { cx, cz, a, q }. Everything placed with put, addBox and lamp turns with it
const xfP = (x, z) => { if (!XF) return [x, z]; const dx = x - XF.cx, dz = z - XF.cz, c = Math.cos(XF.a), s = Math.sin(XF.a); return [XF.cx + dx * c + dz * s, XF.cz - dx * s + dz * c]; };
const xfR = r => { if (!XF) return r; const [ax, az] = xfP(r[0], r[2]), [cx, cz] = xfP(r[1], r[3]); return [Math.min(ax, cx), Math.max(ax, cx), Math.min(az, cz), Math.max(az, cz), ...r.slice(4)]; };
const addBox = (x0, x1, z0, z1) => boxes.push(xfR([x0, x1, z0, z1]));
const campParts = { pos: [], col: [] }, cm = new THREE.Matrix4(), cq = new THREE.Quaternion(), cv3 = new THREE.Vector3(), cone1 = new THREE.Vector3(1, 1, 1), ccol = new THREE.Color(), ceul = new THREE.Euler();
const calmParts = { pos: [], col: [], nor: [] }; let calmOn = false;
const thinParts = { pos: [], col: [] };   // wires and ropes: drawn like everything else, but they cast no shadow
function putCalm(geo, hex, x, y, z, ry, opt) {   // the same piece in the calmer look: no flicker from facet to facet, round things shaded round, a gentler fall of light
  const g = geo.index ? geo.toNonIndexed() : geo; if (!g.attributes.normal) g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y, lo = lerp(opt.lo ?? 0.76, 1, 0.3), hi = lerp(opt.hi ?? 1.06, 1, 0.3);
  cq.setFromEuler(ceul.set(opt.rx || 0, ry, opt.rz || 0)); if (XF) { [x, z] = xfP(x, z); cq.premultiply(XF.q); } cm.compose(cv3.set(x, y, z), cq, cone1); ccol.set(hex);
  for (let i = 0; i < p.count; i++) { const t = y1 > y0 ? (p.getY(i) - y0) / (y1 - y0) : 1, sh = lerp(lo, hi, t); cv3.fromBufferAttribute(p, i).applyMatrix4(cm); calmParts.pos.push(cv3.x, cv3.y, cv3.z); cv3.fromBufferAttribute(n, i).applyQuaternion(cq); calmParts.nor.push(cv3.x, cv3.y, cv3.z); calmParts.col.push(ccol.r * sh, ccol.g * sh, ccol.b * sh); }
}
// Painted pieces that also carry a drawn surface: opt.tex 'wood' (grain, running the long way of each face) or 'block' (courses of cinder block, the top edge on a course line).
// Troy's rule (2026-12-20): a wooden surface is never a plain brown block; it shows its grain.
const texParts = { wood: { pos: [], col: [], uv: [] }, block: { pos: [], col: [], uv: [] } }; let texHold = false; let texPiece = false, woodMatC = null;
const woodMat = () => woodMatC || (woodMatC = new THREE.MeshStandardMaterial({ map: grainTexture(), vertexColors: true, flatShading: true, roughness: 0.92, metalness: 0, envMapIntensity: 0.85, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }));   // one material for all grained wood, fixed or moving
function putTex(geo, hex, x, y, z, ry, opt) {
  const T = texParts[opt.tex], blk = opt.tex === 'block', g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position; g.computeBoundingBox(); const bb = g.boundingBox, y0 = bb.min.y, y1 = bb.max.y, lo = opt.lo ?? 0.76, hi = opt.hi ?? 1.06, ext = [bb.max.x - bb.min.x, y1 - y0, bb.max.z - bb.min.z], jit = opt.jit ?? 0.04;
  cq.setFromEuler(ceul.set(opt.rx || 0, ry, opt.rz || 0)); if (XF) { [x, z] = xfP(x, z); cq.premultiply(XF.q); } cm.compose(cv3.set(x, y, z), cq, cone1); ccol.set(hex); const seed = T.pos.length, ou = blk ? 0 : hash(seed, 7), ov = blk ? 0 : hash(seed, 13), V = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (let i = 0; i < p.count; i += 3) {
    for (let k = 0; k < 3; k++) { V[k][0] = p.getX(i + k); V[k][1] = p.getY(i + k); V[k][2] = p.getZ(i + k); }
    const e1 = [V[1][0] - V[0][0], V[1][1] - V[0][1], V[1][2] - V[0][2]], e2 = [V[2][0] - V[0][0], V[2][1] - V[0][1], V[2][2] - V[0][2]], n = [Math.abs(e1[1] * e2[2] - e1[2] * e2[1]), Math.abs(e1[2] * e2[0] - e1[0] * e2[2]), Math.abs(e1[0] * e2[1] - e1[1] * e2[0])], k = n[0] >= n[1] && n[0] >= n[2] ? 0 : n[1] >= n[2] ? 1 : 2;
    let a = (k + 1) % 3, b = (k + 2) % 3; if (blk) { if (k !== 1) { a = k === 0 ? 2 : 0; b = 1; } } else if (ext[a] < ext[b]) [a, b] = [b, a];   /* blocks: courses level. Wood: grain the long way */
    const f = 1 - jit / 2 + jit * hash((i / 6 | 0) * 31 + seed, hex & 1023);
    for (let q = 0; q < 3; q++) { const t = y1 > y0 ? (V[q][1] - y0) / (y1 - y0) : 1, sh = lerp(lo, hi, t) * f; cv3.set(V[q][0], V[q][1], V[q][2]).applyMatrix4(cm); T.pos.push(cv3.x, cv3.y, cv3.z); T.col.push(ccol.r * sh, ccol.g * sh, ccol.b * sh); if (blk) T.uv.push(V[q][a] / 1.6, b === 1 ? (V[q][1] - y1) / 0.8 : V[q][b] / 0.8); else T.uv.push(V[q][a] / 1.2 + ou, V[q][b] / 0.3 + ov); }
  }
}
function texRng(seed) { let a = seed; return () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296); }
function grainTexture() {   // pale sawn wood, the grain running across the picture; the piece's own colour is laid over it. One picture is 1.2 m of board by 0.3 m
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = texRng(4217); g.fillStyle = '#f1eadb'; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 7; k++) { const y = r() * H, h = 14 + r() * 40; g.fillStyle = r() < 0.5 ? `rgba(120,84,44,${0.05 + r() * 0.07})` : `rgba(255,250,236,${0.1 + r() * 0.12})`; for (const o of [-H, 0, H]) g.fillRect(0, y + o, W, h); }   // broad bands of tone
  for (let k = 0; k < 44; k++) { const gy = r() * H, a = 0.6 + r() * 3.2, f = (1 + (r() * 3 | 0)) * 6.2832 / W, ph = r() * 6; g.strokeStyle = r() < 0.68 ? `rgba(84,52,24,${0.1 + r() * 0.22})` : `rgba(255,246,224,${0.12 + r() * 0.2})`; g.lineWidth = 0.8 + r() * 2.2; for (const o of [-H, 0, H]) { g.beginPath(); for (let x = 0; x <= W; x += 16) { const yy = gy + o + Math.sin(x * f + ph) * a; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); } }   // the grain
  for (let k = 0; k < 2; k++) { const kx = 60 + r() * (W - 120), ky = 40 + r() * (H - 80); for (let q = 4; q >= 1; q--) { g.strokeStyle = `rgba(84,52,24,${0.3 - q * 0.05})`; g.lineWidth = 1.4; g.beginPath(); g.ellipse(kx, ky, 5 + q * 7, 2.5 + q * 3.2, 0, 0, 7); g.stroke(); } g.fillStyle = 'rgba(70,42,20,.6)'; g.beginPath(); g.ellipse(kx, ky, 5, 3, 0, 0, 7); g.fill(); }   // a knot or two
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function blockTexture() {   // cinder block laid in running bond: four courses of 0.2 m, blocks 0.4 m long. One picture is 1.6 m by 0.8 m
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = texRng(977); g.fillStyle = '#6f6c64'; g.fillRect(0, 0, W, H);
  for (let j = 0; j < 4; j++) for (let i = -1; i < 4; i++) { const bx0 = i * 128 + (j & 1) * 64, by = j * 64, l = 172 + r() * 30; for (const o of [0, W]) { const X = bx0 + o;
    g.fillStyle = `rgb(${l | 0},${l - 3 | 0},${l - 11 | 0})`; g.fillRect(X + 2.5, by + 2.5, 123, 59);
    for (let q = 0; q < 3; q++) { g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.05 + r() * 0.07})` : `rgba(60,56,48,${0.04 + r() * 0.06})`; g.fillRect(X + 4 + r() * 70, by + 5 + r() * 36, 26 + r() * 46, 6 + r() * 14); }   /* brush marks */
    for (let q = 0; q < 16; q++) { g.fillStyle = `rgba(50,46,40,${0.1 + r() * 0.16})`; g.fillRect(X + 5 + r() * 116, by + 5 + r() * 52, 1.5 + r() * 2, 1.5 + r() * 2); }   /* pits */
    g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(X + 2.5, by + 2.5, 123, 2.5); g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(X + 2.5, by + 58, 123, 3.5); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function buildTexParts() {   // one mesh for all the grained wood and one for all the blockwork
  for (const [kind, tex] of [['wood', grainTexture], ['block', blockTexture]]) { const T = texParts[kind]; if (!T.pos.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(T.col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T.uv, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, kind === 'wood' ? woodMat() : new THREE.MeshStandardMaterial({ map: tex(), vertexColors: true, flatShading: true, roughness: 0.92, metalness: 0, envMapIntensity: 0.85, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; scene.add(m); stats.texTris = (stats.texTris || 0) + T.pos.length / 9; }
}
function stoop(cx, cz, turned) {   // the step at a hut's door, built of boards on a closed frame that stands on the ground (turned: its width runs along z)
  const B = (w, h, d, dx, y, dz, hex, o) => turned ? put(bx(d, h, w), hex, cx + dz, y, cz + dx, 0, o) : put(bx(w, h, d), hex, cx + dx, y, cz + dz, 0, o);
  B(1.8, 0.45, 0.93, 0, 0.025, 0, C.wood, { tex: 'wood', lo: 0.6, hi: 0.86 });   // the frame, boarded in, from below the turf to under the treads
  for (let i = 0; i < 4; i++) { const k = 0.94 + 0.16 * hash(i * 7 + (cx | 0), cz | 0); B(1.9, 0.05, 0.236, 0, 0.275, i * 0.25 - 0.375, C.wood, { tex: 'wood', lo: k, hi: k + 0.06 }); }   // four treads with a gap between
}
function put(geo, hex, x, y, z, ry = 0, opt = {}) {   // paint one piece (darker at the foot, lighter on top) and add it to the camp
  if (opt.tex === undefined && (hex === C.wood || hex === C.crate || hex === 0x8b6f48 || hex === 0x9a7c52) && !calmOn) { if (!geo.boundingBox) geo.computeBoundingBox(); const b = geo.boundingBox; if (Math.min(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z) >= 0.02) opt = Object.assign({}, opt, { tex: 'wood' }); }   /* bare timber shows its grain without being asked (Troy's rule; 22 Dec: footlockers, benches, tables and fences were still flat brown). tex: false keeps a piece plain */
  if (opt.tex && (!texHold || (texPiece && opt.tex === 'wood'))) return putTex(geo, hex, x, y, z, ry, opt);
  let dst = campParts; if (!texHold) { if (!geo.boundingBox) geo.computeBoundingBox(); const b = geo.boundingBox, e = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z].sort((p, q) => p - q); if (e[1] < 0.05) dst = thinParts; }   // wire, rope, cord
  if (calmOn) return putCalm(geo, hex, x, y, z, ry, opt);
  const g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y, lo = opt.lo ?? 0.76, hi = opt.hi ?? 1.06;
  cq.setFromEuler(ceul.set(opt.rx || 0, ry, opt.rz || 0)); if (XF) { [x, z] = xfP(x, z); cq.premultiply(XF.q); } cm.compose(cv3.set(x, y, z), cq, cone1); ccol.set(hex); const seed = dst.pos.length;
  for (let i = 0; i < p.count; i++) { const jit = opt.jit ?? 0.09, f = 1 - jit / 2 + jit * hash((i / 6 | 0) * 31 + seed, hex & 1023), t = y1 > y0 ? (p.getY(i) - y0) / (y1 - y0) : 1, sh = lerp(lo, hi, t) * f; cv3.fromBufferAttribute(p, i).applyMatrix4(cm); dst.pos.push(cv3.x, cv3.y, cv3.z); dst.col.push(ccol.r * sh, ccol.g * sh, ccol.b * sh); }
}
const campMat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.92, metalness: 0, envMapIntensity: 0.85, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide });
function piece(fn, grain) {   // build a few painted parts as their own object, for things that move (doors, lids). With grain, its wooden parts (opt.tex 'wood') carry the drawn grain too, as a second mesh riding on the first
  const kp = campParts.pos, kc = campParts.col, kx = XF, kt = texHold, kw = texParts.wood, kg = texPiece; campParts.pos = []; campParts.col = []; XF = null; texHold = true; texPiece = !!grain; if (grain) texParts.wood = { pos: [], col: [], uv: [] }; fn(); XF = kx; texHold = kt; texPiece = kg; const W = texParts.wood; texParts.wood = kw;   /* a moving part is built about its own hinge, never turned with its building */
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(campParts.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(campParts.col, 3)); g.computeVertexNormals(); campParts.pos = kp; campParts.col = kc;
  const m = new THREE.Mesh(g, campMat); m.castShadow = m.receiveShadow = true;
  if (grain && W.pos.length) { const gw = new THREE.BufferGeometry(); gw.setAttribute('position', new THREE.Float32BufferAttribute(W.pos, 3)); gw.setAttribute('color', new THREE.Float32BufferAttribute(W.col, 3)); gw.setAttribute('uv', new THREE.Float32BufferAttribute(W.uv, 2)); gw.computeVertexNormals(); const mw = new THREE.Mesh(gw, woodMat()); mw.castShadow = mw.receiveShadow = true; m.add(mw); stats.texTris = (stats.texTris || 0) + W.pos.length / 9; }
  return m;
}
const doors = [], usables = [], OFF = [1e9, 1e9, 1e9, 1e9], home = { bed: null, chest: null, lid: null, wake: null, post: null }, huts = [];
let HUT = null;   // the barracks hut being furnished: its middle, a point just inside its door, one on the street outside it, and the far end of its aisle. Every bunk in it remembers it, so a man knows the way to his bed   // things you can use; where your own bunk and footlocker are
function setDoor(d, open) { d.open = open; d.closed.splice(0, 4, ...(open ? OFF : d.closedRect)); d.openB.splice(0, 4, ...(open ? d.openRect : OFF)); }   // the leaf and the thing that blocks your way move together, always
function toggleDoor(d) { setDoor(d, !d.open); sfx.door(); }
const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r0, r1, h, n = 7) => new THREE.CylinderGeometry(r0, r1, h, n);
const C = { wall: 0x8a7658, wallD: 0x6f5e45, trim: 0xd9d0b4, roof: 0x3b3a36, foot: 0x5a5146, glass: 0x26323a, canvas: 0xa59a72, wood: 0x7a6245, pole: 0xe6e2d4, drab: 0x4f5632, steel: 0x3c3f42, crate: 0x8b7146 };
const floors = [], footprints = [];   // raised floors you can stand on [x0, x1, z0, z1, y]; ground where no grass grows [x0, x1, z0, z1]
const floorAt = (x, z) => { for (const f of floors) if (x > f[0] && x < f[1] && z > f[2] && z < f[3]) return f[4]; return -1e9; };
const inFootprint = (x, z) => { for (const f of footprints) if (x > f[0] && x < f[1] && z > f[2] && z < f[3]) return true; return false; };
const flat = k => ({ lo: k, hi: k });
// a wall along x with openings cut in it: [{ cx, w, y0, y1, door }]; only doors can be walked through
function wallX(x0, x1, zc, yb, H, T, hex, ops) {
  ops = ops.slice().sort((a, b) => a.cx - b.cx); let cur = x0, solid = x0;
  for (const o of ops) { const a = o.cx - o.w / 2, b = o.cx + o.w / 2;
    if (a - cur > 0.01) put(bx(a - cur, H, T), hex, (cur + a) / 2, yb + H / 2, zc, 0, flat(0.93));
    if (o.y0 - yb > 0.01) put(bx(o.w, o.y0 - yb, T), hex, o.cx, (yb + o.y0) / 2, zc, 0, flat(0.9));
    if (yb + H - o.y1 > 0.01) put(bx(o.w, yb + H - o.y1, T), hex, o.cx, (o.y1 + yb + H) / 2, zc, 0, flat(0.96));
    if (o.door) { addBox(solid, a, zc - T / 2, zc + T / 2); solid = b; } cur = b; }
  if (x1 - cur > 0.01) put(bx(x1 - cur, H, T), hex, (cur + x1) / 2, yb + H / 2, zc, 0, flat(0.93)); addBox(solid, x1, zc - T / 2, zc + T / 2);
}
function bunk(bxc, bz, fy, toward, mine = false) {   // a double bunk with made beds and a footlocker at the aisle end
  for (const px of [-0.43, 0.43]) for (const pz of [-0.96, 0.96]) put(bx(0.07, 1.9, 0.07), C.wood, bxc + px, fy + 0.95, bz + pz, 0, flat(0.9));
  for (const y of [0.5, 1.5]) { put(bx(0.92, 0.07, 1.98), C.wood, bxc, fy + y, bz, 0, flat(0.82)); put(cbox(0.84, 0.13, 1.88, 0.04), 0xd6cfb6, bxc, fy + y + 0.1, bz, 0, { lo: 0.85, hi: 1 }); bedding(bxc, fy + y + 0.16, bz, toward, { red: mine && y < 1 }); { const [wx, wz] = xfP(bxc, bz), [sx, sz] = xfP(bxc + (y < 1 ? -0.72 : 0.72), bz + toward * 0.82), [lx, lz] = xfP(bxc, bz + toward * 1.26), rec = { x: wx, y: fy + y + 0.16, z: wz, e: XF ? -toward : toward, hut: HUT, sx, sz, up: y > 1, lx, lz, fy }; if (mine && y < 1) home.post = rec; else beds.push(rec); } }   /* sx, sz: where the man who sleeps here stands by his bunk: in the gap beside its aisle end, the lower bunk's man on one side and the upper's on the other, clear of the footlocker so the aisle and the lockers stay in plain sight; lx, lz: that footlocker */   /* a hut with bunks is only ever turned half round, which swaps which way the heads lie */
  if (mine) {   // your own bunk: a red-banded blanket, and a footlocker with your name on it whose lid lifts
    const cz = bz + toward * 1.3, body = piece(() => { put(bx(0.9, 0.34, 0.5), 0x8b6f48, 0, 0.17, 0, 0, { lo: 0.8, hi: 1.06 }); for (const ly of [0.115, 0.23]) put(bx(0.905, 0.008, 0.505), 0x5e4a2f, 0, ly, 0, 0, flat(1)); for (const sx of [-0.3, 0.3]) put(bx(0.06, 0.36, 0.52), 0x2f3326, sx, 0.17, 0); }, true); body.position.set(bxc, fy, cz); scene.add(body);
    const lid = piece(() => { put(bx(0.92, 0.07, 0.52), 0x9a7c52, 0, 0.035, toward * 0.26, 0, flat(1.05)); for (const sx of [-0.3, 0.3]) put(bx(0.06, 0.08, 0.53), 0x2f3326, sx, 0.035, toward * 0.26); put(bx(0.1, 0.07, 0.03), 0xb9a467, 0, 0.0, toward * 0.53); }, true), hinge = new THREE.Group(); hinge.position.set(bxc, fy + 0.34, cz - toward * 0.26); hinge.add(lid); scene.add(hinge);
    { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#8b6f48'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#f3ecd6'; g.textAlign = 'center'; g.font = '700 38px Oswald, Impact, "Arial Narrow", sans-serif'; g.fillText('LT. D. MERCER', 128, 46, 244); /* stencilled in white paint */ const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.15), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 })); pl.position.set(bxc, fy + 0.19, cz + toward * 0.256); pl.rotation.y = toward > 0 ? 0 : Math.PI; scene.add(pl); }
    home.bed = { x: bxc, z: bz }; home.chest = { x: bxc, z: cz }; home.lid = hinge; home.lidDir = toward; home.wake = { x: bxc + 1.18, z: bz - toward * 0.3, yaw: Math.PI / 2 };
    usables.push({ x: bxc + 0.5, z: bz - toward * 0.2, reach: 1.5, label: bunkLabel, act: () => sleep(), hl: { c: [bxc, fy + 0.7, bz], s: [0.98, 0.5, 2.04] } }, { x: bxc, z: cz, reach: 1.45, label: () => 'Open your footlocker', act: () => openChest(), hl: { obj: body, c: [0, 0.21, 0], s: [0.95, 0.45, 0.56] } });
  } else if (HUT && HUT.mine) liveLocker(bxc, fy, bz + toward * 1.26, toward); else locker(bxc, fy, bz + toward * 1.26);
  addBox(bxc - 0.47, bxc + 0.47, Math.min(bz - 1, bz + toward * 1.48), Math.max(bz + 1, bz + toward * 1.48));
}
// The footlockers in the lieutenant's own hut can be opened (Troy, 22 Dec, after his first inspection: "we aren't able to check the footlockers?"). Each is a box and a lid
// on a hinge, with two sets of contents, one squared away and one thrown in, of which one shows when the lid is up. What is wrong inside one cannot be seen from the aisle.
const LOCKERS = [];
function liveLocker(x, fy, z, toward) {
  const body = piece(() => { put(cbox(0.78, 0.28, 0.42, 0.02), 0x8b6f48, 0, 0.14, 0, 0, { lo: 0.8, hi: 1.06 }); put(bx(0.72, 0.012, 0.36), 0x241b13, 0, 0.283, 0, 0, flat(1)); for (const ly of [0.095, 0.19]) put(bx(0.785, 0.008, 0.425), 0x5e4a2f, 0, ly, 0, 0, flat(1)); for (const sx of [-0.26, 0.26]) put(bx(0.05, 0.29, 0.45), 0x2f3326, sx, 0.143, 0, 0, flat(1)); for (const sd of [-1, 1]) put(bx(0.02, 0.035, 0.2), 0x2a261e, sd * 0.4, 0.2, 0, 0, flat(1)); put(bx(0.3, 0.07, 0.008), 0xd8d2b8, 0, 0.13, toward * 0.213, 0, flat(1)); }, true); body.position.set(x, fy, z); scene.add(body);
  const lid = piece(() => { put(cbox(0.8, 0.085, 0.44, 0.022), 0x9a7c52, 0, 0.045, toward * 0.22, 0, { lo: 0.95, hi: 1.1 }); for (const sx of [-0.26, 0.26]) put(bx(0.05, 0.095, 0.45), 0x2f3326, sx, 0.045, toward * 0.22, 0, flat(1.1)); put(bx(0.07, 0.09, 0.02), 0xb9a467, 0, 0.0, toward * 0.442, 0, flat(1.1)); }, true), hinge = new THREE.Group(); hinge.position.set(x, fy + 0.284, z - toward * 0.22); hinge.add(lid); scene.add(hinge);
  const neat = piece(() => {   // two folded stacks, socks rolled in a row, his shaving kit and a tin, each square to the box
    put(cbox(0.26, 0.07, 0.3, 0.02), 0xdcd6c2, -0.2, 0.035, 0, 0, { lo: 0.9, hi: 1.04 }); put(cbox(0.26, 0.05, 0.3, 0.02), 0x6a6f49, -0.2, 0.095, 0, 0, { lo: 0.88, hi: 1.06 }); for (let i = 0; i < 3; i++) put(cyl(0.036, 0.036, 0.16, 8), 0x55603a, 0.08, 0.036, -0.1 + i * 0.1, 0, { rz: 1.5708, lo: 0.8, hi: 1.2 });
    put(bx(0.16, 0.06, 0.11), 0x5a3a22, 0.27, 0.03, 0.09, 0, { lo: 0.85, hi: 1.1 }); put(cyl(0.04, 0.04, 0.07, 8), 0xb9b4a0, 0.27, 0.035, -0.1, 0, { lo: 0.8, hi: 1.2 }); }),
    mess = piece(() => {   // the same things thrown in, a shirt hanging over the front
    put(cbox(0.34, 0.1, 0.26, 0.03), 0xdcd6c2, -0.15, 0.06, 0.02, 0.4, { rz: 0.1, lo: 0.85, hi: 1.05, jit: 0.12 }); put(cbox(0.3, 0.08, 0.2, 0.03), 0x6a6f49, 0.2, 0.05, -0.03, -0.3, { rz: -0.12, lo: 0.85, hi: 1.1, jit: 0.14 }); put(bx(0.22, 0.02, 0.05), 0x55603a, 0.04, 0.12, 0.1, 0.8, flat(1)); put(bx(0.2, 0.02, 0.05), 0x55603a, 0.22, 0.1, 0.08, -0.5, flat(1));
    put(cbox(0.3, 0.035, 0.34, 0.012), 0xdcd6c2, -0.1, -0.05, toward * 0.3, 0.15, { rx: toward * 1.25, lo: 0.82, hi: 1.02 }); put(cyl(0.04, 0.04, 0.07, 8), 0xb9b4a0, 0.02, 0.05, -0.12, 0.3, { rz: 1.5708, lo: 0.8, hi: 1.2 }); });
  for (const t of [neat, mess]) { t.position.set(x, fy + 0.29, z); t.visible = false; scene.add(t); }
  const L = { x, z, fy, toward, body, hinge, neat, mess, k: 0, want: 0, jumbled: false }; LOCKERS.push(L);
  usables.push({ x, z, reach: 1.5, label: () => lockerLabel(L), act: () => lockerUse(L), hl: { obj: body, c: [0, 0.2, 0], s: [0.86, 0.44, 0.5] } });
}
function lockTick(dt) { for (const L of LOCKERS) { if (L.k === L.want) continue; L.k = clamp(L.k + clamp(L.want - L.k, -dt * 3.2, dt * 3.2), 0, 1); const a = L.k * L.k * (3 - 2 * L.k), show = L.k > 0.1; L.hinge.rotation.x = -L.toward * 1.9 * a; L.neat.visible = show && !L.jumbled; L.mess.visible = show && L.jumbled; if (L.extra) L.extra.visible = show; } }
function lamp(x, y, z) { const [lx, lz] = xfP(x, z), e = [lx, y - 0.12, lz]; SKY.lamps.push(e); NIGHT.known.add(e); nightHalo(x, y - 0.07, z, 1.1);   /* after dark every lamp has its glow (see the camp touches) */ put(bx(0.02, 0.5, 0.02), C.steel, x, y + 0.3, z); put(new THREE.ConeGeometry(0.24, 0.15, 8, 1, true), 0x2f3a2a, x, y, z); put(new THREE.IcosahedronGeometry(0.06, 0), 0xffe9b0, x, y - 0.07, z, 0, flat(3.2)); }
// the inside of a boarded building, as the camp's wooden huts were: the frame left showing (sole and top plates, studs, a rail at sill height) with the wall boards behind it, painted in two tones
function hutLining(b, st) {
  const { x, z, L, W, H, T, yb, fy, zf, zb, s, door, wins, ED } = b, top = yb + H, BW = 0.19, DADO = fy + BW * 6, D = 0.085, tone = (k, j) => flat(0.9 + hash(k * 7 + 3, j * 13 + 1) * 0.15);
  const boards = (a0, a1, fixed, along, inn, ops) => {   // courses of boards from the floor up, cut round the openings, their ends staggered
    for (let y = fy, k = 0; y < top - 0.03; y += BW, k++) { const h = Math.min(BW, top - y) - 0.012, yc = y + h / 2 + 0.006, hex = y < DADO - 0.01 ? st.lower : st.upper, spans = []; let cur = a0;
      for (const op of ops) if (y + BW > op.y0 + 0.02 && y < op.y1 - 0.02) { const a = op.cx - op.w / 2, c = op.cx + op.w / 2; if (a - cur > 0.03) spans.push([cur, a]); cur = Math.max(cur, c); } if (a1 - cur > 0.03) spans.push([cur, a1]);
      for (const [a, c] of spans) { let p = a; const first = a0 + ((k * 0.37) % 1) * 2.8; for (let q = first, j = 0; p < c - 0.02; q += 2.8, j++) { if (q <= p + 0.25) continue; const e = Math.min(c, q), len = e - p - 0.008, mid = (p + e) / 2; if (len > 0.03) { if (along === 'x') put(bx(len, h, 0.014), hex, mid, yc, fixed + inn * 0.009, 0, tone(k, j)); else put(bx(0.014, h, len), hex, fixed + inn * 0.009, yc, mid, 0, tone(k, j)); } p = e; } } } };
  const stud = (px, pz, y0, y1, along) => put(along === 'x' ? bx(0.05, y1 - y0, D) : bx(D, y1 - y0, 0.05), st.wood, px, (y0 + y1) / 2, pz, 0, { lo: 0.86, hi: 1.06, jit: 0.03 });
  for (const [zc, front] of [[zf, true], [zb, false]]) { const inn = Math.sign(z - zc), face = zc + inn * T / 2, zs = face + inn * (D / 2 + 0.016), x0 = x - L / 2 + T, x1 = x + L / 2 - T, ops = [...wins(front ? s : -s), ...(front && !ED ? [{ cx: door, w: 1.3, y0: yb, y1: 2.45, door: true }] : [])].sort((p, q) => p.cx - q.cx);
    boards(x0, x1, face, 'x', inn, ops); if (!st.frame) continue;   // the timber frame is drawn only where asked for: on its own the boarding reads cleaner
    const jacks = []; for (const op of ops) for (const sd of [-1, 1]) jacks.push(op.cx + sd * (op.w / 2 + 0.035)); for (const jx of jacks) stud(jx, zs, fy, top, 'x');   // a stud each side of every opening, then the rest at even spacing
    for (let px = x0 + 0.05; px < x1; px += 0.6) { if (jacks.some(j => Math.abs(j - px) < 0.2) || ops.some(op => Math.abs(px - op.cx) < op.w / 2)) continue; stud(px, zs, fy, top, 'x'); }
    for (const op of ops) if (!op.door) for (const dx of [-0.26, 0.26]) { stud(op.cx + dx, zs, fy, op.y0 - 0.1, 'x'); stud(op.cx + dx, zs, op.y1 + 0.1, top, 'x'); }   // short studs under and over each window
    const run = (y, h, d, k) => { let cur = x0; for (const op of ops.filter(op => op.door || (y > op.y0 - 0.12 && y < op.y1 + 0.12))) { const a = op.cx - op.w / 2 - 0.06; if (a - cur > 0.05) put(bx(a - cur, h, d), st.wood, (cur + a) / 2, y, face + inn * (d / 2 + 0.016), 0, flat(k)); cur = op.cx + op.w / 2 + 0.06; } if (x1 - cur > 0.05) put(bx(x1 - cur, h, d), st.wood, (cur + x1) / 2, y, face + inn * (d / 2 + 0.016), 0, flat(k)); };
    run(fy + 0.045, 0.09, D + 0.01, 0.9); run(DADO + 0.035, 0.07, D + 0.02, 1.05); put(bx(x1 - x0, 0.1, D + 0.01), st.wood, x, top - 0.05, face + inn * ((D + 0.01) / 2 + 0.016), 0, flat(0.92));   // sole plate, the rail at sill height, top plate
    put(bx(1.5, 0.1, D + 0.01), st.wood, door, 2.5, front ? face + inn * ((D + 0.01) / 2 + 0.016) : -999, 0, flat(1)); }
  for (const sd of [-1, 1]) { const xc = x + sd * (L / 2 - T / 2), inn = -sd, face = xc + inn * T / 2, xs = face + inn * (D / 2 + 0.016), z0 = z - W / 2 + T, z1 = z + W / 2 - T;
    boards(z0, z1, face, 'z', inn, ED && sd < 0 ? [{ cx: z, w: 1.42, y0: yb, y1: 2.45 }] : []); if (!st.frame) continue; for (let pz = z0 + 0.05; pz < z1 + 0.02; pz += (z1 - z0 - 0.1) / 9) stud(xs, pz, fy, top, 'z');
    for (const [y, h, k] of [[fy + 0.045, 0.09, 0.9], [DADO + 0.035, 0.07, 1.05], [top - 0.05, 0.1, 0.92]]) put(bx(D + 0.015, h, z1 - z0), st.wood, face + inn * ((D + 0.015) / 2 + 0.016), y, z, 0, flat(k)); }
}
function barracks(x, z, o = {}) { const kx = XF; if (o.rot) XF = { cx: x, cz: z, a: o.rot, q: new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), o.rot) }; hutBody(x, z, o); XF = kx; }   // o.rot turns the whole hut about its middle (a quarter turn or a half)
function hutBody(x, z, o = {}) {   // a hut you can walk into (o.endDoor puts the door in the gable end, as the camp's real huts had it): bunks down both walls, a stove, a door on the parade-ground side (o.face: 1 turns the door to the south; o.fit furnishes it as something other than a barracks; o.wall, o.wallD paint it)
  const s = o.face || -1, WALL = o.wall || C.wall, WALLD = o.wallD || C.wallD, fit = o.fit, ED = !!o.endDoor;
  const L = o.len || 18, W = o.wid || 6.4, nW = Math.round(L / 4.5), blind = o.blind, H = 3, T = 0.14, yb = 0.3, fy = 0.36, zf = z + s * (W / 2 - T / 2), zb = z - s * (W / 2 - T / 2), door = x - 1.1;
  put(bx(L + 0.3, 0.5, W + 0.3), 0xc6c7c4, x, 0.05, z, 0, { tex: 'block', lo: 0.86, hi: 1.0, jit: 0.02 });   /* the footing: courses of cinder block, as the camp's huts stood on */ put(bx(L - 0.1, 0.05, W - 0.1), 0x6f5a3e, x, 0.325, z, 0, flat(0.9)); plankFloors.push(xfR([x - L / 2 + T, x + L / 2 - T, z - W / 2 + T, z + W / 2 - T, fy])); const xe = x - (L / 2 - T / 2);   /* xe: the gable end that takes the door when it is an end door */
  floors.push(xfR([x - L / 2, x + L / 2, z - W / 2, z + W / 2, fy]), xfR(ED ? [x - L / 2 - 1.0, x - L / 2, z - 0.95, z + 0.95, 0.3] : [door - 0.95, door + 0.95, Math.min(z + s * W / 2, z + s * (W / 2 + 1)), Math.max(z + s * W / 2, z + s * (W / 2 + 1)), 0.3])); footprints.push(xfR(ED ? [x - L / 2 - 1.3, x + L / 2 + 0.7, z - W / 2 - 0.7, z + W / 2 + 0.7] : [x - L / 2 - 0.7, x + L / 2 + 0.7, z - W / 2 - (s < 0 ? 1.3 : 0.7), z + W / 2 + (s < 0 ? 0.7 : 1.3)]));
  const wins = sd => { const o = []; for (let i = -nW; i < nW; i++) { const wx = x + i * 2.2 + 1.1; if ((!ED && sd === s && Math.abs(wx - door) < 0.2) || (blind && blind(sd === s, wx - x))) continue; o.push({ cx: wx, w: 1.05, y0: 1.5, y1: 2.65 }); } return o; };
  wallX(x - L / 2, x + L / 2, zf, yb, H, T, WALL, ED ? wins(s) : [...wins(s), { cx: door, w: 1.3, y0: yb, y1: 2.45, door: true }]); wallX(x - L / 2, x + L / 2, zb, yb, H, T, WALL, wins(-s));
  for (const sd of [-1, 1]) { if (ED && sd < 0) { const g = (W - 1.3) / 2; for (const k of [-1, 1]) { put(bx(T, H, g), WALL, xe, yb + H / 2, z + k * (0.65 + g / 2), 0, flat(0.93)); addBox(xe - T / 2, xe + T / 2, Math.min(z + k * 0.65, z + k * W / 2), Math.max(z + k * 0.65, z + k * W / 2)); } put(bx(T, yb + H - 2.45, 1.3), WALL, xe, (2.45 + yb + H) / 2, z, 0, flat(0.96)); }   /* the gable end with the doorway in it */
    else { put(bx(T, H, W), WALL, x + sd * (L / 2 - T / 2), yb + H / 2, z, 0, flat(0.93)); addBox(x + sd * (L / 2 - T / 2) - T / 2, x + sd * (L / 2 - T / 2) + T / 2, z - W / 2, z + W / 2); } for (const k of [-1, 1]) put(bx(0.07, H, 0.16), WALLD, x + sd * (L / 2 + 0.03), yb + H / 2, z + k * W / 4); }
  for (let i = -nW; i <= nW; i++) for (const sd of [-1, 1]) put(bx(0.16, H, 0.07), WALLD, x + i * 2.2, yb + H / 2, z + sd * (W / 2 + 0.03));   // battens over the board joints
  for (const sd of [-1, 1]) for (const o of wins(sd)) { const wz = z + sd * (W / 2 - T / 2); put(bx(1.3, 0.1, 0.3), C.trim, o.cx, 1.45, wz); put(bx(1.3, 0.1, 0.24), C.trim, o.cx, 2.7, wz); put(bx(0.07, 1.15, 0.08), C.trim, o.cx, 2.075, wz); put(bx(1.05, 0.06, 0.08), C.trim, o.cx, 2.075, wz); }
  if (ED) { put(bx(0.24, 0.12, 1.54), C.trim, xe, 2.5, z); stoop(x - L / 2 - 0.62, z, true); for (const k of [-1, 1]) put(bx(0.2, 2.2, 0.13), C.trim, xe, yb + 1.1, z + k * 0.685, 0, flat(0.95)); }   /* the jambs lap over the wall's cut edge: two faces must never lie in one plane, or they flicker */ else { put(bx(1.54, 0.12, 0.24), C.trim, door, 2.5, zf); stoop(door, z + s * (W / 2 + 0.62), false); }
  { // a plank door on its hinge: it opens inward, and blocks the way when shut
    /* a ledged and braced door: six upright boards with their grain running up them, a dark slip showing in the joints, two ledges and a brace across (Troy, 22 Dec: the door was a plain brown slab; texture on every wooden door) */
    const leaf = piece(() => { put(bx(1.26, 2.05, 0.02), 0x3a3024, 0.64, 1.035, 0, 0, flat(0.8));
      for (let i = 0; i < 6; i++) put(bx(0.205, 2.07, 0.056), C.wallD, 0.1075 + i * 0.213, 1.035, 0, 0, { tex: 'wood', lo: 0.86, hi: 1.04, jit: 0.16 });
      for (const y of [0.35, 1.72]) put(bx(1.16, 0.12, 0.086), C.wall, 0.64, y, 0, 0, { tex: 'wood', lo: 0.9, hi: 0.98 }); put(bx(1.5, 0.11, 0.084), C.wall, 0.64, 1.03, 0, 0, { tex: 'wood', rz: 0.83, lo: 0.9, hi: 0.94 }); for (const sz of [-0.07, 0.07]) put(bx(0.05, 0.14, 0.06), C.steel, 1.15, 1.02, sz); }, true);
    const [hx, hz] = ED ? xfP(xe + 0.135, z - 0.64) : xfP(door - 0.64, zf - s * 0.135),   /* hung on the inside face of the wall, clear of the frame */ yaw0 = (ED ? -Math.PI / 2 : 0) + (XF ? XF.a : 0), [ux, uz] = ED ? xfP(xe, z) : xfP(door, zf);   // the hinge, the way the shut leaf lies, and where you stand to work it
    const pivot = new THREE.Group(); pivot.position.set(hx, fy, hz); pivot.rotation.y = yaw0; pivot.add(leaf); scene.add(pivot);
    const d = { pivot, a: 0, open: false, swing: ED ? 1 : s, yaw0, closedRect: xfR(ED ? [xe - 0.07, xe + 0.2, z - 0.64, z + 0.64] : [door - 0.64, door + 0.64, zf - 0.2, zf + 0.2]), openRect: xfR(ED ? [xe, xe + 1.34, z - 0.84, z - 0.58] : [door - 0.84, door - 0.58, Math.min(zf, zf - s * 1.34), Math.max(zf, zf - s * 1.34)]) }; d.closed = d.closedRect.slice(); d.openB = OFF.slice(); boxes.push(d.closed, d.openB); doors.push(d);
    if (o.propped) { setDoor(d, true); d.a = 1; d.propped = true; }   /* hooked back for good: men file in and out through it */ else usables.push({ x: ux, z: uz, reach: 2.1, label: () => d.open ? 'Close the door' : 'Open the door', act: () => toggleDoor(d), hl: { obj: leaf, c: [0.64, 1.035, 0], s: [1.28, 2.07, 0.09] } });
  }
  const tri = new THREE.Shape(); tri.moveTo(-W / 2 - 0.55, 0); tri.lineTo(W / 2 + 0.55, 0); tri.lineTo(0, 1.95); tri.closePath();
  const OH = ED ? 0.16 : 0.5;   // how far the roof sails past the gable: short on an end-door hut, whose gable is boarded to the peak like the wall under it
  put(new THREE.ExtrudeGeometry(tri, { depth: L + OH * 2, bevelEnabled: false }), C.roof, x - L / 2 - OH, H + 0.3, z, Math.PI / 2, { lo: 0.9, hi: 1.25 }); put(bx(L + OH * 2 + 0.04, 0.1, 0.5), C.roof, x, H + 2.28, z, 0, flat(1.28));
  if (ED) { const gw = W / 2 + 0.24, gh = 1.95 * gw / (W / 2 + 0.55), gab = new THREE.Shape(); gab.moveTo(-gw, 0); gab.lineTo(gw, 0); gab.lineTo(0, gh); gab.closePath(); const gg = new THREE.ExtrudeGeometry(gab, { depth: 0.03, bevelEnabled: false });
    for (const sd of [-1, 1]) { const gx = sd < 0 ? x - L / 2 - OH - 0.03 : x + L / 2 + OH; put(gg, WALL, gx, H + 0.3, z, Math.PI / 2, { lo: 0.93, hi: 1.02, jit: 0.03 }); const fx = gx + (sd < 0 ? -0.012 : 0.042); put(bx(0.03, 0.5, 0.56), C.trim, fx, H + 0.3 + gh * 0.46, z, 0, flat(0.95)); for (let k = 0; k < 4; k++) put(bx(0.04, 0.07, 0.44), 0x4a463a, fx + sd * 0.012, H + 0.3 + gh * 0.46 - 0.17 + k * 0.113, z, 0, flat(0.9)); put(bx(0.05, 0.07, 2 * gw + 0.3), WALLD, gx + (sd < 0 ? 0 : 0.03), H + 0.3, z, 0, flat(0.95)); } }   // the boarded gable at each end, with a slatted vent under the peak
  put(bx(L - 0.3, 0.05, W - 0.3), 0x9a8868, x, H + 0.26, z, 0, flat(0.78)); for (let i = -3; i <= 3; i++) if (Math.abs(i * 2.4) < L / 2 - 0.8) put(bx(0.14, 0.2, W - 0.3), C.wood, x + i * 2.4, H + 0.16, z, 0, flat(0.8));   // ceiling boards and tie beams
  HUT = fit || !ED ? null : { c: xfP(x, z), in: xfP(x - L / 2 + 1.3, z), out: xfP(x - L / 2 - 2.4, z), far: xfP(x + L / 2 - 1.3, z), fy, hw: W / 2, mine: o.mine >= 0 }; if (HUT) huts.push(HUT);
  if (!fit) for (let i = ED ? 1 : 0; i < 7; i++) { const bxc = x - 7.2 + i * 2.4; bunk(bxc, zb - T / 2 - 1.02, fy, -1, o.mine === i); if (ED ? i !== 5 : Math.abs(bxc - door) > 1.6) bunk(bxc, zf + T / 2 + 1.02, fy, 1); }   // bunks down both walls (an end-door hut keeps the first bay clear for the door, and one bay for the stove)
  if (!o.noStove) { const sx = x + 4.8, sz = zf - s * 1.0; put(bx(1.0, 0.04, 1.0), C.steel, sx, fy + 0.02, sz); put(cyl(0.27, 0.32, 0.75, 8), 0x2e2f31, sx, fy + 0.42, sz, 0, { lo: 0.8, hi: 1.2 }); put(cyl(0.2, 0.27, 0.14, 8), 0x2e2f31, sx, fy + 0.86, sz); put(cyl(0.07, 0.07, 2.1, 6), 0x38393b, sx, fy + 1.95, sz); put(bx(0.16, 0.12, 0.02), 0xff9a3c, sx, fy + 0.4, sz + 0.31, 0, flat(2.6)); addBox(sx - 0.4, sx + 0.4, sz - 0.4, sz + 0.4); }   // pot-belly stove with a glow behind its door
  hutDress({ x, z, L, W, H, T, s, door, wins, ED, o });   // the lamp over the door, the light in the windows, and what stands round the step
  for (const dx of L > 12 ? [-5, 0.6, 6.2] : [-L / 4, L / 4]) lamp(x + dx, H - 0.25, z);
  if (o.lining) hutLining({ x, z, L, W, H, T, yb, fy, zf, zb, s, door, wins, ED }, o.lining);
  if (fit) fit({ x, z, L, W, H, T, fy, zf, zb, s, door, ED });
}
function tent(x, z) {   // a pyramidal squad tent you can walk into: four cots, footlockers, a lantern on the pole
  const a = 2.33, h = 1.85, top = 4.0, T = 0.05, K = { lo: 0.74, hi: 0.94 };
  put(bx(4.5, 0.06, 4.5), 0x6f5a3e, x, 0.03, z, 0, flat(0.86)); floors.push([x - a, x + a, z - a, z + a, 0.06]); footprints.push([x - a - 0.7, x + a + 0.7, z - a - 0.8, z + a + 0.7]);
  put(bx(2 * a, h, T), C.canvas, x, h / 2, z + a, 0, K); addBox(x - a, x + a, z + a - 0.1, z + a + 0.1);
  for (const sd of [-1, 1]) { put(bx(T, h, 2 * a), C.canvas, x + sd * a, h / 2, z, 0, K); addBox(x + sd * a - 0.1, x + sd * a + 0.1, z - a, z + a); const w = a - 0.7; put(bx(w, h, T), C.canvas, x + sd * (0.7 + w / 2), h / 2, z - a, 0, K); addBox(x + sd * 0.7 + (sd < 0 ? -w : 0), x + sd * 0.7 + (sd < 0 ? 0 : w), z - a - 0.1, z - a + 0.1); put(bx(0.75, h - 0.05, 0.04), C.canvas, x + sd * 0.98, h / 2, z - a - 0.26, sd * 1.05, { lo: 0.66, hi: 0.84 }); }
  put(new THREE.ConeGeometry(a * 1.414 * 1.05, top - h, 4, 1, true), C.canvas, x, h + (top - h) / 2, z, Math.PI / 4, { lo: 0.84, hi: 1.16 });
  put(cyl(0.05, 0.06, top, 6), C.wood, x, top / 2, z); addBox(x - 0.1, x + 0.1, z - 0.1, z + 0.1); tentDress(x, z, a, h, top); lamp(x + 0.22, 2.25, z);
  furnishTent(x, z, a, h, top);
}
