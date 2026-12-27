// ---------- the look test: a few exhibits side by side, to choose a direction before anything changes in the real game ----------
// Only built when LOOK is set (dist/look, or ?look on the test page). The same soldier stands twice, once turning his face to you
// and blinking, once as he is now; the first squad tent is built in the calmer look with a lantern that lights at night, and the third is left as it is.
const LT = { lamp: null, glow: null, bulb: null, at: 'faces', bar: null, fast: 0 };
const LOOK_SPOTS = {   // where each button drops you, and what it says: x, z, yaw, pitch, note
  faces: () => [65.2, 30.3, 0, -0.03, 'Five of your platoon. Press Faces again for the next five.'],   // you stand to the south of them, so the sun is on their faces
  crawl: () => { if (!men.some(m => m.o.visible && m.mode === 'crawl')) { DAY.t = 540; daySnap(); } return [95, CZ + 2.8, 0, -0.24, 'Beside the wire on the obstacle course. 2nd Platoon is taking it: give it a few seconds and they come under the wire in front of you, one after another.']; },   // (Troy, 26 Dec: "How do I test crawl?" A thing that happens far off and only at some hours gets a button)
  hurdles: () => { if (!men.some(m => m.o.visible && m.mode === 'run' && inLane(m))) { DAY.t = 540; daySnap(); } return [73, CZ + 2.5, 0, -0.05, 'Between two of the log hurdles on the obstacle course. 2nd Platoon is taking it: give it a few seconds and they come over the logs past you, one after another.']; },
  range: () => { if (!men.some(m => m.o.visible && m.mode === 'aim')) { DAY.t = 600; daySnap(); } return [-98, -6, Math.PI / 2 - 0.3, -0.03, 'Coming up to the rifle range. Your platoon is in front of you: some shooting, the rest waiting their turn.']; },   // where the walk from camp arrives, with the whole platoon in view (Troy, 23 Dec: the frame rate "absolutely tanks" on the way here); this puts him, and the Speed test, straight on the spot
  mess: () => [68.9, MESS.z, -Math.PI / 2, -0.12, 'Mess call. Take a plate here, then sit at the marked seat behind you. The men are already at table.'],
  bunk: () => { const h = home.bed, t = home.lidDir; return [h.x + 2.4, h.z + t * 1.9, Math.atan2(2.4, t * 1.3), -0.18, 'Your barracks. Your bunk is the one with the red blanket.']; } };
function lookBuild() {
  // the exhibit: six of the platoon stood in a row between two tents of the first row, to look at their faces side by side (they are the real men: at night they are in their bunks)
  const lx = TENTS.x + 0.22, ly = 2.12, lz = TENTS.z;   // the lantern in the first tent, and the glow of its canvas from outside
  LT.lamp = new THREE.PointLight(0xffc48a, 0, 11, 1.6); LT.lamp.position.set(lx, ly, lz); scene.add(LT.lamp);
  LT.bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd08a).multiplyScalar(9), fog: false })); LT.bulb.position.set(lx, ly - 0.07, lz); LT.bulb.visible = false; scene.add(LT.bulb);
  const A = 2.36, H = 1.86, T = 4.02, v = [], quad = (p, q, r, s) => v.push(...p, ...q, ...r, ...p, ...r, ...s), X = TENTS.x, Z = TENTS.z;
  for (const [sx, sz, tx, tz] of [[-1, 1, 1, 1], [1, 1, 1, -1], [-1, -1, -1, 1], [1, -1, -1, -1]]) { const p = [X + sx * A, 0.05, Z + sz * A], q = [X + tx * A, 0.05, Z + tz * A]; quad(p, q, [q[0], H, q[2]], [p[0], H, p[2]]); v.push(p[0], H, p[2], q[0], H, q[2], X, T, Z); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  LT.glow = new THREE.Mesh(gg, new THREE.MeshBasicMaterial({ color: new THREE.Color(0xff9a3c).multiplyScalar(2.2), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); LT.glow.renderOrder = 3; scene.add(LT.glow);
}
function lookGo(where, quiet) { let [x, z, yaw, pitch, text] = LOOK_SPOTS[where](); const p = player; LT.at = where; LT.turns = LT.walks = false; if (LT.row) { LT.row.forEach(m => { m.ctrl = m.ctrl0; m.lookRun = false; if (m.gun) m.gun.visible = true; }); LT.row = null; daySnap(); } if (p.seat) mealRise(); if (where === 'faces' && innerHeight > innerWidth) z -= 1.3; /* a tall screen stands further back to see both */
  if (where === 'mess' && DAY.block !== 'mess') { DAY.t = (DAY.t < 450 ? 450 : DAY.t < 720 ? 720 : DAY.t < 1020 ? 1020 : 450) + 14; daySnap(); }   /* straight to the next meal, with the men already at table */
  Object.assign(p, { x, z, yaw, pitch, vx: 0, vz: 0 }); p.y = Math.max(heightAt(x, z), floorAt(x, z)); if (!quiet) toast(text); for (const d of doors) setDoor(d, true); }
// The rebuilt soldier beside today's (24 Dec). One press puts the middle man of the five in the rebuilt figure and leaves the four round him as they are today, so the two
// stand side by side in the same light; a second press puts every helmeted man in camp in it; a third puts everyone back. Nothing else changes.
const LOOK_FIG = ['Helmets: on', 'Helmets: off'];   // every man in a helmet is the low-poly soldier with one of the approved heads; this takes the helmets off to see the faces and hair whole
function lookFigApply() { for (const m of men) figSet(m, true, false, LT.fig ? 2 : 1); }
function lookMen() { try { sessionStorage.setItem('fl_men', SMOOTH_MEN ? 'faceted' : 'smooth'); } catch (e) { toast('This browser will not let the page keep the choice.'); return; } toast(SMOOTH_MEN ? 'Loading the faceted men…' : 'Loading the smooth men…'); setTimeout(() => location.reload(), 350); }   // smooth men or faceted men: every man is built one way or the other at load, so the page loads again
function lookBody(b) { GPT_BODY = !GPT_BODY; b.textContent = GPT_BODY ? "Body: ChatGPT's" : 'Body: ours'; lookFigApply(); toast(GPT_BODY ? "Every man wears ChatGPT's body." : 'Our own body.'); }   // the body, uniform and helmet ChatGPT drafted, on our skeleton and under our heads, to judge beside our own
function lookFig(b) { LT.fig = LT.fig ? 0 : 1; b.textContent = LOOK_FIG[LT.fig]; lookFigApply(); toast(LT.fig ? 'Helmets off.' : 'Helmets on.'); }
// Five men in PT kit go round in front of you: a jog, flat out, tiring, spent, a trudge, and a stop to get their wind back; then again (27 Dec, with the recorded runs of 09-loco.js).
const LOOK_RUN = [['Jogging', 3, 12, 0], ['Flat out', 5.6, 7, 0.1], ['Tiring', 4.6, 10, 0.72], ['Worn out, still running', 3.8, 10, 1], ['Too spent to run', 1.2, 8.1, 1], ['Getting their wind back', 0, 13, 0.75]];   // what, metres a second, seconds, how tired (the running comes to three times round, so they always stop in front of you)
function lookRuns() {
  lookGo('faces', true); DAY.t = 372; daySnap(); const p = player; Object.assign(p, { x: -4, z: -7.6, yaw: 0, pitch: -0.05, vx: 0, vz: 0 }); p.y = heightAt(p.x, p.z);
  const names = ['Sgt. Whitlock', 'Pvt. Hollis', 'Pfc. Marchetti', 'Pvt. Brennan', 'Pvt. Avery'], row = names.map(n => mates.find(m => m.name === n)).filter(Boolean), R = 2.6, HALF = 10, LAP = 4 * HALF + 2 * Math.PI * R, S = { t: 0, k: -1, s: 14.4 };
  const at = q => { q = ((q % LAP) + LAP) % LAP; if (q < 2 * HALF) return [-HALF + q, R]; q -= 2 * HALF; if (q < Math.PI * R) { const a = q / R; return [HALF + Math.sin(a) * R, Math.cos(a) * R]; } q -= Math.PI * R; if (q < 2 * HALF) return [HALF - q, -R]; q -= 2 * HALF; const a = q / R; return [-HALF - Math.sin(a) * R, -Math.cos(a) * R]; };
  LT.at = 'runs'; row.forEach((m, i) => { m.ctrl0 = m.ctrl; m.lookRun = true; m.ctrl = (s, dt) => {
    if (i === 0) { S.t += dt; const all = LOOK_RUN.reduce((a, r) => a + r[2], 0); let u = S.t % all, k = 0; while (u >= LOOK_RUN[k][2]) { u -= LOOK_RUN[k][2]; k++; } if (k !== S.k) { S.k = k; toast(LOOK_RUN[k][0]); if (k === 0) S.s = 14.4; } S.s += LOOK_RUN[k][1] * dt; }
    const q = S.s - i * 2.3, a = at(q), b = at(q + 0.2), L = LOOK_RUN[Math.max(0, S.k)]; s.x = -4 + a[0]; s.z = -14.6 + a[1]; s.yaw = s.home = Math.atan2(b[0] - a[0], b[1] - a[1]); s.speed = L[1]; s.mode = L[1] > 2.4 ? 'run' : L[1] > 0 ? 'walk' : 'stand'; s.easy = true; s.lift = 0; s.aim = false; s.path = null; if (s.gun) s.gun.visible = false;
    s.tire = lerp(s.tire || 0, clamp(L[3] * (0.8 + 0.4 * hash(s.i, 61)), 0, 1), 1 - Math.exp(-dt * 0.5)); }; });
  LT.row = row; row.forEach(m => { m.ctrl(m, 0.016); kitStep(m, true); }); }
// Morning exercise (27 Dec, with 09-exercise.js): your platoon on the parade ground, you in front of it. Each press goes on to the next of the five, from the moment before it starts.
const LOOK_PT = ['Jumping jacks', 'Squats', 'Push-ups', 'Sit-ups', 'Burpees'];
function lookPT(i) { lookGo('faces', true); LT.at = 'pt'; DAY.t = 374; RT.clock = Math.ceil(RT.clock / PTX.cycle) * PTX.cycle + PTSET[i].at - 1.6; daySnap(); const p = player; Object.assign(p, { x: FORM.x + 4.4, z: FORM.z - 5.6, yaw: Math.PI - 0.3, pitch: -0.12, vx: 0, vz: 0 }); p.y = heightAt(p.x, p.z); toast(LOOK_PT[i]); }
function lookFaces() {   // five of the platoon come and stand in a row to be looked at; press again for the next five. They go back to their day when you leave
  const n = mates.length; if (LT.row) LT.row.forEach(m => { m.ctrl = m.ctrl0; m.lookRun = false; if (m.gun) m.gun.visible = true; }); LT.rowN = LT.row ? (LT.rowN + 5) % n : (LT.rowN || 0); const row = []; for (let k = 0; k < Math.min(5, n); k++) row.push(mates[(LT.rowN + k) % n]);
  LT.row = null; lookGo('faces'); row.forEach((m, k) => { m.ctrl0 = m.ctrl; m.ctrl = s => { if (LT.walks) {   /* a few yards along the row, stop, face about, back again: to watch a man step off and come to rest */ const v = 1.35, far = 3.6, T = far / v, P = 2 * (2.4 + T), u = (performance.now() / 1000 + k * 0.5) % P, back = u >= P / 2, w = back ? u - P / 2 : u, x0 = 60.6 + k * 1.6, going = w >= 2.4, d = going ? (w - 2.4) * v : 0;
      s.x = back ? x0 + far - d : x0 + d; s.z = 27.9; s.yaw = s.home = back ? -1.5708 : 1.5708; s.mode = going ? 'walk' : 'stand'; s.easy = true; s.speed = going ? v : 0; s.lift = 0; s.aim = false; if (s.gun) s.gun.visible = false; return; }
    s.x = 63.88 + k * (LT.ease || LT.turns ? 1.05 : 0.66); s.z = 27.9; s.yaw = s.home = LT.turns ? [0, 1.57, 3.14, -1.57][Math.floor(performance.now() / 3200 + k * 0.37) % 4] : 0; s.mode = 'stand'; s.easy = !!LT.ease || !!LT.turns; s.speed = 0; s.lift = 0; s.aim = false; if (s.gun) s.gun.visible = false; };   /* standing easy, whatever the hour had them doing, and without the rifle across their chests */ m.ctrl(m); }); LT.row = row; lookFigApply(); toast(row.map(m => m.name).join(' \u00B7 ')); }
// The row at attention or standing easy (26 Dec): at ease they stand a little apart, shift their weight, pass a word and blink, which is what the movement work is judged by.
function lookEase(b) { LT.ease = !LT.ease; b.textContent = LT.ease ? 'Row: at ease' : 'Row: attention'; toast(LT.ease ? 'At ease. Step back or to one side to watch them talk: close in front they turn to you.' : 'Attention.'); }
// The notices the game shows when something changes with the men, one on each press, so they can be seen and heard without doing the thing that causes them. Nothing is changed by it.
const LOOK_NOTICES = [
  { kind: 'morale', main: 'Morale', why: 'You ate with the men', good: true },
  { kind: 'man', main: 'Sgt. Whitlock', why: 'You stopped to talk', good: true },
  { kind: 'man', main: '6 of your men', why: 'You ate at their table', good: true },
  { kind: 'man', main: 'Sgt. Whitlock \u00B7 Warming to you', why: 'He\u2019s warming to you.', good: true, big: true, level: 1 },
  { kind: 'morale', main: 'Platoon morale \u00B7 Good', why: 'The platoon is in good spirits.', good: true, big: true, level: 2 },
  { kind: 'man', main: 'Pvt. Oyler \u00B7 Would follow you anywhere', why: 'He\u2019d follow you anywhere.', good: true, big: true, level: 3 },
  { kind: 'morale', main: 'Morale', why: 'You weren\u2019t at chow', good: false },
  { kind: 'morale', main: 'Platoon morale \u00B7 Low', why: 'The platoon is low.', good: false, big: true, level: 0 },
];
function lookNotice() { LT.note = ((LT.note ?? -1) + 1) % LOOK_NOTICES.length; menQ.length = 0; menT = 0; menGap = 0; menCard({ ...LOOK_NOTICES[LT.note] }); }
function lookBarPos() {   // the test buttons take whatever room is free at the top and never sit on anything: beside the heading on a wide screen, under it on a tall one. Measured, because the heading changes length and a phone gets turned
  const bar = LT.bar; if (!bar || bar.classList.contains('hidden')) return; const o = $('objective').getBoundingClientRect(), side = [$('back'), $('kitB')].map(e => e.getBoundingClientRect()).filter(r => r.width), W = innerWidth, s = bar.style;
  s.transform = 'none'; s.flexWrap = 'wrap';
  if (innerHeight > W) { const top = Math.round(Math.max(o.bottom, 40) + 10), beside = [...side, ...($('clock') ? [$('clock').getBoundingClientRect()] : [])].filter(r => r.width && r.bottom > top - 4), lim = beside.length ? Math.min(...beside.map(r => r.left)) : W; s.left = '10px'; s.top = top + 'px'; s.width = ''; s.maxWidth = Math.round(lim - 20) + 'px'; s.justifyContent = 'flex-start'; }
  else { const L = Math.round(Math.max(o.right, 0) + 8), R = Math.round(Math.min(W, ...side.map(r => r.left)) - 8); s.left = L + 'px'; s.top = '6px'; s.width = Math.max(140, R - L) + 'px'; s.maxWidth = 'none'; s.justifyContent = 'center'; }
}
for (const ev of ['resize', 'orientationchange']) addEventListener(ev, () => { lookBarPos(); setTimeout(lookBarPos, 350); });   // a turned phone: once now and once when the page has settled
function lookSmoke() {   // see the smoking without waiting for it or looking for it (Troy, 22 Dec: "I haven't found anyone smoking"): the clock goes to off duty if it is not there, the four nearest smokers who are standing about light up one after another, and you are stood in front of the first
  if (DAY.block !== 'free') { DAY.t = 18 * 60 + 6; daySnap(); lookBarPos(); LT.smokeT = 0.5; toast('Off duty \u00B7 finding a smoker'); } else lookSmokeGo();   // the men are dropped at their off-duty places on the next step, so the choosing waits half a second for them to be there
}
function lookSmokeGo() {
  const ms = mates.filter(m => smokerOf(m) && !m.cards && !cardSeatOf(m.k) && m.sitK <= 0 && !m.asleep).sort((a, b) => Math.hypot(a.x - player.x, a.z - player.z) - Math.hypot(b.x - player.x, b.z - player.z)).slice(0, 4);
  ms.forEach((m, k) => { m.sm = m.sm || { st: 'wait', t: 0, next: 0, n: 0 }; m.sm.day = save.day || 1; if (m.sm.st === 'wait') m.sm.next = 1.2 + k * 2.5; });
  if (ms.length) { const m = ms[0], sy = Math.sin(m.yaw), cy = Math.cos(m.yaw); Object.assign(player, { x: m.x + sy * 2.6 - cy * 0.4, z: m.z + cy * 2.6 + sy * 0.4, vx: 0, vz: 0, pitch: 0.04 }); player.yaw = Math.atan2(-(m.x - player.x), -(m.z - player.z)); player.y = Math.max(heightAt(player.x, player.z), floorAt(player.x, player.z)); m.salCd = Math.max(m.salCd || 0, 30); }
  toast(ms.length ? ms.map(m => m.name).join(', ') + (ms.length > 1 ? ' are lighting up' : ' is lighting up') + ' \u00B7 ' + ms[0].name + ' is in front of you' : 'No smoker is standing about just now');
}
function lookHour() { DAY.t = (Math.floor(DAY.t / 60) * 60 + 60) % 1440; daySnap(); lookBarPos(); }   // on to the top of the next hour, everyone dropped where he belongs
const LOOK_RATES = [[DAY_RATE, 'Clock: normal', 'Normal clock: an hour passes in about 73 seconds, reveille to lights out in 20 minutes'], [8, 'Clock: fast', 'Fast clock: an hour in about eight seconds, a whole day in three minutes'], [30, 'Clock: fastest', 'Fastest clock: an hour in two seconds, a whole day in under a minute']];
// Sharp: how many dots the picture is drawn with, stepped down a press at a time, so Troy can judge on his own screen what a softer picture looks like and read what it
// buys in frames a second beside it (23 Dec: "let's see what a softer picture looks like? Can you add a button?"). Nothing else changes: the same glow, smoothing and shadows.
const LOOK_SHARP = [1, 0.85, 0.75, 0.6, 0.5];
function lookSharp(b) { if (SPD.on) return; LT.sharp = ((LT.sharp | 0) + 1) % LOOK_SHARP.length; const k = LOOK_SHARP[LT.sharp], v = PR * k; renderer.setPixelRatio(v); if (composer) { composer.setPixelRatio(v); composer.setSize(innerWidth, innerHeight); }
  b.textContent = 'Sharp: ' + Math.round(k * 100) + '%'; toast(k === 1 ? 'Full sharpness: ' + Math.round(innerWidth * v) + ' \u00D7 ' + Math.round(innerHeight * v) + ' dots' : Math.round(k * 100) + '% as sharp: ' + Math.round(innerWidth * v) + ' \u00D7 ' + Math.round(innerHeight * v) + ' dots, ' + Math.round(k * k * 100) + '% of the work'); }
// Rate: hold the game to 30 pictures a second, or let it run as fast as the device will go. A phone asked to draw flat out heats up and then slows its own graphics chip to
// a quarter of its pace (Troy's phone, 23 Dec: about 40 frames a second at first, then 12 with an easy picture on screen and only 11 ms of an 81 ms frame spent in the game's own work).
function lookRate(b) { PACE.ms = PACE.ms ? 0 : 33.3; b.textContent = PACE.ms ? 'Rate: 30' : 'Rate: full'; LT.trail = []; LT.trN = 0; LT.trT0 = 0; toast(PACE.ms ? 'Held to 30 pictures a second.' : 'As fast as this device will go.'); }
function lookFast(b) { LT.fast = ((LT.fast | 0) + 1) % 3; const [rate, label, note] = LOOK_RATES[LT.fast]; DAY.rate = rate; b.textContent = label; toast(note); }   // each press steps the clock's speed
function lookOrder() { const c = CALLS[DAY.idx], L = CALL_LINE[c.id]; order(L[1], c.name, L[2], c.id === 'mess' ? `Take your ${c.name.toLowerCase()} at the serving line in the mess hall, east of the parade ground.` : c.what, { key: 'call' }); }   // the orders slip for the call the clock is on, without waiting for the next one
function lookTalk() {   // a conversation without having to find anyone: your platoon sergeant, stood in front of you
  if (mode !== 'play' || TK.cur) return; const m = mates.find(q => q.name === WHITLOCK); if (!m) return; const p = player;
  if (LT.row) { LT.row.forEach(q => { q.ctrl = q.ctrl0; if (q.gun) q.gun.visible = true; }); LT.row = null; }
  if (Math.hypot(m.x - p.x, m.z - p.z) > 3 || !m.o.visible || m.asleep) { m.x = p.x - Math.sin(p.yaw) * 1.9; m.z = p.z - Math.cos(p.yaw) * 1.9; m.asleep = false; m.o.visible = true; m.speed = 0; m.mode = 'stand'; m.o.position.set(m.x, Math.max(heightAt(m.x, m.z), floorAt(m.x, m.z)), m.z); }
  p.pitch = -0.02; whitlockTalk(m, 'Evenin\u2019, sir. You wanted to see me?');
}
// The speed test: stand anywhere, press Speed, keep still for half a minute. It counts frames as the game is, then with one thing taken away at a time, and shows the list.
// Whatever gives the most frames back is what that machine is short of. Nothing it changes is kept.
const SPD = { on: false };
function lookSpeed() {
  if (SPD.on || mode !== 'play') return; SPD.on = true; const pr0 = renderer.getPixelRatio(), au0 = renderer.shadowMap.autoUpdate, out = [], forestSet = new Set(); for (const k of forest) for (const l in k.lod) k.lod[l].forEach(o => forestSet.add(o));
  const small = []; scene.traverse(o => { if (o.isInstancedMesh && !forestSet.has(o) && o.visible && (o.layers.mask & 1)) { const ge = o.geometry, n = (ge.index ? ge.index.count : ge.attributes.position.count) / 3; if (n <= 40 && o.count > 300) small.push(o); } });
  const sharp = v => { renderer.setPixelRatio(v); if (composer) { composer.setPixelRatio(v); composer.setSize(innerWidth, innerHeight); } };
  const tests = [['As it is', () => {}, () => {}], ['Half as sharp', () => sharp(pr0 / 2), () => sharp(pr0)], ['No glow or edge smoothing', () => { SPEEDOFF.post = true; }, () => { SPEEDOFF.post = false; }],
    ['Shadows not redrawn', () => { renderer.shadowMap.autoUpdate = false; }, () => { renderer.shadowMap.autoUpdate = au0; }], ['No trees', () => { SPEEDOFF.trees = true; }, () => { SPEEDOFF.trees = false; }],
    ['No leafy trees (pines stay)', () => { SPEEDOFF.leafy = true; }, () => { SPEEDOFF.leafy = false; }], ['No far shadows', () => { SPEEDOFF.far = true; }, () => { SPEEDOFF.far = false; }],
    ['No grass or small plants', () => small.forEach(o => { o.visible = false; }), () => small.forEach(o => { o.visible = true; })], ['Men with plain faces', () => { SPD.inf = men.map(m => m.mesh.morphTargetInfluences ? m.mesh.morphTargetInfluences.slice() : null); men.forEach(m => { const f = m.mesh.morphTargetInfluences; if (f) f.fill(0); }); }, () => men.forEach((m, i) => { const f = m.mesh.morphTargetInfluences; if (f && SPD.inf[i]) for (let k = 0; k < f.length; k++) f[k] = SPD.inf[i][k]; })],
    ['Men cast no shadow', () => { SPEEDOFF.menShadow = true; }, () => { SPEEDOFF.menShadow = false; }],
    ['Men held still', () => { SPEEDOFF.menStill = true; }, () => { SPEEDOFF.menStill = false; }],   // drawn as they stand, not moved: what is left of the men's cost is the drawing
    ['No men', () => { SPD.vis = men.map(m => m.o.visible); SPEEDOFF.men = true; }, () => { SPEEDOFF.men = false; men.forEach((m, i) => { m.o.visible = SPD.vis[i]; }); }],
    ['As it is, again', () => {}, () => {}]];   // the same as the first line: if the two differ, the machine changed pace during the test and the lines between cannot be compared
  const box = SPD.box || (SPD.box = document.createElement('div')); box.id = 'lookspeed'; box.textContent = 'Speed test: keep still for about 45 seconds\u2026'; document.body.append(box); box.onclick = () => { if (!SPD.on) box.remove(); };
  const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info'), card = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)).replace(/^ANGLE \(|\)$/g, '').slice(0, 70) : 'unknown';
  let i = 0; const next = () => { if (i >= tests.length) return done(); const [name, on, off] = tests[i]; on(); setTimeout(() => { const f0 = RENDERS, t0 = performance.now(); setTimeout(() => { const fps = (RENDERS - f0) / ((performance.now() - t0) / 1000); off(); out.push([name, fps]); box.textContent = 'Speed test: ' + (i + 1) + ' of ' + tests.length + '\u2026'; i++; next(); }, 2600); }, 800); };
  const done = () => { SPD.on = false; const base = out[0][1]; box.textContent = '';
    const add = (t, cls) => { const d = document.createElement('div'); d.textContent = t; if (cls) d.className = cls; box.append(d); };
    add('Speed test \u00B7 frames a second', 'h'); out.forEach(([n, f], k) => add(n + ': ' + f.toFixed(0) + (k && f - base > base * 0.08 ? '  (+' + (f - base).toFixed(0) + ')' : ''), k && f - base > base * 0.08 ? 'up' : ''));
    { const again = out[out.length - 1][1]; if (Math.abs(again - base) > base * 0.15) add('The first and last lines should match and do not: this device changed pace during the test (heat, or something else running), so the lines cannot be compared. Worth running again.', 'warn'); }
    add(`Screen ${Math.round(innerWidth * pr0)} \u00D7 ${Math.round(innerHeight * pr0)} \u00B7 sharpness ${pr0.toFixed(2)} \u00B7 ${LOW ? 'phone' : 'high'} quality`, 'd'); add(card, 'd'); add(men.filter(m => m.o.visible && m.seen).length + ' of ' + men.filter(m => m.o.visible).length + ' men in view', 'd'); add('Tap to close', 'd'); SPD.last = out; };
  next();
}
function lookInspect() {   // the hut inspection without waiting for an inspection day: first press takes you to your hut at 1300 with the faults dealt; a second press brings the captain now
  if (INSP.phase === 'prep') { INSP.ready = true; toast('The captain is on his way'); return; } if (INSP.phase === 'walk' || INSP.run) return;
  if (rpgDay().insp === 'fail' && !rpgDay().inspRun) { DAY.t = 1080.5; daySnap(); const p = player; p.x = 0; p.z = -22; p.vx = p.vz = 0; p.yaw = 0; p.pitch = -0.04; inspTick(0); toast('1800: the platoon is forming at the trail gate. Walk up to them to start the run.'); return; }   // after a failed inspection the next press takes you to the punishment
  if (LT.row) { LT.row.forEach(m => { m.ctrl = m.ctrl0; m.lookRun = false; if (m.gun) m.gun.visible = true; }); LT.row = null; }   // the five standing for the Faces button go back to the platoon
  INSP.forced = true; const T = rpgDay(); T.insp = null; T.inspRun = null; INSP.phase = ''; DAY.t = INSP_CALL + 0.5; daySnap(); const h = myHut(), p = player; p.x = h.in[0] + 0.4; p.z = h.c[1]; p.y = h.fy; p.vx = p.vz = 0; p.yaw = -Math.PI / 2; p.pitch = -0.08; inspTick(0);
  toast('Hut inspection: the captain comes at 1430. Press Inspect again to bring him now.');
}
function lookStart() {   // straight into camp at mid-morning, the clock running, nothing saved
  save = fixSave(blank()); DAY.rate = DAY_RATE; LT.fast = 0; if (LT.bar) LT.bar.children[1].textContent = 'Clock: normal'; DAY.t = 600; beginRoam(); start(); daySnap(); LT.row = null; LT.rowN = 0; lookFaces();
  if (!LT.bar) { const bar = LT.bar = document.createElement('div'); bar.id = 'lookbar'; for (const [label, fn] of [['+1 hour', lookHour], ['Clock: normal', lookFast], ['Mess', () => lookGo('mess')], ['Range', () => lookGo('range')], ['Crawl', b => { const t = b.textContent; if (t === 'Turns' || t === 'Walks') { lookFaces(); LT.turns = t === 'Turns'; LT.walks = t === 'Walks'; if (LT.walks) { Object.assign(player, { x: 65.6, z: 20.4, yaw: Math.PI, pitch: 0.02 }); player.y = Math.max(heightAt(player.x, player.z), floorAt(player.x, player.z)); }   /* from the road side, where no tent stands between */ else player.z += 3.6; toast(LT.turns ? 'Five men standing easy. Every few seconds each is told to face another way, and steps round to it.' : 'Five men walk a few yards, stop, face about and walk back. Watch the first step.'); b.textContent = LT.turns ? 'Walks' : 'Crawl'; return; } const w = t === 'Hurdles' ? 'hurdles' : 'crawl'; lookGo(w); b.textContent = w === 'crawl' ? 'Hurdles' : 'Turns'; }],   /* one button for the course, so the bar stays the size that fits a phone: it takes you to the wire, and then offers the hurdles, and back */ ['Runs', b => { if (b.textContent === 'Runs') { lookRuns(); LT.pt = 0; b.textContent = 'Exercise'; } else { lookPT(LT.pt); LT.pt = (LT.pt + 1) % PTSET.length; if (!LT.pt) b.textContent = 'Runs'; } }],   /* (again one button: the runs, then each of the five exercises on a press, and round) */  ['Bunk', () => lookGo('bunk')], ['Faces', lookFaces], ['Row: attention', lookEase], ['Helmets: on', lookFig], [GPT_BODY ? "Body: ChatGPT's" : 'Body: ours', lookBody], [SMOOTH_MEN ? 'Men: smooth' : 'Men: faceted', lookMen], ['Smoke', lookSmoke], ['Notices', lookNotice], ['Order', lookOrder], ['Talk', lookTalk], ['Speed', lookSpeed], ['Sharp: 100%', lookSharp], ['Rate: full', lookRate], ['Inspect', lookInspect], ['Scene 1', sceneOpening], ['Scene 2', () => sceneAddress()]]) { const b = document.createElement('button'); b.className = 'ghost sm'; b.textContent = label; b.onclick = e => { e.stopPropagation(); fn(b); b.blur(); }; bar.append(b); } const f = LT.fps = document.createElement('span'); f.id = 'lookfps'; f.textContent = '-- fps'; bar.append(f);   /* how many pictures a second this device is drawing, and in which quality (Troy, 22 Dec: is the shimmer on the phone the frame rate?) */ document.body.append(bar); }
  lookBarPos();
}
addEventListener('keydown', e => { if (!LOOK || mode !== 'play') return; if (e.code === 'Digit1') lookHour(); if (e.code === 'Digit2') lookFast(LT.bar.children[1]); if (e.code === 'Digit3') lookGo('mess'); if (e.code === 'Digit4') lookGo('bunk'); if (e.code === 'Digit5') lookFaces(); if (e.code === 'Digit6') lookNotice(); if (e.code === 'Digit7') lookOrder(); if (e.code === 'Digit8') lookInspect(); });
function lookStep(dt) {   // the first tent's lantern and the glow of its canvas come up with the game's own night
  if (!LT.bar) return; const k = SKY.night || 0, inside = Math.abs(camP.x - TENTS.x) < 2.5 && Math.abs(camP.z - TENTS.z) < 2.5;   // the canvas only glows for someone outside it
  LT.lamp.intensity = 0; LT.bulb.visible = k > 0.05; LT.glow.material.opacity = lerp(LT.glow.material.opacity, inside ? 0 : k * 0.42, 1 - Math.exp(-dt * 8));
  LT.bar.classList.toggle('hidden', mode !== 'play');
  if ((LT.barT = (LT.barT || 0) + dt) > 0.5) { LT.barT = 0; lookBarPos(); }
  if (LT.smokeT > 0 && (LT.smokeT -= dt) <= 0) lookSmokeGo();
  { const now = performance.now(); LT.fN = (LT.fN || 0) + 1; if (!LT.fT0) LT.fT0 = now; if (now - LT.fT0 >= 600) { const v = LT.fN * 1000 / (now - LT.fT0); const per = (now - LT.fT0) / LT.fN, gm = FRAME_MS.game / LT.fN, dr = FRAME_MS.draw / LT.fN, seen = men.filter(m => m.o.visible && m.seen !== false), near = seen.filter(m => m.mesh.castShadow).length; FRAME_MS.game = FRAME_MS.draw = 0; LT.fN = 0; LT.fT0 = now;
    // frames a second; then, of each frame's time, how much went on the game's own work and on handing the picture over (the rest is the graphics chip or waiting for the screen); then the men in view and how many of them are near enough to cast a shadow
    LT.fps.textContent = 'built ' + BUILT + ' \u00B7 ' + Math.round(v) + ' fps \u00B7 ' + gm.toFixed(0) + '+' + dr.toFixed(0) + ' of ' + per.toFixed(0) + ' ms \u00B7 ' + seen.length + ' men, ' + near + ' near' + (LT.trail && LT.trail.length ? ' \u00B7 each 10 s: ' + LT.trail.join(' ') : ''); }
    // the trail: frames a second over each ten seconds since the look test began (the last nine), so one glance shows whether the pace fell away with time or at a place
    LT.trN = (LT.trN || 0) + 1; if (!LT.trT0) LT.trT0 = now; if (now - LT.trT0 >= 10000) { (LT.trail = LT.trail || []).push(Math.round(LT.trN * 1000 / (now - LT.trT0))); if (LT.trail.length > 9) LT.trail.shift(); LT.trN = 0; LT.trT0 = now; } }
}
