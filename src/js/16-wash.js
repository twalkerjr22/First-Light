// ---------- water in the latrine: the wash basins, and showers you can stand under ----------
// A basin holds real-looking water: painted, glossy, never quite still. A shower is turned on at its valve: water falls from the rose as drops (a few hundred short streaks,
// each one thrown out, pulled down and broken on the boards), it hisses, the boards darken, and if you stand under it your sight blurs and runs with water.
const WASH = { basins: [], showers: [], tex: null, wet: 0, dropT: 0, hissT: 0 };
function washTex() {   // the water as seen from above: deeper in the middle, the enamel showing pale at the rim, a few bright curls of light
  if (WASH.tex) return WASH.tex; const P = 128, cv = document.createElement('canvas'); cv.width = cv.height = P; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(P / 2, P / 2, 4, P / 2, P / 2, P / 2); gr.addColorStop(0, '#4f93a6'); gr.addColorStop(0.55, '#6fb0bd'); gr.addColorStop(0.86, '#a9d6d8'); gr.addColorStop(1, '#d9eeec'); g.fillStyle = gr; g.fillRect(0, 0, P, P);
  g.lineCap = 'round'; for (const [r, a0, a1, w, al] of [[40, 3.5, 4.5, 5, 0.75], [27, 3.9, 4.6, 3, 0.55], [48, 0.5, 1.1, 3, 0.4], [18, 1.2, 2.0, 2.5, 0.35], [52, 5.2, 5.6, 2, 0.3]]) { g.strokeStyle = `rgba(255,255,255,${al})`; g.lineWidth = w; g.beginPath(); g.arc(P / 2, P / 2, r, a0, a1); g.stroke(); }
  g.strokeStyle = 'rgba(20,60,75,0.35)'; g.lineWidth = 7; g.beginPath(); g.arc(P / 2, P / 2, 57, 0.2, 2.6); g.stroke();   /* the rim's shadow lying on the water */
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.center.set(0.5, 0.5); return WASH.tex = t;
}
function washBasin(x, y, z) {   // called as each basin is built: its water
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.168, 22).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: washTex(), roughness: 0.1, metalness: 0, transparent: true, opacity: 0.93 })); water.position.set(x, y, z); water.receiveShadow = true; scene.add(water);
  const b = { x, y, z, water, ph: x * 3.1 }; WASH.basins.push(b); return b;
}
function fpHand(s, grip = 0, thumb = null) {   // thumb: { out, up, bend, len, at, r } for a thumb laid along something instead of wrapped round it: how far it stands out sideways from the fingers, how far it lifts toward the palm, the bend of its tip, its length, how far up the hand from the wrist it starts, and how thick it is
   // grip (0 to 1): the fingers closed round something, as on a rifle (29 Dec, for Lt. Mercer's hands on his M1); 0 is the cupped hand it was built as
   // Your own hand, for things done in first person: a forearm in its sleeve and a hand built about the wrist (palm, the heel of the thumb, four jointed fingers, a jointed thumb), cupped.
  // Built for washing your face at a basin, which Troy then dropped in favour of the showers; kept, unused for now, for eating, cards and holding things.
  const g = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ color: 0x7d7248, roughness: 0.95, flatShading: true }), skin = new THREE.MeshStandardMaterial({ color: SK.light, roughness: 0.78, flatShading: true }), shade = new THREE.MeshStandardMaterial({ color: new THREE.Color(SK.light).multiplyScalar(0.86), roughness: 0.8, flatShading: true });
  const add = (to, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.frustumCulled = false; to.add(m); return m; };
  const bone = (r0, r1, L) => new THREE.CylinderGeometry(r0, r1, L, 7).rotateX(Math.PI / 2).translate(0, 0, -L / 2);   /* a length of finger running forward from its joint, thicker at the joint */
  const digit = (x, y, z, L, r, yaw, curl, curl2, parts) => { const k = new THREE.Group(); k.position.set(x, y, z); k.rotation.set(curl, yaw, 0, 'YXZ'); g.add(k); let at = k, len = L * parts[0]; add(at, bone(r, r * 0.92, len), skin); add(at, new THREE.SphereGeometry(r * 1.04, 6, 5), shade);
    for (let n = 1; n < parts.length; n++) { const q = new THREE.Group(); q.position.z = -len; q.rotation.x = curl2; at.add(q); at = q; const r0 = r * (1 - n * 0.09); len = L * parts[n]; add(at, bone(r0, r0 * 0.86, len), skin); add(at, new THREE.SphereGeometry(r0 * 1.03, 6, 5), shade); if (n === parts.length - 1) add(at, new THREE.SphereGeometry(r0 * 0.84, 6, 5), skin, 0, 0, -len); } };
  add(g, new THREE.CylinderGeometry(0.04, 0.054, 0.4, 8), cloth, 0, -0.004, 0.245, Math.PI / 2); add(g, new THREE.CylinderGeometry(0.047, 0.047, 0.036, 8), cloth, 0, -0.004, 0.046, Math.PI / 2);   /* sleeve and cuff */
  add(g, new THREE.CylinderGeometry(0.03, 0.034, 0.04, 8), skin, 0, -0.002, 0.012, Math.PI / 2).scale.set(1, 1, 0.62);   /* the wrist */
  add(g, new THREE.BoxGeometry(0.082, 0.026, 0.094), skin, 0, 0, -0.047); add(g, new THREE.BoxGeometry(0.086, 0.024, 0.03), skin, 0, 0.003, -0.082);   /* the palm, a little wider across the knuckles */
  add(g, new THREE.SphereGeometry(0.023, 7, 5), shade, s * 0.026, 0.008, -0.026).scale.set(1, 0.6, 1.35);   /* the heel of the thumb */
  [[0.031, 0.07, 0.0098], [0.0105, 0.078, 0.0102], [-0.0105, 0.073, 0.0098], [-0.031, 0.058, 0.0088]].forEach(([x, L, r], n) => digit(s * x, 0.004, -0.096, L, r, s * (0.1 - n * 0.07) * (1 - grip * 0.7), lerp(0.3 + n * 0.03, 0.95 + n * 0.05, grip), lerp(0.42, 1.0, grip), [0.45, 0.3, 0.25]));   /* index to little finger, fanned a touch and curled up */
  if (thumb) { const tr = thumb.r || 0.0125; digit(s * 0.04, 0.006, -thumb.at, thumb.len, tr, -s * thumb.out, thumb.up, thumb.bend, [0.55, 0.45]); add(g, new THREE.SphereGeometry(tr * 1.35, 8, 6), skin, s * 0.03, 0.005, -thumb.at * 0.6).scale.set(1, 0.8, 2.1); }   /* (with the ball of the thumb behind it, from the wrist) */
  else digit(s * 0.043, 0.004, -0.022, 0.062, 0.0115, -s * lerp(0.72, 0.5, grip), lerp(0.22, 0.75, grip), lerp(0.3, 0.55, grip), [0.55, 0.45]);   /* the thumb, on the outside of the cup */
  if (grip) return g;   /* (whoever asked for a gripping hand puts it where the thing is) */
  g.position.x = s * 0.047; g.rotation.set(0, s * 0.32, s * 0.42); return g;   /* the two hands lie edge to edge, little fingers together, tilted in to make a bowl */
}
const SHOWER_N = 320, SPLASH_N = 70;
function showerHead(x, y, z, floorY, vx, vy) {   // called as each rose is built: where the water leaves it, the floor it falls to, and where its valve is
  const pos = new Float32Array(SHOWER_N * 6), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xe4f4f7, transparent: true, opacity: 0.62, depthWrite: false })); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
  const sp = new Float32Array(SPLASH_N * 3), sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const mist = new THREE.Points(sgeo, new THREE.PointsMaterial({ color: 0xf0fafb, size: 0.028, transparent: true, opacity: 0.7, depthWrite: false })); mist.frustumCulled = false; mist.visible = false; scene.add(mist);
  const pool = new THREE.Mesh(new THREE.CircleGeometry(0.62, 18).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x1d1a16, roughness: 0.15, transparent: true, opacity: 0, depthWrite: false })); pool.position.set(x, floorY + 0.012, z); scene.add(pool);   /* the boards go dark and shine where the water lands */
  const S = { x, y, z, floorY, on: false, live: 0, wet: 0, rain, mist, pool, pos, sp, p: new Float32Array(SHOWER_N * 3).fill(-99), v: new Float32Array(SHOWER_N * 3), q: new Float32Array(SPLASH_N * 3).fill(-99), w: new Float32Array(SPLASH_N * 3), ql: new Float32Array(SPLASH_N) };
  WASH.showers.push(S);
  usables.push({ x: vx - 0.5, z, reach: 1.35, label: () => S.on ? 'Turn the shower off' : 'Turn the shower on', act: () => { S.on = !S.on; tone(S.on ? 520 : 400, 0.09, 0.08, 'triangle', 0, S.on ? 700 : 300); burst(900, 2, 0.08, 0.15, 'bandpass'); WASH.hissT = 0; }, hl: { c: [vx, vy + 0.4, z], s: [0.22, 1.25, 0.24] } });
  return S;
}
function wetDrops(n) {   // drops on your sight: each one beads, runs a little way down and is gone
  const box = $('drops'); if (box.children.length > 70) return;
  for (let i = 0; i < n; i++) { const d = document.createElement('i'), s = 6 + Math.random() * Math.random() * 30; d.style.cssText = `left:${2 + Math.random() * 96}%;top:${Math.random() * 82}%;width:${s}px;height:${s * (1.1 + Math.random() * 0.5)}px;animation-duration:${1.5 + Math.random() * 2.4}s;--fall:${30 + Math.random() * 170}px`; box.append(d); setTimeout(() => d.remove(), 4100); }
}
function washTick(dt) {
  const pl = player; let under = 0, near = 99;
  for (const b of WASH.basins) { if (Math.abs(b.x - pl.x) + Math.abs(b.z - pl.z) > 14) continue; b.ph += dt; b.water.rotation.y = Math.sin(b.ph * 0.5) * 0.5 + b.ph * 0.05; const s = 1 + Math.sin(b.ph * 1.7) * 0.006; b.water.scale.set(s, 1, s); }   /* water is never quite still: the lights on it turn slowly and it breathes */
  for (const S of WASH.showers) { const d = Math.hypot(S.x - pl.x, S.z - pl.z);
    S.wet = clamp(S.wet + (S.on ? dt / 1.5 : -dt / 25), 0, 1); S.pool.material.opacity = 0.5 * S.wet; if (!S.on && !S.live || d > 40) { S.rain.visible = S.mist.visible = false; continue; }
    if (S.on) { near = Math.min(near, d); if (d < 0.5) under = Math.max(under, 1 - d / 0.5 * 0.4); }
    const { p, v, q, w, ql, pos, sp } = S; let born = S.on ? Math.ceil(SHOWER_N * dt / 0.45) : 0, live = 0, qi = (Math.random() * SPLASH_N) | 0;
    for (let i = 0; i < SHOWER_N; i++) { const a = i * 3;
      if (p[a + 1] < S.floorY) { if (p[a + 1] > -50) { p[a + 1] = -99; for (let k = 0; k < 2; k++) { qi = (qi + 7) % SPLASH_N; if (ql[qi] <= 0) { const c = qi * 3, an = Math.random() * 6.283, sv = 0.3 + Math.random() * 0.9; q[c] = p[a]; q[c + 1] = S.floorY + 0.02; q[c + 2] = p[a + 2]; w[c] = Math.cos(an) * sv; w[c + 1] = 0.7 + Math.random() * 1.1; w[c + 2] = Math.sin(an) * sv; ql[qi] = 0.16 + Math.random() * 0.14; break; } } }   /* it breaks on the boards into a little spray */
        if (born > 0 && Math.random() < 0.6) { born--; const an = Math.random() * 6.283, r = Math.sqrt(Math.random()) * 0.065; p[a] = S.x + Math.cos(an) * r; p[a + 1] = S.y - Math.random() * 0.06; p[a + 2] = S.z + Math.sin(an) * r; v[a] = Math.cos(an) * r * 7.5 + (Math.random() - 0.5) * 0.12; v[a + 1] = -2.3 - Math.random() * 0.9; v[a + 2] = Math.sin(an) * r * 7.5 + (Math.random() - 0.5) * 0.12; } }
      if (p[a + 1] > -50) { v[a + 1] -= 9.8 * dt; p[a] += v[a] * dt; p[a + 1] += v[a + 1] * dt; p[a + 2] += v[a + 2] * dt; live++; }
      const o = i * 6, tl = 0.03; pos[o] = p[a]; pos[o + 1] = p[a + 1]; pos[o + 2] = p[a + 2]; pos[o + 3] = p[a] - v[a] * tl; pos[o + 4] = p[a + 1] - v[a + 1] * tl; pos[o + 5] = p[a + 2] - v[a + 2] * tl; }
    for (let i = 0; i < SPLASH_N; i++) { const c = i * 3; if (ql[i] > 0) { ql[i] -= dt; w[c + 1] -= 9.8 * dt; q[c] += w[c] * dt; q[c + 1] += w[c + 1] * dt; q[c + 2] += w[c + 2] * dt; if (ql[i] <= 0) q[c + 1] = -99; } sp[c] = q[c]; sp[c + 1] = q[c + 1]; sp[c + 2] = q[c + 2]; }
    S.live = live; S.rain.visible = S.mist.visible = live > 0; S.rain.geometry.attributes.position.needsUpdate = true; S.mist.geometry.attributes.position.needsUpdate = true; }
  if (near < 12 && (WASH.hissT -= dt) <= 0) { WASH.hissT = 0.8; const vol = (under ? 0.11 : 0.075) * clamp(1.15 - near / 12, 0, 1); burst(under ? 2600 : 4600, 0.5, 1.15, vol, under ? 'bandpass' : 'highpass'); burst(1300, 0.6, 1.15, vol * 0.55, 'bandpass'); }   /* the hiss of it, nearer and duller when it is on your head */
  if (under !== WASH.wet) { WASH.wet = under; const wet = $('wet'); wet.style.transition = 'opacity ' + (under ? 0.25 : 1.6) + 's ease-out'; wet.style.opacity = under ? 0.45 + under * 0.25 : 0; }
  if (under && (WASH.dropT -= dt) <= 0) { WASH.dropT = 0.12; wetDrops(2); }
  if (under && (WASH.underT = (WASH.underT || 0) + dt) > 4) spirit(5, 'A shower', 'shower');   /* a few seconds under the water, once a day */
}
