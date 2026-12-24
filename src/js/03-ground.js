// ---------- the trail and the ground ----------
const WORLD = 720, SEG = LOW ? 200 : 300, EDGE = 322;
const PEAK = { x: 10, z: -265 };
// The trail climbs in wide switchbacks, then works back and forth across the south face of the summit, always gaining: the mountain is tall, and a trail straight at it would be a ladder.
const trailCurve = new THREE.CatmullRomCurve3([[0, -38], [26, -84], [-14, -126], [38, -160], [-24, -188], [44, -208], [-18, -224], [12, -230], [34, -242], [42, -262], [30, -248], [10, -242], [-8, -250], [-10, -262], [0, -254], [10, -252], [16, -258], [10, -263]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
// The trail as it ran before the mountain was raised. The woods were planted round that one, and every tree's place hangs on the run of random numbers, so the planting
// still steers by it (trailDT): no tree in sight of camp moves. Trees left standing on the new trail are taken out afterwards, and the old cut is planted up.
const TR_OLD = new THREE.CatmullRomCurve3([[0, -38], [24, -82], [-16, -122], [30, -162], [-6, -202], [34, -236], [10, -262]].map(([x, z]) => new THREE.Vector3(x, 0, z))).getSpacedPoints(420).map(p => ({ x: p.x, z: p.z }));
const TR = trailCurve.getSpacedPoints(420).map(p => ({ x: p.x, z: p.z, h: 0 }));
const CZ = -16, RZ = -15, RXO = -88;   // the obstacle course's lane (z), the middle of the firing line (z), and how far west of its old place in camp the rifle range now lies (it is outside the west gate)
const campD = (x, z) => Math.hypot(Math.max(Math.abs(x) - 150, 0), Math.max(Math.abs(z - 21.5) - 56.5, 0)), rangeD = (x, z) => Math.hypot(Math.max(Math.abs(x + 198) - 50, 0), Math.max(Math.abs(z + 15) - 20, 0));
const flatMask = (x, z) => Math.min(smooth(0, 70, campD(x, z)), smooth(0, 42, rangeD(x, z)));   // 0 on level ground: the camp, and the lane of the rifle range cut into the woods west of it
const rawH = (x, z) => { const m = flatMask(x, z), dp = Math.hypot(x - PEAK.x, z - PEAK.z); return m * ((fbm(x / 120 + 3, z / 120 + 9) - 0.45) * 24 + 108 * Math.exp(-(dp * dp) / (2 * 102 * 102)) * lerp(1.03, 0.92 + 0.16 * vnoise(x / 40, z / 40), smooth(24, 115, dp)) + 36 * Math.exp(-(dp * dp) / (50 * 50)) /* the mountain: broad shoulders, and a summit that stands up out of them */ + 42 * smooth(255, 350, Math.max(Math.abs(x), Math.abs(z))) + (fbm(x * 0.03 + 7, z * 0.03 + 2) - 0.5) * 5); };
for (const p of TR) p.h = rawH(p.x, p.z);
for (let pass = 0; pass < 28; pass++)   /* graded: the trail is cut into the slope and built up across the dips, so it climbs evenly */
  for (let i = 1; i < TR.length - 1; i++) TR[i].h = (TR[i - 1].h + TR[i].h * 2 + TR[i + 1].h) / 4;
function nearIn(TR, x, z) { let bd = 1e9, bi = 0; for (let i = 0; i < TR.length; i += 3) { const d = (TR[i].x - x) ** 2 + (TR[i].z - z) ** 2; if (d < bd) { bd = d; bi = i; } } for (let i = Math.max(0, bi - 3); i <= Math.min(TR.length - 1, bi + 3); i++) { const d = (TR[i].x - x) ** 2 + (TR[i].z - z) ** 2; if (d < bd) { bd = d; bi = i; } } return [Math.sqrt(bd), bi]; }
const nearTrail = (x, z) => nearIn(TR, x, z), trailDT = (x, z) => z > -24 ? 999 : nearIn(TR_OLD, x, z)[0];
const trailD = (x, z) => z > -24 ? 999 : nearTrail(x, z)[0];
const HQ = { x: 128, z: 4.4 };   // headquarters, inside the main gate on the right of the road, its gable end and door to the street
// how much bare earth shows (0 grass, 1 earth): the trail, the parade ground, the gate road, the camp road
function clayAt(x, z) {
  let c = 1 - smooth(1.6, 4.2, trailD(x, z)); const wob = (vnoise(x / 9, z / 9) - 0.5) * 6;
  c = Math.max(c, 1 - smooth(0.85, 1.1, Math.hypot(x / (46 + wob), (z - 2) / (20 + wob * 0.5))));
  c = Math.max(c, (1 - smooth(2.5, 4.5, Math.abs(x))) * smooth(-44, -38, z) * (1 - smooth(-20, -12, z)));
  c = Math.max(c, (1 - smooth(2.5, 3.5, Math.abs(z - CZ))) * smooth(46, 50, x) * (1 - smooth(147, 152, x)));   // the obstacle course lane
  c = Math.max(c, (1 - smooth(4.4, 6.4, Math.abs(z - 10))) * smooth(53.5, 55.5, x) * (1 - smooth(72.6, 74.6, x)));   // trodden earth round the mess hall
  c = Math.max(c, (1 - smooth(1.6, 3.0, Math.abs(x + 45 - RXO))) * (1 - smooth(15, 17.5, Math.abs(z - RZ))));   // the firing line
  c = Math.max(c, 0.9 * (1 - smooth(1.1, 2.2, Math.abs(x + 128.5 - (z < 4 ? 0 : (z - 4) * 0.6)))) * smooth(-3, 0, z) * (1 - smooth(15, 18, z)));   // the path from the west gate round to the range
  c = Math.max(c, (1 - smooth(3.3, 4.7, Math.abs(x))) * smooth(23, 26, z) * (1 - smooth(70.5, 72.5, z)));   // the company street, running south from the main street between the barracks
  if (x > 37 && x < 90 && z > 24) { c = Math.max(c, 0.8 * (1 - smooth(0.9, 1.9, Math.abs(x - 39.4))) * (1 - smooth(66, 68, z))); for (const lz of [39.6, 49.6, 59.6]) c = Math.max(c, 0.75 * (1 - smooth(0.8, 1.7, Math.abs(z - lz))) * smooth(38, 40, x) * (1 - smooth(86.5, 88.5, x))); }   // the tent city: an alley down its west side and a lane before each row
  c = Math.max(c, 0.85 * (1 - smooth(4.2, 6.2, Math.hypot(x + 58, z + 14))));   // trodden ground under the jump tower
  c = Math.max(c, (1 - smooth(1.3, 2.3, Math.abs(x - HQ.x))) * smooth(HQ.z + 9.2, HQ.z + 9.8, z) * (1 - smooth(15, 17, z)));   // trodden earth from the road to the headquarters step
  return Math.max(c, 1 - smooth(3.3, 5.4, Math.abs(z - 20)));
}
const N1 = SEG + 1, HM = new Float32Array(N1 * N1);
for (let j = 0; j < N1; j++) for (let i = 0; i < N1; i++) { const x = (i / SEG - 0.5) * WORLD, z = (j / SEG - 0.5) * WORLD, d = trailD(x, z), k = d < 20 ? nearTrail(x, z)[1] : 0; HM[j * N1 + i] = (d < 20 ? lerp(TR[k].h - 0.1 * Math.min(1, flatMask(x, z) * 8), rawH(x, z), smooth(1.6, 11, d)) : rawH(x, z)) + (hash(i * 7 + 3, j * 13 + 5) - 0.5) * 0.16 * smooth(3, 9, d) * Math.min(1, flatMask(x, z) * 20); }
function heightAt(x, z) { const fx = clamp((x / WORLD + 0.5) * SEG, 0, SEG - 1e-3), fz = clamp((z / WORLD + 0.5) * SEG, 0, SEG - 1e-3), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, a = HM[j * N1 + i], b = HM[j * N1 + i + 1], c = HM[(j + 1) * N1 + i], d = HM[(j + 1) * N1 + i + 1]; return u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); }

// ---------- growing things: where they stand ----------
const trunks = [], trunkGrid = new Map();   // for collision and for the shade painted on the ground
function addTrunk(x, z, r, shade) { trunks.push({ x, z, r, shade }); const k = ((x / 6) | 0) + ',' + ((z / 6) | 0); (trunkGrid.get(k) || trunkGrid.set(k, []).get(k)).push(trunks[trunks.length - 1]); }
const spots = { pineA: [], pineB: [], oak: [], ash: [], aspen: [], bush: [] };
{
  const taken = new Map(), free = (x, z, r) => { const cx = Math.floor(x / 5), cz = Math.floor(z / 5); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const q of taken.get((cx + a) + ',' + (cz + b)) || []) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < (r + q[2]) ** 2) return false; return true; };
  const take = (x, z, r) => { const k = Math.floor(x / 5) + ',' + Math.floor(z / 5); (taken.get(k) || taken.set(k, []).get(k)).push([x, z, r]); };
  const tries = LOW ? 4600 : 9200;
  for (let i = 0; i < tries; i++) {
    const x = (rnd() - 0.5) * 690, z = (rnd() - 0.5) * 690, d = trailDT(x, z), dp = Math.hypot(x - PEAK.x, z - PEAK.z);
    if (d < 4.2 || flatMask(x, z) < 0.3 || Math.abs(z - 20) < 7 || dp < 11 || (dp < 45 && rnd() < 0.55)) continue;
    const grove = fbm(x * 0.012 + 40, z * 0.012 + 11, 3), open = fbm(x * 0.02 + 5, z * 0.02 + 70, 2);
    if (open > 0.6 + (d < 16 ? 0.02 : 0.08)) continue;   // glades
    const u = rnd(); let kind, r, young = false;
    if (u < 0.17) { kind = 'bush'; r = 1.1; }
    else if (u < 0.24) { kind = 'pineB'; r = 1.3; young = true; }
    else if (grove > 0.5) { kind = rnd() < 0.82 ? (rnd() < 0.5 ? 'pineA' : 'pineB') : 'oak'; r = 2.6; }
    else { const w = rnd(); kind = w < 0.24 ? 'oak' : w < 0.44 ? 'ash' : w < 0.58 ? 'aspen' : w < 0.8 ? 'pineA' : 'pineB';   /* pines stand among the leafy trees too */ r = 3.1; }
    if (!free(x, z, r)) continue; take(x, z, r);
    spots[kind].push({ x, z, s: young ? 0.2 + rnd() * 0.22 : 0.78 + rnd() * 0.5, yaw: rnd() * 6.283 });
  }
  // more leafy trees among them (Troy, 2026-12-20: the leafy trees looked a tad sparse), most within sight of the camp. They draw their own numbers, so every tree and plant placed before keeps its place.
  { let sd = 20261220; const r2 = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    for (let i = 0, n = LOW ? 2800 : 3800; i < n; i++) {
      const nearCamp = r2() < 0.7, x = nearCamp ? -330 + r2() * 570 : (r2() - 0.5) * 690, z = nearCamp ? -130 + r2() * 300 : (r2() - 0.5) * 690, d = trailDT(x, z), dp = Math.hypot(x - PEAK.x, z - PEAK.z), w = r2(), s = 0.78 + r2() * 0.5, yaw = r2() * 6.283;
      if (d < 4.2 || flatMask(x, z) < 0.3 || Math.abs(z - 20) < 7 || dp < 45 || fbm(x * 0.02 + 5, z * 0.02 + 70, 2) > 0.62 || !free(x, z, 2.5)) continue;
      take(x, z, 2.5); spots[w < 0.36 ? 'oak' : w < 0.76 ? 'ash' : 'aspen'].push({ x, z, s, yaw });
    } }
  // thick forest round the camp (Troy, 2026-12-20: Toccoa stood in thick woods, and from inside the camp the ground among the trees should not show). A belt about 150 m deep outside the fence and the range's lane is planted close, with no glades,
  // and smaller trees stand in under the big ones. The trail, the road outside the gates and the lane stay clear. Its own numbers again, so nothing placed before it moves.
  { let sd = 19420715; const r3 = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; }, out = (x, z, x0, x1, z0, z1) => Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
    for (let i = 0, n = LOW ? 20000 : 30000; i < n; i++) {
      const x = -340 + r3() * 640, z = -190 + r3() * 420, w = r3(), u = r3(), yaw = r3() * 6.283, keep = r3(), dOut = Math.min(out(x, z, -150, 150, -35, 78), out(x, z, -248, -148, -35, 5));
      if (dOut > 150 || keep < smooth(105, 150, dOut) || trailDT(x, z) < 4.2 || flatMask(x, z) < 0.05 || Math.abs(z - 20) < 7 || Math.hypot(x - PEAK.x, z - PEAK.z) < 45) continue;   /* the woods come up to within a few yards of the fence */
      const small = w > 0.84 || (i > n * 0.6 && dOut < 75), r = small ? 1.3 : 2.1; if (!free(x, z, r)) continue; take(x, z, r);   /* the last tries go to young trees near the camp, standing in under the tall ones where you would otherwise see the ground between the trunks */
      spots[small ? 'pineB' : w < 0.3 ? 'pineA' : w < 0.58 ? 'pineB' : w < 0.67 ? 'oak' : w < 0.78 ? 'ash' : 'aspen'].push({ x, z, s: small ? 0.36 + u * 0.3 : 0.74 + u * 0.5, yaw });
    }
    for (let i = 0, n = LOW ? 5000 : 7000; i < n; i++) {   /* brush along the edge of the wood, so its foot is closed too */
      const x = -300 + r3() * 480, z = -100 + r3() * 245, u = r3(), yaw = r3() * 6.283, dOut = Math.min(out(x, z, -150, 150, -35, 78), out(x, z, -248, -148, -35, 5));
      if (dOut > 48 || trailDT(x, z) < 3.4 || flatMask(x, z) < 0.03 || Math.abs(z - 20) < 6 || !free(x, z, 0.8)) continue;
      take(x, z, 0.8); spots.bush.push({ x, z, s: 0.9 + u * 0.9, yaw });
    } }
  /* the mountain: clear the new trail, plant up the old one, and plant the summit, so that the woods run unbroken from the fence to the very top */
  { let sd = 18641942; const r4 = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
    for (let i = 30; i < TR_OLD.length - 4; i += 2) for (let k = 0; k < 2; k++) { const p = TR_OLD[i], x = p.x + (r4() - 0.5) * 8, z = p.z + (r4() - 0.5) * 8, w = r4(), u = r4(), yaw = r4() * 6.283; if (trailD(x, z) < 5 || !free(x, z, 2.1)) continue; take(x, z, 2.1); spots[w < 0.4 ? 'pineA' : w < 0.8 ? 'pineB' : 'ash'].push({ x, z, s: 0.74 + u * 0.5, yaw }); }
    for (let i = 0, n = LOW ? 1000 : 1400; i < n; i++) { const a = r4() * 6.283, d = Math.sqrt(r4()) * 72, x = PEAK.x + Math.sin(a) * d, z = PEAK.z + Math.cos(a) * d, w = r4(), u = r4(), yaw = r4() * 6.283; if (d < 5 || trailD(x, z) < 4.4 || !free(x, z, 2)) continue; take(x, z, 2); spots[w < 0.42 ? 'pineA' : w < 0.84 ? 'pineB' : w < 0.92 ? 'ash' : 'oak'].push({ x, z, s: 0.76 + u * 0.44, yaw }); }   /* Troy: cover the top in trees too. The mountain is wooded to its summit, like the real one. */
    for (const kind in spots) spots[kind] = spots[kind].filter(p => trailD(p.x, p.z) >= (kind === 'bush' ? 3.4 : 4.2)); }
}

// ---------- ground material: grass, bare earth on the trail, needle litter and shade under the trees ----------
const texLoader = new THREE.TextureLoader();
const rep = (t, srgb) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
let groundMat, shadeMap = null, shadeS = 0, splatCanvas = null, splatTex = null;
const GRASS_A = 0x55772d, GRASS_B = 0x87a840;   // the two greens the stylized ground and its grass are both painted from
const shadeAt = (x, z) => shadeMap ? shadeMap[clamp(((z / WORLD + 0.5) * shadeS) | 0, 0, shadeS - 1) * shadeS + clamp(((x / WORLD + 0.5) * shadeS) | 0, 0, shadeS - 1)] / 255 : 1;
// The earth is painted like everything else: wide brush marks, a few scuffs, and small stones in loose clusters with their light and
// shadow painted on. Red carries the brush marks, green light and shade (128 leaves the ground as it is), blue marks where a stone lies.
function paintDirt() {
  const P = 1024, cv = document.createElement('canvas'); cv.width = cv.height = P; const g = cv.getContext('2d', { willReadFrequently: true });
  let sd = 4711; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const wrap = (x, y, rad, fn) => { for (const ox of [-P, 0, P]) for (const oy of [-P, 0, P]) { if (x + ox + rad < 0 || x + ox - rad > P || y + oy + rad < 0 || y + oy - rad > P) continue; g.save(); g.translate(x + ox, y + oy); fn(); g.restore(); } };
  g.fillStyle = 'rgb(128,128,0)'; g.fillRect(0, 0, P, P);
  for (let i = 0; i < 170; i++) {   // brush marks: long dabs lying mostly one way, some soft, some with a clean edge
    const x = r() * P, y = r() * P, len = 46 + r() * 130, wid = 9 + r() * 24, a = (r() - 0.5) * 0.8 + (r() < 0.18 ? 1.4 : 0), v = r() < 0.5 ? 255 : 0, al = 0.07 + r() * 0.13, hard = r() < 0.45;
    wrap(x, y, len, () => { g.rotate(a); g.scale(1, wid / len); const gr = g.createRadialGradient(0, 0, 0, 0, 0, len); gr.addColorStop(0, `rgba(${v},128,0,${al})`); gr.addColorStop(hard ? 0.86 : 0.45, `rgba(${v},128,0,${al * (hard ? 1 : 0.7)})`); gr.addColorStop(1, `rgba(${v},128,0,0)`); g.fillStyle = gr; g.fillRect(-len, -len, len * 2, len * 2); });
  }
  for (let i = 0; i < 12; i++) {   // scuffs: short curved strokes, a dark one with a light one beside it
    const x = r() * P, y = r() * P, a = r() * 6.28, len = 16 + r() * 34, bend = (r() - 0.5) * 16;
    wrap(x, y, len + 8, () => { g.rotate(a); g.lineCap = 'round'; for (const [dy, v, al, lw] of [[0, 0, 0.2, 2.6], [2.6, 255, 0.13, 1.6]]) { g.strokeStyle = `rgba(${v},128,0,${al})`; g.lineWidth = lw; g.beginPath(); g.moveTo(-len / 2, dy); g.quadraticCurveTo(0, bend + dy, len / 2, dy); g.stroke(); } });
  }
  const hubs = []; for (let i = 0; i < 8; i++) hubs.push([r() * P, r() * P, 50 + r() * 90]);
  const stones = []; for (let i = 0; i < 84; i++) { const near = r() < 0.7, h = hubs[(r() * hubs.length) | 0], ga = r() * 6.28, gd = Math.sqrt(-2 * Math.log(1 - r() * 0.999)) * 0.5, n = 5 + ((r() * 3) | 0), a0 = r() * 6.28, sh = []; for (let k = 0; k < n; k++) { const a = a0 + (k + (r() - 0.5) * 0.5) / n * 6.28, q = 0.72 + r() * 0.38; sh.push([Math.cos(a) * q, Math.sin(a) * q * (0.7 + r() * 0.3)]); }
    stones.push([near ? h[0] + Math.cos(ga) * gd * h[2] : r() * P, near ? h[1] + Math.sin(ga) * gd * h[2] : r() * P, r() < 0.14 ? 6.5 + r() * 5 : 2.6 + r() * 3.6, sh, 0.74 + r() * 0.3]); }
  const poly = (sh, k, ox, oy) => { g.beginPath(); sh.forEach(([x, y], i) => i ? g.lineTo(x * k + ox, y * k + oy) : g.moveTo(x * k + ox, y * k + oy)); g.closePath(); g.fill(); };
  for (const [x0, y0, rad, sh, tone] of stones) { const x = ((x0 % P) + P) % P, y = ((y0 % P) + P) % P;
    wrap(x, y, rad * 2.4, () => {   // a stone cut in two flat faces like the trees: its shadow on the ground, a shaded side, a lit side
      g.fillStyle = 'rgba(128,44,0,.4)'; poly(sh, rad * 1.08, rad * 0.34, rad * 0.38);
      g.fillStyle = `rgb(128,${Math.round(118 * tone)},0)`; poly(sh, rad, 0, 0);
      g.save(); g.beginPath(); sh.forEach(([px, py], i) => i ? g.lineTo(px * rad, py * rad) : g.moveTo(px * rad, py * rad)); g.closePath(); g.clip(); g.rotate(-0.6 + tone); g.fillStyle = `rgb(128,${Math.round(184 * tone)},0)`; g.fillRect(-rad * 2, -rad * 2, rad * 4, rad * 2.12); g.restore();
    }); }
  g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgb(0,0,255)';   // blue marks where a stone is, so it can take a stone's colour and not the earth's
  for (const [x0, y0, rad, sh] of stones) { const x = ((x0 % P) + P) % P, y = ((y0 % P) + P) % P; wrap(x, y, rad * 1.3, () => poly(sh, rad, 0, 0)); }
  g.globalCompositeOperation = 'source-over';
  // the lie of the surface, worked out from the brush marks
  const src = g.getImageData(0, 0, P, P).data, H = new Float32Array(P * P); for (let i = 0; i < P * P; i++) H[i] = (src[i * 4] - 128) / 255 * 0.3;   // only the brush marks rise and fall; the stones' light is painted, not worked out
  const nc = document.createElement('canvas'); nc.width = nc.height = P; const ng = nc.getContext('2d'), im = ng.createImageData(P, P), d = im.data, at = (x, y) => H[((y + P) % P) * P + ((x + P) % P)];
  for (let y = 0; y < P; y++) for (let x = 0; x < P; x++) { const dx = (at(x + 1, y) - at(x - 1, y)) * 2.4, dy = (at(x, y + 1) - at(x, y - 1)) * 2.4, l = 1 / Math.hypot(dx, dy, 1), i = (y * P + x) * 4; d[i] = (-dx * l * 0.5 + 0.5) * 255; d[i + 1] = (dy * l * 0.5 + 0.5) * 255; d[i + 2] = (l * 0.5 + 0.5) * 255; d[i + 3] = 255; }   // the picture is flipped top to bottom when it is drawn, so its green runs the other way
  ng.putImageData(im, 0, 0);
  const tex = c => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.colorSpace = THREE.NoColorSpace; return t; };
  return [tex(cv), tex(nc)];
}
// The grass underfoot is painted too: clumps of pointed blades in lighter and darker green, fanned like the tufts that stand in it,
// with drifts of warmer and cooler colour. Red lightens or darkens the ground's green, green warms or cools it; 128 leaves it alone.
function paintTurf() {
  const P = 1024, N = 1024, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.scale(N / P, N / P);
  let sd = 90210; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const wrap = (x, y, rad, fn) => { for (const ox of [-P, 0, P]) for (const oy of [-P, 0, P]) { if (x + ox + rad < 0 || x + ox - rad > P || y + oy + rad < 0 || y + oy - rad > P) continue; g.save(); g.translate(x + ox, y + oy); fn(); g.restore(); } };
  const blob = (rad, c0, c1) => { const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2); };
  g.fillStyle = 'rgb(128,128,128)'; g.fillRect(0, 0, P, P);
  for (let i = 0; i < 70; i++) { const x = r() * P, y = r() * P, rad = 50 + r() * 110, v = r() < 0.5 ? 255 : 0, al = 0.08 + r() * 0.12; wrap(x, y, rad, () => blob(rad, `rgba(${v},128,128,${al})`, `rgba(${v},128,128,0)`)); }
  for (let i = 0; i < 46; i++) { const x = r() * P, y = r() * P, rad = 60 + r() * 120, v = r() < 0.55 ? 255 : 0, al = 0.12 + r() * 0.16; wrap(x, y, rad, () => blob(rad, `rgba(128,${v},128,${al})`, `rgba(128,${v},128,0)`)); }
  for (let i = 0; i < 1700; i++) {   // a clump: a dark pool at its foot, then a fan of blades, some catching the light and some in shade
    const x = r() * P, y = r() * P, dir = r() * 6.283, n = 4 + ((r() * 5) | 0), spread = 0.7 + r() * 0.9, big = 0.75 + r() * 0.7, warm = r() < 0.25 ? 168 + r() * 60 : 128;
    wrap(x, y, 46, () => { blob(15 * big, 'rgba(0,128,128,.24)', 'rgba(0,128,128,0)');
      for (let k = 0; k < n; k++) { const a = dir + (n > 1 ? k / (n - 1) - 0.5 : 0) * spread + (r() - 0.5) * 0.25, len = (13 + r() * 20) * big, w = (1.5 + r() * 1.3) * big, c = Math.cos(a), s2 = Math.sin(a), lit = r() < 0.58;
        g.fillStyle = `rgba(${lit ? 208 + ((r() * 47) | 0) : 44 + ((r() * 40) | 0)},${Math.round(warm)},128,${0.5 + r() * 0.35})`; g.beginPath(); g.moveTo(-s2 * w, c * w); g.lineTo(s2 * w, -c * w); g.lineTo(c * len, s2 * len); g.closePath(); g.fill(); } }); }
  for (let i = 0; i < 260; i++) { const x = r() * P, y = r() * P, a = r() * 6.283, len = 5 + r() * 6, v = r() < 0.5 ? 60 : 200; wrap(x, y, 14, () => { g.rotate(a); g.fillStyle = `rgba(${v},90,128,.55)`; g.beginPath(); g.ellipse(0, 0, len, len * 0.55, 0, 0, 7); g.fill(); }); }   // small round leaves low in the grass
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.colorSpace = THREE.NoColorSpace; return t;
}
// Close to, the earth needs the same crispness as the grass beside it, or it reads as a blur. So a second, finer picture lies over the brush marks: short flicks
// of the brush with clean edges, lighter and darker in equal measure (so from far off the ground's colour is unchanged), and grit, small flat-faced pebbles
// with a lit side, a shaded side and a shadow. Red lightens or darkens (128 leaves the earth alone); green marks where a pebble lies.
function paintGrit() {
  const P = 1024, N = 1024, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.scale(N / P, N / P);
  let sd = 7717; const r = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const wrap = (x, y, rad, fn) => { for (const ox of [-P, 0, P]) for (const oy of [-P, 0, P]) { if (x + ox + rad < 0 || x + ox - rad > P || y + oy + rad < 0 || y + oy - rad > P) continue; g.save(); g.translate(x + ox, y + oy); fn(); g.restore(); } };
  g.fillStyle = 'rgb(128,0,128)'; g.fillRect(0, 0, P, P);
  for (let i = 0; i < 2600; i++) {   // flicks: blunt at one end and drawn to a point at the other, lying mostly one way as trodden earth does
    const x = r() * P, y = r() * P, a = (r() - 0.5) * 0.9 + (r() < 0.16 ? 1.5 : 0), len = 8 + r() * 22, wid = 2 + r() * 4.2, v = i % 2 ? 228 : 42, al = 0.2 + r() * 0.34;
    wrap(x, y, len, () => { g.rotate(a); g.fillStyle = `rgba(${v},0,128,${al})`; g.beginPath(); g.moveTo(-len / 2, -wid / 2); g.lineTo(len * 0.28, -wid * 0.42); g.lineTo(len / 2, 0); g.lineTo(len * 0.28, wid * 0.42); g.lineTo(-len / 2, wid / 2); g.closePath(); g.fill(); });
  }
  for (let i = 0; i < 3400; i++) { const x = r() * P, y = r() * P, q = 0.9 + r() * 1.5; g.fillStyle = `rgba(${i % 3 ? 40 : 232},0,128,${(0.18 + r() * 0.26).toFixed(2)})`; g.fillRect(x, y, q, q * (0.7 + r() * 0.6)); }   // sand: specks of dark and light, so the earth is crisp underfoot and not a smooth wash
  for (let i = 0; i < 18; i++) {   // a few fine cracks and scratches: a dark line with a light lip
    const x = r() * P, y = r() * P, a = r() * 6.28, len = 22 + r() * 46, bend = (r() - 0.5) * 18;
    wrap(x, y, len, () => { g.rotate(a); g.lineCap = 'round'; for (const [dy, v, al, lw] of [[0, 30, 0.3, 1.4], [1.6, 236, 0.2, 1.1]]) { g.strokeStyle = `rgba(${v},0,128,${al})`; g.lineWidth = lw; g.beginPath(); g.moveTo(-len / 2, dy); g.quadraticCurveTo(0, bend + dy, len / 2, dy); g.stroke(); } });
  }
  for (let i = 0; i < 430; i++) {   // grit: its shadow, its shaded side, its lit side
    const x = r() * P, y = r() * P, rad = r() < 0.12 ? 5 + r() * 3.5 : 1.8 + r() * 2.8, n = 5 + ((r() * 2) | 0), a0 = r() * 6.28, sh = [], tone = 0.8 + r() * 0.3; for (let k = 0; k < n; k++) { const a = a0 + (k + (r() - 0.5) * 0.5) / n * 6.28, q = 0.72 + r() * 0.38; sh.push([Math.cos(a) * q, Math.sin(a) * q * (0.7 + r() * 0.3)]); }
    const poly = (k, ox, oy) => { g.beginPath(); sh.forEach(([px, py], j) => j ? g.lineTo(px * k + ox, py * k + oy) : g.moveTo(px * k + ox, py * k + oy)); g.closePath(); };
    wrap(x, y, rad * 2.4, () => { g.fillStyle = 'rgba(40,0,128,.42)'; poly(rad * 1.06, rad * 0.36, rad * 0.4); g.fill(); g.fillStyle = `rgb(${Math.round(96 * tone)},255,128)`; poly(rad, 0, 0); g.fill(); g.save(); poly(rad, 0, 0); g.clip(); g.rotate(-0.6 + tone); g.fillStyle = `rgb(${Math.round(150 * tone)},255,128)`; g.fillRect(-rad * 2, -rad * 2, rad * 4, rad * 2.1); g.restore(); });
  }
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.colorSpace = THREE.NoColorSpace; return t;
}
const DIRT_S = 0.105;   // one painted tile covers about nine and a half metres
async function buildGround() {
  let grass, dirt, dirtN;
  if (!SCULPT) { [grass, dirt, dirtN] = await Promise.all([texLoader.loadAsync('grass.jpg'), texLoader.loadAsync('dirt_color.jpg'), texLoader.loadAsync('dirt_normal.jpg')]); rep(grass, true); rep(dirt, true); rep(dirtN, false); }
  const turf = SCULPT ? paintTurf() : null, grit = SCULPT ? paintGrit() : null;
  if (SCULPT) { [dirt, dirtN] = paintDirt(); dirtN.repeat.set(2.6 * DIRT_S, 2.6 * DIRT_S); }   // the ground's own coordinates run in steps of 2.6 m, so this lays the bumps exactly under the paint
  // splat map: R = bare earth, G = light reaching the ground, B = broad colour variation
  const S = LOW ? 1024 : 2048, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), px = v => (v / WORLD + 0.5) * S, m = S / WORLD;
  g.fillStyle = '#00ff00'; g.fillRect(0, 0, S, S);
  g.globalCompositeOperation = 'multiply';   // shade pooled under each crown
  g.globalCompositeOperation = 'darken';   /* the darkest of them, not their product, or close woods would go black */
  { const r = 78 * m, gr = g.createRadialGradient(px(PEAK.x), px(PEAK.z), 0, px(PEAK.x), px(PEAK.z), r); gr.addColorStop(0, '#ff6aff'); gr.addColorStop(0.55, '#ff8cff'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(px(PEAK.x) - r, px(PEAK.z) - r, r * 2, r * 2); }   /* the top of the mountain is darker ground under its trees */
  for (const kind in spots) if (kind !== 'bush') for (const p of spots[kind]) { if (p.s < 0.5) continue; const r = 15 * m, gr = g.createRadialGradient(px(p.x), px(p.z), 0, px(p.x), px(p.z), r); gr.addColorStop(0, '#ff3cff'); gr.addColorStop(0.5, '#ff5cff'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(px(p.x) - r, px(p.z) - r, r * 2, r * 2); }   /* where trees stand close the whole floor of the wood is dim, so from far off a wood reads as a wood and not as trees dotted on a lawn; glades and the camp stay bright */
  g.globalCompositeOperation = 'multiply';
  for (const kind in spots) for (const p of spots[kind]) { const big = kind !== 'bush', r = (big ? 6.5 : 2) * p.s * m, gr = g.createRadialGradient(px(p.x), px(p.z), 0, px(p.x), px(p.z), r); gr.addColorStop(0, big ? '#ff58ff' : '#ff90ff'); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(px(p.x) - r, px(p.z) - r, r * 2, r * 2); }
  g.globalCompositeOperation = 'lighter';    // litter under conifers, then the trail itself
  for (const kind of ['pineA', 'pineB']) for (const p of spots[kind]) { const r = 5 * p.s * m, gr = g.createRadialGradient(px(p.x), px(p.z), 0, px(p.x), px(p.z), r); gr.addColorStop(0, 'rgba(255,0,0,.5)'); gr.addColorStop(1, 'rgba(255,0,0,0)'); g.fillStyle = gr; g.fillRect(px(p.x) - r, px(p.z) - r, r * 2, r * 2); }
  g.lineCap = g.lineJoin = 'round'; g.shadowColor = '#ff0000'; g.shadowBlur = 1.6 * m; g.strokeStyle = '#ff0000'; g.lineWidth = 3.6 * m; g.beginPath(); TR.forEach((p, i) => i ? g.lineTo(px(p.x), px(p.z)) : g.moveTo(px(p.x), px(p.z))); g.stroke();
  g.shadowBlur = 0; g.shadowColor = 'transparent';
  { // broad colour variation (blue) and scattered bare patches (red), painted small and scaled up smoothly
    const Q = S / 4, nc = document.createElement('canvas'); nc.width = nc.height = Q; const ng = nc.getContext('2d'), im = ng.createImageData(Q, Q), d = im.data;
    for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) { const i = (y * Q + x) * 4, wx = (x / Q - 0.5) * WORLD, wz = (y / Q - 0.5) * WORLD; d[i] = Math.max(smooth(0.62, 0.8, fbm(wx * 0.06 + 31, wz * 0.06 + 17, 3)) * 150 * Math.min(1, flatMask(wx, wz) * 5), clayAt(wx, wz) * 255); d[i + 1] = 0; d[i + 2] = clamp(fbm(wx * 0.021 + 9, wz * 0.021 + 4, 3) * 290 - 20, 0, 255); d[i + 3] = 255; }
    ng.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(nc, 0, 0, S, S);
  }
  g.globalCompositeOperation = 'source-over';
  const splat = new THREE.CanvasTexture(cv); splat.flipY = false; splat.anisotropy = 8; splatCanvas = cv; splatTex = splat;
  { const d = g.getImageData(0, 0, S, S).data; shadeMap = new Uint8Array(S * S); shadeS = S; for (let i = 0; i < S * S; i++) shadeMap[i] = d[i * 4 + 1]; }
  if (SCULPT) {
    // a soft, tiling brush texture: the only "texture" the stylized ground uses
    const P = 256, pc = document.createElement('canvas'); pc.width = pc.height = P; const pg = pc.getContext('2d'); pg.fillStyle = '#808080'; pg.fillRect(0, 0, P, P);
    for (let i = 0; i < 240; i++) { const x = rnd() * P, y = rnd() * P, r = 8 + rnd() * 34, lite = rnd() < 0.5; for (const ox of [-P, 0, P]) for (const oy of [-P, 0, P]) { const gr = pg.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, lite ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,.22)'); gr.addColorStop(1, lite ? 'rgba(255,255,255,0)' : 'rgba(0,0,0,0)'); pg.fillStyle = gr; pg.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
    const paint = new THREE.CanvasTexture(pc); paint.wrapS = paint.wrapT = THREE.RepeatWrapping; paint.anisotropy = 8;
    const L = hex => v3(new THREE.Color(hex));
    groundMat = new THREE.MeshStandardMaterial({ normalMap: dirtN, normalScale: new THREE.Vector2(0.9, 0.9), roughness: 0.96, metalness: 0, envMapIntensity: 0.9 });
    groundMat.onBeforeCompile = (sh) => {
      sh.uniforms.uSplat = { value: splat }; sh.uniforms.uPaint = { value: paint }; sh.uniforms.uDirt = { value: dirt }; sh.uniforms.uTurf = { value: turf }; sh.uniforms.uGrit = { value: grit }; sh.uniforms.uFlat = LOOKFLAT;
      sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vWp; uniform sampler2D uSplat; uniform sampler2D uPaint; uniform sampler2D uDirt; uniform sampler2D uTurf; uniform sampler2D uGrit; uniform float uFlat; float gDirtK = 0.0;\n' + sh.fragmentShader.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = normalize(mix(nonPerturbedNormal, normal, 0.12 + 0.88 * gDirtK));').replace('#include <map_fragment>', `
        vec2 wp = vWp.xz; vec4 sp = texture2D(uSplat, wp / ${WORLD.toFixed(1)} + 0.5);
        float p1 = texture2D(uPaint, wp * 0.085).r, p2 = texture2D(uPaint, wp * 0.019 + 0.37).r;
        vec3 grassC = mix(${L(GRASS_A)}, ${L(GRASS_B)}, smoothstep(0.3, 0.7, sp.b)) * (0.93 + p1 * 0.14);
        // painted turf: blades at two sizes and two headings, so the eye finds no repeat
        vec3 tA = texture2D(uTurf, wp * 0.26).rgb; float tB = texture2D(uTurf, vec2(wp.y, -wp.x) * 0.117 + 0.3).r;
        grassC *= mix(1.0, (tA.r * 0.7 + tB * 0.3) * 2.0, 0.8) * mix(vec3(0.84, 0.95, 1.14), vec3(1.16, 1.05, 0.86), tA.g);
        vec3 gA = texture2D(uGrit, wp * 0.31).rgb; float gB = texture2D(uGrit, vec2(wp.y, -wp.x) * 0.137 + 0.45).r, gC = texture2D(uGrit, vec2(wp.y, wp.x) * 0.83 + 0.21).r;
        // the earth's darker and lighter patches meet along a brushed edge, not a soft fade (a fade reads as blur beside the painted grass)
        vec3 dirtC = mix(${L(0x947b54)}, ${L(0xa68b5f)}, smoothstep(0.4, 0.6, p2 + (gA.r - 0.5) * 0.14 + (gB - 0.5) * 0.1)) * (0.9 + p1 * 0.2);
        // painted earth: brush marks at two sizes so the eye finds no repeat, and stones with their own light and shadow
        vec3 dA = texture2D(uDirt, wp * ${DIRT_S}).rgb; float dB = texture2D(uDirt, vec2(wp.y, -wp.x) * 0.031 + 0.2).r, marks = (dA.r * 0.55 + dB * 0.45) * 2.0;
        dirtC *= mix(1.0, marks, 0.5) * mix(1.0, dA.g * 2.0, 0.85 * (1.0 - dA.b)) * (0.92 + 0.14 * smoothstep(0.55, 0.98, sp.r));
        // the fine picture over it: brush flicks and grit, at two sizes and two headings like the turf, kept off the larger stones
        float fine = 1.0 - dA.b;
        dirtC *= mix(1.0, (gA.r * 0.5 + gB * 0.3 + gC * 0.2) * 2.0, 0.5 * fine * (1.0 - gA.g));
        dirtC = mix(dirtC, ${L(0x978d78)} * gA.r * 2.0 * (0.9 + p1 * 0.2), gA.g * fine);
        dirtC = mix(dirtC, ${L(0x8d8472)} * dA.g * 2.0 * (0.9 + p1 * 0.2), dA.b);
        float e = sp.r + (p1 - 0.5) * 0.26 + (marks - 1.0) * 0.08, k = smoothstep(0.38, 0.52, e), rim = smoothstep(0.24, 0.4, e) * (1.0 - k); gDirtK = k;
        vec3 col = mix(mix(grassC, ${L(0x4c5a26)}, rim * 0.7), dirtC, k);
        if (uFlat > 0.5) {   // the low-poly look: grass and earth are each one flat colour with a clean edge between them, and every triangle of the ground is a shade lighter or darker than its neighbours
          vec2 cq = wp / ${(WORLD / SEG).toFixed(4)}, ci = floor(cq), cf = fract(cq); float tri = step(1.0, cf.x + cf.y), hsh = fract(sin(dot(ci + tri * 0.37, vec2(127.1, 311.7))) * 43758.5453);
          float kf = step(0.45, sp.r); col = mix(mix(mix(${L(GRASS_A)}, ${L(GRASS_B)}, step(0.5, sp.b)), ${L(0x7f9150)}, 0.6), ${L(0xa98f63)}, kf) * (0.86 + 0.28 * hsh); gDirtK = kf; }   // (the grass is taken well toward a quiet olive: the painted look's bright green was made to sit under painted blades)
        diffuseColor.rgb *= col * mix(0.42, 1.0, sp.g);`);
    };
  } else groundMat = new THREE.MeshStandardMaterial({ map: grass, normalMap: dirtN, normalScale: new THREE.Vector2(1.5, 1.5), roughness: 0.94, metalness: 0 });
  if (!SCULPT) groundMat.onBeforeCompile = (sh) => {
    sh.uniforms.uSplat = { value: splat }; sh.uniforms.uDirt = { value: dirt };
    sh.vertexShader = 'varying vec3 vWp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = 'varying vec3 vWp; uniform sampler2D uSplat; uniform sampler2D uDirt;\n' + sh.fragmentShader.replace('#include <map_fragment>', `
      vec2 wp = vWp.xz; vec4 sp = texture2D(uSplat, wp / ${WORLD.toFixed(1)} + 0.5);
      vec3 g1 = texture2D(map, wp * 0.29).rgb, g2 = texture2D(map, wp * 0.047 + 0.3).rgb, g3 = texture2D(map, wp * 0.0071).rgb;
      vec3 d1 = texture2D(uDirt, wp * 0.23).rgb, d2 = texture2D(uDirt, wp * 0.033 + 0.6).rgb;
      vec3 grassC = (g1 * 0.55 + g2 * 0.45) * (0.6 + g3 * 2.6) * mix(vec3(0.95, 0.9, 0.62), vec3(1.2, 1.28, 0.9), sp.b) * 1.5;
      vec3 dirtC = (d1 * 0.6 + d2 * 0.4) * mix(vec3(1.2, 1.24, 0.86), vec3(0.95, 0.98, 0.66), sp.b) * 1.35;
      float k = smoothstep(0.3, 0.62, sp.r + (d1.r - 0.16) * 1.1 + (g1.g - 0.22) * 0.5);
      diffuseColor.rgb *= mix(grassC, dirtC, k) * mix(0.38, 1.0, sp.g);`);
  };
  if (!SCULPT) dirtN.repeat.set(1, 1);
  const geo = new THREE.PlaneGeometry(WORLD, WORLD, SEG, SEG); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < pos.count; i++) { pos.setY(i, HM[i]); uv.setXY(i, pos.getX(i) / 2.6, pos.getZ(i) / 2.6); }
  geo.computeVertexNormals();
  const ground = new THREE.Mesh(geo, groundMat); ground.receiveShadow = true; scene.add(ground);
}

