// ---------- the combat arena's town (29 Dec) ----------
// Troy: "maybe use a European town for our combat area since that's what will be happening"; "We really need the town because it will give us the proper environment";
// "Make sure you understand the art style. Look at the camp first to see it"; "Make sure the town is accurate as possible. Use Birds Eye view photos too to get a look at the layout".
//
// The place is the church square of Sainte-Marie-du-Mont, behind Utah Beach, where men of the 506th fought on D-Day. Laid out from the map and the air photograph of the square as it
// stands, and dressed from the Signal Corps photographs of 7 to 12 June 1944. What is true to the place and what was moved to fit the fight is written in docs/arena.md.
// Every building stands on its real outline (19-arena-town-map.js), at its real angle. Everything is measured from the middle of the fight in (u, v); see TWN_O below.
//
// The look is the camp's own (05-camp-buildings.js): big plain shapes in a flat warm colour that lightens toward the top, each face a touch different from the next, crisp pale trim,
// and surfaces the game draws for itself (courses of stone, slates, brick). Nothing here is a photograph.
const TWN = { b: null, xf: null, signs: [], thin: null };
const TW_UV = { stone: [2.4, 2.4], slate: [1.6, 0.8], brick: [0.533, 0.267], wood: [1.2, 0.3] };   // metres to one picture
const TW_WALL = [0xe0d9c6, 0xd6d0bf, 0xe6dec8, 0xcfc8b6, 0xdcd4c0], TW_RENDER = [0xdcd3b8, 0xcfc4a6, 0xe2d9c0, 0xc9bda0], TW_SHUT = [0xe9e4d3, 0x8f9da8, 0x7f9076, 0x6e4c38, 0xe9e4d3, null, 0x8b3a31], TW_DOOR = [0x5d4632, 0x47604f, 0x4f5d6b, 0x6b4a34, 0x7a2f28];
const TW_SLATE = 0x646a75, TW_TRIM = 0xe3dbc4, TW_BRICK = 0xb06a52;
const twQ = new THREE.Quaternion(), twE = new THREE.Euler(), twM = new THREE.Matrix4(), twV = new THREE.Vector3(), twOne = new THREE.Vector3(1, 1, 1), twC = new THREE.Color(), twW = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], twN = new THREE.Vector3(), twA = new THREE.Vector3(), twB = new THREE.Vector3(), twT = new THREE.Vector3(), twU = new THREE.Vector3();

// One painted piece, as the camp's put() makes them: darker at the foot, lighter at the top, each face a little different. o.tex lays a drawn surface on it, set out in the world so that
// courses run level and meet from one piece to the next: 'stone', 'slate', 'brick', 'wood' (o.up: the grain runs upward).
function twPut(geo, hex, x, y, z, ry = 0, o = {}) {
  const kind = o.tex || 'flat', B = TWN.b[kind] || (TWN.b[kind] = { pos: [], col: [], uv: [] }), g = geo.index ? geo.toNonIndexed() : geo, p = g.attributes.position; g.computeBoundingBox();
  const y0 = g.boundingBox.min.y, y1 = g.boundingBox.max.y, lo = o.lo ?? 0.82, hi = o.hi ?? 1.05, jit = o.jit ?? (kind === 'flat' ? 0.07 : 0.03), S = TW_UV[kind] || [1, 1], t = [0, 0, 0];
  if (TWN.xf) { const F = TWN.xf, lx = x, lz = z; x = F.X + lx * F.c + lz * F.s; z = F.Z - lx * F.s + lz * F.c; ry += F.ry; }
  twQ.setFromEuler(twE.set(o.rx || 0, ry, o.rz || 0)); twM.compose(twV.set(x, y, z), twQ, twOne); twC.set(hex); const seed = B.pos.length;
  for (let i = 0; i < p.count; i += 3) { const f = 1 - jit / 2 + jit * hash((i / 6 | 0) * 31 + seed, hex & 1023);
    for (let k = 0; k < 3; k++) { twW[k].fromBufferAttribute(p, i + k); t[k] = y1 > y0 ? (twW[k].y - y0) / (y1 - y0) : 1; twW[k].applyMatrix4(twM); }
    twN.crossVectors(twA.subVectors(twW[1], twW[0]), twB.subVectors(twW[2], twW[0])).normalize();
    if (Math.abs(twN.y) > 0.985) { twT.set(1, 0, 0); twU.set(0, 0, 1); } else { twT.set(twN.z, 0, -twN.x).normalize(); twU.crossVectors(twN, twT); }   // along the face, level; and up it
    for (let k = 0; k < 3; k++) { const sh = lerp(lo, hi, t[k]) * f, W = twW[k], a = W.dot(twT), b = W.dot(twU); B.pos.push(W.x, W.y, W.z); B.col.push(twC.r * sh, twC.g * sh, twC.b * sh); if (o.up) B.uv.push(b / S[0], a / S[1]); else B.uv.push(a / S[0], b / S[1]); } }
}
function twRot(X, Z, ry, fn) { const k = TWN.xf; TWN.xf = { X, Z, ry, c: Math.cos(ry), s: Math.sin(ry) }; fn(); TWN.xf = k; }   // what fn puts up is turned about (X, Z): its own +z faces the way ry says
const twGeo = a => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); return g; };
const twQuad = (a, b, c, d) => twGeo([...a, ...b, ...c, ...a, ...c, ...d]), twTri = (a, b, c) => twGeo([...a, ...b, ...c]);
// It stops a man and a bullet. The game stops you with boxes that lie square to the world, so a thing that stands at an angle (nearly every real house does) is ringed with a chain of
// small ones along its walls.
function twSolid(x0, x1, z0, z1, h, y0 = 0) { const F = TWN.xf || { X: 0, Z: 0, c: 1, s: 0, ry: 0 }, W = (x, z) => [F.X + x * F.c + z * F.s, F.Z - x * F.s + z * F.c];
  if (Math.abs(Math.sin(2 * F.ry)) < 0.03) { const a = W(x0, z0), b = W(x1, z1); ARENA.cover.push([Math.min(a[0], b[0]), Math.max(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[1], b[1]), y0, h]); return; }
  const g = Math.min(0.28, Math.abs(x1 - x0) / 2 - 0.02, Math.abs(z1 - z0) / 2 - 0.02), C = [W(x0 + g, z0 + g), W(x1 - g, z0 + g), W(x1 - g, z1 - g), W(x0 + g, z1 - g)];
  for (let k = 0; k < 4; k++) { const a = C[k], b = C[(k + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.5)); for (let i = 0; i < n; i++) { const x = lerp(a[0], b[0], (i + 0.5) / n), z = lerp(a[1], b[1], (i + 0.5) / n); ARENA.cover.push([x - 0.3, x + 0.3, z - 0.3, z + 0.3, y0, h]); } } }
function twArch(w, h) {   // a pointed opening, as the church's are: straight sides, then two arcs meeting at the top
  const s = new THREE.Shape(), hs = h - 0.866 * w; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, hs);
  for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI / 3; s.lineTo(-w / 2 + w * Math.cos(a), hs + w * Math.sin(a)); }
  for (let i = 7; i >= 0; i--) { const a = Math.PI - (i / 8) * Math.PI / 3; s.lineTo(w / 2 + w * Math.cos(a), hs + w * Math.sin(a)); } return new THREE.ShapeGeometry(s); }
// ---- the map, turned into the fight's own measure ----
// The fight is set where the real ground gives it: the enemy along the north-west edge of the churchyard, our men 20 m off in the small place by the war memorial. (u, v) are metres
// from the middle of that: u toward our side (north-west on the map), v along the lines (north-east). Nothing is mirrored.
const TWN_O = [-20.44, 14.18], TWN_D = [0.4386, 0.8988];
const twR = (x, y) => { const rx = x - TWN_O[0], ry = y - TWN_O[1]; return [-rx * TWN_D[1] + ry * TWN_D[0], rx * TWN_D[0] + ry * TWN_D[1]]; };
const twPts = s => { const a = s.split(' ').map(Number), P = []; for (let i = 0; i < a.length; i += 2) P.push(twR(a[i], a[i + 1])); return P; };
const twArea = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
const twIn = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const twSegD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
function twObb(P) { let best = null;   // the smallest rectangle that holds an outline, lying along one of its own walls
  for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1.2) continue; const ex = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], ey = [-ex[1], ex[0]]; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const r of P) { const a = r[0] * ex[0] + r[1] * ex[1], b = r[0] * ey[0] + r[1] * ey[1]; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); } const A = (a1 - a0) * (b1 - b0); if (!best || A < best.A) best = { A, ex, ey, a0, a1, b0, b1 }; } return best; }
function twSplit(P, depth = 0) {   // an L or a T is cut into plain blocks: at an inside corner, the wall that runs into it is carried on until it meets the far side
  if (twArea(P) < 0) P = P.slice().reverse(); const O = twObb(P), n = P.length; if (!O) return []; if (twArea(P) / O.A > 0.8 || depth > 3 || n < 5) return [P];
  for (let i = 0; i < n; i++) { const a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n]; if ((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) >= -0.05) continue; const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); if (L < 0.8) continue; const ux = dx / L, uy = dy / L; let bt = 1e9, bj = -1;
    for (let j = 0; j < n; j++) { if (j === i || j === (i + n - 1) % n) continue; const p = P[j], q = P[(j + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], den = ux * ey - uy * ex; if (Math.abs(den) < 1e-6) continue; const t = ((p[0] - b[0]) * ey - (p[1] - b[1]) * ex) / den, k = ((p[0] - b[0]) * uy - (p[1] - b[1]) * ux) / den; if (t > 0.05 && k >= 0 && k <= 1 && t < bt) { bt = t; bj = j; } }
    if (bj < 0) continue; const h = [b[0] + ux * bt, b[1] + uy * bt], A1 = [], A2 = [h]; for (let k = i; ; k = (k + 1) % n) { A1.push(P[k]); if (k === bj) break; } A1.push(h); for (let k = (bj + 1) % n; k !== i; k = (k + 1) % n) A2.push(P[k]); A2.push(b);
    return [...twSplit(A1, depth + 1), ...twSplit(A2, depth + 1)]; } return [P]; }
// ---- the surfaces the town draws for itself ----
function townStoneTex() {   // limestone rubble brought to courses, as the Plain builds: rows of uneven height, stones of uneven length with rounded corners, set in pale lime mortar that is lighter
  // than the stone (dark joints round even blocks read as brick; Troy had said the arena's first stone did). One picture is 2.4 m square
  const W = 512, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = texRng(60644); g.fillStyle = '#e6dfcc'; g.fillRect(0, 0, W, H);
  let y = 0; while (y < H - 1) { let h = 26 + r() * 34; if (H - y - h < 26) h = H - y; const ws = []; let sum = 0; while (sum < W) { const w = (r() < 0.2 ? 26 : 40) + r() * 92; ws.push(w); sum += w; } const k = W / sum; let x = r() * 90;
    for (const w0 of ws) { const w = w0 * k, l = 194 + r() * 40, warm = r() < 0.3 ? 7 : r() < 0.15 ? -5 : 0, a = 2.2 + r() * 2.2, dy = (r() - 0.5) * 3, rad = 4 + r() * 5;
      for (const o of [0, -W]) { const X = x + o; if (X + w < 0 || X > W) continue; const bw = w - 2 * a, bh = h - 2 * a;
        g.fillStyle = 'rgba(70,60,44,.22)'; g.beginPath(); g.roundRect(X + a + 0.6, y + a + dy + 1.6, bw, bh, rad); g.fill();   /* the stone's shadow in the joint under it */
        g.fillStyle = `rgb(${l + warm | 0},${l - 2 | 0},${l - 10 - warm | 0})`; g.beginPath(); g.roundRect(X + a, y + a + dy, bw, bh, rad); g.fill(); g.save(); g.clip();
        for (let q = 0; q < 3; q++) { g.fillStyle = r() < 0.5 ? `rgba(255,252,240,${0.06 + r() * 0.1})` : `rgba(80,68,48,${0.04 + r() * 0.07})`; g.fillRect(X + a + r() * (bw * 0.6), y + a + r() * (bh * 0.6), bw * (0.25 + r() * 0.4), 3 + r() * (bh * 0.35)); }   /* brush marks */
        for (let q = 0; q < 3; q++) { g.fillStyle = `rgba(70,60,46,${0.08 + r() * 0.1})`; g.fillRect(X + a + 3 + r() * (bw - 8), y + a + 3 + r() * (bh - 8), 1.5 + r() * 2, 1.5 + r() * 2); }   /* pits */
        g.fillStyle = 'rgba(255,255,255,.16)'; g.fillRect(X + a, y + a + dy, bw, 2.4); g.restore(); }
      x += w; if (x >= W) x -= W; }
    y += h; }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function townSlateTex() {   // slates in courses of 0.2 m, each row set half a slate along from the last; the lower edge of a slate throws a line of shadow. One picture is 1.6 m by 0.8 m
  const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = texRng(1944); g.fillStyle = '#8b8f96'; g.fillRect(0, 0, W, H); const sw = W / 6;
  for (let j = 0; j < 4; j++) for (let i = -1; i < 6; i++) { const l = 188 + r() * 46; for (const o of [0, W]) { const X = i * sw + (j & 1) * sw / 2 + o, Y = j * 64; if (X > W) continue;
    g.fillStyle = `rgb(${l - 6 | 0},${l - 2 | 0},${Math.min(255, l + 5) | 0})`; g.fillRect(X + 1, Y + 1, sw - 2, 62);
    g.fillStyle = r() < 0.5 ? `rgba(255,255,255,${0.05 + r() * 0.07})` : `rgba(40,44,52,${0.05 + r() * 0.07})`; g.fillRect(X + 3 + r() * 30, Y + 8 + r() * 30, 20 + r() * 40, 5 + r() * 12);
    g.fillStyle = 'rgba(255,255,255,.14)'; g.fillRect(X + 1, Y + 1, sw - 2, 2); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(X + 1, Y + 58, sw - 2, 5); } }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
function twMat(kind) { if (kind === 'flat') return campMat; if (kind === 'wood') return woodMat();
  return new THREE.MeshStandardMaterial({ map: kind === 'stone' ? townStoneTex() : kind === 'slate' ? townSlateTex() : blockTexture(), vertexColors: true, flatShading: true, roughness: 0.92, metalness: 0, envMapIntensity: 0.85, side: THREE.DoubleSide, shadowSide: THREE.DoubleSide }); }
function twEnd(G) {
  for (const kind in TWN.b) { const T = TWN.b[kind]; if (!T.pos.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(T.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(T.col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T.uv, 2)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, kind === 'thin' ? campMat : twMat(kind)); m.castShadow = kind !== 'thin'; m.receiveShadow = true; G.add(m); stats.townTris = (stats.townTris || 0) + T.pos.length / 9; }
  for (const s of TWN.signs) { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * s.h / s.w); const g = c.getContext('2d'); g.fillStyle = s.bg; g.fillRect(0, 0, c.width, c.height); g.fillStyle = s.fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let px = c.height * 0.66; g.font = `700 ${px}px Georgia, "Times New Roman", serif`; const tw = g.measureText(s.text).width; if (tw > c.width * 0.9) { px *= c.width * 0.9 / tw; g.font = `700 ${px}px Georgia, "Times New Roman", serif`; } g.fillText(s.text, c.width / 2, c.height * 0.54);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, metalness: 0 })); m.position.set(s.x, s.y, s.z); m.rotation.y = s.ry; G.add(m); }
  TWN.b = null; TWN.signs = []; }

// ---- a house of the bourg: limestone rubble (or rendered), dressed stone round the openings, a steep slate roof with its ridge along its length, chimneys on the gables, shutters,
// sometimes a dormer or a shop front. o.faces says what each of its four sides gets (the long side its own +z looks along, the other long side, the two gable ends): 'door', 'win'
// or nothing, which is how a side built against a neighbour or looking on nothing is left. ----
function twHouse(X, Z, w, d, ry, o = {}) {
  const sd = o.seed ?? Math.round(X * 7.3 + Z * 13.7), R = k => hash(sd, k), pick = (L, k) => L[Math.min(L.length - 1, (R(k) * L.length) | 0)], hw = w / 2, hd = d / 2, small = d < 5.2 || w * d < 34;
  const eave = o.eave ?? (small ? 2.7 + R(1) * 0.7 : 5.5 + R(1) * 1.3), rise = Math.min(hd * (1.05 + R(2) * 0.15), small ? 2.6 : 5.4), ridge = eave + rise, render = o.render ?? (!small && R(4) < 0.26), wall = render ? pick(TW_RENDER, 7) : (o.wall ?? pick(TW_WALL, 3)), wt = render ? undefined : 'stone';
  const trim = o.trim ?? TW_TRIM, shut = o.shut === undefined ? pick(TW_SHUT, 5) : o.shut, doorC = pick(TW_DOOR, 6), slate = o.slate ?? TW_SLATE, faces = o.faces || ['door', null, null, null], m = rise / hd;
  twRot(X, Z, ry, () => {
    twPut(bx(w, eave, d), wall, 0, eave / 2, 0, 0, { tex: wt, lo: 0.84, hi: 1.03 }); twPut(bx(w + 0.1, 0.42, d + 0.1), wall, 0, 0.21, 0, 0, { tex: wt, lo: 0.7, hi: 0.78 });
    for (const sx of [-1, 1]) twPut(twTri([sx * hw, eave, -hd], [sx * hw, eave, hd], [sx * hw, ridge, 0]), wall, 0, 0, 0, 0, { tex: wt, lo: 1.03, hi: 1.06 });
    const ov = 0.3, g = 0.14, ye = eave - m * ov + 0.05, yr = ridge + 0.05;
    for (const s of [-1, 1]) { twPut(twQuad([-hw - g, ye, s * (hd + ov)], [hw + g, ye, s * (hd + ov)], [hw + g, yr, 0], [-hw - g, yr, 0]), slate, 0, 0, 0, 0, { tex: 'slate', lo: 0.9, hi: 1.06 }); twPut(bx(w + 2 * g, 0.12, 0.1), 0x4a4338, 0, ye - 0.03, s * (hd + ov - 0.04), 0, flat(0.9)); }
    twPut(bx(w + 2 * g + 0.04, 0.09, 0.26), 0x3f434a, 0, yr + 0.02, 0, 0, flat(1));
    if (!small) for (const sx of [-1, 1]) { if (o.chim === 0 || R(10 + sx + (o.part || 0)) < 0.3) continue; const brick = R(12 + sx) < 0.55, hC = 1.5 + R(14 + sx) * 0.6, cxp = sx * (hw - 0.52);
      twPut(bx(0.72, hC + 0.9, 1.02), brick ? TW_BRICK : wall, cxp, ridge + hC / 2 - 0.45, 0, 0, { tex: brick ? 'brick' : wt, lo: 0.9, hi: 1.04 }); twPut(bx(0.86, 0.1, 1.16), trim, cxp, ridge + hC + 0.05, 0, 0, flat(1)); for (const pz of [-0.25, 0.25]) twPut(cyl(0.1, 0.12, 0.36, 7), 0xb5714f, cxp, ridge + hC + 0.28, pz, 0, { lo: 0.85, hi: 1.05 }); }
    twSolid(-hw, hw, -hd, hd, ridge); });
  // one side's openings, set out in that side's own frame (its +z is the way the side looks)
  const side = (rot, len, zf, kind, long, fk) => twRot(X, Z, ry + rot, () => { const h2 = len / 2, n = Math.max(1, Math.round(len / 2.9)), bw = len / n, shop = kind === 'door' && long ? o.shop : null, door = kind !== 'door' ? -1 : shop ? (R(20) < 0.5 ? 0 : n - 1) : Math.min(n - 1, (R(20 + fk) * n) | 0);
    const win = (x, y0, ww, hh, sh) => { twPut(bx(ww + 0.3, hh + 0.3, 0.1), trim, x, y0 + hh / 2, zf + 0.03, 0, { lo: 0.95, hi: 1.04 }); twPut(bx(ww, hh, 0.06), C.glass, x, y0 + hh / 2, zf + 0.07, 0, { lo: 1.0, hi: 1.9, jit: 0 });
      twPut(bx(0.05, hh, 0.03), 0xece7d6, x, y0 + hh / 2, zf + 0.11, 0, flat(1)); for (const k of [1 / 3, 2 / 3]) twPut(bx(ww, 0.045, 0.03), 0xece7d6, x, y0 + hh * k, zf + 0.11, 0, flat(1)); twPut(bx(ww + 0.42, 0.09, 0.22), trim, x, y0 - 0.1, zf + 0.1, 0, flat(1.03));
      if (sh != null && bw > 2.5) for (const s of [-1, 1]) { const lw = ww / 2 + 0.02, sx = x + s * (ww / 2 + 0.17 + lw / 2); twPut(bx(lw, hh + 0.06, 0.05), sh, sx, y0 + hh / 2, zf + 0.035, 0, { lo: 0.9, hi: 1.04 }); for (const k of [0.18, 0.82]) twPut(bx(lw - 0.06, 0.07, 0.025), sh, sx, y0 + hh * k, zf + 0.07, 0, flat(0.8)); } };
    const doorAt = x => { twPut(bx(1.3, 2.52, 0.1), trim, x, 1.26, zf + 0.03, 0, { lo: 0.95, hi: 1.04 }); twPut(bx(1.0, 2.02, 0.07), doorC, x, 1.03, zf + 0.07, 0, { tex: 'wood', up: true, lo: 0.86, hi: 1.02 }); if (eave > 2.9) { twPut(bx(1.0, 0.3, 0.05), C.glass, x, 2.23, zf + 0.07, 0, { lo: 1, hi: 1.2, jit: 0 }); twPut(bx(0.05, 0.3, 0.03), 0xece7d6, x, 2.23, zf + 0.1, 0, flat(1)); } twPut(bx(1.6, 0.16, 0.5), trim, x, 0.08, zf + 0.25, 0, flat(0.94)); twPut(bx(0.06, 0.06, 0.06), 0x2c2a26, x + 0.36, 1.05, zf + 0.12, 0, flat(1)); };
    if (long && !render) for (const sx of [-1, 1]) for (let q = 0; q * 0.46 < eave - 0.5; q++) { const l = q % 2 ? 0.52 : 0.32; twPut(bx(l, 0.36, 0.07), trim, sx * (h2 - l / 2), 0.62 + q * 0.46, zf + 0.012, 0, { lo: 0.95, hi: 1.03, jit: 0.05 }); }   // dressed stones at the corners, long and short by turns
    if (eave >= 4.6) for (let i = 0; i < n; i++) win(-h2 + (i + 0.5) * bw, eave - 2.45, 1.0, 1.4, shut);
    if (shop && n > 1) { const i0 = door === 0 ? 1 : 0, i1 = door === 0 ? n - 1 : n - 2, xa = -h2 + i0 * bw + 0.3, xb = -h2 + (i1 + 1) * bw - 0.3, W2 = xb - xa, xm = (xa + xb) / 2, col = shop.col;
      twPut(bx(W2, 2.35, 0.12), col, xm, 1.4, zf + 0.04, 0, { lo: 0.86, hi: 1.02 }); twPut(bx(W2 - 0.36, 1.45, 0.05), C.glass, xm, 1.62, zf + 0.09, 0, { lo: 1.0, hi: 1.9, jit: 0 }); for (let q = 1, nm = Math.max(2, Math.round(W2 / 1.2)); q < nm; q++) twPut(bx(0.06, 1.45, 0.04), col, xa + 0.18 + q * (W2 - 0.36) / nm, 1.62, zf + 0.12, 0, flat(0.95));
      twPut(bx(W2 + 0.2, 0.52, 0.12), col, xm, 2.86, zf + 0.06, 0, { lo: 0.78, hi: 0.86 }); twPut(bx(W2 + 0.3, 0.07, 0.2), trim, xm, 3.15, zf + 0.08, 0, flat(1));
      const F = TWN.xf, lz = zf + 0.125; TWN.signs.push({ text: shop.text, bg: '#' + new THREE.Color(col).multiplyScalar(0.8).getHexString(), fg: '#e9dfc2', w: Math.min(W2 - 0.1, shop.text.length * 0.34 + 0.6), h: 0.4, x: F.X + xm * F.c + lz * F.s, y: 2.86, z: F.Z - xm * F.s + lz * F.c, ry: F.ry }); doorAt(-h2 + (door + 0.5) * bw); }
    else for (let i = 0; i < n; i++) { const x = -h2 + (i + 0.5) * bw; if (i === door) doorAt(x); else if (!small || kind === 'door' || i % 2 === 0) win(x, small ? 0.95 : 1.02, small ? 0.8 : 1.0, small ? 1.0 : 1.5, shut); }
    if (long && !small && kind === 'door') { const nd = o.dorm ?? (R(30) < 0.42 ? 1 + ((R(31) * 2) | 0) : 0); for (let q = 0; q < nd; q++) { const x = -h2 + (((q + 0.5) / nd) * n | 0) * bw + bw / 2, by = eave + 0.18, hh = 1.15, zz = zf - 0.3, yT = by + hh, zb = zf - (yT - eave) / m, zr = zf - (yT + 0.45 - eave) / m;
        twPut(bx(1.0, hh, 0.1), render ? wall : trim, x, by + hh / 2, zz, 0, { lo: 0.92, hi: 1.02 }); twPut(bx(0.6, 0.76, 0.05), C.glass, x, by + 0.52, zz + 0.06, 0, { lo: 1.0, hi: 1.6, jit: 0 }); twPut(bx(0.04, 0.76, 0.03), 0xece7d6, x, by + 0.52, zz + 0.09, 0, flat(1));
        for (const s of [-1, 1]) { twPut(bx(0.08, hh, zz - zb), wall, x + s * 0.46, by + hh / 2, (zz + zb) / 2, 0, { lo: 0.9, hi: 1.0 }); twPut(twQuad([x + s * 0.64, yT - 0.06, zz + 0.14], [x, yT + 0.45, zz + 0.14], [x, yT + 0.45, zr], [x + s * 0.64, yT - 0.06, zb]), slate, 0, 0, 0, 0, { tex: 'slate', lo: 0.96, hi: 1.04 }); }
        twPut(twTri([x - 0.5, yT, zz + 0.05], [x + 0.5, yT, zz + 0.05], [x, yT + 0.4, zz + 0.05]), render ? wall : trim, 0, 0, 0, 0, flat(1)); } }
    if (kind === 'door') { twPut(bx(len, 0.07, 1.15), 0xa39a86, 0, 0.035, zf + 0.575, 0, { lo: 0.95, hi: 1.0, jit: 0.05 }); twPut(bx(len, 0.11, 0.14), 0xbdb5a2, 0, 0.055, zf + 1.2, 0, flat(1)); } });   // a strip of paving along the street front and its kerb
  [[0, w, hd, true], [Math.PI, w, hd, true], [Math.PI / 2, d, hw, false], [-Math.PI / 2, d, hw, false]].forEach(([rot, len, zf, long], k) => { if (faces[k]) side(rot, len, zf, faces[k], long, k); });
}
// a wall of the same stone, capped. Straight along u or v it is one block; at any other angle it stops you with a chain of small ones.
function twWall(u0, v0, u1, v1, h, th = 0.46, o = {}) { const x0 = AR.cx + u0, z0 = AR.cz + v0, x1 = AR.cx + u1, z1 = AR.cz + v1, L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
  twPut(bx(L, h, th), o.col ?? 0xd6cfbd, xm, h / 2, zm, ry, { tex: 'stone', lo: 0.8, hi: 1.03 }); twPut(bx(L + 0.04, 0.09, th + 0.1), o.cap ?? 0xd9d2bd, xm, h + 0.045, zm, ry, { lo: 0.96, hi: 1.02, jit: 0.05 });
  if (Math.abs(x1 - x0) < 0.01) ARENA.cover.push([x0 - th / 2, x0 + th / 2, Math.min(z0, z1), Math.max(z0, z1), 0, h]); else if (Math.abs(z1 - z0) < 0.01) ARENA.cover.push([Math.min(x0, x1), Math.max(x0, x1), z0 - th / 2, z0 + th / 2, 0, h]);
  else for (let i = 0, n = Math.ceil(L / 0.42); i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n), r = Math.max(th / 2, 0.25); ARENA.cover.push([x - r, x + r, z - r, z + r, 0, h]); } }
const twPier = (u, v, h = 1.5) => { twPut(bx(0.6, h, 0.6), 0xd6cfbd, AR.cx + u, h / 2, AR.cz + v, 0, { tex: 'stone', lo: 0.82, hi: 1.03 }); twPut(bx(0.74, 0.12, 0.74), TW_TRIM, AR.cx + u, h + 0.06, AR.cz + v, 0, flat(1)); twPut(cyl(0, 0.46, 0.34, 4), TW_TRIM, AR.cx + u, h + 0.29, AR.cz + v, Math.PI / 4, flat(1)); };

// the churchyard's edge: the real green, with the stretch the enemy hold drawn straight (it bows a metre and a half either way from the real kerb over those 23 m)
function twYard() { const G = twPts(TWN_MAP.green); return [[-AR.gap, -11.4], ...G.slice(9), ...G.slice(0, 6), [-AR.gap, 11.4]]; }
const twInYard = (u, v) => twIn(TWN.yard || (TWN.yard = twYard()), u, v);
// the church's own frame on the map: the middle of its west front, and the way its length runs
const TWN_CH = { at: [1.95, -4.8], ax: [0.9646, -0.2639] };

// ---- the ground: packed pale gravel over the streets and the place, as the 1944 photographs show it; grass in the churchyard, the gardens and the fields ----
function townGravel(G, kit) { const d = paintDirt()[0], mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, envMapIntensity: 0.5, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), L = h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
  // painted the way the camp's own bare earth is (03-ground.js): brush marks at two sizes, stones with their light and shadow. A paler, greyer earth than Georgia's: limestone country.
  mat.onBeforeCompile = sh => { sh.uniforms.twDirt = { value: d }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTwW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTwW = (modelMatrix * vec4(position, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D twDirt; varying vec2 vTwW;').replace('#include <color_fragment>', `#include <color_fragment>
 vec3 twA = texture2D(twDirt, vTwW * ${DIRT_S}).rgb; float twB = texture2D(twDirt, vec2(vTwW.y, -vTwW.x) * 0.031 + 0.2).r, twK = (twA.r * 0.55 + twB * 0.45) * 2.0;
 diffuseColor.rgb = mix(${L(0x9c8f70)}, ${L(0xac9e7e)}, smoothstep(0.42, 0.58, twB)) * mix(1.0, twK, 0.5) * mix(1.0, twA.g * 2.0, 0.85 * (1.0 - twA.b));`); };
  const pos = [], tri = (a, b, c) => pos.push(a[0], 0, a[1], b[0], 0, b[1], c[0], 0, c[1]), fan = P => { for (let i = 1; i + 1 < P.length; i++) tri(P[0], P[i], P[i + 1]); };
  for (const [hw, s] of TWN_MAP.roads) { const P = twPts(s); for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * hw, nz = (b[0] - a[0]) / l * hw; fan([[a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz]]); }
    for (const p of P) fan(Array.from({ length: 12 }, (_, k) => [p[0] + Math.cos(k / 12 * 6.2832) * hw, p[1] + Math.sin(k / 12 * 6.2832) * hw])); }
  const add = (geo, m, y, order) => { geo.translate(AR.cx, y, AR.cz); const o = new THREE.Mesh(geo, m); o.receiveShadow = true; o.renderOrder = order; G.add(o); }, shape = P => { const s = new THREE.Shape(); P.forEach(([u, v], i) => i ? s.lineTo(u, -v) : s.moveTo(u, -v)); return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2); };
  const g = twGeo(pos); g.computeVertexNormals(); add(g, mat, 0.006, 1); add(shape(twPts(TWN_MAP.place)), mat, 0.006, 1);
  // the churchyard's grass is laid back over whatever road reached into it, and the path from its west gate to the church door over that
  const gm = kit.gm.clone(); gm.onBeforeCompile = kit.gm.onBeforeCompile; gm.depthWrite = false; gm.side = THREE.DoubleSide; gm.polygonOffset = true; gm.polygonOffsetFactor = gm.polygonOffsetUnits = -3; add(shape(twYard()), gm, 0.007, 2);
  const c = twR(...TWN_CH.at), ax = [-0.9827, 0.1859], ay = [0.1859, 0.9827], q = (s, t) => [c[0] + ax[0] * s + ay[0] * t, c[1] + ax[1] * s + ay[1] * t], pth = twGeo([]); const pp = []; for (const [a, b, e] of [[q(-3, -2), q(-3, 2), q(-17, 2)], [q(-3, -2), q(-17, 2), q(-17, -2)]]) pp.push(a[0], 0, a[1], b[0], 0, b[1], e[0], 0, e[1]); const pg = twGeo(pp); pg.computeVertexNormals(); add(pg, mat, 0.008, 3); }

// ---- the church of Notre-Dame, set on its real outline: 49 m long, lying 15 degrees off the square. A porch on the west front under a great pointed window, the nave, a north
// transept, a lower choir, and on the south side where nave and transept meet the square tower with its clocks, pierced parapet, eight-sided belfry and stone dome with a lantern.
// Lengths and widths are the map's; heights are judged from the 1944 photographs. Built facing its own +x and turned to where it stands. ----
function townChurch() { const st = 0xcfcab9, tr = 0xe2dcc8, gl = 0x24313c, S = { tex: 'stone', lo: 0.8, hi: 1.04 }, SL = { tex: 'slate', lo: 0.9, hi: 1.06 }, c = twR(...TWN_CH.at);
  const gabled = (x0, x1, z0, z1, eave, ridge, along, ends) => { const xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, ov = 0.35, e = 0.16; twPut(bx(x1 - x0, eave, z1 - z0), st, xm, eave / 2, zm, 0, S);
    if (along === 'u') { const hz = (z1 - z0) / 2, m = (ridge - eave) / hz, ye = eave - m * ov; for (const s of [-1, 1]) twPut(twQuad([x0 - e, ye, zm + s * (hz + ov)], [x1 + e, ye, zm + s * (hz + ov)], [x1 + e, ridge + 0.06, zm], [x0 - e, ridge + 0.06, zm]), TW_SLATE, 0, 0, 0, 0, SL);
      [x0, x1].forEach((x, i) => { if (ends[i]) twPut(twTri([x, eave, z0], [x, eave, z1], [x, ridge, zm]), st, 0, 0, 0, 0, { tex: 'stone', lo: 1.04, hi: 1.07 }); }); twPut(bx(x1 - x0 + 2 * e, 0.1, 0.3), 0x3f434a, xm, ridge + 0.08, zm, 0, flat(1)); }
    else { const hx = (x1 - x0) / 2, m = (ridge - eave) / hx, ye = eave - m * ov; for (const s of [-1, 1]) twPut(twQuad([xm + s * (hx + ov), ye, z0 - e], [xm + s * (hx + ov), ye, z1 + e], [xm, ridge + 0.06, z1 + e], [xm, ridge + 0.06, z0 - e]), TW_SLATE, 0, 0, 0, 0, SL);
      [z0, z1].forEach((z, i) => { if (ends[i]) twPut(twTri([x0, eave, z], [x1, eave, z], [xm, ridge, z]), st, 0, 0, 0, 0, { tex: 'stone', lo: 1.04, hi: 1.07 }); }); twPut(bx(0.3, 0.1, z1 - z0 + 2 * e), 0x3f434a, xm, ridge + 0.08, zm, 0, flat(1)); }
    twSolid(x0, x1, z0, z1, ridge); };
  const lancet = (x, y, z, ry, w, h, bars = 1) => { const nx = Math.sin(ry), nz = Math.cos(ry); twPut(twArch(w + 0.44, h + 0.36), tr, x + nx * 0.03, y - 0.14, z + nz * 0.03, ry, { lo: 0.95, hi: 1.04 }); twPut(twArch(w, h), gl, x + nx * 0.06, y, z + nz * 0.06, ry, { lo: 0.9, hi: 1.7, jit: 0 });
    for (let q = 1; q <= bars; q++) { const o = -w / 2 + q * w / (bars + 1), hh = h - 0.866 * w + Math.sqrt(Math.max(0, w * w - (Math.abs(o) + w / 2) ** 2)) - 0.05; twPut(bx(0.09, hh, 0.07), tr, x + nx * 0.1 + nz * o, y + hh / 2, z + nz * 0.1 - nx * o, ry, flat(1)); } };
  const butt = (x, z, h, wx = 0.9, wz = 1.0) => { twPut(bx(wx, h, wz), 0xddd7c5, x, h / 2, z, 0, S); twPut(cyl(0, Math.max(wx, wz) * 0.72, 0.7, 4), 0xd6d0bd, x, h + 0.35, z, Math.PI / 4, { lo: 0.85, hi: 1.0 }); };
  twRot(AR.cx + c[0], AR.cz + c[1], Math.atan2(0.1859, 0.9827), () => { const hn = 6.85, W = Math.PI / 2;   // its +x looks out of the west door
    gabled(-33, 0, -hn, hn, 8.5, 15.3, 'u', [1, 1]);   // the nave, on through the crossing
    gabled(-48.7, -33, -4.65, 3.9, 8, 12.4, 'u', [1, 0]);   // the choir
    gabled(-30.2, -22, hn, 10.8, 8.5, 12.3, 'v', [0, 1]);   // the north transept
    gabled(-33.5, -27.8, -10.3, -hn, 6.5, 9.2, 'v', [1, 0]);   // the chapel east of the tower
    gabled(-35.5, -30.2, hn, 8.2, 4.2, 5.6, 'u', [1, 1]);   // the sacristy in the north angle
    gabled(0, 3.2, -2.3, 2.3, 4.0, 6.4, 'u', [0, 1]);   // the west porch
    lancet(3.2, 0.1, 0, W, 2.4, 3.8, 0); twPut(twArch(2.2, 3.6), 0x4a3526, 3.3, 0.1, 0, W, { tex: 'wood', up: true, lo: 0.8, hi: 1.02 }); twPut(bx(0.05, 3.1, 0.06), 0x2c2118, 3.34, 1.65, 0, 0, flat(1));   // its doors, shut
    for (let i = 0; i < 3; i++) twPut(bx(0.45, 0.16 * (3 - i), 4.4), tr, 3.2 + 0.225 + 0.45 * i, 0.08 * (3 - i), 0, 0, { lo: 0.9, hi: 1 });
    lancet(0, 7.2, 0, W, 4.2, 6.2, 3); twPut(cyl(0, 0.3, 1.3, 4), tr, 0, 15.95, 0, Math.PI / 4, flat(1)); for (const s of [-1, 1]) butt(0.4, s * (hn + 0.4), 9.6, 1.3, 1.3);
    for (let i = 0; i < 3; i++) { lancet(-3.6 - i * 6.2, 3.0, hn, 0, 1.5, 4.2, 1); if (i < 3) lancet(-3.6 - i * 6.2, 3.0, -hn, Math.PI, 1.5, 4.2, 1); } for (let i = 0; i < 4; i++) for (const s of [-1, 1]) butt(-0.5 - i * 6.2, s * (hn + 0.5), 7.2);
    for (const s of [-1, 1]) { const z = s > 0 ? 3.9 : -4.65; for (const x of [-37.5, -43.5]) lancet(x, 2.8, z, s > 0 ? 0 : Math.PI, 1.4, 4, 1); for (const x of [-40.5, -46, -48.4]) butt(x, z + s * 0.45, 6.8); }
    lancet(-48.7, 3.4, -0.4, -W, 3.2, 5.4, 2); lancet(-26.1, 3.2, 10.8, 0, 2.2, 4.6, 1); for (const x of [-29.9, -22.3]) butt(x, 11, 7.4, 0.9, 0.9);
    // the tower
    const tx = -24, tz = -7, th = 21, hf = 3.8; twPut(bx(2 * hf, th, 2 * hf), st, tx, th / 2, tz, 0, S); twSolid(tx - hf, tx + hf, tz - hf, tz + hf, 34); for (const y of [7.6, 14.2, 20.5]) twPut(bx(2 * hf + 0.3, 0.24, 2 * hf + 0.3), tr, tx, y, tz, 0, flat(1));
    for (const [dx, dz] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { twPut(bx(1.0, th - 2, 1.0), st, tx + dx * (hf - 0.1), (th - 2) / 2, tz + dz * (hf - 0.1), 0, S); twPut(bx(0.7, 1.3, 0.7), tr, tx + dx * (hf - 0.1), th + 1.5, tz + dz * (hf - 0.1), 0, flat(1)); twPut(cyl(0, 0.5, 1.7, 4), tr, tx + dx * (hf - 0.1), th + 3.0, tz + dz * (hf - 0.1), Math.PI / 4, { lo: 0.9, hi: 1.05 }); }
    for (const [ry, dx, dz] of [[W, 1, 0], [-W, -1, 0], [Math.PI, 0, -1], [0, 0, 1]]) { if (dz <= 0 || true) for (const o of [-1.2, 1.2]) if (dz !== 1) lancet(tx + dx * hf + (dz ? o : 0), 9.4, tz + dz * hf + (dx ? o : 0), ry, 1.0, 3.6, 0);
      const x = tx + dx * hf * 1.012, z = tz + dz * hf * 1.012, R1 = dx ? { rz: W, lo: 1, hi: 1 } : { rx: W, lo: 1, hi: 1 }; twPut(cyl(1.12, 1.12, 0.08, 22), 0x2c2a26, x, 17.4, z, 0, R1); twPut(cyl(0.98, 0.98, 0.1, 22), 0xece8d9, x, 17.4, z, 0, R1);   /* a clock on each face */
      twPut(bx(dx ? 0.03 : 0.07, 0.62, dx ? 0.07 : 0.03), 0x1e1c19, x + dx * 0.07, 17.66, z + dz * 0.07, 0, flat(1)); twPut(bx(dx ? 0.03 : 0.5, 0.07, dx ? 0.5 : 0.03), 0x1e1c19, x + dx * 0.07 + (dx ? 0 : 0.2), 17.4, z + dz * 0.07 + (dx ? 0.2 : 0), 0, flat(1));
      const lx = dx ? 0.28 : 2 * hf + 0.4, lz = dx ? 2 * hf + 0.4 : 0.28, px = tx + dx * (hf + 0.05), pz = tz + dz * (hf + 0.05); twPut(bx(lx, 0.2, lz), tr, px, th + 1.05, pz, 0, flat(1)); twPut(bx(lx, 0.16, lz), tr, px, th + 0.2, pz, 0, flat(1)); for (let q = -5; q <= 5; q++) twPut(bx(0.16, 0.75, 0.16), tr, px + (dz ? q * 0.6 : 0), th + 0.62, pz + (dx ? q * 0.6 : 0), 0, flat(0.97)); }   /* and the pierced parapet above */
    twPut(cyl(3.15, 3.3, 6.4, 8), st, tx, th + 3.2, tz, Math.PI / 8, S); for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4, r = 3.23 * Math.cos(Math.PI / 8); lancet(tx + Math.sin(a) * r, th + 1.3, tz + Math.cos(a) * r, a, 1.0, 3.9, 0); }   // the eight-sided belfry
    twPut(cyl(3.6, 3.3, 0.42, 8), tr, tx, th + 6.6, tz, Math.PI / 8, flat(1)); const dome = new THREE.SphereGeometry(3.3, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(1, 1.28, 1); twPut(dome, 0xb2ae9c, tx, th + 6.8, tz, Math.PI / 8, { lo: 0.84, hi: 1.08, jit: 0.05 });   // the stone dome
    twPut(cyl(0.9, 1.03, 2.3, 8), tr, tx, th + 12.0, tz, Math.PI / 8, { lo: 0.9, hi: 1.03 }); for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; twPut(bx(0.5, 1.4, 0.06), gl, tx + Math.sin(a) * 0.92, th + 12.1, tz + Math.cos(a) * 0.92, a, flat(1)); }   // its lantern
    twPut(cyl(0.12, 1.15, 1.4, 8), 0xb2ae9c, tx, th + 13.85, tz, Math.PI / 8, { lo: 0.9, hi: 1.05 }); twPut(cyl(0.05, 0.05, 1.5, 5), 0x2c2a26, tx, th + 15.2, tz, 0, flat(1)); twPut(bx(0.5, 0.06, 0.06), 0x2c2a26, tx, th + 15.55, tz, 0, flat(1)); }); }

// ---- the two lines of cover. The enemy's is the churchyard wall, with an opening in it closed with sandbags. Ours is what stood and what was to hand in the small place: the war
// memorial itself, market goods (crates, cider barrels, sacks) and a stack of logs. Each piece is where the field's stood and the same height, the memorial apart. ----
function townLines(G, mats, kit) { const U = u => AR.cx + u, V = v => AR.cz + v, e = AR.gap;
  for (const [a, b] of [[-9.4, -4.1], [4.6, 9.9], [-11.4, -9.4], [9.9, 11.4]]) twWall(-e, a, -e, b, AR.h); twPier(-e, -4.1); twPier(-e, 4.6);
  { const bag = new THREE.CapsuleGeometry(0.15, 0.4, 2, 6).rotateX(Math.PI / 2); bag.scale(1.25, 0.9, 1); let k = 0; for (let row = 0; row < 3; row++) for (const du of [-0.21, 0.21]) for (let v = -1.6 + 0.37 + (row % 2) * 0.36; v < 2.6 - 0.3; v += 0.72) twPut(bag, 0xb3a37a, U(-e + du) + (hash(k, 3) - 0.5) * 0.05, 0.135 + row * 0.27, V(v), (hash(k++, 5) - 0.5) * 0.16, { lo: 0.76, hi: 1.08 }); ARENA.cover.push([U(-e) - 0.42, U(-e) + 0.42, V(-1.6), V(2.6), 0, AR.logs]); }
  const lathe = new THREE.LatheGeometry([[0.01, 0], [0.27, 0], [0.33, 0.3], [0.35, 0.5], [0.33, 0.7], [0.27, 1.0], [0.01, 1.0]].map(p => new THREE.Vector2(p[0], p[1])), 12);
  const barrel = (u, v, s = 1) => { twPut(lathe.clone().scale(s, s * 1.02, s), 0x8a6a45, U(u), 0, V(v), hash(u * 9 | 0, v * 7 | 0) * 3, { tex: 'wood', up: true, lo: 0.78, hi: 1.02 }); for (const y of [0.14, 0.5, 0.88]) twPut(cyl((y === 0.5 ? 0.355 : 0.31) * s, (y === 0.5 ? 0.355 : 0.31) * s, 0.045, 12), 0x3c3f42, U(u), y * s * 1.02, V(v), 0, flat(1)); };
  const crate = (u, v, y, ry, c = C.crate) => { twPut(bx(0.62, 0.5, 0.64), c, U(u), y + 0.25, V(v), ry, { tex: 'wood', lo: 0.78, hi: 1.02 }); for (const s of [-1, 1]) twPut(bx(0.05, 0.5, 0.68), 0x6f5a3c, U(u) + s * 0.31 * Math.cos(ry), y + 0.25, V(v) - s * 0.31 * Math.sin(ry), ry, { tex: 'wood', up: true, lo: 0.85, hi: 0.95 }); };
  const sack = new THREE.CapsuleGeometry(0.2, 0.36, 2, 6).rotateX(Math.PI / 2); sack.scale(1.5, 0.85, 1);
  const stack = (a, b, sd) => { let v = a + 0.36, i = 0; while (v < b - 0.2) { const k = hash(sd, i++); if (k < 0.42) { crate(e, v, 0, (hash(sd, i + 40) - 0.5) * 0.2); crate(e + (hash(sd, i + 50) - 0.5) * 0.06, v, 0.52, (hash(sd, i + 60) - 0.5) * 0.3, 0x9a7c52); v += 0.74; } else if (k < 0.78) { barrel(e, v, 1.03); v += 0.76; } else { for (let q = 0; q < 3; q++) twPut(sack, 0xc4b68c, U(e) + (hash(sd, i + q) - 0.5) * 0.08, 0.17 + q * 0.33, V(v + 0.12), (hash(sd, i + q + 9) - 0.5) * 0.3, { lo: 0.78, hi: 1.06 }); v += 0.98; } } ARENA.cover.push([U(e) - 0.34, U(e) + 0.34, V(a), V(b), 0, AR.h]); };
  stack(-9.4, -4.7, 11); stack(4.6, 9.9, 23); arenaLogs(G, mats, U(e), V(-1.6), V(2.6)); }

// ---- small things of the square, each where the map or the record puts it ----
function townDress(kit) { const st = 0xcfc7ae, tr = TW_TRIM;
  // the monument to the dead of 1914-18, on its kerbed island with posts and chain, where it stands in the small place: it is on our line, and men fight from behind it
  { const [u, v] = twR(...TWN_MAP.memorial), X = AR.cx + u, Z = AR.cz + v; TWN.mem = [u, v]; twPut(bx(3.3, 0.14, 3.3), 0xbdb5a2, X, 0.07, Z, 0, flat(1)); twPut(bx(2.3, 0.36, 2.3), tr, X, 0.32, Z, 0, { lo: 0.92, hi: 1.02 }); twPut(bx(1.7, 0.36, 1.7), tr, X, 0.68, Z, 0, { lo: 0.92, hi: 1.02 }); twPut(bx(1.2, 1.1, 1.2), st, X, 1.41, Z, 0, { lo: 0.9, hi: 1.03 }); twPut(bx(1.36, 0.14, 1.36), tr, X, 2.03, Z, 0, flat(1));
    twPut(cyl(0.42, 0.56, 2.2, 4), st, X, 3.2, Z, Math.PI / 4, { lo: 0.9, hi: 1.05 }); twPut(bx(0.9, 0.14, 0.9), tr, X, 4.37, Z, 0, flat(1)); twPut(cyl(0, 0.52, 0.5, 4), tr, X, 4.69, Z, Math.PI / 4, flat(1)); twPut(bx(0.7, 0.5, 0.03), 0x3a3833, X - 0.61, 1.45, Z, Math.PI / 2, flat(1));
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) twPut(cyl(0.07, 0.08, 0.8, 6), 0x3c3f42, X + a * 1.5, 0.4, Z + b * 1.5, 0, flat(1)); for (const [a, b, lu, lv] of [[0, 1, 3, 0.03], [0, -1, 3, 0.03], [1, 0, 0.03, 3], [-1, 0, 0.03, 3]]) twPut(bx(lu, 0.03, lv), 0x3c3f42, X + a * 1.5, 0.62, Z + b * 1.5, 0, { tex: 'thin', lo: 1, hi: 1 });
    ARENA.cover.push([X - 1.15, X + 1.15, Z - 1.15, Z + 1.15, 0, 0.72], [X - 0.62, X + 0.62, Z - 0.62, Z + 0.62, 0, 4.6]); }
  // the fountain with its pump, against the house at the corner of Rue du Joly, looking on the place (a man fought from the recess behind it on D-Day)
  { const [u, v] = twR(-45.63, 6.47); twRot(AR.cx + u, AR.cz + v, Math.atan2(-0.999, 0.037), () => { twPut(bx(1.1, 2.3, 0.9), st, 0, 1.15, 0, 0, { tex: 'stone', lo: 0.82, hi: 1.03 }); twPut(bx(1.3, 0.14, 1.1), tr, 0, 2.37, 0, 0, flat(1)); twPut(cyl(0, 0.8, 0.5, 4), tr, 0, 2.69, 0, Math.PI / 4, flat(1));
      twPut(bx(1.3, 0.56, 0.75), tr, 0, 0.28, 0.8, 0, { lo: 0.86, hi: 1.0 }); twPut(bx(1.06, 0.05, 0.5), 0x4a5c62, 0, 0.52, 0.8, 0, flat(1)); twPut(cyl(0.035, 0.035, 0.4, 6), 0x3c3f42, 0, 1.1, 0.6, 0, { rx: Math.PI / 2 }); twPut(bx(0.05, 0.05, 0.8), 0x3c3f42, 0.62, 1.5, 0.2, 0, { rx: -0.5 }); twSolid(-0.65, 0.65, -0.45, 1.18, 2.3); }); }
}

// ---- the churchyard: its wall, its west gate opposite the church door, and trees round it ----
function townYard(G, kit) { const P = twYard(), gate = [-11.9, -14.3]; let k = 0;
  for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 3.4)); for (let j = 0; j < n; j++) { const p = [lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)], q = [lerp(a[0], b[0], (j + 1) / n), lerp(a[1], b[1], (j + 1) / n)], md = Math.hypot((p[0] + q[0]) / 2 - gate[0], (p[1] + q[1]) / 2 - gate[1]);
      if (md < 1.75) { twPier(...p); twPier(...q); continue; } twWall(p[0], p[1], q[0], q[1], AR.h);
      if ((k++ % 2) === 0) { const mu = (p[0] + q[0]) / 2, mv = (p[1] + q[1]) / 2, c = twR(22, -9), du = c[0] - mu, dv = c[1] - mv, d = Math.hypot(du, dv), tu = mu + du / d * 2.6, tv = mv + dv / d * 2.6; if (tu < -34 || Math.abs(tv) > 34) kit.tree(k % 3 ? 'ash' : 'aspen', AR.cx + tu, AR.cz + tv, 0.56); } } } }

// ---- the houses, each on its own outline from the map; and the hedged country round the town ----
const TWN_SHOPS = [['BOUCHERIE', 0x4b5d4a], ['CAFÉ', 0x6a2f2a], ['ÉPICERIE', 0x46586a], ['BOULANGERIE', 0x7a5a2c], ['QUINCAILLERIE', 0x3f4f5e], ['TABAC', 0x6a2f2a]];
function townHouses(kit) { const parts = []; TWN_MAP.b.forEach((s, bi) => { for (const Q of twSplit(twPts(s))) if (Math.abs(twArea(Q)) > 7) parts.push({ Q, bi }); });
  const inside = (x, z, skip) => parts.some(p => p !== skip && twIn(p.Q, x, z)), roads = TWN_MAP.roads.map(r => twPts(r[1])), place = twPts(TWN_MAP.place), roadD = (x, z) => { let d = twIn(place, x, z) ? 0 : 1e9; for (const R of roads) for (let i = 0; i + 1 < R.length; i++) d = Math.min(d, twSegD(x, z, R[i], R[i + 1])); return d; }, doorOf = {};
  for (const p of parts) { const O = twObb(p.Q), la = O.a1 - O.a0, lb = O.b1 - O.b0, long = la >= lb, L = long ? O.ex : O.ey, S = long ? O.ey : O.ex, am = long ? (O.a0 + O.a1) / 2 : (O.b0 + O.b1) / 2, bm = long ? (O.b0 + O.b1) / 2 : (O.a0 + O.a1) / 2, cx = L[0] * am + S[0] * bm, cz = L[1] * am + S[1] * bm, fz = [-L[1], L[0]];
    Object.assign(p, { c: [cx, cz], w: Math.max(la, lb), d: Math.min(la, lb), ry: Math.atan2(-L[1], L[0]) });
    p.f = [[fz, p.d / 2, p.w], [[-fz[0], -fz[1]], p.d / 2, p.w], [L, p.w / 2, p.d], [[-L[0], -L[1]], p.w / 2, p.d]].map(([n, off, len], k) => { const mx = cx + n[0] * off, mz = cz + n[1] * off; return { k, len, open: !inside(mx + n[0] * 1.6, mz + n[1] * 1.6, p) && !inside(mx + n[0] * 0.5, mz + n[1] * 0.5, p), rd: roadD(mx + n[0] * 2, mz + n[1] * 2) }; });
    for (const f of p.f) if (f.open && f.len > 3.2 && (!doorOf[p.bi] || f.rd < doorOf[p.bi].f.rd)) doorOf[p.bi] = { p, f }; }
  parts.forEach((p, i) => { const D = doorOf[p.bi], faces = p.f.map(f => !f.open || f.len < 2.6 ? null : (D && D.p === p && D.f === f && f.rd < 18) ? 'door' : (f.k < 2 || f.rd < 10) ? 'win' : null), front = D && D.p === p && D.f.k < 2 && D.f.rd < 9 && p.w >= 7 && p.d >= 5.2, T = TWN_SHOPS[p.bi % 6];
    twHouse(AR.cx + p.c[0], AR.cz + p.c[1], p.w, p.d, p.ry, { seed: 500 + p.bi * 13, part: i, faces, shop: front && hash(p.bi, 77) < 0.3 ? { text: T[0], col: T[1] } : undefined }); });
  TWN.parts = parts; let sd = 977; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  for (let i = 0, n = 0; i < 400 && n < 34; i++) { const u = -150 + rnd() * 250, v = -115 + rnd() * 210; if ((Math.abs(u) < 34 && Math.abs(v) < 32) || roadD(u, v) < 8 || twInYard(u, v) || parts.some(p => Math.hypot(p.c[0] - u, p.c[1] - v) < p.w / 2 + 3.5)) continue; kit.tree(['oak', 'ash', 'aspen', 'ash'][n % 4], AR.cx + u, AR.cz + v, 0.8); n++; }   // trees in the gardens and yards behind
  for (const [a, b, c, d] of [[-185, 122, 132, 122], [-185, -142, 132, -142], [132, -142, 132, 122], [-185, -142, -185, 122]]) kit.hedge(AR.cx + a, AR.cz + b, AR.cx + c, AR.cz + d); }   // and the first hedge of the fields beyond, which is as far as you can go

function townBuild(G, mats, kit) { TWN.b = {}; TWN.signs = []; TWN.yard = null; townGravel(G, kit); townChurch(); townYard(G, kit); townHouses(kit); townLines(G, mats, kit); townDress(kit); twEnd(G); }
// what you are walking on, for your footsteps: grass in the churchyard, packed earth everywhere else in the town
function townGround(x, z) { return twInYard(x - AR.cx, z - AR.cz) ? 'grass' : 'earth'; }
