// ---------- camp: painted timber, canvas and steel, cut from a few big planes ----------
const boxes = [];   // what you cannot walk through: [minX, maxX, minZ, maxZ]
let XF = null;   // set while a building is being put up turned about its middle: { cx, cz, a, q }. Everything placed with put, addBox and lamp turns with it
const xfP = (x, z) => { if (!XF) return [x, z]; const dx = x - XF.cx, dz = z - XF.cz, c = Math.cos(XF.a), s = Math.sin(XF.a); return [XF.cx + dx * c + dz * s, XF.cz - dx * s + dz * c]; };
const xfR = r => { if (!XF) return r; const [ax, az] = xfP(r[0], r[2]), [cx, cz] = xfP(r[1], r[3]); return [Math.min(ax, cx), Math.max(ax, cx), Math.min(az, cz), Math.max(az, cz), ...r.slice(4)]; };
const addBox = (x0, x1, z0, z1) => boxes.push(xfR([x0, x1, z0, z1]));
const campParts = { pos: [], col: [], nor: [], srf: [] }, cm = new THREE.Matrix4(), cq = new THREE.Quaternion(), cv3 = new THREE.Vector3(), cone1 = new THREE.Vector3(1, 1, 1), ccol = new THREE.Color(), ceul = new THREE.Euler();
const thinParts = { pos: [], col: [], nor: [], srf: [] };   // wires and ropes: drawn like everything else, but they cast no shadow
const LISTS = () => [campParts, thinParts]; let calmOn = false, texHold = false, INNER = null;   // INNER, while a hut's walls go up: its middle [x, z]. A wall's face that looks toward it is bare boards, not painted siding
function stoop(cx, cz, turned) {   // the step at a hut's door, built of boards on a closed frame that stands on the ground (turned: its width runs along z)
  const B = (w, h, d, dx, y, dz, hex, o) => turned ? put(bx(d, h, w), hex, cx + dz, y, cz + dx, 0, o) : put(bx(w, h, d), hex, cx + dx, y, cz + dz, 0, o);
  B(1.8, 0.45, 0.93, 0, 0.025, 0, C.wood, { tex: 'wood', lo: 0.6, hi: 0.86 });   // the frame, boarded in, from below the turf to under the treads
  for (let i = 0; i < 4; i++) { const k = 0.94 + 0.16 * hash(i * 7 + (cx | 0), cz | 0); B(1.9, 0.05, 0.236, 0, 0.275, i * 0.25 - 0.375, C.wood, { tex: 'wood', lo: k, hi: k + 0.06 }); }   // four treads with a gap between
}
// put: paint one piece and add it to the camp. Its colour is hex; what it is made of comes from the colour (srfOf) or from opt.tex ('wood', 'block', 'siding', 'roof', 'canvas', 'cloth', 'paint');
// lo and hi darken its foot and lighten its top. Bare wood runs its grain the long way of the piece; everything else is laid level, as siding, block and felt are.
const pN = new THREE.Vector3(), pT = new THREE.Vector3(), pB = new THREE.Vector3(), pV = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], bareC = new THREE.Color(0x8a673f);
function put(geo, hex, x, y, z, ry = 0, opt = {}) {
  let g = geo.index ? geo.toNonIndexed() : geo;
  if (geo.type === 'IcosahedronGeometry' && geo.parameters.detail === 0) g = new THREE.IcosahedronGeometry(geo.parameters.radius, 1);   // a pebble or a ball is round
  if (!g.attributes.normal) g = easedNormals(g); else if ((geo.type === 'ConeGeometry' || geo.type === 'CylinderGeometry') && geo.parameters.radialSegments < 6) { g = g.clone(); g.computeVertexNormals(); }
  const p = g.attributes.position, nn = g.attributes.normal; g.computeBoundingBox(); const bb = g.boundingBox, ext = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z], y0 = bb.min.y, y1 = bb.max.y, lo = opt.lo ?? 0.8, hi = opt.hi ?? 1.05, L = opt.tex === undefined ? srfOf(hex) : opt.tex === false ? 0 : SRF[opt.tex];
  let dst = campParts; if (!texHold && ext.slice().sort((a, b) => a - b)[1] < 0.05) dst = thinParts;   // wire, rope, cord
  cq.setFromEuler(ceul.set(opt.rx || 0, ry, opt.rz || 0)); if (XF) { [x, z] = xfP(x, z); cq.premultiply(XF.q); } cm.compose(cv3.set(x, y, z), cq, cone1); ccol.set(hex); const seed = dst.pos.length, jit = (opt.jit ?? 0.08) * 0.6, S = 1 / SRF_M[L], ou = hash(seed, 7), ov = Math.floor(hash(seed, 13) * 10), round = geo.type === 'CylinderGeometry' || geo.type === 'LatheGeometry';
  const inn = INNER && L === SRF.siding ? xfP(INNER[0], INNER[1]) : null;
  for (let i = 0; i < p.count; i += 3) {
    for (let k = 0; k < 3; k++) pV[k].fromBufferAttribute(p, i + k);
    pT.subVectors(pV[1], pV[0]); pB.subVectors(pV[2], pV[0]); pN.crossVectors(pT, pB); const ax = Math.abs(pN.x), ay = Math.abs(pN.y), az = Math.abs(pN.z), K = ax >= ay && ax >= az ? 0 : ay >= az ? 1 : 2; let l = L, wood = L === SRF.wood, ka = 0, kb = 0, vs = 1, tint = ccol;
    if (inn) { cv3.copy(pN).applyQuaternion(cq).normalize(); const mx = pV[0].clone().add(pV[1]).add(pV[2]).multiplyScalar(1 / 3).applyMatrix4(cm); if (Math.abs(cv3.y) < 0.5 && cv3.x * (inn[0] - mx.x) + cv3.z * (inn[1] - mx.z) > 0.3) { l = SRF.wood; tint = bareC; wood = false; } }
    if (wood) { ka = (K + 1) % 3; kb = (K + 2) % 3; if (ext[ka] < ext[kb]) [ka, kb] = [kb, ka]; if (round) { ka = 1; kb = K === 0 ? 2 : 0; if (geo.type === 'LatheGeometry' || ext[1] < Math.max(ext[0], ext[2])) { ka = ext[0] > ext[2] ? 0 : 2; kb = 1; } } vs = ext[kb] < 0.36 ? Math.min(1, 0.17 / Math.max(ext[kb], 0.001)) : 1; }
    else { pN.applyQuaternion(cq).normalize(); if (Math.abs(pN.y) > 0.96) { pT.set(1, 0, 0); if (l === SRF.wood) pT.set(1, 0, 0); } else pT.set(pN.z, 0, -pN.x).normalize(); pB.crossVectors(pN, pT); if (Math.abs(pN.y) > 0.96) pB.set(0, 0, -1); }
    const s2 = 1 / SRF_M[l], f = 1 - jit / 2 + jit * hash((i / 6 | 0) * 31 + seed, hex & 1023), mid = wood ? [bb.min.x + bb.max.x, bb.min.y + bb.max.y, bb.min.z + bb.max.z][kb] / 2 : 0;
    for (let k = 0; k < 3; k++) { const q = pV[k], t = y1 > y0 ? (q.y - y0) / (y1 - y0) : 1, sh = lerp(lo, hi, t) * f, a = wood ? q.getComponent(ka) : 0, b = wood ? q.getComponent(kb) : 0; cv3.copy(q).applyMatrix4(cm); dst.pos.push(cv3.x, cv3.y, cv3.z); dst.col.push(tint.r * sh, tint.g * sh, tint.b * sh);
      if (wood) dst.srf.push(a * S + ou, vs < 1 || ext[kb] < 0.2 ? -((b - mid) * vs * S + (ov + 0.5) / 10) : -((b - mid + ext[kb] / 2) * S + ov / 10), l); else dst.srf.push((cv3.x * pT.x + cv3.y * pT.y + cv3.z * pT.z) * s2, -(cv3.x * pB.x + cv3.y * pB.y + cv3.z * pB.z) * s2, l);
      cv3.fromBufferAttribute(nn, i + k).applyQuaternion(cq); dst.nor.push(cv3.x, cv3.y, cv3.z); }
  }
}
function partsGeo(L) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(L.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(L.col, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(L.nor, 3)); g.setAttribute('aS', new THREE.Float32BufferAttribute(L.srf, 3)); return g; }
function piece(fn) {   // build a few painted parts as their own object, for things that move (doors, lids)
  const keep = { ...campParts }, kx = XF, kt = texHold, ki = INNER; Object.assign(campParts, { pos: [], col: [], nor: [], srf: [] }); XF = null; texHold = true; INNER = null; fn(); XF = kx; texHold = kt; INNER = ki;   /* a moving part is built about its own hinge, never turned with its building */
  const g = partsGeo(campParts); Object.assign(campParts, keep); const m = new THREE.Mesh(g, campMat); m.castShadow = m.receiveShadow = true; return m;
}
const doors = [], usables = [], OFF = [1e9, 1e9, 1e9, 1e9], home = { bed: null, chest: null, lid: null, wake: null, post: null }, huts = [];
let HUT = null;   // the barracks hut being furnished: its middle, a point just inside its door, one on the street outside it, and the far end of its aisle. Every bunk in it remembers it, so a man knows the way to his bed   // things you can use; where your own bunk and footlocker are
function setDoor(d, open) { d.open = open; d.closed.splice(0, 4, ...(open ? OFF : d.closedRect)); d.openB.splice(0, 4, ...(open ? d.openRect : OFF)); }   // the leaf and the thing that blocks your way move together, always
function toggleDoor(d) { setDoor(d, !d.open); sfx.door(); }
const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (r0, r1, h, n = 7) => new THREE.CylinderGeometry(r0, r1, h, n < 5 ? n : Math.max(12, n));
const C = { wall: 0xaea17e, wallD: 0xa39674, trim: 0x86653d, roof: 0x30332c, foot: 0x6b6255, glass: 0x26323a, canvas: 0x757046, wood: 0x7d5f3c, pole: 0xe0dac6, drab: 0x4c5230, steel: 0x33363a, crate: 0x8a6d43 };   // the painted style's own colours, taken from the street test
const floors = [], footprints = [];   // raised floors you can stand on [x0, x1, z0, z1, y]; ground where no grass grows [x0, x1, z0, z1]
const floorAt = (x, z) => { for (const f of floors) if (x > f[0] && x < f[1] && z > f[2] && z < f[3]) return f[4]; return -1e9; };
const inFootprint = (x, z) => { for (const f of footprints) if (x > f[0] && x < f[1] && z > f[2] && z < f[3]) return true; return false; };
const flat = k => ({ lo: k, hi: k }), lap = k => ({ lo: k, hi: k, tex: 'siding' });
// a wall along x with openings cut in it: [{ cx, w, y0, y1, door }]; only doors can be walked through
function wallX(x0, x1, zc, yb, H, T, hex, ops) {
  ops = ops.slice().sort((a, b) => a.cx - b.cx); let cur = x0, solid = x0;
  for (const o of ops) { const a = o.cx - o.w / 2, b = o.cx + o.w / 2;
    if (a - cur > 0.01) put(bx(a - cur, H, T), hex, (cur + a) / 2, yb + H / 2, zc, 0, lap(0.93));
    if (o.y0 - yb > 0.01) put(bx(o.w, o.y0 - yb, T), hex, o.cx, (yb + o.y0) / 2, zc, 0, lap(0.9));
    if (yb + H - o.y1 > 0.01) put(bx(o.w, yb + H - o.y1, T), hex, o.cx, (o.y1 + yb + H) / 2, zc, 0, lap(0.96));
    if (o.door) { addBox(solid, a, zc - T / 2, zc + T / 2); solid = b; } cur = b; }
  if (x1 - cur > 0.01) put(bx(x1 - cur, H, T), hex, (cur + x1) / 2, yb + H / 2, zc, 0, lap(0.93)); addBox(solid, x1, zc - T / 2, zc + T / 2);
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
  put(bx(L + 0.3, 0.5, W + 0.3), 0x8f887a, x, 0.05, z, 0, { tex: 'block', lo: 0.86, hi: 1.0, jit: 0.02 });   /* the footing: courses of cinder block, as the camp's huts stood on */ put(bx(L - 0.1, 0.05, W - 0.1), 0x6f5a3e, x, 0.325, z, 0, flat(0.9)); plankFloors.push(xfR([x - L / 2 + T, x + L / 2 - T, z - W / 2 + T, z + W / 2 - T, fy])); const xe = x - (L / 2 - T / 2);   /* xe: the gable end that takes the door when it is an end door */
  floors.push(xfR([x - L / 2, x + L / 2, z - W / 2, z + W / 2, fy]), xfR(ED ? [x - L / 2 - 1.0, x - L / 2, z - 0.95, z + 0.95, 0.3] : [door - 0.95, door + 0.95, Math.min(z + s * W / 2, z + s * (W / 2 + 1)), Math.max(z + s * W / 2, z + s * (W / 2 + 1)), 0.3])); footprints.push(xfR(ED ? [x - L / 2 - 1.3, x + L / 2 + 0.7, z - W / 2 - 0.7, z + W / 2 + 0.7] : [x - L / 2 - 0.7, x + L / 2 + 0.7, z - W / 2 - (s < 0 ? 1.3 : 0.7), z + W / 2 + (s < 0 ? 0.7 : 1.3)]));
  const wins = sd => { const o = []; for (let i = -nW; i < nW; i++) { const wx = x + i * 2.2 + 1.1; if ((!ED && sd === s && Math.abs(wx - door) < 0.2) || (blind && blind(sd === s, wx - x))) continue; o.push({ cx: wx, w: 1.05, y0: 1.5, y1: 2.65 }); } return o; };
  INNER = [x, z]; wallX(x - L / 2, x + L / 2, zf, yb, H, T, WALL, ED ? wins(s) : [...wins(s), { cx: door, w: 1.3, y0: yb, y1: 2.45, door: true }]); wallX(x - L / 2, x + L / 2, zb, yb, H, T, WALL, wins(-s));
  for (const sd of [-1, 1]) { if (ED && sd < 0) { const g = (W - 1.3) / 2; for (const k of [-1, 1]) { put(bx(T, H, g), WALL, xe, yb + H / 2, z + k * (0.65 + g / 2), 0, lap(0.93)); addBox(xe - T / 2, xe + T / 2, Math.min(z + k * 0.65, z + k * W / 2), Math.max(z + k * 0.65, z + k * W / 2)); } put(bx(T, yb + H - 2.45, 1.3), WALL, xe, (2.45 + yb + H) / 2, z, 0, lap(0.96)); }   /* the gable end with the doorway in it */
    else { put(bx(T, H, W), WALL, x + sd * (L / 2 - T / 2), yb + H / 2, z, 0, lap(0.93)); addBox(x + sd * (L / 2 - T / 2) - T / 2, x + sd * (L / 2 - T / 2) + T / 2, z - W / 2, z + W / 2); } }
  INNER = null; for (const sx of [-1, 1]) for (const sd of [-1, 1]) { put(bx(0.16, H + 0.04, 0.035), C.trim, x + sx * (L / 2 - 0.05), yb + H / 2, z + sd * (W / 2 + 0.012)); put(bx(0.035, H + 0.04, 0.16), C.trim, x + sx * (L / 2 + 0.012), yb + H / 2, z + sd * (W / 2 - 0.05)); }   // corner boards: lap siding wants no battens
  for (const sd of [-1, 1]) for (const o of wins(sd)) { const wz = z + sd * (W / 2 - T / 2); put(bx(1.3, 0.1, 0.3), C.trim, o.cx, 1.45, wz); put(bx(1.3, 0.1, 0.24), C.trim, o.cx, 2.7, wz); put(bx(0.07, 1.15, 0.08), C.trim, o.cx, 2.075, wz); put(bx(1.05, 0.06, 0.08), C.trim, o.cx, 2.075, wz); }
  if (ED) { put(bx(0.24, 0.12, 1.54), C.trim, xe, 2.5, z); stoop(x - L / 2 - 0.62, z, true); for (const k of [-1, 1]) put(bx(0.2, 2.2, 0.13), C.trim, xe, yb + 1.1, z + k * 0.685, 0, flat(0.95)); }   /* the jambs lap over the wall's cut edge: two faces must never lie in one plane, or they flicker */ else { put(bx(1.54, 0.12, 0.24), C.trim, door, 2.5, zf); stoop(door, z + s * (W / 2 + 0.62), false); }
  { // a plank door on its hinge: it opens inward, and blocks the way when shut
    /* a ledged and braced door: six upright boards with their grain running up them, a dark slip showing in the joints, two ledges and a brace across (Troy, 22 Dec: the door was a plain brown slab; texture on every wooden door) */
    const leaf = piece(() => { put(bx(1.26, 2.05, 0.02), 0x3a3024, 0.64, 1.035, 0, 0, flat(0.8));
      for (let i = 0; i < 6; i++) put(bx(0.205, 2.07, 0.056), 0x86663c, 0.1075 + i * 0.213, 1.035, 0, 0, { tex: 'wood', lo: 0.86, hi: 1.04, jit: 0.16 });
      for (const y of [0.35, 1.72]) put(bx(1.16, 0.12, 0.086), 0x9a7a4c, 0.64, y, 0, 0, { tex: 'wood', lo: 0.9, hi: 0.98 }); put(bx(1.5, 0.11, 0.084), 0x9a7a4c, 0.64, 1.03, 0, 0, { tex: 'wood', rz: 0.83, lo: 0.9, hi: 0.94 }); for (const sz of [-0.07, 0.07]) put(bx(0.05, 0.14, 0.06), C.steel, 1.15, 1.02, sz); }, true);
    const [hx, hz] = ED ? xfP(xe + 0.135, z - 0.64) : xfP(door - 0.64, zf - s * 0.135),   /* hung on the inside face of the wall, clear of the frame */ yaw0 = (ED ? -Math.PI / 2 : 0) + (XF ? XF.a : 0), [ux, uz] = ED ? xfP(xe, z) : xfP(door, zf);   // the hinge, the way the shut leaf lies, and where you stand to work it
    const pivot = new THREE.Group(); pivot.position.set(hx, fy, hz); pivot.rotation.y = yaw0; pivot.add(leaf); scene.add(pivot);
    const d = { pivot, a: 0, open: false, swing: ED ? 1 : s, yaw0, closedRect: xfR(ED ? [xe - 0.07, xe + 0.2, z - 0.64, z + 0.64] : [door - 0.64, door + 0.64, zf - 0.2, zf + 0.2]), openRect: xfR(ED ? [xe, xe + 1.34, z - 0.84, z - 0.58] : [door - 0.84, door - 0.58, Math.min(zf, zf - s * 1.34), Math.max(zf, zf - s * 1.34)]) }; d.closed = d.closedRect.slice(); d.openB = OFF.slice(); boxes.push(d.closed, d.openB); doors.push(d);
    if (o.propped) { setDoor(d, true); d.a = 1; d.propped = true; }   /* hooked back for good: men file in and out through it */ else usables.push({ x: ux, z: uz, reach: 2.1, label: () => d.open ? 'Close the door' : 'Open the door', act: () => toggleDoor(d), hl: { obj: leaf, c: [0.64, 1.035, 0], s: [1.28, 2.07, 0.09] } });
  }
  const tri = new THREE.Shape(); tri.moveTo(-W / 2 - 0.55, 0); tri.lineTo(W / 2 + 0.55, 0); tri.lineTo(0, 1.95); tri.closePath();
  const OH = ED ? 0.16 : 0.5;   // how far the roof sails past the gable: short on an end-door hut, whose gable is boarded to the peak like the wall under it
  put(new THREE.ExtrudeGeometry(tri, { depth: L + OH * 2, bevelEnabled: false }), C.roof, x - L / 2 - OH, H + 0.3, z, Math.PI / 2, { lo: 0.9, hi: 1.25 }); put(bx(L + OH * 2 + 0.04, 0.1, 0.5), C.roof, x, H + 2.28, z, 0, flat(1.28));
  if (ED) { const gw = W / 2 + 0.24, gh = 1.95 * gw / (W / 2 + 0.55), gab = new THREE.Shape(); gab.moveTo(-gw, 0); gab.lineTo(gw, 0); gab.lineTo(0, gh); gab.closePath(); const gg = new THREE.ExtrudeGeometry(gab, { depth: 0.03, bevelEnabled: false });
    for (const sd of [-1, 1]) { const gx = sd < 0 ? x - L / 2 - OH - 0.03 : x + L / 2 + OH; put(gg, WALL, gx, H + 0.3, z, Math.PI / 2, { lo: 0.93, hi: 1.02, jit: 0.03, tex: 'siding' }); const fx = gx + (sd < 0 ? -0.012 : 0.042); put(bx(0.03, 0.5, 0.56), C.trim, fx, H + 0.3 + gh * 0.46, z, 0, flat(0.95)); for (let k = 0; k < 4; k++) put(bx(0.04, 0.07, 0.44), 0x4a463a, fx + sd * 0.012, H + 0.3 + gh * 0.46 - 0.17 + k * 0.113, z, 0, flat(0.9)); put(bx(0.05, 0.07, 2 * gw + 0.3), WALLD, gx + (sd < 0 ? 0 : 0.03), H + 0.3, z, 0, flat(0.95)); } }   // the boarded gable at each end, with a slatted vent under the peak
  put(bx(L - 0.3, 0.05, W - 0.3), 0x9a8868, x, H + 0.26, z, 0, flat(0.78)); for (let i = -3; i <= 3; i++) if (Math.abs(i * 2.4) < L / 2 - 0.8) put(bx(0.14, 0.2, W - 0.3), C.wood, x + i * 2.4, H + 0.16, z, 0, flat(0.8));   // ceiling boards and tie beams
  HUT = fit || !ED ? null : { c: xfP(x, z), in: xfP(x - L / 2 + 1.3, z), out: xfP(x - L / 2 - 2.4, z), far: xfP(x + L / 2 - 1.3, z), fy, hw: W / 2, mine: o.mine >= 0 }; if (HUT) huts.push(HUT);
  if (!fit) for (let i = ED ? 1 : 0; i < 7; i++) { const bxc = x - 7.2 + i * 2.4; bunk(bxc, zb - T / 2 - 1.02, fy, -1, o.mine === i); if (ED ? i !== 5 : Math.abs(bxc - door) > 1.6) bunk(bxc, zf + T / 2 + 1.02, fy, 1); }   // bunks down both walls (an end-door hut keeps the first bay clear for the door, and one bay for the stove)
  if (!o.noStove) { const sx = x + 4.8, sz = zf - s * 1.0; put(bx(1.0, 0.04, 1.0), C.steel, sx, fy + 0.02, sz); put(cyl(0.27, 0.32, 0.75, 8), 0x2e2f31, sx, fy + 0.42, sz, 0, { lo: 0.8, hi: 1.2 }); put(cyl(0.2, 0.27, 0.14, 8), 0x2e2f31, sx, fy + 0.86, sz); put(cyl(0.07, 0.07, 2.1, 6), 0x38393b, sx, fy + 1.95, sz); put(bx(0.16, 0.12, 0.02), 0xff9a3c, sx, fy + 0.4, sz + 0.31, 0, flat(2.6)); addBox(sx - 0.4, sx + 0.4, sz - 0.4, sz + 0.4); }   // pot-belly stove with a glow behind its door
  hutDress({ x, z, L, W, H, T, s, door, wins, ED, o });   // the lamp over the door, the light in the windows, and what stands round the step
  for (const dx of L > 12 ? [-5, 0.6, 6.2] : [-L / 4, L / 4]) lamp(x + dx, H - 0.25, z);
  if (o.lining) hutLining({ x, z, L, W, H, T, yb, fy, zf, zb, s, door, wins, ED }, o.lining);
  if (fit) fit({ x, z, L, W, H, T, fy, zf, zb, s, door, ED });
}
// A squad tent's canvas is one hanging thing, not flat boards: the roof sags from the peak to the ropes, the walls belly in between them, a flap hangs along the eave and the door is tied back. One shape serves them all.
const TENTED = [];
function tentCanvas(a, h, top) {
  const L = { pos: [], col: [], nor: [], srf: [] }, c = new THREE.Color(C.canvas), M = SRF_M[SRF.canvas], quad = (f, nu, nv, u0, v0) => { for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const P = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([p, q]) => f(p / nu, q / nv)); for (const k of [0, 1, 2, 0, 2, 3]) { const p = P[k]; L.pos.push(p[0], p[1], p[2]); L.srf.push((u0 + p[3]) / M, -(v0 + p[4]) / M, SRF.canvas); const s = p[5]; L.col.push(c.r * s, c.g * s, c.b * s); L.nor.push(0, 1, 0); } } };
  const spin = (k, x, y, z) => { const s = [[1, 0], [0, 1], [-1, 0], [0, -1]][k]; return [x * s[0] - z * s[1], y, x * s[1] + z * s[0]]; }, E = a * 1.045, fold = (u, v, k) => 0.018 * Math.sin(u * 17 + k * 2.1 + v * 3) + 0.012 * Math.sin(u * 41 + k + v * 5);
  for (let k = 0; k < 4; k++) {
    quad((u, v) => {   // one side of the roof: v from the eave up to the peak
      const w = E * (1 - v), x = (u * 2 - 1) * w, sag = 0.20 * Math.sin(v * Math.PI) * (0.55 + 0.45 * Math.sin(u * Math.PI)) + 0.05 * Math.sin(u * Math.PI) * (1 - v), y = h + (top - h) * v - sag + fold(u, v, k) * (1 - v) * 0.8, q = spin(k, x, y, w); return [...q, (u * 2 - 1) * E * (1 - v), v * Math.hypot(E, top - h), 0.90 + 0.16 * v];
    }, 14, 9, k * 0.7, k);
    quad((u, v) => { const x = (u * 2 - 1) * E, sc = 0.03 * Math.abs(Math.sin(u * Math.PI * 9)), q = spin(k, x * 1.004, h - 0.05 * Math.sin(u * Math.PI) - v * (0.17 - sc), E + 0.015 + 0.03 * v + 0.012 * Math.sin(u * 23 + k)); return [...q, x, -v * 0.2, 0.86 - 0.12 * v]; }, 27, 2, k * 0.7, 0.3);   // the flap along the eave
    const wall = (u0, u1, n) => quad((u, v) => { const uu = u0 + (u1 - u0) * u, x = (uu * 2 - 1) * a, belly = 0.07 * Math.sin(v * Math.PI) * (0.4 + 0.6 * Math.abs(Math.sin(uu * Math.PI * 2))), q = spin(k, x, v * (h - 0.02), a - belly + fold(uu, v, k + 4) * (1.4 - v) + 0.05 * (1 - v)); return [...q, x, v * h, 0.62 + 0.36 * v]; }, n, 7, k * 0.9 + 1, 0);
    if (k === 2) { wall(0, 0.35, 6); wall(0.65, 1, 6); } else wall(0, 1, 18);   // (the third side is the front, with the door in it)
  }
  for (const sd of [-1, 1]) quad((u, v) => { const r = 0.09 + 0.05 * Math.abs(v - 0.55) * 2, th = u * 6.2832; return [sd * 0.76 + Math.cos(th) * r, v * (h - 0.1) + 0.03, -a - 0.02 + Math.sin(th) * r * 0.8, u * 0.6, v * h, 0.66 + 0.2 * v]; }, 9, 7, 0, 0);   // the door flaps, rolled and tied
  const g = new THREE.BufferGeometry(); for (const [n, v] of [['position', L.pos], ['color', L.col], ['aS', L.srf]]) g.setAttribute(n, new THREE.Float32BufferAttribute(v, 3)); return easedNormals(g, 0.9);
}
function buildTents() { const o = new THREE.InstancedMesh(tentCanvas(2.33, 1.85, 4.0), campMatStill, TENTED.length), m = new THREE.Matrix4(); TENTED.forEach(([x, z], i) => o.setMatrixAt(i, m.makeTranslation(x, 0, z))); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; scene.add(o); }
function tent(x, z) {   // a pyramidal squad tent you can walk into: four cots, footlockers, a lantern on the pole
  const a = 2.33, h = 1.85, top = 4.0, T = 0.05, K = { lo: 0.74, hi: 0.94 };
  put(bx(4.5, 0.06, 4.5), 0x6f5a3e, x, 0.03, z, 0, flat(0.86)); floors.push([x - a, x + a, z - a, z + a, 0.06]); footprints.push([x - a - 0.7, x + a + 0.7, z - a - 0.8, z + a + 0.7]);
  TENTED.push([x, z]); addBox(x - a, x + a, z + a - 0.1, z + a + 0.1);
  for (const sd of [-1, 1]) { addBox(x + sd * a - 0.1, x + sd * a + 0.1, z - a, z + a); const w = a - 0.7; addBox(x + sd * 0.7 + (sd < 0 ? -w : 0), x + sd * 0.7 + (sd < 0 ? 0 : w), z - a - 0.1, z - a + 0.1); }
  put(cyl(0.05, 0.06, top, 6), C.wood, x, top / 2, z); addBox(x - 0.1, x + 0.1, z - 0.1, z + 0.1); tentDress(x, z, a, h, top); lamp(x + 0.22, 2.25, z);
  furnishTent(x, z, a, h, top);
}
