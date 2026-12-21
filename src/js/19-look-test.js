// ---------- the look test: a few exhibits side by side, to choose a direction before anything changes in the real game ----------
// Only built when LOOK is set (dist/look, or ?look on the test page). The same soldier stands twice, once turning his face to you
// and blinking, once as he is now; the first squad tent is built in the calmer look with a lantern that lights at night, and the third is left as it is.
const LT = { lamp: null, glow: null, bulb: null, at: 'faces', bar: null, fast: 0 };
const LOOK_SPOTS = {   // where each button drops you, and what it says: x, z, yaw, pitch, note
  faces: () => [65.2, 26.3, Math.PI, -0.04, 'The same man twice. Left: the carved style on trial. Right: the style the game has now.'],
  mess: () => [68.9, MESS.z, -Math.PI / 2, -0.12, 'Mess call. Take a plate here, then sit at the marked seat behind you. The men are already at table.'],
  bunk: () => { const h = home.bed, t = home.lidDir; return [h.x + 2.4, h.z + t * 1.9, Math.atan2(2.4, t * 1.3), -0.18, 'Your barracks. Your bunk is the one with the red blanket.']; } };
function lookBuild() {
  const a = makeMan('od4c', 66.0, 29.4, Math.PI, 'stand'), b = makeMan('od4', 64.4, 29.4, Math.PI, 'stand');   /* on the grass between two tents of the first row */ a.name = 'Carved'; b.name = 'Current'; a.keep = b.keep = true; a.o.scale.setScalar(1.03); b.o.scale.setScalar(1); if (a.B.Head) a.B.Head.scale.set(0.93, 0.95, 0.93); if (b.B.Head) b.B.Head.scale.set(1, 1, 1);   /* the carved man stands a little taller with a smaller head, which with his leaner build gives the longer-limbed look of the style; the other is the plain current build */
  const lx = TENTS.x + 0.22, ly = 2.12, lz = TENTS.z;   // the lantern in the first tent, and the glow of its canvas from outside
  LT.lamp = new THREE.PointLight(0xffc48a, 0, 11, 1.6); LT.lamp.position.set(lx, ly, lz); scene.add(LT.lamp);
  LT.bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd08a).multiplyScalar(9), fog: false })); LT.bulb.position.set(lx, ly - 0.07, lz); LT.bulb.visible = false; scene.add(LT.bulb);
  const A = 2.36, H = 1.86, T = 4.02, v = [], quad = (p, q, r, s) => v.push(...p, ...q, ...r, ...p, ...r, ...s), X = TENTS.x, Z = TENTS.z;
  for (const [sx, sz, tx, tz] of [[-1, 1, 1, 1], [1, 1, 1, -1], [-1, -1, -1, 1], [1, -1, -1, -1]]) { const p = [X + sx * A, 0.05, Z + sz * A], q = [X + tx * A, 0.05, Z + tz * A]; quad(p, q, [q[0], H, q[2]], [p[0], H, p[2]]); v.push(p[0], H, p[2], q[0], H, q[2], X, T, Z); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  LT.glow = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff9a3c).multiplyScalar(2.2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); LT.glow.renderOrder = 3; scene.add(LT.glow);
}
function lookGo(where) { let [x, z, yaw, pitch, text] = LOOK_SPOTS[where](); const p = player; LT.at = where; if (p.seat) mealRise(); if (where === 'faces' && innerHeight > innerWidth) z -= 1.3; /* a tall screen stands further back to see both */
  if (where === 'mess' && DAY.block !== 'mess') { DAY.t = (DAY.t < 450 ? 450 : DAY.t < 720 ? 720 : DAY.t < 1020 ? 1020 : 450) + 14; daySnap(); }   /* straight to the next meal, with the men already at table */
  Object.assign(p, { x, z, yaw, pitch, vx: 0, vz: 0 }); p.y = Math.max(heightAt(x, z), floorAt(x, z)); toast(text); for (const d of doors) setDoor(d, true); }
function lookBarPos() { if (LT.bar) LT.bar.style.top = innerHeight > innerWidth ? Math.round(Math.max(186, $('objective').getBoundingClientRect().bottom + 12)) + 'px' : ''; }   // on a tall screen the buttons sit under the heading, however many lines it runs to
function lookHour() { DAY.t = (Math.floor(DAY.t / 60) * 60 + 60) % 1440; daySnap(); lookBarPos(); }   // on to the top of the next hour, everyone dropped where he belongs
const LOOK_RATES = [[DAY_RATE, 'Clock: normal', 'Normal clock: an hour passes in about 73 seconds, reveille to lights out in 20 minutes'], [8, 'Clock: fast', 'Fast clock: an hour in about eight seconds, a whole day in three minutes'], [30, 'Clock: fastest', 'Fastest clock: an hour in two seconds, a whole day in under a minute']];
function lookFast(b) { LT.fast = ((LT.fast | 0) + 1) % 3; const [rate, label, note] = LOOK_RATES[LT.fast]; DAY.rate = rate; b.textContent = label; toast(note); }   // each press steps the clock's speed
function lookStart() {   // straight into camp at mid-morning, the clock running, nothing saved
  save = fixSave(blank()); DAY.rate = DAY_RATE; LT.fast = 0; if (LT.bar) LT.bar.children[1].textContent = 'Clock: normal'; DAY.t = 600; beginRoam(); start(); daySnap(); lookGo('faces');
  if (!LT.bar) { const bar = LT.bar = document.createElement('div'); bar.id = 'lookbar'; for (const [label, fn] of [['+1 hour', lookHour], ['Clock: normal', lookFast], ['Mess', () => lookGo('mess')], ['Bunk', () => lookGo('bunk')], ['Style', () => lookGo('faces')]]) { const b = document.createElement('button'); b.className = 'ghost sm'; b.textContent = label; b.onclick = e => { e.stopPropagation(); fn(b); b.blur(); }; bar.append(b); } document.body.append(bar); }
  lookBarPos();
}
addEventListener('keydown', e => { if (!LOOK || mode !== 'play') return; if (e.code === 'Digit1') lookHour(); if (e.code === 'Digit2') lookFast(LT.bar.children[1]); if (e.code === 'Digit3') lookGo('mess'); if (e.code === 'Digit4') lookGo('bunk'); if (e.code === 'Digit5') lookGo('faces'); });
function lookStep(dt) {   // the first tent's lantern and the glow of its canvas come up with the game's own night
  if (!LT.bar) return; const k = SKY.night || 0, inside = Math.abs(camP.x - TENTS.x) < 2.5 && Math.abs(camP.z - TENTS.z) < 2.5;   // the canvas only glows for someone outside it
  LT.lamp.intensity = 0; LT.bulb.visible = k > 0.05; LT.glow.material.opacity = lerp(LT.glow.material.opacity, inside ? 0 : k * 0.42, 1 - Math.exp(-dt * 8));
  LT.bar.classList.toggle('hidden', mode !== 'play');
}
