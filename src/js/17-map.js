// ---------- the map ----------
let mapCv = null, bigOpen = false, miniT = 0;
function buildMap() {   // a painted map of the whole area: forest, earth, the lie of the land, and every building
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true; g.drawImage(splatCanvas, 0, 0, S, S);
  const im = g.getImageData(0, 0, S, S), d = im.data, hAt = (i, j) => heightAt((i / S - 0.5) * WORLD, (j / S - 0.5) * WORLD);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = (j * S + i) * 4, earth = smooth(90, 150, d[k]), shadeT = d[k + 1] / 255, lit = clamp(1 + (hAt(i - 1, j - 1) - hAt(i + 1, j + 1)) * 0.11, 0.62, 1.4), tree = 1 - smooth(0.55, 0.98, shadeT);
    const r = lerp(lerp(126, 62, tree), 205, earth), gg = lerp(lerp(158, 96, tree), 172, earth), b = lerp(lerp(74, 50, tree), 120, earth); d[k] = clamp(r * lit, 0, 255); d[k + 1] = clamp(gg * lit, 0, 255); d[k + 2] = clamp(b * lit, 0, 255); d[k + 3] = 255; }
  g.putImageData(im, 0, 0); const m = S / WORLD, X = x => (x + WORLD / 2) * m;
  for (const f of footprints) { const tentLike = f[1] - f[0] < 8; g.fillStyle = tentLike ? '#cdbf8c' : '#4a3a2e'; g.fillRect(X(f[0] + 0.7), X(f[2] + (tentLike ? 0.8 : 1.3)), (f[1] - f[0] - 1.4) * m, (f[3] - f[2] - (tentLike ? 1.5 : 2)) * m); g.strokeStyle = 'rgba(20,18,12,.8)'; g.lineWidth = 1; g.strokeRect(X(f[0] + 0.7), X(f[2] + (tentLike ? 0.8 : 1.3)), (f[1] - f[0] - 1.4) * m, (f[3] - f[2] - (tentLike ? 1.5 : 2)) * m); }
  g.strokeStyle = 'rgba(70,50,30,.9)'; g.lineWidth = 1; g.beginPath(); g.moveTo(X(-120), X(13.9)); g.lineTo(X(-120), X(-38)); g.lineTo(X(-4.4), X(-38)); g.moveTo(X(4.4), X(-38)); g.lineTo(X(156), X(-38)); g.lineTo(X(156), X(13.9)); g.moveTo(X(156), X(26.1)); g.lineTo(X(156), X(76)); g.lineTo(X(-120), X(76)); g.lineTo(X(-120), X(26.1)); g.stroke();   /* the fence right round the camp, open at the three gates */
  g.fillStyle = '#4a3524'; g.fillRect(X(121), X(CZ - 3.1), 14 * m, 6.2 * m); g.strokeStyle = 'rgba(40,30,20,.9)'; g.lineWidth = 1; for (const hx of [61, 69, 77, 110]) { g.beginPath(); g.moveTo(X(hx), X(CZ - 3.2)); g.lineTo(X(hx), X(CZ + 3.2)); g.stroke(); }
  g.fillStyle = '#b3a37a'; g.fillRect(X(RXO - 47.9), X(RZ - 14), 0.9 * m + 1, 28 * m);
  mapCv = c;
}
const GLYPH = {   // little pictures for the map, drawn around (0,0) at about 16 px
  bed(g) { g.fillStyle = '#f4ead0'; g.strokeStyle = '#1b1c15'; g.lineWidth = 1.6; g.beginPath(); g.rect(-8, -1, 16, 6); g.fill(); g.stroke(); g.fillStyle = '#8a2f26'; g.fillRect(-2, -1, 10, 6); g.strokeRect(-2, -1, 10, 6); g.fillStyle = '#f4ead0'; g.beginPath(); g.rect(-8, -6, 3, 11); g.fill(); g.stroke(); g.fillRect(-4.5, -3.5, 4, 2.5); },
  chest(g) { g.fillStyle = '#566038'; g.strokeStyle = '#1b1c15'; g.lineWidth = 1.6; g.beginPath(); g.rect(-7, -5, 14, 10); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-7, -1.5); g.lineTo(7, -1.5); g.stroke(); g.fillStyle = '#e3b25a'; g.fillRect(-1.5, -3, 3, 3.6); },
  goal(g) { g.fillStyle = '#ffc24d'; g.strokeStyle = '#1b1c15'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -8); g.lineTo(7, 0); g.lineTo(0, 8); g.lineTo(-7, 0); g.closePath(); g.fill(); g.stroke(); },
  flag(g) { g.strokeStyle = '#1b1c15'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-4, 8); g.lineTo(-4, -8); g.stroke(); g.fillStyle = '#c23b34'; g.beginPath(); g.moveTo(-3, -8); g.lineTo(8, -4.5); g.lineTo(-3, -1); g.closePath(); g.fill(); g.stroke(); },
  peak(g) { g.fillStyle = '#9a968b'; g.strokeStyle = '#1b1c15'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, -8); g.lineTo(9, 7); g.lineTo(-9, 7); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -8); g.lineTo(3.4, -2.4); g.lineTo(-3.4, -2.4); g.closePath(); g.fill(); },
  gate(g) { g.strokeStyle = '#1b1c15'; g.lineWidth = 5; g.beginPath(); g.moveTo(-6, 7); g.lineTo(-6, -5); g.lineTo(6, -5); g.lineTo(6, 7); g.stroke(); g.strokeStyle = '#e8d9a8'; g.lineWidth = 2.4; g.stroke(); },
  tower(g) { g.strokeStyle = '#1b1c15'; g.lineWidth = 1.8; g.fillStyle = '#b98f55'; g.beginPath(); g.rect(-5, -8, 10, 6); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-4, -2); g.lineTo(-6, 8); g.moveTo(4, -2); g.lineTo(6, 8); g.moveTo(-5, 3); g.lineTo(5, 3); g.stroke(); },
  capt(g) { g.fillStyle = '#ffd34d'; g.strokeStyle = '#1b1c15'; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.6 : 8.5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); },
  course(g) { g.strokeStyle = '#1b1c15'; g.lineWidth = 5; g.beginPath(); g.moveTo(-7, 6); g.lineTo(-7, -3); g.moveTo(7, 6); g.lineTo(7, -3); g.moveTo(-9, -2); g.lineTo(9, -2); g.stroke(); g.strokeStyle = '#d7b377'; g.lineWidth = 2.4; g.stroke(); },
  range(g) { g.fillStyle = '#f1ead8'; g.strokeStyle = '#1b1c15'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 7.5, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 4.4, 0, 7); g.stroke(); g.fillStyle = '#c23b34'; g.beginPath(); g.arc(0, 0, 2, 0, 7); g.fill(); },
  water(g) { g.fillStyle = '#6fb6e0'; g.strokeStyle = '#1b1c15'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -7); g.quadraticCurveTo(6.5, 1, 0, 6); g.quadraticCurveTo(-6.5, 1, 0, -7); g.closePath(); g.fill(); g.stroke(); },
  hale(g) { g.fillStyle = '#ffd34d'; g.strokeStyle = '#1b1c15'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1b1c15'; g.fillRect(-1.2, -4.5, 2.4, 5.6); g.fillRect(-1.2, 2.4, 2.4, 2.4); },
};
function mapMarks() {   // everything worth an icon, with its name for the big map
  const a = [{ t: 'gate', x: 0, z: -38, n: 'Camp gate' }, { t: 'flag', x: HQ.x - 6.4, z: HQ.z + 9.4, n: 'Headquarters' }, { t: 'tower', x: JUMP.x, z: JUMP.z, n: 'Jump tower' }, { t: 'gate', x: 156, z: 20, n: 'Main gate', small: true }, { t: 'gate', x: -120, z: 20, n: 'West gate', small: true }, { t: 'peak', x: PEAK.x, z: PEAK.z, n: 'Currahee summit' }];
  a.push({ t: 'course', x: 52, z: CZ, n: 'Obstacle course', up: true }, { t: 'range', x: RXO - 45, z: RZ, n: 'Rifle range', up: true }); for (const [x, z] of waterPoints) a.push({ t: 'water', x, z, small: true });
  if (cadre.rourke) a.push({ t: 'capt', x: cadre.rourke.x, z: cadre.rourke.z }, { t: 'hale', x: cadre.hale.x, z: cadre.hale.z });
  if (home.chest) a.push({ t: 'chest', x: home.chest.x, z: home.chest.z, pin: true, off: [9, 5], small: true }, { t: 'bed', x: home.bed.x, z: home.bed.z, n: 'Your bunk and footlocker', pin: true, off: [-7, -5] });
  if (beacon.visible) a.push({ t: 'goal', x: beacon.position.x, z: beacon.position.z, pin: true });
  return a;
}
function drawMap(g, size, cx, cz, range, round) {   // centre (cx, cz) in metres, showing `range` metres to each edge, north up
  const R = size / 2, sc = R / range, k = mapCv.width / WORLD; g.save(); g.clearRect(0, 0, size, size);
  if (round) { g.beginPath(); g.arc(R, R, R, 0, 7); g.clip(); } g.fillStyle = '#39452a'; g.fillRect(0, 0, size, size);
  g.imageSmoothingEnabled = true; g.drawImage(mapCv, (cx + WORLD / 2 - range) * k, (cz + WORLD / 2 - range) * k, range * 2 * k, range * 2 * k, 0, 0, size, size);
  const P = (x, z) => [R + (x - cx) * sc, R + (z - cz) * sc], gs = size / (round ? 150 : 520) * (round ? 1 : 1.15);
  g.fillStyle = '#b8e07a'; g.strokeStyle = '#1b1c15'; g.lineWidth = 1.2; for (const r of mates) { const [x, y] = P(r.x, r.z); g.beginPath(); g.arc(x, y, 2.6 * gs + 1, 0, 7); g.fill(); g.stroke(); }
  for (const mk of mapMarks()) { let [x, y] = P(mk.x, mk.z); const dx = x - R, dy = y - R, d = Math.hypot(dx, dy), lim = R - 13 * gs; let edge = false; if (round ? d > lim : (Math.abs(dx) > lim || Math.abs(dy) > lim)) { if (!mk.pin || !round) { if (round || Math.abs(dx) > R || Math.abs(dy) > R) continue; } else { x = R + dx / d * lim; y = R + dy / d * lim; edge = true; } } else if (mk.off && round) { x += mk.off[0] * gs; y += mk.off[1] * gs; }
    if (!round && mk.small) continue;
    g.save(); g.translate(x, y); g.scale(gs, gs); if (edge) { g.globalAlpha = 0.95; g.save(); g.rotate(Math.atan2(dy, dx)); g.fillStyle = '#ffc24d'; g.beginPath(); g.moveTo(12, 0); g.lineTo(7, -4); g.lineTo(7, 4); g.closePath(); g.fill(); g.restore(); } GLYPH[mk.t](g); g.restore();
    if (!round && mk.n) { g.font = `${Math.round(13 * gs)}px Oswald, "Arial Narrow", sans-serif`; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = 'rgba(15,16,12,.85)'; g.fillStyle = '#f1ead8'; const ly = mk.t === 'gate' || mk.up ? y - 15 * gs : y + 22 * gs; g.strokeText(mk.n, x, ly); g.fillText(mk.n, x, ly); } }
  { const [x, y] = P(player.x, player.z); g.save(); g.translate(x, y); g.rotate(-player.yaw); g.scale(gs, gs); g.fillStyle = '#fff'; g.strokeStyle = '#1b1c15'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, -9); g.lineTo(6.5, 7); g.lineTo(0, 3.5); g.lineTo(-6.5, 7); g.closePath(); g.fill(); g.stroke(); g.restore(); }
  if (round) { g.fillStyle = '#f1ead8'; g.strokeStyle = 'rgba(15,16,12,.85)'; g.lineWidth = 3; g.font = `600 ${Math.round(15 * gs)}px Oswald, sans-serif`; g.textAlign = 'center'; g.strokeText('N', R, 17 * gs); g.fillText('N', R, 17 * gs); }
  g.restore();
}
function toggleBig(on = !bigOpen) { bigOpen = on; $('bigmap').classList.toggle('hidden', !on); if (on) { drawMap($('big').getContext('2d'), 900, 0, -112, 262, false); $('legend').textContent = 'White arrow: you \u00B7 green dots: your platoon \u00B7 star: Capt. Rourke \u00B7 drops: water \u00B7 amber diamond: objective \u00B7 ' + (TOUCH ? 'tap to close' : 'M to close'); } }
$('mini').addEventListener('click', () => toggleBig()); $('bigmap').addEventListener('click', () => toggleBig(false));

