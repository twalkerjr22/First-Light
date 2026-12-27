// ---------- the training grounds and the life of the camp ----------
const solids = [], targets = [], targetBoards = [], waterPoints = [[-7.5, -29.5], [47.5, 2.2], [RXO - 36, -9]], plankFloors = [], movers = [], smoke = [];
const addSolid = (x0, x1, z0, z1, y0, y1) => solids.push([x0, x1, z0, z1, y0, y1]);   // an obstacle with a height: you can jump it, duck it or stand on it
const topAt = (x, z, feet) => { let t = -1e9; for (const s of solids) if (x > s[0] - 0.1 && x < s[1] + 0.1 && z > s[2] - 0.1 && z < s[3] + 0.1 && feet >= s[5] - 0.35 && s[5] > t) t = s[5]; return t; };
let lseed = 9731; const lrnd = () => { lseed = (lseed * 1664525 + 1013904223) >>> 0; return lseed / 4294967296; };
let mud = null, birds = null, birdData = [];
// painted floorboards: long planks with dark seams, grain, a knot here and there and nail heads at the joints
function plankTexture() {
  const S = 1024, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), N = 12, pw = S / N; let sd = 77; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  for (let i = 0; i < N; i++) {
    const y = i * pw, col = new THREE.Color(0x9c7c52).multiplyScalar(0.84 + r() * 0.3); col.g *= 0.97 + r() * 0.06; g.fillStyle = '#' + col.getHexString(); g.fillRect(0, y, S, pw);
    for (let k = 0; k < 10; k++) { const gy = y + 5 + r() * (pw - 10), a = 1 + r() * 3, f = (1 + (r() * 3 | 0)) * 6.2832 / S, ph = r() * 6; g.strokeStyle = r() < 0.55 ? `rgba(58,36,18,${0.1 + r() * 0.14})` : `rgba(255,232,186,${0.06 + r() * 0.1})`; g.lineWidth = 1 + r() * 2.4; g.beginPath(); for (let x = 0; x <= S; x += 32) { const yy = gy + Math.sin(x * f + ph) * a; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
    const j0 = r() * S; for (const jx of [j0, (j0 + S * (0.42 + r() * 0.16)) % S]) { g.fillStyle = 'rgba(36,24,13,.62)'; g.fillRect(jx, y, 2.5, pw); g.fillStyle = 'rgba(255,236,196,.16)'; g.fillRect(jx + 2.5, y, 1.5, pw); for (const dx of [-9, 10]) for (const ny of [0.26, 0.74]) { g.fillStyle = 'rgba(28,20,14,.75)'; g.beginPath(); g.ellipse(jx + dx, y + pw * ny, 1.6, 3, 0, 0, 7); g.fill(); } }
    if (r() < 0.5) { const kx = r() * S, ky = y + pw * (0.32 + r() * 0.36); for (let q = 3; q >= 1; q--) { g.strokeStyle = `rgba(58,36,18,${0.42 - q * 0.09})`; g.lineWidth = 1.6; g.beginPath(); g.ellipse(kx, ky, 3 + q * 4.5, 4 + q * 3.4, 0, 0, 7); g.stroke(); } g.fillStyle = 'rgba(52,31,16,.8)'; g.beginPath(); g.ellipse(kx, ky, 3.2, 5, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(28,18,10,.78)'; g.fillRect(0, y, S, 3); g.fillStyle = 'rgba(255,236,196,.15)'; g.fillRect(0, y + 3, S, 2); g.fillStyle = 'rgba(0,0,0,.1)'; g.fillRect(0, y + pw - 5, S, 5);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
function buildFloors() {   // one sheet of boards per hut, the planks running the length of the building
  const pos = [], uv = [], nor = [];
  for (const [x0, x1, z0, z1, y] of plankFloors) for (const [x, z] of [[x0, z0], [x0, z1], [x1, z0], [x1, z0], [x0, z1], [x1, z1]]) { pos.push(x, y, z); nor.push(0, 1, 0); uv.push(x / 4.4, z / 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: plankTexture(), roughness: 0.8, metalness: 0, envMapIntensity: 0.7 })); m.receiveShadow = true; scene.add(m);
}
function textPlane(text, w = 1.6, h = 0.4) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#e4dcc4'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#22231b'; g.lineWidth = 6; g.strokeRect(5, 5, 502, 118); g.fillStyle = '#22231b'; g.font = '600 62px Oswald, Impact, "Arial Narrow", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 68, 460);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, color: 0xc9c4b6 })); m.receiveShadow = true; return m;
}
function buildCourse() {   // the obstacle course: a roped lane running east from the parade ground
  const post = (x, z, h, r = 0.085) => put(cyl(r, r * 1.2, h, 6), C.wood, x, h / 2, z);
  for (let x = 50; x <= 146; x += 4) for (const s of [-1, 1]) post(x, CZ + s * 3.3, 1.15);
  for (const s of [-1, 1]) { for (const y of [1.05, 0.62]) put(bx(96, 0.045, 0.045), 0xb7a777, 98, y, CZ + s * 3.3, 0, flat(y > 1 ? 1 : 0.88)); addBox(50, 146, CZ + s * 3.3 - 0.1, CZ + s * 3.3 + 0.1); }
  for (const x of [61, 69, 77]) { put(cyl(0.16, 0.16, 6.4, 8), C.wood, x, 0.58, CZ, 0, { rx: Math.PI / 2, lo: 0.86, hi: 1.1 }); for (const s of [-1, 1]) for (const d of [-0.2, 0.2]) post(x + d, CZ + s * 3.0, 0.82, 0.07); addSolid(x - 0.16, x + 0.16, CZ - 3.2, CZ + 3.2, 0, 0.74); }   // log hurdles
  for (let x = 88; x <= 100; x += 3) { for (const s of [-1, 1]) post(x, CZ + s * 3.1, 1.25, 0.06); for (let k = 0; k < 2; k++) put(bx(0.024, 0.024, 6.2), 0x2c2d2e, x + k * 1.5, 1.17, CZ, 0, flat(1)); }   // low wire
  for (const s of [-1.6, 0, 1.6]) put(bx(13.5, 0.024, 0.024), 0x2c2d2e, 94.5, 1.19, CZ + s, 0, flat(1));
  addSolid(88, 101.5, CZ - 3.2, CZ + 3.2, 1.1, 1.45);
  put(bx(0.25, 0.95, 6.4), C.wall, 110, 0.475, CZ, 0, { lo: 0.8, hi: 1 }); for (let k = -3; k <= 3; k++) put(bx(0.3, 0.95, 0.06), C.wallD, 110, 0.475, CZ + k * 0.92); put(bx(0.34, 0.07, 6.5), C.wood, 110, 0.96, CZ); for (const s of [-1, 1]) post(110, CZ + s * 3.12, 1.2, 0.1);   // plank wall
  addSolid(109.87, 110.13, CZ - 3.2, CZ + 3.2, 0, 0.95);
  put(cyl(0.24, 0.26, 16, 9), C.wood, 128, 0.53, CZ, 0, { rz: Math.PI / 2, lo: 0.86, hi: 1.08 }); for (const x of [121, 128, 135]) put(bx(0.4, 0.34, 0.9), C.wallD, x, 0.17, CZ);   // balance log over the mud
  addSolid(120, 136, CZ - 0.24, CZ + 0.24, 0, 0.76);
  put(bx(14.6, 0.05, 6.2), 0x4d3724, 128, 0.02, CZ, 0, flat(1)); for (const [mx, mz, mr] of [[123.5, -1.6, 1.3], [126.8, 1.5, 1.7], [130.6, -1.9, 1.5], [133.2, 1.2, 1.2], [128.6, -0.9, 0.9]]) put(cyl(mr, mr, 0.02, 9), 0x3a2819, mx, 0.055, CZ + mz, 0, flat(1));   // the mud pit
  for (const x of [52, 146]) { for (const s of [-1, 1]) post(x, CZ + s * 3.1, 3.2, 0.1); put(bx(0.16, 0.34, 6.4), x === 52 ? C.trim : 0xa3261f, x, 3.1, CZ, 0, flat(1)); }   // start and finish frames
}
function buildRange() {   // the rifle range: a sandbag firing line, ten falling targets out to a hundred yards
  const bag = new THREE.CapsuleGeometry(0.17, 0.42, 2, 6).rotateX(Math.PI / 2); bag.scale(1.25, 0.95, 1);
  for (let row = 0; row < 3; row++) for (let i = 0; i < 30; i++) { const z = RZ - 13.5 + i * 0.93 + (row % 2) * 0.46; if (Math.abs(((z - RZ + 100) % 6) - 3) < 0.55 && row === 2) continue; put(bag, 0xb3a37a, RXO - 47.4 + (lrnd() - 0.5) * 0.05, 0.16 + row * 0.3, z, (lrnd() - 0.5) * 0.15, { lo: 0.76, hi: 1.08 }); }
  addBox(RXO - 47.7, RXO - 47.1, RZ - 16, RZ + 16);
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#e6dfc9'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#17170f'; g.beginPath(); g.arc(128, 86, 34, 0, 7); g.fill(); g.beginPath(); g.moveTo(52, 256); g.quadraticCurveTo(54, 128, 128, 124); g.quadraticCurveTo(202, 128, 204, 256); g.fill(); g.strokeStyle = '#6b5a3c'; g.lineWidth = 10; g.strokeRect(0, 0, 256, 256);
  const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8;
  const boardMat = new THREE.MeshStandardMaterial({ map: tt, roughness: 0.9, side: THREE.DoubleSide }), postGeo = new THREE.BoxGeometry(0.07, 0.7, 0.1).translate(0, 0.35, 0), postMat = new THREE.MeshStandardMaterial({ color: C.wood, roughness: 0.9 }), boardGeo = new THREE.PlaneGeometry(0.62, 0.9);
  for (const [x0, z] of [[-76, -24], [-78, -8], [-92, -17], [-96, -27], [-106, -4], [-112, -14], [-124, -23], [-128, -9], [-143, -18], [-147, -5]]) { const x = x0 + RXO;
    const hinge = new THREE.Group(); hinge.position.set(x, heightAt(x, z), z); hinge.rotation.z = 1.5; scene.add(hinge); hinge.add(new THREE.Mesh(postGeo, postMat));
    const b = new THREE.Mesh(boardGeo, boardMat); b.rotation.y = Math.PI / 2; b.position.set(0.04, 1.15, 0); b.castShadow = true; hinge.add(b);
    const t = { hinge, board: b, up: false, angle: 1.5, x, z }; b.userData.target = t; targets.push(t); targetBoards.push(b);
  }
  for (const z of [RZ - 17, RZ + 17]) { put(cyl(0.04, 0.05, 4.2, 6), C.wood, RXO - 47, 2.1, z); put(bx(0.03, 0.5, 0.8), 0xa3261f, RXO - 47, 3.9, z + 0.42, 0, flat(1)); }
}
function buildWater() {   // water points: a canvas bag slung from a tripod
  for (const [x, z] of waterPoints) {
    for (let i = 0; i < 3; i++) { const a = i * 2.094; put(cyl(0.03, 0.035, 2.3, 5), C.wood, x + Math.cos(a) * 0.42, 1.05, z + Math.sin(a) * 0.42, 0, { rx: -Math.sin(a) * 0.38, rz: Math.cos(a) * 0.38 }); }
    put(cyl(0.3, 0.22, 0.8, 8), C.canvas, x, 1.2, z, 0, { lo: 0.78, hi: 1.05 }); put(cyl(0.31, 0.31, 0.04, 8), C.wood, x, 1.61, z); for (let i = 0; i < 4; i++) put(bx(0.03, 0.03, 0.07), C.steel, x + Math.cos(i * 1.57 + 0.5) * 0.24, 0.86, z + Math.sin(i * 1.57 + 0.5) * 0.24);
    addBox(x - 0.3, x + 0.3, z - 0.3, z + 0.3);
    usables.push({ x, z, reach: 2.3, label: () => !hasCanteen() ? 'Water point' : game.water >= 3 ? 'Canteen is full' : 'Fill your canteen', act: () => fillCanteen(), hl: { c: [x, 1.02, z], s: [1.0, 2.05, 1.0] } });
  }
}
const starGeo = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.13 : 0.33; i ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return new THREE.ShapeGeometry(s); })();
// --- shapes for vehicles and stores: nothing here is a bare box
function loft(rings) {   // skin a row of outlines (each [z, [[x, y], ...]], all with the same number of points) and close both ends
  const v = [], n = rings[0][1].length, P = (r, k) => [rings[r][1][k % n][0], rings[r][1][k % n][1], rings[r][0]];
  for (let r = 0; r < rings.length - 1; r++) for (let k = 0; k < n; k++) v.push(...P(r, k), ...P(r, k + 1), ...P(r + 1, k + 1), ...P(r, k), ...P(r + 1, k + 1), ...P(r + 1, k));
  for (const r of [0, rings.length - 1]) { let cx = 0, cy = 0; for (const p of rings[r][1]) { cx += p[0] / n; cy += p[1] / n; } for (let k = 0; k < n; k++) v.push(cx, cy, rings[r][0], ...P(r, k), ...P(r, k + 1)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); return g;
}
const oct = (w, h, c, x = 0, y = 0) => [[x - w / 2 + c, y - h / 2], [x + w / 2 - c, y - h / 2], [x + w / 2, y - h / 2 + c], [x + w / 2, y + h / 2 - c], [x + w / 2 - c, y + h / 2], [x - w / 2 + c, y + h / 2], [x - w / 2, y + h / 2 - c], [x - w / 2, y - h / 2 + c]];
const cbox = (w, h, d, c = 0.04) => loft([[-d / 2, oct(w - c, h - c, c)], [-d / 2 + c * 0.6, oct(w, h, c)], [d / 2 - c * 0.6, oct(w, h, c)], [d / 2, oct(w - c, h - c, c)]]);   // a box with every edge eased, so it catches the light like pressed steel or planed wood
function weather(mesh, dust = 0.34, top = 1.25) {   // paint in what the sun would do: undersides in shadow, tops a little bleached, road dust creeping up from the ground
  const p = mesh.geometry.attributes.position, c = mesh.geometry.attributes.color, a = new THREE.Vector3(), b = new THREE.Vector3(), d = new THREE.Vector3(), D = new THREE.Color(0x9a8660);
  for (let i = 0; i < p.count; i += 3) { a.fromBufferAttribute(p, i); b.fromBufferAttribute(p, i + 1); d.fromBufferAttribute(p, i + 2); const ny = Math.abs(b.sub(a).cross(d.sub(a)).normalize().y), up = (a.y + b.y + d.y) / 3;
    for (let k = i; k < i + 3; k++) { const y = p.getY(k), lum = c.getX(k) + c.getY(k) + c.getZ(k), sh = (1 - 0.2 * smooth(0.5, 1, ny) * (y < 0.75 ? 1 : 0)) * (1 + 0.06 * smooth(0.6, 1, ny) * (y > 1.3 ? 1 : 0)), t = dust * (1 - smooth(0.12, top, y)) * (lum > 2.2 ? 0.3 : 1); c.setXYZ(k, lerp(c.getX(k) * sh, D.r, t), lerp(c.getY(k) * sh, D.g, t), lerp(c.getZ(k) * sh, D.b, t)); } }
  c.needsUpdate = true; return mesh;
}
const V = { od: 0x5a5e3a, odD: 0x444829, odL: 0x6a6e46, steel: 0x2a2c2b, tyre: 0x1e1e1f, canvas: 0x8d8559, canvasD: 0x6f6a45, wood: 0x76603f, seat: 0x4a3a28, lens: 0xfff2c8, red: 0x8a2a20 };
function moved(fn, to) { const k = campParts.pos.length, kt = thinParts.pos.length, kw = texParts.wood.pos.length, kb = texParts.block.pos.length; fn(); for (const [q, k0] of [[campParts.pos, k], [thinParts.pos, kt], [texParts.wood.pos, kw], [texParts.block.pos, kb]]) for (let i = k0; i < q.length; i += 3) { const t = to(q[i], q[i + 1], q[i + 2]); q[i] = t[0]; q[i + 1] = t[1]; q[i + 2] = t[2]; } }   /* the thin parts too (a tyre's tread, a hub's nuts): outside a moving piece they are kept on their own list, and were left behind at the middle of the map */   // build something at the origin, then carry it to where it belongs
function wheel(cx, cy, cz, R = 0.52, w = 0.34, ph = 0) {   // a chunky tyre on a dished hub; the axle runs across the vehicle
  // Evenly spaced lugs strobe: at phone frame rates they seem to crawl or run backwards. So the tread is fine and quiet,
  // and what catches the eye is on the hub: the valve and five nuts. Those can only be read turning the right way.
  const tyre = new THREE.LatheGeometry([[R * 0.58, -w / 2], [R * 0.9, -w / 2], [R, -w * 0.3], [R, w * 0.3], [R * 0.9, w / 2], [R * 0.58, w / 2]].map(q => new THREE.Vector2(q[0], q[1])), 18).rotateY(ph).rotateZ(Math.PI / 2);
  put(tyre, V.tyre, cx, cy, cz, 0, { lo: 0.85, hi: 1.2, jit: 0.1 });
  for (let i = 0; i < 24; i++) { const a = ph + i * Math.PI / 12; put(bx(w * 0.62, R * 0.035, R * 0.09), V.tyre, cx + (i % 2 ? 1 : -1) * w * 0.14, cy + Math.cos(a) * R * 1.0, cz + Math.sin(a) * R * 1.0, 0, { rx: a, lo: 1.12, hi: 1.12 }); }
  put(cyl(R * 0.6, R * 0.6, w * 0.82, 12).rotateZ(Math.PI / 2), V.odD, cx, cy, cz, 0, flat(0.95)); put(cyl(R * 0.36, R * 0.44, w * 1.02, 10).rotateZ(Math.PI / 2), V.od, cx, cy, cz, 0, flat(1.08)); put(cyl(R * 0.14, R * 0.14, w * 1.14, 6).rotateZ(Math.PI / 2), V.steel, cx, cy, cz, 0, flat(1.3));
  for (let i = 0; i < 5; i++) { const a = ph + i * Math.PI * 0.4; put(bx(w * 1.08, R * 0.09, R * 0.09), V.steel, cx, cy + Math.cos(a) * R * 0.27, cz + Math.sin(a) * R * 0.27, 0, { rx: a, lo: 1.5, hi: 1.5 }); }
  put(bx(w * 0.9, R * 0.1, R * 0.05), 0xb8b4a8, cx, cy + Math.cos(ph + 1.1) * R * 0.52, cz + Math.sin(ph + 1.1) * R * 0.52, 0, { rx: ph + 1.1, lo: 1.2, hi: 1.2 });   // valve
}
const TW = [[0.98, 2.3], [-0.98, 2.3], [0.99, -1.55], [-0.99, -1.55], [0.99, -2.75], [-0.99, -2.75]];   // where a truck's six wheels sit
function truckParts(covered, wheels = true) {   // a two-and-a-half-ton cargo truck, built facing +z around the middle of its chassis
  const P = (g, hex, x, y, z, o) => put(g, hex, x, y, z, 0, o), arc = (x, w, zc, yc, r, a0, a1, n, hex) => { for (let k = 0; k < n; k++) { const a = lerp(a0, a1, (k + 0.5) / n), L = r * (a1 - a0) / n * 1.06; put(bx(w, 0.045, L), hex, x, yc + r * Math.sin(a), zc + r * Math.cos(a), 0, { rx: Math.atan2(-Math.cos(a), -Math.sin(a)), lo: 0.92, hi: 1.08 }); } };
  for (const sd of [-1, 1]) P(cbox(0.14, 0.2, 6.1, 0.03), V.steel, sd * 0.42, 0.8, -0.55); for (const z of [2.3, -1.55, -2.75]) P(cyl(0.07, 0.07, 1.9, 6).rotateZ(Math.PI / 2), V.steel, 0, 0.52, z); P(cbox(0.5, 0.36, 0.5, 0.1), V.steel, 0, 0.5, -2.15);
  P(cbox(2.24, 0.2, 0.16, 0.05), V.odD, 0, 0.8, 3.3); for (const sd of [-1, 1]) { P(cbox(0.1, 0.16, 0.3, 0.03), V.steel, sd * 0.42, 0.8, 3.14); P(cbox(0.07, 0.13, 0.14, 0.03), V.steel, sd * 0.78, 0.86, 3.42); }   // bumper and tow hooks
  // bonnet: tapering to the nose, its top corners rolled over, louvres down each side
  const hood = (z, w, top) => [z, [[-w, 1.0], [w, 1.0], [w, top - 0.2], [w - 0.08, top - 0.06], [w - 0.24, top], [-(w - 0.24), top], [-(w - 0.08), top - 0.06], [-w, top - 0.2]]];
  P(loft([hood(1.6, 0.74, 1.84), hood(2.5, 0.68, 1.8), hood(3.02, 0.6, 1.72), hood(3.1, 0.55, 1.66)]), V.od, 0, 0, 0, { lo: 0.86, hi: 1.1 }); P(bx(0.03, 0.02, 1.4), V.odD, 0, 1.845, 2.32, flat(0.9));
  for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) P(bx(0.02, 0.26, 0.05), V.steel, sd * (0.735 - i * 0.012), 1.42, 1.86 + i * 0.2, flat(0.9));
  P(cbox(1.14, 0.7, 0.08, 0.05), V.odD, 0, 1.36, 3.11); for (let i = -4; i <= 4; i++) P(bx(0.045, 0.6, 0.05), V.steel, i * 0.118, 1.36, 3.15, flat(0.9));   // radiator and its brush guard
  for (const y of [1.12, 1.36, 1.6]) P(bx(1.5, 0.035, 0.035), V.odL, 0, y, 3.22); for (const sd of [-1, 1]) { P(bx(0.04, 0.62, 0.04), V.odL, sd * 0.74, 1.36, 3.22); P(bx(0.04, 0.04, 0.16), V.odL, sd * 0.74, 1.1, 3.14); }
  for (const sd of [-1, 1]) {
    arc(sd * 0.98, 0.46, 2.3, 0.52, 0.71, 0.55, 2.55, 6, V.od); P(bx(0.46, 0.045, 0.34), V.od, sd * 0.98, 0.78, 2.99, { rx: 1.05, lo: 0.9, hi: 1 }); P(bx(0.5, 0.045, 0.5), V.od, sd * 0.98, 0.97, 1.5, { lo: 0.95, hi: 1.05 }); P(cbox(0.46, 0.06, 1.4, 0.02), V.odD, sd * 1.0, 0.72, 0.72);   // wing over the front wheel, running board
    P(cyl(0.13, 0.11, 0.2, 9).rotateX(Math.PI / 2), V.od, sd * 0.82, 1.42, 3.0); P(cyl(0.105, 0.105, 0.03, 9).rotateX(Math.PI / 2), V.lens, sd * 0.82, 1.42, 3.11, flat(2.6)); P(cyl(0.035, 0.035, 0.26, 5), V.odD, sd * 0.82, 1.22, 3.0);   // headlamp
    P(cbox(0.06, 0.92, 1.44, 0.03), V.od, sd * 1.06, 1.44, 0.86, { lo: 0.84, hi: 1.08 }); P(bx(0.02, 0.86, 0.025), V.odD, sd * 1.095, 1.44, 1.5, flat(0.8)); P(bx(0.02, 0.86, 0.025), V.odD, sd * 1.095, 1.44, 0.22, flat(0.8)); P(bx(0.03, 0.035, 0.14), V.steel, sd * 1.1, 1.5, 0.4, flat(1.4));   // door, its shut lines and handle
    put(starGeo, 0xe6e2d2, sd * 1.097, 1.46, 0.86, sd * Math.PI / 2, flat(1));
    P(bx(0.07, 0.74, 0.07), V.od, sd * 1.05, 2.27, 1.58); P(bx(0.07, 0.74, 0.07), V.od, sd * 1.05, 2.27, 0.16);   // cab pillars
    P(bx(0.05, 0.3, 0.05), V.steel, sd * 1.16, 2.1, 1.72); P(cbox(0.05, 0.24, 0.14, 0.03), V.steel, sd * 1.2, 2.3, 1.72);   // wing mirror
  }
  P(cbox(2.06, 0.1, 1.44, 0.04), V.odD, 0, 0.99, 0.86); P(cbox(2.14, 0.92, 0.08, 0.03), V.od, 0, 1.44, 0.16); P(cbox(2.14, 0.5, 0.08, 0.03), V.od, 0, 1.24, 1.56, { lo: 0.86, hi: 1.05 });   // cab floor, back wall, scuttle
  P(cbox(1.86, 0.34, 0.5, 0.1), V.seat, 0, 1.42, 0.5); P(cbox(1.86, 0.5, 0.14, 0.06), V.seat, 0, 1.78, 0.28); put(new THREE.TorusGeometry(0.19, 0.022, 4, 10), V.steel, 0.48, 1.92, 1.12, 0, { rx: -0.9, lo: 1, hi: 1 }); P(cyl(0.02, 0.02, 0.5, 5), V.steel, 0.48, 1.74, 1.3, { rx: 0.7 });
  P(cbox(2.14, 0.62, 0.05, 0.02), V.od, 0, 2.2, 0.16); P(bx(2.14, 0.07, 0.07), V.od, 0, 2.6, 1.6); P(bx(0.06, 0.66, 0.06), V.od, 0, 2.27, 1.6); for (const sd of [-1, 1]) P(bx(0.9, 0.6, 0.02), 0x303133, sd * 0.5, 2.27, 1.6, flat(1.15));   // windscreen in two panes
  P(loft([[0.1, [[-1.1, 2.6], [1.1, 2.6], [1.1, 2.68], [0.7, 2.76], [-0.7, 2.76], [-1.1, 2.68]]], [0.9, [[-1.1, 2.62], [1.1, 2.62], [1.1, 2.7], [0.7, 2.74], [-0.7, 2.74], [-1.1, 2.7]]], [1.68, [[-1.1, 2.6], [1.1, 2.6], [1.1, 2.68], [0.7, 2.75], [-0.7, 2.75], [-1.1, 2.68]]]]), V.canvas, 0, 0, 0, { lo: 0.86, hi: 1.08 });   // canvas cab top
  moved(() => wheel(0, 0, 0, 0.5, 0.3, 0.6), (x, y, z) => [-0.5 + z, y + 1.6, -0.09 + x]);   // the spare, carried upright behind the cab
  // cargo body: steel floor and sides, slatted wooden racks, a tailgate
  P(cbox(2.34, 0.12, 3.8, 0.03), V.odD, 0, 1.1, -2.2); for (let i = 0; i < 5; i++) P(bx(2.2, 0.1, 0.1), V.steel, 0, 1.0, -0.6 - i * 0.8, flat(0.8));
  for (const sd of [-1, 1]) { P(cbox(0.07, 0.5, 3.8, 0.02), V.od, sd * 1.15, 1.4, -2.2, { lo: 0.86, hi: 1.06 }); for (const y of [1.83, 2.06]) P(bx(0.035, 0.13, 3.76), V.wood, sd * 1.15, y, -2.2, { lo: 0.9, hi: 1.1 }); for (let i = 0; i < 5; i++) P(bx(0.06, 0.56, 0.09), V.odD, sd * 1.17, 1.9, -0.42 - i * 0.89); P(cbox(0.36, 0.5, 0.05, 0.02), V.steel, sd * 0.99, 0.82, -3.42); }
  P(cbox(2.34, 0.5, 0.07, 0.02), V.od, 0, 1.4, -0.33); P(cbox(2.34, 0.5, 0.07, 0.02), V.od, 0, 1.4, -4.07, { lo: 0.86, hi: 1.06 }); for (const sd of [-1, 1]) { P(bx(0.03, 0.42, 0.02), V.odD, sd * 0.5, 1.4, -4.11, flat(0.85)); P(bx(0.08, 0.08, 0.03), V.red, sd * 0.95, 0.94, -4.1, flat(1.4)); P(cbox(0.22, 0.14, 0.14, 0.03), V.steel, sd * 0.6, 0.84, -4.05); }
  if (covered) {   // the tilt: canvas pulled over five bows, sagging a little between them, laced down along the sides
    const bow = (z, sag) => [z, [[-1.19, 1.62], [1.19, 1.62], [1.2 - sag, 2.24], [1.0 - sag, 2.62 - sag], [0.5, 2.83 - sag * 1.6], [-0.5, 2.83 - sag * 1.6], [-(1.0 - sag), 2.62 - sag], [-(1.2 - sag), 2.24]]], rings = [];
    for (let i = 0; i <= 8; i++) rings.push(bow(-4.1 + i * 0.4725, i % 2 ? 0.035 : 0)); P(loft(rings), V.canvas, 0, 0, 0, { lo: 0.8, hi: 1.1, jit: 0.13 });
    for (const sd of [-1, 1]) for (let i = 0; i < 8; i++) P(bx(0.02, 0.2, 0.03), V.canvasD, sd * 1.205, 1.72, -3.86 + i * 0.47, flat(0.8)); P(bx(0.04, 1.05, 0.02), V.canvasD, 0, 2.2, -4.115, flat(0.75)); P(bx(1.7, 0.12, 0.05), V.canvasD, 0, 2.72, -4.12, flat(0.9));
  } else {   // open: the bare bows, and stores riding in the back
    for (let i = 0; i < 3; i++) { const z = -0.6 - i * 1.6; for (const sd of [-1, 1]) { P(bx(0.05, 0.5, 0.05), V.odD, sd * 1.17, 2.38, z); put(bx(0.4, 0.05, 0.05), V.odD, sd * 1.01, 2.74, z, 0, { rz: -sd * 0.68, lo: 1, hi: 1 }); } P(bx(1.74, 0.05, 0.05), V.odD, 0, 2.86, z); }
    crate(-0.5, 1.56, -1.2, 0.1, 1); crate(0.55, 1.56, -1.5, -0.15, 0); crate(0.0, 1.56, -2.9, 1.5, 1); drum(-0.6, 1.16, -3.4); drum(0.2, 1.16, -3.5);
  }
  if (wheels) for (const [x, z] of TW) wheel(x, 0.52, z, 0.52, z < 0 ? 0.4 : 0.34, x * 3 + z);
}
function truck(covered, wheels = true) { const m = weather(piece(() => truckParts(covered, wheels))); return m; }
function crate(x, y, z, r = 0, kind = 0) {   // a packing case made of boards: cleated corners, a rope handle each end, a stencilled band
  const c = Math.cos(r), s = Math.sin(r), W = kind ? 0x5d6340 : 0xa0845a, D = kind ? 0x474c30 : 0x7c6443, P = (g, hex, lx, ly, lz, o) => put(g, hex, x + lx * c + lz * s, y + ly, z - lx * s + lz * c, r, o);
  P(bx(1.1, 0.76, 0.76), D, 0, 0, 0, flat(0.8));
  for (let i = 0; i < 3; i++) { for (const sd of [-1, 1]) { P(bx(1.12, 0.235, 0.03), W, 0, -0.255 + i * 0.255, sd * 0.385, { lo: 0.9, hi: 1.08, jit: 0.16 }); P(bx(0.03, 0.235, 0.76), W, sd * 0.56, -0.255 + i * 0.255, 0, { lo: 0.9, hi: 1.08, jit: 0.16 }); } P(bx(1.14, 0.03, 0.245), W, 0, 0.39, -0.26 + i * 0.26, { lo: 1.02, hi: 1.1, jit: 0.16 }); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) P(bx(0.09, 0.8, 0.05), D, sx * 0.515, 0, sz * 0.405, flat(1.05)); for (const sd of [-1, 1]) { P(bx(0.03, 0.05, 0.26), 0x2e2a22, sd * 0.585, 0.08, 0, flat(1)); P(bx(0.4, 0.1, 0.012), kind ? 0xd8d2b8 : 0x2e2a22, -0.2, 0.02, sd * 0.402, flat(1)); }
}
function drum(x, y, z, hex = V.od) {   // a fuel drum: two rolled hoops, a rim top and bottom, a bung in the lid
  put(cyl(0.285, 0.285, 0.86, 10), hex, x, y + 0.44, z, 0, { lo: 0.78, hi: 1.08 }); for (const h of [0.3, 0.6]) put(cyl(0.3, 0.3, 0.045, 10), hex, x, y + h, z, 0, flat(1.15)); for (const h of [0.02, 0.86]) put(cyl(0.298, 0.298, 0.04, 10), hex, x, y + h, z, 0, flat(0.8));
  put(cyl(0.26, 0.26, 0.02, 10), hex, x, y + 0.85, z, 0, flat(0.9)); put(cyl(0.035, 0.035, 0.03, 6), V.steel, x + 0.15, y + 0.875, z + 0.05, 0, flat(1.4));
}
const bq = new THREE.Quaternion(), bzAxis = new THREE.Vector3(0, 0, 1), bdir = new THREE.Vector3();
function beam(ax, ay, az, ex, ey, ez, t, hex, o) { bdir.set(ex - ax, ey - ay, ez - az); const L = bdir.length(); put(new THREE.BoxGeometry(t, t, L).applyQuaternion(bq.setFromUnitVectors(bzAxis, bdir.normalize())), hex, (ax + ex) / 2, (ay + ey) / 2, (az + ez) / 2, 0, o || flat(1)); }   // a rope, pole or seam from one point to another
const PILLOW = new THREE.IcosahedronGeometry(1, 1).scale(0.25, 0.07, 0.155), HELMET = new THREE.SphereGeometry(0.15, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.86, 1.14);
function bedding(cx, y, cz, e, o = {}) {   // a made bed on a surface at height y: wool blanket hanging over the sides, the sheet turned back over it, a soft pillow
  const B = o.col || 0x5f6440;
  put(cbox(0.8, 0.06, 1.22, 0.022), B, cx, y + 0.03, cz + e * 0.33, 0, { lo: 0.9, hi: 1.08, jit: 0.14 }); for (const sd of [-1, 1]) put(bx(0.022, 0.15, 1.22), B, cx + sd * 0.405, y - 0.035, cz + e * 0.33, 0, { lo: 0.76, hi: 0.96 });
  put(bx(0.81, 0.012, 0.05), 0x444a2e, cx, y + 0.062, cz + e * 0.78, 0, flat(1)); put(cbox(0.82, 0.05, 0.18, 0.02), 0xdcd6c2, cx, y + 0.048, cz - e * 0.31, 0, { lo: 0.9, hi: 1.02 });
  put(PILLOW, 0xe9e4d2, cx, y + 0.075, cz - e * 0.7, e * 0.07, { lo: 0.82, hi: 1.05, jit: 0.07 });
  if (o.red) put(cbox(0.83, 0.066, 0.2, 0.02), 0x8a2f26, cx, y + 0.031, cz + e * 0.62, 0, flat(1));
}
function locker(x, y, z, ry = 0) {   // a footlocker: a plain wooden box with a lid, iron straps, a brass hasp, a rope handle each end, the owner's card on the front
  const c = Math.cos(ry), s = Math.sin(ry), P = (g, hex, lx, ly, lz, o) => put(g, hex, x + lx * c + lz * s, y + ly, z - lx * s + lz * c, ry, o);
  P(cbox(0.78, 0.28, 0.42, 0.02), 0x8b6f48, 0, 0.14, 0, { lo: 0.8, hi: 1.06 }); P(cbox(0.8, 0.085, 0.44, 0.022), 0x9a7c52, 0, 0.325, 0, { lo: 0.95, hi: 1.1 }); P(bx(0.79, 0.012, 0.43), 0x3a2c1c, 0, 0.281, 0, flat(1));
  for (const ly of [0.095, 0.19]) P(bx(0.785, 0.008, 0.425), 0x5e4a2f, 0, ly, 0, flat(1));   // the joins between its boards
  for (const sx of [-0.26, 0.26]) { P(bx(0.05, 0.375, 0.45), 0x2f3326, sx, 0.186, 0, flat(1)); P(bx(0.05, 0.012, 0.45), 0x2f3326, sx, 0.372, 0, flat(1.2)); }
  P(bx(0.07, 0.09, 0.02), 0xb9a467, 0, 0.27, -0.222, flat(1.1)); P(bx(0.07, 0.09, 0.02), 0xb9a467, 0, 0.27, 0.222, flat(1.1)); for (const sd of [-1, 1]) P(bx(0.02, 0.035, 0.2), 0x2a261e, sd * 0.4, 0.2, 0, flat(1));
  P(bx(0.3, 0.07, 0.008), 0xd8d2b8, -0.02, 0.13, -0.213, flat(1)); P(bx(0.3, 0.07, 0.008), 0xd8d2b8, 0.02, 0.13, 0.213, flat(1));
}
function cot(cx, cz, e, y0, kind, ax = 1) {   // a folding camp cot: canvas slung between two rails on crossed legs
  for (const sd of [-1, 1]) put(cyl(0.024, 0.024, 1.98, 6).rotateX(Math.PI / 2), C.wood, cx + sd * 0.36, y0 + 0.4, cz); for (const lz of [-0.82, 0, 0.82]) for (const r of [0.52, -0.52]) put(bx(0.84, 0.035, 0.04), C.wood, cx, y0 + 0.21, cz + lz + (r > 0 ? 0.025 : -0.025), 0, { rz: r });
  put(loft([[-0.97, [[-0.36, 0.01], [-0.17, -0.04], [0.17, -0.04], [0.36, 0.01], [0.36, 0.035], [0.17, -0.012], [-0.17, -0.012], [-0.36, 0.035]]], [0.97, [[-0.36, 0.01], [-0.17, -0.04], [0.17, -0.04], [0.36, 0.01], [0.36, 0.035], [0.17, -0.012], [-0.17, -0.012], [-0.36, 0.035]]]]), 0x7c7a52, cx, y0 + 0.4, cz, 0, { lo: 0.86, hi: 1.02, jit: 0.1 });
  const top = y0 + 0.415;
  if (kind === 3) {   // stripped for inspection: blanket rolled at the foot, pillow squared away
    put(cyl(0.105, 0.105, 0.7, 9).rotateZ(Math.PI / 2), 0x5f6440, cx, top + 0.09, cz + e * 0.72, 0, { lo: 0.85, hi: 1.08, jit: 0.14 }); for (const sx of [-0.2, 0.2]) put(cyl(0.11, 0.11, 0.03, 9).rotateZ(Math.PI / 2), 0xb3a473, cx + sx, top + 0.09, cz + e * 0.72, 0, flat(1));
    put(PILLOW, 0xe9e4d2, cx, top + 0.05, cz - e * 0.7, -e * 0.1, { lo: 0.82, hi: 1.05, jit: 0.07 }); put(cbox(0.34, 0.07, 0.26, 0.02), UNI.jacket, cx + 0.05, top + 0.02, cz - e * 0.1, 0.2, { lo: 0.95, hi: 1.08 });
  } else bedding(cx, top - 0.005, cz, e);
  const fx = cx + ax * 0.6; if (kind !== 3) beds.push({ x: cx, y: top - 0.005, z: cz, e });
  if (kind === 1) { put(HELMET, UNI.helmet, fx, y0 + 0.012, cz - e * 0.72, 0.4, { lo: 0.8, hi: 1.25 }); put(cyl(0.168, 0.172, 0.014, 10), UNI.helmet, fx, y0 + 0.017, cz - e * 0.72, 0, flat(0.8)); }
  if (kind === 2) { const pz = cz + e * 0.72; put(cbox(0.34, 0.3, 0.2, 0.05), UNI.pack, fx, y0 + 0.16, pz, 0.25, { lo: 0.8, hi: 1.08 }); put(cbox(0.3, 0.13, 0.21, 0.04), 0x55552f, fx, y0 + 0.26, pz, 0.25, flat(1)); for (const sx of [-0.07, 0.07]) put(bx(0.035, 0.24, 0.215), UNI.web, fx + sx, y0 + 0.16, pz, 0.25, flat(1)); }
  for (const sx of [-0.09, 0.08]) { put(cbox(0.1, 0.09, 0.28, 0.03), UNI.boots, cx + sx - 0.1, y0 + 0.045, cz + e * 0.55, 0.12 * (sx > 0 ? 1 : -0.4), { lo: 0.8, hi: 1.1 }); put(cbox(0.09, 0.2, 0.11, 0.03), UNI.boots, cx + sx - 0.1, y0 + 0.14, cz + e * 0.55 + 0.08, 0, { lo: 0.9, hi: 1.15 }); }   // boots squared away underneath
  addBox(cx - 0.38, cx + 0.38, cz - 0.98, cz + 0.98);
}
function furnishTent(x, z, a, h, top) {
  const y0 = 0.066, CD = 0x8a8060; plankFloors.push([x - a + 0.04, x + a - 0.04, z - a + 0.04, z + a - 0.04, y0]);
  // the canvas: a doubled band under the eave, seams up the four hips, guy ropes out to pegs
  for (const sd of [-1, 1]) { put(bx(2 * a + 0.12, 0.11, 0.07), CD, x, h - 0.03, z + sd * a, 0, flat(1)); put(bx(0.07, 0.11, 2 * a + 0.12), CD, x + sd * a, h - 0.03, z, 0, flat(1)); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { beam(x + sx * a * 1.04, h + 0.02, z + sz * a * 1.04, x, top + 0.02, z, 0.05, CD); beam(x + sx * a, h, z + sz * a, x + sx * (a + 1.15), 0.05, z + sz * (a + 1.15), 0.022, 0xcfc6a8); put(cyl(0.03, 0.02, 0.3, 5), C.wood, x + sx * (a + 1.15), 0.12, z + sz * (a + 1.15), 0, { rx: sz * 0.3, rz: -sx * 0.3 }); }
  for (const sd of [-1, 1]) for (const t of [-1.1, 1.1]) { beam(x + sd * a, h, z + t, x + sd * (a + 1.25), 0.05, z + t, 0.022, 0xcfc6a8); put(cyl(0.03, 0.02, 0.3, 5), C.wood, x + sd * (a + 1.25), 0.12, z + t, 0, { rz: -sd * 0.3 }); }
  put(cyl(0.09, 0.09, 0.05, 8), CD, x, top + 0.03, z);
  // four cots, each kept a little differently; a footlocker for every man
  let k = (x * 3 + z | 0) & 3; for (const sd of [-1, 1]) for (const e of [-1, 1]) { const n0 = beds.length; cot(x + sd * 1.82, z + e * 1.08, e, y0, k++ & 3, -sd); if (beds.length > n0) Object.assign(beds[n0], { tent: true, tx: x, tz: z }); }
  for (const sd of [-1, 1]) { locker(x + sd * 0.6, y0, z + a - 0.34); locker(x + sd * 1.22, y0, z - 1.0, Math.PI / 2); addBox(x + sd * 1.22 - 0.22, x + sd * 1.22 + 0.22, z - 1.4, z - 0.6); } addBox(x - 1.0, x + 1.0, z + a - 0.58, z + a);
  // a cone stove with its pipe out through the roof
  { const sx = x + 0.04, sz = z + 1.02, I = 0x2b2a28; put(cyl(0.1, 0.25, 0.56, 10), I, sx, y0 + 0.3, sz, 0, { lo: 0.8, hi: 1.2 }); put(cyl(0.27, 0.27, 0.03, 10), I, sx, y0 + 0.02, sz, 0, flat(0.8)); put(cbox(0.13, 0.13, 0.03, 0.02), 0x1a1917, sx, y0 + 0.2, sz - 0.2, 0, { rx: -0.27, lo: 1, hi: 1 }); put(cyl(0.05, 0.05, 2.75, 7), I, sx, y0 + 1.95, sz, 0, { lo: 0.9, hi: 1.3 }); put(new THREE.ConeGeometry(0.11, 0.1, 7), I, sx, y0 + 3.37, sz, 0, flat(1)); for (let i = 0; i < 3; i++) put(cyl(0.035, 0.04, 0.34, 5).rotateZ(Math.PI / 2), C.wood, sx + 0.42, y0 + 0.04 + i * 0.075, sz + 0.1 - i * 0.03, 0.3 + i, { lo: 0.9, hi: 1.1 }); addBox(sx - 0.24, sx + 0.24, sz - 0.24, sz + 0.24); }
  // a wash stand: enamel basin, a jug, a towel over the rail
  { const wx = x - 1.12, wz = z + 0.42; for (const px of [-0.17, 0.17]) for (const pz of [-0.17, 0.17]) put(bx(0.035, 0.74, 0.035), C.wood, wx + px, y0 + 0.37, wz + pz); put(cbox(0.44, 0.04, 0.44, 0.012), C.wood, wx, y0 + 0.76, wz, 0, flat(1.05)); put(bx(0.38, 0.03, 0.03), C.wood, wx, y0 + 0.3, wz - 0.17);
    put(cyl(0.16, 0.11, 0.08, 10), 0xe8e6de, wx - 0.02, y0 + 0.82, wz, 0, { lo: 0.85, hi: 1.05 }); put(cyl(0.135, 0.135, 0.01, 10), 0x8fa6b0, wx - 0.02, y0 + 0.855, wz, 0, flat(1)); put(cyl(0.05, 0.07, 0.2, 8), 0xe8e6de, wx + 0.14, y0 + 0.88, wz + 0.13, 0, { lo: 0.85, hi: 1.05 }); put(bx(0.26, 0.34, 0.02), 0xd9d4c4, wx, y0 + 0.5, wz - 0.19, 0, { lo: 0.88, hi: 1 }); addBox(wx - 0.22, wx + 0.22, wz - 0.22, wz + 0.22); }
  // a line strung from the pole to the back corner, with a shirt and a towel drying on it
  { const ex = x - a + 0.12, ez = z + a - 0.12, ry = Math.atan2(-(ez - z), ex - x); beam(x, 2.12, z, ex, 1.8, ez, 0.014, 0xcfc6a8); for (const [t, w, hh, col] of [[0.5, 0.5, 0.58, UNI.jacket], [0.72, 0.3, 0.5, 0xd9d4c4]]) { const px = lerp(x, ex, t), pz = lerp(z, ez, t), py = lerp(2.12, 1.8, t); put(bx(w, hh, 0.02), col, px, py - hh / 2, pz, ry, { lo: 0.85, hi: 1.02, jit: 0.12 }); if (w > 0.4) for (const sd of [-1, 1]) put(bx(0.2, 0.14, 0.022), col, px + Math.cos(ry) * sd * 0.33, py - 0.09, pz - Math.sin(ry) * sd * 0.33, ry, { rz: -sd * 0.5, lo: 0.9, hi: 1 }); } }
}
