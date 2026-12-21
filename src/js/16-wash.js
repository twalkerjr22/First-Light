// ---------- water in the wash basins, and washing your face ----------
// A basin holds real-looking water: painted, glossy, never quite still. Washing is done the way a man does it: you step up to the basin, bend over it,
// the tap runs, your cupped hands bring water up to your face twice, and drops run down your sight for a moment afterwards.
const WASH = { basins: [], on: false, t: 0, b: null, from: null, bend: 0, hands: null, done: 0, tex: null }, WASH_T = 3.9;
function washTex() {   // the water as seen from above: deeper in the middle, the enamel showing pale at the rim, a few bright curls of light
  if (WASH.tex) return WASH.tex; const P = 128, cv = document.createElement('canvas'); cv.width = cv.height = P; const g = cv.getContext('2d');
  const gr = g.createRadialGradient(P / 2, P / 2, 4, P / 2, P / 2, P / 2); gr.addColorStop(0, '#4f93a6'); gr.addColorStop(0.55, '#6fb0bd'); gr.addColorStop(0.86, '#a9d6d8'); gr.addColorStop(1, '#d9eeec'); g.fillStyle = gr; g.fillRect(0, 0, P, P);
  g.lineCap = 'round'; for (const [r, a0, a1, w, al] of [[40, 3.5, 4.5, 5, 0.75], [27, 3.9, 4.6, 3, 0.55], [48, 0.5, 1.1, 3, 0.4], [18, 1.2, 2.0, 2.5, 0.35], [52, 5.2, 5.6, 2, 0.3]]) { g.strokeStyle = `rgba(255,255,255,${al})`; g.lineWidth = w; g.beginPath(); g.arc(P / 2, P / 2, r, a0, a1); g.stroke(); }
  g.strokeStyle = 'rgba(20,60,75,0.35)'; g.lineWidth = 7; g.beginPath(); g.arc(P / 2, P / 2, 57, 0.2, 2.6); g.stroke();   /* the rim's shadow lying on the water */
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.center.set(0.5, 0.5); return WASH.tex = t;
}
function washBasin(x, y, z, tapZ) {   // called as each basin is built: its water, two rings for ripples, and the thread of water from the tap
  const water = new THREE.Mesh(new THREE.CircleGeometry(0.168, 22).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: washTex(), roughness: 0.1, metalness: 0, transparent: true, opacity: 0.93 })); water.position.set(x, y, z); water.receiveShadow = true; scene.add(water);
  const rings = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.85, 1, 20).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false })); r.position.set(x, y + 0.002, z + 0.05); r.visible = false; scene.add(r); return r; });
  const run = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.011, 0.17, 6), new THREE.MeshBasicMaterial({ color: 0xd8eef2, transparent: true, opacity: 0.75, depthWrite: false })); run.position.set(x, y + 0.085, tapZ); run.visible = false; scene.add(run);
  const b = { x, y, z, water, rings, run, ph: x * 3.1 }; WASH.basins.push(b); return b;
}
function washHand(s) {   // a forearm in its sleeve and a real hand built about the wrist: palm, the heel of the thumb, four jointed fingers and a jointed thumb, cupped to hold water
  const g = new THREE.Group(), cloth = new THREE.MeshStandardMaterial({ color: 0x7d7248, roughness: 0.95, flatShading: true }), skin = new THREE.MeshStandardMaterial({ color: SK.light, roughness: 0.78, flatShading: true }), shade = new THREE.MeshStandardMaterial({ color: new THREE.Color(SK.light).multiplyScalar(0.86), roughness: 0.8, flatShading: true });
  const add = (to, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.frustumCulled = false; to.add(m); return m; };
  const bone = (r0, r1, L) => new THREE.CylinderGeometry(r0, r1, L, 7).rotateX(Math.PI / 2).translate(0, 0, -L / 2);   /* a length of finger running forward from its joint, thicker at the joint */
  const digit = (x, y, z, L, r, yaw, curl, curl2, parts) => { const k = new THREE.Group(); k.position.set(x, y, z); k.rotation.set(curl, yaw, 0, 'YXZ'); g.add(k); let at = k, len = L * parts[0]; add(at, bone(r, r * 0.92, len), skin); add(at, new THREE.SphereGeometry(r * 1.04, 6, 5), shade);
    for (let n = 1; n < parts.length; n++) { const q = new THREE.Group(); q.position.z = -len; q.rotation.x = curl2; at.add(q); at = q; const r0 = r * (1 - n * 0.09); len = L * parts[n]; add(at, bone(r0, r0 * 0.86, len), skin); add(at, new THREE.SphereGeometry(r0 * 1.03, 6, 5), shade); if (n === parts.length - 1) add(at, new THREE.SphereGeometry(r0 * 0.84, 6, 5), skin, 0, 0, -len); } };
  add(g, new THREE.CylinderGeometry(0.04, 0.054, 0.4, 8), cloth, 0, -0.004, 0.245, Math.PI / 2); add(g, new THREE.CylinderGeometry(0.047, 0.047, 0.036, 8), cloth, 0, -0.004, 0.046, Math.PI / 2);   /* sleeve and cuff */
  add(g, new THREE.CylinderGeometry(0.03, 0.034, 0.04, 8), skin, 0, -0.002, 0.012, Math.PI / 2).scale.set(1, 1, 0.62);   /* the wrist */
  add(g, new THREE.BoxGeometry(0.082, 0.026, 0.094), skin, 0, 0, -0.047); add(g, new THREE.BoxGeometry(0.086, 0.024, 0.03), skin, 0, 0.003, -0.082);   /* the palm, a little wider across the knuckles */
  add(g, new THREE.SphereGeometry(0.023, 7, 5), shade, s * 0.026, 0.008, -0.026).scale.set(1, 0.6, 1.35);   /* the heel of the thumb */
  [[0.031, 0.07, 0.0098], [0.0105, 0.078, 0.0102], [-0.0105, 0.073, 0.0098], [-0.031, 0.058, 0.0088]].forEach(([x, L, r], n) => digit(s * x, 0.004, -0.096, L, r, s * (0.1 - n * 0.07), 0.3 + n * 0.03, 0.42, [0.45, 0.3, 0.25]));   /* index to little finger, fanned a touch and curled up */
  digit(s * 0.043, 0.004, -0.022, 0.062, 0.0115, -s * 0.72, 0.22, 0.3, [0.55, 0.45]);   /* the thumb, on the outside of the cup */
  g.position.x = s * 0.047; g.rotation.set(0, s * 0.32, s * 0.42); return g;   /* the two hands lie edge to edge, little fingers together, tilted in to make a bowl */
}
function washStart() {
  if (mode !== 'play' || WASH.on || !WASH.basins.length) return; const p = player; let b = WASH.basins[0]; for (const q of WASH.basins) if (Math.abs(q.x - p.x) < Math.abs(b.x - p.x)) b = q;
  if (!WASH.hands) { const h = WASH.hands = new THREE.Group(); h.add(washHand(-1), washHand(1)); h.visible = false; camera.add(h); }
  Object.assign(WASH, { on: true, t: 0, b, done: 0, from: { x: p.x, z: p.z, yaw: p.yaw, pitch: p.pitch } }); p.vx = p.vz = 0; p.crouch = false; mode = 'wash';
  burst(5200, 0.7, 3.1, 0.045, 'highpass', 0.35); burst(900, 0.9, 3.1, 0.03, 'bandpass', 0.35);   /* the tap running */
}
function washSplash() {   // water in the face: the sound, the basin stirred, your sight blurred and running with drops
  burst(1700, 1.1, 0.34, 0.3, 'bandpass'); burst(520, 0.8, 0.3, 0.22, 'lowpass', 0.04); for (let i = 0; i < 4; i++) tone(700 + Math.random() * 900, 0.06, 0.05, 'sine', 0.1 + i * 0.07, 300);
  const wet = $('wet'), box = $('drops'); wet.style.transition = 'none'; wet.style.opacity = 1; void wet.offsetWidth; wet.style.transition = 'opacity 1.5s ease-out'; wet.style.opacity = 0;
  for (let i = 0; i < 18; i++) { const d = document.createElement('i'), s = 7 + Math.random() * Math.random() * 30; d.style.cssText = `left:${4 + Math.random() * 92}%;top:${Math.random() * 78}%;width:${s}px;height:${s * (1.1 + Math.random() * 0.5)}px;animation-duration:${1.6 + Math.random() * 2.2}s;--fall:${30 + Math.random() * 150}px`; box.append(d); setTimeout(() => d.remove(), 4000); }
  const r = WASH.b.rings; r[0].userData.t = 0; r[1].userData.t = -0.25;
}
const washKey = (t, k) => { for (let i = 1; i < k.length; i++) if (t <= k[i][0]) { const a = k[i - 1], b = k[i], u = smooth(0, 1, (t - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], u)); } return k[k.length - 1].slice(1); };
const WASH_HANDS = [[0, -0.6, -0.4, 0.3], [0.4, -0.6, -0.4, 0.3], [0.85, -0.13, -0.56, 0.3], [1.05, -0.14, -0.57, 0.36], [1.4, -0.12, -0.27, 1.05], [1.65, -0.15, -0.26, 1.0], [2.05, -0.13, -0.56, 0.3], [2.25, -0.14, -0.57, 0.36], [2.6, -0.12, -0.27, 1.05], [2.9, -0.16, -0.26, 1.0], [3.35, -0.6, -0.4, 0.3], [9, -0.6, -0.4, 0.3]];   // time, then where the cupped hands are in front of your eyes (down, out) and how far they are tipped up to the face
const WASH_BEND = [[0, 0], [0.55, 1], [1.2, 1], [1.42, 1.22], [1.7, 1.05], [2.4, 1], [2.62, 1.22], [2.95, 1.05], [3.3, 0.8], [3.9, 0]];   // how far you are bent over the basin: deeper as the water comes up
function washTick(dt) {
  for (const b of WASH.basins) { if (Math.abs(b.x - player.x) + Math.abs(b.z - player.z) > 14) continue; b.ph += dt; const stir = WASH.on && WASH.b === b ? 1 : 0;   /* water is never quite still: the lights on it turn slowly and it breathes */
    b.water.rotation.y = Math.sin(b.ph * 0.5) * 0.5 + b.ph * (0.05 + stir * 0.9); const s = 1 + Math.sin(b.ph * (1.7 + stir * 6)) * (0.006 + stir * 0.012); b.water.scale.set(s, 1, s); b.run.visible = !!stir && WASH.t > 0.35 && WASH.t < 3.4; if (b.run.visible) b.run.scale.x = b.run.scale.z = 0.8 + Math.sin(b.ph * 31) * 0.25;
    for (const r of b.rings) { const t = r.userData.t; if (t == null) continue; r.userData.t = t + dt; const u = (t + dt) / 0.9; r.visible = u > 0 && u < 1; if (u >= 1) { r.userData.t = null; continue; } const k = 0.03 + Math.max(0, u) * 0.13; r.scale.set(k, 1, k); r.material.opacity = 0.7 * (1 - u); } }
  if (!WASH.on) return; const p = player, b = WASH.b, f = WASH.from, t = WASH.t += dt, e = smooth(0, 0.5, t), out = smooth(3.3, WASH_T, t);
  p.x = lerp(f.x, b.x, e); p.z = lerp(f.z, b.z - 0.66, e); p.yaw = f.yaw + Math.atan2(Math.sin(Math.PI - f.yaw), Math.cos(Math.PI - f.yaw)) * e; WASH.bend = washKey(t, WASH_BEND)[0]; p.pitch = lerp(lerp(f.pitch, -0.74 - (WASH.bend - 1) * 0.5, smooth(0, 0.6, t)), Math.min(f.pitch, 0), out);
  const [hy, hz, hr] = washKey(t, WASH_HANDS), h = WASH.hands; h.visible = t > 0.4 && t < 3.36; h.position.set(0, hy + (t > 1.4 && t < 1.65 || t > 2.6 && t < 2.9 ? Math.sin(t * 40) * 0.006 : 0), hz); h.rotation.x = hr;
  if (WASH.done === 0 && t > 1.4 || WASH.done === 1 && t > 2.6) { WASH.done++; washSplash(); }
  if (t >= WASH_T) { WASH.on = false; WASH.bend = 0; h.visible = false; p.yaw = ((p.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; mode = 'play'; toast('Washed.'); }
}
function washView() {   // bent over the basin: your eyes come down and forward
  if (!WASH.bend) return; const p = player, k = WASH.bend; camera.position.y -= 0.3 * k; camera.position.x -= Math.sin(p.yaw) * 0.2 * k; camera.position.z -= Math.cos(p.yaw) * 0.2 * k;
}
