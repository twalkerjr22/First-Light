// ---------- the look test: a few exhibits side by side, to choose a direction before anything changes in the real game ----------
// Only built when LOOK is set (dist/look, or ?look on the test page). The same soldier stands twice, once turning his face to you
// and blinking, once as he is now; the first squad tent is built in the calmer look with a lantern that lights at night, and the third is left as it is.
const LT = { k: 0, night: false, lamp: null, glow: null, bulb: null, at: 'faces', e0: 0, sun0: null, fog0: null, bar: null };
const LOOK_SPOTS = { faces: [61.2, 26.3, Math.PI, -0.04, 'The same man twice. Left: he turns to you and blinks, as the men in the game now do. Right: as they were.'], calm: [72, 33.0, Math.PI, -0.2, 'New tent: calmer surfaces, round things shaded round, a lantern that lights at night.'], old: [90, 33.0, Math.PI, -0.2, 'Current tent, for comparison.'] };
function lookBuild() {
  const a = makeMan('od4', 62.0, 29.4, Math.PI, 'stand'), b = makeMan('od4', 60.4, 29.4, Math.PI, 'stand'); a.name = 'New'; b.name = 'Current'; a.keep = b.keep = true; b.eyes = false;
  const lx = 72.22, ly = 2.12, lz = 36;   // the lantern in the first tent, and the glow of its canvas from outside
  LT.lamp = new THREE.PointLight(0xffc48a, 0, 11, 1.6); LT.lamp.position.set(lx, ly, lz); scene.add(LT.lamp);
  LT.bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd08a).multiplyScalar(9), fog: false })); LT.bulb.position.set(lx, ly - 0.07, lz); LT.bulb.visible = false; scene.add(LT.bulb);
  const A = 2.36, H = 1.86, T = 4.02, v = [], quad = (p, q, r, s) => v.push(...p, ...q, ...r, ...p, ...r, ...s), X = 72, Z = 36;
  for (const [sx, sz, tx, tz] of [[-1, 1, 1, 1], [1, 1, 1, -1], [-1, -1, -1, 1], [1, -1, -1, -1]]) { const p = [X + sx * A, 0.05, Z + sz * A], q = [X + tx * A, 0.05, Z + tz * A]; quad(p, q, [q[0], H, q[2]], [p[0], H, p[2]]); v.push(p[0], H, p[2], q[0], H, q[2], X, T, Z); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  LT.glow = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff9a3c).multiplyScalar(2.2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); LT.glow.renderOrder = 3; scene.add(LT.glow);
}
function lookGo(where) { let [x, z, yaw, pitch, text] = LOOK_SPOTS[where]; const p = player; LT.at = where; if (where === 'faces' && innerHeight > innerWidth) z -= 1.3; /* a tall screen stands further back to see both */ Object.assign(p, { x, z, yaw, pitch, vx: 0, vz: 0 }); p.y = Math.max(heightAt(x, z), floorAt(x, z)); lookCaption(text); for (const d of doors) d.open = true; }
function lookCaption(text) { $('objK').textContent = 'Look test \u00B7 ' + (LT.night ? 'night' : 'day'); $('objV').textContent = text || LOOK_SPOTS[LT.at][4]; $('objSteps').textContent = ''; if (LT.bar) LT.bar.style.top = innerHeight > innerWidth ? Math.round(Math.max(178, $('objV').getBoundingClientRect().bottom + 14)) + 'px' : ''; }   // on a tall screen the buttons sit under the caption, however many lines it runs to
function lookNight(on) { LT.night = on; DAY.t = on ? 1352 : 1140; daySnap(); beacon.visible = false; lookCaption(); if (LT.bar) LT.bar.lastChild.textContent = on ? 'Day' : 'Night'; }
function lookStart() {   // straight into camp, clock stopped, nothing saved
  save = fixSave(blank()); DAY.rate = 0; DAY.t = 1140; beginRoam(); start(); LT.e0 = renderer.toneMappingExposure; LT.sun0 = sunLight.color.clone(); LT.fog0 = scene.fog.color.clone(); lookNight(false); lookGo('faces');
  if (!LT.bar) { const bar = LT.bar = document.createElement('div'); bar.id = 'lookbar'; for (const [label, fn] of [['Faces', () => lookGo('faces')], ['New tent', () => lookGo('calm')], ['Current tent', () => lookGo('old')], ['Night', () => lookNight(!LT.night)]]) { const b = document.createElement('button'); b.className = 'ghost sm'; b.textContent = label; b.onclick = e => { e.stopPropagation(); fn(); b.blur(); }; bar.append(b); } document.body.append(bar); }
}
addEventListener('keydown', e => { if (!LOOK || mode !== 'play') return; if (e.code === 'Digit1') lookGo('faces'); if (e.code === 'Digit2') lookGo('calm'); if (e.code === 'Digit3') lookGo('old'); if (e.code === 'Digit4') lookNight(!LT.night); });
const lookMoon = new THREE.Color(0x8ea6ff), lookFog = new THREE.Color(0x39415e);
function lookStep(dt) {   // night as light, not as a wash over the picture: the sun goes down to a moon, and the lantern comes up
  if (!LT.sun0) return; const k = LT.k = lerp(LT.k, LT.night ? 1 : 0, 1 - Math.exp(-dt * 2.2));
  renderer.toneMappingExposure = LT.e0 * lerp(1, 0.3, k); sunLight.intensity = lerp(7.5, 1.5, k); sunLight.color.lerpColors(LT.sun0, lookMoon, k); scene.fog.color.lerpColors(LT.fog0, lookFog, k);
  scene.environmentIntensity = lerp(0.95, 0.5, k); scene.backgroundIntensity = lerp(0.62, 0.2, k); sunDisc.material.opacity = 1 - k;
  const inside = Math.abs(camP.x - 72) < 2.5 && Math.abs(camP.z - 36) < 2.5;   // the canvas only glows for someone outside it
  LT.lamp.intensity = k * 15; LT.bulb.visible = k > 0.05; LT.glow.material.opacity = lerp(LT.glow.material.opacity, inside ? 0 : k * 0.42, 1 - Math.exp(-dt * 8));
  if (LT.bar) LT.bar.classList.toggle('hidden', mode !== 'play');
}
