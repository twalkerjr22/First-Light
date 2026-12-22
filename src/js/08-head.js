// ---------- the head: carved in planes, one surface from the collar to the crown ----------
// The first heads were turned like a table leg (rings of points) with the face painted on. This one is carved: a brow that overhangs deep-set eyes,
// cheekbones, a jaw with an edge to it, a nose and a mouth that are part of the face and catch the light. The paint (see the face in paintTrooper) then
// only has to do what paint does: colour, shade in the hollows, the eyes, the brows.
// Everything is measured on the head itself, in metres: x across (the man's own side to side), y up from the joint where the head turns, z back.
// The face looks down -z. One function, headPoint, says where the skin is for an angle round the head and a height; the mesh and the paint both ask it,
// so a painted eye always lies in its socket.
// Which head the men wear. 'painted': the first one, a smooth turned head with the whole face painted on it (Troy, shown the carved heads beside it, 21 Dec: "I'm really
// starting to think maybe the old style, it's something about it that looks more interesting"). 'carved': the head below, kept in case it is wanted again.
const HEAD_STYLE = (typeof HEAD_STYLE_SET === 'string' && HEAD_STYLE_SET) ? HEAD_STYLE_SET : 'painted';
// How boldly a face is painted, from 0 (quiet: small shaded eyes, thin brows, everything in half-tones) to 1 (bold: large clear eyes, heavy brows of very different
// shapes, a mouth with an attitude, clean warm skin). Troy, shown the quiet faces: "I kinda like the old faces better. It looks more unique." The old faces were bold.
const FACE_BOLD = (typeof FACE_BOLD_SET === 'number') ? FACE_BOLD_SET : 1;
const HEAD = { neck0: -0.085, under: -0.022, chin: -0.012, mouth: 0.034, noseBase: 0.052, noseTip: 0.06, noseTop: 0.11, eye: 0.1, eyeX: 0.0315, brow: 0.1165, hair: 0.172, crown: 0.228, z0: 0.005, ear: [0.06, 0.111] };
const hSpline = T => { const n = T.length, m = []; for (let i = 0; i < n; i++) { const a = T[Math.max(0, i - 1)], b = T[Math.min(n - 1, i + 1)]; m.push((b[1] - a[1]) / (b[0] - a[0])); }
  return y => { if (y <= T[0][0]) return T[0][1]; if (y >= T[n - 1][0]) return T[n - 1][1]; let i = 0; while (y > T[i + 1][0]) i++; const h = T[i + 1][0] - T[i][0], t = (y - T[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * T[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * T[i + 1][1] + (t3 - t2) * h * m[i + 1]; }; };
const hLin = T => x => { const n = T.length; if (x <= T[0][0]) return T[0][1]; if (x >= T[n - 1][0]) return T[n - 1][1]; let i = 0; while (x > T[i + 1][0]) i++; return T[i][1] + (T[i + 1][1] - T[i][1]) * (x - T[i][0]) / (T[i + 1][0] - T[i][0]); };
const hSst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, hDome = (dx, dy) => Math.max(0, 1 - dx * dx - dy * dy), hTrap = (x, a, b, c, d) => Math.min(1, Math.max(0, Math.min((x - a) / (b - a), (d - x) / (d - c))));
// the mass of the head at each height: half its width, how far the face stands forward of the joint, how far the skull stands back
const H_W = hSpline([[-0.03, 0.03], [-0.012, 0.035], [0, 0.0465], [0.03, 0.0615], [0.06, 0.067], [0.085, 0.071], [0.115, 0.071], [0.15, 0.0745], [0.18, 0.0715], [0.205, 0.058], [0.22, 0.037], [0.228, 0.013]]);
const H_F = hSpline([[-0.03, 0.05], [-0.012, 0.077], [0, 0.0835], [0.03, 0.0875], [0.06, 0.0875], [0.1, 0.0855], [0.125, 0.088], [0.155, 0.086], [0.185, 0.074], [0.21, 0.05], [0.222, 0.03], [0.228, 0.012]]);
const H_B = hSpline([[-0.03, 0.05], [0.02, 0.06], [0.06, 0.086], [0.1, 0.098], [0.15, 0.101], [0.19, 0.086], [0.212, 0.058], [0.222, 0.034], [0.228, 0.012]]);
// the line of the jaw, by the angle round the head: under the chin at the front, up to the corner of the jaw, up again behind the ear, then the nape. Below it is neck.
const H_JAW = hLin([[0, -0.0125], [30, -0.011], [55, -0.0045], [70, 0.006], [79, 0.019], [86, 0.036], [93, 0.05], [106, 0.046], [130, 0.03], [180, 0.022]]);
// where the hair begins: high across the forehead, back at the temples, down in front of the ear, low on the nape
const H_HAIR = hLin([[0, 0.172], [30, 0.171], [48, 0.167], [60, 0.158], [70, 0.142], [78, 0.122], [84, 0.108], [88, 0.104], [100, 0.112], [112, 0.085], [130, 0.056], [180, 0.044]]);
const H_P = 2.45;   // how square the head is in plan: 2 is an ellipse; a little more gives it a front, sides and a back
function headRad(deg, y, W, D) { const a = deg * Math.PI / 180, c = Math.abs(Math.cos(a)) / D, s = Math.abs(Math.sin(a)) / W; return 1 / Math.pow(Math.pow(c, H_P) + Math.pow(s, H_P), 1 / H_P); }
// S: the cut of this face, each from about -1 to 1 (see MORPHS). O: { hair: 0 none | 1 cropped (under a helmet or cap) | 2 a full head of hair, neck: [y, z] of the neck's joint }
function headPoint(deg, y, S = {}, O = {}) {
  const s = k => S[k] || 0, a = deg * Math.PI / 180, sn = Math.sin(a), cs = Math.cos(a), ad = Math.abs(deg);
  const ye = y;   // the features are placed by the height asked for; a long or short chin moves the points afterwards
  let W = H_W(ye) * (1 + 0.05 * s('skull') + 0.06 * s('wide') * hSst(0.17, 0.1, ye)) + s('jaw') * 0.009 * Math.exp(-(((ye - 0.026) / 0.026) ** 2)) + s('cheekbone') * 0.004 * Math.exp(-(((ye - 0.085) / 0.02) ** 2));
  const D = cs >= 0 ? H_F(ye) : H_B(ye) * (1 + 0.03 * s('skull')), r = headRad(deg, ye, W, D);
  let x = r * sn, z = -r * cs + HEAD.z0, yo = y;
  const ax = Math.abs(x), front = hSst(0.05, 0.5, cs);
  // ---- the face, cut forward or back from that mass ----
  let f = 0, out = 0;
  { // brow: a ridge that overhangs the eyes, sloping away above into the forehead, cut sharply beneath
    const by = HEAD.brow - 0.0035 * hSst(0.036, 0.06, ax), up = ye - by, v = up >= 0 ? Math.pow(Math.max(0, 1 - up / 0.024), 1.6) : Math.max(0, 1 + up / 0.0055);
    f += (0.0062 + 0.0044 * s('brow')) * v * (0.62 + 0.38 * hSst(0.003, 0.016, ax)) * (1 - hSst(0.047, 0.066, ax)); }
  { // eyes: a socket under the brow, and in it the round of the eye and its lids
    const ex = (ax - HEAD.eyeX - 0.0032 * s('eyeGap')), ey = ye - HEAD.eye, sock = hDome(ex / 0.0262, ey / 0.0168);
    f -= (0.0098 - 0.0036 * FACE_BOLD + 0.002 * s('brow')) * Math.pow(sock, 0.75); f += 0.006 * Math.sqrt(hDome(ex / 0.0176, ey / 0.0112)); }
  { // nose: a flat-topped ridge with plane sides, growing from between the brows to the tip; cut back underneath
    const tip = HEAD.noseTip - 0.0062 * s('noseLong') + 0.003 * s('noseUp'), base = HEAD.noseBase - 0.0052 * s('noseLong'), top = HEAD.noseTop;
    if (ye < top + 0.005 && ye > base - 0.003) { const t = Math.min(1, Math.max(0, (top - ye) / (top - tip)));
      let h = 0.0034 + (0.0212 + 0.0078 * s('nose') - 0.002 * s('noseUp')) * Math.pow(t, 1.12 + 0.25 * s('noseUp')) + 0.005 * s('bridge') * Math.sin(Math.PI * Math.min(1, t * 1.25)) * (1 - t * 0.5);
      const flat = 0.0034 + 0.003 * t, wide = (0.0086 + 0.0082 * Math.pow(t, 1.5)) * (1 + 0.27 * s('noseWide')) * (1 + 0.1 * s('nose'));
      if (ye < tip) h *= Math.pow(Math.max(0, (ye - base) / (tip - base)), 0.75);
      h *= hSst(top + 0.005, top - 0.006, ye); f += h * Math.pow(1 - Math.min(1, Math.max(0, (ax - flat) / (wide - flat))), 1.08); }
    f += 0.0042 * hDome(ax / 0.0112, (ye - tip - 0.0035) / 0.009) * (1 + 0.3 * s('nose'));   // the ball of the tip
    f += 0.0042 * (1 + 0.45 * s('noseWide')) * hDome((ax - 0.0118 * (1 + 0.14 * s('noseWide'))) / 0.0066, (ye - tip - 0.002) / 0.0076); }   // the wings
  { // mouth and chin, down the middle of the face: the upper lip, the parting, the fuller lower lip, the hollow under it, the chin
    const lip = 1 + 0.65 * s('lips'), mw = hDome(ax / (0.0265 * (1 + 0.16 * s('mouthWide'))), 0) , c = ye;
    const up = 0.0036 * lip * Math.max(0, 1 - Math.abs(c - 0.0388) / (c > 0.0388 ? 0.0075 : 0.0046)), lo = 0.0044 * lip * Math.max(0, 1 - Math.abs(c - 0.0282) / (c > 0.0282 ? 0.0052 : 0.0068));
    const part = -0.0019 * Math.max(0, 1 - Math.abs(c - HEAD.mouth) / 0.0022), sul = -0.0024 * Math.max(0, 1 - Math.abs(c - 0.0185) / 0.0075);
    f += (up + lo + part) * Math.pow(mw, 0.8) + sul * hDome(ax / 0.022, 0);
    f += 0.0032 * hDome(ax / 0.034, (c - 0.036) / 0.026);   // the mouth stands a little forward of the cheeks
    f += (0.0052 + 0.007 * s('jut')) * hDome(ax / (0.023 + 0.006 * s('jaw')), (c - 0.003) / 0.017);   // the chin
    f += 0.0065 * s('jut') * hSst(0.03, 0, c) * hDome(ax / 0.05, 0); }
  { // cheeks: the bone standing under the eye's outer corner, the plane beneath it flat or hollow
    const cb = hDome((ax - 0.05) / 0.021, (ye - 0.0835) / 0.0155); f += (0.0038 + 0.004 * s('cheekbone')) * cb; out += (0.002 + 0.003 * s('cheekbone')) * cb;
    const hol = hDome((ax - 0.046) / 0.02, (ye - 0.05) / 0.025); f -= (0.0032 - 0.0056 * s('cheek')) * hol; out -= (0.0016 - 0.004 * s('cheek')) * hol * hSst(0.3, 0.8, Math.abs(sn));
    out -= 0.0028 * hDome((ad - 66) / 22, (ye - 0.128) / 0.026); }   // the temples are a little hollow
  z -= f * front;
  { // ears: a flat shell standing off the side of the head, a little behind its middle
    const e = (0.0175 + 0.008 * s('ears')) * hTrap(ad, 84, 93, 102, 108) * hTrap(ye, HEAD.ear[0] - 0.004, HEAD.ear[0] + 0.007, HEAD.ear[1] - 0.008, HEAD.ear[1] + 0.003) * (0.72 + 0.28 * hSst(HEAD.ear[0], HEAD.ear[1] - 0.012, ye));
    out += e; z += e * 0.55; }
  if (O.hair) { // hair: a step where it begins, then its own mass; a full head of hair is longer on top and combed over in a few thick locks
    const hl = H_HAIR(ad), k = hSst(hl - 0.001, hl + 0.007, ye);
    if (k > 0) { let h = O.hair > 1 ? 0.0056 + 0.0085 * hSst(0.15, 0.2, ye) : 0.0032;
      if (O.hair > 1) h += 0.0034 * hSst(0.165, 0.19, ye) * Math.sin(deg * 0.105 + ye * 46 + 1.2) + 0.006 * hDome((deg + 24) / 40, (ye - 0.183) / 0.03) * front;   // locks; and the front combed up and across
      out += h * k; } }
  x += out * sn; z -= out * cs;   // what stands off the sides and back of the head (cheekbones, ears, hair) stands straight out from it
  // ---- a long or a short chin: everything below the mouth is drawn down or up ----
  yo -= 0.011 * s('chin') * hSst(0.034, -0.008, y) * (0.35 + 0.65 * front) + 0.0125 * s('long') * hSst(0.098, -0.012, y) + 0.0045 * s('lipLong') * hSst(0.05, 0.038, y) * (0.3 + 0.7 * front);   // and the whole face below the eyes long or short; the upper lip long or short
  // ---- the neck, under the jaw's line ----
  const jl = H_JAW(ad) - 0.011 * s('chin') * hSst(60, 20, ad) - 0.002 * s('jaw') * hTrap(ad, 50, 66, 82, 96), k = hSst(jl - 0.0095 - 0.013 * hSst(48, 86, ad), jl + 0.0012, y);
  const N = O.neck || [-0.1, 0.03]; if (y < -0.03) yo = -0.03 + (y + 0.03) * (N[0] - 0.012 + 0.03) / (HEAD.neck0 + 0.03);   // the neck is as long as this skeleton's neck
  if (k < 1) { const dn = Math.min(1, Math.max(0, yo / N[0])), zc = 0.0135 + (N[1] - 0.0135) * dn, flare = hSst(-0.045, HEAD.neck0, y);
    const nw = 0.056 + 0.008 * flare, nd = 0.058 + 0.008 * flare, rn = 1 / Math.sqrt((cs / nd) ** 2 + (sn / nw) ** 2);
    let nx = rn * sn, nz = -rn * cs + zc; if (cs > 0.2 && y < -0.02 && y > -0.07) nz -= 0.0042 * hDome(sn / 0.42, (y + 0.045) / 0.022);   // the Adam's apple
    x = nx + (x - nx) * k; z = nz + (z - nz) * k; }
  return [x, yo, z];
}
// the columns and rows of points the head is cut with: close together where the face has its detail, wide apart on the back of the skull
const HEAD_DEG = (() => { const h = [0, 2.6, 5.2, 8, 11, 14.5, 18, 21.5, 25, 29, 33.5, 38.5, 44, 50, 57, 65, 74, 83, 89, 95, 101, 107, 113, 128, 150, 180]; return h.slice(1).reverse().map(d => -d).concat(h); })();
const HEAD_Y = [-0.085, -0.06, -0.04, -0.028, -0.02, -0.014, -0.008, -0.002, 0.005, 0.012, 0.019, 0.0238, 0.0272, 0.0302, 0.0326, 0.034, 0.0354, 0.0376, 0.04, 0.0435, 0.048, 0.052, 0.0552, 0.0584, 0.0615, 0.0655, 0.071, 0.077, 0.083, 0.089, 0.094, 0.098, 0.1015, 0.105, 0.1085, 0.112, 0.115, 0.118, 0.1215, 0.127, 0.136, 0.148, 0.158, 0.17, 0.18, 0.192, 0.204, 0.214, 0.222, 0.228];
// where a point of the head lies on its sheet of paint (0 to 1 across and up): the face gets most of the sheet, the back of the head little
const headU = deg => { const t = Math.abs(deg), g = t <= 60 ? 0.34 * t / 60 : t <= 120 ? 0.34 + 0.11 * (t - 60) / 60 : 0.45 + 0.05 * (t - 120) / 60; return 0.5 + (deg < 0 ? -g : g); };
const headV = y => y <= HEAD.under ? 0.08 * (y - HEAD.neck0) / (HEAD.under - HEAD.neck0) : y <= HEAD.hair ? 0.08 + 0.84 * (y - HEAD.under) / (HEAD.hair - HEAD.under) : 0.92 + 0.08 * (y - HEAD.hair) / (HEAD.crown - HEAD.hair);
// the angle round the head at which the plain mass of it is x metres off the middle, at height y: lets the paint be placed in metres
function headDeg(x, y) { const W = H_W(y), D = H_F(y); let lo = 0, hi = 90; const ax = Math.abs(x); for (let i = 0; i < 22; i++) { const m = (lo + hi) / 2; if (headRad(m, y, W, D) * Math.sin(m * Math.PI / 180) < ax) lo = m; else hi = m; } return x < 0 ? -lo : lo; }
// where an eye sits, and which way the skin faces there: for the lids that blink
const HEAD_EYE = (() => { const d = headDeg(HEAD.eyeX, HEAD.eye), p = headPoint(d, HEAD.eye), q = headPoint(d + 5, HEAD.eye), r = headPoint(d - 5, HEAD.eye); return { deg: d, x: p[0], y: p[1], z: p[2], yaw: Math.atan2(-(q[2] - r[2]), q[0] - r[0]) }; })();

// ---------- the steel helmet: an M1's pot, low on the head, its rim dipping over the ears and standing out as a peak in front ----------
const HELM = { top: 0.247, w: 0.0965, d: 0.119, z0: 0.011 };
const helmetRim = deg => { const c = Math.cos(deg * Math.PI / 180); return 0.116 + 0.0095 * Math.pow(Math.max(0, c), 1.4) - 0.006 * Math.max(0, -c); };
function helmetPoint(deg, t) {   // t: -2..0 the underside (from the head out to the rim), 0..1 the shell from its rim to the crown
  const a = deg * Math.PI / 180, sn = Math.sin(a), cs = Math.cos(a), yr = helmetRim(deg), P = 2.25;
  const rr = 1 / Math.pow(Math.pow(Math.abs(cs) / HELM.d, P) + Math.pow(Math.abs(sn) / HELM.w, P), 1 / P);
  if (t < 0) { const k = 1.03 + t / 2 * 0.28, y = yr + (-t) * 0.011; return [rr * k * sn, y, -rr * k * cs + HELM.z0 - (t > -1 ? 0.011 * Math.pow(Math.max(0, cs), 2) * (1 + t) : 0)]; }
  const ph = t * Math.PI / 2, rho = Math.pow(Math.cos(ph), 0.6), flare = t < 0.13 ? (1 - t / 0.13) ** 2 : 0, r = rr * (rho + 0.03 * flare);
  return [r * sn, yr + (HELM.top - yr) * Math.pow(Math.sin(ph), 0.9), -r * cs + HELM.z0 - 0.011 * Math.pow(Math.max(0, cs), 2) * flare];
}
// A skin over a grid of nc x nr points: where each lies, which way it faces, where its paint is, and its triangles. pt(i, j) and uv(i, j) say where;
// the first and last columns are the same line when the skin closes on itself (wrap). Faces look the way of (up the grid) x (along it).
function carve(nc, nr, pt, uv, wrap = true) {
  const P = [], N = [], UV = [], T = [], at = (i, j) => P[j * nc + i];
  for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) { P.push(pt(i, j)); UV.push(uv(i, j)); }
  for (let j = 0; j < nr; j++) for (let i = 0; i < nc; i++) { const a = at(wrap ? (i === 0 ? nc - 2 : i - 1) : Math.max(0, i - 1), j), b = at(wrap ? (i === nc - 1 ? 1 : i + 1) : Math.min(nc - 1, i + 1), j), c = at(i, Math.max(0, j - 1)), d = at(i, Math.min(nr - 1, j + 1));
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2]; let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux; const l = Math.hypot(nx, ny, nz);
    N.push(l > 1e-9 ? [nx / l, ny / l, nz / l] : [0, 1, 0]); }
  for (let j = 0; j < nr - 1; j++) for (let i = 0; i < nc - 1; i++) { const a = j * nc + i, b = a + nc, c = a + 1, d = b + 1; T.push([a, b, c], [c, b, d]); }
  return { P, N, UV, T, nc, nr };
}
// the head for one kind of headgear: 'helmet' and 'cap' hide its top, so those rows are left out; 'bare' has a full head of hair
function headCarve(shape, S = {}, neck) {
  const rows = shape === 'bare' ? HEAD_Y.concat([HEAD.crown + 0.012]) : HEAD_Y.filter(y => y <= 0.158), O = { hair: shape === 'bare' ? 2 : 1, neck }, nc = HEAD_DEG.length, nr = rows.length;
  return carve(nc, nr, (i, j) => shape === 'bare' && j === nr - 1 ? [0, rows[j], HEAD.z0 + 0.006] : headPoint(HEAD_DEG[i], rows[j], S, O), (i, j) => [headU(HEAD_DEG[i]), headV(Math.min(rows[j], HEAD.crown))]);
}
const HELMET_T = [-2, -1, -0.4, 0, 0.05, 0.11, 0.17, 0.26, 0.38, 0.5, 0.62, 0.74, 0.85, 0.93, 1], HELMET_DEG = (() => { const a = []; for (let d = -180; d <= 180; d += 12) a.push(d); return a; })();
const helmetCarve = () => carve(HELMET_DEG.length, HELMET_T.length, (i, j) => helmetPoint(HELMET_DEG[i], HELMET_T[j]), (i, j) => [(HELMET_DEG[i] + 180) / 360, HELMET_T[j] < 0 ? 0.02 : 0.09 + 0.91 * HELMET_T[j]]);
// the peak of an officer's cap: a curved leaf standing out from the band over the eyes, sloping down; its top and its underside
// the peak for the painted head's cap, whose band is an ellipse 0.104 across by 0.122 front to back: two skins, upper and under, a finger apart
function capPeakP() { const deg = [-66, -54, -42, -30, -18, -6, 6, 18, 30, 42, 54, 66], row = [0, 0.5, 1], pt = (d, e, dy) => { const a = d * Math.PI / 180, k = Math.pow(Math.max(0, Math.cos(a * 1.3)), 0.6), r = 1 / Math.sqrt((Math.cos(a) / 0.1225) ** 2 + (Math.sin(a) / 0.1045) ** 2) + e * 0.06 * k - 0.004 * (1 - e); return [r * Math.sin(a), 0.179 - e * 0.015 * k - 0.005 * e * e * k + dy, -r * Math.cos(a) + 0.004]; };
  return [carve(deg.length, 3, (i, j) => pt(deg[i], row[2 - j], 0.003), (i, j) => [i / 11, 0.55 + 0.15 * j], false), carve(deg.length, 3, (i, j) => pt(deg[i], row[j], -0.003), (i, j) => [i / 11, 0.92], false)]; }
function capPeak() { const deg = [-64, -50, -36, -22, -8, 8, 22, 36, 50, 64], row = [0, 0.5, 1], pt = (d, e, dy) => { const a = d * Math.PI / 180, c = Math.cos(a), k = Math.pow(Math.max(0, Math.cos(a * 1.32)), 0.6), r = 1 / Math.sqrt((c / 0.0945) ** 2 + (Math.sin(a) / 0.0795) ** 2) + e * 0.046 * k; return [r * Math.sin(a), 0.1335 - e * 0.019 * k + dy - 0.004 * e * e, -r * c + 0.006]; };
  return [carve(deg.length, 3, (i, j) => pt(deg[i], row[2 - j], 0.002), (i, j) => [i / 9, 0.3 + 0.2 * j], false), carve(deg.length, 3, (i, j) => pt(deg[i], row[j], -0.002), (i, j) => [i / 9, 0.8], false)]; }
