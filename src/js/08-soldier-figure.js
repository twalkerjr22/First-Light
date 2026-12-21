// ---------- the paratrooper: our own figure, cut in facets and painted, on a realistic moving skeleton ----------
const UNI = { jacket: 0x80754a, trousers: 0x6d633d, helmet: 0x414a2a, boots: 0x55341f, web: 0xc0b27e, skin: 0xb67b59, pack: 0x65653c, canteen: 0x55582f, patch: 0x9a8f62, hair: 0x3a2a1c };
// The paratrooper is one smooth, rounded figure with a hand-painted skin: the folds, seams, pockets, laces and face are all painted on.
// How finely a man's sheet of paint is drawn. The painting is always laid out on a 1024 sheet; on a computer or a handheld PC it is drawn at twice that, so seams,
// stitching, pockets, buttons and faces stay sharp when a man stands close (the player screen above all). Phones keep the smaller sheet, for memory.
const SKIN_K = LOW || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ? 1 : 2;
const SLEEP_R = [864, 416, 160, 140];
// Every man has a face of his own, so his skin is painted on a small sheet of his own (face, neck, hands, nose) while the uniform sheet is shared by every man in
// the same kit. SKIN_SHEET says where each of those lies on the small sheet; the figure's skin faces are sorted into a second group that wears it.
// The cut of a man's face. The figure's head is one shape, and each of these is a way it can be pushed: a man is so much of each, either way (see manFace).
// They are worked out once, as the head is built, and each man only sets how much of each he has, so sixty different heads cost no more than one.
const MORPHS = ['jaw', 'chin', 'jut', 'cheek', 'brow', 'cheekbone', 'nose', 'noseLong', 'noseWide', 'bridge'];
const SKIN_SHEET = { head: [0, 0, 256, 224], hand: [256, 0, 128, 160], neck: [384, 0, 128, 72], skin: [384, 72, 64, 64] }, SKIN_W = 512, SKIN_H = 224;   // where each man's sleeping face sits on his sheet of paint
function paintTrooper(o = {}, part) {   // o: { uni, seed, tee, cap, bare, web, rank, eye, moustache, freckles, stubble }
  const AT = 1024, K = SKIN_K, SKN = part === 'skin', cv = document.createElement('canvas'); cv.width = (SKN ? SKIN_W : AT) * K; cv.height = (SKN ? SKIN_H : AT) * K; const g = cv.getContext('2d'); g.scale(K, K); const keep = { ...UNI }; Object.assign(UNI, o.uni || {}); let sd = 99 + (o.seed || 0); const rr = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const css = (hex, k = 1) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
  const line = (pts, col, lw, alpha = 1) => { g.globalAlpha = alpha; g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); g.globalAlpha = 1; };
  const soft = (x, y, r, col, alpha, sy = 1) => { g.save(); g.translate(x, y); g.scale(1, sy); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = alpha; g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); g.globalAlpha = 1; };
  const band = (x, y, w, h, c0, c1, vertical = true) => { const gr = vertical ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(x, y, w, h); };
  const stitch = (draw, base, a = 0.5) => { g.setLineDash([2.7, 2.1]); g.lineDashOffset = rr() * 4; draw(css(base, 1.75), 0.9, Math.min(1, a * 1.4)); g.setLineDash([]); };   // a row of thread: short light dashes, as a sewn seam shows them
  const seam = (pts, base, lw = 2.4) => { line(pts.map(([x, y]) => [x - 1, y + 2.4]), '#000', lw * 2.6, 0.13); line(pts, css(base, 0.38), lw, 0.95); line(pts.map(([x, y]) => [x + 1.6, y + 1.6]), css(base, 1.45), lw * 0.5, 0.55); stitch((c, w, a) => line(pts.map(([x, y]) => [x - 2.6, y - 2.2]), c, w, a), base); };
  const fold = (x0, y0, x1, y1, bend, base, lw = 5) => { const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend; line([[x0, y0 - lw * 0.5], [mx, my - lw * 0.5], [x1, y1 - lw * 0.5]], '#000', lw * 2.4, 0.12); line([[x0, y0], [mx, my], [x1, y1]], css(base, 0.42), lw, 0.62); line([[x0 + 2, y0 + lw * 0.85], [mx + 2, my + lw * 0.85], [x1 + 2, y1 + lw * 0.85]], css(base, 1.62), lw * 0.62, 0.5); };
  const button = (x, y, r, base) => { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.arc(x + r * 0.22, y + r * 0.32, r * 1.08, 0, 7); g.fill(); g.fillStyle = css(base, 0.4); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = css(base, 0.9); g.lineWidth = r * 0.16; g.beginPath(); g.arc(x, y, r * 0.66, 0, 7); g.stroke(); g.fillStyle = css(base, 1.7); g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.36, 0, 7); g.fill(); g.fillStyle = css(base, 0.16); for (const q of [-1, 1]) { g.beginPath(); g.arc(x + q * r * 0.22, y + r * 0.08, r * 0.13, 0, 7); g.fill(); } };   /* its shadow on the cloth, a raised rim, the light on it, two thread holes */
  const rrect = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const pocket = (x, y, w, h, base, flap = 0.34) => {   // a bellows pocket: body, shadow beneath, flap with a snap
    g.fillStyle = css(base, 0.62); rrect(x + 2, y + 4, w, h, 6); g.fill(); g.fillStyle = css(base, 1.06); rrect(x, y, w, h, 6); g.fill();
    band(x, y + h * 0.55, w, h * 0.45, 'rgba(0,0,0,0)', 'rgba(0,0,0,.22)'); g.strokeStyle = css(base, 0.42); g.lineWidth = 2.2; rrect(x, y, w, h, 6); g.stroke(); line([[x + w / 2, y + h * flap], [x + w / 2, y + h - 4]], css(base, 0.6), 1.6, 0.6); stitch((c, lw, a) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = lw; rrect(x + 3.4, y + 3.4, w - 6.8, h - 6.8, 4); g.stroke(); g.globalAlpha = 1; }, base, 0.42);
    g.fillStyle = css(base, 1.16); g.beginPath(); g.moveTo(x - 2, y - 2); g.lineTo(x + w + 2, y - 2); g.lineTo(x + w + 2, y + h * flap * 0.8); g.lineTo(x + w / 2, y + h * flap * 1.15); g.lineTo(x - 2, y + h * flap * 0.8); g.closePath(); g.fill(); g.strokeStyle = css(base, 0.42); g.lineWidth = 2; g.stroke(); button(x + w / 2, y + h * flap * 0.72, 3.4, base);
  };
  const punch = (R, a = 0.5) => { if (SKN) return; g.save(); g.beginPath(); g.rect(R[0], R[1], R[2], R[3]); g.clip(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = a; g.drawImage(cv, R[0] * K, R[1] * K, R[2] * K, R[3] * K, R[0], R[1], R[2], R[3]); g.globalCompositeOperation = 'screen'; g.globalAlpha = a * 0.09; g.fillStyle = '#ffe9c0'; g.fillRect(R[0], R[1], R[2], R[3]); g.restore(); };
  const region = (R, base, fn, mott = 26) => { if (R[0] >= 9000) return; g.save(); g.beginPath(); g.rect(R[0], R[1], R[2], R[3]); g.clip(); g.translate(R[0], R[1]); g.fillStyle = css(base); g.fillRect(0, 0, R[2], R[3]); for (let i = 0; i < mott; i++) soft(rr() * R[2], rr() * R[3], 14 + rr() * 34, rr() < 0.5 ? '#fff' : '#000', 0.07, 0.6 + rr()); if (base === UNI.jacket || base === UNI.trousers) { g.lineWidth = 0.7; for (const [dir, col] of [[1, 'rgba(0,0,0,.055)'], [-1, 'rgba(255,240,200,.035)']]) { g.strokeStyle = col; g.beginPath(); for (let d = -R[3]; d < R[2] + R[3]; d += dir > 0 ? 3.1 : 6.2) { g.moveTo(d, 0); g.lineTo(d + dir * R[3], R[3]); } g.stroke(); } }   /* the weave of the cloth: a fine slanting twill, seen only close to */
    fn(R[2], R[3]); g.restore(); };
  const A = { torso: [0, 0, 512, 400], head: [512, 0, 256, 224], helmet: [768, 0, 256, 160], arm: [512, 224, 224, 360], leg: [0, 400, 288, 624], boot: [288, 400, 224, 320], hand: [736, 224, 128, 160], pack: [864, 160, 160, 160], pouch: [864, 320, 80, 96], canteen: [944, 320, 80, 96], neck: [736, 384, 128, 72], skin: [736, 456, 64, 64], strap: [800, 456, 64, 64],
    web: [528, 600, 480, 256], skirt: [512, 872, 512, 104], belt: [512, 976, 512, 48], cpocket: [288, 720, 112, 140], cargo: [400, 720, 112, 160], collar: [288, 880, 224, 48], sleep: SLEEP_R };   // the layers that stand off the body; and his face asleep, for the man in his cot
  if (SKN) for (const k in A) A[k] = SKIN_SHEET[k] || [A[k][0] + 9000, A[k][1], A[k][2], A[k][3]];   // a skin sheet: only the skin is painted, each part where the small sheet keeps it; everything else is set aside
  // torso: v runs up from the crotch (bottom) to the neck (top); the front is the middle of the strip
  region(A.torso, UNI.jacket, (w, h) => {
    if (o.tee) {   // physical training kit: a white undershirt tucked into the trousers
      const Y = v => (1 - v) * h, J = UNI.jacket;
      g.fillStyle = css(UNI.trousers); g.fillRect(0, Y(0.19), w, h); band(0, Y(0.19), w, 26, 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)');
      band(0, 0, w, h * 0.5, 'rgba(255,250,235,.25)', 'rgba(255,250,235,0)'); band(0, Y(0.62), w, Y(0.19) - Y(0.62), 'rgba(0,0,0,0)', 'rgba(40,40,60,.24)');
      for (const x of [128, 384]) soft(x, Y(0.72), 70, '#223', 0.22, 1.8);
      for (let i = 0; i < 6; i++) { const y = Y(0.42) - i * 12, x0 = 120 + rr() * 60; fold(x0, y, x0 + 90 + rr() * 60, y + 5 - rr() * 10, 0.1 * (i % 2 ? 1 : -1), J, 4); }
      g.fillStyle = css(UNI.skin); g.beginPath(); g.ellipse(256, Y(1.0), 44, 36, 0, 0, Math.PI); g.fill(); g.strokeStyle = css(J, 0.62); g.lineWidth = 6; g.beginPath(); g.ellipse(256, Y(1.0), 46, 38, 0, 0, Math.PI); g.stroke();
      g.fillStyle = css(UNI.web, 0.5); g.fillRect(0, Y(0.225) - 1, w, 17); band(0, Y(0.225), w, 13, css(UNI.web, 1.1), css(UNI.web, 0.8)); g.fillStyle = css(0x8a8c70); rrect(256 - 12, Y(0.228), 24, 15, 3); g.fill();
      line([[0, 0], [0, h]], 'rgba(0,0,0,.2)', 10, 1); line([[512, 0], [512, h]], 'rgba(0,0,0,.2)', 10, 1); return;
    }
    const Y = v => (1 - v) * h, J = UNI.jacket;
    g.fillStyle = css(UNI.trousers); g.fillRect(0, Y(0.19), w, h); band(0, Y(0.19), w, 26, 'rgba(0,0,0,.45)', 'rgba(0,0,0,0)'); fold(236, Y(0.12), 256, Y(0.02), 0.2, UNI.trousers); fold(276, Y(0.12), 256, Y(0.02), -0.2, UNI.trousers);
    band(0, 0, w, h * 0.5, 'rgba(255,240,200,.2)', 'rgba(255,240,200,0)'); band(0, Y(0.62), w, Y(0.19) - Y(0.62), 'rgba(0,0,0,0)', 'rgba(0,0,0,.2)');
    for (const x of [128, 384]) { soft(x, Y(0.72), 70, '#000', 0.34, 1.8); for (let i = 0; i < 4; i++) fold(x - 34 + i * 6, Y(0.8) + i * 16, x + 30, Y(0.76) + i * 22, 0.18, J, 4); }
    for (let i = 0; i < 5; i++) { const y = Y(0.4) - i * 9, x0 = 150 + rr() * 30; fold(x0, y, x0 + 80 + rr() * 50, y + 4 - rr() * 8, 0.1 * (i % 2 ? 1 : -1), J, 4); const x1 = 30 + rr() * 40; fold(x1, y - 3, x1 + 70, y + 3, 0.08, J, 4); fold(512 - x1 - 70, y - 3, 512 - x1, y + 3, -0.08, J, 4); }
    band(0, 0, w, h * 0.34, 'rgba(255,240,200,.16)', 'rgba(255,240,200,0)'); for (const x of [128, 384]) soft(x, Y(0.5), 64, '#000', 0.26, 2.6);   // light on the shoulders and chest, shade down the flanks
    for (let x = 14; x < w; x += 20 + rr() * 12) { const x1 = x + (rr() - 0.5) * 9; fold(x, Y(0.345), x1, Y(0.345) - 30 - rr() * 22, 0.04, J, 4); }   // the jacket gathered by the belt
    g.fillStyle = css(J, 1.13); g.fillRect(256 - 9, Y(0.9), 18, Y(0.2) - Y(0.9)); line([[256 - 9, Y(0.9)], [256 - 9, Y(0.2)]], css(J, 0.4), 2.6, 0.95); line([[256 + 9, Y(0.9)], [256 + 9, Y(0.2)]], css(J, 0.4), 2.6, 0.95); line([[256 + 12, Y(0.9)], [256 + 12, Y(0.2)]], '#000', 6, 0.16); line([[256 - 6, Y(0.9)], [256 - 6, Y(0.2)]], css(J, 1.6), 1.6, 0.5); for (let i = 0; i < 5; i++) button(256, Y(0.36 + i * 0.105), 4.6, J);
    for (const s of [-1, 1]) { g.fillStyle = 'rgba(0,0,0,.16)'; rrect(256 + s * 28 - 21, 70, 42, 90, 7); g.fill(); soft(256 + s * 28, 152, 30, '#000', 0.26, 0.6); }   // the chest pockets stand off the jacket: their shadow lies on it
    seam([[0, Y(0.2)], [512, Y(0.2)]], J, 3);
    // collar and the undershirt at the throat
    g.fillStyle = css(0xc9c2a8); g.beginPath(); g.moveTo(232, Y(1)); g.lineTo(280, Y(1)); g.lineTo(256, Y(0.88)); g.closePath(); g.fill();
    for (const s of [-1, 1]) { g.fillStyle = css(J, 1.18); g.beginPath(); g.moveTo(256 + s * 6, Y(0.875)); g.lineTo(256 + s * 62, Y(0.955)); g.lineTo(256 + s * 86, Y(1.0)); g.lineTo(256 + s * 24, Y(1.0)); g.closePath(); g.fill(); g.strokeStyle = css(J, 0.42); g.lineWidth = 2.4; g.stroke(); }
    band(0, 0, w, 34, 'rgba(0,0,0,.5)', 'rgba(0,0,0,0)');   // the collar's shadow on the shoulders
    // web gear: suspenders front and back, and the pistol belt
    const W = UNI.web; if (o.web !== false) for (const x of [256 - 58, 256 + 58, 70, 512 - 70]) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x - 19, Y(0.98), 40, Y(0.3) - Y(0.98)); g.fillStyle = css(W, 0.5); g.fillRect(x - 13, Y(0.98), 28, Y(0.3) - Y(0.98)); }   // the suspenders hang clear of the jacket; this is the shadow they throw (and what is left of them far off)
    band(0, Y(0.335) - 26, w, 26, 'rgba(0,0,0,0)', 'rgba(0,0,0,.4)'); g.fillStyle = css(W, 0.5); g.fillRect(0, Y(0.335) - 1, w, Y(0.255) - Y(0.335) + 6); band(0, Y(0.335), w, Y(0.255) - Y(0.335), css(W, 1.15), css(W, 0.82)); for (let x = 10; x < w; x += 17) { g.fillStyle = css(W, 0.45); g.beginPath(); g.arc(x, Y(0.268), 1.8, 0, 7); g.fill(); }
    g.fillStyle = css(0x3a3d30); rrect(256 - 17, Y(0.34), 34, Y(0.25) - Y(0.34), 4); g.fill(); g.strokeStyle = css(0x8a8c70); g.lineWidth = 2; g.stroke();
    line([[0, 0], [0, h]], 'rgba(0,0,0,.25)', 10, 1); line([[512, 0], [512, h]], 'rgba(0,0,0,.25)', 10, 1);
  }, 40);
  // sleeve: shoulder at the top, cuff at the bottom; the outer side is a quarter of the way across
  region(A.arm, UNI.jacket, (w, h) => {
    if (o.tee) { const S = UNI.skin; g.fillStyle = css(S); g.fillRect(0, h * 0.34, w, h); band(0, h * 0.34, w, h * 0.66, 'rgba(255,225,190,.14)', 'rgba(60,20,10,.24)'); band(0, h * 0.34, w, 22, 'rgba(0,0,0,.4)', 'rgba(0,0,0,0)'); band(0, 0, w, h * 0.3, 'rgba(255,250,235,.22)', 'rgba(40,40,60,.12)'); seam([[0, h * 0.34 - 8], [w, h * 0.34 - 8]], UNI.jacket, 2.4); soft(168, 230, 50, '#3a1408', 0.2, 2.4); return; }
    const J = UNI.jacket; band(0, 0, w, h * 0.3, 'rgba(255,240,200,.22)', 'rgba(255,240,200,0)'); band(0, h * 0.3, w, h * 0.7, 'rgba(0,0,0,0)', 'rgba(0,0,0,.18)'); soft(168, 120, 60, '#000', 0.3, 2.4);
    seam([[0, 24], [w, 24]], J, 2.6);
    for (let i = 0; i < 5; i++) fold(70 + rr() * 14, 150 + i * 12, 154 - rr() * 14, 146 + i * 13, 0.22 * (i % 2 ? 1 : -1), J, 4.5); for (let i = 0; i < 3; i++) fold(88, 262 + i * 14, 140, 268 + i * 13, -0.2, J, 4);
    for (const x of [0, w]) { g.fillStyle = css(UNI.patch, 1.05); g.beginPath(); g.ellipse(x, 182, 34, 50, 0, 0, 7); g.fill(); g.strokeStyle = css(UNI.patch, 0.5); g.lineWidth = 2.2; g.stroke(); g.setLineDash([4, 4]); g.strokeStyle = css(UNI.patch, 1.5); g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, 182, 28, 44, 0, 0, 7); g.stroke(); g.setLineDash([]); }
    if (o.rank !== 'none') { const n = o.rank === 'sgt' ? 3 : o.rank === 'cpl' ? 2 : 1; g.fillStyle = css(0x3c4426); rrect(56 - 24, 96 - n * 13 - 8, 48, n * 13 + 24, 5); g.fill(); for (let i = 0; i < n; i++) line([[56 - 15, 104 - i * 13], [56, 90 - i * 13], [56, 90 - i * 13], [56 + 15, 104 - i * 13]], css(0xcfc48f), 4, 1); }   // rank on the sleeve
    for (let i = 0; i < 3; i++) fold(-4, 196 + i * 17, w + 4, 200 + i * 16, 0.05 * (i % 2 ? 1 : -1), J, 5.5); band(0, h - 74, w, 30, 'rgba(0,0,0,0)', 'rgba(0,0,0,.34)');   // the sleeve bunched at the elbow, and its shadow where the cuff grips it
    g.fillStyle = css(J, 0.86); g.fillRect(0, h - 44, w, 44); band(0, h - 44, w, 44, 'rgba(255,240,200,.2)', 'rgba(0,0,0,.2)'); seam([[0, h - 44], [w, h - 44]], J, 3); line([[0, h - 40], [w, h - 40]], css(J, 1.65), 2, 0.6); button(40, h - 22, 4.4, J); band(0, h - 12, w, 12, 'rgba(0,0,0,0)', 'rgba(0,0,0,.5)');
  });
  // trouser leg: hip at the top, bloused into the boot at the bottom; cargo pocket on the outer side, a canvas patch on the knee
  region(A.leg, UNI.trousers, (w, h) => {
    const T = UNI.trousers; band(0, 0, w, h * 0.25, 'rgba(0,0,0,.3)', 'rgba(0,0,0,0)'); soft(216, 150, 70, '#000', 0.34, 3); band(0, h * 0.55, w, h * 0.45, 'rgba(0,0,0,0)', 'rgba(0,0,0,.2)');
    seam([[72, 0], [72, h * 0.9]], T, 2.2); seam([[216, 0], [216, h * 0.9]], T, 2.2);
    g.fillStyle = 'rgba(0,0,0,.2)'; rrect(72 - 33, 104, 66, 134, 8); g.fill(); soft(72, 236, 40, '#000', 0.26, 0.6); if (!o.tee) band(0, 0, w, h * 0.13, 'rgba(0,0,0,.42)', 'rgba(0,0,0,0)');   // the cargo pocket's shadow, and the jacket's across the top of the thigh
    g.fillStyle = css(UNI.patch, 1.04); g.beginPath(); g.ellipse(144, 330, 46, 62, 0, 0, 7); g.fill(); g.strokeStyle = css(UNI.patch, 0.5); g.lineWidth = 2.2; g.stroke(); g.setLineDash([4, 4]); g.strokeStyle = css(UNI.patch, 1.5); g.lineWidth = 1.2; g.beginPath(); g.ellipse(144, 330, 39, 55, 0, 0, 7); g.stroke(); g.setLineDash([]);
    for (const x of [0, w]) for (let i = 0; i < 4; i++) fold(x - 50, 300 + i * 13, x + 50, 304 + i * 12, 0.1 * (i % 2 ? 1 : -1), T, 4.5);
    for (let i = 0; i < 4; i++) fold(100 + rr() * 20, 60 + i * 22, 190 - rr() * 20, 52 + i * 24, 0.16, T, 4.5); for (let i = 0; i < 3; i++) fold(104, 420 + i * 20, 186, 430 + i * 18, -0.14, T, 4);
    for (let x = 8; x < w; x += 15) { const y0 = h * 0.82 + rr() * 10; line([[x, y0], [x + (rr() - 0.5) * 6, h * 0.94]], css(T, 0.5), 3, 0.55); line([[x + 4, y0 + 4], [x + 4, h * 0.94]], css(T, 1.4), 1.6, 0.3); }
    soft(144, 150, 60, '#ffe9c0', 0.16, 2.6); for (let i = 0; i < 3; i++) fold(-4, 262 + i * 16, w + 4, 266 + i * 15, 0.04 * (i % 2 ? 1 : -1), T, 5.5); band(0, h * 0.74, w, h * 0.1, 'rgba(0,0,0,0)', 'rgba(255,240,200,.14)');   // light on the thigh, the cloth bunched at the knee, the blouse swelling over the boot
    band(0, h * 0.9, w, h * 0.1, 'rgba(0,0,0,.1)', 'rgba(0,0,0,.66)');
  }, 34);
  // jump boot: the laced shaft in the top half, the foot (toe cap, sole) below
  region(A.boot, UNI.boots, (w, h) => {
    const B = UNI.boots, hh = h / 2; band(0, 0, w, hh, 'rgba(255,220,180,.16)', 'rgba(0,0,0,.12)'); g.fillStyle = css(B, 0.7); g.fillRect(0, 0, w, 16); seam([[0, 16], [w, 16]], B, 2);
    g.fillStyle = css(B, 0.6); g.fillRect(112 - 13, 16, 26, hh - 16); for (let y = 26; y < hh - 4; y += 15) { line([[112 - 16, y], [112 + 16, y + 11]], css(0x2a1c12), 2.6); line([[112 + 16, y], [112 - 16, y + 11]], css(0xb49a72), 2.2, 0.9); for (const s of [-1, 1]) { g.fillStyle = css(0xa48a55); g.beginPath(); g.arc(112 + s * 17, y, 2.6, 0, 7); g.fill(); } }
    for (let i = 0; i < 3; i++) fold(30, hh - 50 + i * 14, 90, hh - 44 + i * 13, 0.12, B, 4); for (let i = 0; i < 3; i++) fold(134, hh - 50 + i * 14, 196, hh - 44 + i * 13, -0.12, B, 4);
    // foot: the sole runs down both edges of the strip, the instep is the middle, the toe is at the bottom
    band(0, hh, w, hh, 'rgba(0,0,0,0)', 'rgba(255,220,180,.12)'); for (const x of [0, w - 30]) { g.fillStyle = css(0x1f1712); g.fillRect(x, hh, 30, hh); } seam([[30, hh], [30, h]], B, 2); seam([[w - 30, hh], [w - 30, h]], B, 2);
    line([[40, hh + hh * 0.7], [112, hh + hh * 0.6], [w - 40, hh + hh * 0.7]], css(B, 0.42), 3); line([[42, hh + hh * 0.7 + 4], [112, hh + hh * 0.6 + 4], [w - 42, hh + hh * 0.7 + 4]], css(B, 1.6), 1.6, 0.5); soft(112, hh + hh * 0.86, 44, '#fff', 0.2, 0.6);
    for (let y = hh + 8; y < hh + hh * 0.5; y += 15) { line([[112 - 14, y], [112 + 14, y + 10]], css(0x2a1c12), 2.4); line([[112 + 14, y], [112 - 14, y + 10]], css(0xb49a72), 2, 0.9); }
  });
  for (const R of [A.torso, A.arm, A.leg]) punch(R, 0.5); punch(A.boot, 0.4); punch(A.pack, 0.35); punch(A.pouch, 0.35); punch(A.helmet, 0.3);
  // ---- the layers that stand off the body: each is painted lit from above, with the shadow it throws painted beneath it ----
  const pocketFace = (R, base, deep) => region(R, base, (w, h) => {
    const fh = h * 0.4; g.fillStyle = css(base, 1.06); g.fillRect(0, 0, w, h); band(0, fh, w, h - fh, 'rgba(255,240,200,.1)', 'rgba(0,0,0,.3)');
    for (const x of deep ? [w * 0.34, w * 0.66] : [w * 0.5]) { line([[x, fh], [x, h - 7]], css(base, 0.48), 2.6, 0.75); line([[x + 2.6, fh], [x + 2.6, h - 7]], css(base, 1.45), 1.4, 0.4); }   // the bellows pleat
    band(0, fh - 2, w, 20, 'rgba(0,0,0,.55)', 'rgba(0,0,0,0)');   // under the flap
    g.fillStyle = css(base, 1.2); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, fh - 9); g.lineTo(w / 2, fh + 1); g.lineTo(0, fh - 9); g.closePath(); g.fill(); band(0, 0, w, fh * 0.6, 'rgba(255,245,210,.2)', 'rgba(255,245,210,0)');
    line([[0, fh - 9], [w / 2, fh + 1], [w / 2, fh + 1], [w, fh - 9]], css(base, 0.4), 2.6, 0.9); button(w / 2, fh - 13, 4.2, base);
    g.setLineDash([4, 4]); g.strokeStyle = css(base, 1.5); g.lineWidth = 1.2; g.globalAlpha = 0.55; g.strokeRect(7, 7, w - 14, h - 14); g.globalAlpha = 1; g.setLineDash([]);
    g.strokeStyle = css(base, 0.55); g.lineWidth = 3.4; g.strokeRect(1, 1, w - 2, h - 2); line([[5, 4], [w - 5, 4]], css(base, 1.6), 1.8, 0.5);
  }, 5);
  pocketFace(A.cpocket, UNI.jacket, false); pocketFace(A.cargo, UNI.trousers, true);
  region(A.skirt, UNI.jacket, (w, h) => { const J = UNI.jacket;   // the jacket below the belt: gathered under it, two bellows pockets, a stitched hem
    band(0, 0, w, 30, 'rgba(0,0,0,.52)', 'rgba(0,0,0,0)'); band(0, h * 0.35, w, h * 0.65, 'rgba(0,0,0,0)', 'rgba(0,0,0,.22)');
    for (let x = 8; x < w; x += 20 + rr() * 16) { const x1 = x + (rr() - 0.5) * 10, y1 = 30 + rr() * 30; line([[x, 3], [x1, y1]], css(J, 0.5), 3.2, 0.5); line([[x + 2.6, 5], [x1 + 2.6, y1]], css(J, 1.5), 1.6, 0.3); }
    seam([[256, 0], [256, h]], J, 3); button(256, h * 0.34, 4, J); button(256, h * 0.74, 4, J); line([[1, 0], [1, h]], css(J, 0.45), 3, 0.8); line([[w - 1, 0], [w - 1, h]], css(J, 0.45), 3, 0.8);
    for (const s of [-1, 1]) { g.fillStyle = 'rgba(0,0,0,.2)'; rrect(256 + s * 36.5 - 24, 28, 48, 66, 6); g.fill(); }
    g.fillStyle = css(J, 0.74); g.fillRect(0, h - 13, w, 13); seam([[0, h - 14], [w, h - 14]], J, 2.4); band(0, h - 6, w, 6, 'rgba(0,0,0,0)', 'rgba(0,0,0,.55)');
  }, 26);
  region(A.belt, UNI.web, (w, h) => { const W = UNI.web;   // the pistol belt: woven web, three rows of eyelets, a blackened buckle
    band(0, 0, w, h, css(W, 1.2), css(W, 0.76)); for (let x = 3; x < w; x += 5) line([[x, 5], [x, h - 5]], css(W, 0.6), 1, 0.16);
    g.fillStyle = css(W, 0.5); g.fillRect(0, 0, w, 5); g.fillRect(0, h - 6, w, 6); line([[0, 6], [w, 6]], css(W, 1.5), 1.6, 0.6);
    for (let x = 9; x < w; x += 17) for (const y of [13, h / 2, h - 14]) { g.fillStyle = css(0x2b2d24); g.beginPath(); g.arc(x, y, 2.1, 0, 7); g.fill(); g.fillStyle = css(W, 1.5); g.beginPath(); g.arc(x - 0.8, y - 0.8, 0.8, 0, 7); g.fill(); }
    g.fillStyle = css(0x24261e); rrect(256 - 19, 6, 38, h - 12, 4); g.fill(); g.strokeStyle = css(0x9a9c80); g.lineWidth = 2; g.stroke(); line([[256, 10], [256, h - 10]], css(0x9a9c80), 2, 0.8);
  }, 8);
  region(A.collar, UNI.jacket, (w, h) => { const J = UNI.jacket, c = w / 2;   // the collar: open at the throat over the undershirt, its points lying forward
    g.fillStyle = css(J, 1.14); g.fillRect(0, 0, w, h); band(0, 0, w, h, 'rgba(255,245,210,.2)', 'rgba(0,0,0,.26)');
    g.fillStyle = css(o.tee ? 0xe9e4d2 : 0xc9c2a8); g.beginPath(); g.moveTo(c - 15, 0); g.lineTo(c + 15, 0); g.lineTo(c + 5, h); g.lineTo(c - 5, h); g.closePath(); g.fill(); band(c - 15, 0, 30, h, 'rgba(0,0,0,.3)', 'rgba(0,0,0,0)');
    for (const s of [-1, 1]) { line([[c + s * 15, 0], [c + s * 5, h]], css(J, 0.4), 3, 0.9); line([[c + s * 34, 4], [c + s * 20, h - 5]], css(J, 0.5), 1.6, 0.5); }
    g.setLineDash([4, 4]); line([[0, h - 8], [w, h - 8]], css(J, 1.5), 1.2, 0.5); g.setLineDash([]); g.fillStyle = css(J, 0.5); g.fillRect(0, h - 4, w, 4); line([[0, 2], [w, 2]], css(J, 1.6), 2, 0.5);
  }, 8);
  for (const R of [A.skirt, A.cpocket, A.cargo, A.collar, A.belt]) punch(R, 0.45);
  { const R = A.web, W = UNI.web, [x0, y0, w, h] = R;   // the suspenders, on a clear layer that rides just off the jacket: only the straps are there
    g.fillStyle = css(UNI.jacket); g.fillRect(x0 - 16, y0 - 16, w + 32, h + 32); g.clearRect(x0, y0, w, h);
    if (o.web !== false && !o.tee) { g.save(); g.translate(x0, y0); for (const u of [(256 - 58) / 512, (256 + 58) / 512, 70 / 512, (512 - 70) / 512]) { const x = u * w;
      band(x - 12, 0, 24, h, css(W, 1.2), css(W, 0.86)); for (let y = 4; y < h; y += 6) line([[x - 10, y], [x + 10, y]], css(W, 0.6), 1, 0.2);
      g.fillStyle = css(W, 0.48); g.fillRect(x - 12, 0, 3, h); g.fillRect(x + 9, 0, 3, h); line([[x - 7, 0], [x - 7, h]], css(W, 1.5), 1.3, 0.5);
      g.fillStyle = css(W, 0.62); g.fillRect(x - 12, h * 0.5, 24, 9); line([[x - 12, h * 0.5], [x + 12, h * 0.5]], css(W, 1.5), 1.4, 0.6); line([[x - 12, h * 0.5 + 9], [x + 12, h * 0.5 + 9]], css(W, 0.4), 1.6, 0.7); } g.restore(); } }
  // face: chin at the bottom, the crown (under the helmet) at the top, the nose down the middle
  const face = (w, h, asleep) => {
    const S = UNI.skin, Y = v => (1 - v) * h, cx = 128, F = o.face || {}, et = F.eyeTilt || 0, ear = F.ear ?? 1, eg = F.eyeGap ?? 27, ew = F.eyeW ?? 11, eh = F.eyeH ?? 6, bt = F.brow ?? 6.5, bk = F.browTilt ?? 0, nw = F.nose ?? 1, mw = F.mouth ?? 21, lipT = F.lipT ?? 3.4, lipC = F.lip || '#4a1f18', blush = F.blush ?? 0.2;
    band(0, 0, w, h, 'rgba(255,225,190,.14)', 'rgba(60,20,10,.22)'); g.fillStyle = css(UNI.hair); g.fillRect(0, 0, 64, Y(0.3)); g.fillRect(w - 64, 0, 64, Y(0.3)); band(0, Y(0.3), 64, 14, css(UNI.hair), 'rgba(0,0,0,0)'); band(w - 64, Y(0.3), 64, 14, css(UNI.hair), 'rgba(0,0,0,0)'); g.fillStyle = css(UNI.hair); g.fillRect(0, 0, w, Y(0.74));
    for (const s of [-1, 1]) { soft(cx + s * 44, Y(0.36), 26, '#c0392b', blush); soft(cx + s * 64, Y(0.5), 30, '#3a1408', 0.3, 2);   // cheek colour, temple shadow
      g.fillStyle = css(S, 0.9); g.beginPath(); g.ellipse(cx + s * 64, Y(0.44), 9 * ear, 17 * ear, 0, 0, 7); g.fill(); g.strokeStyle = css(S, 0.45); g.lineWidth = 2; g.stroke(); line([[cx + s * 64, Y(0.5)], [cx + s * 61, Y(0.42)]], css(S, 0.5), 2.4, 0.8);   // ear
      soft(cx + s * eg, Y(0.54), 20, '#3a1408', 0.36, 0.7);   // eye socket
      if (asleep) { line([[cx + s * (eg - ew - 1), Y(0.525) - 1], [cx + s * eg, Y(0.525) + eh * 0.55], [cx + s * (eg + ew + 2), Y(0.525) - 1]], '#2a160c', 2.8); line([[cx + s * (eg - ew + 1), Y(0.525) - eh - 2], [cx + s * eg, Y(0.525) - eh - 4], [cx + s * (eg + ew), Y(0.525) - eh - 2]], css(S, 0.6), 1.6, 0.6); } else {   // eyes shut: the lashes in a low curve, a crease above
      g.fillStyle = '#efe9dc'; g.beginPath(); g.ellipse(cx + s * eg, Y(0.525), ew, eh, -s * et * 0.07, 0, 7); g.fill(); g.fillStyle = o.eye || '#4a5f6e'; g.beginPath(); g.arc(cx + s * eg, Y(0.525), Math.min(5.2, eh * 0.9), 0, 7); g.fill(); g.fillStyle = '#14100c'; g.beginPath(); g.arc(cx + s * eg, Y(0.525), 2.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + s * eg - 1.8, Y(0.525) - 1.8, 1.3, 0, 7); g.fill();
      line([[cx + s * (eg - ew - 1), Y(0.54) - 2 + et * 0.6], [cx + s * eg, Y(0.525) - eh - 1.5 + (F.lid || 0)], [cx + s * (eg + ew + 2), Y(0.535) - et * 0.9]], '#2a160c', F.lash ? 3.8 : 3); }   // upper lid; its outer corner sits higher or lower as the eye tilts
      line([[cx + s * (eg - 10), Y(0.5)], [cx + s * (eg + 1), Y(0.485)], [cx + s * (eg + 11), Y(0.5)]], css(S, 0.6), F.bags ? 3 : 1.6, 0.7);
      line([[cx + s * (eg - 17), Y(0.6) + 3 + bk], [cx + s * (eg + 1), Y(0.635) - (F.arch || 0)], [cx + s * (eg + 17 + (F.browLong || 0)), Y(0.6) - bk]], css(F.browC ?? UNI.hair, 0.9), bt);   // brow: its weight, its tilt, how high it arches
      if (F.cheek < 0) soft(cx + s * 47, Y(0.26), 19, '#3a1408', -0.34 * F.cheek); else if (F.cheek > 0) soft(cx + s * 41, Y(0.33), 20, '#fff2dc', 0.17 * F.cheek);   // hollow cheeks, or full ones
      if (F.jaw) soft(cx + s * 54, Y(0.15), 24, '#3a1408', 0.26 * F.jaw);   // a hard jaw throws a shade below the cheek
      if (F.sideburn) { g.fillStyle = css(UNI.hair, 0.95); g.globalAlpha = 0.9; g.fillRect(cx + s * 55 - 4, Y(0.74), 8, Y(0.74 - F.sideburn) - Y(0.74)); g.globalAlpha = 1; }
      soft(cx + s * 5 * nw, Y(0.305), 7 * nw, '#3a1408', 0.3); soft(cx + s * 8 * nw, Y(0.43), 9, '#3a1408', 0.1);   // the nose itself is modelled, so nothing of it is painted here (a painted one beside it read as a second nose): only the shade it throws under its tip and down its sides
      line([[cx + s * 22, Y(0.34)], [cx + s * 30, Y(0.26)], [cx + s * (27.5), Y(0.19)]], css(S, 0.6), 2.4, F.old ? 0.95 : 0.55);   // the line from nose to mouth
      // chin strap running down to the chin cup
      if (!asleep && !o.bare && !o.cap) { line([[cx + s * 70, Y(0.74)], [cx + s * 58, Y(0.4)], [cx + s * 20, Y(0.06)]], css(UNI.web, 0.5), 10); line([[cx + s * 70, Y(0.74)], [cx + s * 58, Y(0.4)], [cx + s * 20, Y(0.06)]], css(UNI.web, 1.05), 7); }
    }
    line([[cx, Y(0.56)], [cx, Y(0.36)]], css(S, 1.5), 5, 0.5); soft(cx, Y(0.3), 16, '#3a1408', 0.3, 0.5);
    line([[cx - mw, Y(0.21) + (F.smile || 0)], [cx, Y(0.2)], [cx + mw, Y(0.21) + (F.smile || 0)]], lipC, lipT); line([[cx - mw * 0.62, Y(0.175)], [cx, Y(0.165)], [cx + mw * 0.62, Y(0.175)]], css(S, 1.4), lipT * 0.9, 0.5); soft(cx, Y(0.13), 20, '#3a1408', 0.26, 0.5);
    band(0, Y(0.3), w, Y(0) - Y(0.3), 'rgba(40,50,70,0)', 'rgba(40,50,70,.2)');   // a shadow of stubble along the jaw
    if (F.lowLip) line([[cx - mw * 0.5, Y(0.18)], [cx, Y(0.168)], [cx + mw * 0.5, Y(0.18)]], '#c98f80', lipT * 1.1, 0.55);   // a full lower lip
    if (F.crook) { soft(cx + F.crook * 6, Y(0.45), 7, '#3a1408', 0.34); line([[cx - F.crook * 2, Y(0.5)], [cx + F.crook * 3, Y(0.43)], [cx - F.crook * 1, Y(0.37)]], css(S, 1.5), 3, 0.5); }   // a nose that was broken once: its ridge wanders and one side is in shade
    if (F.sunburn) { soft(cx, Y(0.38), 24, '#c0392b', 0.2 * F.sunburn); for (const s of [-1, 1]) soft(cx + s * 40, Y(0.4), 20, '#c0392b', 0.16 * F.sunburn); }
    if (F.crow) for (const s of [-1, 1]) for (const dy of [-3, 1, 5]) line([[cx + s * (eg + ew + 4), Y(0.525) + dy * 0.6], [cx + s * (eg + ew + 11), Y(0.525) + dy]], css(S, 0.6), 1.2, 0.5);   // lines at the corners of the eyes
    if (o.moustache) { const T = F.tash || 'full'; if (T === 'pencil') line([[cx - 15, Y(0.243)], [cx, Y(0.262)], [cx + 15, Y(0.243)]], css(UNI.hair, 0.85), 3.4); else if (T === 'chevron') { line([[cx - 21, Y(0.225)], [cx, Y(0.285)], [cx + 21, Y(0.225)]], css(UNI.hair, 0.8), 9); } else line([[cx - 17, Y(0.245)], [cx, Y(0.275)], [cx + 17, Y(0.245)]], css(UNI.hair, 0.8), 8); }
    if (o.freckles) { g.fillStyle = 'rgba(120,60,35,.5)'; for (let i = 0; i < (F.freckleN || 26); i++) { g.beginPath(); g.arc(cx - 46 + rr() * 92, Y(0.4) + rr() * 22 - 4, 1.5, 0, 7); g.fill(); } }
    if (F.old) for (const y of [0.66, 0.7]) line([[cx - 34, Y(y)], [cx, Y(y) - 2], [cx + 34, Y(y)]], css(S, 0.6), 1.6, 0.6);
    if (F.scar === 'brow') { const q = F.scarSide || 1; line([[cx + q * (eg + 3), Y(0.67)], [cx + q * (eg + 8), Y(0.57)]], css(S, 1.55), 3, 0.95); line([[cx + q * (eg + 3), Y(0.67)], [cx + q * (eg + 8), Y(0.57)]], css(S, 0.6), 1, 0.5); }   // a scar that cuts the brow in two
    else if (F.scar === 'lip') { const q = F.scarSide || 1; line([[cx + q * 7, Y(0.215)], [cx + q * 10, Y(0.29)]], css(S, 1.5), 2.4, 0.9); }
    else if (F.scar) { const q = F.scarSide || 1; line([[cx + q * 34, Y(0.46)], [cx + q * 44, Y(0.33)], [cx + q * 44, Y(0.33)], [cx + q * 40, Y(0.27)]], css(S, 1.5), 2.6, 0.9); }
    if (F.mole) { const [mx2, my2] = Array.isArray(F.mole) ? F.mole : [-30, 0.27]; g.fillStyle = css(S, 0.4); g.beginPath(); g.arc(cx + mx2, Y(my2), 2.4, 0, 7); g.fill(); }
    if (F.glasses && !asleep) { g.strokeStyle = '#2b2620'; g.lineWidth = 2.4; for (const s of [-1, 1]) { g.fillStyle = 'rgba(235,240,245,.12)'; g.beginPath(); g.arc(cx + s * eg, Y(0.525), 14.5, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(cx + s * (eg + 14.5), Y(0.535)); g.lineTo(cx + s * 62, Y(0.55)); g.stroke(); } g.beginPath(); g.moveTo(cx - eg + 14.5, Y(0.535)); g.quadraticCurveTo(cx, Y(0.56), cx + eg - 14.5, Y(0.535)); g.stroke(); }   // round wire spectacles
    if (F.beard) { band(0, Y(0.3), w, Y(0) - Y(0.3), 'rgba(0,0,0,0)', css(UNI.hair, 1)); g.globalAlpha = 0.55; g.fillStyle = css(UNI.hair); g.fillRect(0, Y(0.16), w, Y(0) - Y(0.16)); g.globalAlpha = 1; }
    if (o.stubble) band(0, Y(0.34), w, Y(0) - Y(0.34), 'rgba(30,30,40,0)', F.heavy ? 'rgba(30,30,40,.52)' : 'rgba(30,30,40,.34)');
    if (!asleep && !o.bare && !o.cap) { g.fillStyle = css(UNI.web, 0.5); rrect(cx - 24, Y(0.1), 48, 26, 8); g.fill(); g.fillStyle = css(UNI.web, 1.0); rrect(cx - 22, Y(0.1) + 2, 44, 21, 7); g.fill(); }   // chin cup
    if (!o.bare && !asleep) band(0, Y(0.76), w, 24, 'rgba(0,0,0,.75)', 'rgba(0,0,0,0)');   // the helmet's shadow across the brow
  };
  region(A.head, UNI.skin, (w, h) => face(w, h, false), 18);
  region(A.sleep, UNI.skin, (w, h) => { g.scale(w / 256, h / 224); face(256, 224, true); }, 8);
  region(A.neck, UNI.skin, (w, h) => { band(0, 0, w, h, 'rgba(40,15,8,.5)', 'rgba(40,15,8,.1)'); }, 4);
  region(A.skin, UNI.skin, (w, h) => { band(0, 0, w, h, 'rgba(255,225,190,.25)', 'rgba(60,20,10,.25)'); }, 2);
  region(A.strap, UNI.web, (w, h) => { band(0, 0, w, h, 'rgba(255,255,255,.12)', 'rgba(0,0,0,.2)'); }, 2);
  region(A.hand, UNI.skin, (w, h) => { band(0, 0, w, h, 'rgba(255,225,190,.14)', 'rgba(60,20,10,.12)'); band(0, 0, w, 16, 'rgba(0,0,0,.4)', 'rgba(0,0,0,0)'); });   // the hand: plain skin, darker at the wrist where the cuff shades it. Nothing is drawn on it (knuckle lines and highlights were tried and read as marks on a block): its shape is all modelled
  if (o.cap) region(A.helmet, UNI.jacket, (w, h) => {   // an officer's service cap: cloth crown, darker band, a gilt badge at the front
    const K = UNI.jacket; band(0, 0, w, h, 'rgba(255,245,210,.22)', 'rgba(0,0,0,.18)'); g.fillStyle = css(K, 0.7); g.fillRect(0, h * 0.7, w, h * 0.3); seam([[0, h * 0.7], [w, h * 0.7]], K, 2.4);
    g.fillStyle = css(0xc9a646); g.beginPath(); g.ellipse(w / 2, h * 0.5, 13, 16, 0, 0, 7); g.fill(); g.strokeStyle = css(0x6b5420); g.lineWidth = 2.2; g.stroke(); g.fillStyle = css(0x2a1c12); g.fillRect(w / 2 - 46, h * 0.9, 92, 8);
  }, 14);
  else if (o.bare) region(A.helmet, UNI.hair, (w, h) => { band(0, 0, w, h, 'rgba(255,230,190,.2)', 'rgba(0,0,0,.25)'); for (let i = 0; i < 70; i++) { const x = rr() * w, y = rr() * h; line([[x, y], [x + (rr() - 0.5) * 10, y + 10 + rr() * 16]], rr() < 0.5 ? css(UNI.hair, 1.6) : css(UNI.hair, 0.55), 1.6, 0.5); } }, 8);
  else region(A.helmet, UNI.helmet, (w, h) => {
    const H = UNI.helmet; band(0, 0, w, h, 'rgba(235,240,200,.34)', 'rgba(0,0,0,.25)'); soft(84, 50, 46, '#fff', 0.3, 0.7); soft(190, 96, 50, '#000', 0.25);
    g.fillStyle = css(H, 0.5); g.fillRect(0, h - 15, w, 15); line([[0, h - 16], [w, h - 16]], css(H, 1.7), 2.2, 0.7);
    for (let i = 0; i < 26; i++) { const x = rr() * w, y = 14 + rr() * (h - 44), a = rr() * 6; line([[x, y], [x + Math.cos(a) * (4 + rr() * 9), y + Math.sin(a) * (3 + rr() * 5)]], rr() < 0.6 ? css(H, 1.7) : css(H, 0.5), 1.4, 0.5); }
    for (const x of [64, 192]) { g.fillStyle = css(0x2b2d24); g.beginPath(); g.arc(x, h - 30, 4.2, 0, 7); g.fill(); line([[x - 2, h - 32], [x, h - 34]], '#ccc', 1.2, 0.8); }
  }, 30);
  region(A.pack, UNI.pack, (w, h) => { const P = UNI.pack; for (let k = 0; k < 4; k++) { const x = k * w / 4, q = w / 4; band(x, 0, q, h, 'rgba(255,250,210,.16)', 'rgba(0,0,0,.25)'); g.fillStyle = css(P, 1.16); g.fillRect(x, 0, q, h * 0.44); seam([[x, h * 0.44], [x + q, h * 0.44]], P, 2.4); for (const sx of [0.3, 0.7]) { g.fillStyle = css(UNI.web, 0.95); g.fillRect(x + q * sx - 3, 0, 6, h * 0.62); g.fillStyle = css(0x3a3d30); g.fillRect(x + q * sx - 4.5, h * 0.5, 9, 8); } line([[x, 0], [x, h]], css(P, 0.45), 2.4); } });
  if (o.cap) region(A.pouch, 0x3a2416, (w, h) => { band(0, 0, w, h, 'rgba(255,220,170,.3)', 'rgba(0,0,0,.25)'); }, 3); else region(A.pouch, UNI.web, (w, h) => { const W = UNI.web; for (let k = 0; k < 4; k++) { const x = k * w / 4, q = w / 4; band(x, 0, q, h, 'rgba(255,255,255,.14)', 'rgba(0,0,0,.26)'); g.fillStyle = css(W, 1.12); g.fillRect(x, 0, q, h * 0.4); line([[x, h * 0.4], [x + q / 2, h * 0.47], [x + q, h * 0.4]], css(W, 0.45), 2); g.fillStyle = css(0x3a3d30); g.beginPath(); g.arc(x + q / 2, h * 0.34, 2.2, 0, 7); g.fill(); line([[x, 0], [x, h]], css(W, 0.5), 2); } }, 6);
  region(A.canteen, UNI.canteen, (w, h) => { const Cn = UNI.canteen; band(0, 0, w, h, 'rgba(255,250,210,.2)', 'rgba(0,0,0,.3)'); g.fillStyle = css(0x2b2d24); g.fillRect(0, 0, w, 14); for (const x of [w * 0.25, w * 0.5, w * 0.75]) { line([[x - 10, 30], [x + 10, h - 20]], css(Cn, 0.5), 1.6, 0.6); line([[x + 10, 30], [x - 10, h - 20]], css(Cn, 0.5), 1.6, 0.6); } seam([[0, h * 0.6], [w, h * 0.6]], Cn, 2); }, 6);
  Object.assign(UNI, keep);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return { tex, A, AT, cv };
}
let trooperSkin = null, trooper = null;
const trooperMat = tex => {
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, metalness: 0, envMapIntensity: 1.0, alphaTest: 0.5 });
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float rimL = pow(1.0 - max(dot(normalize(vViewPosition), normal), 0.0), 3.0); totalEmissiveRadiance += vec3(1.0, 0.82, 0.58) * rimL * 0.1 + diffuseColor.rgb * 0.06;'); };
  return mat;
};
function buildTrooper(gltf) {
  const src = gltf.scene; src.updateMatrixWorld(true);
  let body = null; src.traverse(o => { if (o.isSkinnedMesh && (!body || o.geometry.attributes.position.count > body.geometry.attributes.position.count)) body = o; });
  const sk = body.skeleton, bi = {}; sk.bones.forEach((b, i) => { bi[b.name.replace(/^mixamorig:?/, '')] = i; });
  const bind = name => new THREE.Matrix4().copy(sk.boneInverses[bi[name]]).invert();
  const J = name => {   // where a joint sits in the bind pose; end bones that carry no skin are found through their parent
    if (bi[name] !== undefined) return new THREE.Vector3().setFromMatrixPosition(bind(name));
    let o = null; src.traverse(q => { if (q.name.replace(/^mixamorig:?/, '') === name) o = q; }); return o.position.clone().applyMatrix4(bind(o.parent.name.replace(/^mixamorig:?/, '')));
  };
  const U = J('LeftUpLeg').distanceTo(J('LeftLeg')) / 0.4334;   // the skeleton's units per metre
  const up = J('Head').sub(J('Hips')).normalize(), right = J('RightArm').sub(J('LeftArm')).normalize(), fwd = new THREE.Vector3().crossVectors(up, right).normalize(), back = fwd.clone().negate();
  const { tex, A, AT } = paintTrooper();
  const pos = [], nor = [], uvs = [], si = [], sw = [];
  // a frame on a bone: origin at the joint, y toward the next joint, z as near to `hint` as it can be
  const frame = (a, b, hint = back) => { const o = J(a), Y = (typeof b === 'string' ? J(b) : b).clone().sub(o), L = Y.length() / U; Y.normalize(); const Z = hint.clone().addScaledVector(Y, -hint.dot(Y)).normalize(), X = new THREE.Vector3().crossVectors(Y, Z); return { o, X, Y, Z, L, bone: bi[a] }; };
  const at = (f, x, y, z) => f.o.clone().addScaledVector(f.X, x * U).addScaledVector(f.Y, y * U).addScaledVector(f.Z, z * U);
  const tA = new THREE.Vector3(), tB = new THREE.Vector3(), tN = new THREE.Vector3();
  // A smooth tube through rings {f, y, w, d, v, ox, oz, b2, k2}: rounded, weighted to bend at the joints, and wrapped in region R of the painted skin
  function tube(rings, R, { n = 12, caps = [true, true], turn = 0, down = false, mirror = false } = {}) {
    const P = rings.map(r => { const c = at(r.f, r.ox || 0, r.y, r.oz || 0), ring = []; for (let k = 0; k < n; k++) { const a = turn + k / n * 6.2832; ring.push(at(r.f, (r.ox || 0) + Math.sin(a) * r.w, r.y, (r.oz || 0) + Math.cos(a) * r.d)); } return { c, ring, r, nrm: [] }; });
    P.forEach((p, ri) => { const a = P[Math.max(0, ri - 1)], b = P[Math.min(P.length - 1, ri + 1)]; for (let k = 0; k < n; k++) { tA.subVectors(p.ring[(k + 1) % n], p.ring[(k + n - 1) % n]); tB.subVectors(b.ring[k], a.ring[k]); tN.crossVectors(tA, tB).normalize(); if (tN.dot(tA.subVectors(p.ring[k], p.c)) < 0) tN.negate(); p.nrm.push(tN.clone()); } });
    const vert = (p, k, kk, nOverride) => { const q = p.ring[k % n], nn = nOverride || p.nrm[k % n], r = p.r, u = mirror ? 1 - kk / n : kk / n, v = r.v, px = R[0] + clamp(u, 0.004, 0.996) * R[2], py = R[1] + clamp(down ? v : 1 - v, 0.004, 0.996) * R[3]; const pw = r.wk ? r.wk(q) : null, k2 = pw ? pw[1] : r.k2 || 0; pos.push(q.x, q.y, q.z); nor.push(nn.x, nn.y, nn.z); uvs.push(px / AT, 1 - py / AT); si.push(r.f.bone, pw ? pw[0] : r.b2 ?? r.f.bone, 0, 0); sw.push(1 - k2, k2, 0, 0); };
    const triOut = (list, out) => { const [a, b, c] = list.map(([p, k]) => p.ring ? p.ring[k % n] : p); tA.subVectors(b, a); tB.subVectors(c, a); return tN.crossVectors(tA, tB).dot(out) < 0; };
    for (let ri = 0; ri < P.length - 1; ri++) for (let k = 0; k < n; k++) { const a = P[ri], b = P[ri + 1], flip = triOut([[a, k], [a, k + 1], [b, k]], a.nrm[k]); const q = flip ? [[a, k], [b, k], [a, k + 1], [a, k + 1], [b, k], [b, k + 1]] : [[a, k], [a, k + 1], [b, k], [a, k + 1], [b, k + 1], [b, k]]; for (const [p, kk] of q) vert(p, kk, kk); }
    caps.forEach((on, e) => { if (!on) return; const p = e ? P[P.length - 1] : P[0], out = p.r.f.Y.clone().multiplyScalar(e ? 1 : -1), cc = { ring: [p.c], r: p.r, nrm: [out] }; for (let k = 0; k < n; k++) { tA.subVectors(p.ring[k], p.c); tB.subVectors(p.ring[(k + 1) % n], p.c); const flip = tN.crossVectors(tA, tB).dot(out) < 0, mid = n / 2; const order = flip ? [[cc, 0, mid], [p, k + 1, k + 1], [p, k, k]] : [[cc, 0, mid], [p, k, k], [p, k + 1, k + 1]]; for (const [pp, k1, k2] of order) vert(pp === cc ? { ring: [p.c], r: p.r, nrm: [out] } : pp, pp === cc ? 0 : k1, k2, out.clone().lerp(pp === cc ? out : p.nrm[k1 % n], pp === cc ? 0 : 0.5).normalize()); } });
  }
  const block = (f, x, y, z, w, h, d, R, o = {}) => tube([{ f, y: y - h / 2, w: w / 2 * 1.414, d: d / 2 * 1.414, v: 0, ox: x, oz: z }, { f, y: y + h / 2, w: w / 2 * 1.414 * (o.taper ?? 1), d: d / 2 * 1.414 * (o.taper ?? 1), v: 1, ox: x + (o.sx || 0), oz: z + (o.sz || 0) }], R, { n: 4, turn: Math.PI / 4 });
  // A raised panel lying on the round of the body (a pocket, a flap): between angles a0..a1 and heights y0..y1 of a frame, standing t proud with a
  // bevelled edge, painted with region R (or the part `sub` of it: left, top, width, height as fractions). wd(y) gives the body's half-widths there.
  const gA = new THREE.Vector3(), gB = new THREE.Vector3();
  function panel(f, wd, a0, a1, y0, y1, t, R, { wk = null, sub = [0, 0, 1, 1], edge = 0.15, down = false } = {}) {
    const fr = [0, edge, 1 - edge, 1], G = [];
    for (let j = 0; j < 4; j++) { const row = []; for (let i = 0; i < 4; i++) { const a = a0 + (a1 - a0) * fr[i], y = y0 + (y1 - y0) * fr[j], [w, d] = wd(y), lift = (i % 3 && j % 3) ? t : 0.0015, nx = Math.sin(a) / w, nz = Math.cos(a) / d, nl = Math.hypot(nx, nz);
      row.push({ p: at(f, Math.sin(a) * w + nx / nl * lift, y, Math.cos(a) * d + nz / nl * lift), out: f.X.clone().multiplyScalar(nx / nl).addScaledVector(f.Z, nz / nl), u: fr[i], v: fr[j] }); } G.push(row); }
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const c = G[j][i]; gA.subVectors(G[j][Math.min(i + 1, 3)].p, G[j][Math.max(i - 1, 0)].p); gB.subVectors(G[Math.min(j + 1, 3)][i].p, G[Math.max(j - 1, 0)][i].p); c.n = new THREE.Vector3().crossVectors(gA, gB).normalize(); if (c.n.dot(c.out) < 0) c.n.negate(); c.n.lerp(c.out, 0.25).normalize(); }
    const put = c => { const pw = wk ? wk(c.p) : null, k2 = pw ? pw[1] : 0, px = R[0] + (sub[0] + clamp(c.u, 0.02, 0.98) * sub[2]) * R[2], py = R[1] + (sub[1] + clamp(down ? c.v : 1 - c.v, 0.02, 0.98) * sub[3]) * R[3];
      pos.push(c.p.x, c.p.y, c.p.z); nor.push(c.n.x, c.n.y, c.n.z); uvs.push(px / AT, 1 - py / AT); si.push(f.bone, pw ? pw[0] : f.bone, 0, 0); sw.push(1 - k2, k2, 0, 0); };
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i], d = G[j + 1][i + 1]; gA.subVectors(b.p, a.p); gB.subVectors(c.p, a.p); const flip = tN.crossVectors(gA, gB).dot(a.out) < 0; for (const q of flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c]) put(q); }
  }
  const lerpWD = pts => y => { let i = 0; while (i < pts.length - 2 && y > pts[i + 1][0]) i++; const [ya, wa, da] = pts[i], [yb, wb, db] = pts[i + 1], k = (y - ya) / (yb - ya); return [wa + (wb - wa) * k, da + (db - da) * k]; };
  const B = n => bi[n], shapes = {}, originals = []; src.traverse(o => { if (o.isSkinnedMesh) originals.push(o); }); const holder = body.parent;
  let eyeM = null;
  for (const shape of ['helmet', 'cap', 'bare']) {   // the same man three ways: helmet and web gear, an officer's cap, bare-headed for physical training
  pos.length = nor.length = uvs.length = si.length = sw.length = 0;
  // torso: one continuous shape from the crotch to the neck, heroic in the chest and shoulders
  const hips = frame('Hips', 'Spine'), sp0 = frame('Spine', 'Spine1'), sp1 = frame('Spine1', 'Spine2'), sp2 = frame('Spine2', 'Neck');
  tube([{ f: hips, y: -0.2, w: 0.1, d: 0.09, v: 0 }, { f: hips, y: -0.11, w: 0.205, d: 0.14, v: 0.12 }, { f: hips, y: -0.02, w: 0.222, d: 0.156, v: 0.2 }, { f: hips, y: 0.055, w: 0.212, d: 0.15, v: 0.295, b2: B('Spine'), k2: 0.3 },
    { f: sp0, y: 0.04, w: 0.2, d: 0.145, v: 0.4, b2: B('Spine1'), k2: 0.3 }, { f: sp1, y: 0.03, w: 0.228, d: 0.155, v: 0.52, b2: B('Spine2'), k2: 0.3 }, { f: sp2, y: 0.0, w: 0.256, d: 0.166, v: 0.64 }, { f: sp2, y: sp2.L * 0.5, w: 0.282, d: 0.17, v: 0.78 }, { f: sp2, y: sp2.L * 0.92, w: 0.262, d: 0.142, v: 0.9 }, { f: sp2, y: sp2.L + 0.045, w: 0.1, d: 0.092, v: 1, b2: B('Neck'), k2: 0.4 }], A.torso, { n: 16 });
  if (shape !== 'bare') {   // the jacket's own layers: its skirt hanging over the trousers, the belt cinching it, the collar, the chest and skirt pockets
    const legW = q => { const lat = gA.subVectors(q, hips.o).dot(right) / U, yv = gA.dot(hips.Y) / U; return [B(lat > 0 ? 'RightUpLeg' : 'LeftUpLeg'), 0.62 * clamp(Math.abs(lat) / 0.06, 0, 1) * clamp((0.03 - yv) / 0.14, 0, 1)]; };   // the skirt swings with the thigh beneath it
    tube([{ f: hips, y: -0.112, w: 0.232, d: 0.165, v: 0, wk: legW }, { f: hips, y: -0.117, w: 0.25, d: 0.181, v: 0.05, wk: legW }, { f: hips, y: -0.04, w: 0.24, d: 0.171, v: 0.6, wk: legW }, { f: hips, y: 0.03, w: 0.221, d: 0.157, v: 1, b2: B('Spine'), k2: 0.2 }], A.skirt, { n: 16, caps: [false, false] });
    tube([{ f: hips, y: 0.02, w: 0.219, d: 0.155, v: 0, b2: B('Spine'), k2: 0.15 }, { f: hips, y: 0.026, w: 0.238, d: 0.172, v: 0.1, b2: B('Spine'), k2: 0.15 }, { f: hips, y: 0.082, w: 0.235, d: 0.17, v: 0.9, b2: B('Spine'), k2: 0.3 }, { f: hips, y: 0.088, w: 0.212, d: 0.151, v: 1, b2: B('Spine'), k2: 0.3 }], A.belt, { n: 16, caps: [false, false] });
    const NK = { b2: B('Neck'), k2: 0.4, oz: -0.012 };
    tube([{ f: sp2, y: sp2.L + 0.008, w: 0.142, d: 0.122, v: 0, ...NK, k2: 0.2 }, { f: sp2, y: sp2.L + 0.052, w: 0.106, d: 0.104, v: 0.6, ...NK }, { f: sp2, y: sp2.L + 0.07, w: 0.095, d: 0.097, v: 0.85, ...NK }, { f: sp2, y: sp2.L + 0.066, w: 0.075, d: 0.08, v: 1, ...NK }], A.collar, { n: 12, caps: [false, false] });
    const chest = lerpWD([[-0.09, 0.228, 0.155], [0, 0.256, 0.166], [sp2.L * 0.5, 0.282, 0.17], [sp2.L * 0.92, 0.262, 0.142]]), skirt = lerpWD([[-0.117, 0.25, 0.181], [-0.04, 0.24, 0.171], [0.03, 0.221, 0.157]]);
    for (const s of [-1, 1]) { const a = (x) => Math.PI + s * x;
      panel(sp2, chest, a(0.13), a(0.55), -0.012, 0.09, 0.021, A.cpocket); panel(sp2, chest, a(0.11), a(0.57), 0.05, 0.095, 0.032, A.cpocket, { sub: [0, 0, 1, 0.42], edge: 0.1 });
      panel(hips, skirt, a(0.2), a(0.7), -0.102, -0.022, 0.023, A.cargo, { wk: legW }); panel(hips, skirt, a(0.18), a(0.72), -0.054, -0.017, 0.034, A.cargo, { wk: legW, sub: [0, 0, 1, 0.42], edge: 0.1 }); }
  }
  if (shape === 'helmet') {
  // the suspenders: a second skin a finger's width off the jacket, clear except for the straps
  { const off = 0.017, T = (f, y, w, d, v, x = {}) => ({ f, y, w: w + off, d: d + off, v: (v - 0.3) / 0.7, ...x });
    tube([T(hips, 0.06, 0.212, 0.15, 0.3, { b2: B('Spine'), k2: 0.3 }), T(sp0, 0.04, 0.2, 0.145, 0.4, { b2: B('Spine1'), k2: 0.3 }), T(sp1, 0.03, 0.228, 0.155, 0.52, { b2: B('Spine2'), k2: 0.3 }), T(sp2, 0, 0.256, 0.166, 0.64), T(sp2, sp2.L * 0.5, 0.282, 0.17, 0.78), T(sp2, sp2.L * 0.92, 0.262, 0.142, 0.9), T(sp2, sp2.L + 0.03, 0.15, 0.11, 0.98)], A.web, { n: 16, caps: [false, false] }); }
  for (const x of [-0.16, -0.075, 0.075, 0.16]) block(hips, x, 0.03, -0.19, 0.066, 0.1, 0.044, A.pouch);
  tube([{ f: hips, y: -0.1, w: 0.03, d: 0.03, v: 1, ox: 0.226, oz: 0.085 }, { f: hips, y: -0.085, w: 0.056, d: 0.044, v: 0.85, ox: 0.226, oz: 0.085 }, { f: hips, y: 0.04, w: 0.062, d: 0.048, v: 0.2, ox: 0.226, oz: 0.085 }, { f: hips, y: 0.065, w: 0.036, d: 0.034, v: 0.12, ox: 0.226, oz: 0.085 }, { f: hips, y: 0.09, w: 0.022, d: 0.022, v: 0.04, ox: 0.226, oz: 0.085 }], A.canteen, { n: 8, down: true });
  block(sp2, 0, sp2.L * 0.02, 0.215, 0.28, 0.27, 0.12, A.pack, { taper: 0.92 });
  }
  // neck, head, nose, helmet
  const neck = frame('Neck', 'Head'), head = frame('Head', 'HeadTop_End');
  if (!eyeM) eyeM = new THREE.Matrix4().makeBasis(head.X, head.Y, head.Z).scale(new THREE.Vector3(U, U, U)).setPosition(head.o).premultiply(sk.boneInverses[bi.Head]);   // carries a point given in metres on the head (right, up, back) into the head bone's own space, so things set on the face ride every nod
  tube([{ f: neck, y: -0.045, w: 0.066, d: 0.07, v: 0 }, { f: neck, y: neck.L + 0.035, w: 0.062, d: 0.068, v: 1, b2: B('Head'), k2: 0.5 }], A.neck, { n: 10, caps: [false, false] });
  const h0 = pos.length;
  tube([{ f: head, y: -0.03, w: 0.058, d: 0.066, v: 0, oz: -0.012 }, { f: head, y: 0.008, w: 0.066, d: 0.082, v: 0.08, oz: -0.018 }, { f: head, y: 0.05, w: 0.086, d: 0.102, v: 0.22, oz: -0.012 }, { f: head, y: 0.095, w: 0.096, d: 0.113, v: 0.38, oz: -0.006 }, { f: head, y: 0.135, w: 0.1, d: 0.117, v: 0.52 }, { f: head, y: 0.17, w: 0.1, d: 0.117, v: 0.64 }, { f: head, y: 0.215, w: 0.092, d: 0.108, v: 0.8 }, { f: head, y: 0.255, w: 0.06, d: 0.07, v: 1 }], A.head, { n: 16 });
  const n0 = pos.length;
  { const nw = 1;   // one nose, modelled, and toned like the face behind it
  tube([{ f: head, y: 0.074, w: 0.018 * nw, d: 0.012, v: 0.04, oz: -0.116 }, { f: head, y: 0.082, w: 0.024 * nw, d: 0.022, v: 0.1, oz: -0.123 }, { f: head, y: 0.096, w: 0.021 * nw, d: 0.026, v: 0.16, oz: -0.124 }, { f: head, y: 0.142, w: 0.012, d: 0.012, v: 0.28, oz: -0.111 }], A.skin, { n: 8 }); }
  const n1 = pos.length;
  if (shape === 'helmet') tube([{ f: head, y: 0.172, w: 0.15, d: 0.182, v: 0, oz: 0.008 }, { f: head, y: 0.186, w: 0.135, d: 0.162, v: 0.09, oz: 0.008 }, { f: head, y: 0.24, w: 0.132, d: 0.156, v: 0.4, oz: 0.008 }, { f: head, y: 0.3, w: 0.115, d: 0.136, v: 0.68, oz: 0.008 }, { f: head, y: 0.342, w: 0.078, d: 0.092, v: 0.88, oz: 0.008 }, { f: head, y: 0.362, w: 0.03, d: 0.036, v: 1, oz: 0.008 }], A.helmet, { n: 16 });
  else if (shape === 'cap') { tube([{ f: head, y: 0.166, w: 0.104, d: 0.122, v: 0, oz: 0.004 }, { f: head, y: 0.212, w: 0.107, d: 0.125, v: 0.3, oz: 0.004 }, { f: head, y: 0.25, w: 0.132, d: 0.15, v: 0.6, oz: 0.0 }, { f: head, y: 0.27, w: 0.122, d: 0.14, v: 0.85, oz: 0.004 }, { f: head, y: 0.278, w: 0.04, d: 0.05, v: 1, oz: 0.006 }], A.helmet, { n: 14 }); block(head, 0, 0.176, -0.15, 0.17, 0.016, 0.1, A.pouch, { taper: 0.9 }); }
  else tube([{ f: head, y: 0.16, w: 0.103, d: 0.121, v: 0, oz: 0.016 }, { f: head, y: 0.2, w: 0.106, d: 0.125, v: 0.3, oz: 0.014 }, { f: head, y: 0.25, w: 0.098, d: 0.116, v: 0.6, oz: 0.012 }, { f: head, y: 0.285, w: 0.068, d: 0.082, v: 0.85, oz: 0.01 }, { f: head, y: 0.298, w: 0.02, d: 0.026, v: 1, oz: 0.01 }], A.helmet, { n: 12 });
  // arms: shoulder to cuff in one piece, bending at the elbow; big hands
  for (const s of ['Left', 'Right']) {
    const ua = frame(s + 'Arm', s + 'ForeArm'), fa = frame(s + 'ForeArm', s + 'Hand'), hd = frame(s + 'Hand', bi[s + 'HandMiddle1'] !== undefined ? s + 'HandMiddle1' : J(s + 'Hand').add(fa.Y.clone().multiplyScalar(U * 0.09))), m = s === 'Right';
    tube([{ f: ua, y: -0.085, w: 0.06, d: 0.06, v: 0 }, { f: ua, y: -0.015, w: 0.114, d: 0.114, v: 0.07 }, { f: ua, y: 0.08, w: 0.102, d: 0.102, v: 0.2 }, { f: ua, y: ua.L - 0.04, w: 0.08, d: 0.08, v: 0.42 }, { f: fa, y: 0, w: 0.076, d: 0.076, v: 0.5, b2: B(s + 'Arm'), k2: 0.5 }, { f: fa, y: 0.065, w: 0.09, d: 0.09, v: 0.6 }, { f: fa, y: fa.L - 0.09, w: 0.068, d: 0.068, v: 0.855 }, { f: fa, y: fa.L - 0.084, w: 0.083, d: 0.083, v: 0.88 }, { f: fa, y: fa.L + 0.004, w: 0.08, d: 0.08, v: 0.985, b2: B(s + 'Hand'), k2: 0.3 }, { f: fa, y: fa.L + 0.008, w: 0.06, d: 0.06, v: 1, b2: B(s + 'Hand'), k2: 0.3 }], A.arm, { n: 12, down: true, mirror: m });
    // The hand is ONE skin. An earlier build pushed five finger tubes into a palm tube, and wherever two pieces met the join caught the light as a line, however
    // it was shaped (Troy: "why can't it just be one whole hand?"). So the palm's last ring of points IS the first ring of each finger: the skin of the back of
    // the hand runs on down every finger without a break, with a small web between each pair, and the light falls across the knuckles as on one surface.
    // Worked in the hand's own measure: u through the hand (toward its back), y along it, z across it (forefinger side negative).
    { const ps = m ? 1 : -1, R = A.hand, V = [], T = [], add = (u, y, z) => V.push([u, y, z]) - 1, tri = (a, b, c, ref) => T.push([a, b, c, ref]), quad = (a, b, c, d, ref) => { tri(a, b, c, ref); tri(a, c, d, ref); };
      const FZ = [-0.0365, -0.0122, 0.0122, 0.0355], FR = [0.0126, 0.013, 0.0126, 0.0112], FY = [0.072, 0.076, 0.073, 0.065], FL = [0.09, 0.1, 0.093, 0.076], FC = [1, 1.06, 1.12, 1.2], SL = [[-0.62, 0.8], [0, 1], [0.62, 0.8]];
      const KZ = []; for (let f = 0; f < 4; f++) for (let k = 0; k < 3; k++) KZ.push(FZ[f] + SL[k][0] * FR[f]);
      // a ring of the palm: 26 points laid out as the knuckles will be (three across the back of each finger, three under it, one at each edge of the hand)
      const palmRing = (y, t, d, ridge) => { const w0 = add(0, y, -d), top = KZ.map((z, n) => { const zz = z * d / 0.049, e = Math.sqrt(1 - Math.min(0.92, (zz / d) ** 2 * 0.6)); return add(t * e * lerp(1, SL[n % 3][1] * 1.12, ridge), y, zz); }), w4 = add(0, y, d), bot = KZ.map(z => { const zz = z * d / 0.049; return add(-t * Math.sqrt(1 - Math.min(0.92, (zz / d) ** 2 * 0.6)), y, zz); }); return { loop: [w0, ...top, w4, ...bot.slice().reverse()], top, bot, w0, w4, y }; };
      const rings = [palmRing(-0.02, 0.021, 0.03, 0), palmRing(0.014, 0.0225, 0.039, 0.1), palmRing(0.044, 0.0185, 0.0465, 0.45)];
      { const top = [], bot = []; for (let f = 0; f < 4; f++) for (let k = 0; k < 3; k++) { const z = FZ[f] + SL[k][0] * FR[f]; top.push(add(FR[f] * SL[k][1] * 1.04, FY[f] + (k === 1 ? 0.002 : 0), z)); bot.push(add(-FR[f] * SL[k][1] * 0.98, FY[f] - 0.004, z)); }   // the knuckles: each finger's own three points on the back and three beneath
        const w0 = add(0, FY[0] - 0.006, FZ[0] - FR[0] * 1.02), w4 = add(0, FY[3] - 0.006, FZ[3] + FR[3] * 1.02); rings.push({ loop: [w0, ...top, w4, ...bot.slice().reverse()], top, bot, w0, w4, y: 0.07 }); }
      for (let r = 0; r < 3; r++) { const a = rings[r].loop, b = rings[r + 1].loop; for (let n = 0; n < 26; n++) { const n2 = (n + 1) % 26; quad(a[n], a[n2], b[n2], b[n], [0, (V[a[n]][1] + V[b[n]][1]) / 2, (V[a[n]][2] + V[a[n2]][2]) * 0.25]); } }
      { const c = add(0, -0.024, 0), a = rings[0].loop; for (let n = 0; n < 26; n++) tri(c, a[n], a[(n + 1) % 26], [0, 0.01, 0]); }   // closed at the wrist, inside the cuff
      const K = rings[3], web = [K.w0]; for (let f = 1; f < 4; f++) { const w = add(0, Math.min(FY[f - 1], FY[f]) - 0.007, (FZ[f - 1] + FZ[f]) / 2); web.push(w); const ref = [0, V[w][1] - 0.014, V[w][2]]; tri(K.top[3 * f - 1], K.top[3 * f], w, ref); tri(K.bot[3 * f - 1], K.bot[3 * f], w, ref); } web.push(K.w4);   // the webs between the fingers
      const RING = [[-1, 0], [-0.62, 0.8], [0, 1], [0.62, 0.8], [1, 0], [0.62, -0.8], [0, -1], [-0.62, -0.8]];   // round a finger: its side, three on the back, its other side, three beneath
      // a finger grown from a ring of eight points: bent at two joints toward the palm, each ring turned to face along the finger there; psi swings the whole finger across the hand (the thumb)
      const grow = (base, c0, len, r, curl, psi = 0) => { const a = [0.22 * curl, 0.74 * curl, 1.2 * curl], l = [len * 0.44, len * 0.31, len * 0.25], cp = Math.cos(psi), sp = Math.sin(psi);
        const dir = th => [-Math.sin(th), Math.cos(th) * cp, -Math.cos(th) * sp], up = th => [Math.cos(th), Math.sin(th) * cp, -Math.sin(th) * sp], across = [0, sp, cp], step = (c, th, d) => { const q = dir(th); return [c[0] + q[0] * d, c[1] + q[1] * d, c[2] + q[2] * d]; };
        const ringAt = (c, th, k) => { const q = up(th); return RING.map(([z, u]) => add(c[0] + q[0] * u * r * k * 0.92 + across[0] * z * r * k, c[1] + q[1] * u * r * k * 0.92 + across[1] * z * r * k, c[2] + q[2] * u * r * k * 0.92 + across[2] * z * r * k)); };
        const c1 = step(c0, a[0], l[0]), c2 = step(c1, a[1], l[1]), seq = [[step(c0, a[0], l[0] * 0.5), a[0], 1], [c1, (a[0] + a[1]) / 2, 0.97], [c2, (a[1] + a[2]) / 2, 0.9], [step(c2, a[2], l[2] - r * 0.62), a[2], 0.82], [step(c2, a[2], l[2] - r * 0.14), a[2], 0.48]];
        let prev = base, pc = c0; for (const [c, th, k] of seq) { const ring = ringAt(c, th, k), ref = [(pc[0] + c[0]) / 2, (pc[1] + c[1]) / 2, (pc[2] + c[2]) / 2]; for (let n = 0; n < 8; n++) { const n2 = (n + 1) % 8; quad(prev[n], prev[n2], ring[n2], ring[n], ref); } prev = ring; pc = c; }
        const tip = step(c2, a[2], l[2]), ti = add(tip[0], tip[1], tip[2]); for (let n = 0; n < 8; n++) tri(prev[n], prev[(n + 1) % 8], ti, pc); return ringAt; };
      for (let f = 0; f < 4; f++) grow([web[f], K.top[3 * f], K.top[3 * f + 1], K.top[3 * f + 2], web[f + 1], K.bot[3 * f + 2], K.bot[3 * f + 1], K.bot[3 * f]], [0, FY[f], FZ[f]], FL[f], FR[f], FC[f]);
      // the thumb grows from the forefinger side of the palm, low down. Its root lies inside the palm and takes the palm's own facing, so it rises out of the hand without an edge
      const TC = [-0.003, 0.01, -0.024], TR = 0.0146, tb = RING.map(([z, u]) => add(TC[0] + u * TR * 0.92, TC[1] + z * TR * Math.sin(0.6), TC[2] + z * TR * Math.cos(0.6))), thumbRoot = new Set(tb); grow(tb, TC, 0.07, TR, 0.4, 0.6);
      const HS = 1.3, W = V.map(([u, y, z]) => at(hd, -ps * u * HS, y * HS, z * HS)),   /* HS: the hand's size against the body. The figure is heavy-set, with broad cuffs, and a true-to-life hand looked small on him (Troy) */
       N = V.map(() => new THREE.Vector3()), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), fn = new THREE.Vector3(), cen = new THREE.Vector3();
      for (const t of T) { const [a, b, c, ref] = t; e1.subVectors(W[b], W[a]); e2.subVectors(W[c], W[a]); fn.crossVectors(e1, e2); cen.copy(W[a]).add(W[b]).add(W[c]).multiplyScalar(1 / 3).sub(at(hd, -ps * ref[0] * HS, ref[1] * HS, ref[2] * HS)); if (fn.dot(cen) < 0) { t[1] = c; t[2] = b; fn.negate(); } N[a].add(fn); N[b].add(fn); N[c].add(fn); }   // every face turned outward; each point's facing is the sum of the faces round it, so the skin shades as one surface
      N.forEach((n, k) => { if (thumbRoot.has(k)) { const [u, , z] = V[k]; n.copy(hd.X).multiplyScalar(-ps * u / (0.0225 * 0.0225)).addScaledVector(hd.Z, z / (0.039 * 0.039)); } n.normalize(); });
      for (const [a, b, c] of T) for (const k of [a, b, c]) { const q = W[k], n = N[k]; pos.push(q.x, q.y, q.z); nor.push(n.x, n.y, n.z); uvs.push((R[0] + 0.5 * R[2]) / AT, 1 - (R[1] + clamp((V[k][1] + 0.024) / 0.19, 0.03, 0.97) * R[3]) / AT); si.push(hd.bone, hd.bone, 0, 0); sw.push(1, 0, 0, 0); } }
  }
  // legs: hip to the bloused cuff in one piece, bending at the knee; heavy jump boots
  for (const s of ['Left', 'Right']) {
    const th = frame(s + 'UpLeg', s + 'Leg'), sh = frame(s + 'Leg', s + 'Foot'), ft = frame(s + 'Foot', s + 'ToeBase', up), toe = frame(s + 'ToeBase', bi[s + 'Toe_End'] !== undefined ? s + 'Toe_End' : J(s + 'ToeBase').add(fwd.clone().multiplyScalar(U * 0.08)), up), m = s === 'Right';
    tube([{ f: th, y: -0.09, w: 0.1, d: 0.11, v: 0 }, { f: th, y: 0.05, w: 0.128, d: 0.134, v: 0.1 }, { f: th, y: th.L * 0.55, w: 0.116, d: 0.122, v: 0.3 }, { f: th, y: th.L - 0.04, w: 0.096, d: 0.1, v: 0.46 }, { f: sh, y: 0, w: 0.09, d: 0.096, v: 0.5, b2: B(s + 'UpLeg'), k2: 0.5 }, { f: sh, y: 0.085, w: 0.096, d: 0.104, v: 0.6 }, { f: sh, y: sh.L * 0.36, w: 0.104, d: 0.11, v: 0.78 }, { f: sh, y: sh.L * 0.46, w: 0.114, d: 0.12, v: 0.88 }, { f: sh, y: sh.L * 0.515, w: 0.1, d: 0.104, v: 0.94 }, { f: sh, y: sh.L * 0.535, w: 0.072, d: 0.076, v: 0.97 }], A.leg, { n: 14, down: true, mirror: m });
    { const out = right.clone().multiplyScalar(m ? 1 : -1), ao = Math.atan2(out.dot(th.X), out.dot(th.Z)), thigh = lerpWD([[0.05, 0.128, 0.134], [th.L * 0.55, 0.116, 0.122], [th.L - 0.04, 0.096, 0.1]]);
      panel(th, thigh, ao - 0.62, ao + 0.62, th.L * 0.28, th.L * 0.7, 0.03, A.cargo, { down: true }); panel(th, thigh, ao - 0.66, ao + 0.66, th.L * 0.27, th.L * 0.45, 0.042, A.cargo, { down: true, sub: [0, 0, 1, 0.42], edge: 0.1 }); }
    tube([{ f: sh, y: sh.L * 0.5, w: 0.074, d: 0.078, v: 0 }, { f: sh, y: sh.L * 0.525, w: 0.09, d: 0.094, v: 0.03 }, { f: sh, y: sh.L * 0.585, w: 0.088, d: 0.092, v: 0.085 }, { f: sh, y: sh.L * 0.595, w: 0.078, d: 0.083, v: 0.1 }, { f: sh, y: sh.L * 0.8, w: 0.07, d: 0.076, v: 0.3 }, { f: sh, y: sh.L + 0.03, w: 0.066, d: 0.082, v: 0.49 }], A.boot, { n: 12, down: true, caps: [true, false] });
    // the boot is one stiff piece: its foot is carried by the lower leg like its shaft, with no joint at the ankle
    { const lv = { ...frame(s + 'Foot', J(s + 'Foot').add(fwd.clone().multiplyScalar(U * 0.2)), up), bone: B(s + 'Leg') }, G = J(s + 'Foot').sub(J(s + 'ToeBase')).dot(up) / U + 0.014, R = (y, w, d, v, lift = 0) => ({ f: lv, y, w, d, v, oz: -G + d + lift });
      tube([R(-0.088, 0.036, 0.03, 0.52, 0.012), R(-0.06, 0.057, 0.058, 0.58), R(-0.005, 0.066, 0.074, 0.66), R(0.06, 0.07, 0.06, 0.76), R(0.125, 0.073, 0.047, 0.86), R(0.18, 0.068, 0.043, 0.94), R(0.212, 0.05, 0.034, 0.98, 0.004), R(0.226, 0.026, 0.02, 1, 0.012)], A.boot, { n: 12, down: true, turn: Math.PI }); }
  }
  // how each point of the head and nose moves for each way the face can be cut, measured on the head itself (x across, y up, z back; the face looks down -z)
  const mph = MORPHS.map(() => new Float32Array(pos.length));
  { const bell = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)), sm = (a, b, x) => clamp((x - a) / (b - a), 0, 1), d = new THREE.Vector3(), put = (k, i, dx, dy, dz) => { d.set(0, 0, 0).addScaledVector(head.X, dx * U).addScaledVector(head.Y, dy * U).addScaledVector(head.Z, dz * U); mph[k][i] += d.x; mph[k][i + 1] += d.y; mph[k][i + 2] += d.z; };
    for (let i = h0; i < n1; i += 3) { d.set(pos[i], pos[i + 1], pos[i + 2]).sub(head.o); const lx = d.dot(head.X) / U, ly = d.dot(head.Y) / U, lz = d.dot(head.Z) / U, front = sm(0.03, -0.05, lz), side = Math.min(1, Math.abs(lx) / 0.08), sg = Math.sign(lx), rl = Math.hypot(lx, lz) || 1;
      put(0, i, sg * 0.014 * bell(ly, 0.028, 0.03) * side, 0, 0);   // jaw: its corners stand wider (a square jaw) or are drawn in (a narrow one)
      put(1, i, 0, -0.016 * sm(0.05, -0.005, ly) * front, 0);   // chin: longer or shorter
      put(2, i, 0, 0, -0.01 * sm(0.05, 0, ly) * front * (1 - side * 0.7));   // jut: the chin set forward or back
      { const w = 0.011 * bell(ly, 0.062, 0.026) * front * bell(Math.abs(lx), 0.06, 0.035); put(3, i, lx / rl * w, 0, lz / rl * w); }   // cheek: full or hollow
      put(4, i, 0, 0, -0.009 * bell(ly, 0.153, 0.013) * front * (1 - 0.5 * side));   // brow: a heavy ridge or a smooth one
      { const w = 0.008 * bell(ly, 0.094, 0.014) * bell(Math.abs(lx), 0.075, 0.025) * front; put(5, i, lx / rl * w, 0, lz / rl * w); }   // cheekbones: standing proud or flat
      if (i >= n0) { put(6, i, lx * 0.32, (ly - 0.1) * 0.2, (lz + 0.112) * 0.38);   // the nose: bigger or smaller,
        put(7, i, 0, -0.004 * sm(0.12, 0.075, ly), -0.01 * sm(0.13, 0.08, ly)); put(8, i, sg * 0.0055 * sm(0.115, 0.08, ly) * Math.min(1, Math.abs(lx) / 0.01), 0, 0); put(9, i, 0, 0, -0.008 * bell(ly, 0.118, 0.014)); }   // longer at the tip, broader at the base, high or scooped in the bridge
    } }
  let nKit = 0, nSkin = 0;
  { // the faces that are skin (head, neck, hands, nose) are moved to the end and pointed at the man's own small sheet; the rest keep the shared uniform sheet
    const nT = pos.length / 9, kit = [], skn = [], SR = ['head', 'hand', 'neck', 'skin'].map(k => [A[k], SKIN_SHEET[k]]);
    for (let t = 0; t < nT; t++) { const px = uvs[t * 6] * AT, py = (1 - uvs[t * 6 + 1]) * AT, hit = SR.find(([R]) => px >= R[0] && px <= R[0] + R[2] && py >= R[1] && py <= R[1] + R[3]);
      if (hit) { for (let k = 0; k < 3; k++) { const q = t * 6 + k * 2, x = uvs[q] * AT, y = (1 - uvs[q + 1]) * AT; uvs[q] = (x - hit[0][0] + hit[1][0]) / SKIN_W; uvs[q + 1] = 1 - (y - hit[0][1] + hit[1][1]) / SKIN_H; } skn.push(t); } else kit.push(t); }
    const order = kit.concat(skn), re = (arr, n) => { const out = new Array(arr.length); let w = 0; for (const t of order) for (let q = t * 3 * n, e = q + 3 * n; q < e; q++) out[w++] = arr[q]; for (let q = 0; q < out.length; q++) arr[q] = out[q]; };
    re(pos, 3); re(nor, 3); re(uvs, 2); re(si, 4); re(sw, 4); mph.forEach(a => re(a, 3)); nKit = kit.length * 3; nSkin = skn.length * 3; }
  const g = new THREE.BufferGeometry(), inv = body.bindMatrix.clone().invert(), v = new THREE.Vector3(), nm = new THREE.Matrix3().getNormalMatrix(inv); g.addGroup(0, nKit, 0); g.addGroup(nKit, nSkin, 1);
  for (let i = 0; i < pos.length; i += 3) { v.set(pos[i], pos[i + 1], pos[i + 2]).applyMatrix4(inv); pos[i] = v.x; pos[i + 1] = v.y; pos[i + 2] = v.z; v.set(nor[i], nor[i + 1], nor[i + 2]).applyMatrix3(nm).normalize(); nor[i] = v.x; nor[i + 1] = v.y; nor[i + 2] = v.z; }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
  { const m3 = new THREE.Matrix3().setFromMatrix4(inv); for (const a of mph) for (let i = 0; i < a.length; i += 3) if (a[i] || a[i + 1] || a[i + 2]) { v.set(a[i], a[i + 1], a[i + 2]).applyMatrix3(m3); a[i] = v.x; a[i + 1] = v.y; a[i + 2] = v.z; } g.morphAttributes.position = mph.map(a => new THREE.Float32BufferAttribute(a, 3)); g.morphTargetsRelative = true; }
  const mat = trooperMat(tex);

  const mesh = new THREE.SkinnedMesh(g, mat); mesh.name = shape; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; holder.add(mesh); mesh.bind(sk, body.bindMatrix); shapes[shape] = mesh;
  }
  for (const o of originals) o.parent.remove(o); for (const k in shapes) holder.remove(shapes[k]);
  trooper = { src, holder, shapes, headM: eyeM, headFwd: new THREE.Vector3(0, 0, -1).transformDirection(eyeM),   // the way the face looks, in the head bone's space
    clips: Object.fromEntries(gltf.animations.map(c => { c.tracks = c.tracks.filter(t => !t.name.endsWith('.scale')); return [c.name, c]; })) };   // the clips never change a bone's size, which leaves each man free to have his own build
  { const mx = new THREE.AnimationMixer(src), bones = {}, flat = {}, pq = new THREE.Quaternion(), fq = new THREE.Quaternion(), oq = new THREE.Quaternion(); src.traverse(o => { if (o.isBone) bones[o.name] = o; });
    const feet = Object.keys(bones).filter(n => /(Left|Right)Foot$/.test(n)), toes = Object.keys(bones).filter(n => /(Left|Right)ToeBase$/.test(n)), C = trooper.clips, idle = mx.clipAction(C.Idle), toe0 = {};
    // the boot is built level and pointing straight ahead in the pose the skeleton was bound in, so that pose is "flat"
    sk.pose(); src.updateMatrixWorld(true); for (const n of feet) flat[n] = bones[n].getWorldQuaternion(new THREE.Quaternion());
    const wUp = bones[sk.bones[bi.Head].name].getWorldPosition(new THREE.Vector3()).sub(bones[sk.bones[bi.Hips].name].getWorldPosition(new THREE.Vector3())).normalize(), wq = new THREE.Quaternion(), fi = new THREE.Quaternion();
    idle.play(); mx.setTime(0); src.updateMatrixWorld(true); for (const n of toes) toe0[n] = bones[n].quaternion.toArray(); idle.stop();
    for (const [name, k] of [['Walk', 0.9], ['Run', 0.6]]) { const clip = C[name], act = mx.clipAction(clip), done = []; act.play();
      for (const n of feet) { const tr = clip.tracks.find(t => t.name === n + '.quaternion'); if (!tr) continue; const out = Float32Array.from(tr.values);
        for (let i = 0; i < tr.times.length; i++) { mx.setTime(Math.min(tr.times[i], clip.duration - 1e-4)); src.updateMatrixWorld(true); bones[n].parent.getWorldQuaternion(pq);
          // level the boot but leave it pointing the way the step points it: keep only the turn about the upright axis
          bones[n].getWorldQuaternion(wq).multiply(fi.copy(flat[n]).invert()); const tw = wq.x * wUp.x + wq.y * wUp.y + wq.z * wUp.z; wq.set(wUp.x * tw, wUp.y * tw, wUp.z * tw, wq.w); if (wq.lengthSq() < 1e-6) wq.identity(); else wq.normalize();
          fq.copy(pq).invert().multiply(wq).multiply(flat[n]); oq.fromArray(tr.values, i * 4).slerp(fq, k).toArray(out, i * 4); }
        done.push([tr, out]); }
      act.stop(); for (const [tr, out] of done) tr.values = out;
      for (const n of toes) { const tr = clip.tracks.find(t => t.name === n + '.quaternion'); if (tr) for (let i = 0; i < tr.times.length; i++) tr.values.set(toe0[n], i * 4); } }
    mx.stopAllAction(); mx.uncacheRoot(src); for (const n in bones) { } }
  stats.trooperTris = pos.length / 9; trooperSkin = tex;
}

