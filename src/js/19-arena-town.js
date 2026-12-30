// ---------- the combat arena's town (29 Dec) ----------
// Troy: "maybe use a European town for our combat area since that's what will be happening"; "We really need the town because it will give us the proper environment";
// "Make sure you understand the art style. Look at the camp first to see it"; "Make sure the town is accurate as possible. Use Birds Eye view photos too to get a look at the layout".
//
// The place is the church square of Sainte-Marie-du-Mont, behind Utah Beach, where men of the 506th fought on D-Day. Laid out from the map and the air photograph of the square as it
// stands, and dressed from the Signal Corps photographs of 7 to 12 June 1944. What is true to the place and what was moved to fit the fight is written in docs/arena.md.
// Everything is measured from the middle of the fight in (u, v): u toward our side (the real west), v toward the real north. The church is on the enemy's side.
//
// The look is the camp's own (05-camp-buildings.js): big plain shapes in a flat warm colour that lightens toward the top, each face a touch different from the next, crisp pale trim,
// and surfaces the game draws for itself (courses of stone, slates, brick). Nothing here is a photograph.
const TWN = { b: null, xf: null, signs: [], thin: null };
const TW_YARD = { a: 43.5, b: 33, u0: -52.88 };   // the churchyard: an oval 87 m by 66 m, squared off a little, its west side straight along the enemy's line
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
function twSolid(x0, x1, z0, z1, h, y0 = 0) { if (TWN.xf) { const F = TWN.xf, P = [[x0, z0], [x1, z1]].map(([x, z]) => [F.X + x * F.c + z * F.s, F.Z - x * F.s + z * F.c]); [x0, z0] = P[0]; [x1, z1] = P[1]; } ARENA.cover.push([Math.min(x0, x1), Math.max(x0, x1), Math.min(z0, z1), Math.max(z0, z1), y0, h]); }   // it stops a man and a bullet
function twArch(w, h) {   // a pointed opening, as the church's are: straight sides, then two arcs meeting at the top
  const s = new THREE.Shape(), hs = h - 0.866 * w; s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, hs);
  for (let i = 1; i <= 8; i++) { const a = (i / 8) * Math.PI / 3; s.lineTo(-w / 2 + w * Math.cos(a), hs + w * Math.sin(a)); }
  for (let i = 7; i >= 0; i--) { const a = Math.PI - (i / 8) * Math.PI / 3; s.lineTo(w / 2 + w * Math.cos(a), hs + w * Math.sin(a)); } return new THREE.ShapeGeometry(s); }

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

// ---- a house of the bourg: two floors of limestone rubble (or rendered), dressed stone round the openings, a steep slate roof with its ridge along the street, a chimney on a gable,
// shutters, sometimes a dormer or a shop front. It is built facing its own +z and turned to its street. ----
function twHouse(X, Z, w, d, ry, o = {}) {
  const sd = o.seed ?? Math.round(X * 7.3 + Z * 13.7), R = k => hash(sd, k), pick = (L, k) => L[Math.min(L.length - 1, (R(k) * L.length) | 0)], hw = w / 2, hd = d / 2, zf = hd;
  const eave = o.eave ?? 5.5 + R(1) * 1.3, rise = Math.min(hd * (1.05 + R(2) * 0.15), 5.4), ridge = eave + rise, render = o.render ?? R(4) < 0.26, wall = render ? pick(TW_RENDER, 7) : (o.wall ?? pick(TW_WALL, 3)), wt = render ? undefined : 'stone';
  const trim = o.trim ?? TW_TRIM, shut = o.shut === undefined ? pick(TW_SHUT, 5) : o.shut, doorC = pick(TW_DOOR, 6), n = o.bays ?? Math.max(2, Math.round(w / 2.9)), bw = w / n, shop = o.shop, door = shop ? (R(20) < 0.5 ? 0 : n - 1) : (o.door ?? Math.min(n - 1, (R(20) * n) | 0));
  twRot(X, Z, ry, () => {
    twPut(bx(w, eave, d), wall, 0, eave / 2, 0, 0, { tex: wt, lo: 0.84, hi: 1.03 });
    twPut(bx(w + 0.1, 0.42, d + 0.1), wall, 0, 0.21, 0, 0, { tex: wt, lo: 0.7, hi: 0.78 });   // the foot of the wall, darker
    for (const sx of [-1, 1]) twPut(twTri([sx * hw, eave, -hd], [sx * hw, eave, hd], [sx * hw, ridge, 0]), wall, 0, 0, 0, 0, { tex: wt, lo: 1.03, hi: 1.06 });
    for (const sx of [-1, 1]) for (let q = 0; q * 0.46 < eave - 0.5; q++) { const l = q % 2 ? 0.52 : 0.32; twPut(bx(l, 0.36, 0.07), trim, sx * (hw - l / 2), 0.62 + q * 0.46, zf + 0.012, 0, { lo: 0.95, hi: 1.03, jit: 0.05 }); }   // dressed stones at the corners of the front, long and short by turns
    // the roof
    const ov = 0.3, g = 0.14, m = rise / hd, ye = eave - m * ov + 0.05, yr = ridge + 0.05;
    for (const s of [-1, 1]) { twPut(twQuad([-hw - g, ye, s * (hd + ov)], [hw + g, ye, s * (hd + ov)], [hw + g, yr, 0], [-hw - g, yr, 0]), o.slate ?? TW_SLATE, 0, 0, 0, 0, { tex: 'slate', lo: 0.9, hi: 1.06 }); twPut(bx(w + 2 * g, 0.12, 0.1), 0x4a4338, 0, ye - 0.03, s * (hd + ov - 0.04), 0, flat(0.9)); }
    twPut(bx(w + 2 * g + 0.04, 0.09, 0.26), 0x3f434a, 0, yr + 0.02, 0, 0, flat(1));
    for (const sx of [-1, 1]) { if (o.chim === 0 || (o.chim === undefined && R(10 + sx) < 0.22)) continue; const brick = R(12 + sx) < 0.55, hC = 1.5 + R(14 + sx) * 0.6, cxp = sx * (hw - 0.52);
      twPut(bx(0.72, hC + 0.9, 1.02), brick ? TW_BRICK : wall, cxp, ridge + hC / 2 - 0.45, 0, 0, { tex: brick ? 'brick' : wt, lo: 0.9, hi: 1.04 }); twPut(bx(0.86, 0.1, 1.16), trim, cxp, ridge + hC + 0.05, 0, 0, flat(1));
      for (const pz of [-0.25, 0.25]) twPut(cyl(0.1, 0.12, 0.36, 7), 0xb5714f, cxp, ridge + hC + 0.28, pz, 0, { lo: 0.85, hi: 1.05 }); }
    // openings
    const win = (x, y0, ww, hh, sh) => { twPut(bx(ww + 0.3, hh + 0.3, 0.1), trim, x, y0 + hh / 2, zf + 0.03, 0, { lo: 0.95, hi: 1.04 }); twPut(bx(ww, hh, 0.06), C.glass, x, y0 + hh / 2, zf + 0.07, 0, { lo: 1.0, hi: 1.9, jit: 0 });
      twPut(bx(0.05, hh, 0.03), 0xece7d6, x, y0 + hh / 2, zf + 0.11, 0, flat(1)); for (const k of [1 / 3, 2 / 3]) twPut(bx(ww, 0.045, 0.03), 0xece7d6, x, y0 + hh * k, zf + 0.11, 0, flat(1));
      twPut(bx(ww + 0.42, 0.09, 0.22), trim, x, y0 - 0.1, zf + 0.1, 0, flat(1.03));
      if (sh != null) for (const s of [-1, 1]) { const lw = ww / 2 + 0.02, sx = x + s * (ww / 2 + 0.17 + lw / 2); twPut(bx(lw, hh + 0.06, 0.05), sh, sx, y0 + hh / 2, zf + 0.035, 0, { lo: 0.9, hi: 1.04 }); for (const k of [0.18, 0.82]) twPut(bx(lw - 0.06, 0.07, 0.025), sh, sx, y0 + hh * k, zf + 0.07, 0, flat(0.8)); } };
    const doorAt = x => { twPut(bx(1.3, 2.52, 0.1), trim, x, 1.26, zf + 0.03, 0, { lo: 0.95, hi: 1.04 }); twPut(bx(1.0, 2.02, 0.07), doorC, x, 1.03, zf + 0.07, 0, { tex: 'wood', up: true, lo: 0.86, hi: 1.02 }); twPut(bx(1.0, 0.3, 0.05), C.glass, x, 2.23, zf + 0.07, 0, { lo: 1, hi: 1.2, jit: 0 }); twPut(bx(0.05, 0.3, 0.03), 0xece7d6, x, 2.23, zf + 0.1, 0, flat(1)); twPut(bx(1.6, 0.16, 0.5), trim, x, 0.08, zf + 0.25, 0, flat(0.94)); twPut(bx(0.06, 0.06, 0.06), 0x2c2a26, x + 0.36, 1.05, zf + 0.12, 0, flat(1)); };
    const up0 = eave - 2.45; for (let i = 0; i < n; i++) win(-hw + (i + 0.5) * bw, up0, 1.0, 1.4, shut);
    if (shop) { const i0 = door === 0 ? 1 : 0, i1 = door === 0 ? n - 1 : n - 2, xa = -hw + i0 * bw + 0.3, xb = -hw + (i1 + 1) * bw - 0.3, W2 = xb - xa, xm = (xa + xb) / 2, col = shop.col || 0x4b5d4a;
      twPut(bx(W2, 2.35, 0.12), col, xm, 1.4, zf + 0.04, 0, { lo: 0.86, hi: 1.02 }); twPut(bx(W2 - 0.36, 1.45, 0.05), C.glass, xm, 1.62, zf + 0.09, 0, { lo: 1.0, hi: 1.9, jit: 0 }); for (let q = 1, nm = Math.max(2, Math.round(W2 / 1.2)); q < nm; q++) twPut(bx(0.06, 1.45, 0.04), col, xa + 0.18 + q * (W2 - 0.36) / nm, 1.62, zf + 0.12, 0, flat(0.95));
      twPut(bx(W2 + 0.2, 0.52, 0.12), col, xm, 2.86, zf + 0.06, 0, { lo: 0.78, hi: 0.86 }); twPut(bx(W2 + 0.3, 0.07, 0.2), trim, xm, 3.15, zf + 0.08, 0, flat(1));
      const F = TWN.xf, lz = zf + 0.125; TWN.signs.push({ text: shop.text, bg: '#' + new THREE.Color(col).multiplyScalar(0.8).getHexString(), fg: '#e9dfc2', w: Math.min(W2 - 0.1, shop.text.length * 0.34 + 0.6), h: 0.4, x: F.X + xm * F.c + lz * F.s, y: 2.86, z: F.Z - xm * F.s + lz * F.c, ry: F.ry });
      doorAt(-hw + (door + 0.5) * bw); }
    else for (let i = 0; i < n; i++) { const x = -hw + (i + 0.5) * bw; if (i === door) doorAt(x); else win(x, 1.02, 1.0, 1.5, shut); }
    // a dormer or two in the roof
    const nd = o.dorm ?? (R(30) < 0.42 ? 1 + ((R(31) * 2) | 0) : 0); for (let q = 0; q < nd; q++) { const x = -hw + (((q + 0.5) / nd) * n | 0) * bw + bw / 2, by = eave + 0.18, hh = 1.15, zz = zf - 0.3, yT = by + hh, zb = hd - (yT - eave) / m, zr = hd - (yT + 0.45 - eave) / m;
      twPut(bx(1.0, hh, 0.1), render ? wall : trim, x, by + hh / 2, zz, 0, { lo: 0.92, hi: 1.02 }); twPut(bx(0.6, 0.76, 0.05), C.glass, x, by + 0.52, zz + 0.06, 0, { lo: 0.9, hi: 1.25, jit: 0 }); twPut(bx(0.04, 0.76, 0.03), 0xece7d6, x, by + 0.52, zz + 0.09, 0, flat(1));
      for (const s of [-1, 1]) { twPut(bx(0.08, hh, zz - zb), wall, x + s * 0.46, by + hh / 2, (zz + zb) / 2, 0, { lo: 0.9, hi: 1.0 }); twPut(twQuad([x + s * 0.64, yT - 0.06, zz + 0.14], [x, yT + 0.45, zz + 0.14], [x, yT + 0.45, zr], [x + s * 0.64, yT - 0.06, zb]), o.slate ?? TW_SLATE, 0, 0, 0, 0, { tex: 'slate', lo: 0.96, hi: 1.04 }); }
      twPut(twTri([x - 0.5, yT, zz + 0.05], [x + 0.5, yT, zz + 0.05], [x, yT + 0.4, zz + 0.05]), render ? wall : trim, 0, 0, 0, 0, flat(1)); }
    twPut(bx(w, 0.07, 1.15), 0xa39a86, 0, 0.035, zf + 0.575, 0, { lo: 0.95, hi: 1.0, jit: 0.05 }); twPut(bx(w, 0.11, 0.14), 0xbdb5a2, 0, 0.055, zf + 1.2, 0, flat(1));   // a strip of paving along the front and its kerb
    twSolid(-hw, hw, -hd, hd, ridge); });
}
// a run of houses wall to wall: along 'u' it runs from a0 to a1 in u and is b0..b1 deep in v; along 'v' the other way about. ry is the way their fronts look.
function twRow(along, a0, a1, b0, b1, ry, sd, shops = {}) { const L = a1 - a0, ws = []; let sum = 0, i = 0; while (sum < L) { const w = 6.2 + hash(sd, i++) * 3.4; ws.push(w); sum += w; } if (ws.length > 1 && L - (sum - ws[ws.length - 1]) < 4.6) { sum -= ws.pop(); } const k = L / sum; let a = a0;
  ws.forEach((w0, j) => { const w = w0 * k, am = a + w / 2, bm = (b0 + b1) / 2; twHouse(along === 'u' ? AR.cx + am : AR.cx + bm, along === 'u' ? AR.cz + bm : AR.cz + am, w, b1 - b0, ry, { seed: sd * 31 + j * 7, shop: shops[j] }); a += w; }); }

// a wall of the same stone, capped. Straight along u or v it is one block; at any other angle it stops you with a chain of small ones.
function twWall(u0, v0, u1, v1, h, th = 0.46, o = {}) { const x0 = AR.cx + u0, z0 = AR.cz + v0, x1 = AR.cx + u1, z1 = AR.cz + v1, L = Math.hypot(x1 - x0, z1 - z0), ry = Math.atan2(-(z1 - z0), x1 - x0), xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
  twPut(bx(L, h, th), o.col ?? 0xd6cfbd, xm, h / 2, zm, ry, { tex: 'stone', lo: 0.8, hi: 1.03 }); twPut(bx(L + 0.04, 0.09, th + 0.1), o.cap ?? 0xd9d2bd, xm, h + 0.045, zm, ry, { lo: 0.96, hi: 1.02, jit: 0.05 });
  if (Math.abs(x1 - x0) < 0.01 || Math.abs(z1 - z0) < 0.01) ARENA.cover.push([Math.min(x0, x1) - (Math.abs(x1 - x0) < 0.01 ? th / 2 : 0), Math.max(x0, x1) + (Math.abs(x1 - x0) < 0.01 ? th / 2 : 0), Math.min(z0, z1) - (Math.abs(z1 - z0) < 0.01 ? th / 2 : 0), Math.max(z0, z1) + (Math.abs(z1 - z0) < 0.01 ? th / 2 : 0), 0, h]);
  else for (let i = 0, n = Math.ceil(L / 0.42); i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n), r = Math.max(th / 2, 0.25); ARENA.cover.push([x - r, x + r, z - r, z + r, 0, h]); } }

// the churchyard's line, as points going round from the north-west by the east to the south-west, a few metres apart
const twYardU = v => TW_YARD.u0 + TW_YARD.a * Math.cbrt(Math.max(0, 1 - Math.abs(v / TW_YARD.b) ** 3));
function twYardRing(step = 4.4) { const D = [], Y = TW_YARD; for (let i = 0; i <= 1440; i++) { const t = (i / 1440) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), u = Math.min(-10, Y.u0 + Y.a * Math.sign(c) * Math.abs(c) ** (2 / 3)), v = Y.b * Math.sign(s) * Math.abs(s) ** (2 / 3); if (u > -13 && Math.abs(v) < 16.2) continue; D.push([u, v]); }
  const P = [[-10, 15.6]]; let acc = 0, last = P[0]; for (const q of D) { acc += Math.hypot(q[0] - last[0], q[1] - last[1]); last = q; if (acc >= step) { P.push(q); acc = 0; } } P.push([-10, -15.6]); return P; }
const twInYard = (u, v) => u < -10 && Math.abs(v) < TW_YARD.b && u < twYardU(v) && u > 2 * TW_YARD.u0 - twYardU(v);

// ---- the ground: packed pale gravel over the square and its streets, as the 1944 photographs show it; grass in the churchyard and behind the houses ----
function townGravel(G) { const d = paintDirt()[0], mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, envMapIntensity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), L = h => { const c = new THREE.Color(h); return `vec3(${c.r.toFixed(4)}, ${c.g.toFixed(4)}, ${c.b.toFixed(4)})`; };
  // painted the way the camp's own bare earth is (03-ground.js): brush marks at two sizes, stones with their light and shadow. A paler, greyer earth than Georgia's: limestone country.
  mat.onBeforeCompile = sh => { sh.uniforms.twDirt = { value: d }; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vTwW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTwW = (modelMatrix * vec4(position, 1.0)).xz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D twDirt; varying vec2 vTwW;').replace('#include <color_fragment>', `#include <color_fragment>
 vec3 twA = texture2D(twDirt, vTwW * ${DIRT_S}).rgb; float twB = texture2D(twDirt, vec2(vTwW.y, -vTwW.x) * 0.031 + 0.2).r, twK = (twA.r * 0.55 + twB * 0.45) * 2.0;
 diffuseColor.rgb = mix(${L(0x9c8f70)}, ${L(0xac9e7e)}, smoothstep(0.42, 0.58, twB)) * mix(1.0, twK, 0.5) * mix(1.0, twA.g * 2.0, 0.85 * (1.0 - twA.b));`); };
  const add = geo => { geo.rotateX(-Math.PI / 2); geo.translate(AR.cx, 0.006, AR.cz); const m = new THREE.Mesh(geo, mat); m.receiveShadow = true; m.renderOrder = 1; G.add(m); }, rect = (u0, u1, v0, v1) => { const s = new THREE.Shape(); s.moveTo(u0, -v0); s.lineTo(u1, -v0); s.lineTo(u1, -v1); s.lineTo(u0, -v1); return s; };
  const big = rect(-105, 25, -41, 41), hole = new THREE.Path(), R = twYardRing(3); R.forEach(([u, v], i) => i ? hole.lineTo(u, -v) : hole.moveTo(u, -v)); big.holes.push(hole); add(new THREE.ShapeGeometry(big));
  for (const [u0, u1, v0, v1] of [[15, 25, 41, 49], [15, 25, -49, -41], [-14, -8, 41, 51], [-14, -8, -51, -41], [-96, -88, 41, 51], [-96, -88, -51, -41], [25, 46, -10.5, -4.5], [-22.4, -10, -2.3, 2.3], [-47, -44, 6.5, 33]]) add(new THREE.ShapeGeometry(rect(u0, u1, v0, v1))); }

// ---- the church of Notre-Dame: a long nave with its west front to the square (a gabled porch under a great pointed window), a transept, a lower choir, and on the south side the
// square tower with its clock, its parapet, an eight-sided belfry and the stone dome with a lantern that the place is known by. Proportions from the map and the photographs. ----
function townChurch() { const st = 0xcfcab9, tr = 0xe2dcc8, gl = 0x24313c, S = { tex: 'stone', lo: 0.8, hi: 1.04 }, SL = { tex: 'slate', lo: 0.9, hi: 1.06 }, U = u => AR.cx + u, V = v => AR.cz + v;
  const gabled = (u0, u1, v0, v1, eave, ridge, along, ends) => { const x0 = U(u0), x1 = U(u1), z0 = V(v0), z1 = V(v1), xm = (x0 + x1) / 2, zm = (z0 + z1) / 2, ov = 0.35, e = 0.16; twPut(bx(x1 - x0, eave, z1 - z0), st, xm, eave / 2, zm, 0, S);
    if (along === 'u') { const hz = (z1 - z0) / 2, m = (ridge - eave) / hz, ye = eave - m * ov; for (const s of [-1, 1]) twPut(twQuad([x0 - e, ye, zm + s * (hz + ov)], [x1 + e, ye, zm + s * (hz + ov)], [x1 + e, ridge + 0.06, zm], [x0 - e, ridge + 0.06, zm]), TW_SLATE, 0, 0, 0, 0, SL);
      [x0, x1].forEach((x, i) => { if (ends[i]) twPut(twTri([x, eave, z0], [x, eave, z1], [x, ridge, zm]), st, 0, 0, 0, 0, { tex: 'stone', lo: 1.04, hi: 1.07 }); }); twPut(bx(x1 - x0 + 2 * e, 0.1, 0.3), 0x3f434a, xm, ridge + 0.08, zm, 0, flat(1)); }
    else { const hx = (x1 - x0) / 2, m = (ridge - eave) / hx, ye = eave - m * ov; for (const s of [-1, 1]) twPut(twQuad([xm + s * (hx + ov), ye, z0 - e], [xm + s * (hx + ov), ye, z1 + e], [xm, ridge + 0.06, z1 + e], [xm, ridge + 0.06, z0 - e]), TW_SLATE, 0, 0, 0, 0, SL);
      [z0, z1].forEach((z, i) => { if (ends[i]) twPut(twTri([x0, eave, z], [x1, eave, z], [xm, ridge, z]), st, 0, 0, 0, 0, { tex: 'stone', lo: 1.04, hi: 1.07 }); }); twPut(bx(0.3, 0.1, z1 - z0 + 2 * e), 0x3f434a, xm, ridge + 0.08, zm, 0, flat(1)); }
    ARENA.cover.push([x0, x1, z0, z1, 0, ridge]); };
  // a pointed window on a wall that looks the way ry says: a pale surround, dark glass, stone bars
  const lancet = (u, y, v, ry, w, h, bars = 1) => { const nx = Math.sin(ry), nz = Math.cos(ry), x = U(u), z = V(v); twPut(twArch(w + 0.44, h + 0.36), tr, x + nx * 0.03, y - 0.14, z + nz * 0.03, ry, { lo: 0.95, hi: 1.04 }); twPut(twArch(w, h), gl, x + nx * 0.06, y, z + nz * 0.06, ry, { lo: 0.9, hi: 1.7, jit: 0 });
    for (let q = 1; q <= bars; q++) { const o = -w / 2 + q * w / (bars + 1), hh = h - 0.866 * w + Math.sqrt(Math.max(0, w * w - (Math.abs(o) + w / 2) ** 2)) - 0.05; twPut(bx(0.09, hh, 0.07), tr, x + nx * 0.1 + nz * o, y + hh / 2, z + nz * 0.1 - nx * o, ry, flat(1)); } };
  const butt = (u, v, h, wu = 0.9, wv = 1.0) => { twPut(bx(wu, h, wv), 0xddd7c5, U(u), h / 2, V(v), 0, S);   /* a shade lighter than the wall, so the piers read as piers */ twPut(cyl(0, Math.max(wu, wv) * 0.72, 0.7, 4), 0xd6d0bd, U(u), h + 0.35, V(v), Math.PI / 4, { lo: 0.85, hi: 1.0 }); };
  gabled(-63, -25, -6.5, 6.5, 8.5, 15.5, 'u', [1, 1]);   // nave and crossing
  gabled(-79, -63, -5, 5, 8, 13, 'u', [1, 0]);   // choir
  gabled(-62.5, -55.5, 6.5, 11.5, 8.5, 12.6, 'v', [0, 1]);   // north transept
  gabled(-25, -22.4, -2.8, 2.8, 4.0, 6.6, 'u', [0, 1]);   // the west porch
  lancet(-22.4, 0.1, 0, Math.PI / 2, 2.5, 3.9, 0); twPut(twArch(2.3, 3.7), 0x4a3526, U(-22.4) + 0.1, 0.1, V(0), Math.PI / 2, { tex: 'wood', up: true, lo: 0.8, hi: 1.02 }); twPut(bx(0.05, 3.2, 0.06), 0x2c2118, U(-22.4) + 0.14, 1.7, V(0), 0, flat(1));   // its doors, shut
  for (let i = 0; i < 3; i++) twPut(bx(0.45, 0.16 * (3 - i), 4.6), tr, U(-22.4 + 0.225 + 0.45 * i), 0.08 * (3 - i), V(0), 0, { lo: 0.9, hi: 1 });   // the steps
  lancet(-25, 7.2, 0, Math.PI / 2, 4.2, 6.2, 3);   // the great west window
  for (const s of [-1, 1]) { butt(-24.6, s * 6.9, 9.6, 1.3, 1.3); twPut(cyl(0, 0.3, 1.3, 4), tr, U(-25), 15.5 + 0.65, V(0), Math.PI / 4, flat(1)); }
  for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) lancet(-30.2 - i * 6.2, 3.0, s * 6.5, s > 0 ? 0 : Math.PI, 1.5, 4.2, 1); for (let i = 0; i < 5; i++) butt(-27.1 - i * 6.2, s * 7.0, 7.2); }
  for (const s of [-1, 1]) { for (const u of [-67.2, -73.2]) lancet(u, 2.8, s * 5, s > 0 ? 0 : Math.PI, 1.4, 4, 1); for (const u of [-64.4, -70.2, -76, -78.6]) butt(u, s * 5.45, 6.8); }
  lancet(-79, 3.4, 0, -Math.PI / 2, 3.2, 5.4, 2); lancet(-59, 3.2, 11.5, 0, 2.2, 4.6, 1); for (const u of [-62.2, -55.8]) butt(u, 11.7, 7.4, 0.9, 0.9);
  // the tower
  const tu = -59, tv = -10.5, th = 21; twPut(bx(8, th, 8), st, U(tu), th / 2, V(tv), 0, S); ARENA.cover.push([U(tu - 4), U(tu + 4), V(tv - 4), V(tv + 4), 0, 34]);
  for (const y of [7.6, 14.2, 20.5]) twPut(bx(8.3, 0.24, 8.3), tr, U(tu), y, V(tv), 0, flat(1));
  for (const [du, dv] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) { twPut(bx(1.0, th - 2, 1.0), st, U(tu + du * 3.9), (th - 2) / 2, V(tv + dv * 3.9), 0, S); twPut(bx(0.7, 1.3, 0.7), tr, U(tu + du * 3.9), th + 1.5, V(tv + dv * 3.9), 0, flat(1)); twPut(cyl(0, 0.5, 1.7, 4), tr, U(tu + du * 3.9), th + 3.0, V(tv + dv * 3.9), Math.PI / 4, { lo: 0.9, hi: 1.05 }); }
  for (const [ry, du, dv] of [[Math.PI / 2, 4, 0], [-Math.PI / 2, -4, 0], [Math.PI, 0, -4]]) { for (const o of [-1.2, 1.2]) lancet(tu + du + (dv ? o : 0), 9.4, tv + dv + (du ? o : 0), ry, 1.0, 3.6, 0);
    const x = U(tu + du * 1.012), z = V(tv + dv * 1.012), flatX = !!du; twPut(cyl(1.12, 1.12, 0.08, 22), 0x2c2a26, x, 17.4, z, 0, flatX ? { rz: Math.PI / 2, lo: 1, hi: 1 } : { rx: Math.PI / 2, lo: 1, hi: 1 }); twPut(cyl(0.98, 0.98, 0.1, 22), 0xece8d9, x, 17.4, z, 0, flatX ? { rz: Math.PI / 2, lo: 1, hi: 1 } : { rx: Math.PI / 2, lo: 1, hi: 1 });   /* the clock */
    twPut(bx(flatX ? 0.03 : 0.07, 0.62, flatX ? 0.07 : 0.03), 0x1e1c19, x + Math.sign(du) * 0.07, 17.66, z + Math.sign(dv) * 0.07, 0, flat(1)); twPut(bx(flatX ? 0.03 : 0.5, 0.07, flatX ? 0.5 : 0.03), 0x1e1c19, x + Math.sign(du) * 0.07 + (flatX ? 0 : 0.2), 17.4, z + Math.sign(dv) * 0.07 + (flatX ? 0.2 : 0), 0, flat(1)); }
  for (const [du, dv, lu, lv] of [[0, 1, 8.4, 0.28], [0, -1, 8.4, 0.28], [1, 0, 0.28, 8.4], [-1, 0, 0.28, 8.4]]) { twPut(bx(lu, 0.2, lv), tr, U(tu + du * 4.05), th + 1.05, V(tv + dv * 4.05), 0, flat(1)); twPut(bx(lu, 0.16, lv), tr, U(tu + du * 4.05), th + 0.2, V(tv + dv * 4.05), 0, flat(1)); for (let q = -5; q <= 5; q++) twPut(bx(0.16, 0.75, 0.16), tr, U(tu + du * 4.05 + (dv ? q * 0.62 : 0)), th + 0.62, V(tv + dv * 4.05 + (du ? q * 0.62 : 0)), 0, flat(0.97)); }   // the pierced parapet
  twPut(cyl(3.3, 3.45, 6.4, 8), st, U(tu), th + 3.2, V(tv), Math.PI / 8, S);   // the eight-sided belfry
  for (let q = 0; q < 8; q++) { const a = q * Math.PI / 4, r = 3.38 * Math.cos(Math.PI / 8); lancet(tu + Math.sin(a) * r, th + 1.3, tv + Math.cos(a) * r, a, 1.05, 3.9, 0); }
  twPut(cyl(3.75, 3.45, 0.42, 8), tr, U(tu), th + 6.6, V(tv), Math.PI / 8, flat(1));
  const dome = new THREE.SphereGeometry(3.45, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2); dome.scale(1, 1.28, 1); twPut(dome, 0xb2ae9c, U(tu), th + 6.8, V(tv), Math.PI / 8, { lo: 0.84, hi: 1.08, jit: 0.05 });   // the stone dome
  twPut(cyl(0.95, 1.08, 2.3, 8), tr, U(tu), th + 12.2, V(tv), Math.PI / 8, { lo: 0.9, hi: 1.03 }); for (let q = 0; q < 4; q++) { const a = q * Math.PI / 2; twPut(bx(0.5, 1.4, 0.06), gl, U(tu) + Math.sin(a) * 0.96, th + 12.3, V(tv) + Math.cos(a) * 0.96, a, flat(1)); }   // its lantern
  twPut(cyl(0.12, 1.2, 1.4, 8), 0xb2ae9c, U(tu), th + 14.05, V(tv), Math.PI / 8, { lo: 0.9, hi: 1.05 }); twPut(cyl(0.05, 0.05, 1.5, 5), 0x2c2a26, U(tu), th + 15.4, V(tv), 0, flat(1)); twPut(bx(0.5, 0.06, 0.06), 0x2c2a26, U(tu), th + 15.75, V(tv), 0, flat(1));
}

// ---- small things of the square ----
function townDress(kit) { const U = u => AR.cx + u, V = v => AR.cz + v, st = 0xcfc7ae, tr = TW_TRIM;
  // the monument to the dead of 1914-18, on its kerbed island (it stands in the square; a man can fight from behind it)
  { const u = 1, v = 6; twPut(bx(3.3, 0.14, 3.3), 0xbdb5a2, U(u), 0.07, V(v), 0, flat(1)); twPut(bx(2.3, 0.36, 2.3), tr, U(u), 0.32, V(v), 0, { lo: 0.92, hi: 1.02 }); twPut(bx(1.7, 0.36, 1.7), tr, U(u), 0.68, V(v), 0, { lo: 0.92, hi: 1.02 }); twPut(bx(1.2, 1.1, 1.2), st, U(u), 1.41, V(v), 0, { lo: 0.9, hi: 1.03 }); twPut(bx(1.36, 0.14, 1.36), tr, U(u), 2.03, V(v), 0, flat(1));
    twPut(cyl(0.42, 0.56, 2.2, 4), st, U(u), 3.2, V(v), Math.PI / 4, { lo: 0.9, hi: 1.05 }); twPut(bx(0.9, 0.14, 0.9), tr, U(u), 4.37, V(v), 0, flat(1)); twPut(cyl(0, 0.52, 0.5, 4), tr, U(u), 4.69, V(v), Math.PI / 4, flat(1)); twPut(bx(0.7, 0.5, 0.03), 0x3a3833, U(u) - 0.61, 1.45, V(v), Math.PI / 2, flat(1));
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) twPut(cyl(0.07, 0.08, 0.8, 6), 0x3c3f42, U(u + a * 1.5), 0.4, V(v + b * 1.5), 0, flat(1)); for (const [a, b, lu, lv] of [[0, 1, 3, 0.03], [0, -1, 3, 0.03], [1, 0, 0.03, 3], [-1, 0, 0.03, 3]]) twPut(bx(lu, 0.03, lv), 0x3c3f42, U(u + a * 1.5), 0.62, V(v + b * 1.5), 0, { tex: 'thin', lo: 1, hi: 1 });
    ARENA.cover.push([U(u) - 0.85, U(u) + 0.85, V(v) - 0.85, V(v) + 0.85, 0, 4.6]); }
  // the fountain with its pump, against the corner house at the south end of our line (a man fought from the recess behind it on D-Day)
  { const u = 11.2, v = -10.9; twPut(bx(1.1, 2.3, 0.9), st, U(u), 1.15, V(v), 0, { tex: 'stone', lo: 0.82, hi: 1.03 }); twPut(bx(1.3, 0.14, 1.1), tr, U(u), 2.37, V(v), 0, flat(1)); twPut(cyl(0, 0.8, 0.5, 4), tr, U(u), 2.69, V(v), Math.PI / 4, flat(1));
    twPut(bx(1.3, 0.56, 0.75), tr, U(u), 0.28, V(v + 0.8), 0, { lo: 0.86, hi: 1.0 }); twPut(bx(1.06, 0.05, 0.5), 0x4a5c62, U(u), 0.52, V(v + 0.8), 0, flat(1)); twPut(cyl(0.035, 0.035, 0.4, 6), 0x3c3f42, U(u), 1.1, V(v + 0.6), 0, { rx: Math.PI / 2 }); twPut(bx(0.05, 0.05, 0.8), 0x3c3f42, U(u + 0.62), 1.5, V(v + 0.2), 0, { rx: -0.5 });
    ARENA.cover.push([U(u) - 0.65, U(u) + 0.65, V(v) - 0.45, V(v) + 1.18, 0, 2.3]); }
  // telegraph poles with their arms, and the wires from one to the next
  const poles = [[22.5, -12.5], [22.5, 12.5], [-5, 28], [-5, -28], [-45, 38.5], [-85, 38.5], [-45, -38.5], [-85, -38.5], [-101, 0]];
  for (const [u, v] of poles) { twPut(cyl(0.09, 0.13, 8.2, 7), 0x5b4a38, U(u), 4.1, V(v), 0, { tex: 'wood', up: true, lo: 0.8, hi: 1.0 }); for (const y of [7.7, 7.2, 6.7]) { twPut(bx(1.3, 0.08, 0.08), 0x5b4a38, U(u), y, V(v), 0.5, { lo: 1, hi: 1 }); for (const q of [-0.55, -0.2, 0.2, 0.55]) twPut(cyl(0.035, 0.045, 0.1, 5), 0xdfe3df, U(u) + q * Math.cos(0.5), y + 0.09, V(v) - q * Math.sin(0.5), 0, flat(1)); } }
  for (const [i, j] of [[0, 1], [1, 2], [0, 3], [2, 4], [4, 5], [3, 6], [6, 7], [5, 8], [7, 8]]) { const a = poles[i], b = poles[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (const y of [7.78, 7.28]) twPut(bx(L, 0.02, 0.02), 0x2a2a28, U((a[0] + b[0]) / 2), y - 0.12, V((a[1] + b[1]) / 2), Math.atan2(-(b[1] - a[1]), b[0] - a[0]), { tex: 'thin', lo: 1, hi: 1 }); }
}

// ---- the two lines of cover, where they were, made of what a square has: on the enemy's side the churchyard wall, its west entrance closed with sandbags; on ours, market goods
// (crates, cider barrels, sacks) and a stack of logs. Each stands exactly where the field's walls and log piles stood and is the same height. ----
function townLines(G, mats, kit) { const U = u => AR.cx + u, V = v => AR.cz + v, e = AR.gap, st = 0xc9bea2;
  for (const [a, b] of [[-9.4, -4.1], [4.6, 9.9]]) twWall(-e, a, -e, b, AR.h); for (const [a, b] of [[-11.4, -9.4], [9.9, 11.4]]) twWall(-e, a, -e, b, AR.h);
  for (const v of [-4.1, 4.6]) { twPut(bx(0.62, 1.6, 0.62), st, U(-e), 0.8, V(v), 0, { tex: 'stone', lo: 0.82, hi: 1.03 }); twPut(bx(0.76, 0.12, 0.76), TW_TRIM, U(-e), 1.66, V(v), 0, flat(1)); twPut(cyl(0, 0.46, 0.34, 4), TW_TRIM, U(-e), 1.89, V(v), Math.PI / 4, flat(1)); }   // the piers of the west entrance
  { const bag = new THREE.CapsuleGeometry(0.15, 0.4, 2, 6).rotateX(Math.PI / 2); bag.scale(1.25, 0.9, 1); let k = 0; for (let row = 0; row < 3; row++) for (const du of [-0.21, 0.21]) for (let v = -1.6 + 0.37 + (row % 2) * 0.36; v < 2.6 - 0.3; v += 0.72) twPut(bag, 0xb3a37a, U(-e + du) + (hash(k, 3) - 0.5) * 0.05, 0.135 + row * 0.27, V(v), (hash(k++, 5) - 0.5) * 0.16, { lo: 0.76, hi: 1.08 }); ARENA.cover.push([U(-e) - 0.42, U(-e) + 0.42, V(-1.6), V(2.6), 0, AR.logs]); }
  // at the south end of their line a walled public convenience (there was one on the square), open to the churchyard; at the north end a small stone hut
  twWall(-e, -15.6, -e, -11.4, 2.7, 0.5); twWall(-e - 5, -11.4, -e, -11.4, 2.7, 0.5);
  { const u0 = -e - 5, u1 = -e + 0.25, v0 = 11.4 - 0.25, v1 = 15.6, um = (u0 + u1) / 2, vm = (v0 + v1) / 2, hv = (v1 - v0) / 2; twPut(bx(u1 - u0, 2.7, v1 - v0), st, U(um), 1.35, V(vm), 0, { tex: 'stone', lo: 0.8, hi: 1.03 });
    for (const s of [-1, 1]) twPut(twQuad([U(u0) - 0.15, 2.55, V(vm + s * (hv + 0.25))], [U(u1) + 0.15, 2.55, V(vm + s * (hv + 0.25))], [U(u1) + 0.15, 4.1, V(vm)], [U(u0) - 0.15, 4.1, V(vm)]), TW_SLATE, 0, 0, 0, 0, { tex: 'slate', lo: 0.92, hi: 1.05 });
    for (const u of [u0, u1]) twPut(twTri([U(u), 2.7, V(v0)], [U(u), 2.7, V(v1)], [U(u), 4.0, V(vm)]), st, 0, 0, 0, 0, { tex: 'stone', lo: 1.03, hi: 1.05 }); twPut(bx(0.07, 1.95, 0.95), 0x5d4632, U(u0) - 0.04, 1.0, V(vm), 0, { tex: 'wood', up: true, lo: 0.85, hi: 1 }); ARENA.cover.push([U(u0), U(u1), V(v0), V(v1), 0, 2.7]); }
  // ours: goods stacked in the square
  const lathe = new THREE.LatheGeometry([[0.01, 0], [0.27, 0], [0.33, 0.3], [0.35, 0.5], [0.33, 0.7], [0.27, 1.0], [0.01, 1.0]].map(p => new THREE.Vector2(p[0], p[1])), 12);
  const barrel = (u, v, s = 1) => { twPut(lathe.clone().scale(s, s * 1.02, s), 0x8a6a45, U(u), 0, V(v), hash(u * 9 | 0, v * 7 | 0) * 3, { tex: 'wood', up: true, lo: 0.78, hi: 1.02 }); for (const y of [0.14, 0.5, 0.88]) twPut(cyl((y === 0.5 ? 0.355 : 0.31) * s, (y === 0.5 ? 0.355 : 0.31) * s, 0.045, 12), 0x3c3f42, U(u), y * s * 1.02, V(v), 0, flat(1)); };
  const crate = (u, v, y, ry, c = C.crate) => { twPut(bx(0.62, 0.5, 0.64), c, U(u), y + 0.25, V(v), ry, { tex: 'wood', lo: 0.78, hi: 1.02 }); for (const s of [-1, 1]) twPut(bx(0.05, 0.5, 0.68), 0x6f5a3c, U(u) + s * 0.31 * Math.cos(ry), y + 0.25, V(v) - s * 0.31 * Math.sin(ry), ry, { tex: 'wood', up: true, lo: 0.85, hi: 0.95 }); };
  const sack = new THREE.CapsuleGeometry(0.2, 0.36, 2, 6).rotateX(Math.PI / 2); sack.scale(1.5, 0.85, 1);
  const stack = (a, b, sd) => { let v = a + 0.36, i = 0; while (v < b - 0.2) { const k = hash(sd, i++); if (k < 0.42) { crate(e, v, 0, (hash(sd, i + 40) - 0.5) * 0.2); crate(e + (hash(sd, i + 50) - 0.5) * 0.06, v, 0.52, (hash(sd, i + 60) - 0.5) * 0.3, 0x9a7c52); v += 0.74; } else if (k < 0.78) { barrel(e, v, 1.03); v += 0.76; } else { for (let q = 0; q < 3; q++) twPut(sack, 0xc4b68c, U(e) + (hash(sd, i + q) - 0.5) * 0.08, 0.17 + q * 0.33, V(v + 0.12), (hash(sd, i + q + 9) - 0.5) * 0.3, { lo: 0.78, hi: 1.06 }); v += 0.98; } } ARENA.cover.push([U(e) - 0.34, U(e) + 0.34, V(a), V(b), 0, AR.h]); };
  stack(-9.4, -4.1, 11); stack(4.6, 9.9, 23); arenaLogs(G, mats, U(e), V(-1.6), V(2.6));
  // the yard of the corner house at the north end of our line: the wall on the square, which the aid man keeps behind, and its far wall
  twWall(e + 0.25, 11.4, e + 5, 11.4, 2.7, 0.5); twWall(e, 19.5, e + 4.6, 19.5, 2.4, 0.46); twPut(bx(0.6, 2.9, 0.6), st, U(e + 5), 1.45, V(11.4), 0, { tex: 'stone', lo: 0.82, hi: 1.03 }); twPut(bx(0.74, 0.12, 0.74), TW_TRIM, U(e + 5), 2.96, V(11.4), 0, flat(1));
  // clipped hedges across the churchyard behind their line, with the way through that their aid man and bearers use
  for (const s of [-1, 1]) { kit.hedge(U(-e - 4.6), V(s * 19.5), U(twYardU(19.5) - 0.3), V(s * 19.5)); kit.hedge(U(-e - 24), V(s * 19.5), U(-e - 14.4), V(s * 19.5)); }
}

// ---- the churchyard: its wall, and the clipped limes that stand round it in the photographs ----
function townYard(G, kit) { const U = u => AR.cx + u, V = v => AR.cz + v, P = twYardRing(4.4), gates = [[-45.5, 33], [-72, -32]]; let k = 0;
  for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2; if (gates.some(g => Math.hypot(g[0] - mu, g[1] - mv) < 2.6)) { for (const q of [a, b]) { twPut(bx(0.6, 1.5, 0.6), 0xc9bea2, U(q[0]), 0.75, V(q[1]), 0, { tex: 'stone', lo: 0.82, hi: 1.03 }); twPut(bx(0.74, 0.12, 0.74), TW_TRIM, U(q[0]), 1.56, V(q[1]), 0, flat(1)); } continue; } twWall(a[0], a[1], b[0], b[1], AR.h); }
  const lime = (u, v) => kit.tree(k++ % 3 ? 'ash' : 'aspen', U(u), V(v), 0.56);   // the game's own leafy trees, kept small: the limes round the churchyard were clipped ones
  for (let i = 1; i + 1 < P.length; i += 2) { const [u, v] = P[i], du = TW_YARD.u0 - u, dv = -v, d = Math.hypot(du, dv); if (u > -32 && Math.abs(v) < 21.5) continue; if (gates.some(g => Math.hypot(g[0] - u, g[1] - v) < 4)) continue; lime(u + du / d * 2.3, v + dv / d * 2.3); }
  lime(-24.4, 9.4); lime(-24.4, -9.4); }

// ---- the houses round the square, block by block as they stand on the map, and what closes each street a little way off ----
function townHouses(kit) { const U = u => AR.cx + u, V = v => AR.cz + v, W = -Math.PI / 2, E = Math.PI / 2, N = 0, S = Math.PI;   // the way a front looks: toward -u (W), +u, +v, -v
  twRow('v', -48, -10.5, 25, 34, W, 3, { 3: { text: 'CAFÉ', col: 0x6a2f2a } }); twRow('v', -4.5, 48, 25, 34, W, 5, { 1: { text: 'BOUCHERIE', col: 0x4b5d4a }, 3: { text: 'ÉPICERIE', col: 0x46586a } });   // the west side of the square, Rue du Joly going out between
  twHouse(U(4), V(17.7), 12.6, 12, W, { seed: 71, eave: 6.3, chim: 1, dorm: 2, render: false });   // the corner house at the north end of our line
  twHouse(U(3.3), V(30), 12, 22.6, W, { seed: 72, eave: 5.7 }); twHouse(U(3.3), V(43), 14, 22.6, W, { seed: 73, eave: 6.1, shop: { text: 'BOULANGERIE', col: 0x7a5a2c } });
  twHouse(U(6.5), V(-17.7), 12.6, 17, W, { seed: 74, eave: 6.0, chim: 1, render: false, wall: 0xcdc2a8 });   // the corner house at the south end, with the fountain against it
  twHouse(U(3.3), V(-30), 12, 22.6, W, { seed: 75, eave: 6.4, dorm: 1 }); twHouse(U(3.3), V(-43), 14, 22.6, W, { seed: 76, eave: 5.6 });
  twRow('u', -88, -14, 41, 50, S, 7, { 2: { text: 'QUINCAILLERIE', col: 0x3f4f5e }, 6: { text: 'CAFÉ', col: 0x5a3a2a } }); twRow('u', -88, -14, -50, -41, N, 9, { 4: { text: 'TABAC', col: 0x6a2f2a } });   // the north and the south sides
  twRow('v', -34, 34, -114, -105, E, 11); twRow('u', -114, -96, 34, 50, S, 13); twRow('u', -114, -96, -50, -34, N, 15);   // the east side, behind the church
  for (const [a, b] of [[34, 46]]) for (const v of [-10.5, -4.5]) twWall(a, v, b, v, 2.1, 0.42);   // garden walls along Rue du Joly
  for (const [u0, u1, v] of [[14.2, 25.4, 49], [14.2, 25.4, -49], [-14.6, -7.4, 51], [-14.6, -7.4, -51], [-96.6, -87.4, 51], [-96.6, -87.4, -51]]) kit.hedge(U(u0), V(v), U(u1), V(v)); kit.hedge(U(46.5), V(-11.2), U(46.5), V(-3.8));
  // the bocage beyond: hedged fields with trees in the hedges, which is what a man sees between the roofs
  for (const [a, b, c, d] of [[-150, 78, 75, 78], [-150, -78, 75, -78], [75, -78, 75, 78], [-150, -78, -150, 78], [-60, 78, -60, 150], [20, -150, 20, -78], [75, 20, 150, 20], [-150, -20, -220, -20], [-100, -78, -100, -150], [0, 78, 0, 150]]) kit.hedge(U(a), V(b), U(c), V(d));
}

function townBuild(G, mats, kit) { TWN.b = {}; TWN.signs = []; townGravel(G); townChurch(); townYard(G, kit); townHouses(kit); townLines(G, mats, kit); townDress(kit); twEnd(G); }
// what you are walking on, for your footsteps: grass in the churchyard, packed earth everywhere else in the town
function townGround(x, z) { return twInYard(x - AR.cx, z - AR.cz) ? 'grass' : 'earth'; }
