// ---------- where the camp sleeps and eats ----------
const beds = [], sleepers = { all: null, mates: [], spots: [] }, MESS = { x: 64, z: 10, tables: [58.6, 62.6, 66.6], z0: 7.5, seat0: 8.1, cx: 70.2, north: 6.4, smoke: [71.7, 5.4, 8.4] };
// A sleeping man's head: round and smooth like the soldiers', with his own face painted on it, eyes shut. It is collected by look, since each look has its own sheet of paint.
const sleepHeads = {};
function sleepHead(key, hx, hy, hz, e, side) {
  const H = sleepHeads[key] || (sleepHeads[key] = { pos: [], nor: [], uv: [] }), R = SLEEP_R, vmap = v => { const P = [[0, 0], [0.3, 0.2], [0.5, 0.5], [0.75, 0.8], [1, 1]]; let i = 0; while (i < 3 && v > P[i + 1][0]) i++; return P[i][1] + (P[i + 1][1] - P[i][1]) * (v - P[i][0]) / (P[i + 1][0] - P[i][0]); };
  const geo = new THREE.SphereGeometry(1, 14, 10, -Math.PI / 2).scale(0.098, 0.128, 0.112).toNonIndexed(), q = geo.attributes, add = (g2) => { if (e < 0) g2.rotateY(Math.PI); g2.rotateX(e > 0 ? -Math.PI / 2 : Math.PI / 2).rotateZ(side * 0.5).translate(hx, hy, hz); for (let i = 0; i < g2.attributes.position.count; i++) { H.pos.push(g2.attributes.position.getX(i), g2.attributes.position.getY(i), g2.attributes.position.getZ(i)); H.nor.push(g2.attributes.normal.getX(i), g2.attributes.normal.getY(i), g2.attributes.normal.getZ(i)); const u = clamp(g2.attributes.uv.getX(i), 0.02, 0.98), v = clamp(g2.attributes.uv.getY(i), 0.02, 0.98); H.uv.push((R[0] + u * R[2]) / 1024, 1 - (R[1] + (1 - v) * R[3]) / 1024); } };
  for (let i = 0; i < q.uv.count; i++) q.uv.setY(i, vmap(q.uv.getY(i)));
  add(geo);
  const nose = new THREE.BufferGeometry(), T = [0, 0.03, 0.107], L = [-0.017, -0.024, 0.104], Rr = [0.017, -0.024, 0.104], P = [0, -0.014, 0.137], tT = [0.5, 0.56], tL = [0.455, 0.33], tR = [0.545, 0.33], tP = [0.5, 0.4];   // the nose stands up from the face
  nose.setAttribute('position', new THREE.Float32BufferAttribute([...T, ...L, ...P, ...T, ...P, ...Rr, ...L, ...Rr, ...P], 3)); nose.setAttribute('uv', new THREE.Float32BufferAttribute([...tT, ...tL, ...tP, ...tT, ...tP, ...tR, ...tL, ...tR, ...tP], 2)); nose.computeVertexNormals(); add(nose);
}
function sleepHeadMeshes(parent) {   // turn the heads collected so far into one object per look, under `parent`
  for (const key of Object.keys(sleepHeads)) { const H = sleepHeads[key]; if (!H.pos.length || !SKINS[key]) continue; const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.Float32BufferAttribute(H.pos, 3)); g2.setAttribute('normal', new THREE.Float32BufferAttribute(H.nor, 3)); g2.setAttribute('uv', new THREE.Float32BufferAttribute(H.uv, 2)); const m = new THREE.Mesh(g2, SKINS[key]); m.castShadow = false; m.receiveShadow = true; parent.add(m); delete sleepHeads[key]; }
}
function sleeper(b, i, key) {   // a man asleep under his blanket: a long shape, and his head on the pillow
  const e = b.e, ry = e > 0 ? 0 : Math.PI, side = (i * 5 + 1) % 3 - 1;
  const R = (z, w, h, dx = 0) => [z, [[dx - w, 0], [dx - w * 0.88, h * 0.6], [dx - w * 0.45, h], [dx + w * 0.45, h], [dx + w * 0.88, h * 0.6], [dx + w, 0]]];
  put(loft([R(-0.57, 0.19, 0.09), R(-0.48, 0.27, 0.19), R(-0.24, 0.265, 0.21, side * 0.02), R(0.06, 0.23, 0.19, side * 0.05), R(0.38, 0.2, 0.15 + Math.abs(side) * 0.06, side * 0.09), R(0.72, 0.16, 0.12, side * 0.05), R(0.9, 0.13, 0.17), R(0.97, 0.1, 0.05)]), 0x5a5f3c, b.x, b.y + 0.035, b.z, ry, { lo: 0.82, hi: 1.1, jit: 0.14 });
  sleepHead(key, b.x - e * side * 0.03, b.y + 0.205, b.z - e * 0.71, e, side);
}
function buildSleepers(nMates) {   // the platoon's own cots fill one by one as the men turn in; the rest of the company is simply asleep at lights out
  sleepers.spots = beds.filter(b => b.tent).slice(0, nMates);
  sleepers.spots.forEach((b, i) => { b.mate = i; const m = piece(() => sleeper(b, i, mates[i].key)); sleepHeadMeshes(m); m.visible = false; m.castShadow = false; scene.add(m); sleepers.mates.push(m); });
  let i = 0; const pool = OD.filter(k => SKINS[k]); sleepers.all = piece(() => { for (const b of beds) if (b.mate === undefined && hash(++i, 77) > 0.12) sleeper(b, i + 20, pool[(i * 7 + 3) % pool.length]); }); sleepHeadMeshes(sleepers.all);   // the rest of the company borrow faces already painted for men in the camp sleepers.all.visible = false; sleepers.all.castShadow = false; scene.add(sleepers.all);
}
function buildMess() {   // the company mess: a long canvas fly on posts, open on every side; three tables, a serving line, the cooks' range
  const { x, z } = MESS, L = 17, W = 8.4, H = 2.5, x0 = x - L / 2, CD = 0x8a8060, TIN = 0xb8b4a8, IRON = 0x2b2a28;
  for (let i = 0; i <= 4; i++) { const px = x0 + i * L / 4;
    for (const sd of [-1, 1]) { const pz = z + sd * W / 2; put(cyl(0.08, 0.1, H, 6), C.wood, px, H / 2, pz); addBox(px - 0.12, px + 0.12, pz - 0.12, pz + 0.12); }
    put(bx(0.1, 0.12, W), C.wood, px, H, z); put(bx(0.08, 1.4, 0.08), C.wood, px, H + 0.7, z); for (const sd of [-1, 1]) beam(px, H, z + sd * W * 0.3, px, H + 0.98, z + sd * 0.08, 0.06, C.wood); }
  put(bx(L + 0.3, 0.1, 0.1), C.wood, x, H + 1.4, z); for (const sd of [-1, 1]) put(bx(L + 0.3, 0.1, 0.1), C.wood, x, H, z + sd * W / 2);
  { const run = W / 2 + 0.55, sl = Math.hypot(run, 1.4), ang = Math.atan2(1.4, run);   // the fly: two slopes of canvas with a doubled edge, roped out to pegs
    for (const sd of [-1, 1]) { put(bx(L + 1, 0.05, sl), CD, x, H + 0.76, z + sd * run / 2, 0, { rx: sd * ang, lo: 0.94, hi: 1.14, jit: 0.1 }); put(bx(L + 1.04, 0.2, 0.05), 0x7a7155, x, H - 0.06, z + sd * (run + 0.01), 0, flat(1));
      for (let i = 0; i <= 4; i++) { const px = x0 - 0.5 + i * (L + 1) / 4; beam(px, H, z + sd * run, px, 0.05, z + sd * (run + 1.5), 0.022, 0xcfc6a8); put(cyl(0.03, 0.02, 0.3, 5), C.wood, px, 0.12, z + sd * (run + 1.5), 0, { rx: sd * 0.3 }); } } }
  for (const tx of MESS.tables) {   // trestle tables and benches, laid for a platoon
    put(cbox(0.82, 0.06, 5.0, 0.015), C.wood, tx, 0.76, z, 0, { lo: 0.95, hi: 1.1 }); for (const tz of [-2, 0, 2]) { put(bx(0.7, 0.06, 0.07), C.wallD, tx, 0.7, z + tz); for (const sd of [-1, 1]) put(bx(0.07, 0.74, 0.07), C.wallD, tx + sd * 0.3, 0.37, z + tz, 0, { rz: sd * 0.14 }); }
    for (const sd of [-1, 1]) { put(cbox(0.27, 0.05, 5.0, 0.012), C.wood, tx + sd * 0.72, 0.45, z, 0, { lo: 0.95, hi: 1.08 }); for (const tz of [-2.1, 0, 2.1]) put(bx(0.22, 0.43, 0.06), C.wallD, tx + sd * 0.72, 0.215, z + tz); }
    for (let j = 0; j < 3; j++) for (const sd of [-1, 1]) { const pz = MESS.seat0 + j * 1.9, px = tx + sd * 0.2; put(cyl(0.11, 0.09, 0.02, 9), TIN, px, 0.8, pz, 0, { lo: 0.85, hi: 1.15 }); put(cyl(0.036, 0.032, 0.075, 7), TIN, px + sd * 0.02, 0.83, pz + 0.19, 0, { lo: 0.8, hi: 1.2 }); }
    put(cyl(0.07, 0.085, 0.2, 8), TIN, tx, 0.89, z + 0.95, 0, { lo: 0.8, hi: 1.2 }); put(cyl(0.07, 0.085, 0.2, 8), TIN, tx, 0.89, z - 0.95, 0, { lo: 0.8, hi: 1.2 });
    addBox(tx - 0.86, tx + 0.86, z - 2.5, z + 2.5); }
  { const cx = MESS.cx;   // the serving line
    put(cbox(0.72, 0.06, 5.6, 0.015), C.wood, cx, 0.92, z, 0, { lo: 0.95, hi: 1.1 }); put(bx(0.05, 0.88, 5.5), C.wallD, cx - 0.3, 0.45, z, 0, { lo: 0.8, hi: 1 }); for (const tz of [-2.6, 0, 2.6]) put(bx(0.6, 0.88, 0.07), C.wallD, cx, 0.45, z + tz);
    [[-1.9, 0xb98f55], [-1.1, 0xe6dcc0], [-0.3, 0x7d6a3a]].forEach(([tz, food]) => { put(cyl(0.27, 0.25, 0.34, 10), IRON, cx, 1.12, z + tz, 0, { lo: 0.8, hi: 1.3 }); put(cyl(0.24, 0.24, 0.02, 10), food, cx, 1.27, z + tz, 0, flat(1)); beam(cx + 0.05, 1.28, z + tz + 0.05, cx + 0.3, 1.5, z + tz + 0.22, 0.025, TIN); });
    put(cyl(0.17, 0.17, 0.46, 10), TIN, cx, 1.18, z + 0.75, 0, { lo: 0.8, hi: 1.2 }); put(cyl(0.19, 0.19, 0.03, 10), TIN, cx, 1.42, z + 0.75); put(bx(0.1, 0.03, 0.03), IRON, cx - 0.2, 1.05, z + 0.75);   // coffee
    for (let i = 0; i < 5; i++) put(new THREE.CapsuleGeometry(0.075, 0.2, 2, 6).rotateX(Math.PI / 2), 0x9a6a3a, cx + (i % 2) * 0.16 - 0.08, 1.03 + (i > 3 ? 0.12 : 0), z + 1.5 + (i >> 1) * 0.2, 0.2 * i, { lo: 0.8, hi: 1.15 });   // bread
    for (let i = 0; i < 6; i++) put(cbox(0.3, 0.022, 0.22, 0.008), TIN, cx - 0.02, 0.965 + i * 0.024, z + 2.35, 0.04 * (i % 3), { lo: 0.85, hi: 1.15 });   // mess trays
    addBox(cx - 0.4, cx + 0.4, z - 2.85, z + 2.85); }
  { const [sx, , sz] = MESS.smoke;   // the field range, with its pipe up through the fly
    put(cbox(0.95, 0.82, 1.7, 0.04), IRON, sx, 0.41, sz + 0.5, 0, { lo: 0.75, hi: 1.25 }); put(bx(0.28, 0.2, 0.03), 0xff9a3c, sx - 0.485, 0.3, sz + 0.9, Math.PI / 2, flat(2.4)); put(cyl(0.3, 0.28, 0.4, 10), IRON, sx, 1.02, sz + 0.95, 0, { lo: 0.8, hi: 1.3 }); put(cyl(0.22, 0.2, 0.26, 10), TIN, sx, 0.95, sz + 0.25, 0, { lo: 0.8, hi: 1.2 });
    put(cyl(0.07, 0.07, 4.4, 7), IRON, sx, 3.0, sz - 0.2, 0, { lo: 0.9, hi: 1.3 }); put(new THREE.ConeGeometry(0.15, 0.12, 7), IRON, sx, 5.26, sz - 0.2, 0, flat(1)); addBox(sx - 0.5, sx + 0.5, sz - 0.4, sz + 1.4);
    crate(sx - 0.1, 0.4, z + 2.1, 0.1, 1); crate(sx + 0.1, 0.4, z + 3.3, -0.1, 0); for (let i = 0; i < 3; i++) put(new THREE.CapsuleGeometry(0.2, 0.42, 2, 6).rotateZ(Math.PI / 2), 0xcdbf9a, sx + 0.05 * i, 0.98 + i * 0.3, z + 2.1 + (i % 2) * 0.12, 0.3 * i, { lo: 0.8, hi: 1.05 });   // flour and potatoes
    addBox(sx - 0.7, sx + 0.7, z + 1.6, z + 3.8); }
  for (let i = 0; i < 3; i++) drum(x0 + 0.9 + i * 0.8, 0, z - W / 2 - 1.3, V.od); addBox(x0 + 0.5, x0 + 2.9, z - W / 2 - 1.7, z - W / 2 - 0.9);   // wash cans for the mess kits
  { const sx = x0 - 1.4, sz = z + 3.2, yaw = -Math.PI / 2; put(bx(0.1, 1.9, 0.1), C.wood, sx, 0.95, sz, yaw); put(bx(1.66, 0.46, 0.05), C.wallD, sx, 1.75, sz, yaw); const m = textPlane('COMPANY MESS'); m.position.set(sx + Math.sin(yaw) * 0.032, 1.75, sz + Math.cos(yaw) * 0.032); m.rotation.y = yaw; scene.add(m); }
}
let wheelMesh = null; const wm = new THREE.Matrix4(), wq = new THREE.Quaternion(), we = new THREE.Euler();
function buildVehicles() {
  for (const [x, z, c] of [[-84, 41, true], [-90, 41, true], [-96, 41, false]]) { const t = truck(c); t.position.set(x, 0, z); t.rotation.y = Math.PI; scene.add(t); addBox(x - 1.25, x + 1.25, z - 3.5, z + 4.3); }
  for (const [dir, x, v, cov] of (LOW ? [[1, -250, 5.6, true], [-1, 140, 6.0, true]] : [[1, -250, 5.6, true], [1, 30, 5.0, false], [-1, 140, 6.0, true], [-1, -120, 5.3, true]])) { const g = truck(cov, false); g.rotation.order = 'YXZ'; g.rotation.y = dir * Math.PI / 2; scene.add(g); movers.push({ g, dir, x, vmax: v, v, wait: 0, roll: 0 }); }
  // the wheels of the trucks on the road turn: one shared wheel, drawn once for every axle end
  const w = piece(() => wheel(0, 0, 0, 0.52, 0.36)); wheelMesh = new THREE.InstancedMesh(w.geometry, campMat, movers.length * 6); wheelMesh.castShadow = wheelMesh.receiveShadow = true; wheelMesh.frustumCulled = false; scene.add(wheelMesh);
  const jeep = weather(piece(() => {   // a quarter-ton scout car
    const P = (g, hex, x, y, z, o) => put(g, hex, x, y, z, 0, o);
    P(cbox(1.5, 0.52, 2.0, 0.05), V.od, 0, 0.84, -0.55, { lo: 0.84, hi: 1.08 }); P(cbox(1.3, 0.1, 3.2, 0.03), V.steel, 0, 0.5, 0.05);
    P(loft([[0.42, [[-0.62, 0.62], [0.62, 0.62], [0.62, 1.1], [0.5, 1.16], [-0.5, 1.16], [-0.62, 1.1]]], [1.5, [[-0.56, 0.62], [0.56, 0.62], [0.56, 1.06], [0.44, 1.12], [-0.44, 1.12], [-0.56, 1.06]]]]), V.od, 0, 0, 0, { lo: 0.86, hi: 1.1 });   // bonnet
    P(cbox(1.1, 0.52, 0.06, 0.03), V.odD, 0, 0.87, 1.52); for (let i = -4; i <= 4; i++) P(bx(0.05, 0.36, 0.03), V.steel, i * 0.1, 0.9, 1.555, flat(0.7));   // the slotted grille, lamps set into it
    for (const sd of [-1, 1]) { P(cyl(0.085, 0.085, 0.04, 8).rotateX(Math.PI / 2), V.lens, sd * 0.46, 0.92, 1.56, flat(2.6)); P(cbox(0.36, 0.05, 0.95, 0.02), V.od, sd * 0.78, 0.9, 1.02); P(bx(0.36, 0.05, 0.3), V.od, sd * 0.78, 0.8, 1.6, { rx: 0.75 }); P(cbox(0.5, 0.44, 0.46, 0.1), V.seat, sd * 0.36, 1.12, -0.2); P(cbox(0.5, 0.5, 0.12, 0.05), V.seat, sd * 0.36, 1.4, -0.46); P(bx(0.05, 0.62, 0.05), V.od, sd * 0.7, 1.52, 0.42, { rx: -0.14 });
      for (const wz of [1.05, -1.05]) wheel(sd * 0.72, 0.38, wz, 0.38, 0.22, sd + wz); P(bx(0.04, 0.3, 0.6), V.od, sd * 0.76, 1.0, -1.05, { lo: 0.9, hi: 1.05 }); }
    P(cbox(1.7, 0.14, 0.1, 0.03), V.odD, 0, 0.6, 1.68); P(bx(1.44, 0.06, 0.06), V.od, 0, 1.84, 0.38); P(bx(1.44, 0.06, 0.06), V.od, 0, 1.22, 0.46); P(bx(1.36, 0.56, 0.02), C.glass, 0, 1.53, 0.42, { rx: -0.14, lo: 1.15, hi: 1.15 }); put(starGeo, 0xe6e2d2, 0, 1.163, 0.95, 0, { rx: -Math.PI / 2, lo: 1, hi: 1 });
    P(cbox(1.3, 0.4, 0.4, 0.08), V.seat, 0, 1.1, -1.2); put(new THREE.TorusGeometry(0.17, 0.02, 4, 10), V.steel, 0.36, 1.36, 0.2, 0, { rx: -1.0, lo: 1, hi: 1 });
    moved(() => wheel(0, 0, 0, 0.38, 0.2, 0.4), (x, y, z) => [-0.3 + z, y + 1.0, -1.7 + x]);   // spare on the back
    P(cbox(0.16, 0.44, 0.34, 0.04), V.odD, 0.45, 1.0, -1.66);   // jerrycan
  }), 0.36, 1.0);
  jeep.position.set(11.6, 0, -29.4); jeep.rotation.y = 2.5; scene.add(jeep); addBox(10.2, 13.0, -31.1, -27.7);
}
function buildClutter() {
  for (const [x, z, k] of [[-76, 33, 5], [-72, 44, 4], [-58.6, 30, 3], [-28.5, 33, 2], [26, 33, 4], [91.5, 34, 5], [91.5, 44, 3], [RXO - 38.5, -31, 4], [RXO - 41.5, -33.8, 3], [104, 24.8, 5], [26, 45, 3], [-20, 39.5, 2], [33, 50, 3]]) { for (let i = 0; i < k; i++) { const lv = i < 3 ? 0 : 1; crate(x + (i % 3) * 1.25 + (lv ? 0.6 : 0), 0.4 + lv * 0.8, z + (lv ? 0.1 : 0), (lrnd() - 0.5) * 0.3, (x * 7 + z | 0) & 1); } addBox(x - 0.6, x + Math.min(k, 3) * 1.25 - 0.6, z - 0.45, z + 0.45); }
  for (const [x, z, k] of [[-80, 46, 6], [-100, 38, 5], [-62, 44, 3], [96, 25.2, 4], [33, 29.5, 3], [-44, 29.5, 2]]) { for (let i = 0; i < k; i++) { const dx = x + (i % 3) * 0.62, dz = z + (i / 3 | 0) * 0.62; drum(dx, 0, dz, i % 4 === 3 ? 0x6b3a2c : V.od); } addBox(x - 0.3, x + 1.55, z - 0.3, z + (k > 3 ? 0.92 : 0.3)); }
  const duf = new THREE.CapsuleGeometry(0.19, 0.55, 2, 6).rotateZ(Math.PI / 2);
  for (const [x, z] of [[-86, 36.2], [-92, 36.4], [-27.5, 44.6], [33, 44], [-32, 29.4], [72, 34], [89.5, 54]]) for (let i = 0; i < 4; i++) put(duf, 0x6b6b45, x + (lrnd() - 0.5) * 1.6, 0.2 + (i === 3 ? 0.34 : 0), z + (lrnd() - 0.5) * 0.9, lrnd() * 3, { lo: 0.8, hi: 1.05 });
  for (const [x, z, r] of [[13, 39.5, 0], [-13, 50.5, 0], [13, 61.5, 0]]) {   // benches between the huts
    const c = Math.cos(r), s = Math.sin(r), P = (g, hex, lx, y, lz) => put(g, hex, x + lx * c + lz * s, y, z - lx * s + lz * c, r);
    P(bx(2.2, 0.07, 0.8), C.wood, 0, 0.76, 0); for (const sd of [-1, 1]) { P(bx(2.2, 0.06, 0.26), C.wood, 0, 0.45, sd * 0.72); P(bx(0.08, 0.76, 1.6), C.wallD, sd * 0.9, 0.38, 0); } addBox(x - 1.2, x + 1.2, z - 1.2, z + 1.2);
  }
  { const X = -66, Z = 11;   // water tower
    for (const [px, pz] of [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]]) put(cyl(0.13, 0.17, 9, 6), C.wood, X + px, 4.5, Z + pz);
    for (const y of [2.6, 5.6]) for (const sd of [-1, 1]) { put(bx(4, 0.12, 0.12), C.wood, X, y, Z + sd * 1.9); put(bx(0.12, 0.12, 4), C.wood, X + sd * 1.9, y, Z); }
    put(bx(4.7, 0.16, 4.7), C.wood, X, 9.0, Z); put(cyl(2.7, 2.7, 3.4, 12), 0x8a6c48, X, 10.8, Z, 0, { lo: 0.78, hi: 1.05 }); put(new THREE.ConeGeometry(3.0, 1.3, 12), C.roof, X, 13.15, Z, 0, { lo: 0.9, hi: 1.25 }); for (const y of [9.7, 10.8, 11.9]) put(cyl(2.74, 2.74, 0.07, 12), C.steel, X, y, Z);
    addBox(X - 2.1, X + 2.1, Z - 2.1, Z + 2.1); }
  for (let x = -105; x <= 135; x += 30) { put(cyl(0.09, 0.12, 7.5, 6), C.wood, x, 3.75, 24.6); put(bx(0.1, 0.1, 1.5), C.wood, x, 7.1, 24.6); addBox(x - 0.12, x + 0.12, 24.48, 24.72); if (x < 135) for (const dz of [-0.6, 0.6]) put(bx(30, 0.03, 0.03), 0x1c1c1c, x + 15, 7.12, 24.6 + dz, 0, flat(1)); }   // power poles along the company street
  for (const [x, z, yaw, text] of [[46.5, CZ - 5.5, -Math.PI / 2, 'OBSTACLE COURSE'], [-123.2, 12.2, Math.PI / 2, 'RIFLE RANGE'], [-70, 31, Math.PI, 'MOTOR POOL'], [-5.6, -36.5, 0, 'THE MOUNTAIN'], [5.6, 27.2, Math.PI, 'BAKER CO.'], [-51, -6.5, Math.PI / 2, 'JUMP TOWER'], [39.4, 27, Math.PI, 'TENT CITY']]) {   // painted signposts
    put(bx(0.1, 1.56, 0.1), C.wood, x, 0.78, z, yaw, WD); put(bx(1.66, 0.46, 0.05), C.wallD, x, 1.75, z, yaw);   /* the post stops under the board, so it never stands across the lettering */ const m = textPlane(text); m.position.set(x + Math.sin(yaw) * 0.032, 1.75, z + Math.cos(yaw) * 0.032); m.rotation.y = yaw; scene.add(m); }
  const st = glowTex([[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]);
  for (let i = 0, n = LOW ? 5 : 9; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, color: 0xc9c2b4, transparent: true, depthWrite: false, opacity: 0, fog: false })); sp.userData.age = i / n; scene.add(sp); smoke.push(sp); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.18, 0, 0, -0.12, 0.55, 0.16, -0.05, 0, 0, -0.12, 0, 0, 0.18, -0.55, 0.16, -0.05], 3));   // birds wheeling over camp
  birds = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ color: 0x1d1d1d, side: THREE.DoubleSide, fog: false }), 12); birds.frustumCulled = false; scene.add(birds);
  birdData = Array.from({ length: 12 }, (_, i) => ({ cx: -40 + (i % 3) * 50, cz: -40 + (i % 2) * 30, r: 26 + lrnd() * 30, h: 34 + lrnd() * 26, w: 0.25 + lrnd() * 0.2, a: lrnd() * 6.28 }));
}
// ---------- the road gates: two tall boarded pillars with an arch of lettering over the road, after the camp's own entrance ----------
const GATE = { z: 20, half: 5.2, R: 8.41, art: null };
function gateChute(g, cx, cy, s, col) {   // a plain parachute mark of our own: canopy, lines, a man under it
  g.save(); g.translate(cx, cy); g.scale(s, s); g.fillStyle = g.strokeStyle = col; g.beginPath(); g.moveTo(-50, 0); g.bezierCurveTo(-50, -64, 50, -64, 50, 0); for (let i = 0; i < 5; i++) { const x1 = 50 - i * 20; g.quadraticCurveTo(x1 - 10, -13, x1 - 20, 0); } g.closePath(); g.fill();
  g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 5; i++) { g.moveTo(-50 + i * 20, 0); g.lineTo(0, 60); } g.stroke(); g.beginPath(); g.arc(0, 66, 7, 0, 6.3); g.fill(); g.fillRect(-4.5, 70, 9, 17); g.restore();
}
function gateArt() {
  if (GATE.art) return GATE.art;
  const c = document.createElement('canvas'); c.width = 2048; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#141a15'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = '700 170px Oswald, Impact, "Arial Narrow", sans-serif'; if ('letterSpacing' in g) g.letterSpacing = '14px';
  const wa = g.measureText('CAMP').width, wb = g.measureText('TOCCOA').width, gap = 84, wc = 126, x0 = (2048 - (wa + wb + wc + gap * 2)) / 2; g.fillText('CAMP', x0, 108); gateChute(g, x0 + wa + gap + wc / 2 - 7, 74, 1.26, '#141a15'); g.fillText('TOCCOA', x0 + wa + gap * 2 + wc, 108);
  const letters = new THREE.CanvasTexture(c); letters.colorSpace = THREE.SRGBColorSpace; letters.anisotropy = 8;
  const b = document.createElement('canvas'); b.width = 256; b.height = 308; const h = b.getContext('2d'); h.beginPath(); h.moveTo(14, 14); h.lineTo(242, 14); h.lineTo(242, 170); h.quadraticCurveTo(242, 262, 128, 296); h.quadraticCurveTo(14, 262, 14, 170); h.closePath(); h.fillStyle = '#1f3152'; h.fill(); h.lineWidth = 12; h.strokeStyle = '#ece6d2'; h.stroke(); gateChute(h, 128, 128, 1.5, '#ece6d2');
  const badge = new THREE.CanvasTexture(b); badge.colorSpace = THREE.SRGBColorSpace; badge.anisotropy = 4;
  // the lettering is one curved strip between the arch's two rails, used twice so it reads the right way round from either side
  const R = GATE.R, M = 24, tl = 0.46, pos = [], uv = [], idx = []; for (let i = 0; i <= M; i++) { const t = -tl + 2 * tl * i / M; for (const [r, v] of [[R + 0.14, 0], [R + 0.94, 1]]) { pos.push(r * Math.sin(t), r * Math.cos(t), 0); uv.push(i / M, v); } if (i < M) { const a = i * 2; idx.push(a, a + 2, a + 3, a, a + 3, a + 1); } }
  const strip = new THREE.BufferGeometry(); strip.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); strip.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); strip.setIndex(idx); strip.computeVertexNormals();
  return GATE.art = { strip, letters: new THREE.MeshStandardMaterial({ map: letters, alphaTest: 0.5, roughness: 0.8 }), badge: new THREE.MeshStandardMaterial({ map: badge, alphaTest: 0.5, roughness: 0.85 }) };
}
function fenceRun(x0, z0, x1, z1) {   // a post-and-rail fence from one point to another, following the ground
  const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(len / 3)), ry = Math.atan2(x1 - x0, z1 - z0) + Math.PI / 2, seg = len / n;
  for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n), y = heightAt(x, z); put(cyl(0.07, 0.09, 1.3, 5), C.wood, x, y + 0.65, z); if (i < n) { const xm = lerp(x0, x1, (i + 0.5) / n), zm = lerp(z0, z1, (i + 0.5) / n), ym = (y + heightAt(lerp(x0, x1, (i + 1) / n), lerp(z0, z1, (i + 1) / n))) / 2; for (const hh of [0.5, 1.05]) put(bx(seg, 0.09, 0.06), C.wood, xm, ym + hh, zm, ry); } }
  addBox(Math.min(x0, x1) - 0.2, Math.max(x0, x1) + 0.2, Math.min(z0, z1) - 0.2, Math.max(z0, z1) + 0.2);
}
function campGate(gx, main) {
  const { z: zc, half, R } = GATE, art = gateArt(), h0 = heightAt(gx, zc), ins = gx < 0 ? 1 : -1, GREEN = 0x34503a, DARK = 0x263c2c, IRON = 0x1b231d, y1 = h0 + 5.2, t0 = Math.asin(half / R), yc = y1 - R * Math.cos(t0);
  for (const sd of [-1, 1]) { const z = zc + sd * half;   // a pillar: concrete foot, a tall shaft boarded across, a cap, and the mark of the parachute troops on both faces
    put(bx(1.75, 0.5, 1.75), 0x9a968a, gx, h0 + 0.25, z, 0, { lo: 0.82, hi: 1.04 }); put(bx(1.3, 5.3, 1.3), GREEN, gx, h0 + 0.5 + 2.65, z, 0, { lo: 0.8, hi: 1.08, jit: 0.04 }); for (let k = 0; k < 17; k++) put(bx(1.35, 0.035, 1.35), DARK, gx, h0 + 0.78 + k * 0.3, z, 0, flat(0.9)); put(bx(1.52, 0.16, 1.52), 0x3f6048, gx, h0 + 5.88, z, 0, flat(1));
    addBox(gx - 0.9, gx + 0.9, z - 0.9, z + 0.9);
    for (const f of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.745), art.badge); m.position.set(gx + f * 0.668, h0 + 4.15, z); m.rotation.y = f * Math.PI / 2; scene.add(m); }
  }
  const N = 22; for (let i = 0; i < N; i++) { const t = -t0 + 2 * t0 * (i + 0.5) / N, seg = 2 * t0 / N; for (const r of [R, R + 1.08]) put(bx(0.11, 0.11, r * seg + 0.03), IRON, gx, yc + r * Math.cos(t), zc + r * Math.sin(t), 0, { rx: t, lo: 0.95, hi: 1.05, jit: 0.02 }); }   // the arch: two rails sprung from pillar to pillar
  for (let i = 0; i <= 8; i++) { const t = -t0 * 0.94 + 2 * t0 * 0.94 * i / 8; put(bx(0.07, 1.08, 0.07), IRON, gx, yc + (R + 0.54) * Math.cos(t), zc + (R + 0.54) * Math.sin(t), 0, { rx: t, lo: 0.95, hi: 1.05, jit: 0.02 }); }
  for (const f of [-1, 1]) { const m = new THREE.Mesh(art.strip, art.letters); m.position.set(gx + f * 0.05, yc, zc); m.rotation.y = f * Math.PI / 2; scene.add(m); }
  { // the guard hut just inside, on the south side of the road, open toward it; and the barrier pole, raised
    const hx = gx + ins * 6.4, hz = zc + 8.4, W = 2.5; put(bx(W, 1.05, W), GREEN, hx, h0 + 0.525, hz, 0, { lo: 0.82, hi: 1.04, jit: 0.04 }); put(bx(W, 1.3, 0.1), GREEN, hx, h0 + 1.7, hz + W / 2 - 0.05, 0, flat(1)); for (const sd of [-1, 1]) { put(bx(0.1, 1.3, W), GREEN, hx + sd * (W / 2 - 0.05), h0 + 1.7, hz, 0, flat(1)); put(bx(0.14, 1.3, 0.14), C.trim, hx + sd * (W / 2 - 0.07), h0 + 1.7, hz - W / 2 + 0.07, 0, flat(1)); }
    put(bx(W + 0.1, 0.09, 0.2), C.trim, hx, h0 + 1.08, hz - W / 2, 0, flat(1)); put(new THREE.ConeGeometry(2.25, 0.95, 4), C.roof, hx, h0 + 2.35 + 0.475, hz, Math.PI / 4, { lo: 0.85, hi: 1.1 }); addBox(hx - W / 2 - 0.1, hx + W / 2 + 0.1, hz - W / 2 - 0.1, hz + W / 2 + 0.1);
    const s = textPlane('MILITARY POLICE', 1.7, 0.34); s.position.set(hx, h0 + 2.16, hz - W / 2 - 0.02); s.rotation.y = Math.PI; scene.add(s);
    const px = gx + ins * 2.4, pz = zc + 4.5, a = -2.0, L = 6.6, dy = -Math.sin(a), dz = Math.cos(a); put(bx(0.16, 1.15, 0.16), C.wood, px, h0 + 0.575, pz); put(bx(0.1, 0.1, L), C.pole, px, h0 + 1.1 + dy * (L / 2 - 0.9), pz + dz * (L / 2 - 0.9), 0, { rx: a, lo: 1, hi: 1, jit: 0.02 });
    for (const k of [0.8, 2.2, 3.6]) put(bx(0.115, 0.115, 0.5), 0x23241f, px, h0 + 1.1 + dy * k, pz + dz * k, 0, { rx: a, lo: 1, hi: 1, jit: 0 }); put(bx(0.26, 0.3, 0.5), 0x3a3b36, px, h0 + 1.1 - dy * 0.7, pz - dz * 0.7, 0, { rx: a, lo: 1, hi: 1 }); addBox(px - 0.15, px + 0.15, pz - 0.15, pz + 0.15);
  }
  if (main) { const sx = gx - ins * 7, sz = zc - 7.6, y = heightAt(sx, sz); put(bx(0.12, 2.6, 0.12), C.wood, sx, y + 1.3, sz); [['TOCCOA  5 MI', 2.3], ['ATLANTA  98 MI', 1.8]].forEach(([t, hh]) => { for (const f of [-1, 1]) { const m = textPlane(t, 1.7, 0.4); m.position.set(sx + f * 0.07, y + hh, sz); m.rotation.y = f * Math.PI / 2; scene.add(m); } }); addBox(sx - 0.1, sx + 0.1, sz - 0.1, sz + 0.1); }   // outside the main gate: how far to town
  // the fence: north to meet the fence along the top of the camp, south until it is lost in the trees
  fenceRun(gx, zc - half - 0.9, gx, -38); fenceRun(gx, -38, Math.sign(gx) * 88.2, -38); fenceRun(gx, zc + half + 0.9, gx, 76);
}
// ---------- headquarters: a long boarded building facing the main street, with its sign and the camp's flag out front ----------
function hqFit(b) {   // inside, an orderly room: a clerk's desk facing the door, two clerks' desks pushed face to face, a map table across the middle, the commander's end railed off, a bench for men waiting
  const { x, z, L, fy, zb, s } = b, OAK = 0x6e5536, PAPER = 0xe6dfc8, DARK = 0x26282a, BACK = s > 0 ? Math.PI : 0, FRONT = BACK + Math.PI;   // BACK: the sitter has his back to the rear wall and faces the door side
  const P = (u, v) => [x + u, zb + s * (0.07 + v)];   // a place in the room: u along it from the middle, v out from the rear wall
  const rel = (ax, az, ry, dx, dz) => [ax + dx * Math.cos(ry) + dz * Math.sin(ry), az - dx * Math.sin(ry) + dz * Math.cos(ry)];
  const block = (ax, az, ry, x0, x1, z0, z1) => { let a = 1e9, c = -1e9, d = 1e9, e = -1e9; for (const [dx, dz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) { const [wx, wz] = rel(ax, az, ry, dx, dz); a = Math.min(a, wx); c = Math.max(c, wx); d = Math.min(d, wz); e = Math.max(e, wz); } addBox(a, c, d, e); };
  const chair = (ax, az, ry) => { const at = (dx, dz) => rel(ax, az, ry, dx, dz); put(bx(0.42, 0.04, 0.42), OAK, ax, fy + 0.46, az, ry, flat(1)); for (const [dx, dz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) { const [wx, wz] = at(dx, dz); put(bx(0.04, 0.46, 0.04), OAK, wx, fy + 0.23, wz, ry, flat(0.85)); } const [bx0, bz0] = at(0, 0.2); put(bx(0.42, 0.44, 0.04), OAK, bx0, fy + 0.7, bz0, ry, flat(0.95)); };   // he sits facing away from its back
  const desk = (ax, az, ry, kind) => { const at = (dx, dz) => rel(ax, az, ry, dx, dz), on = (g, hex, dx, dy, dz, r = 0, o = flat(1)) => { const [wx, wz] = at(dx, dz); put(g, hex, wx, fy + dy, wz, ry + r, o); };   // the sitter is on its near side (local +z)
    on(cbox(kind === 'co' ? 1.7 : 1.5, 0.06, 0.8, 0.012), OAK, 0, 0.76, 0, 0, { lo: 0.95, hi: 1.1 }); for (const sd of [-1, 1]) on(bx(0.05, 0.74, 0.72), OAK, sd * (kind === 'co' ? 0.8 : 0.7), 0.37, 0, 0, { lo: 0.8, hi: 1 }); on(bx(kind === 'co' ? 1.56 : 1.36, 0.42, 0.04), OAK, 0, 0.5, -0.35, 0, flat(0.85));
    if (kind === 'co') { on(bx(0.7, 0.012, 0.46), 0x3d4a36, 0, 0.797, 0.08); on(bx(0.28, 0.012, 0.38), PAPER, -0.05, 0.806, 0.1, 0.12); on(bx(0.2, 0.09, 0.26), DARK, 0.6, 0.84, -0.12, 0, { lo: 0.9, hi: 1.2 }); on(cyl(0.05, 0.07, 0.02, 7), 0x2f3a2a, -0.62, 0.8, -0.16); on(cyl(0.012, 0.012, 0.3, 5), 0x2f3a2a, -0.62, 0.95, -0.16); on(new THREE.ConeGeometry(0.11, 0.1, 8, 1, true), 0x2f3a2a, -0.62, 1.13, -0.16); on(bx(0.3, 0.2, 0.02), 0x5b4a33, 0.45, 0.89, -0.3, 0, flat(1)); }
    else { on(bx(0.3, 0.012, 0.4), PAPER, -0.42, 0.797, 0.02, 0.2); on(bx(0.26, 0.03, 0.36), PAPER, 0.46, 0.805, -0.04, -0.1, flat(0.96)); on(bx(0.36, 0.13, 0.32), DARK, 0.02, 0.855, 0.02, 0, { lo: 0.9, hi: 1.2 }); on(bx(0.3, 0.02, 0.2), PAPER, 0.02, 0.96, -0.12, 0, flat(1)); on(cyl(0.035, 0.05, 0.05, 6), 0x1d1e20, -0.6, 0.815, -0.22); }
    const [cx, cz] = at(0, 0.66); chair(cx, cz, ry); block(ax, az, ry, -0.86, 0.86, -0.42, 0.9); };
  // You come in by the door in the gable end (u = -9) and look down the length of the room to the commander's desk at the far end.
  { const [ax, az] = P(-5.1, 3.05); desk(ax, az, Math.PI / 2); const [nx, nz] = rel(ax, az, Math.PI / 2, 0, -0.3); put(bx(0.5, 0.11, 0.03), 0x23241f, nx, fy + 0.85, nz, Math.PI / 2, flat(1)); }   // the orderly's desk, square to the door
  { const [ax, az] = P(-1.5, 1.32); desk(ax, az, BACK); const [bx1, bz1] = P(-1.5, 2.14); desk(bx1, bz1, FRONT); }   // two clerks, face to face, on the rear side of the room
  { const [ax, az] = P(7.25, 3.0); desk(ax, az, Math.PI / 2, 'co'); for (const v of [2.5, 3.5]) { const [cx, cz] = P(5.95, v); chair(cx, cz, -Math.PI / 2); addBox(cx - 0.25, cx + 0.25, cz - 0.25, cz + 0.25); } }   // the commander's desk across the far end, two chairs in front of it
  { const [tx, tz] = P(2.5, 3.0); put(cbox(1.25, 0.06, 2.6, 0.012), OAK, tx, fy + 0.78, tz, 0, { lo: 0.95, hi: 1.1 }); for (const sx of [-0.5, 0.5]) for (const sz of [-1.15, 1.15]) put(bx(0.07, 0.76, 0.07), OAK, tx + sx, fy + 0.38, tz + sz, 0, flat(0.85));   // the map table, set across the room: a sheet weighted at its corners
    put(bx(0.98, 0.01, 2.1), 0xd9cfa6, tx, fy + 0.815, tz, 0, flat(1)); put(bx(0.5, 0.012, 0.9), 0xb9c19a, tx + 0.1, fy + 0.822, tz - 0.3, 0.3, flat(1)); put(bx(0.3, 0.012, 0.5), 0x9db0b8, tx - 0.2, fy + 0.823, tz + 0.5, -0.2, flat(1)); for (const [ax, az] of [[-0.44, -1], [0.44, -1], [-0.44, 1], [0.44, 1]]) put(cyl(0.04, 0.045, 0.04, 6), 0x3a3b3d, tx + ax, fy + 0.84, tz + az);
    addBox(tx - 0.66, tx + 0.66, tz - 1.32, tz + 1.32); for (const [du, dv] of [[-0.95, -0.5], [0.95, 0.6]]) { put(cyl(0.17, 0.17, 0.04, 8), OAK, tx + du, fy + 0.5, tz + dv, 0, flat(1)); for (let k = 0; k < 3; k++) put(bx(0.035, 0.5, 0.035), OAK, tx + du + Math.cos(k * 2.09) * 0.12, fy + 0.25, tz + dv + Math.sin(k * 2.09) * 0.12, 0, flat(0.85)); } }
  const cabinet = (ax, az, ry) => { put(bx(0.5, 1.32, 0.6), 0x4d5544, ax, fy + 0.66, az, ry, { lo: 0.85, hi: 1.05 }); for (const hh of [0.3, 0.63, 0.96]) { const [hx, hz] = rel(ax, az, ry, 0, 0.315); put(bx(0.2, 0.03, 0.03), 0x9a9c94, hx, fy + hh + 0.14, hz, ry); } block(ax, az, ry, -0.27, 0.27, -0.32, 0.34); };   // drawers open toward local +z
  for (const u of [-2.55, -2.0, -1.45]) { const [ax, az] = P(u, 5.66); cabinet(ax, az, BACK); } for (const u of [3.9, 4.45]) { const [ax, az] = P(u, 0.34); cabinet(ax, az, FRONT); }
  { const [nx, nz] = P(-6.6, 0.045); put(bx(1.0, 1.05, 0.04), 0x8a6d49, nx, fy + 1.72, nz, 0, flat(1)); for (const k of [-0.52, 0.52]) put(bx(0.05, 1.13, 0.06), OAK, nx + k, fy + 1.72, nz, 0, flat(0.9)); for (const [py, px, pw, ph] of [[1.98, -0.2, 0.42, 0.34], [1.98, 0.27, 0.3, 0.3], [1.5, -0.12, 0.6, 0.42], [1.42, 0.33, 0.22, 0.3]]) put(bx(pw, ph, 0.012), PAPER, nx + px, fy + py, nz + s * 0.03, 0, flat(1)); }   // the duty board, on the rear wall just inside the door
  { const wx = x + L / 2 - 0.19, [, mz] = P(0, 3.0); put(bx(0.04, 1.35, 2.3), 0xd8cfa8, wx, fy + 1.75, mz, 0, flat(1)); for (const k of [-1.18, 1.18]) put(bx(0.05, 1.43, 0.06), OAK, wx, fy + 1.75, mz + k, 0, flat(0.9)); for (const [py, pz, pw, ph, hex] of [[1.95, -0.5, 0.9, 0.6, 0xb9c19a], [1.55, 0.35, 1.1, 0.5, 0xc7bc8c], [2.05, 0.6, 0.5, 0.4, 0x9db0b8], [1.4, -0.7, 0.4, 0.3, 0xa9b48a]]) put(bx(0.012, ph, pw), hex, wx - 0.03, fy + py, mz + pz, 0, flat(1)); }   // a wall map behind the commander
  { const [rx, rz0] = P(5.35, 0.05), [, rz1] = P(5.35, 2.1); for (const zz of [rz0, (rz0 + rz1) / 2, rz1]) put(bx(0.08, 0.95, 0.08), OAK, rx, fy + 0.475, zz, 0, flat(0.9)); put(bx(0.1, 0.06, Math.abs(rz1 - rz0) + 0.1), OAK, rx, fy + 0.96, (rz0 + rz1) / 2, 0, flat(1.05)); put(bx(0.04, 0.5, Math.abs(rz1 - rz0)), OAK, rx, fy + 0.45, (rz0 + rz1) / 2, 0, flat(0.82)); addBox(rx - 0.08, rx + 0.08, Math.min(rz0, rz1), Math.max(rz0, rz1)); }   // a rail marking off his end of the room
  { const [bxm, bzm] = P(-6.9, 5.72); put(cbox(2.3, 0.05, 0.36, 0.01), OAK, bxm, fy + 0.45, bzm, 0, { lo: 0.95, hi: 1.08 }); for (const du of [-1.0, 0, 1.0]) put(bx(0.05, 0.43, 0.32), OAK, bxm + du, fy + 0.215, bzm, 0, flat(0.85)); addBox(bxm - 1.17, bxm + 1.17, bzm - 0.2, bzm + 0.2); }   // the bench just inside the door, for men waiting to be seen
  { const [cx, cz] = P(8.35, 5.5); put(cyl(0.025, 0.03, 1.75, 6), OAK, cx, fy + 0.875, cz); put(cyl(0.22, 0.26, 0.04, 8), OAK, cx, fy + 0.02, cz); for (let k = 0; k < 4; k++) put(bx(0.16, 0.025, 0.025), OAK, cx + Math.cos(k * 1.571) * 0.08, fy + 1.66, cz + Math.sin(k * 1.571) * 0.08, -k * 1.571, flat(1)); put(cyl(0.13, 0.15, 0.07, 8), 0x6b6a45, cx + 0.16, fy + 1.7, cz, 0, flat(1)); put(bx(0.3, 0.75, 0.06), 0x6b6a45, cx - 0.16, fy + 1.25, cz, 0, { lo: 0.8, hi: 1 }); addBox(cx - 0.2, cx + 0.2, cz - 0.2, cz + 0.2); }   // a coat stand: a cap and a field jacket
  { const kx = x - L / 2 + 0.16; put(cyl(0.19, 0.19, 0.04, 12), 0x23241f, kx, fy + 2.52, z, 0, { rz: Math.PI / 2, lo: 1, hi: 1 }); put(cyl(0.165, 0.165, 0.045, 12), 0xece6d2, kx + 0.004, fy + 2.52, z, 0, { rz: Math.PI / 2, lo: 1, hi: 1 }); put(bx(0.01, 0.12, 0.012), 0x23241f, kx + 0.03, fy + 2.57, z, 0, { rx: 0.5, lo: 1, hi: 1 }); put(bx(0.01, 0.09, 0.012), 0x23241f, kx + 0.03, fy + 2.53, z + 0.03, 0, { rx: -1.2, lo: 1, hi: 1 }); }   // the clock over the door
}
function buildHQ() {   // it stands end-on to the main street, as the camp's buildings did: you go in by the door in the gable end
  const { x, z } = HQ; barracks(x, z, { rot: Math.PI / 2, endDoor: true, face: 1, wall: 0xcfc7ae, wallD: 0xa79f88, fit: hqFit, lining: { lower: 0x77826a, upper: 0xdcd5be, wood: 0x937a55, frame: false } });   // inside: boards painted army green to sill height and cream above (no timbers showing: Troy found them untidy)
  const zf = z + 9, sx = x + 5.6, sz = zf + 0.6;   // the sign, on two posts beside the step
  for (const sd of [-1, 1]) put(bx(0.12, 2.2, 0.12), C.trim, sx + sd * 1.32, 1.1, sz, 0, { lo: 0.85, hi: 1.02 }); put(bx(2.76, 1.36, 0.07), C.trim, sx, 1.45, sz, 0, flat(0.9)); addBox(sx - 1.4, sx + 1.4, sz - 0.1, sz + 0.1);
  { const c = document.createElement('canvas'); c.width = 768; c.height = 384; const g = c.getContext('2d'); g.fillStyle = '#d9d2bb'; g.fillRect(0, 0, 768, 384); g.strokeStyle = '#0b0d09'; g.lineWidth = 8; g.strokeRect(10, 10, 748, 364); gateChute(g, 384, 92, 1.05, '#0b0d09'); g.fillStyle = '#0b0d09'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 86px Oswald, Impact, "Arial Narrow", sans-serif'; g.fillText('HEADQUARTERS', 384, 246, 700); g.font = '500 46px Oswald, Impact, "Arial Narrow", sans-serif'; g.fillText('PARACHUTE INFANTRY', 384, 326, 700);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const mat = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, color: 0xb2ad9f, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); for (const f of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), mat); m.position.set(sx, 1.45, sz + f * 0.075);   /* held clear of the board so the lettering stays crisp */ m.rotation.y = f > 0 ? 0 : Math.PI; m.receiveShadow = true; scene.add(m); } }
  for (const dx of [-1.35, 1.35]) for (let i = 0; i < 3; i++) put(new THREE.IcosahedronGeometry(0.16, 0), 0xe8e3d4, x + dx, 0.1, zf + 1.3 + i * 0.95, i * 1.3, { lo: 0.85, hi: 1.05 });   // whitewashed stones either side of the way in
}
// ---------- where things stand, after the real camp ----------
const BARRACKS = { x: 14, rows: [34, 45, 56, 67] };   // the huts stand in two files either side of the company street (x = 0), a row at each of these z
const TENTS = { x: 44, z: 34, dx: 8, dz: 10, cols: 6, rows: 4 };   // the tent city: a grid, the first row along the main street
const JUMP = { x: -58, z: -14 };   // the jump tower, on the west edge of the PT field; its cable runs down to the west
const WD = { tex: 'wood' };
function jumpTower(X, Z, dir) {   // the 34-foot tower: a braced timber frame, a boarded cabin on top open on the cable side, and the cable down to a post
  for (const [px, pz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(cyl(0.14, 0.18, 11, 6), C.wood, X + px, 5.5, Z + pz, 0, WD);
  for (let y = 2.2; y < 11; y += 2.9) for (const sd of [-2, 2]) { put(bx(4.4, 0.16, 0.16), C.wood, X, y, Z + sd, 0, WD); put(bx(0.16, 0.16, 4.4), C.wood, X + sd, y, Z, 0, WD); }
  for (let y = 0.8; y < 9; y += 2.9) for (const sd of [-2, 2]) put(bx(4.9, 0.12, 0.12), C.wood, X, y + 1.45, Z + sd, 0, { rz: 0.63, tex: 'wood' });
  put(bx(5, 0.2, 5), C.wood, X, 10.4, Z, 0, WD); put(bx(5, 2.2, 0.12), C.wall, X, 11.6, Z + 2.5, 0, WD); put(bx(0.12, 2.2, 5), C.wall, X - dir * 2.5, 11.6, Z, 0, WD); put(bx(5.6, 0.14, 5.6), C.roof, X, 13.4, Z); for (const [px, pz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) put(bx(0.12, 2.9, 0.12), C.wood, X + px, 11.95, Z + pz, 0, WD);
  for (let k = 0; k < 14; k++) put(bx(0.9, 0.05, 0.22), C.wood, X - dir * 3.1, 0.7 + k * 0.72, Z - 1.2, 0, WD); for (const sd of [-0.45, 0.45]) put(bx(0.08, 10.6, 0.08), C.wood, X - dir * 3.1 + sd, 5.3, Z - 1.2 - 0.1, 0, WD);   // the ladder up the back
  put(cyl(0.025, 0.025, 46, 4), C.steel, X + dir * 22, 7.4, Z, 0, { rz: dir * (Math.PI / 2 - 0.2) }); put(cyl(0.12, 0.16, 4, 6), C.wood, X + dir * 44, 2, Z, 0, WD); put(bx(0.9, 0.5, 2.6), 0xb7a777, X + dir * 41, 0.25, Z, 0, { lo: 0.8, hi: 1 });   // the cable, its post, and the sawdust bank you land against
  addBox(X - 2.3, X + 2.3, Z - 2.3, Z + 2.3); addBox(X + dir * 44 - 0.2, X + dir * 44 + 0.2, Z - 0.2, Z + 0.2); addBox(X - dir * 3.1 - 0.5, X - dir * 3.1 + 0.5, Z - 1.5, Z - 1.0);
}
function mockPlane(x, z) {   // a mock aircraft body: a length of boarded fuselage on trestles, a door in its side to practise the exit from, a pit of sawdust to land in
  const Ln = 7, W = 2.1, fy = 1.15, H = 1.75, OD = 0x5d6744, ODD = 0x4a5236;
  for (const sx of [-2.6, 0, 2.6]) for (const sz of [-0.8, 0.8]) put(bx(0.16, fy, 0.16), C.wood, x + sx, fy / 2, z + sz, 0, WD); for (const sx of [-2.6, 0, 2.6]) put(bx(0.12, 0.12, 2.3), C.wood, x + sx, fy * 0.45, z, 0, WD);
  put(bx(Ln, 0.12, W), C.wood, x, fy + 0.06, z, 0, WD);   // the floor
  put(bx(Ln, H, 0.08), OD, x, fy + 0.12 + H / 2, z - W / 2 + 0.04, 0, { lo: 0.82, hi: 1.04 });   // the far side, whole
  { const d0 = -1.9, dw = 0.95; put(bx(Ln / 2 + d0 - dw / 2, H, 0.08), OD, x - Ln / 2 + (Ln / 2 + d0 - dw / 2) / 2, fy + 0.12 + H / 2, z + W / 2 - 0.04, 0, { lo: 0.82, hi: 1.04 }); put(bx(Ln / 2 - d0 - dw / 2, H, 0.08), OD, x + d0 + dw / 2 + (Ln / 2 - d0 - dw / 2) / 2, fy + 0.12 + H / 2, z + W / 2 - 0.04, 0, { lo: 0.82, hi: 1.04 }); put(bx(dw, 0.2, 0.08), OD, x + d0, fy + 0.12 + H - 0.1, z + W / 2 - 0.04, 0, flat(0.95));   // the near side, with the door cut in it toward the tail
    for (const k of [-1, 1]) put(bx(0.07, H - 0.2, 0.1), ODD, x + d0 + k * (dw / 2 + 0.03), fy + 0.12 + (H - 0.2) / 2, z + W / 2 - 0.02, 0, flat(0.9));
    put(bx(3.4, 0.24, 2.6), 0xc9b17a, x + d0, 0.12, z + W / 2 + 1.7, 0, { lo: 0.9, hi: 1.02, jit: 0.12 }); for (const k of [-1, 1]) { put(bx(3.5, 0.3, 0.07), C.wood, x + d0, 0.15, z + W / 2 + 1.7 + k * 1.33, 0, WD); put(bx(0.07, 0.3, 2.7), C.wood, x + d0 + k * 1.73, 0.15, z + W / 2 + 1.7, 0, WD); } }   // the sawdust pit, boarded round
  for (const k of [-1, 1]) put(bx(0.08, H, W), OD, x + k * (Ln / 2 - 0.04), fy + 0.12 + H / 2, z, 0, { lo: 0.82, hi: 1.02 });
  put(new THREE.CylinderGeometry(W / 2, W / 2, Ln, 10, 1, true, 0, Math.PI), OD, x, fy + 0.12 + H, z, 0, { rz: Math.PI / 2, lo: 0.9, hi: 1.12 }); for (const sx of [-2.3, 0, 2.3]) put(new THREE.CylinderGeometry(W / 2 + 0.02, W / 2 + 0.02, 0.1, 10, 1, true, 0, Math.PI), ODD, x + sx, fy + 0.12 + H, z, 0, { rz: Math.PI / 2, lo: 1, hi: 1 });   // the rounded top, with its ribs
  for (let k = 0; k < 4; k++) put(bx(0.6, 0.05, 0.16), C.wood, x + Ln / 2 + 0.2, 0.25 + k * 0.28, z, 0, WD); for (const sd of [-0.3, 0.3]) put(bx(0.07, 1.4, 0.07), C.wood, x + Ln / 2 + 0.2, 0.7, z + sd, 0, { rz: -0.12, tex: 'wood' });   // a ladder at the nose end
  addBox(x - Ln / 2 - 0.1, x + Ln / 2 + 0.45, z - W / 2 - 0.1, z + W / 2 + 0.1); footprints.push([x - Ln / 2 - 0.3, x + Ln / 2 + 0.3, z - W / 2 - 0.3, z + W / 2 + 3.2]);
}
function latrine(x, z) {   // the company latrine at the foot of the street: a small boarded hut on block footings, high windows, its door to the street
  const L = 8, W = 4.2, H = 2.5, yb = 0.3;
  put(bx(L + 0.3, 0.5, W + 0.3), 0xc6c7c4, x, 0.05, z, 0, { tex: 'block', lo: 0.86, hi: 1.0, jit: 0.02 }); put(bx(L, H, W), C.wall, x, yb + H / 2, z, 0, { lo: 0.82, hi: 1.02 });
  for (let i = -2; i <= 2; i++) for (const sd of [-1, 1]) put(bx(0.16, H, 0.07), C.wallD, x + i * 2, yb + H / 2, z + sd * (W / 2 + 0.03)); for (const sd of [-1, 1]) for (const k of [-1, 1]) put(bx(0.07, H, 0.16), C.wallD, x + sd * (L / 2 + 0.03), yb + H / 2, z + k * W / 4);
  for (const wx of [-3, -1, 1, 3]) for (const sd of [-1, 1]) { if (sd < 0 && Math.abs(wx) === 1) continue; put(bx(0.9, 0.5, 0.06), C.glass, x + wx, yb + 2.0, z + sd * (W / 2 + 0.01), 0, flat(1)); put(bx(1.05, 0.08, 0.12), C.trim, x + wx, yb + 1.72, z + sd * (W / 2 + 0.03), 0, flat(1)); put(bx(1.05, 0.08, 0.12), C.trim, x + wx, yb + 2.28, z + sd * (W / 2 + 0.03), 0, flat(1)); }
  put(bx(1.1, 2.05, 0.07), C.wallD, x, yb + 1.03, z - W / 2 - 0.02, 0, { tex: 'wood', lo: 0.86, hi: 1 }); put(bx(1.34, 0.12, 0.2), C.trim, x, yb + 2.14, z - W / 2 - 0.03, 0, flat(1)); for (const k of [-1, 1]) put(bx(0.12, 2.1, 0.14), C.trim, x + k * 0.61, yb + 1.05, z - W / 2 - 0.03, 0, flat(0.96));
  stoop(x, z - W / 2 - 0.62, false);
  const tri = new THREE.Shape(); tri.moveTo(-W / 2 - 0.45, 0); tri.lineTo(W / 2 + 0.45, 0); tri.lineTo(0, 1.35); tri.closePath(); put(new THREE.ExtrudeGeometry(tri, { depth: L + 0.6, bevelEnabled: false }), C.roof, x - L / 2 - 0.3, yb + H, z, Math.PI / 2, { lo: 0.9, hi: 1.25 });
  const sg = textPlane('LATRINE', 1.2, 0.28); sg.position.set(x + 1.55, yb + 1.55, z - W / 2 - 0.045); sg.rotation.y = Math.PI; scene.add(sg);
  addBox(x - L / 2, x + L / 2, z - W / 2, z + W / 2); footprints.push([x - L / 2 - 0.7, x + L / 2 + 0.7, z - W / 2 - 1.3, z + W / 2 + 0.7]);
}
function buildCamp() {
  // The living area, laid out after the real camp: a company street runs south from the main street with the barracks standing end-on down both sides of it,
  // every door in a gable end facing the street; east of them the tent city in straight rows.
  for (const bz of BARRACKS.rows) { barracks(BARRACKS.x, bz, { endDoor: true, mine: bz === BARRACKS.rows[0] ? 3 : -1 }); barracks(-BARRACKS.x, bz, { endDoor: true, rot: Math.PI }); }
  latrine(0, 73);
  for (let r = 0; r < TENTS.rows; r++) for (let c = 0; c < TENTS.cols; c++) { calmOn = LOOK && r === 0 && c === 0; tent(TENTS.x + c * TENTS.dx, TENTS.z + r * TENTS.dz); calmOn = false; }   // squad tents, row by row from the main street back (in the look test the first is built in the calmer look)
  // the gate, its sign, and a rail fence running out from it
  for (const sd of [-1, 1]) { put(cyl(0.2, 0.27, 5.8, 7), C.wood, sd * 4.2, 2.9, -38); addBox(sd * 4.2 - 0.27, sd * 4.2 + 0.27, -38.27, -37.73); }
  put(bx(9, 1.5, 0.16), C.wood, 0, 5.15, -38, 0, { lo: 0.85, hi: 1.05 });
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#d8cfb4'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#1b1c15'; g.textAlign = 'center'; g.font = '600 84px Oswald, Impact, "Arial Narrow", sans-serif'; g.fillText('CAMP TOCCOA', 512, 84, 900); g.font = '400 34px Oswald, Impact, "Arial Narrow", sans-serif'; g.fillText('PARACHUTE INFANTRY  \u00B7  BAKER COMPANY', 512, 134, 900);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.3), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, color: 0xb9b4a6 })); m.position.set(0, 5.15, -37.91); m.receiveShadow = true; scene.add(m); }
  for (const sd of [-1, 1]) for (let i = 0; i < 28; i++) { const x = sd * (7.2 + i * 3); put(cyl(0.07, 0.09, 1.3, 5), C.wood, x, 0.65, -38); if (i < 27) for (const h of [0.5, 1.05]) put(bx(3, 0.09, 0.06), C.wood, x + sd * 1.5, h, -38); }
  addBox(4.4, 90, -38.2, -37.8); addBox(-90, -4.4, -38.2, -37.8);
  campGate(-120, false); campGate(156, true);   // the gates on the camp road, west and east
  fenceRun(-120, 76, 156, 76);   // and the fence closed along the south side
  buildHQ();
  // flagpole and flag
  const FX = HQ.x - 6.4, FZ = HQ.z + 9.4;   /* in front of headquarters, where a camp's flag flies */ put(cyl(0.06, 0.1, 12, 7), C.pole, FX, 6, FZ); put(cyl(0.5, 0.6, 0.3, 8), C.foot, FX, 0.15, FZ); for (let i = 0; i < 8; i++) put(new THREE.IcosahedronGeometry(0.15, 0), 0xe8e3d4, FX + Math.cos(i * 0.785) * 1.15, 0.09, FZ + Math.sin(i * 0.785) * 1.15, i, { lo: 0.85, hi: 1.05 }); addBox(FX - 0.5, FX + 0.5, FZ - 0.5, FZ + 0.5);
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#e9e4d6' : '#9c2b2b'; g.fillRect(0, i * 256 / 13, 256, 256 / 13 + 1); } g.fillStyle = '#27335c'; g.fillRect(0, 0, 104, 138); g.fillStyle = '#e9e4d6'; for (let r = 0; r < 6; r++) for (let q = 0; q < 8; q++) { g.beginPath(); g.arc(9 + q * 12.4, 13 + r * 22, 3, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const fg = new THREE.PlaneGeometry(2.9, 1.6, 7, 2), fp = fg.attributes.position; for (let i = 0; i < fp.count; i++) { const u = (fp.getX(i) + 1.45) / 2.9; fp.setZ(i, Math.sin(u * 7) * 0.16 * u); fp.setY(i, fp.getY(i) - u * u * 0.35); }
    const m = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9, flatShading: true })); m.position.set(FX + 1.5, 11, FZ); m.castShadow = true; scene.add(m); }
  jumpTower(JUMP.x, JUMP.z, -1); mockPlane(-72, -27); mockPlane(-86, -27);   // jump training at the edge of the PT field: the tower, and two mock aircraft bodies for practising the exit
  // crates and drums
  for (const [x, z, r, up] of [[RXO - 36, -4, 0.2, 0], [RXO - 37.4, -3.6, 1.1, 0], [RXO - 36.6, -4.2, 0.6, 1], [20, 24.6, 0.4, 0], [44.6, CZ - 5.2, 0, 0], [6.5, -33, 0.3, 0], [7.4, -34, 1.2, 0], [6.9, -33.4, 0.8, 1]]) { crate(x, 0.4 + up * 0.8, z, r, (x | 0) & 1); if (!up) addBox(x - 0.65, x + 0.65, z - 0.6, z + 0.6); }
  for (const [x, z] of [[RXO - 36, -6.2], [RXO - 35.1, -6.5], [43.3, CZ - 5.5], [8.4, -32.2]]) { drum(x, 0, z); addBox(x - 0.32, x + 0.32, z - 0.32, z + 0.32); }
  buildCourse(); buildRange(); buildWater(); buildVehicles(); buildClutter(); buildMess(); buildFloors();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(campParts.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(campParts.col, 3)); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, campMat); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
  if (calmParts.pos.length) { const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(calmParts.pos, 3)); cg.setAttribute('color', new THREE.Float32BufferAttribute(calmParts.col, 3)); cg.setAttribute('normal', new THREE.Float32BufferAttribute(calmParts.nor, 3)); const cm2 = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, envMapIntensity: 0.85, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide })); cm2.castShadow = cm2.receiveShadow = true; scene.add(cm2); }
  stats.campTris = campParts.pos.length / 9;
  buildTexParts();
}

