// ---------- the paratrooper: our own figure, cut in facets and painted, on a realistic moving skeleton ----------
const UNI = { jacket: 0x746943, trousers: 0x635939, helmet: 0x3b4327, boots: 0x4e301e, web: 0xa59968, skin: 0xc8956f, pack: 0x5c5c37, canteen: 0x4d502b, patch: 0x7c7250, hair: 0x3a2a1c };   // a little darker and richer than the cloth was first mixed: in full sun the first mix washed out to straw
// The paratrooper is one smooth, rounded figure with a hand-painted skin: the folds, seams, pockets, laces and face are all painted on.
// How finely a man's sheet of paint is drawn. The painting is always laid out on a 1024 sheet; on a computer or a handheld PC it is drawn at twice that, so seams,
// stitching, pockets, buttons and faces stay sharp when a man stands close (the player screen above all). Phones keep the smaller sheet, for memory.
const SKIN_K = LOW || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) ? 1 : 2;
const SLEEP_R = [864, 416, 160, 140];
// Every man has a face of his own, so his skin is painted on a small sheet of his own (face, neck, hands, nose) while the uniform sheet is shared by every man in
// the same kit. SKIN_SHEET says where each of those lies on the small sheet; the figure's skin faces are sorted into a second group that wears it.
// The cut of a man's face. The figure's head is one shape, and each of these is a way it can be pushed: a man is so much of each, either way (see manFace).
// They are worked out once, as the head is built, and each man only sets how much of each he has, so sixty different heads cost no more than one.
const MORPHS = ['jaw', 'chin', 'jut', 'cheek', 'brow', 'cheekbone', 'nose', 'noseLong', 'noseWide', 'bridge', 'ears', 'lips', 'eyeGap', 'skull', 'wide', 'long', 'lipLong', 'noseUp', 'mouthWide', 'gripL', 'gripR', 'flatR'];   // the last three are the hands: two close a hand round what it holds, one lays the right hand out flat with the fingers straight (a salute)
const GRIP_L = MORPHS.indexOf('gripL'), GRIP_R = MORPHS.indexOf('gripR'), FLAT_R = MORPHS.indexOf('flatR');
const SKIN_SHEET = { head: [0, 0, 256, 224], hand: [256, 0, 128, 160], neck: [384, 0, 128, 72], skin: [384, 72, 64, 64] }, SKIN_W = 512, SKIN_H = 224;   // where each man's sleeping face sits on his sheet of paint
function paintTrooper(o = {}, part) {   // o: { uni, seed, tee, cap, bare, web, rank, eye, moustache, freckles, stubble }
  const AT = 1024, K = SKIN_K, SKN = part === 'skin', cv = document.createElement('canvas'); cv.width = (SKN ? SKIN_W : AT) * K; cv.height = (SKN ? SKIN_H : AT) * K; const g = cv.getContext('2d'); g.scale(K, K); const keep = { ...UNI }; Object.assign(UNI, o.uni || {}); if (o.calm) { const to = (k, hex, a) => { UNI[k] = new THREE.Color(UNI[k]).lerp(new THREE.Color(hex), a).getHex(); }; to('web', o.flat ? 0x9c8d62 : 0x7c7852, o.flat ? 0.8 : 0.7); to('jacket', 0x6c684c, 0.45); to('trousers', 0x5e5a40, 0.45); if (o.flat) UNI.trousers = UNI.jacket;   /* (the low-poly man's trousers are the coat's own cloth: Troy, 24 Dec, 20:12, "make the color of the pants match the top"; the jump suit was a coat and trousers cut from one cloth) */   /* (the blocky figure's web gear is a pale khaki, so belt, straps and pouches stand apart from the cloth by colour alone) */ UNI.patch = new THREE.Color(UNI.trousers).lerp(new THREE.Color(UNI.jacket), 0.5).multiplyScalar(1.06).getHex(); }   /* the rebuilt figure: web gear a khaki close to the cloth (it was near white in the sun), and the cloth a shade less yellow */ let sd = 99 + (o.seed || 0); const rr = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const css = (hex, k = 1) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
  let QUIET = 1; const line = (pts, col, lw, alpha = 1) => { g.globalAlpha = alpha * QUIET; g.strokeStyle = col; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); if (pts.length === 3) g.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]); else for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.stroke(); g.globalAlpha = 1; };
  const FLAT = !!o.flat && !SKN;   /* the flat sheet (the blocky figure): each piece is its colour and almost nothing else; what gives it form is its shape and the light */ const soft = (x, y, r, col, alpha, sy = 1) => { if (FLAT) return; g.save(); g.translate(x, y); g.scale(1, sy); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = alpha; g.fillStyle = gr; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); g.globalAlpha = 1; };
  const band = (x, y, w, h, c0, c1, vertical = true) => { if (FLAT) return; const gr = vertical ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c0); gr.addColorStop(1, c1); g.fillStyle = gr; g.fillRect(x, y, w, h); };
  const stitch = (draw, base, a = 0.5) => { if (FLAT) return; g.setLineDash([2.7, 2.1]); g.lineDashOffset = rr() * 4; draw(css(base, 1.75), 0.9, Math.min(1, a * 1.4)); g.setLineDash([]); };   // a row of thread: short light dashes, as a sewn seam shows them
  const seam = (pts, base, lw = 2.4) => { if (FLAT) return; line(pts.map(([x, y]) => [x - 1, y + 2.4]), '#000', lw * 2.6, 0.13); line(pts, css(base, 0.38), lw, 0.95); line(pts.map(([x, y]) => [x + 1.6, y + 1.6]), css(base, 1.45), lw * 0.5, 0.55); stitch((c, w, a) => line(pts.map(([x, y]) => [x - 2.6, y - 2.2]), c, w, a), base); };
  const fold = (x0, y0, x1, y1, bend, base, lw = 5) => { if (FLAT) return; if (o.calm) QUIET = 0.1;   /* the rebuilt figure's folds are in its shape: paint only hints at them */ const mx = (x0 + x1) / 2 - (y1 - y0) * bend, my = (y0 + y1) / 2 + (x1 - x0) * bend; line([[x0, y0 - lw * 0.5], [mx, my - lw * 0.5], [x1, y1 - lw * 0.5]], '#000', lw * 2.4, 0.12); line([[x0, y0], [mx, my], [x1, y1]], css(base, 0.42), lw, 0.62); line([[x0 + 2, y0 + lw * 0.85], [mx + 2, my + lw * 0.85], [x1 + 2, y1 + lw * 0.85]], css(base, 1.62), lw * 0.62, 0.5); QUIET = 1; };
  const button = (x, y, r, base) => { if (FLAT) { g.fillStyle = css(base, 0.5); g.beginPath(); g.arc(x, y, r * 1.15, 0, 7); g.fill(); return; } g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.arc(x + r * 0.22, y + r * 0.32, r * 1.08, 0, 7); g.fill(); g.fillStyle = css(base, 0.4); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.strokeStyle = css(base, 0.9); g.lineWidth = r * 0.16; g.beginPath(); g.arc(x, y, r * 0.66, 0, 7); g.stroke(); g.fillStyle = css(base, 1.7); g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.36, 0, 7); g.fill(); g.fillStyle = css(base, 0.16); for (const q of [-1, 1]) { g.beginPath(); g.arc(x + q * r * 0.22, y + r * 0.08, r * 0.13, 0, 7); g.fill(); } };   /* its shadow on the cloth, a raised rim, the light on it, two thread holes */
  const rrect = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const pocket = (x, y, w, h, base, flap = 0.34) => {   // a bellows pocket: body, shadow beneath, flap with a snap
    if (FLAT) { g.fillStyle = css(base, 1.07); rrect(x, y, w, h, 3); g.fill(); g.fillStyle = css(base, 1.17); g.fillRect(x - 1, y - 1, w + 2, h * flap * 0.9); button(x + w / 2, y + h * flap * 0.6, 3.2, base); return; }
    g.fillStyle = css(base, 0.62); rrect(x + 2, y + 4, w, h, 6); g.fill(); g.fillStyle = css(base, 1.06); rrect(x, y, w, h, 6); g.fill();
    band(x, y + h * 0.55, w, h * 0.45, 'rgba(0,0,0,0)', 'rgba(0,0,0,.22)'); g.strokeStyle = css(base, 0.42); g.lineWidth = 2.2; rrect(x, y, w, h, 6); g.stroke(); line([[x + w / 2, y + h * flap], [x + w / 2, y + h - 4]], css(base, 0.6), 1.6, 0.6); stitch((c, lw, a) => { g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = lw; rrect(x + 3.4, y + 3.4, w - 6.8, h - 6.8, 4); g.stroke(); g.globalAlpha = 1; }, base, 0.42);
    g.fillStyle = css(base, 1.16); g.beginPath(); g.moveTo(x - 2, y - 2); g.lineTo(x + w + 2, y - 2); g.lineTo(x + w + 2, y + h * flap * 0.8); g.lineTo(x + w / 2, y + h * flap * 1.15); g.lineTo(x - 2, y + h * flap * 0.8); g.closePath(); g.fill(); g.strokeStyle = css(base, 0.42); g.lineWidth = 2; g.stroke(); button(x + w / 2, y + h * flap * 0.72, 3.4, base);
  };
  const punch = (R, a = 0.5) => { if (SKN || FLAT) return; if (o.calm) a *= 0.3; g.save(); g.beginPath(); g.rect(R[0], R[1], R[2], R[3]); g.clip(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = a; g.drawImage(cv, R[0] * K, R[1] * K, R[2] * K, R[3] * K, R[0], R[1], R[2], R[3]); g.globalCompositeOperation = 'screen'; g.globalAlpha = a * 0.09; g.fillStyle = '#ffe9c0'; g.fillRect(R[0], R[1], R[2], R[3]); g.restore(); };
  const region = (R, base, fn, mott = 26) => { if (R[0] >= 9000) return; g.save(); g.beginPath(); g.rect(R[0], R[1], R[2], R[3]); g.clip(); g.translate(R[0], R[1]); g.fillStyle = css(base); g.fillRect(0, 0, R[2], R[3]); for (let i = 0; i < mott; i++) soft(rr() * R[2], rr() * R[3], 14 + rr() * 34, rr() < 0.5 ? '#fff' : '#000', 0.07, 0.6 + rr()); if (!FLAT && (base === UNI.jacket || base === UNI.trousers)) { g.lineWidth = 0.7; for (const [dir, col] of [[1, 'rgba(0,0,0,.055)'], [-1, 'rgba(255,240,200,.035)']]) { g.strokeStyle = col; g.beginPath(); for (let d = -R[3]; d < R[2] + R[3]; d += dir > 0 ? 3.1 : 6.2) { g.moveTo(d, 0); g.lineTo(d + dir * R[3], R[3]); } g.stroke(); } }   /* the weave of the cloth: a fine slanting twill, seen only close to */
    fn(R[2], R[3]);
    if (!SKN && !FLAT && (base === UNI.jacket || base === UNI.trousers || base === UNI.pack)) { const n = Math.round(R[2] * R[3] / 5200);   // laid on with a broad brush: long soft strokes a shade lighter or darker, mostly following the hang of the cloth
      for (let i = 0; i < n; i++) { const x = rr() * R[2], y = rr() * R[3], l = 26 + rr() * 60, a = Math.PI / 2 + (rr() - 0.5) * 0.9, lt = rr() < 0.5; g.globalAlpha = 0.045 + rr() * 0.05; g.strokeStyle = lt ? css(base, 1.4) : css(base, 0.55); g.lineWidth = 7 + rr() * 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5 + (rr() - 0.5) * 12, y + Math.sin(a) * l * 0.5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } g.globalAlpha = 1; }
    g.restore(); };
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
    band(0, 0, w, h * 0.5, 'rgba(255,240,200,.1)', 'rgba(255,240,200,0)'); band(0, Y(0.62), w, Y(0.19) - Y(0.62), 'rgba(0,0,0,0)', 'rgba(0,0,0,.26)');
    for (const x of [128, 384]) { soft(x, Y(0.72), 70, '#000', 0.34, 1.8); for (let i = 0; i < 4; i++) fold(x - 34 + i * 6, Y(0.8) + i * 16, x + 30, Y(0.76) + i * 22, 0.18, J, 4); }
    for (let i = 0; i < 5; i++) { const y = Y(0.4) - i * 9, x0 = 150 + rr() * 30; fold(x0, y, x0 + 80 + rr() * 50, y + 4 - rr() * 8, 0.1 * (i % 2 ? 1 : -1), J, 4); const x1 = 30 + rr() * 40; fold(x1, y - 3, x1 + 70, y + 3, 0.08, J, 4); fold(512 - x1 - 70, y - 3, 512 - x1, y + 3, -0.08, J, 4); }
    band(0, 0, w, h * 0.34, 'rgba(255,240,200,.09)', 'rgba(255,240,200,0)'); for (const x of [128, 384]) soft(x, Y(0.5), 64, '#000', 0.26, 2.6);   // light on the shoulders and chest, shade down the flanks
    for (let x = 14; x < w; x += 20 + rr() * 12) { const x1 = x + (rr() - 0.5) * 9; fold(x, Y(0.345), x1, Y(0.345) - 30 - rr() * 22, 0.04, J, 4); }   // the jacket gathered by the belt
    g.fillStyle = css(J, 1.13); g.fillRect(256 - 9, Y(0.9), 18, Y(0.2) - Y(0.9)); line([[256 - 9, Y(0.9)], [256 - 9, Y(0.2)]], css(J, 0.4), 2.6, 0.95); line([[256 + 9, Y(0.9)], [256 + 9, Y(0.2)]], css(J, 0.4), 2.6, 0.95); line([[256 + 12, Y(0.9)], [256 + 12, Y(0.2)]], '#000', 6, 0.16); line([[256 - 6, Y(0.9)], [256 - 6, Y(0.2)]], css(J, 1.6), 1.6, 0.5); for (let i = 0; i < 5; i++) button(256, Y(0.36 + i * 0.105), 4.6, J);
    for (const s of [-1, 1]) { g.fillStyle = 'rgba(0,0,0,.16)'; rrect(256 + s * 28 - 21, 70, 42, 90, 7); g.fill(); soft(256 + s * 28, 152, 30, '#000', 0.26, 0.6); }   // the chest pockets stand off the jacket: their shadow lies on it
    seam([[0, Y(0.2)], [512, Y(0.2)]], J, 3);
    // collar and the undershirt at the throat
    g.fillStyle = css(0xa39b7e); g.beginPath(); g.moveTo(232, Y(1)); g.lineTo(280, Y(1)); g.lineTo(256, Y(0.88)); g.closePath(); g.fill();
    for (const s of [-1, 1]) { g.fillStyle = css(J, 1.18); g.beginPath(); g.moveTo(256 + s * 6, Y(0.875)); g.lineTo(256 + s * 62, Y(0.955)); g.lineTo(256 + s * 86, Y(1.0)); g.lineTo(256 + s * 24, Y(1.0)); g.closePath(); g.fill(); g.strokeStyle = css(J, 0.42); g.lineWidth = 2.4; g.stroke(); }
    band(0, 0, w, 34, 'rgba(0,0,0,.5)', 'rgba(0,0,0,0)');   // the collar's shadow on the shoulders
    // web gear: suspenders front and back, and the pistol belt
    const W = UNI.web; if (o.web !== false && !o.calm) for (const x of [256 - 58, 256 + 58, 70, 512 - 70]) { g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(x - 19, Y(0.98), 40, Y(0.3) - Y(0.98)); g.fillStyle = css(W, 0.5); g.fillRect(x - 13, Y(0.98), 28, Y(0.3) - Y(0.98)); }   // the suspenders hang clear of the jacket; this is the shadow they throw (and what is left of them far off)
    band(0, Y(0.335) - 26, w, 26, 'rgba(0,0,0,0)', 'rgba(0,0,0,.4)'); g.fillStyle = css(W, 0.5); g.fillRect(0, Y(0.335) - 1, w, Y(0.255) - Y(0.335) + 6); band(0, Y(0.335), w, Y(0.255) - Y(0.335), css(W, 1.15), css(W, 0.82)); for (let x = 10; x < w; x += 17) { g.fillStyle = css(W, 0.45); g.beginPath(); g.arc(x, Y(0.268), 1.8, 0, 7); g.fill(); }
    g.fillStyle = css(0x3a3d30); rrect(256 - 17, Y(0.34), 34, Y(0.25) - Y(0.34), 4); g.fill(); g.strokeStyle = css(0x8a8c70); g.lineWidth = 2; g.stroke();
    line([[0, 0], [0, h]], 'rgba(0,0,0,.25)', 10, 1); line([[512, 0], [512, h]], 'rgba(0,0,0,.25)', 10, 1);
  }, 40);
  // sleeve: shoulder at the top, cuff at the bottom; the outer side is a quarter of the way across
  region(A.arm, UNI.jacket, (w, h) => {
    if (o.tee) { const S = UNI.skin; g.fillStyle = css(S); g.fillRect(0, h * 0.34, w, h); band(0, h * 0.34, w, h * 0.66, 'rgba(255,225,190,.14)', 'rgba(60,20,10,.24)'); band(0, h * 0.34, w, 22, 'rgba(0,0,0,.4)', 'rgba(0,0,0,0)'); band(0, 0, w, h * 0.3, 'rgba(255,250,235,.22)', 'rgba(40,40,60,.12)'); seam([[0, h * 0.34 - 8], [w, h * 0.34 - 8]], UNI.jacket, 2.4); soft(168, 230, 50, '#3a1408', 0.2, 2.4); return; }
    const J = UNI.jacket; band(0, 0, w, h * 0.3, 'rgba(255,240,200,.12)', 'rgba(255,240,200,0)'); band(0, h * 0.3, w, h * 0.7, 'rgba(0,0,0,0)', 'rgba(0,0,0,.18)'); soft(168, 120, 60, '#000', 0.3, 2.4);
    seam([[0, 24], [w, 24]], J, 2.6);
    for (let i = 0; i < 5; i++) fold(70 + rr() * 14, 150 + i * 12, 154 - rr() * 14, 146 + i * 13, 0.22 * (i % 2 ? 1 : -1), J, 4.5); for (let i = 0; i < 3; i++) fold(88, 262 + i * 14, 140, 268 + i * 13, -0.2, J, 4);
    if (!FLAT) for (const x of [0, w]) { g.fillStyle = css(UNI.patch, 1.05); g.beginPath(); g.ellipse(x, 182, 34, 50, 0, 0, 7); g.fill(); g.strokeStyle = css(UNI.patch, 0.5); g.lineWidth = 2.2; g.stroke(); g.setLineDash([4, 4]); g.strokeStyle = css(UNI.patch, 1.5); g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, 182, 28, 44, 0, 0, 7); g.stroke(); g.setLineDash([]); }
    if (o.rank !== 'none') { const n = o.rank === 'sgt' ? 3 : o.rank === 'cpl' ? 2 : 1; g.fillStyle = css(0x3c4426); rrect(56 - 24, 96 - n * 13 - 8, 48, n * 13 + 24, 5); g.fill(); for (let i = 0; i < n; i++) line([[56 - 15, 104 - i * 13], [56, 90 - i * 13], [56, 90 - i * 13], [56 + 15, 104 - i * 13]], css(0xcfc48f), 4, 1); }   // rank on the sleeve
    for (let i = 0; i < 3; i++) fold(-4, 196 + i * 17, w + 4, 200 + i * 16, 0.05 * (i % 2 ? 1 : -1), J, 5.5); band(0, h - 74, w, 30, 'rgba(0,0,0,0)', 'rgba(0,0,0,.34)');   // the sleeve bunched at the elbow, and its shadow where the cuff grips it
    g.fillStyle = css(J, 0.86); g.fillRect(0, h - 44, w, 44); band(0, h - 44, w, 44, 'rgba(255,240,200,.2)', 'rgba(0,0,0,.2)'); seam([[0, h - 44], [w, h - 44]], J, 3); line([[0, h - 40], [w, h - 40]], css(J, 1.65), 2, 0.6); button(40, h - 22, 4.4, J); band(0, h - 12, w, 12, 'rgba(0,0,0,0)', 'rgba(0,0,0,.5)');
  });
  // trouser leg: hip at the top, bloused into the boot at the bottom; cargo pocket on the outer side, a canvas patch on the knee
  region(A.leg, UNI.trousers, (w, h) => {
    const T = UNI.trousers; band(0, 0, w, h * 0.25, 'rgba(0,0,0,.3)', 'rgba(0,0,0,0)'); soft(216, 150, 70, '#000', 0.34, 3); band(0, h * 0.55, w, h * 0.45, 'rgba(0,0,0,0)', 'rgba(0,0,0,.2)');
    seam([[72, 0], [72, h * 0.9]], T, 2.2); seam([[216, 0], [216, h * 0.9]], T, 2.2);
    g.fillStyle = 'rgba(0,0,0,.2)'; rrect(72 - 33, 104, 66, 134, 8); g.fill(); soft(72, 236, 40, '#000', 0.26, 0.6); if (!o.tee) band(0, 0, w, h * 0.13, 'rgba(0,0,0,.42)', 'rgba(0,0,0,0)');   // the cargo pocket's shadow, and the jacket's across the top of the thigh
    if (!FLAT) { g.fillStyle = css(UNI.patch, 1.04); g.beginPath(); g.ellipse(144, 330, 46, 62, 0, 0, 7); g.fill(); g.strokeStyle = css(UNI.patch, 0.5); g.lineWidth = 2.2; g.stroke(); g.setLineDash([4, 4]); g.strokeStyle = css(UNI.patch, 1.5); g.lineWidth = 1.2; g.beginPath(); g.ellipse(144, 330, 39, 55, 0, 0, 7); g.stroke(); g.setLineDash([]); }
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
    g.fillStyle = css(o.tee ? 0xe9e4d2 : 0xa39b7e); g.beginPath(); g.moveTo(c - 15, 0); g.lineTo(c + 15, 0); g.lineTo(c + 5, h); g.lineTo(c - 5, h); g.closePath(); g.fill(); band(c - 15, 0, 30, h, 'rgba(0,0,0,.3)', 'rgba(0,0,0,0)');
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
    if (F.block && !asleep) {   // The block face (24 Dec; Troy, with two pictures of low-poly heads: "THIS IS the STYLE of faces for our characters"). Nothing here is a painting of a
      // face. The skin is one colour and every feature is one flat shape: a brow is an angular block, an eye a small dark square in a pale oblong with the lid a bar across
      // its top, the mouth a plain line with a flat lip under it, a moustache a block. The planes of the head and the light on them do the rest. Men differ by the size,
      // place and cut of each block (lowFace in 09-men.js), by complexion and hair, and by the shape of the head.
      const hair = UNI.hair, ey = Y(0.525), poly = (pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }, mix = (a2, b2, k) => '#' + new THREE.Color(a2).lerp(new THREE.Color(b2), k).getHexString();
      g.fillStyle = css(S); g.fillRect(0, 0, w, h); g.fillStyle = css(hair); g.fillRect(0, 0, 64, Y(0.3)); g.fillRect(w - 64, 0, 64, Y(0.3)); g.fillRect(0, 0, w, Y(0.74));
      if (F.beard) { g.fillStyle = css(hair); g.fillRect(0, Y(0.3), w, h - Y(0.3)); } else if (o.stubble) { g.fillStyle = mix(S, 0x4b4a52, F.heavy ? 0.42 : 0.28); g.fillRect(0, Y(0.3), w, h - Y(0.3)); }   // a beard, or a jaw a flat shade darker for stubble
      for (const s of [-1, 1]) { const ex = cx + s * eg, tl = et, iw = Math.min(ew * 0.5, eh * 1.05), gz = 0;
        poly([[ex - s * ew, ey - eh + tl * 0.3], [ex + s * ew, ey - eh - tl], [ex + s * ew, ey + eh - tl], [ex - s * ew, ey + eh + tl * 0.3]], '#d6cfc0');   // the eye: a pale oblong
        poly([[ex + gz - iw, ey - eh], [ex + gz + iw, ey - eh - tl * 0.4], [ex + gz + iw, ey + eh - tl * 0.4], [ex + gz - iw, ey + eh]], css(new THREE.Color(o.eye || '#4a5f6e').getHex(), 0.09));   // with a dark square in it
        const by = ey - eh - 3.4 - (F.browGap || 0), xi = ex - s * (ew + 5), xk = ex + s * ew * 0.35, xo = ex + s * (ew + 7 + (F.browLong || 0)), ar = F.arch || 0;
        poly([[xi, by + bk * 0.8], [xk, by - 1.4 - ar], [xo, by + 1.4 - bk * 0.5], [xo, by + 1.4 - bk * 0.5 - bt * 0.55], [xk, by - 1.4 - ar - bt], [xi, by + bk * 0.8 - bt]], css(F.browC ?? hair, 0.62));   // the brow: an angular block, thick toward the nose
        if (F.sideburn) { g.fillStyle = css(hair); g.fillRect(cx + s * 55 - 4, Y(0.74), 8, Y(0.74 - F.sideburn) - Y(0.74)); } }
      const my = Y(0.2), sm = F.smile || 0;
      if (F.lowLip !== false) poly([[cx - mw * 0.62, my + 3.4], [cx + mw * 0.62, my + 3.4], [cx + mw * 0.44, my + 9.5], [cx - mw * 0.44, my + 9.5]], mix(S, 0x8a4438, 0.4));   // the lower lip: a flat plane a shade redder than the skin
      poly([[cx - mw, my - sm], [cx, my + 0.4], [cx + mw, my - sm], [cx + mw * 0.92, my - sm + 3.6], [cx, my + 3.8], [cx - mw * 0.92, my - sm + 3.6]], css(S, 0.06));   // the mouth: a plain line
      if (o.moustache) { const T = F.tash || 'full', mh = T === 'pencil' ? 4.2 : T === 'chevron' ? 10 : 7.5, ml = mw + (T === 'pencil' ? 1.5 : 4), dr = T === 'pencil' ? 1.2 : mh * 0.9 + 3, yt = Y(0.3);   // a moustache: one block as wide as the mouth or wider, never a small square under the nose
        poly([[cx - ml, yt + dr], [cx - ml * 0.5, yt], [cx, yt + 1.2], [cx + ml * 0.5, yt], [cx + ml, yt + dr], [cx + ml * 0.75, yt + mh + (T === 'pencil' ? 0.6 : 1)], [cx, yt + mh * (T === 'pencil' ? 1 : 0.75)], [cx - ml * 0.75, yt + mh + (T === 'pencil' ? 0.6 : 1)]], css(F.browC ?? hair, 0.7)); }
      if (F.scar && F.scar !== 'lip') { const q = F.scarSide || 1; line(F.scar === 'brow' ? [[cx + q * (eg + 2), ey - 14], [cx + q * (eg + 6), ey - 2]] : [[cx + q * 34, Y(0.44)], [cx + q * 42, Y(0.3)]], mix(S, 0xfff0e0, 0.4), 2.6, 1); }
      if (F.glasses) { g.strokeStyle = '#2a211a'; g.lineWidth = 2.2; g.lineJoin = 'miter'; const gw = ew + 4.5, gh = eh + 5.5, c = 3.5;   // glasses: two thin eight-sided frames with nothing painted in them, so the eyes behind are the same eyes as any other man's
        for (const s of [-1, 1]) { const ex = cx + s * eg; g.beginPath(); [[-gw + c, -gh], [gw - c, -gh], [gw, -gh + c], [gw, gh - c], [gw - c, gh], [-gw + c, gh], [-gw, gh - c], [-gw, -gh + c]].forEach(([x, y], i) => i ? g.lineTo(ex + x, ey + y) : g.moveTo(ex + x, ey + y)); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(ex + s * gw, ey - 2); g.lineTo(cx + s * 66, ey - 4); g.stroke(); }
        g.beginPath(); g.moveTo(cx - eg + gw, ey - 2); g.lineTo(cx + eg - gw, ey - 2); g.stroke(); }
      return; }
    band(0, 0, w, h, 'rgba(255,225,190,.14)', 'rgba(60,20,10,.22)'); const HW = F.low ? 46 : 64; g.fillStyle = css(UNI.hair); g.fillRect(0, 0, HW, Y(0.3)); g.fillRect(w - HW, 0, HW, Y(0.3)); band(0, Y(0.3), HW, 14, css(UNI.hair), 'rgba(0,0,0,0)'); band(w - HW, Y(0.3), HW, 14, css(UNI.hair), 'rgba(0,0,0,0)'); g.fillStyle = css(UNI.hair); g.fillRect(0, 0, w, Y(0.74));
    // The low-poly face's eye (24 Dec; Troy: "All the characters has this like wide eye droopy look... they all have the same eye shape"). The first eye was a large round white
    // with the whole iris showing, its outer corner lower than its inner, set far out to the side under a high brow, and the same on every man. This one is a narrow almond
    // that both lids cut across, so no white shows above or below the iris; it sits on the flat of the face, level or a little up at the outer corner, under a brow that lies
    // low. How wide it is, how open, how tilted and where its lid peaks are the man's own (lowFace in 09-men.js), so two men's eyes are two shapes.
    const eyeLow = s => { const ex = cx + s * eg, ey = Y(0.525), cut = [0.36, 0.5, 0.66][F.eyeCut || 0], inn = [ex - s * ew, ey + 0.7 + et * 0.3], out = [ex + s * ew, ey - et], cu = [inn[0] + (out[0] - inn[0]) * cut, ey - eh * 2.15 - et * 0.4], cl = [ex + s * ew * 0.1, ey + eh * 1.5 + 0.6];
      const almond = () => { g.beginPath(); g.moveTo(inn[0], inn[1]); g.quadraticCurveTo(cu[0], cu[1], out[0], out[1]); g.quadraticCurveTo(cl[0], cl[1], inn[0], inn[1]); g.closePath(); };
      g.fillStyle = '#e4dccb'; almond(); g.fill(); g.save(); almond(); g.clip(); const r = eh * 1.06 + 0.9, ix = ex + s * 0.4, iy = ey - eh * 0.22 - et * 0.35;
      g.fillStyle = css(new THREE.Color(o.eye || '#4a5f6e').getHex(), 0.82); g.beginPath(); g.ellipse(ix, iy, r * 0.8, r, 0, 0, 7); g.fill(); g.fillStyle = '#14100c'; g.beginPath(); g.ellipse(ix, iy, r * 0.4, r * 0.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(ix - 1.3, iy - r * 0.42, 0.9, 0, 7); g.fill(); g.restore();
      line([inn, cu, [out[0] + s * 1.2, out[1] - 0.4]], '#24130a', F.lash ? 3.1 : 2.5);   // the upper lid
      if ((F.lid || 0) > 0.5 || F.old) line([[inn[0] + s * 1.5, inn[1] - 2.6], [cu[0], cu[1] - 2.4], [out[0] + s * 1.5, out[1] - 2.2]], css(S, 0.55), 1.5, 0.7);   // a heavy lid: the fold above it
      line([[ex - s * ew * 0.35, ey + eh * 0.72 + 0.5], [ex + s * ew * 0.35, ey + eh * 0.86 + 0.5], [out[0], out[1] + 0.4]], css(S, 0.5), 1.1, 0.6);   // the lower lid, lightly
      if (F.bags) line([[ex - s * (ew - 1), ey + eh + 3.6], [ex, ey + eh + 5.4], [ex + s * (ew - 1), ey + eh + 3.8]], css(S, 0.62), 2, 0.6);
      const by = ey - eh * 1.1 - 6.8 - (F.arch || 0) * 0.5, bp = inn[0] + (out[0] - inn[0]) * [0.42, 0.56, 0.72][F.browCut ?? 1];   // the brow: low over the eye; its weight, its slant and where it peaks are his own
      line([[ex - s * (ew + 3.5), by + 2 + bk * 0.7], [bp, by - 2.6 - (F.arch || 0) * 0.5], [ex + s * (ew + 4.5 + (F.browLong || 0)), by + 0.8 - bk * 0.45]], css(new THREE.Color(F.browC ?? UNI.hair).lerp(new THREE.Color(0x3a2a1c), 0.3).getHex(), 0.82), bt); };   /* (fair brows are drawn a shade darker than the hair, or a fair man has no brows at all in the sun) */
    for (const s of [-1, 1]) { soft(cx + s * 44, Y(0.36), 26, '#c0392b', blush); soft(cx + s * (F.low ? 76 : 64), Y(0.5), 30, '#3a1408', 0.3, 2);   // cheek colour, temple shadow
      if (!F.low) { g.fillStyle = css(S, 0.9); g.beginPath(); g.ellipse(cx + s * 64, Y(0.44), 9 * ear, 17 * ear, 0, 0, 7); g.fill(); g.strokeStyle = css(S, 0.45); g.lineWidth = 2; g.stroke(); line([[cx + s * 64, Y(0.5)], [cx + s * 61, Y(0.42)]], css(S, 0.5), 2.4, 0.8); }   // ear
      soft(cx + s * eg, Y(0.54), 20, '#3a1408', 0.36, 0.7);   // eye socket
      if (asleep) { line([[cx + s * (eg - ew - 1), Y(0.525) - 1], [cx + s * eg, Y(0.525) + eh * 0.55], [cx + s * (eg + ew + 2), Y(0.525) - 1]], '#2a160c', 2.8); line([[cx + s * (eg - ew + 1), Y(0.525) - eh - 2], [cx + s * eg, Y(0.525) - eh - 4], [cx + s * (eg + ew), Y(0.525) - eh - 2]], css(S, 0.6), 1.6, 0.6); } else {   // eyes shut: the lashes in a low curve, a crease above
      if (F.low) eyeLow(s); else { g.fillStyle = '#efe9dc'; g.beginPath(); g.ellipse(cx + s * eg, Y(0.525), ew, eh, -s * et * 0.07, 0, 7); g.fill(); g.fillStyle = o.eye || '#4a5f6e'; g.beginPath(); g.arc(cx + s * eg, Y(0.525), Math.min(5.2, eh * 0.9), 0, 7); g.fill(); g.fillStyle = '#14100c'; g.beginPath(); g.arc(cx + s * eg, Y(0.525), 2.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + s * eg - 1.8, Y(0.525) - 1.8, 1.3, 0, 7); g.fill();
      line([[cx + s * (eg - ew - 1), Y(0.54) - 2 + et * 0.6], [cx + s * eg, Y(0.525) - eh - 1.5 + (F.lid || 0)], [cx + s * (eg + ew + 2), Y(0.535) - et * 0.9]], '#2a160c', F.lash ? 3.8 : 3); } }   // upper lid; its outer corner sits higher or lower as the eye tilts
      if (!F.low && !F.noBag) line([[cx + s * (eg - 10), Y(0.5)], [cx + s * (eg + 1), Y(0.485)], [cx + s * (eg + 11), Y(0.5)]], css(S, 0.6), F.bags ? 3 : 1.6, 0.7);
      if (!F.low) line([[cx + s * (eg - 17), Y(0.6) + 3 + bk + (F.browY || 0)], [cx + s * (eg + 1), Y(0.635) - (F.arch || 0) + (F.browY || 0)], [cx + s * (eg + 17 + (F.browLong || 0)), Y(0.6) - bk + (F.browY || 0)]], css(F.browC ?? UNI.hair, 0.9), bt);   // brow: its weight, its tilt, how high it arches
      if (F.cheek < 0) soft(cx + s * 47, Y(0.26), 19, '#3a1408', -0.34 * F.cheek); else if (F.cheek > 0) soft(cx + s * 41, Y(0.33), 20, '#fff2dc', 0.17 * F.cheek);   // hollow cheeks, or full ones
      if (F.jaw) soft(cx + s * 54, Y(0.15), 24, '#3a1408', 0.26 * F.jaw);   // a hard jaw throws a shade below the cheek
      if (F.sideburn) { g.fillStyle = css(UNI.hair, 0.95); g.globalAlpha = 0.9; g.fillRect(cx + s * 55 - 4, Y(0.74), 8, Y(0.74 - F.sideburn) - Y(0.74)); g.globalAlpha = 1; }
      soft(cx + s * 5 * nw, Y(0.305), 7 * nw, '#3a1408', 0.3); soft(cx + s * 8 * nw, Y(0.43), 9, '#3a1408', 0.1);   // the nose itself is modelled, so nothing of it is painted here (a painted one beside it read as a second nose): only the shade it throws under its tip and down its sides
      line([[cx + s * 22, Y(0.34)], [cx + s * 30, Y(0.26)], [cx + s * (27.5), Y(0.19)]], css(S, 0.6), 2.4, F.old ? 0.95 : 0.55);   // the line from nose to mouth
      // chin strap running down to the chin cup
      if (!asleep && !o.bare && !o.cap && !o.fig2) { line([[cx + s * 70, Y(0.74)], [cx + s * 58, Y(0.4)], [cx + s * 20, Y(0.06)]], css(UNI.web, 0.5), 10); line([[cx + s * 70, Y(0.74)], [cx + s * 58, Y(0.4)], [cx + s * 20, Y(0.06)]], css(UNI.web, 1.05), 7); }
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

  // ---- the face, painted on the carved head (08-head.js). The carving gives the face its shape, so the paint is only colour, shade, the eyes and the hair. ----
  // Everything is placed in metres on the head itself (x across from the middle, y up), through the same sums that cut the head, so paint and shape agree.
  const face2 = (w, h) => { const BD = FACE_BOLD;   // how boldly the features are painted: see FACE_BOLD
    const S = UNI.skin, F = o.face || {}, HR2 = UNI.hair, mm = 0.97 * w / 256, X = (x, y) => w * headU(headDeg(x, y)), Yy = y => h * (1 - headV(y)), XD = d => w * headU(d), P = (x, y) => [X(x, y), Yy(y)];
    const dark = '#38222a', lite = '#ffe9c8', gap = clamp(((F.eyeGap ?? 27) - 27) / 3, -1, 1), ex0 = HEAD.eyeX + 0.0032 * gap, eyeA = (0.0152 + 0.0012 * BD) * (1 + (clamp(F.eyeW ?? 11, 9.6, 12.8) - 11) * 0.085), eyeB = (0.0068 + 0.0014 * BD) * (1 + (clamp(F.eyeH ?? 6, 3.8, 7.2) - 5.6) * (0.14 + 0.05 * BD)), tilt = (F.eyeTilt || 0) * (0.0007 + 0.0005 * BD), bt = (F.brow ?? 6.5) / 6.5 * (1 + 0.55 * BD) * (1 + ((F.brow ?? 6.5) - 6.5) * 0.06 * BD), bk = F.browTilt ?? 0, mwm = 0.0232 * (F.mouth ?? 21) / 21, lipT = (F.lipT ?? 3.4) / 3.4, blush = (F.blush ?? 0.2) * (0.4 + 0.5 * BD), helm = !o.bare && !o.cap;
    const path = pts => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); }, poly = (pts, col, a = 1) => { g.globalAlpha = a; g.fillStyle = col; path(pts); g.closePath(); g.fill(); g.globalAlpha = 1; };
    const curve = (a, c, b, n = 14) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } return out; };   // a bent line, in metres on the face
    const stroke = (ptsM, col, wmm, a = 1) => { g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = wmm * mm; g.lineCap = g.lineJoin = 'round'; path(ptsM.map(([x, y]) => P(x, y))); g.stroke(); g.globalAlpha = 1; };
    const blob = (x, y, rmm, col, a, sy = 1) => soft(X(x, y), Yy(y), rmm * mm, col, a, sy);
    // -- the skin's own colour: warm through the middle of the face, cooler and greyer where the beard grows, lighter on the brow --
    band(0, Yy(0.172), w, Yy(0.1) - Yy(0.172), 'rgba(255,236,200,.13)', 'rgba(255,236,200,0)'); band(0, Yy(0.05), w, Yy(-0.02) - Yy(0.05), 'rgba(70,74,84,0)', 'rgba(70,74,84,.13)');
    for (const s of [-1, 1]) { blob(s * 0.04, 0.066, 24, '#b8402e', blush * 0.75); blob(s * 0.02, 0.07, 16, '#c0503a', 0.08); }
    blob(0, 0.064, 12, '#c04a36', 0.13 + blush * 0.2);
    for (let i = 0; i < 90; i++) { const x = (rr() - 0.5) * 0.13, y = -0.01 + rr() * 0.18, l = 0.006 + rr() * 0.012, up = rr() - 0.5; stroke([[x, y], [x + l * (0.3 + up), y + l * (0.9 - Math.abs(up))]], rr() < 0.5 ? css(S, 1.13) : css(S, 0.86), 2.2 + rr() * 3, 0.05 + rr() * 0.05); }   // brush marks
    for (const s of [-1, 1]) { const x0 = XD(s * 50), x1 = XD(s * 96); band(Math.min(x0, x1), Yy(0.172), Math.abs(x1 - x0), Yy(-0.02) - Yy(0.172), s > 0 ? 'rgba(40,24,30,0)' : `rgba(40,24,30,${0.16 - 0.08 * BD})`, s > 0 ? `rgba(40,24,30,${0.16 - 0.08 * BD})` : 'rgba(40,24,30,0)', false); }   // the sides of the head, turned from the light
    // -- the neck and the underside of the jaw: in the jaw's own shade, darkest close under it --
    { const top = [], n = 60; for (let i = 0; i <= n; i++) { const d = -180 + 360 * i / n; top.push([XD(d), Yy(H_JAW(Math.abs(d)) - 0.002)]); }
      g.save(); path(top.concat([[w, h], [0, h]])); g.clip(); for (let k = 0; k < 5; k++) { g.globalAlpha = 0.035; g.strokeStyle = dark; g.lineWidth = (4 + k * 7) * mm; path(top); g.stroke(); } g.globalAlpha = 1; band(0, Yy(-0.04), w, h - Yy(-0.04), 'rgba(30,12,6,0)', 'rgba(30,12,6,.34)'); g.restore(); }
    // -- shade in the hollows --
    for (const s of [-1, 1]) {
      blob(s * (ex0 + 0.001), HEAD.eye + 0.003, 21, dark, 0.3 - 0.16 * BD, 0.66); blob(s * (ex0 - 0.012), HEAD.eye + 0.004, 10, dark, 0.24 - 0.1 * BD);   // the socket, deepest by the nose
      stroke(curve([s * 0.008, HEAD.brow - 0.0075], [s * 0.03, HEAD.brow - 0.0045], [s * 0.054, HEAD.brow - 0.0095]), dark, 4.2, 0.3 - 0.14 * BD);   // under the brow's edge
      stroke([[s * 0.0095, 0.104], [s * 0.0125, 0.085], [s * 0.0175, 0.066]], dark, 4.5, 0.16); blob(s * 0.019, 0.0585, 5.5, dark, 0.3);   // down the side of the nose, and behind its wing
      g.globalAlpha = 0.62; g.fillStyle = '#2a0f08'; g.beginPath(); g.ellipse(X(s * 0.0062, 0.0548), Yy(0.0548), 2.7 * mm, 1.35 * mm, s * 0.35, 0, 7); g.fill(); g.globalAlpha = 1;   // nostril
      stroke(curve([s * 0.02, 0.056], [s * 0.0285, 0.046], [s * 0.0275, 0.031]), css(S, 0.55), 1.5, F.old ? 0.6 : 0.26);   // the fold from nose to mouth
      blob(s * 0.047, 0.05, 20, dark, 0.07 * (1 - BD)); if (F.cheek > 0) blob(s * 0.042, 0.06, 19, lite, 0.1 * F.cheek);
      g.globalAlpha = 0.2; g.fillStyle = dark; g.beginPath(); g.ellipse(XD(s * 66), Yy(0.127), 9 * mm, 15 * mm, 0, 0, 7); g.fill(); g.globalAlpha = 1;   // the temple
      // the ear: a little blood in it, its hollow in shade
      { const ex = XD(s * 97), ey0 = Yy(HEAD.ear[1]), ey1 = Yy(HEAD.ear[0]), ew2 = Math.abs(XD(s * 104) - XD(s * 90)) / 2, cy = (ey0 + ey1) / 2, eh2 = (ey1 - ey0) / 2;
        g.globalAlpha = 0.14; g.fillStyle = '#c0452f'; g.beginPath(); g.ellipse(ex, cy, ew2 * 1.1, eh2, 0, 0, 7); g.fill(); g.globalAlpha = 0.3; g.fillStyle = dark; g.beginPath(); g.ellipse(ex - s * ew2 * 0.25, cy - eh2 * 0.05, ew2 * 0.42, eh2 * 0.55, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
    }
    g.globalAlpha = 0.26; g.fillStyle = '#2a0f08'; g.beginPath(); g.ellipse(X(0, 0.0535), Yy(0.0535), 7.5 * mm, 1.8 * mm, 0, 0, 7); g.fill(); g.globalAlpha = 1; blob(0, 0.0495, 8, dark, 0.16, 0.6);   // under the nose
    blob(0, 0.0195, 11, dark, 0.3, 0.5); blob(0, -0.006, 16, dark, 0.2, 0.5);   // under the lower lip; under the chin's round
    // -- light on the planes that face it --
    stroke([[0, 0.106], [0, 0.07]], lite, 4.6, 0.2); blob(0, 0.0635, 5, lite, 0.24); blob(0, 0.145, 30, lite, 0.1, 0.7); blob(0, 0.004, 10, lite, 0.13);
    for (const s of [-1, 1]) { blob(s * 0.047, 0.0885, 12, lite, 0.17, 0.6); stroke(curve([s * 0.012, HEAD.brow + 0.0035], [s * 0.03, HEAD.brow + 0.0055], [s * 0.05, HEAD.brow + 0.001]), lite, 3, 0.12); }
    // -- the beard's shadow --
    { const a = o.stubble ? (F.heavy ? 0.4 : 0.26) : 0.1, c = 'rgba(44,46,54,'; g.save(); path([P(-0.03, 0.05), P(0.03, 0.05), P(0.05, 0.038), [XD(84), Yy(0.06)], [XD(84), Yy(-0.03)], [XD(-84), Yy(-0.03)], [XD(-84), Yy(0.06)], P(-0.05, 0.038)]); g.clip();
      band(0, Yy(0.052), w, Yy(0.02) - Yy(0.052), c + '0)', c + a + ')'); g.fillStyle = c + a + ')'; g.fillRect(0, Yy(0.02), w, Yy(-0.03) - Yy(0.02)); g.restore(); }
    if (F.beard) { g.save(); path([P(-0.03, 0.048), P(0.03, 0.048), P(0.052, 0.04), [XD(86), Yy(0.085)], [XD(86), Yy(-0.03)], [XD(-86), Yy(-0.03)], [XD(-86), Yy(0.085)], P(-0.052, 0.04)]); g.clip(); g.globalAlpha = 0.78; g.fillStyle = css(HR2); g.fillRect(0, 0, w, h); g.globalAlpha = 1; g.restore(); }
    // -- the mouth: the lips are carved, so they are only given their colour, and the line where they meet --
    { const sm = BD > 0.5 ? (F.smile || 0) * 0.00085 : (Math.max(-0.4, F.smile || 0) + 0.5) * 0.0006, cy = HEAD.mouth, lipC = F.lip || '#8a4238', cor = y => [[-mwm, cy - sm + y], [mwm, cy - sm + y]];
      const upper = [[-mwm, cy - sm], [-mwm * 0.55, cy + 0.0042 * lipT], [-0.0052, cy + 0.0066 * lipT], [0, cy + 0.0052 * lipT], [0.0052, cy + 0.0066 * lipT], [mwm * 0.55, cy + 0.0042 * lipT], [mwm, cy - sm]], lower = curve([-mwm * 0.92, cy - sm * 0.8], [0, cy - (F.lowLip ? 0.0125 : 0.0098) * lipT], [mwm * 0.92, cy - sm * 0.8]);
      poly(upper.concat(curve([mwm, cy - sm], [0, cy + 0.0006], [-mwm, cy - sm])).map(([x, y]) => P(x, y)), lipC, 0.5); poly(lower.concat(curve([mwm * 0.92, cy - sm * 0.8], [0, cy + 0.0005], [-mwm * 0.92, cy - sm * 0.8])).map(([x, y]) => P(x, y)), lipC, 0.34);
      blob(0, cy - 0.0052 * lipT, 6, '#ffd9c2', 0.2, 0.5); stroke(curve([-mwm, cy - sm], [0, cy + 0.0009], [mwm, cy - sm]), '#2c110c', 1.25 + 0.75 * BD, 0.92); for (const s of [-1, 1]) { blob(s * (mwm + 0.0012), cy - sm, 2.6, dark, 0.5); } }
    // -- the eyes --
    for (const s of [-1, 1]) { const ey = HEAD.eye, inn = [s * (ex0 - eyeA), ey - 0.0006 - tilt * 0.5], outc = [s * (ex0 + eyeA), ey + 0.0008 + tilt], lidDrop = (F.lid || 0) * 0.0007, upC = [s * (ex0 - eyeA * 0.12), ey + eyeB * 2.05 - lidDrop], loC = [s * (ex0 + eyeA * 0.1), ey - eyeB * 1.5];
      const upper = curve(inn, upC, outc), lower = curve(outc, loC, inn), almond = upper.concat(lower).map(([x, y]) => P(x, y)), cxp = X(s * ex0, ey), cyp = Yy(ey + 0.0003), ri = Math.min(0.0066, eyeB * 1.12) * 1000 * mm;
      g.save(); path(almond); g.closePath(); g.clip(); g.fillStyle = BD > 0.5 ? '#ebe5d6' : '#d0c9b9'; g.fillRect(cxp - 30 * mm, cyp - 20 * mm, 60 * mm, 40 * mm);
      { const gr = g.createRadialGradient(cxp, cyp, ri * 0.2, cxp, cyp, ri); gr.addColorStop(0, css(new THREE.Color(o.eye || '#4a5f6e').getHex(), 1.25)); gr.addColorStop(0.75, o.eye || '#4a5f6e'); gr.addColorStop(1, css(new THREE.Color(o.eye || '#4a5f6e').getHex(), 0.45)); g.fillStyle = gr; g.beginPath(); g.arc(cxp, cyp, ri, 0, 7); g.fill(); }
      g.fillStyle = '#0c0907'; g.beginPath(); g.arc(cxp, cyp, ri * 0.46, 0, 7); g.fill();
      band(cxp - 30 * mm, Yy(ey + eyeB * 2.1), 60 * mm, Yy(ey + 0.0005) - Yy(ey + eyeB * 2.1), `rgba(30,14,10,${0.5 - 0.22 * BD})`, 'rgba(30,14,10,0)');   // the lid's shade across the top of the eye
      g.fillStyle = `rgba(255,255,255,${0.5 + 0.4 * BD})`; g.beginPath(); g.arc(cxp - ri * 0.34, cyp - ri * 0.3, ri * (0.13 + 0.07 * BD), 0, 7); g.fill(); g.restore();
      stroke(upper.concat([[s * (ex0 + eyeA + 0.0022), ey + 0.0018 + tilt * 1.3]]), '#1c100a', (F.lash ? 2.0 : 1.6) + 0.7 * BD, 1); stroke(lower, css(S, 0.5), 0.9, 0.6);   // the upper lid's dark edge runs a little past the corner
      stroke(curve([s * (ex0 - eyeA * 0.9), ey + eyeB * 1.55 + 0.0012], [s * ex0, ey + eyeB * 2.05 + 0.0031 - lidDrop * 0.4], [s * (ex0 + eyeA * 1.05), ey + eyeB * 1.2 + 0.002 + tilt]), css(S, 0.5), 1.0, 0.62);   // the fold above the lid
      stroke(curve([s * (ex0 - eyeA * 0.75), ey - eyeB * 1.5 - 0.0022], [s * ex0, ey - eyeB * 1.6 - 0.0042], [s * (ex0 + eyeA * 0.8), ey - eyeB * 1.2 - 0.002]), css(S, 0.6), F.bags ? 1.7 : 0.9, F.bags ? 0.6 : 0.3);
      if (F.crow) for (const dy of [-1, 0.2, 1.4]) stroke([[s * (ex0 + eyeA + 0.003), ey + dy * 0.0012], [s * (ex0 + eyeA + 0.0095), ey + dy * 0.003 - 0.0005]], css(S, 0.6), 0.7, 0.5);
      // the brow: a tapering shape lying on the ridge, low over the eye, with the grain of the hairs in it
      { const bc = css(F.browC ?? HR2, 0.92), y0 = HEAD.brow + 0.0012, x0 = 0.0092, x1 = 0.0498 + (F.browLong || 0) * 0.0009, top = [], bot = [], n = 12;
        for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, mid = y0 + 0.0014 * BD - (0.0012 + bk * (0.00075 + 0.0005 * BD)) * (1 - t) + bk * (0.0003 + 0.0003 * BD) * t + (0.0022 + Math.min(1.2 + 2.2 * BD, F.arch || 0) * (0.0008 + 0.0003 * BD)) * Math.sin(Math.PI * Math.min(1, t * 1.25)) * (1 - t * 0.3) - 0.004 * Math.max(0, t - 0.72) / 0.28, th = (0.0031 * (1 - t * 0.72) + 0.0004) * bt * (0.55 + 0.45 * Math.min(1, t * 6)); top.push([s * x, mid + th]); bot.push([s * x, mid - th]); }
        poly(top.concat(bot.reverse()).map(([x, y]) => P(x, y)), bc, 0.92); bot.reverse();
        for (let i = 0; i < 26; i++) { const t = rr(), k = Math.min(n - 1, (t * n) | 0), a = bot[k], b = top[Math.min(n, k + 1)], u = rr(); stroke([[a[0], a[1] + (b[1] - a[1]) * u * 0.6], [a[0] + s * 0.0034, a[1] + (b[1] - a[1]) * (u * 0.6 + 0.55)]], rr() < 0.5 ? css(F.browC ?? HR2, 0.6) : css(F.browC ?? HR2, 1.35), 0.5, 0.5); } }
      if (F.sideburn) poly([[XD(s * 77), Yy(0.115)], [XD(s * 86), Yy(0.115)], [XD(s * 85.5), Yy(0.112 - F.sideburn * 0.1)], [XD(s * 81), Yy(0.112 - F.sideburn * 0.1)]], css(HR2), 0.4);
    }
    // -- hair: cropped close at the sides and back, its edge soft where the clippers went; kept longer above --
    { const top = [], n = 72; for (let i = 0; i <= n; i++) { const d = -180 + 360 * i / n; top.push([XD(d), Yy(H_HAIR(Math.abs(d)) + 0.0035)]); }
      const shape = [[0, 0]].concat(top, [[w, 0]]); for (let k = 0; k < 7; k++) poly([[0, 0]].concat(top.map(([x, y]) => [x, y - k * 1.5 * mm]), [[w, 0]]), css(HR2), 0.3);   // seven thin coats, each begun a little higher: the edge is soft, as clippers leave it
      g.save(); path(shape); g.closePath(); g.clip(); for (let i = 0; i < 150; i++) { const x = rr() * w, y = rr() * Yy(0.1), l = (4 + rr() * 9) * mm; g.globalAlpha = 0.16 + rr() * 0.2; g.strokeStyle = rr() < 0.5 ? css(HR2, 1.55) : css(HR2, 0.6); g.lineWidth = (0.8 + rr() * 1.4) * mm; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rr() - 0.5) * 3 * mm, y + l); g.stroke(); } g.globalAlpha = 1; band(0, 0, w, Yy(0.15), 'rgba(255,240,210,.1)', 'rgba(0,0,0,.12)'); g.restore(); }
    // -- what marks this man out --
    if (F.sunburn) { blob(0, 0.07, 22, '#c0392b', 0.2 * F.sunburn); for (const s of [-1, 1]) blob(s * 0.04, 0.074, 20, '#c0392b', 0.17 * F.sunburn); blob(0, 0.14, 26, '#c0392b', 0.08 * F.sunburn); }
    if (F.crook) { blob(F.crook * 0.005, 0.088, 6, dark, 0.3); stroke(curve([-F.crook * 0.0015, 0.104], [F.crook * 0.003, 0.09], [-F.crook * 0.001, 0.074]), lite, 2.6, 0.3); }
    if (o.moustache) { const T = F.tash || 'full', hc = css(HR2, 0.85); if (T === 'pencil') stroke(curve([-0.015, 0.0425], [0, 0.0475], [0.015, 0.0425]), hc, 2.2, 0.95); else { const dr = T === 'chevron' ? 0.007 : 0.003, th = T === 'chevron' ? 0.0052 : 0.0042;
        poly(curve([-0.02, 0.0415 - dr], [0, 0.052], [0.02, 0.0415 - dr]).concat(curve([0.021, 0.0415 - dr - th], [0, 0.052 - th * 1.5], [-0.021, 0.0415 - dr - th])).map(([x, y]) => P(x, y)), hc, 0.95); for (let i = 0; i < 26; i++) { const x = (rr() - 0.5) * 0.036; stroke([[x, 0.0495 - Math.abs(x) * 0.36], [x + Math.sign(x) * 0.0016, 0.0445 - Math.abs(x) * 0.42]], css(HR2, rr() < 0.5 ? 1.5 : 0.6), 0.6, 0.5); } } }
    if (F.old) { for (const y of [0.141, 0.151]) stroke(curve([-0.032, y], [0, y + 0.0022], [0.032, y]), css(S, 0.58), 0.9, 0.45); for (const s of [-1, 1]) stroke([[s * 0.0045, 0.121], [s * 0.0052, 0.129]], css(S, 0.55), 1, 0.5); }
    if (F.scar === 'brow') { const q = F.scarSide || 1; stroke([[q * (ex0 + 0.004), HEAD.brow + 0.008], [q * (ex0 + 0.008), HEAD.brow - 0.004]], css(S, 1.4), 2, 0.95); stroke([[q * (ex0 + 0.004), HEAD.brow + 0.008], [q * (ex0 + 0.008), HEAD.brow - 0.004]], css(S, 0.6), 0.7, 0.5); }
    else if (F.scar === 'lip') { const q = F.scarSide || 1; stroke([[q * 0.007, 0.0345], [q * 0.0105, 0.047]], css(S, 1.42), 1.7, 0.9); }
    else if (F.scar) { const q = F.scarSide || 1; stroke(curve([q * 0.033, 0.086], [q * 0.045, 0.066], [q * 0.04, 0.05]), css(S, 1.42), 2, 0.9); stroke(curve([q * 0.0335, 0.086], [q * 0.0455, 0.066], [q * 0.0405, 0.05]), css(S, 0.62), 0.6, 0.45); }
    if (F.mole) { const [mx2, my2] = Array.isArray(F.mole) ? F.mole : [-30, 0.27], x = mx2 * 0.00105, y = -0.012 + my2 * 0.19; g.fillStyle = css(S, 0.42); g.beginPath(); g.arc(X(x, y), Yy(y), 1.25 * mm, 0, 7); g.fill(); }
    // -- the shade of what he wears on his head --
    if (helm) { const rim = [], n = 60; for (let i = 0; i <= n; i++) { const d = -180 + 360 * i / n; rim.push([XD(d), Yy(helmetRim(d) + 0.004)]); } poly([[0, 0]].concat(rim, [[w, 0]]), '#000', 0.6 - 0.2 * BD); g.save(); path([[0, h]].concat(rim, [[w, h]])); g.closePath(); g.clip(); for (let k = 1; k <= 4; k++) { g.globalAlpha = 0.1 - 0.05 * BD; g.strokeStyle = '#120a06'; g.lineWidth = k * 5.2 * mm; path(rim); g.stroke(); } g.globalAlpha = 1; g.restore(); }
    else if (o.cap) band(0, Yy(0.15), w, Yy(0.118) - Yy(0.15), 'rgba(0,0,0,.6)', 'rgba(0,0,0,0)');
  };
  if (HEAD_STYLE === 'painted') region(A.head, UNI.skin, (w, h) => face(w, h, false), 18); else region(A.head, UNI.skin, face2, 14);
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
  else region(A.helmet, UNI.helmet, (w, h) => {   // the steel pot: v runs from its underside (the bottom strip) up over the rim to the crown; the front is the middle of the strip
    const H = UNI.helmet, rim = h * 0.91; band(0, 0, w, h, 'rgba(225,232,190,.3)', 'rgba(0,0,0,.3)'); soft(w * 0.42, h * 0.3, 54, '#eef2d2', 0.2, 0.7); soft(w * 0.8, h * 0.6, 50, '#000', 0.22);
    for (let i = 0; i < 60; i++) { const x = rr() * w, y = rr() * rim, l = 8 + rr() * 22; line([[x, y], [x + l, y + (rr() - 0.5) * 8]], rr() < 0.5 ? css(H, 1.22) : css(H, 0.78), 3 + rr() * 6, 0.07 + rr() * 0.06); }   // brushed on, not sprayed
    for (let i = 0; i < 9; i++) { const x = rr() * w, y = 16 + rr() * (rim - 40), a = rr() * 6, l = 5 + rr() * 9; line([[x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l]], css(H, 1.75), 1.4 + rr() * 1.6, 0.5); line([[x + 1, y + 1.5], [x + 1 + Math.cos(a) * l, y + 1.5 + Math.sin(a) * l]], css(H, 0.5), 1, 0.4); }   // a few chips and scuffs
    band(0, rim - 22, w, 22, 'rgba(0,0,0,0)', 'rgba(0,0,0,.3)'); g.fillStyle = css(H, 0.24); g.fillRect(0, rim, w, h - rim); line([[0, rim - 1.5], [w, rim - 1.5]], css(H, 1.7), 2, 0.55);   // the rim: worn bright along its edge, black beneath
    { const x0 = w * 0.5 - 44, x1 = w * 0.5 + 44, y = rim - 9; g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x0 - 1, y - 4, x1 - x0 + 2, 11); g.fillStyle = css(0x4a301d); g.fillRect(x0, y - 4, x1 - x0, 6.5); line([[x0, y - 3.4], [x1, y - 3.4]], css(0x74512f), 1, 0.6); g.fillStyle = css(0x2a2c22); g.fillRect(w * 0.5 + 16, y - 6, 7, 10); }   // the liner's leather strap, worn up over the peak
    for (const x of [w * 0.25, w * 0.75]) { g.fillStyle = css(0x23251c); g.beginPath(); g.arc(x, rim - 9, 2.6, 0, 7); g.fill(); }
  }, 22);
  region(A.pack, UNI.pack, (w, h) => { const P = UNI.pack; for (let k = 0; k < 4; k++) { const x = k * w / 4, q = w / 4; band(x, 0, q, h, 'rgba(255,250,210,.16)', 'rgba(0,0,0,.25)'); g.fillStyle = css(P, 1.16); g.fillRect(x, 0, q, h * 0.44); seam([[x, h * 0.44], [x + q, h * 0.44]], P, 2.4); for (const sx of [0.3, 0.7]) { g.fillStyle = css(UNI.web, 0.95); g.fillRect(x + q * sx - 3, 0, 6, h * 0.62); g.fillStyle = css(0x3a3d30); g.fillRect(x + q * sx - 4.5, h * 0.5, 9, 8); } line([[x, 0], [x, h]], css(P, 0.45), 2.4); } });
  if (o.cap) region(A.pouch, 0x3a2416, (w, h) => { band(0, 0, w, h, 'rgba(255,220,170,.3)', 'rgba(0,0,0,.25)'); }, 3); else region(A.pouch, UNI.web, (w, h) => { const W = UNI.web; for (let k = 0; k < 4; k++) { const x = k * w / 4, q = w / 4; band(x, 0, q, h, 'rgba(255,255,255,.14)', 'rgba(0,0,0,.26)'); g.fillStyle = css(W, 1.12); g.fillRect(x, 0, q, h * 0.4); line([[x, h * 0.4], [x + q / 2, h * 0.47], [x + q, h * 0.4]], css(W, 0.45), 2); g.fillStyle = css(0x3a3d30); g.beginPath(); g.arc(x + q / 2, h * 0.34, 2.2, 0, 7); g.fill(); line([[x, 0], [x, h]], css(W, 0.5), 2); } }, 6);
  region(A.canteen, UNI.canteen, (w, h) => { const Cn = UNI.canteen; band(0, 0, w, h, 'rgba(255,250,210,.2)', 'rgba(0,0,0,.3)'); g.fillStyle = css(0x2b2d24); g.fillRect(0, 0, w, 14); for (const x of [w * 0.25, w * 0.5, w * 0.75]) { line([[x - 10, 30], [x + 10, h - 20]], css(Cn, 0.5), 1.6, 0.6); line([[x + 10, 30], [x - 10, h - 20]], css(Cn, 0.5), 1.6, 0.6); } seam([[0, h * 0.6], [w, h * 0.6]], Cn, 2); }, 6);
  Object.assign(UNI, keep);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; return { tex, A, AT, cv };
}
let trooperSkin = null, trooperSheet = null, trooper = null;
// The rebuilt soldier (24 Dec, Troy: "it's just like painted on top of like a shape"): the same skeleton, sheets and face, with the cloth, kit, helmet and head made as
// shapes where the first figure painted them. It is built beside the first one in the look test and the test page only, so the two can be stood side by side; `?fig2` puts every
// helmeted man in it.
// The blocky figure (24 Dec, later the same day; Troy, of a store pack of low-poly soldiers: "This is exactly the style I want. We can't just make it ourselves?"). Our own figure
// in that manner, none of the pack's: the rebuilt soldier with every round part cut to a few flat sides, each face lit as one plane, a sheet of flat colour, and a bigger head.
// `?smooth` gives the rebuilt figure as it was first shown (round, with the calm painted sheet).
const FIG3 = !new URLSearchParams(location.search).has('smooth'), FIG_HEAD = 1.16;
const FIG2 = (LOOK || TEST) && !new URLSearchParams(location.search).has('nofig2'), FIG2ALL = FIG2;   // (`?nofig2` leaves it out: the pose and picture checks use that to show today's figure is untouched, because building anything extra moves the game's dice)
// A man's figure is put together triangle by triangle, three points each, so a point where several triangles meet was stored once for each of them: about 13,000 points
// for a figure that has under 3,000 different ones. The graphics chip moved every one of them by its bones and by the man's shape sliders, twice a frame (once for the
// picture, once for his shadow), for every man in view: this is what made a group of men close to you so dear (Troy, 23 Dec: "as soon as I got near the men who are
// marching... the frame rate tanks"). weldFigure keeps each different point once and has the triangles share it. Only points that are the same in every respect (place,
// normal, paint, bones, every slider, bit for bit) are joined, so the triangles drawn are exactly the ones drawn before. `?test&soup` builds the figure the old way, to compare.
const SOUP = TEST && new URLSearchParams(location.search).has('soup');
function weldFigure(g) {
  const names = Object.keys(g.attributes), A = names.map(k => g.attributes[k]), M = g.morphAttributes.position || [], n = A[0].count;
  const bits = a => new Uint32Array(a.array.buffer, a.array.byteOffset, a.array.byteLength >> 2), words = a => a.array instanceof Float32Array ? bits(a) : a.array;
  const cols = [...A, ...M].map(a => [words(a), a.itemSize]), seen = new Map(), index = new Uint16Array(n), keep = [];
  for (let i = 0; i < n; i++) { let k = ''; for (const [w, sz] of cols) for (let c = 0; c < sz; c++) k += w[i * sz + c] + ','; let j = seen.get(k); if (j === undefined) { j = keep.length; seen.set(k, j); keep.push(i); } index[i] = j; }
  if (keep.length > 65535) return;   // (never: a figure has under 3,000)
  const pick = a => { const out = new a.array.constructor(keep.length * a.itemSize); keep.forEach((i, j) => { for (let c = 0; c < a.itemSize; c++) out[j * a.itemSize + c] = a.array[i * a.itemSize + c]; }); const b = new THREE.BufferAttribute(out, a.itemSize, a.normalized); return b; };
  names.forEach((k, q) => g.setAttribute(k, pick(A[q]))); if (M.length) g.morphAttributes.position = M.map(pick); g.setIndex(new THREE.BufferAttribute(index, 1)); stats.trooperPoints = keep.length;
}
// Cloth that catches the light (Troy, 22 Dec: "detailed and sharp"; the cloth had no folds that catch light). The uniform's painted folds, seams, pocket edges and weave are
// turned into relief: wherever the paint is lighter or darker than the cloth around it, the surface stands up or sinks a little, so the sun picks out the same folds the brush drew.
// Only fine detail counts (each spot against the average round it), so a dark belt on a pale jacket is not a step. Faces and hands are on their own sheet and stay smooth.
const CLOTH_RELIEF = 2.6;
function clothRelief(cv, n) {   // kept as one number a point (a sheet a quarter the weight of a coloured one): thirty uniforms' worth of full-colour relief was more than a small machine had room for
  const a = document.createElement('canvas'); a.width = a.height = n; const g = a.getContext('2d', { willReadFrequently: true }); g.drawImage(cv, 0, 0, n, n); const p = g.getImageData(0, 0, n, n).data;
  const s = document.createElement('canvas'), m = n >> 4; s.width = s.height = m; s.getContext('2d').drawImage(cv, 0, 0, m, m); g.clearRect(0, 0, n, n); g.drawImage(s, 0, 0, n, n); const q = g.getImageData(0, 0, n, n).data, out = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0, i = y * n * 4, o = (n - 1 - y) * n; x < n; x++, i += 4, o++) { const h = 128 + ((p[i] * 0.3 + p[i + 1] * 0.59 + p[i + 2] * 0.11) - (q[i] * 0.3 + q[i + 1] * 0.59 + q[i + 2] * 0.11)) * 1.7; out[o] = h < 0 ? 0 : h > 255 ? 255 : h; }
  a.width = a.height = s.width = s.height = 1;
  const t = new THREE.DataTexture(out, n, n, THREE.RedFormat, THREE.UnsignedByteType); t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// a cigarette, made to ride on a man's right hand bone: a paper tube with an ember at the far end (hidden until it is lit)
let CIG_AT = null, CIG_GEO = null, CIG_MAT = null; const HAND_AT = {};
// a thing held in the fist, made to ride on that hand's bone: build(g, k) adds its parts to the group g, measured in metres times k, standing upright with its top toward the thumb
function heldMake(side, build) { const H = HAND_AT[side]; if (!H) return null; const g = new THREE.Group(), X = new THREE.Vector3().crossVectors(H.Y, H.Z).normalize(), Z = new THREE.Vector3().crossVectors(X, H.Y).normalize(); g.position.copy(H.o); g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, H.Y, Z)); build(g, H.k); g.visible = false; return g; }
let HELD_BOX = null, LIGHTER_GLOW = null; const heldMat = {}, heldBox = (g, k, w, h, d, col, x = 0, y = 0, z = 0) => { HELD_BOX = HELD_BOX || new THREE.BoxGeometry(1, 1, 1); const m = new THREE.Mesh(HELD_BOX, heldMat[col] || (heldMat[col] = new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, metalness: col === 0x34353a ? 0.5 : 0 }))); m.scale.set(w * k, h * k, d * k); m.position.set(x * k, y * k, z * k); g.add(m); return m; };
// a wartime lighter: a plain dark steel case with its lid thrown back and a flame standing on the wick (the flame is its own part, shown only while it burns). Drawn bold, like the cigarette
function lighterMake() { return heldMake('Left', (g, k) => { heldBox(g, k, 0.05, 0.062, 0.02, 0x34353a, 0, 0.004); heldBox(g, k, 0.05, 0.03, 0.02, 0x34353a, 0.038, 0.052).rotation.z = -1.25; heldBox(g, k, 0.012, 0.016, 0.012, 0x6b6558, -0.006, 0.042);
  const f = new THREE.Mesh(new THREE.ConeGeometry(0.014 * k, 0.062 * k, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(7.0, 3.4, 0.6), fog: false })); f.position.set(-0.006 * k, 0.082 * k, 0); f.visible = false; g.add(f); g.flame = f;
  if (typeof glowTex === 'function') { const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: LIGHTER_GLOW || (LIGHTER_GLOW = glowTex([[0, 'rgba(255,214,140,.9)'], [0.35, 'rgba(255,170,80,.32)'], [1, 'rgba(255,140,60,0)']])), color: new THREE.Color(2.2, 1.6, 1.0), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); h.scale.setScalar(0.3 * k); h.position.y = 0.2; f.add(h); } }); }   /* the flame carries a soft glow, which is what you see of it from any distance */
// a pack of cigarettes: a soft paper pack, cream with a plain band, the top torn open and the ends of a few showing (no maker's mark: ours is nobody's brand)
function packMake() { return heldMake('Left', (g, k) => { heldBox(g, k, 0.064, 0.09, 0.028, 0xe7dfc8, 0, 0.03); heldBox(g, k, 0.065, 0.024, 0.029, 0x7d2f25, 0, 0.036); for (const x of [-0.016, 0, 0.016]) heldBox(g, k, 0.012, 0.014, 0.012, 0xf1ecdf, x, 0.08); }); }
// what is left when he is done: a butt on the ground where he trod it out. A few dozen at most lie about; the oldest is picked up for the newest
const BUTTS = []; let buttN = 0;
function buttDrop(x, y, z, yaw) { let b = BUTTS[buttN % 32]; if (!b) { CIG_GEO = CIG_GEO || new THREE.CylinderGeometry(1, 1, 1, 6); CIG_MAT = CIG_MAT || new THREE.MeshStandardMaterial({ color: 0xf1ecdf, roughness: 0.92 }); b = BUTTS[buttN % 32] = new THREE.Mesh(CIG_GEO, CIG_MAT); b.scale.set(0.0068, 0.03, 0.0068); b.rotation.z = Math.PI / 2; scene.add(b); } buttN++; b.position.set(x, y + 0.008, z); b.rotation.y = yaw; b.visible = true; }
function cigMake() { if (!CIG_AT) return null; const [a, b] = CIG_AT, d = b.clone().sub(a), L = d.length(), r = L / 0.092 * 0.0068,   /* a good deal thicker and longer than life: a true-size cigarette could not be seen at all from a few paces (Troy: "there's no cigarette"), and everything on these men is drawn bold */ g = new THREE.Group(); CIG_GEO = CIG_GEO || new THREE.CylinderGeometry(1, 1, 1, 6); CIG_MAT = CIG_MAT || new THREE.MeshStandardMaterial({ color: 0xf1ecdf, roughness: 0.92 });
  const paper = new THREE.Mesh(CIG_GEO, CIG_MAT); paper.scale.set(r, L, r); const ember = new THREE.Mesh(CIG_GEO, new THREE.MeshBasicMaterial({ color: new THREE.Color(5.2, 1.5, 0.3), fog: false })); ember.scale.set(r * 1.12, L * 0.1, r * 1.12); ember.position.y = L * 0.5; ember.visible = false;
  g.add(paper, ember); g.position.copy(a).add(b).multiplyScalar(0.5); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.ember = ember; return g; }
const GRIP_BEND = [1.2, 2.6, 3.6], GRIP_THUMB = [1.5, 0.45];   // a hand closed round a handle about three centimetres through: how far each finger joint has turned by then, and the thumb's bend and swing
// A painted sheet is handed to the graphics chip as soon as it is made, and the canvas it was painted on is then let go. Kept, the canvases were a second copy of every man's
// paint (about 145 MB on a phone, 465 MB on a computer), and each sheet was only sent the first time its man came into view, a small hitch for each new face. If the graphics
// chip ever loses everything (a phone coming back from another app can do this), there is nothing left to send again, so the page loads afresh (see the renderer).
let SHED = 0;
function shedSheet(tex) { const c = tex && tex.image; if (!c || !c.getContext || c.width <= 1) return; renderer.initTexture(tex); c.width = c.height = 1; SHED++; }
const trooperMat = (tex, cv, relief = 1, facets = false) => {
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.86, metalness: 0, envMapIntensity: 0.62, alphaTest: 0.5, flatShading: facets });   /* (facets: every face is lit as one flat plane, for the blocky figure) */ if (cv && CLOTH_RELIEF && relief > 0) { mat.bumpMap = clothRelief(cv, LOW ? 512 : 1024); mat.bumpScale = CLOTH_RELIEF * relief; }   // less light poured in from all round, so the carved brow, nose and jaw throw shade of their own
  mat.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n float rimL = pow(1.0 - max(dot(normalize(vViewPosition), normal), 0.0), 3.0); totalEmissiveRadiance += vec3(0.8, 0.84, 0.92) * rimL * 0.12 + diffuseColor.rgb * 0.028;');
    if (facets) {   /* a tone to every facet (24 Dec; Troy, of a picture of low-poly soldiers: "How could we get this look for uniforms?"): each flat face of the cloth is a shade lighter or darker than its neighbours, as if cut from the same cloth at a different angle. Each point of the figure carries a number; a face takes the number of one of its corners, whole, so the shade is fixed to the man and does not move with him or with the light */
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float tone;\nflat varying float vTone;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvTone = tone;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vTone;').replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.rgb *= 0.992 + 0.016 * vTone;'); } };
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
  const { tex, A, AT, cv: sheet0 } = paintTrooper();
  const pos = [], nor = [], uvs = [], si = [], sw = []; const grips = [];
  // a frame on a bone: origin at the joint, y toward the next joint, z as near to `hint` as it can be
  const frame = (a, b, hint = back) => { const o = J(a), Y = (typeof b === 'string' ? J(b) : b).clone().sub(o), L = Y.length() / U; Y.normalize(); const Z = hint.clone().addScaledVector(Y, -hint.dot(Y)).normalize(), X = new THREE.Vector3().crossVectors(Y, Z); return { o, X, Y, Z, L, bone: bi[a] }; };
  // The build of the figure. Everything hung on a bone is laid out across it (x) and through it (z) in the heavy-set measure the figure was first drawn in; `lean` then
  // draws a part in toward its bone, so the man is lean and long-limbed, and his pockets, pouches, pack and straps come in with him. [across, through]
  const LEAN = { torso: [0.8, 0.86], arm: [0.76, 0.76], thigh: [0.84, 0.84], shin: [0.88, 0.88], boot: [0.93, 0.96] }, lean = (f, k) => { const b = BULK[k] || 1; f.sx = LEAN[k][0] * b; f.sz = LEAN[k][1] * b; return f; };
  const at = (f, x, y, z) => f.o.clone().addScaledVector(f.X, x * U * (f.sx || 1)).addScaledVector(f.Y, y * U * (f.sy || 1)).addScaledVector(f.Z, z * U * (f.sz || 1));
  const tA = new THREE.Vector3(), tB = new THREE.Vector3(), tN = new THREE.Vector3();
  // A smooth tube through rings {f, y, w, d, v, ox, oz, b2, k2}: rounded, weighted to bend at the joints, and wrapped in region R of the painted skin
  function tube(rings, R, { n = 12, caps = [true, true], turn = 0, down = false, mirror = false, ang = null, us = null } = {}) {   // (ang: the angle each point of a ring stands at, where they are not evenly spaced; us: how far across the painted sheet each of them is)
    if (ang) n = ang.length; else if (FACET < 1 && n > 4) n = Math.max(6, Math.round(n * FACET));   // the blocky figure: a limb is a six- or eight-sided bar, not a round
    const P = rings.map(r => { const c = at(r.f, r.ox || 0, r.y, r.oz || 0), ring = []; for (let k = 0; k < n; k++) { const a = ang ? ang[k] : turn + k / n * 6.2832, gk = r.g ? r.g(a) : 1; ring.push(at(r.f, (r.ox || 0) + Math.sin(a) * r.w * gk, r.y + (r.t ? r.t(a) : 0), (r.oz || 0) + Math.cos(a) * r.d * gk)); }   /* g(a): a ring can stand out or draw in at any point of its circle (a fold, a jaw, a brim); t(a): and ride higher or lower there */ return { c, ring, r, nrm: [] }; });
    P.forEach((p, ri) => { const a = P[Math.max(0, ri - 1)], b = P[Math.min(P.length - 1, ri + 1)]; for (let k = 0; k < n; k++) { tA.subVectors(p.ring[(k + 1) % n], p.ring[(k + n - 1) % n]); tB.subVectors(b.ring[k], a.ring[k]); tN.crossVectors(tA, tB).normalize(); if (tN.dot(tA.subVectors(p.ring[k], p.c)) < 0) tN.negate(); if (p.r.under) tN.negate();   /* a ring of an underside (beneath a helmet's rim) faces in and down, not out */ p.nrm.push(tN.clone()); } });
    const vert = (p, k, kk, nOverride) => { const q = p.ring[k % n], nn = nOverride || p.nrm[k % n], r = p.r, u0 = us ? (kk >= n ? us[n] ?? 1 : Number.isInteger(kk) ? us[kk] : us.mid ?? 0.5) : kk / n, u = mirror ? 1 - u0 : u0, v = r.v, px = R[0] + clamp(u, 0.004, 0.996) * R[2], py = R[1] + clamp(down ? v : 1 - v, 0.004, 0.996) * R[3]; const pw = r.wk ? r.wk(q) : null, k2 = pw ? pw[1] : r.k2 || 0; pos.push(q.x, q.y, q.z); nor.push(nn.x, nn.y, nn.z); uvs.push(px / AT, 1 - py / AT); si.push(r.f.bone, pw ? pw[0] : r.b2 ?? r.f.bone, 0, 0); sw.push(1 - k2, k2, 0, 0); };
    const triOut = (list, out) => { const [a, b, c] = list.map(([p, k]) => p.ring ? p.ring[k % n] : p); tA.subVectors(b, a); tB.subVectors(c, a); return tN.crossVectors(tA, tB).dot(out) < 0; };
    for (let ri = 0; ri < P.length - 1; ri++) for (let k = 0; k < n; k++) { const a = P[ri], b = P[ri + 1], flip = triOut([[a, k], [a, k + 1], [b, k]], a.nrm[k]); const q = flip ? [[a, k], [b, k], [a, k + 1], [a, k + 1], [b, k], [b, k + 1]] : [[a, k], [a, k + 1], [b, k], [a, k + 1], [b, k + 1], [b, k]]; for (const [p, kk] of q) vert(p, kk, kk); }
    caps.forEach((on, e) => { if (!on) return; const p = e ? P[P.length - 1] : P[0], out = p.r.f.Y.clone().multiplyScalar(e ? 1 : -1), cc = { ring: [p.c], r: p.r, nrm: [out] }; for (let k = 0; k < n; k++) { tA.subVectors(p.ring[k], p.c); tB.subVectors(p.ring[(k + 1) % n], p.c); const flip = tN.crossVectors(tA, tB).dot(out) < 0, mid = n / 2; const order = flip ? [[cc, 0, mid], [p, k + 1, k + 1], [p, k, k]] : [[cc, 0, mid], [p, k, k], [p, k + 1, k + 1]]; for (const [pp, k1, k2] of order) vert(pp === cc ? { ring: [p.c], r: p.r, nrm: [out] } : pp, pp === cc ? 0 : k1, k2, out.clone().lerp(pp === cc ? out : p.nrm[k1 % n], pp === cc ? 0 : 0.5).normalize()); } });
  }
  const block = (f, x, y, z, w, h, d, R, o = {}) => tube([{ f, y: y - h / 2, w: w / 2 * 1.414, d: d / 2 * 1.414, v: 0, ox: x, oz: z }, { f, y: y + h / 2, w: w / 2 * 1.414 * (o.taper ?? 1), d: d / 2 * 1.414 * (o.taper ?? 1), v: 1, ox: x + (o.sx || 0), oz: z + (o.sz || 0) }], R, { n: 4, turn: Math.PI / 4 });
  // A strap with thickness: a flat band laid along a path of points on the body. Each point says where it is, which way is out from the body there, and the bones it moves
  // with. The band has a top and two edges, each lit as its own face, so a strap reads as a thing lying on the cloth and throws its own small shade.
  function ribbon(path, wd, th, R, { sink = 0.3, lift = 0, vTop = 0.2, vSide = 0.92, uAt = null } = {}) {   // (uAt: one place across the painted piece for the whole strap, where it is to be a single colour picked off that piece)
    const hw = wd / 2 * U, t = th * U, S = path.map((q, i) => { const a = path[Math.max(0, i - 1)].p, b = path[Math.min(path.length - 1, i + 1)].p, T = b.clone().sub(a).normalize(), N = q.n.clone().addScaledVector(T, -q.n.dot(T)).normalize(), X = new THREE.Vector3().crossVectors(T, N), o = q.p.clone().addScaledVector(N, t * (lift - sink) + (q.lift || 0) * U), h = t * (1 + sink);
      return { q, X, N, c: [o.clone().addScaledVector(X, -hw), o.clone().addScaledVector(X, -hw * 0.84).addScaledVector(N, h), o.clone().addScaledVector(X, hw * 0.84).addScaledVector(N, h), o.clone().addScaledVector(X, hw)] }; });
    const put = (s2, k, n2, u, v) => { const p2 = s2.c[k], q = s2.q; pos.push(p2.x, p2.y, p2.z); nor.push(n2.x, n2.y, n2.z); uvs.push((R[0] + (uAt ?? u) * R[2]) / AT, 1 - (R[1] + v * R[3]) / AT); si.push(q.bone, q.b2 ?? q.bone, 0, 0); sw.push(1 - (q.k2 || 0), q.k2 || 0, 0, 0); };
    for (let i = 0; i < S.length - 1; i++) { const a = S[i], b = S[i + 1];
      for (const [k0, k1, side] of [[0, 1, -1], [1, 2, 0], [2, 3, 1]]) { const na = side ? a.X.clone().multiplyScalar(side).addScaledVector(a.N, 0.3).normalize() : a.N, nb = side ? b.X.clone().multiplyScalar(side).addScaledVector(b.N, 0.3).normalize() : b.N, u0 = side ? 0.5 : 0.2, u1 = side ? 0.5 : 0.8, vv = side ? vSide : vTop;
        const quad = [[a, k0, na, u0], [a, k1, na, u1], [b, k0, nb, u0], [b, k1, nb, u1]]; tA.subVectors(a.c[k1], a.c[k0]); tB.subVectors(b.c[k0], a.c[k0]); const flip = tN.crossVectors(tA, tB).dot(na) < 0;
        for (const j of flip ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2]) { const [s2, k, n2, u] = quad[j]; put(s2, k, n2, u, vv); } } }
  }
  // A raised panel lying on the round of the body (a pocket, a flap): between angles a0..a1 and heights y0..y1 of a frame, standing t proud with a
  // bevelled edge, painted with region R (or the part `sub` of it: left, top, width, height as fractions). wd(y) gives the body's half-widths there.
  const gA = new THREE.Vector3(), gB = new THREE.Vector3();
  function panel(f, wd, a0, a1, y0, y1, t, R, { wk = null, sub = [0, 0, 1, 1], edge = 0.15, down = false, cols = 1 } = {}) {   // (cols: how many flat faces the panel is bent into round the limb; a broad panel left as one face would cut through the limb it lies on)
    const fr = [0, edge, 1 - edge, 1], fi = [0, ...Array.from({ length: cols + 1 }, (_, k) => edge + (1 - 2 * edge) * k / cols), 1], NI = fi.length, G = [];
    for (let j = 0; j < 4; j++) { const row = []; for (let i = 0; i < NI; i++) { const a = a0 + (a1 - a0) * fi[i], y = y0 + (y1 - y0) * fr[j], [w, d] = wd(y), lift = (i > 0 && i < NI - 1 && j % 3) ? t : 0.0015, nx = Math.sin(a) / w, nz = Math.cos(a) / d, nl = Math.hypot(nx, nz);
      row.push({ p: at(f, Math.sin(a) * w + nx / nl * lift, y, Math.cos(a) * d + nz / nl * lift), out: f.X.clone().multiplyScalar(nx / nl).addScaledVector(f.Z, nz / nl), u: fi[i], v: fr[j] }); } G.push(row); }
    for (let j = 0; j < 4; j++) for (let i = 0; i < NI; i++) { const c = G[j][i]; gA.subVectors(G[j][Math.min(i + 1, NI - 1)].p, G[j][Math.max(i - 1, 0)].p); gB.subVectors(G[Math.min(j + 1, 3)][i].p, G[Math.max(j - 1, 0)][i].p); c.n = new THREE.Vector3().crossVectors(gA, gB).normalize(); if (c.n.dot(c.out) < 0) c.n.negate(); c.n.lerp(c.out, 0.25).normalize(); }
    const put = c => { const pw = wk ? wk(c.p) : null, k2 = pw ? pw[1] : 0, px = R[0] + (sub[0] + clamp(c.u, 0.02, 0.98) * sub[2]) * R[2], py = R[1] + (sub[1] + clamp(down ? c.v : 1 - c.v, 0.02, 0.98) * sub[3]) * R[3];
      pos.push(c.p.x, c.p.y, c.p.z); nor.push(c.n.x, c.n.y, c.n.z); uvs.push(px / AT, 1 - py / AT); si.push(f.bone, pw ? pw[0] : f.bone, 0, 0); sw.push(1 - k2, k2, 0, 0); };
    for (let j = 0; j < 3; j++) for (let i = 0; i < NI - 1; i++) { const a = G[j][i], b = G[j][i + 1], c = G[j + 1][i], d = G[j + 1][i + 1]; gA.subVectors(b.p, a.p); gB.subVectors(c.p, a.p); const flip = tN.crossVectors(gA, gB).dot(a.out) < 0; for (const q of flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c]) put(q); }
  }
  const stud = (f, wd, a, y, t, r, R, o = {}) => { const [w] = wd(y), da = r / w; panel(f, wd, a - da, a + da, y - r, y + r, t, R, { edge: 0.3, ...o }); };   // a button or a snap: a small raised square, big enough to read from a few paces
  const lerpWD = pts => y => { let i = 0; while (i < pts.length - 2 && y > pts[i + 1][0]) i++; const [ya, wa, da] = pts[i], [yb, wb, db] = pts[i + 1], k = (y - ya) / (yb - ya); return [wa + (wb - wa) * k, da + (db - da) * k]; };
  const B = n => bi[n], shapes = {}, originals = []; src.traverse(o => { if (o.isSkinnedMesh) originals.push(o); }); const holder = body.parent;
  let eyeM = null;
  const skinOn = (f, C, R, wfn, keep) => { for (const t of C.T) for (const k of t) { const q = C.P[k], n = C.N[k], [u, v] = C.UV[k], wk = wfn ? wfn(q) : null, k2 = wk ? wk[1] : 0, p = at(f, q[0], q[1], q[2]);
    if (keep) keep.push([pos.length, k]); pos.push(p.x, p.y, p.z); tN.set(0, 0, 0).addScaledVector(f.X, n[0]).addScaledVector(f.Y, n[1]).addScaledVector(f.Z, n[2]); nor.push(tN.x, tN.y, tN.z);
    uvs.push((R[0] + clamp(u, 0.004, 0.996) * R[2]) / AT, 1 - (R[1] + clamp(1 - v, 0.004, 0.996) * R[3]) / AT); si.push(f.bone, wk ? wk[0] : f.bone, 0, 0); sw.push(1 - k2, k2, 0, 0); } };
  let FACET = 1, BULK = {}, HSK = 1.12;   // how many sides a round part keeps (1: all of them; the blocky figure halves them); how much thicker each limb is; the hand's size against the body
  for (const shapeName of ['helmet', 'cap', 'bare', ...(FIG2 ? ['helmet3', 'bare3'] : [])]) {   // the same man three ways: helmet and web gear, an officer's cap, bare-headed for physical training (and the rebuilt figure, where it is being compared)
  const N3 = shapeName === 'helmet3' || shapeName === 'bare3', N2 = shapeName === 'helmet2' || N3, shape = N2 ? 'helmet' : shapeName;   /* (helmet3, bare3: the low-poly man with no head of his own, with and without the helmet, for a head that is hung on his head bone: the trial heads in 08-trial-heads.js) */ const F3 = N2 && FIG3; FACET = F3 ? 0.5 : 1; BULK = F3 ? { arm: 1.15, thigh: 1.09, shin: 1.12, boot: 1.1 } : {}; HSK = F3 ? 1.3 : 1.12;   // the blocky figure: thick limbs, big hands and boots
  pos.length = nor.length = uvs.length = si.length = sw.length = grips.length = 0;
  // torso: one continuous shape from the crotch to the neck, heroic in the chest and shoulders
  const hips = lean(frame('Hips', 'Spine'), 'torso'), sp0 = lean(frame('Spine', 'Spine1'), 'torso'), sp1 = lean(frame('Spine1', 'Spine2'), 'torso'), sp2 = lean(frame('Spine2', 'Neck'), 'torso');
  const TR = [{ f: hips, y: -0.2, w: 0.1, d: 0.09, v: 0 }, { f: hips, y: -0.11, w: 0.205, d: 0.14, v: 0.12 }, { f: hips, y: -0.02, w: 0.222, d: 0.156, v: 0.2 }, { f: hips, y: 0.055, w: 0.212, d: 0.15, v: 0.295, b2: B('Spine'), k2: 0.3 },
    { f: sp0, y: 0.04, w: 0.2, d: 0.145, v: 0.4, b2: B('Spine1'), k2: 0.3 }, { f: sp1, y: 0.03, w: 0.228, d: 0.155, v: 0.52, b2: B('Spine2'), k2: 0.3 }, { f: sp2, y: 0.0, w: 0.256, d: 0.166, v: 0.64 }, { f: sp2, y: sp2.L * 0.5, w: 0.282, d: 0.17, v: 0.78 }, { f: sp2, y: sp2.L * 0.92, w: 0.262, d: 0.142, v: 0.9 }, { f: sp2, y: sp2.L + 0.045, w: 0.1, d: 0.092, v: 1, b2: B('Neck'), k2: 0.4 }];
  if (N2 && !F3) { const gather = (k, ph, amt) => a => 1 + amt * Math.sin(k * a + ph) * (0.55 + 0.45 * Math.sin(2.3 * a + ph * 1.7));   // cloth drawn in by the belt stands in soft uneven gathers above it
    TR[4] = { ...TR[4], g: gather(9, 0.6, 0.022) }; TR.splice(4, 0, { f: hips, y: 0.098, w: 0.214, d: 0.153, v: 0.33, b2: B('Spine'), k2: 0.3, g: gather(9, 0.6, 0.032) }); }
  if (F3) { const W = [null, 0.195, 0.204, 0.194, 0.184, 0.22, 0.256, 0.292, 0.268]; W.forEach((w, i) => { if (w) TR[i] = { ...TR[i], w }; }); }   // the low-poly man's build (Troy, 24 Dec, 19:36: "make the waist of the coat a bit narrower than the shoulders to give the soldiers a nice build look"): drawn in at the belt, a little broader across the chest
  tube(TR, A.torso, { n: N2 ? 24 : 16 });
  if (shape !== 'bare') {   // the jacket's own layers: its skirt hanging over the trousers, the belt cinching it, the collar, the chest and skirt pockets
    const legW = q => { const lat = gA.subVectors(q, hips.o).dot(right) / U, yv = gA.dot(hips.Y) / U; return [B(lat > 0 ? 'RightUpLeg' : 'LeftUpLeg'), 0.62 * clamp(Math.abs(lat) / 0.06, 0, 1) * clamp((0.03 - yv) / 0.14, 0, 1)]; };   // the skirt swings with the thigh beneath it
    tube([{ f: hips, y: F3 ? -0.16 : -0.112, w: F3 ? 0.222 : 0.232, d: F3 ? 0.17 : 0.165, v: 0, wk: legW }, { f: hips, y: F3 ? -0.168 : -0.117, w: F3 ? 0.24 : 0.25, d: F3 ? 0.186 : 0.181, v: 0.05, wk: legW }, { f: hips, y: -0.04, w: F3 ? 0.222 : 0.24, d: 0.171, v: 0.6, wk: legW }, { f: hips, y: 0.03, w: F3 ? 0.202 : 0.221, d: 0.157, v: 1, b2: B('Spine'), k2: 0.2 }], A.skirt, { n: 16, caps: [false, false] });
    tube([{ f: hips, y: 0.02, w: F3 ? 0.199 : 0.219, d: 0.155, v: 0, b2: B('Spine'), k2: 0.15 }, { f: hips, y: 0.026, w: F3 ? 0.216 : 0.238, d: 0.172, v: 0.1, b2: B('Spine'), k2: 0.15 }, { f: hips, y: 0.082, w: F3 ? 0.212 : 0.235, d: 0.17, v: 0.9, b2: B('Spine'), k2: 0.3 }, { f: hips, y: 0.088, w: F3 ? 0.192 : 0.212, d: 0.151, v: 1, b2: B('Spine'), k2: 0.3 }], A.belt, { n: 16, caps: [false, false] });
    const NK = { b2: B('Neck'), k2: 0.4, oz: -0.012 };
    tube([{ f: sp2, y: sp2.L + 0.004, w: 0.146, d: 0.126, v: 0, ...NK, k2: 0.2 }, { f: sp2, y: sp2.L + 0.027, w: 0.116, d: 0.11, v: 0.6, ...NK }, { f: sp2, y: sp2.L + 0.04, w: 0.102, d: 0.101, v: 0.85, ...NK }, { f: sp2, y: sp2.L + 0.034, w: 0.086, d: 0.088, v: 1, ...NK }], A.collar, { n: 12, caps: [false, false] });   // a collar that lies down round the base of the neck, not a funnel up to the jaw
    const chest = lerpWD(F3 ? [[-0.09, 0.22, 0.155], [0, 0.256, 0.166], [sp2.L * 0.5, 0.292, 0.17], [sp2.L * 0.92, 0.268, 0.142]] : [[-0.09, 0.228, 0.155], [0, 0.256, 0.166], [sp2.L * 0.5, 0.282, 0.17], [sp2.L * 0.92, 0.262, 0.142]]), skirt = lerpWD([[-0.117, 0.25, 0.181], [-0.04, 0.24, 0.171], [0.03, 0.221, 0.157]]);
    for (const s of [-1, 1]) { const a = (x) => Math.PI + s * x;
      if (F3) panel(sp2, chest, a(0.03), a(0.25), sp2.L * 0.5, sp2.L * 0.95, 0.02, A.collar, { edge: 0.1 });   // a lapel: the collar lying open on the chest beside the throat
      if (F3) panel(sp2, chest, a(0.27), a(0.43), sp2.L * 0.3, sp2.L * 0.39, 0.046, A.helmet, { edge: 0.2 });   // the buckle of the suspender
      if (F3) { const skirt3 = lerpWD([[-0.168, 0.24, 0.186], [-0.04, 0.222, 0.171], [0.03, 0.202, 0.157]]);   // the coat's four pockets, as on the jump coat: a patch pocket on each breast under a buttoned flap, and a big bellows pocket each side below the belt under a flap with two buttons
        panel(sp2, chest, a(0.11), a(0.63), -0.034, 0.098, 0.022, A.cpocket, { edge: 0.08, cols: 2 }); panel(sp2, chest, a(0.09), a(0.65), 0.05, 0.104, 0.034, A.cpocket, { sub: [0, 0, 1, 0.42], edge: 0.08, cols: 2 }); stud(sp2, chest, a(0.22), 0.066, 0.044, 0.011, A.helmet);
        panel(hips, skirt3, a(0.2), a(0.8), -0.158, -0.03, 0.03, A.cargo, { wk: legW, edge: 0.07, cols: 2 }); panel(hips, skirt3, a(0.18), a(0.82), -0.08, -0.024, 0.042, A.cargo, { wk: legW, sub: [0, 0, 1, 0.42], edge: 0.07, cols: 2 });
        for (const q of [0.3, 0.7]) stud(hips, skirt3, a(q), -0.063, 0.052, 0.011, A.helmet, { wk: legW }); }
      else { panel(sp2, chest, a(0.13), a(0.55), -0.012, 0.09, 0.021, A.cpocket); panel(sp2, chest, a(0.11), a(0.57), 0.05, 0.095, 0.032, A.cpocket, { sub: [0, 0, 1, 0.42], edge: 0.1 });
      panel(hips, skirt, a(0.2), a(0.7), -0.102, -0.022, 0.023, A.cargo, { wk: legW }); panel(hips, skirt, a(0.18), a(0.72), -0.054, -0.017, 0.034, A.cargo, { wk: legW, sub: [0, 0, 1, 0.42], edge: 0.1 }); } }
  }
  if (shape === 'helmet') {
  if (N2) {   // the suspenders: two straps with thickness, lying on the jacket from the belt in front, over the shoulders beside the collar, and down the back to the belt
    const i0 = TR.findIndex(r => r.f === hips && r.y === 0.055), top = TR.length - 2, on = (i, a) => { const r = TR[i], gk = r.g ? r.g(a) : 1; return at(r.f, Math.sin(a) * r.w * gk, r.y, Math.cos(a) * r.d * gk); };
    const out = (i, a) => { const r = TR[i]; return new THREE.Vector3().addScaledVector(r.f.X, Math.sin(a) / (r.w * (r.f.sx || 1))).addScaledVector(r.f.Z, Math.cos(a) / (r.d * (r.f.sz || 1))).normalize(); };
    for (const s of [-1, 1]) { const path = [], pt = (i, a, k = 0, upK = 0) => { const p = on(i, a), n = out(i, a); if (k) { p.lerp(on(i + 1, a), k); } if (upK) n.lerp(sp2.Y, upK).normalize(); const r = TR[i]; path.push({ p, n, bone: r.f.bone, b2: r.b2, k2: r.k2, lift: front && r.f === sp2 && r.y < sp2.L * 0.7 ? 0.03 : front && r.f === sp1 ? 0.008 : 0 }); }; let front = true;
      const xf = [0.082, 0.084, 0.086, 0.09, 0.098, 0.108], xb = [0.06, 0.064, 0.07, 0.078, 0.09, 0.104];   // how far out from the middle each strap lies, belt to shoulder
      for (let i = i0, j = 0; i <= top; i++, j++) pt(i, Math.PI - s * Math.asin(Math.min(0.99, xf[Math.min(j, xf.length - 1)] / TR[i].w)));
      pt(top, Math.PI - s * 0.74, 0.42, 0.45); pt(top, Math.PI - s * 1.2, 0.7, 0.8); front = false; pt(top, s * 1.2, 0.7, 0.8); pt(top, s * 0.74, 0.42, 0.45);
      for (let i = top, j = top - i0; i >= i0; i--, j--) pt(i, s * Math.asin(Math.min(0.99, xb[Math.min(j, xb.length - 1)] / TR[i].w)));
      ribbon(path, F3 ? 0.034 : 0.042, 0.007, A.strap); }
  } else
  // the suspenders: a second skin a finger's width off the jacket, clear except for the straps
  { const off = 0.017, T = (f, y, w, d, v, x = {}) => ({ f, y, w: w + off, d: d + off, v: (v - 0.3) / 0.7, ...x });
    tube([T(hips, 0.06, 0.212, 0.15, 0.3, { b2: B('Spine'), k2: 0.3 }), T(sp0, 0.04, 0.2, 0.145, 0.4, { b2: B('Spine1'), k2: 0.3 }), T(sp1, 0.03, 0.228, 0.155, 0.52, { b2: B('Spine2'), k2: 0.3 }), T(sp2, 0, 0.256, 0.166, 0.64), T(sp2, sp2.L * 0.5, 0.282, 0.17, 0.78), T(sp2, sp2.L * 0.92, 0.262, 0.142, 0.9), T(sp2, sp2.L + 0.03, 0.15, 0.11, 0.98)], A.web, { n: 16, caps: [false, false] }); }
  for (const x of F3 ? [-0.146, -0.07, 0.07, 0.146] : [-0.16, -0.075, 0.075, 0.16]) { block(hips, x, 0.03, -0.19, 0.066, 0.1, 0.044, A.pouch); if (N2) block(hips, x, 0.064, -0.197, 0.073, 0.04, 0.052, A.strap, { taper: 1.04 }); if (F3) block(hips, x, 0.054, -0.226, 0.018, 0.018, 0.012, A.helmet); }   // (low-poly figure: and a dark snap on the flap)   // (rebuilt figure: each pouch's flap is a lip standing over its body)
  const CX = F3 ? 0.206 : 0.226;   // (the canteen hangs at the hip, which is narrower on the low-poly man)
  tube([{ f: hips, y: -0.1, w: 0.03, d: 0.03, v: 1, ox: CX, oz: 0.085 }, { f: hips, y: -0.085, w: 0.056, d: 0.044, v: 0.85, ox: CX, oz: 0.085 }, { f: hips, y: 0.04, w: 0.062, d: 0.048, v: 0.2, ox: CX, oz: 0.085 }, { f: hips, y: 0.065, w: 0.036, d: 0.034, v: 0.12, ox: CX, oz: 0.085 }, { f: hips, y: 0.09, w: 0.022, d: 0.022, v: 0.04, ox: CX, oz: 0.085 }], A.canteen, { n: 8, down: true });
  block(sp2, 0, sp2.L * 0.02, 0.215, 0.28, 0.27, 0.12, A.pack, { taper: 0.92 });
  }
  // neck, head, nose, helmet
  const neck = frame('Neck', 'Head'), head0 = frame('Head', 'HeadTop_End'), PAINTED = HEAD_STYLE === 'painted', head = PAINTED ? { ...head0, o: at(head0, 0, 0.026, 0), sx: 0.9, sz: 0.9, sy: 0.9 } : { ...head0, o: at(head0, 0, 0.058, 0) };   // this skeleton turns its head from low in the neck; the carved head is measured from a hand's breadth above that, so the neck shows above the collar
  if (!eyeM) eyeM = new THREE.Matrix4().makeBasis(head.X, head.Y, head.Z).scale(new THREE.Vector3(U, U, U).multiplyScalar(head.sx || 1)).setPosition(head.o).premultiply(sk.boneInverses[bi.Head]);   // carries a point given in metres on the head (right, up, back) into the head bone's own space, so things set on the face ride every nod
  const headPts = []; let headC = null, neckAt = null, h0 = 0, n0 = 0, n1 = 0;
  // ---- the rebuilt head and helmet (the rebuilt figure only). The face is the same painted face on the same sheet; what is new is the shape under it: a jaw with corners and
  // an edge that turns under to the neck, a chin, cheekbones, a brow that stands over the eyes, ears, and a steel helmet of the right size with a rim, sitting down on the head.
  const bell2 = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)), fromFront = a => Math.abs(Math.atan2(Math.sin(a - Math.PI), Math.cos(a - Math.PI)));
  const HD = [[-0.03, 0.056, 0.064, 0, -0.012], [0.004, 0.06, 0.074, 0.07, -0.016], [0.022, 0.08, 0.094, 0.127, -0.016], [0.05, 0.086, 0.102, 0.22, -0.012], [0.075, 0.092, 0.109, 0.31, -0.008], [0.095, 0.096, 0.113, 0.38, -0.006], [0.115, 0.098, 0.115, 0.45, -0.003], [0.1385, 0.1, 0.117, 0.532, 0], [0.152, 0.1, 0.117, 0.578, 0], [0.164, 0.1, 0.117, 0.62, 0], [0.18, 0.099, 0.116, 0.675, 0], [0.215, 0.092, 0.108, 0.8, 0], [0.255, 0.06, 0.07, 1, 0]];   // height, half-width, half-depth, where on the painted face, set forward
  const headG = (y, a) => { const af = fromFront(a);
    return 1 + 0.075 * bell2(y, 0.03, 0.026) * bell2(af, 1.2, 0.36)   // the corners of the jaw
      + 0.06 * bell2(y, 0.014, 0.018) * bell2(af, 0, 0.42)   // the chin
      + 0.03 * bell2(y, 0.047, 0.016) * bell2(af, 0, 0.5)   // the mouth stands a little forward of the cheeks
      + 0.05 * bell2(y, 0.106, 0.02) * bell2(af, 0.98, 0.3)   // cheekbones
      - 0.035 * bell2(y, 0.066, 0.02) * bell2(af, 0.8, 0.28)   // and the hollow under them
      + 0.055 * bell2(y, 0.163, 0.011) * (af < 0.95 ? 1 : bell2(af, 0.95, 0.2))   // the brow, standing over the eyes (the surface at the eyes themselves is where it was, so the lids still close on them)
      - 0.03 * bell2(y, 0.17, 0.03) * bell2(af, 1.3, 0.25); };   // the temples
  const hdAt = y => { let i = 0; while (i < HD.length - 2 && y > HD[i + 1][0]) i++; const A0 = HD[i], B0 = HD[i + 1], k = clamp((y - A0[0]) / (B0[0] - A0[0]), 0, 1); return [1, 2, 3, 4].map(j => A0[j] + (B0[j] - A0[j]) * k); };
  const headS = (y, a) => { const [w, d, , oz] = hdAt(y), gk = headG(y, a); return at(head, Math.sin(a) * w * gk, y, oz + Math.cos(a) * d * gk); };
  const head2 = () => {
    tube((F3 ? [-0.03, 0.004, 0.022, 0.075, 0.128, 0.146, 0.158, 0.185, 0.215, 0.255].map(y => [y, ...hdAt(y)]) : HD).map(([y, w, d, v, oz]) => ({ f: head, y, w, d, v, oz, g: a => headG(y, a) })), A.head, { n: 24 });   // (the low-poly head has ten rings where the round one has thirteen: larger planes, with one flat band for the eyes and an overhanging one above it for the brows)
    for (const s of [-1, 1]) tube([[0.098, 0.004, 0.007], [0.114, 0.011, 0.015], [0.14, 0.013, 0.018], [0.158, 0.008, 0.012]].map(([y, ew, ed], i) => ({ f: head, y, w: ew, d: ed, v: 0.25 + i * 0.15, ox: s * (hdAt(y)[0] * 0.98 + ew * 0.4), oz: 0.014 })), A.skin, { n: 8 });   // ears
    { const leg = [[0.178, 1.42], [0.14, 1.36], [0.1, 1.24], [0.062, 1.06], [0.032, 0.8], [0.012, 0.5], [0.003, 0.24], [0.0, 0]], path = [...leg.map(([y, af]) => [y, Math.PI - af]), ...leg.slice(0, -1).reverse().map(([y, af]) => [y, Math.PI + af])];   // the chin strap: from inside the helmet by one temple, down the cheek, under the chin and up the other side
      ribbon(path.map(([y, a]) => { const p = headS(y, a), e = 0.004, n = new THREE.Vector3().crossVectors(headS(y, a + e).sub(headS(y, a - e)), headS(y + e, a).sub(headS(y - e, a))).normalize(); if (n.dot(tA.subVectors(p, at(head, 0, y, hdAt(y)[3]))) < 0) n.negate(); return { p, n, bone: head.bone }; }), F3 ? 0.014 : 0.022, 0.005, F3 ? A.helmet : A.strap); }
  };
  // The low-poly head (24 Dec, Troy of the store pack he likes: "I like how they make faces look differently. Some wider. Different shapes etc. Our game our faces look the same
  // right now"). Nine points to a ring, not evenly spaced: the face is one flat plane a hand's breadth wide, with a cheek plane either side of it turning back to the corner
  // of the jaw, then the side of the head and the back. A flat face has room for a pair of eyes that look ahead, and its planes are few and large enough that a wider jaw, a
  // longer chin or a narrow skull changes the outline of the whole head. The painted sheet gives the face plane and cheeks most of its width (HEAD_US).
  const HEAD_ANG = [0, 36, 72, 112, 144, 216, 248, 288, 324].map(d => d * Math.PI / 180), HEAD_US = [0, 18, 38, 64, 92, 164, 192, 218, 238].map(px => px / 256);   // (the face plane reaches 36 degrees either side of the middle, and 36 steps of the sheet)
  const headS3 = (y, a) => { a = ((a % 6.2832) + 6.2832) % 6.2832; let k = HEAD_ANG.length - 1; for (let i = 1; i < HEAD_ANG.length; i++) if (a < HEAD_ANG[i]) { k = i - 1; break; } const a0 = HEAD_ANG[k], a1 = k + 1 < HEAD_ANG.length ? HEAD_ANG[k + 1] : 6.2832; return headS(y, a0).lerp(headS(y, a1), (a - a0) / (a1 - a0)); };   // a point on that head: on the flat between two of its edges
  const head3 = () => {
    tube([-0.03, 0.004, 0.022, 0.06, 0.105, 0.1385, 0.164, 0.215, 0.255].map(y => { const [w, d, v, oz] = hdAt(y); return { f: head, y, w, d, v, oz, g: a => headG(y, a) }; }), A.head, { ang: HEAD_ANG, us: HEAD_US });
    for (const s of [-1, 1]) tube([[0.098, 0.004, 0.007], [0.114, 0.012, 0.016], [0.14, 0.014, 0.019], [0.158, 0.008, 0.012]].map(([y, ew, ed], i) => ({ f: head, y, w: ew, d: ed, v: 0.25 + i * 0.15, ox: s * (hdAt(y)[0] * 0.95 + ew * 0.35), oz: 0.016 })), A.skin, { n: 8 });   // ears
    { const leg = [[0.172, 1.5], [0.1385, 1.42], [0.105, 1.3], [0.06, 1.08], [0.03, 0.78], [0.012, 0.45], [0.006, 0.2], [0.005, 0]], path = [...leg.map(([y, af]) => [y, Math.PI - af]), ...leg.slice(0, -1).reverse().map(([y, af]) => [y, Math.PI + af])];   // the chin strap, laid on the flats: down from the helmet in front of the ear, along the jaw and across the point of the chin. It is the helmet's own dark green, so it reads as part of the helmet and not as a bandage
      ribbon(path.map(([y, a]) => { const p = headS3(y, a), e = 0.004, n = new THREE.Vector3().crossVectors(headS3(y, a + e).sub(headS3(y, a - e)), headS3(y + e, a).sub(headS3(y - e, a))).normalize(); if (n.dot(tA.subVectors(p, at(head, 0, y, hdAt(y)[3]))) < 0) n.negate(); return { p, n, bone: head.bone }; }), 0.016, 0.005, A.helmet, { sink: 0.15, vTop: 0.5, vSide: 0.72 }); }
  };
  const helmet2 = (up = 0) => {   // The steel helmet M1 (24 Dec; Troy: "make sure all the soldiers have the same helmet shape. The helmet shape should match WW2 American helmets shape and size").
    // The real shell is 9.5 inches wide, 11 long and 7 deep, one size for every man. Ours keeps those proportions against the head: about 1.6 times its width, a sixth longer
    // than it is wide, and a dome taller than half a ball (the first one was a shallow bowl). Its walls stand nearly upright for the lower third and then round over. The rim
    // is highest over the brow, where it stands out in a short visor; it drops over the ears and is lowest at the nape, where it flares a little too.
    const Wd = 0.156, Dp = 0.181, Y0 = 0.168 + up, Ht = 0.172, brimT = a => -0.058 * (0.5 + 0.5 * Math.cos(a)) - 0.008 * Math.sin(a) ** 2,   /* (worn, the real one is about 5 inches from visor to crown and 7 at the back: the rear rim hangs two inches lower than the visor, below the level of the eyes, and the rim crosses the top of the ear) */ brimG = a => 1 + 0.075 * Math.max(0, -Math.cos(a)) ** 2 + 0.04 * Math.max(0, Math.cos(a)) ** 2;
    const K = (k, gk = 1) => ({ t: a => brimT(a) * k, g: a => 1 + (brimG(a) - 1) * gk }), wall = t => 0.955 * (1 - t ** 2.4) ** (1 / 2.4), R = (t, v, k, gk) => ({ f: head, y: Y0 + Ht * t, w: Wd * wall(t), d: Dp * wall(t), v, oz: 0.006, ...K(k, gk) });
    tube([{ f: head, y: Y0 + 0.024, w: 0.1, d: 0.118, v: 0, oz: 0.006, ...K(0.3, 0), under: true }, { f: head, y: Y0, w: Wd, d: Dp, v: 0.04, oz: 0.006, ...K(1), under: true }, { f: head, y: Y0, w: Wd, d: Dp, v: 0.05, oz: 0.006, ...K(1) },
      R(0.07, 0.19, 0.9, 0.35), R(0.3, 0.38, 0.45, 0), R(0.55, 0.55, 0.12, 0), R(0.75, 0.7, 0, 0), R(0.9, 0.85, 0, 0), R(0.975, 0.95, 0, 0),   /* (the painted leather strap of the liner lies in the first band above the rim, over the visor, where it was worn) */ { f: head, y: Y0 + Ht, w: 0.012, d: 0.014, v: 1, oz: 0.006 }], A.helmet, { n: 20, caps: [false, true] }); };
  // ---- the rebuilt sleeve and trouser leg: the cloth breaks where the limb bends. Across the inside of the elbow and the back of the knee it stands in creases; it bags a
  // little over the knee and above the cuff; and where the trousers are tucked into the boots they hang over the boot tops in uneven gathers. All of it is shape, so it
  // catches the light and throws shade as the man moves, where painted lines could only sit still.
  const plain = rings => FACET < 1 ? rings.filter(r => !r.x).map(r => ({ ...r, g: r.keep ? r.g : undefined })) : rings;   // the blocky figure: one clean break at the joint, none of the small creases (rings marked x), no swelling round a ring
  // The low-poly sleeve: seven rings of six sides and a cuff, with no creases worked into it, so the arm is a few long flat faces (Troy, 24 Dec: fewer polygons, "so things look smoother").
  const sleeve3 = (ua, fa, s, m) => tube([{ f: ua, y: -0.07, w: 0.066, d: 0.066, v: 0, b2: B('Spine2'), k2: 0.8 }, { f: ua, y: -0.012, w: 0.106, d: 0.108, v: 0.07, b2: B('Spine2'), k2: 0.34 }, { f: ua, y: ua.L * 0.5, w: 0.097, d: 0.097, v: 0.27 },
    { f: fa, y: 0, w: 0.086, d: 0.088, v: 0.5, b2: B(s + 'Arm'), k2: 0.5 }, { f: fa, y: fa.L * 0.5, w: 0.082, d: 0.082, v: 0.72 }, { f: fa, y: fa.L - 0.062, w: 0.076, d: 0.078, v: 0.86 },
    { f: fa, y: fa.L - 0.05, w: 0.066, d: 0.066, v: 0.885 }, { f: fa, y: fa.L - 0.046, w: 0.073, d: 0.073, v: 0.895 }, { f: fa, y: fa.L + 0.004, w: 0.071, d: 0.071, v: 0.985, b2: B(s + 'Hand'), k2: 0.3 }, { f: fa, y: fa.L + 0.008, w: 0.054, d: 0.054, v: 1, b2: B(s + 'Hand'), k2: 0.3 }], A.arm, { n: 12, down: true, mirror: m });
  const sleeve2 = (ua, fa, s, m) => { const sd = m ? 1 : -1, crease = (amt, c, wd) => a => 1 + amt * bell2(fromFront(a + sd * c), 0, wd);
    tube(plain([{ f: ua, y: -0.07, w: 0.066, d: 0.066, v: 0, b2: B('Spine2'), k2: 0.8 }, { f: ua, y: -0.012, w: 0.106, d: 0.108, v: 0.07, b2: B('Spine2'), k2: 0.34 }, { f: ua, y: 0.08, w: 0.1, d: 0.1, v: 0.2 }, { f: ua, y: ua.L * 0.6, w: 0.092, d: 0.092, v: 0.31 },
      { x: 1, f: ua, y: ua.L - 0.075, w: 0.088, d: 0.088, v: 0.37, g: crease(0.08, 0.25, 1.0) }, { f: ua, y: ua.L - 0.052, w: 0.082, d: 0.084, v: 0.4, g: crease(-0.1, 0.1, 0.9) }, { x: 1, f: ua, y: ua.L - 0.028, w: 0.086, d: 0.088, v: 0.435, g: crease(0.12, -0.1, 0.9), b2: B(s + 'ForeArm'), k2: 0.22 },
      { f: fa, y: 0, w: 0.078, d: 0.08, v: 0.5, b2: B(s + 'Arm'), k2: 0.5, g: crease(-0.11, 0, 0.8) }, { x: 1, f: fa, y: 0.026, w: 0.086, d: 0.088, v: 0.545, g: crease(0.12, 0.15, 0.9), b2: B(s + 'Arm'), k2: 0.22 }, { x: 1, f: fa, y: 0.05, w: 0.084, d: 0.086, v: 0.58, g: crease(-0.07, 0.3, 0.9) }, { f: fa, y: 0.078, w: 0.088, d: 0.088, v: 0.62, g: crease(0.06, 0.45, 1.0) },
      { f: fa, y: fa.L * 0.62, w: 0.078, d: 0.078, v: 0.76 }, { f: fa, y: fa.L - 0.062, w: 0.074, d: 0.076, v: 0.86, g: a => 1 + 0.05 * bell2(fromFront(a + Math.PI), 0, 1.1) },
      { f: fa, y: fa.L - 0.05, w: 0.066, d: 0.066, v: 0.885 }, { f: fa, y: fa.L - 0.046, w: 0.072, d: 0.072, v: 0.895 }, { f: fa, y: fa.L + 0.004, w: 0.07, d: 0.07, v: 0.985, b2: B(s + 'Hand'), k2: 0.3 }, { f: fa, y: fa.L + 0.008, w: 0.054, d: 0.054, v: 1, b2: B(s + 'Hand'), k2: 0.3 }]), A.arm, { n: 16, down: true, mirror: m }); };
  // The low-poly trouser leg (24 Dec; Troy: "the uniforms still need some work... especially the pants and boots"): cut full and straight from the hip, and at the boot
  // top the cloth gathers, swells out round the leg and turns under into the boot, so it hangs over the boot top in one clean roll (the first had a small ruffle there).
  const leg3 = (th, sh, s, m) => { const inw = right.clone().multiplyScalar(m ? -1 : 1), wrap = x => Math.abs(Math.atan2(Math.sin(x), Math.cos(x))), ai = f => Math.atan2(inw.dot(f.X), inw.dot(f.Z));
    // (Few faces, and big ones: Troy, 24 Dec, 19:22, "maybe we are using too many individual polygons... so things look smoother". The leg is seven rings of six sides. Two things shape it and both are smooth: a pressed crease down the front, and the inside of each leg drawn in so the two legs stand apart. One fold breaks it behind the knee.)
    const cr = (f, crease = 0.06, inside = 0.2, back = 0) => { const a0 = ai(f); return a => (1 + crease * bell2(fromFront(a), 0, 0.3)) * (1 - inside * bell2(wrap(a - a0), 0, 0.95)) * (1 - back * bell2(fromFront(a + Math.PI), 0, 0.7)); };
    tube([{ f: th, y: -0.09, w: 0.1, d: 0.11, v: 0 }, { f: th, y: 0.05, w: 0.124, d: 0.132, v: 0.1, g: cr(th, 0, 0.04) }, { f: th, y: th.L * 0.5, w: 0.116, d: 0.122, v: 0.3, g: cr(th, 0.05, 0.12) },   // (a closer fit: Troy, 19:37, "they look so baggy and wide right now... make them fit a bit better"; about an eighth narrower all the way down)
      { f: sh, y: 0.005, w: 0.1, d: 0.106, v: 0.5, b2: B(s + 'UpLeg'), k2: 0.5, g: cr(sh, 0.06, 0.12, 0.08) }, { f: sh, y: sh.L * 0.3, w: 0.098, d: 0.104, v: 0.7, g: cr(sh, 0.06, 0.12) },
      { f: sh, y: sh.L * 0.47, w: 0.112, d: 0.118, v: 0.84, g: cr(sh, 0.03, 0.12) }, { f: sh, y: sh.L * 0.545, w: 0.106, d: 0.112, v: 0.88, g: cr(sh, 0, 0.1) }, { f: sh, y: sh.L * 0.53, w: 0.066, d: 0.07, v: 0.9 }], A.leg, { n: 12, down: true, mirror: m }); };
  const leg2 = (th, sh, s, m) => { const sd = m ? 1 : -1, back = (amt, c, wd) => a => 1 + amt * bell2(fromFront(a + Math.PI + sd * c), 0, wd), wavy = (amt, k, ph) => a => 1 + amt * Math.sin(k * a + ph) * (0.6 + 0.4 * Math.sin(2 * a + ph));
    tube(plain([{ f: th, y: -0.09, w: 0.1, d: 0.11, v: 0 }, { f: th, y: 0.05, w: 0.13, d: 0.136, v: 0.1 }, { f: th, y: th.L * 0.55, w: 0.12, d: 0.124, v: 0.3 },
      { x: 1, f: th, y: th.L - 0.085, w: 0.108, d: 0.112, v: 0.4, g: back(0.05, 0.2, 0.9) }, { f: th, y: th.L - 0.058, w: 0.1, d: 0.104, v: 0.43, g: back(-0.06, 0, 0.8) }, { x: 1, f: th, y: th.L - 0.03, w: 0.1, d: 0.104, v: 0.465, g: back(0.07, -0.15, 0.8), b2: B(s + 'Leg'), k2: 0.2 },
      { f: sh, y: 0, w: 0.092, d: 0.098, v: 0.5, b2: B(s + 'UpLeg'), k2: 0.5, g: back(-0.07, 0, 0.7) }, { x: 1, f: sh, y: 0.03, w: 0.098, d: 0.104, v: 0.535, b2: B(s + 'UpLeg'), k2: 0.2, g: back(0.06, 0.2, 0.8) }, { keep: 1, f: sh, y: 0.06, w: 0.096, d: 0.104, v: 0.57, g: a => 1 + 0.05 * bell2(fromFront(a), 0, 0.9) },
      { x: 1, f: sh, y: 0.1, w: 0.098, d: 0.106, v: 0.62 }, { f: sh, y: sh.L * 0.36, w: 0.106, d: 0.112, v: 0.78, g: wavy(0.03, 5, 0.4) }, { f: sh, y: sh.L * 0.45, w: 0.12, d: 0.126, v: 0.87, g: wavy(0.05, 6, 1.1) }, { f: sh, y: sh.L * 0.5, w: 0.112, d: 0.116, v: 0.925, g: wavy(0.05, 6, 1.6) }, { f: sh, y: sh.L * 0.525, w: 0.09, d: 0.094, v: 0.955 }, { f: sh, y: sh.L * 0.535, w: 0.072, d: 0.076, v: 0.97 }]), A.leg, { n: 16, down: true, mirror: m }); };
  if (PAINTED) {   // the first head, kept at Troy's word ("I kinda like the old faces better"): a smooth turned head with the whole face painted on it, a little smaller now and standing on a neck
  tube([{ f: neck, y: -0.045, w: 0.06, d: 0.064, v: 0 }, { f: neck, y: neck.L + 0.03, w: 0.055, d: 0.06, v: 0.6, b2: B('Head'), k2: 0.5 }, { f: head0, y: 0.036, w: 0.052, d: 0.058, v: 1, oz: 0.004 }], A.neck, { n: 10, caps: [false, false] });   // the neck stands up out of the collar to the head
  h0 = pos.length;
  if (N3) { /* no head of his own */ } else if (N2) head2(); else tube([{ f: head, y: -0.03, w: 0.058, d: 0.066, v: 0, oz: -0.012 }, { f: head, y: 0.008, w: 0.066, d: 0.082, v: 0.08, oz: -0.018 }, { f: head, y: 0.05, w: 0.086, d: 0.102, v: 0.22, oz: -0.012 }, { f: head, y: 0.095, w: 0.096, d: 0.113, v: 0.38, oz: -0.006 }, { f: head, y: 0.135, w: 0.1, d: 0.117, v: 0.52 }, { f: head, y: 0.17, w: 0.1, d: 0.117, v: 0.64 }, { f: head, y: 0.215, w: 0.092, d: 0.108, v: 0.8 }, { f: head, y: 0.255, w: 0.06, d: 0.07, v: 1 }], A.head, { n: 16 });
  n0 = pos.length;
  if (!N3) { const nw = 1;   // one nose, modelled, and toned like the face behind it
  const nb = 0;   // (the low-poly head's face is a flat plane standing a little behind where the round face stood, and the nose goes back with it)
  tube([{ f: head, y: 0.074, w: 0.018 * nw, d: 0.012, v: 0.04, oz: -0.116 + nb }, { f: head, y: 0.082, w: 0.024 * nw, d: 0.022, v: 0.1, oz: -0.123 + nb }, { f: head, y: 0.096, w: 0.021 * nw, d: 0.026, v: 0.16, oz: -0.124 + nb }, { f: head, y: 0.142, w: 0.012, d: 0.012, v: 0.28, oz: -0.111 + nb }], A.skin, { n: 8 }); }
  n1 = pos.length;
  if (shapeName === 'bare3') { /* bare-headed */ } else if (shape === 'helmet' && N2) helmet2(N3 ? TRIAL.hat : 0); else if (shape === 'helmet') tube([{ f: head, y: 0.172, w: 0.15, d: 0.182, v: 0, oz: 0.008 }, { f: head, y: 0.186, w: 0.135, d: 0.162, v: 0.09, oz: 0.008 }, { f: head, y: 0.24, w: 0.132, d: 0.156, v: 0.4, oz: 0.008 }, { f: head, y: 0.3, w: 0.115, d: 0.136, v: 0.68, oz: 0.008 }, { f: head, y: 0.342, w: 0.078, d: 0.092, v: 0.88, oz: 0.008 }, { f: head, y: 0.362, w: 0.03, d: 0.036, v: 1, oz: 0.008 }], A.helmet, { n: 16 });
  else if (shape === 'cap') { tube([{ f: head, y: 0.166, w: 0.104, d: 0.122, v: 0, oz: 0.004 }, { f: head, y: 0.212, w: 0.107, d: 0.125, v: 0.3, oz: 0.004 }, { f: head, y: 0.25, w: 0.132, d: 0.15, v: 0.6, oz: 0.0 }, { f: head, y: 0.27, w: 0.122, d: 0.14, v: 0.85, oz: 0.004 }, { f: head, y: 0.278, w: 0.04, d: 0.05, v: 1, oz: 0.006 }], A.helmet, { n: 14 }); for (const C of capPeakP()) skinOn(head, C, A.pouch); }   /* the peak: a curved leather visor that follows the band round the brow and dips toward its front edge (it was a flat slab sticking straight out) */
  else tube([{ f: head, y: 0.16, w: 0.103, d: 0.121, v: 0, oz: 0.016 }, { f: head, y: 0.2, w: 0.106, d: 0.125, v: 0.3, oz: 0.014 }, { f: head, y: 0.25, w: 0.098, d: 0.116, v: 0.6, oz: 0.012 }, { f: head, y: 0.285, w: 0.068, d: 0.082, v: 0.85, oz: 0.01 }, { f: head, y: 0.298, w: 0.02, d: 0.026, v: 1, oz: 0.01 }], A.helmet, { n: 12 });
  } else {
  // The head and neck are one carved skin (08-head.js), from inside the collar to the crown: the neck turns with the neck's bone and the head with the head's.
  const nj = J('Neck').sub(head.o); neckAt = [nj.dot(head.Y) / U, nj.dot(head.Z) / U]; stats.neckAt = neckAt; stats.neckL = neck.L; stats.sp2L = sp2.L;
  headC = headCarve(shape, {}, neckAt); const neckW = q => [B('Neck'), hSst(-0.045, neckAt[0] + 0.004, q[1])];
  skinOn(head, headC, A.head, neckW, headPts);
  if (shape === 'helmet') skinOn(head, helmetCarve(), A.helmet);
  else if (shape === 'cap') {   // an officer's service cap: a band round the head, the crown standing out over it, and a curved peak
    tube([{ f: head, y: 0.131, w: 0.0795, d: 0.0945, v: 0, oz: 0.006 }, { f: head, y: 0.157, w: 0.0815, d: 0.0965, v: 0.3, oz: 0.006 }, { f: head, y: 0.188, w: 0.105, d: 0.119, v: 0.6, oz: 0.0 }, { f: head, y: 0.203, w: 0.099, d: 0.113, v: 0.85, oz: 0.004 }, { f: head, y: 0.209, w: 0.03, d: 0.036, v: 1, oz: 0.006 }], A.helmet, { n: 16 });
    for (const C of capPeak()) skinOn(head, C, A.pouch); }
  }
  // arms: shoulder to cuff in one piece, bending at the elbow; big hands
  for (const s of ['Left', 'Right']) {
    const ua = lean(frame(s + 'Arm', s + 'ForeArm'), 'arm'), fa = lean(frame(s + 'ForeArm', s + 'Hand'), 'arm'), hd = frame(s + 'Hand', bi[s + 'HandMiddle1'] !== undefined ? s + 'HandMiddle1' : J(s + 'Hand').add(fa.Y.clone().multiplyScalar(U * 0.09))), m = s === 'Right';
    if (F3) sleeve3(ua, fa, s, m); else if (N2) sleeve2(ua, fa, s, m); else tube([{ f: ua, y: -0.07, w: 0.066, d: 0.066, v: 0, b2: B('Spine2'), k2: 0.8 }, { f: ua, y: -0.012, w: 0.108, d: 0.11, v: 0.07, b2: B('Spine2'), k2: 0.34 }, { f: ua, y: 0.08, w: 0.102, d: 0.102, v: 0.2 },   /* the top of the sleeve stays with the shoulder: turned with the arm it stood up like a pad when the arm hung down */ { f: ua, y: ua.L - 0.04, w: 0.08, d: 0.08, v: 0.42 }, { f: fa, y: 0, w: 0.076, d: 0.076, v: 0.5, b2: B(s + 'Arm'), k2: 0.5 }, { f: fa, y: 0.065, w: 0.09, d: 0.09, v: 0.6 }, { f: fa, y: fa.L - 0.09, w: 0.068, d: 0.068, v: 0.855 }, { f: fa, y: fa.L - 0.084, w: 0.083, d: 0.083, v: 0.88 }, { f: fa, y: fa.L + 0.004, w: 0.08, d: 0.08, v: 0.985, b2: B(s + 'Hand'), k2: 0.3 }, { f: fa, y: fa.L + 0.008, w: 0.06, d: 0.06, v: 1, b2: B(s + 'Hand'), k2: 0.3 }], A.arm, { n: 12, down: true, mirror: m });
    // The hand is ONE skin. An earlier build pushed five finger tubes into a palm tube, and wherever two pieces met the join caught the light as a line, however
    // it was shaped (Troy: "why can't it just be one whole hand?"). So the palm's last ring of points IS the first ring of each finger: the skin of the back of
    // the hand runs on down every finger without a break, with a small web between each pair, and the light falls across the knuckles as on one surface.
    // Worked in the hand's own measure: u through the hand (toward its back), y along it, z across it (forefinger side negative).
    // The same hand is made twice, point for point: hanging open as it always was, and closed round something (a rifle, a cup, a fork, a hand of cards). What each point
    // moves between the two is kept as a shape the game can turn up for either hand (Troy, 22 Dec: hands don't grip). bend: the three joints' angles when closed.
    { const ps = m ? 1 : -1, R = A.hand; const shapeHand = (bend, tCurl, tPsi) => { const V = [], T = [], add = (u, y, z) => V.push([u, y, z]) - 1, tri = (a, b, c, ref) => T.push([a, b, c, ref]), quad = (a, b, c, d, ref) => { tri(a, b, c, ref); tri(a, c, d, ref); };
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
      const grow = (base, c0, len, r, curl, psi = 0) => { const a = Array.isArray(curl) ? curl : [0.22 * curl, 0.74 * curl, 1.2 * curl], l = [len * 0.44, len * 0.31, len * 0.25], cp = Math.cos(psi), sp = Math.sin(psi);
        const dir = th => [-Math.sin(th), Math.cos(th) * cp, -Math.cos(th) * sp], up = th => [Math.cos(th), Math.sin(th) * cp, -Math.sin(th) * sp], across = [0, sp, cp], step = (c, th, d) => { const q = dir(th); return [c[0] + q[0] * d, c[1] + q[1] * d, c[2] + q[2] * d]; };
        const ringAt = (c, th, k) => { const q = up(th); return RING.map(([z, u]) => add(c[0] + q[0] * u * r * k * 0.92 + across[0] * z * r * k, c[1] + q[1] * u * r * k * 0.92 + across[1] * z * r * k, c[2] + q[2] * u * r * k * 0.92 + across[2] * z * r * k)); };
        const c1 = step(c0, a[0], l[0]), c2 = step(c1, a[1], l[1]), seq = [[step(c0, a[0], l[0] * 0.5), a[0], 1], [c1, (a[0] + a[1]) / 2, 0.97], [c2, (a[1] + a[2]) / 2, 0.9], [step(c2, a[2], l[2] - r * 0.62), a[2], 0.82], [step(c2, a[2], l[2] - r * 0.14), a[2], 0.48]];
        let prev = base, pc = c0; for (const [c, th, k] of seq) { const ring = ringAt(c, th, k), ref = [(pc[0] + c[0]) / 2, (pc[1] + c[1]) / 2, (pc[2] + c[2]) / 2]; for (let n = 0; n < 8; n++) { const n2 = (n + 1) % 8; quad(prev[n], prev[n2], ring[n2], ring[n], ref); } prev = ring; pc = c; }
        const tip = step(c2, a[2], l[2]), ti = add(tip[0], tip[1], tip[2]); for (let n = 0; n < 8; n++) tri(prev[n], prev[(n + 1) % 8], ti, pc); return ringAt; };
      for (let f = 0; f < 4; f++) grow([web[f], K.top[3 * f], K.top[3 * f + 1], K.top[3 * f + 2], web[f + 1], K.bot[3 * f + 2], K.bot[3 * f + 1], K.bot[3 * f]], [0, FY[f], FZ[f]], FL[f], FR[f], bend ? bend.map(q => q * (0.97 + 0.03 * f)) : FC[f]);
      // the thumb grows from the forefinger side of the palm, low down. Its root lies inside the palm and takes the palm's own facing, so it rises out of the hand without an edge
      const TC = [-0.003, 0.01, -0.024], TR = 0.0146, tb = RING.map(([z, u]) => add(TC[0] + u * TR * 0.92, TC[1] + z * TR * Math.sin(0.6), TC[2] + z * TR * Math.cos(0.6))), thumbRoot = new Set(tb); grow(tb, TC, 0.07, TR, tCurl, tPsi); return { V, T, thumbRoot }; };
      const { V, T, thumbRoot } = shapeHand(null, 0.4, 0.6), VG = shapeHand(GRIP_BEND, GRIP_THUMB[0], GRIP_THUMB[1]).V, gripAt = []; grips.push({ name: m ? 'gripR' : 'gripL', hd, ps, V, VG, at: gripAt }); if (m) grips.push({ name: 'flatR', hd, ps, V, VG: shapeHand([0.03, 0.08, 0.13], 0.12, 0.22).V, at: gripAt });
      const HS = HSK, W = V.map(([u, y, z]) => at(hd, -ps * u * HS, y * HS, z * HS)),   /* HS: the hand's size against the body. The figure is heavy-set, with broad cuffs, and a true-to-life hand looked small on him (Troy) */
       N = V.map(() => new THREE.Vector3()), e1 = new THREE.Vector3(), e2 = new THREE.Vector3(), fn = new THREE.Vector3(), cen = new THREE.Vector3();
      for (const t of T) { const [a, b, c, ref] = t; e1.subVectors(W[b], W[a]); e2.subVectors(W[c], W[a]); fn.crossVectors(e1, e2); cen.copy(W[a]).add(W[b]).add(W[c]).multiplyScalar(1 / 3).sub(at(hd, -ps * ref[0] * HS, ref[1] * HS, ref[2] * HS)); if (fn.dot(cen) < 0) { t[1] = c; t[2] = b; fn.negate(); } N[a].add(fn); N[b].add(fn); N[c].add(fn); }   // every face turned outward; each point's facing is the sum of the faces round it, so the skin shades as one surface
      N.forEach((n, k) => { if (thumbRoot.has(k)) { const [u, , z] = V[k]; n.copy(hd.X).multiplyScalar(-ps * u / (0.0225 * 0.0225)).addScaledVector(hd.Z, z / (0.039 * 0.039)); } n.normalize(); });
      if (!HAND_AT[s]) { const bInv = sk.boneInverses[bi[s + 'Hand']], P = (u, y, z) => at(hd, -ps * u * HS, y * HS, z * HS).applyMatrix4(bInv), o = P(-0.03, 0.084, -0.004), top = P(-0.03, 0.084, -0.054), bk = P(0.02, 0.084, -0.004);
        if (!N2) HAND_AT[s] = { o, Y: top.clone().sub(o).normalize(), Z: bk.clone().sub(o).normalize(), k: top.distanceTo(o) / (0.05 * HS) }; }   // for a thing held in the fist: the middle of the palm, the way out past the forefinger and thumb (up, when the fist is upright), the way out through the back of the hand, and how long a metre is there
      if (m && !CIG_AT) { const bInv = sk.boneInverses[bi['RightHand']], P = (u, y, z) => at(hd, -ps * u * HS, y * HS, z * HS).applyMatrix4(bInv); CIG_AT = [P(-0.034, 0.112, -0.0245), P(0.058, 0.112, -0.0245)]; }   // where a cigarette lies in the right hand, in the hand bone's own terms: between the first two fingers, the lit end out past their backs
      for (const [a, b, c] of T) for (const k of [a, b, c]) { const q = W[k], n = N[k]; gripAt.push([pos.length, k]); pos.push(q.x, q.y, q.z); nor.push(n.x, n.y, n.z); uvs.push((R[0] + 0.5 * R[2]) / AT, 1 - (R[1] + clamp((V[k][1] + 0.024) / 0.19, 0.03, 0.97) * R[3]) / AT); si.push(hd.bone, hd.bone, 0, 0); sw.push(1, 0, 0, 0); } }
  }
  // legs: hip to the bloused cuff in one piece, bending at the knee; heavy jump boots
  for (const s of ['Left', 'Right']) {
    const th = lean(frame(s + 'UpLeg', s + 'Leg'), 'thigh'), sh = lean(frame(s + 'Leg', s + 'Foot'), 'shin'), ft = frame(s + 'Foot', s + 'ToeBase', up), toe = frame(s + 'ToeBase', bi[s + 'Toe_End'] !== undefined ? s + 'Toe_End' : J(s + 'ToeBase').add(fwd.clone().multiplyScalar(U * 0.08)), up), m = s === 'Right';
    if (F3) leg3(th, sh, s, m); else if (N2) leg2(th, sh, s, m); else tube([{ f: th, y: -0.09, w: 0.1, d: 0.11, v: 0 }, { f: th, y: 0.05, w: 0.128, d: 0.134, v: 0.1 }, { f: th, y: th.L * 0.55, w: 0.116, d: 0.122, v: 0.3 }, { f: th, y: th.L - 0.04, w: 0.096, d: 0.1, v: 0.46 }, { f: sh, y: 0, w: 0.09, d: 0.096, v: 0.5, b2: B(s + 'UpLeg'), k2: 0.5 }, { f: sh, y: 0.085, w: 0.096, d: 0.104, v: 0.6 }, { f: sh, y: sh.L * 0.36, w: 0.104, d: 0.11, v: 0.78 }, { f: sh, y: sh.L * 0.46, w: 0.114, d: 0.12, v: 0.88 }, { f: sh, y: sh.L * 0.515, w: 0.1, d: 0.104, v: 0.94 }, { f: sh, y: sh.L * 0.535, w: 0.072, d: 0.076, v: 0.97 }], A.leg, { n: 14, down: true, mirror: m });
    { const out = right.clone().multiplyScalar(m ? 1 : -1), ao = Math.atan2(out.dot(th.X), out.dot(th.Z)), thigh = lerpWD([[0.05, 0.128, 0.134], [th.L * 0.55, 0.116, 0.122], [th.L - 0.04, 0.096, 0.1]]);
      if (F3) { const big = lerpWD([[0.05, 0.124, 0.132], [th.L * 0.5, 0.117, 0.123], [th.L - 0.045, 0.105, 0.111]]);   // the big bellows pocket of the jump trousers: a box standing off the outside of the thigh from under the coat to above the knee, under a deep flap held by two buttons
        panel(th, big, ao - 0.82, ao + 0.82, th.L * 0.32, th.L * 0.88, 0.034, A.cargo, { down: true, edge: 0.06, cols: 4 }); panel(th, big, ao - 0.88, ao + 0.88, th.L * 0.3, th.L * 0.49, 0.046, A.cargo, { down: true, sub: [0, 0, 1, 0.42], edge: 0.06, cols: 4 });
        for (const q of [-0.5, 0.5]) stud(th, big, ao + q, th.L * 0.43, 0.056, 0.011, A.helmet, { down: true }); }
      else { panel(th, thigh, ao - 0.62, ao + 0.62, th.L * 0.28, th.L * 0.7, 0.03, A.cargo, { down: true }); panel(th, thigh, ao - 0.66, ao + 0.66, th.L * 0.27, th.L * 0.45, 0.042, A.cargo, { down: true, sub: [0, 0, 1, 0.42], edge: 0.1 }); } }
    if (F3) tube([{ f: sh, y: sh.L * 0.5, w: 0.052, d: 0.056, v: 0 }, { f: sh, y: sh.L * 0.62, w: 0.053, d: 0.058, v: 0.1 }, { f: sh, y: sh.L * 0.84, w: 0.046, d: 0.053, v: 0.3 }, { f: sh, y: sh.L + 0.03, w: 0.044, d: 0.06, v: 0.49 }], A.boot, { n: 12, down: true, caps: [true, false] });   // the jump boot's shaft: tall, to the middle of the shin, and slim: about half the width of the trouser leg that hangs over it
    else tube([{ f: sh, y: sh.L * 0.5, w: 0.074, d: 0.078, v: 0 }, { f: sh, y: sh.L * 0.525, w: 0.09, d: 0.094, v: 0.03 }, { f: sh, y: sh.L * 0.585, w: 0.088, d: 0.092, v: 0.085 }, { f: sh, y: sh.L * 0.595, w: 0.078, d: 0.083, v: 0.1 }, { f: sh, y: sh.L * 0.8, w: 0.07, d: 0.076, v: 0.3 }, { f: sh, y: sh.L + 0.03, w: 0.066, d: 0.082, v: 0.49 }], A.boot, { n: 12, down: true, caps: [true, false] });
    if (F3) { const af = Math.atan2(fwd.dot(sh.X), fwd.dot(sh.Z)), shaft = lerpWD([[sh.L * 0.5, 0.052, 0.056], [sh.L * 0.62, 0.053, 0.058], [sh.L * 0.84, 0.046, 0.053], [sh.L + 0.03, 0.044, 0.06]]);   // (close on the leg and narrowest at the ankle, as in the photograph of a jumper's boots he sent; about a quarter thinner than it was: Troy, 24 Dec, 19:50, "the leg and ankle part is still too thick")   // the laces: crossed up the front of the shaft from the instep to the top
      const P = (a, y, lift = 0) => { const [w, d] = shaft(y); return { p: at(sh, Math.sin(a) * w, y, Math.cos(a) * d), n: new THREE.Vector3().addScaledVector(sh.X, Math.sin(a) / w).addScaledVector(sh.Z, Math.cos(a) / d).normalize(), bone: sh.bone, lift }; };
      const y0 = sh.L * 0.565, dy = (sh.L * 1.0 - y0) / 6;
      panel(sh, shaft, af - 0.42, af + 0.42, sh.L * 0.545, sh.L + 0.012, 0.004, A.boot, { down: true, edge: 0.05, cols: 2, sub: [0.1, 0.006, 0.3, 0.034] });   // the tongue behind the laces: a strip of darker leather
      for (let k = 0; k < 6; k++) for (const q of [-1, 1]) ribbon([P(af - q * 0.34, y0 + k * dy, 0.004), P(af, y0 + (k + 0.5) * dy, 0.006), P(af + q * 0.34, y0 + (k + 1) * dy, 0.004)], 0.0085, 0.006, A.boot, { vTop: 0.75, vSide: 0.75, uAt: 0.03, sink: 0.15 }); }
    // the boot is one stiff piece: its foot is carried by the lower leg like its shaft, with no joint at the ankle
    { const lv = lean({ ...frame(s + 'Foot', J(s + 'Foot').add(fwd.clone().multiplyScalar(U * 0.2)), up), bone: B(s + 'Leg') }, 'boot'), G = J(s + 'Foot').sub(J(s + 'ToeBase')).dot(up) / U + 0.014, R = (y, w, d, v, lift = 0) => ({ f: lv, y, w, d, v, oz: -G + d + lift });
      if (F3) { const SO = 0.042, sole = (pts, top = SO, bot = 0) => tube([[pts[0][0], 0.004, 1], ...pts.map(([y, w]) => [y, w + 0.013, 0]),   /* (a thick sole: Troy, 24 Dec, 20:11, "right now it looks really thin"; half as thick again as it was, and a little wider than the boot all round) */ [pts[pts.length - 1][0], 0.004, 1]].map(([y, w, tip]) => ({ f: lv, y, w, d: tip ? 0.003 : (top - bot) / 2, v: 0.75, oz: -G + (top + bot) / 2 })), A.boot, { n: 12, down: true, turn: Math.PI, caps: [false, false], us: Array(13).fill(0.97) });
        // The low-poly jump boot: a short foot (Troy, 24 Dec, 19:36: "make the boots the actual feet shorter so they don't appear super long"; it is about three quarters the length it was first built) with a rounded toe under a raised cap, on a dark sole with a separate low heel.
        // (The foot runs up into the leg: Troy, 24 Dec, 20:23, "make the foot part of the boot blend in better with the ankle part. Right now it looks blocky". Round the ankle the foot is as narrow as the leg and stands as high as the ankle bone, so the leg goes down into it with no ledge behind or at the sides; from there the instep slopes down to the toe.)
        const RT = (y, w, top, v) => R(y, w, (top - SO) / 2, v, SO);
        tube([RT(-0.069, 0.03, 0.165, 0.52), RT(-0.062, 0.042, 0.195, 0.55), RT(-0.03, 0.0475, 0.205, 0.6), RT(0.022, 0.0485, 0.2, 0.66), RT(0.05, 0.052, 0.172, 0.72), RT(0.074, 0.058, 0.146, 0.78), RT(0.098, 0.064, 0.134, 0.84), R(0.102, 0.069, 0.052, 0.87, SO), R(0.128, 0.068, 0.05, 0.93, SO), R(0.146, 0.059, 0.045, 0.98, SO), R(0.156, 0.04, 0.035, 1, SO + 0.003)], A.boot, { n: 12, down: true, turn: Math.PI });
        sole([[-0.064, 0.032], [-0.048, 0.046], [-0.005, 0.05]]); sole([[-0.007, 0.05], [0.046, 0.06]], SO, SO - 0.016); sole([[0.044, 0.063], [0.076, 0.065], [0.112, 0.069], [0.138, 0.062], [0.155, 0.046], [0.162, 0.028]]); }
      else tube([R(-0.088, 0.036, 0.03, 0.52, 0.012), R(-0.06, 0.057, 0.058, 0.58), R(-0.005, 0.066, 0.074, 0.66), R(0.06, 0.07, 0.06, 0.76), R(0.125, 0.073, 0.047, 0.86), R(0.18, 0.068, 0.043, 0.94), R(0.212, 0.05, 0.034, 0.98, 0.004), R(0.226, 0.026, 0.02, 1, 0.012)], A.boot, { n: 12, down: true, turn: Math.PI }); }
  }
  // how each point of the head and nose moves for each way the face can be cut, measured on the head itself (x across, y up, z back; the face looks down -z)
  const mph = MORPHS.map(() => new Float32Array(pos.length));
  { const d = new THREE.Vector3(), HS = HSK; for (const G of grips) { const q = MORPHS.indexOf(G.name); for (const [pi, k] of G.at) { const a = G.V[k], b = G.VG[k]; d.set(0, 0, 0).addScaledVector(G.hd.X, -G.ps * (b[0] - a[0]) * HS * U).addScaledVector(G.hd.Y, (b[1] - a[1]) * HS * U).addScaledVector(G.hd.Z, (b[2] - a[2]) * HS * U); mph[q][pi] = d.x; mph[q][pi + 1] = d.y; mph[q][pi + 2] = d.z; } } }   // the closed hand, as what each point of the open one moves
  if (PAINTED)
  { const bell = (x, c, w) => Math.exp(-(((x - c) / w) ** 2)), sm = (a, b, x) => clamp((x - a) / (b - a), 0, 1), d = new THREE.Vector3(), put = (k, i, dx, dy, dz) => { d.set(0, 0, 0).addScaledVector(head.X, dx * U * 0.9).addScaledVector(head.Y, dy * U * 0.9).addScaledVector(head.Z, dz * U * 0.9); mph[k][i] += d.x; mph[k][i + 1] += d.y; mph[k][i + 2] += d.z; };
    for (let i = h0; i < n1; i += 3) { d.set(pos[i], pos[i + 1], pos[i + 2]).sub(head.o); const lx = d.dot(head.X) / U / 0.9, ly = d.dot(head.Y) / U / 0.9, lz = d.dot(head.Z) / U / 0.9, front = sm(0.03, -0.05, lz), side = Math.min(1, Math.abs(lx) / 0.08), sg = Math.sign(lx), rl = Math.hypot(lx, lz) || 1;
      put(0, i, sg * 0.014 * bell(ly, 0.028, 0.03) * side, 0, 0);   // jaw: its corners stand wider (a square jaw) or are drawn in (a narrow one)
      put(1, i, 0, -0.016 * sm(0.05, -0.005, ly) * front, 0);   // chin: longer or shorter
      put(2, i, 0, 0, -0.01 * sm(0.05, 0, ly) * front * (1 - side * 0.7));   // jut: the chin set forward or back
      { const w = 0.011 * bell(ly, 0.062, 0.026) * front * bell(Math.abs(lx), 0.06, 0.035); put(3, i, lx / rl * w, 0, lz / rl * w); }   // cheek: full or hollow
      put(4, i, 0, 0, -0.009 * bell(ly, 0.153, 0.013) * front * (1 - 0.5 * side));   // brow: a heavy ridge or a smooth one
      { const w = 0.008 * bell(ly, 0.094, 0.014) * bell(Math.abs(lx), 0.075, 0.025) * front; put(5, i, lx / rl * w, 0, lz / rl * w); }   // cheekbones: standing proud or flat
      if (i >= n0) { put(6, i, lx * 0.32, (ly - 0.1) * 0.2, (lz + 0.112) * 0.38);   // the nose: bigger or smaller,
        put(7, i, 0, -0.004 * sm(0.12, 0.075, ly), -0.01 * sm(0.13, 0.08, ly)); put(8, i, sg * 0.0055 * sm(0.115, 0.08, ly) * Math.min(1, Math.abs(lx) / 0.01), 0, 0); put(9, i, 0, 0, -0.008 * bell(ly, 0.118, 0.014)); }   // longer at the tip, broader at the base, high or scooped in the bridge
    } }
  else
  { const d = new THREE.Vector3();   // each way the face can be cut is the same head carved again with that much of it; what each point moved is kept
    MORPHS.forEach((name, q) => { const C2 = headCarve(shape, { [name]: 1 }, neckAt); for (const [pi, k] of headPts) { const a = headC.P[k], b2 = C2.P[k], dx = b2[0] - a[0], dy = b2[1] - a[1], dz = b2[2] - a[2]; if (!dx && !dy && !dz) continue;
      d.set(0, 0, 0).addScaledVector(head.X, dx * U).addScaledVector(head.Y, dy * U).addScaledVector(head.Z, dz * U); mph[q][pi] = d.x; mph[q][pi + 1] = d.y; mph[q][pi + 2] = d.z; } }); }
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
  if (!SOUP) weldFigure(g);
  if (F3) { const P = g.attributes.position, t = new Float32Array(P.count); for (let i = 0; i < P.count; i++) { const h = Math.sin(P.getX(i) * 127.1 + P.getY(i) * 311.7 + P.getZ(i) * 74.7) * 43758.5453; t[i] = h - Math.floor(h); } g.setAttribute('tone', new THREE.Float32BufferAttribute(t, 1)); }   // the number each point carries for the shade of its facets
  const mat = trooperMat(tex, sheet0);

  const mesh = new THREE.SkinnedMesh(g, mat); mesh.name = shapeName; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; holder.add(mesh); mesh.bind(sk, body.bindMatrix); shapes[shapeName] = mesh; stats['tris_' + shapeName] = g.index ? g.index.count / 3 : g.attributes.position.count / 3;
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
    mx.stopAllAction(); mx.uncacheRoot(src);
    // "Stand": a man standing straight, as a soldier stands. The skeleton's own idle is a fighting crouch (weight forward, one foot ahead, head down): right in a
    // fight, wrong on a parade ground. This one is made here from the pose the skeleton was bound in: legs straight, back and head upright, the arms brought down to
    // the sides, and a slow breath through the chest. Men standing in ranks or about the camp use it; sitting, aiming and the exercises keep the idle they were set on.
    { sk.pose(); src.updateMatrixWorld(true); const bw = new THREE.Quaternion(), a = new THREE.Vector3(), b = new THREE.Vector3(), want = new THREE.Vector3(), tq = new THREE.Quaternion(), bn = n => bones[sk.bones[bi[n]].name];
      const wp = n => bn(n).getWorldPosition(new THREE.Vector3()), up = wp('Head').sub(wp('Hips')).normalize(), right = wp('RightArm').sub(wp('LeftArm')).normalize(), fwd = new THREE.Vector3().crossVectors(up, right).normalize();   // up, his right and ahead, as the world sees them (the figure itself is measured in the skeleton's own space)
      const aim = (n, c, r, u, f) => { const B1 = bn(n), C1 = bn(c); src.updateMatrixWorld(true); B1.getWorldPosition(a); C1.getWorldPosition(b); b.sub(a).normalize(); want.set(0, 0, 0).addScaledVector(right, r).addScaledVector(up, u).addScaledVector(fwd, f).normalize();
        tq.setFromUnitVectors(b, want); B1.getWorldQuaternion(bw); B1.parent.getWorldQuaternion(pq); B1.quaternion.copy(pq.invert()).multiply(tq).multiply(bw); };
      for (const [S, sg] of [['Left', -1], ['Right', 1]]) { aim(S + 'Arm', S + 'ForeArm', sg * 0.15, -1, -0.02); aim(S + 'ForeArm', S + 'Hand', sg * 0.07, -1, 0.14); if (bi[S + 'HandMiddle1'] !== undefined) aim(S + 'Hand', S + 'HandMiddle1', sg * 0.02, -1, 0.16); }
      src.updateMatrixWorld(true); const tracks = [], T = [0, 2.3, 4.6], mine = {};
      for (const B1 of sk.bones) { const q = B1.quaternion.toArray(), nm = B1.name.replace(/^mixamorig:?/, ''); let q2 = q;
        if (nm === 'Spine1' || nm === 'Spine2') { B1.getWorldQuaternion(bw); B1.parent.getWorldQuaternion(pq); q2 = pq.invert().multiply(tq.setFromAxisAngle(right, -0.011)).multiply(bw).toArray(); }   // breathing in, the chest lifts a little
        if (q2 === q) q2 = tq.fromArray(q).multiply(bw.setFromAxisAngle(a.set(1, 0, 0), 0.0016)).toArray();   // every bone is given the least stir, never a held value: the animation only sets a bone again when its value has changed, and a bone it leaves alone would keep whatever a stance or a glance added to it, frame after frame, until the man was bent double (as Troy's phone showed)
        mine[B1.name + '.quaternion'] = [...q, ...q2, ...q]; }
      // every part the other clips move is given its place here too (from the clip of the bound pose), so nothing is left where the last clip put it
      for (const tr of C.TPose.tracks) { const quat = tr.name.endsWith('.quaternion'), n = quat ? 4 : 3, v = Array.from(tr.values.slice(0, n));
        tracks.push(quat ? new THREE.QuaternionKeyframeTrack(tr.name, T, mine[tr.name] || [...v, ...v, ...v]) : new THREE.VectorKeyframeTrack(tr.name, [0], v)); }
      C.Stand = new THREE.AnimationClip('Stand', 4.6, tracks); sk.pose(); src.updateMatrixWorld(true); } }
  stats.trooperTris = pos.length / 9; trooperSkin = tex; trooperSheet = sheet0;
}

