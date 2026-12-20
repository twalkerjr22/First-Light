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
  for (const [x, z, k] of [[-76, 33, 5], [-72, 44, 4], [-58.6, 30, 3], [-10, 29.4, 2], [22, 29.4, 4], [54, 29.6, 5], [66, 30.5, 3], [-41.5, 3.4, 4], [-41.5, -33.8, 3], [104, 24.8, 5], [12, 43, 3], [-20, 41, 2], [40, 41, 3]]) { for (let i = 0; i < k; i++) { const lv = i < 3 ? 0 : 1; crate(x + (i % 3) * 1.25 + (lv ? 0.6 : 0), 0.4 + lv * 0.8, z + (lv ? 0.1 : 0), (lrnd() - 0.5) * 0.3, (x * 7 + z | 0) & 1); } addBox(x - 0.6, x + Math.min(k, 3) * 1.25 - 0.6, z - 0.45, z + 0.45); }
  for (const [x, z, k] of [[-80, 46, 6], [-100, 38, 5], [-62, 44, 3], [70, 24.8, 4], [36, 29.5, 3], [-44, 29.5, 2]]) { for (let i = 0; i < k; i++) { const dx = x + (i % 3) * 0.62, dz = z + (i / 3 | 0) * 0.62; drum(dx, 0, dz, i % 4 === 3 ? 0x6b3a2c : V.od); } addBox(x - 0.3, x + 1.55, z - 0.3, z + (k > 3 ? 0.92 : 0.3)); }
  const duf = new THREE.CapsuleGeometry(0.19, 0.55, 2, 6).rotateZ(Math.PI / 2);
  for (const [x, z] of [[-86, 36.2], [-92, 36.4], [0, 29.4], [36, 44], [-32, 29.4], [76, 31], [94, 32]]) for (let i = 0; i < 4; i++) put(duf, 0x6b6b45, x + (lrnd() - 0.5) * 1.6, 0.2 + (i === 3 ? 0.34 : 0), z + (lrnd() - 0.5) * 0.9, lrnd() * 3, { lo: 0.8, hi: 1.05 });
  for (const [x, z, r] of [[26, 41, 1.57], [-6, 41, 1.57], [-24, 28.9, 0]]) {   // benches between the huts
    const c = Math.cos(r), s = Math.sin(r), P = (g, hex, lx, y, lz) => put(g, hex, x + lx * c + lz * s, y, z - lx * s + lz * c, r);
    P(bx(2.2, 0.07, 0.8), C.wood, 0, 0.76, 0); for (const sd of [-1, 1]) { P(bx(2.2, 0.06, 0.26), C.wood, 0, 0.45, sd * 0.72); P(bx(0.08, 0.76, 1.6), C.wallD, sd * 0.9, 0.38, 0); } addBox(x - 1.2, x + 1.2, z - 1.2, z + 1.2);
  }
  { const X = -66, Z = 11;   // water tower
    for (const [px, pz] of [[-1.9, -1.9], [1.9, -1.9], [-1.9, 1.9], [1.9, 1.9]]) put(cyl(0.13, 0.17, 9, 6), C.wood, X + px, 4.5, Z + pz);
    for (const y of [2.6, 5.6]) for (const sd of [-1, 1]) { put(bx(4, 0.12, 0.12), C.wood, X, y, Z + sd * 1.9); put(bx(0.12, 0.12, 4), C.wood, X + sd * 1.9, y, Z); }
    put(bx(4.7, 0.16, 4.7), C.wood, X, 9.0, Z); put(cyl(2.7, 2.7, 3.4, 12), 0x8a6c48, X, 10.8, Z, 0, { lo: 0.78, hi: 1.05 }); put(new THREE.ConeGeometry(3.0, 1.3, 12), C.roof, X, 13.15, Z, 0, { lo: 0.9, hi: 1.25 }); for (const y of [9.7, 10.8, 11.9]) put(cyl(2.74, 2.74, 0.07, 12), C.steel, X, y, Z);
    addBox(X - 2.1, X + 2.1, Z - 2.1, Z + 2.1); }
  for (let x = -120; x <= 120; x += 30) { put(cyl(0.09, 0.12, 7.5, 6), C.wood, x, 3.75, 24.6); put(bx(0.1, 0.1, 1.5), C.wood, x, 7.1, 24.6); addBox(x - 0.12, x + 0.12, 24.48, 24.72); if (x < 120) for (const dz of [-0.6, 0.6]) put(bx(30, 0.03, 0.03), 0x1c1c1c, x + 15, 7.12, 24.6 + dz, 0, flat(1)); }   // power poles along the company street
  for (const [x, z, yaw, text] of [[46.5, -15.5, -Math.PI / 2, 'OBSTACLE COURSE'], [-39.5, -31, Math.PI / 2, 'RIFLE RANGE'], [-70, 31, Math.PI, 'MOTOR POOL'], [-5.6, -36.5, 0, 'THE MOUNTAIN'], [8, 29.6, Math.PI, 'BAKER CO.']]) {   // painted signposts
    put(bx(0.1, 1.9, 0.1), C.wood, x, 0.95, z, yaw); put(bx(1.66, 0.46, 0.05), C.wallD, x, 1.75, z, yaw); const m = textPlane(text); m.position.set(x + Math.sin(yaw) * 0.032, 1.75, z + Math.cos(yaw) * 0.032); m.rotation.y = yaw; scene.add(m); }
  const st = glowTex([[0, 'rgba(255,255,255,.9)'], [1, 'rgba(255,255,255,0)']]);
  for (let i = 0, n = LOW ? 5 : 9; i < n; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: st, color: 0xc9c2b4, transparent: true, depthWrite: false, opacity: 0, fog: false })); sp.userData.age = i / n; scene.add(sp); smoke.push(sp); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.18, 0, 0, -0.12, 0.55, 0.16, -0.05, 0, 0, -0.12, 0, 0, 0.18, -0.55, 0.16, -0.05], 3));   // birds wheeling over camp
  birds = new THREE.InstancedMesh(bg, new THREE.MeshBasicMaterial({ color: 0x1d1d1d, side: THREE.DoubleSide, fog: false }), 12); birds.frustumCulled = false; scene.add(birds);
  birdData = Array.from({ length: 12 }, (_, i) => ({ cx: -40 + (i % 3) * 50, cz: -40 + (i % 2) * 30, r: 26 + lrnd() * 30, h: 34 + lrnd() * 26, w: 0.25 + lrnd() * 0.2, a: lrnd() * 6.28 }));
}
function buildCamp() {
  for (const b of [-48, -16, 16, 48]) barracks(b, 34);
  for (const b of [-32, 0, 32]) barracks(b, 48);
  for (let i = 0; i < 7; i++) { calmOn = LOOK && i === 0; tent(72 + i * 9, 36 + (i % 2) * 9); calmOn = false; }   // squad tents (in the look test the first is built in the calmer look)
  // the gate, its sign, and a rail fence running out from it
  for (const sd of [-1, 1]) { put(cyl(0.2, 0.27, 5.8, 7), C.wood, sd * 4.2, 2.9, -38); addBox(sd * 4.2 - 0.27, sd * 4.2 + 0.27, -38.27, -37.73); }
  put(bx(9, 1.5, 0.16), C.wood, 0, 5.15, -38, 0, { lo: 0.85, hi: 1.05 });
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#d8cfb4'; g.fillRect(0, 0, 1024, 160); g.fillStyle = '#1b1c15'; g.textAlign = 'center'; g.font = '600 84px Oswald, Impact, "Arial Narrow", sans-serif'; g.fillText('CAMP TOCCOA', 512, 84, 900); g.font = '400 34px Oswald, Impact, "Arial Narrow", sans-serif'; g.fillText('PARACHUTE INFANTRY  \u00B7  BAKER COMPANY', 512, 134, 900);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.3), new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, color: 0xb9b4a6 })); m.position.set(0, 5.15, -37.91); m.receiveShadow = true; scene.add(m); }
  for (const sd of [-1, 1]) for (let i = 0; i < 28; i++) { const x = sd * (7.2 + i * 3); put(cyl(0.07, 0.09, 1.3, 5), C.wood, x, 0.65, -38); if (i < 27) for (const h of [0.5, 1.05]) put(bx(3, 0.09, 0.06), C.wood, x + sd * 1.5, h, -38); }
  addBox(4.4, 90, -38.2, -37.8); addBox(-90, -4.4, -38.2, -37.8);
  // flagpole and flag
  put(cyl(0.06, 0.1, 12, 7), C.pole, -14, 6, 4); put(cyl(0.5, 0.6, 0.3, 8), C.foot, -14, 0.15, 4); addBox(-14.5, -13.5, 3.5, 4.5);
  { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#e9e4d6' : '#9c2b2b'; g.fillRect(0, i * 256 / 13, 256, 256 / 13 + 1); } g.fillStyle = '#27335c'; g.fillRect(0, 0, 104, 138); g.fillStyle = '#e9e4d6'; for (let r = 0; r < 6; r++) for (let q = 0; q < 8; q++) { g.beginPath(); g.arc(9 + q * 12.4, 13 + r * 22, 3, 0, 7); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const fg = new THREE.PlaneGeometry(2.9, 1.6, 7, 2), fp = fg.attributes.position; for (let i = 0; i < fp.count; i++) { const u = (fp.getX(i) + 1.45) / 2.9; fp.setZ(i, Math.sin(u * 7) * 0.16 * u); fp.setY(i, fp.getY(i) - u * u * 0.35); }
    const m = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.9, flatShading: true })); m.position.set(-12.5, 11, 4); m.castShadow = true; scene.add(m); }
  // jump tower
  { const X = 96, Z = 14; for (const [px, pz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) put(cyl(0.14, 0.18, 11, 6), C.wood, X + px, 5.5, Z + pz);
    for (let y = 2.2; y < 11; y += 2.9) for (const sd of [-2, 2]) { put(bx(4.4, 0.16, 0.16), C.wood, X, y, Z + sd); put(bx(0.16, 0.16, 4.4), C.wood, X + sd, y, Z); }
    for (let y = 0.8; y < 9; y += 2.9) for (const sd of [-2, 2]) put(bx(4.9, 0.12, 0.12), C.wood, X, y + 1.45, Z + sd, 0, { rz: 0.63 });
    put(bx(5, 0.2, 5), C.wood, X, 10.4, Z); put(bx(5, 2.2, 0.12), C.wall, X, 11.6, Z + 2.5); put(bx(0.12, 2.2, 5), C.wall, X - 2.5, 11.6, Z); put(bx(5.6, 0.14, 5.6), C.roof, X, 13.4, Z); for (const [px, pz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) put(bx(0.12, 2.9, 0.12), C.wood, X + px, 11.95, Z + pz);
    put(cyl(0.025, 0.025, 46, 4), C.steel, X + 22, 7.4, Z, 0, { rz: Math.PI / 2 - 0.2 }); put(cyl(0.12, 0.16, 4, 6), C.wood, X + 44, 2, Z); addBox(X - 2.3, X + 2.3, Z - 2.3, Z + 2.3); }
  // crates and drums
  for (const [x, z, r, up] of [[-36, -4, 0.2, 0], [-37.4, -3.6, 1.1, 0], [-36.6, -4.2, 0.6, 1], [20, 24.6, 0.4, 0], [44, -4, 0, 0], [6.5, -33, 0.3, 0], [7.4, -34, 1.2, 0], [6.9, -33.4, 0.8, 1]]) { crate(x, 0.4 + up * 0.8, z, r, (x | 0) & 1); if (!up) addBox(x - 0.65, x + 0.65, z - 0.6, z + 0.6); }
  for (const [x, z] of [[-34, -6], [-33.1, -6.3], [46, -5.5], [8.4, -32.2]]) { drum(x, 0, z); addBox(x - 0.32, x + 0.32, z - 0.32, z + 0.32); }
  buildCourse(); buildRange(); buildWater(); buildVehicles(); buildClutter(); buildMess(); buildFloors();
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(campParts.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(campParts.col, 3)); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, campMat); mesh.castShadow = mesh.receiveShadow = true; scene.add(mesh);
  if (calmParts.pos.length) { const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(calmParts.pos, 3)); cg.setAttribute('color', new THREE.Float32BufferAttribute(calmParts.col, 3)); cg.setAttribute('normal', new THREE.Float32BufferAttribute(calmParts.nor, 3)); const cm2 = new THREE.Mesh(cg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, envMapIntensity: 0.85, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide })); cm2.castShadow = cm2.receiveShadow = true; scene.add(cm2); }
  stats.campTris = campParts.pos.length / 9;
}

