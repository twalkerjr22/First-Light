// ---- The shoulder patch: our own, on the left sleeve of the jump coat ----
// (28 Dec; Troy, with a picture of the 101st's eagle on a left sleeve: "shouldn't on the left side of the soldiers jacket have this patch?"; then, told that the
// Army licenses its unit insignia for goods made for sale: "Let's do our own.") What was looked up first is in docs/uniforms-1942.md: the division patch went on the
// LEFT shoulder, its top about half an inch below the shoulder seam; the 506th only joined the 101st in June 1943; the flag was an armband pinned on for a combat jump.
// So: a patch of our own, where a division patch sat. A blue shield with a gold edge, a white canopy coming down, and under it the sun on the horizon: first light.
// No real unit's design, colours or wording.
//
// It is laid on the sleeve itself. `cols` are five lines up the left sleeve as drawn (30, 60, 90, 120 and 150 degrees round from the front; 90 is the outside of the arm),
// and every point of the patch is found from them, so it lies flat on the cloth whatever is done to the sleeve later. Each piece is a closed slab (the body builder turns
// a piece to face outward by its volume), cut into strips across the arm and again wherever the sleeve changes slope.
// put(colour, positions, normals): the caller adds the piece to its left upper arm.
function gpt_onSleeve(cols, o = {}) {   // the means of laying flat cloth pieces on a sleeve: slab(colour, [[p, bottom, top], ...], out, under), then done(put)
  const Y0 = o.y ?? 1352, LIFT = o.lift ?? 4, SINK = -5, TURN = o.right ? -1 : 1;   // (right: the lines run up the right sleeve, where 'outward' is the other way)
  const at = (col, y) => { let i = 1; while (i < col.length - 1 && col[i][1] < y) i++; const a = col[i - 1], b = col[i], t = (y - a[1]) / ((b[1] - a[1]) || 1); return a.map((v, k) => v + (b[k] - v) * t); };
  const sub = (a, b) => a.map((v, k) => v - b[k]), len = v => Math.hypot(...v), unit = v => { const l = len(v) || 1; return v.map(x => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const facet = (i, y) => unit(cross(sub(at(cols[i + 1], y), at(cols[i], y)), sub(at(cols[i], y + 2), at(cols[i], y - 2)))).map(v => v * TURN);   // which way the flat between two lines faces
  const out = (i, y) => unit(facet(i - 1, y).map((v, k) => v + facet(i, y)[k]));   // and the sleeve's own rounding at a line: half way between its two flats
  // (p, q, h): millimetres forward round the arm from its outside line, up from the patch's middle, and out from the cloth
  const place = (p, q, h) => { const y = Y0 + q, S = at(cols[2], y), i = p >= 0 ? 1 : 3, E = at(cols[i], y), d = sub(E, S), t = Math.abs(p) / len(d), a = out(2, y), b = out(i, y), n = unit(a.map((v, k) => v + (b[k] - v) * t)); return { at: S.map((v, k) => v + d[k] * t + n[k] * h), n }; };
  const knots = cols[2].map(p => p[1] - Y0);   // the heights at which the sleeve changes slope
  const solids = {};   // colour -> { pos, nor }
  function slab(colour, pts, top = LIFT, under = SINK) {   // pts: [p, bottom, top] across the piece, left to right
    const P = []; for (let k = 0; k < pts.length; k++) { P.push(pts[k]); const a = pts[k], b = pts[k + 1]; if (b && a[0] < 0 && b[0] > 0) { const t = -a[0] / (b[0] - a[0]); P.push([0, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); } }   // always a cut down the outside line of the arm, where the sleeve turns
    const tris = [];   // each: three [p, q, h], wound to face outward in (p, q, h), and whether it is the face
    const tri = (a, b, c, hint, face) => { const u = sub(b, a), w = sub(c, a), n = cross(u, w); if (len(n) < 1e-6) return; tris.push(n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] < 0 ? [a, c, b, face] : [a, b, c, face]); };
    const quad = (a, b, c, d, hint, face) => { tri(a, b, c, hint, face); tri(a, c, d, hint, face); };
    for (let k = 0; k < P.length - 1; k++) { const A = P[k], B = P[k + 1], mb = (A[1] + B[1]) / 2, mt = (A[2] + B[2]) / 2;
      const cuts = [0, ...knots.map(q => (q - mb) / ((mt - mb) || 1)).filter(v => v > 0.03 && v < 0.97).sort((x, y) => x - y), 1], ya = v => A[1] + (A[2] - A[1]) * v, yb = v => B[1] + (B[2] - B[1]) * v;
      for (let c = 0; c < cuts.length - 1; c++) quad([A[0], ya(cuts[c]), top], [B[0], yb(cuts[c]), top], [B[0], yb(cuts[c + 1]), top], [A[0], ya(cuts[c + 1]), top], [0, 0, 1], true);
      quad([A[0], A[1], under], [B[0], B[1], under], [B[0], B[2], under], [A[0], A[2], under], [0, 0, -1]);
      quad([A[0], A[2], top], [B[0], B[2], top], [B[0], B[2], under], [A[0], A[2], under], [-(B[2] - A[2]), B[0] - A[0], 0]);   // the wall along its upper edge
      quad([A[0], A[1], top], [B[0], B[1], top], [B[0], B[1], under], [A[0], A[1], under], [B[1] - A[1], -(B[0] - A[0]), 0]); }   // and along its lower
    for (const [E, sgn] of [[P[0], -1], [P[P.length - 1], 1]]) if (E[2] - E[1] > 0.01) quad([E[0], E[1], top], [E[0], E[2], top], [E[0], E[2], under], [E[0], E[1], under], [sgn, 0, 0]);   // its two ends, where they are not a point
    const S = solids[colour] = solids[colour] || { pos: [], nor: [] }, made = tris.map(([a, b, c, face]) => ({ v: [a, b, c].map(p => place(...p)), face }));
    let vol = 0; for (const { v } of made) vol += v[0].at[0] * (v[1].at[1] * v[2].at[2] - v[1].at[2] * v[2].at[1]) - v[0].at[1] * (v[1].at[0] * v[2].at[2] - v[1].at[2] * v[2].at[0]) + v[0].at[2] * (v[1].at[0] * v[2].at[1] - v[1].at[1] * v[2].at[0]);
    for (const { v, face } of made) { const w = vol < 0 ? [v[0], v[2], v[1]] : v, n = unit(cross(sub(w[1].at, w[0].at), sub(w[2].at, w[0].at))); for (const p of w) { S.pos.push(...p.at); S.nor.push(...(face ? p.n : n)); } }   // (the slab is drawn in a space the sleeve mirrors: turned here to face outward. The face takes the sleeve's rounding, so no crease shows down its middle; the edges are flat)
  }
  return { slab, LIFT, done: put => { for (const c in solids) put(+c, solids[c].pos, solids[c].nor); } };
}
function gpt_shoulderPatch(put, cols, o = {}) {
  const { slab, LIFT, done } = gpt_onSleeve(cols, o), gold = 0xd8a737, blue = 0x3a63b4, white = 0xe3e4e1;
  // The shield: flat top with the corners eased, straight sides, drawn in to a point
  const W = 38, IN = 34, xs = [-38, -34, -27, -18, -9, 0, 9, 18, 27, 34, 38], foot = p => -48 + 42 * Math.pow(Math.abs(p) / W, 2.2), head = p => Math.abs(p) > IN ? 44 : 48, inFoot = p => foot(p * W / IN) + 4.5, inHead = 44;
  const inner = xs.filter(p => Math.abs(p) <= IN);
  slab(gold, [[-W, foot(W), head(W)], [-IN, foot(IN), head(IN)]]); slab(gold, [[IN, foot(IN), head(IN)], [W, foot(W), head(W)]]);   // the edge: its two sides,
  slab(gold, inner.map(p => [p, inHead, head(p)])); slab(gold, inner.map(p => [p, foot(p), inFoot(p)]));   // its top and its foot
  slab(blue, inner.map(p => [p, inFoot(p), inHead]));   // the field
  // The canopy and its lines, a little proud of the field
  const UP = LIFT + 1.5, R = 25, base = 11, crown = 27, meet = -16;
  slab(white, [-1, -0.92, -0.72, -0.4, 0, 0.4, 0.72, 0.92, 1].map(t => [R * t, base, base + 1.5 + crown * Math.sqrt(1 - t * t)]), UP, LIFT - 1);
  for (const x of [R - 1.5, R * 0.5]) for (const s of [-1, 1]) { const run = (base - meet) / x, th = 1.1 * Math.hypot(1, run), a = [s * x, base - th, base + th], b = [0, meet - th, meet + th]; slab(white, s < 0 ? [a, b] : [b, a], UP, LIFT - 1); }   // four lines drawn in to one point,
  slab(white, [[-1.1, meet, base], [1.1, meet, base]], UP, LIFT - 1);   // and the one straight down
  // First light: the sun half up, on the line of the horizon
  const hz = -30, sun = 8.5;
  slab(gold, [-1, -0.9, -0.62, 0, 0.62, 0.9, 1].map(t => [sun * t, hz, hz + 0.8 + sun * Math.sqrt(1 - t * t)]), UP, LIFT - 1);
  slab(gold, [[-18, hz - 1.6, hz], [18, hz - 1.6, hz]], UP, LIFT - 1);
  done(put);
}
// ---- The flag on the right sleeve: only to look at, for now ----
// (28 Dec; Troy: "Does the USA flag go on the right sleeve?", "Just to see how it looks.") What was looked up is in docs/uniforms-1942.md: it was pinned or sewn on for a
// combat jump and never a standing part of the uniform; in Normandy it was the 82nd's (the 101st wore a gas brassard), and the 101st wore it as an armband in Holland.
// So it is not on the men in camp. The look test's Flag button builds every man with it, to see it. As it was printed then: 48 stars in six rows of eight, thirteen
// stripes, the blue corner at the top toward his back (the flag as you read it from his right side: it was not turned round as flags on a right sleeve are today).
function gpt_sleeveFlag(put, cols, o = {}) {
  const { slab, LIFT, done } = gpt_onSleeve(cols, { right: true, y: 1356, ...o }), red = 0xc0362c, blue = 0x2f4f9c, white = 0xe3e4e1;
  const W = 43, H = 27.3, st = 2 * H / 13, cw = 2 * W * 0.4, ch = 7 * st, c0 = -W, c1 = -W + cw;   // 86 by 55 mm; the corner is seven stripes deep and two fifths of the length
  for (let k = 0; k < 13; k++) { const top = H - k * st, a = k < 7 ? c1 : -W; slab(k % 2 ? white : red, [[a, top - st, top], [W, top - st, top]]); }
  slab(blue, [[c0, H - ch, H], [c1, H - ch, H]]);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 8; c++) { const x = c0 + cw * (c + 0.5) / 8, y = H - ch * (r + 0.5) / 6, d = 0.95; slab(white, [[x - d, y - d, y + d], [x + d, y - d, y + d]], LIFT + 1.2, LIFT - 1); }
  done(put);
}
