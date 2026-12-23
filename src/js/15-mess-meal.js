// ---------- eating at the mess ----------
// At a meal call you take a tray at the serving line, carry it to your place among the platoon, sit and eat. The men talk while you do.
// A meal you were in camp for and did not eat is noticed; nothing more than that for now.
const meal = { key: '', tray: false, done: false, live: false, t: 0, chat: 4, plate: null, food: null, held: null, plates: null, cups: null }, MEAL_SECS = 16, EAT_SECS = 75;   // EAT_SECS: how long a man takes to clear his plate
// a helping of food, built about the middle of a plate: potatoes or eggs, something brown beside them, a slice of bread
const helping = (x, y, z) => { put(cyl(0.05, 0.066, 0.024, 8), 0xdcc47a, x - 0.022, y + 0.012, z + 0.012, 0.3, { lo: 0.82, hi: 1.12 }); put(cyl(0.03, 0.042, 0.02, 7), 0x7c4a2a, x + 0.042, y + 0.01, z - 0.032, 0, { lo: 0.75, hi: 1.2 }); put(bx(0.062, 0.016, 0.044), 0xcfa868, x + 0.028, y + 0.008, z + 0.05, 0.5, { lo: 0.85, hi: 1.1 }); };
const mealSeat = () => { const table = MESS.tables[1]; return { x: table - 0.72, z: MESS.seat0 + 0.95, ax: table - 1.5, yaw: -Math.PI / 2 }; };   // your place: the middle table, between the first two men on its west bench
const mealName = () => CALLS[DAY.idx].name, mealOn = () => inCamp() && DAY.block === 'mess' && !meal.done;
const TABLE_TALK = [
  'Pass the salt down, would you.', 'They call this coffee. I\u2019ve washed my feet in better.', 'Eat it while it\u2019s hot, sir. It don\u2019t improve.', 'My mother would weep to see these eggs.',
  'Anybody get mail? No. Me neither.', 'You see Hollis on the wall yesterday? Like a cat up a curtain.', 'I hear the next class jumps from the towers before the month\u2019s out.', 'Three miles up, three miles down. I dream about that mountain now.',
  'Seconds, if they got any. A man gets hollow here.', 'Sergeant says the range again after this. Keep your elbows in.', 'Where are you from, sir? I never asked.', 'Quiet today. That usually means something\u2019s coming.',
];
function mealBuild() {   // your tin plate and cup, set down in front of you while you eat
  meal.plate = piece(() => { const s = mealSeat(), TIN = 0xb9bcc0; put(cyl(0.11, 0.09, 0.02, 9), TIN, s.x + 0.52, 0.8 + MESS.fy, s.z, 0, { lo: 0.85, hi: 1.15 }); put(cyl(0.036, 0.032, 0.075, 7), TIN, s.x + 0.54, 0.83 + MESS.fy, s.z + 0.19, 0, { lo: 0.8, hi: 1.2 }); put(cyl(0.029, 0.029, 0.004, 7), 0x2c1b10, s.x + 0.54, 0.869 + MESS.fy, s.z + 0.19, 0, flat(1)); });
  meal.plate.visible = false; scene.add(meal.plate);
  // Food (Troy, 22 Dec: "when people are eating the plates are empty", and nothing showed in your hands after the serving line).
  { const sp = mealSeat(); meal.food = piece(() => helping(0, 0, 0)); meal.food.position.set(sp.x + 0.52, 0.812 + MESS.fy, sp.z); meal.food.visible = false; scene.add(meal.food); }   // yours goes down as you eat
  { const one = piece(() => helping(0, 0, 0)), cup = piece(() => put(cyl(0.029, 0.029, 0.004, 7), 0x2c1b10, 0, 0, 0, 0, flat(1)));   // every seated man's helping and his coffee: two drawings for the whole hall
    meal.plates = new THREE.InstancedMesh(one.geometry, campMat, 72); meal.cups = new THREE.InstancedMesh(cup.geometry, campMat, 72); for (const q of [meal.plates, meal.cups]) { q.count = 0; q.frustumCulled = false; q.receiveShadow = true; scene.add(q); } }
  // the tray you carry from the serving line to your place: tin tray, plate, helping, cup of coffee, held low in front of you
  meal.held = piece(() => { const TIN = 0xb9bcc0; put(cbox(0.46, 0.02, 0.32, 0.012), TIN, 0, 0, 0, 0, { lo: 0.8, hi: 1.12 }); put(cbox(0.42, 0.006, 0.28, 0.01), 0x9a9da2, 0, 0.012, 0, 0, flat(1)); put(cyl(0.11, 0.09, 0.02, 9), TIN, -0.08, 0.024, 0.01, 0, { lo: 0.85, hi: 1.15 }); helping(-0.08, 0.034, 0.01);
    put(cyl(0.036, 0.032, 0.075, 7), TIN, 0.15, 0.052, -0.06, 0, { lo: 0.8, hi: 1.2 }); put(cyl(0.029, 0.029, 0.004, 7), 0x2c1b10, 0.15, 0.091, -0.06, 0, flat(1)); put(bx(0.012, 0.004, 0.15), 0xc9ccd0, 0.12, 0.018, 0.08, 0.25, flat(1.1)); });
  meal.held.castShadow = false; meal.held.frustumCulled = false; meal.held.visible = false; meal.held.position.set(0, -0.3, -0.76); meal.held.rotation.x = 0.22; camera.add(meal.held);
  usables.push({ hl: { c: [MESS.cx, 0.82 + MESS.fy, MESS.z - 0.55], s: [0.8, 1.7, 3.6] }, x: MESS.cx - 0.2, z: MESS.z, reach: 2.4, when: () => mealOn() && !meal.tray, label: () => 'Take your ' + mealName().toLowerCase(), act: () => { meal.tray = true; sfx.good(); say('Cook', pick(['There you go, Lieutenant. It\u2019s hot, at least.', 'Lieutenant. Watch the coffee, it bites.', 'Plenty of it, sir. I don\u2019t promise more than that.']), 4); mealHud(); } });
  const s = mealSeat();
  usables.push({ x: s.x, z: s.z, reach: 1.7, when: () => mealOn() && meal.tray && !player.seat, label: () => 'Sit down and eat', act: mealSit });
  usables.push({ x: s.x, z: s.z, reach: 1.2, when: () => !!player.seat && !player.seat.cards, label: () => meal.done ? 'Get up from the table' : 'Leave your meal and get up', act: mealRise });
}
function mealSit() { const p = player, s = mealSeat(); p.seat = s; Object.assign(p, { x: s.x, z: s.z, yaw: s.yaw, pitch: -0.18, vx: 0, vz: 0, crouch: false }); p.y = Math.max(heightAt(s.x, s.z), floorAt(s.x, s.z)); p.vy = 0; meal.plate.visible = true; meal.food.visible = true; meal.chat = 3; beacon.visible = false; mealHud(); }
function mealRise() { const p = player, s = p.seat; if (!s) return; if (s.cards) return cardsLeave(); p.seat = null; p.x = s.ax; p.z = s.z; p.vx = p.vz = 0; meal.plate.visible = false; meal.food.visible = false; mealHud(); }
function mealHud() {   // what the objective says while a meal is on
  if (!inCamp() || DAY.block !== 'mess') return; const n = mealName().toLowerCase();
  const t = meal.done ? (player.seat ? 'Fed. Get up when you\u2019re ready.' : `You\u2019ve eaten. The platoon finishes its ${n}.`) : player.seat ? 'Eat. The men talk; you can listen.' : meal.tray ? 'Carry your tray to your place at the middle table, with the platoon.' : `Mess call. Take your ${n} at the serving line in the mess hall.`;
  if ($('objV').textContent !== t) $('objV').textContent = t;
}
function mealTick(dt) {   // every frame in camp
  const key = (save.day || 1) + ':' + DAY.idx;
  if (DAY.block === 'mess' && meal.key !== key) { meal.key = key; meal.tray = false; meal.done = save.mealKey === key; meal.live = DAY.since < 20; meal.t = 0; }
  const p = player;
  { const carry = mealOn() && meal.tray && !p.seat && game.stage === 'roam'; if (meal.held.visible !== carry) meal.held.visible = carry; if (carry) { const sp = Math.hypot(p.vx || 0, p.vz || 0), t = performance.now() / 1000; meal.held.position.y = -0.3 + Math.sin(t * 9) * 0.004 * Math.min(1, sp / 2); } }   // the tray is in your hands from the serving line until you sit
  if (meal.food.visible) { const e = meal.done ? 1 : clamp(meal.t / MEAL_SECS, 0, 1); meal.food.scale.set(1 - 0.5 * e, Math.max(0.04, 1 - e), 1 - 0.5 * e); }
  mealPlates(dt);
  if (p.seat) { p.x = p.seat.x; p.z = p.seat.z; p.vx = p.vz = 0; p.crouch = false;
    if (!meal.done && DAY.block === 'mess' && (meal.t += dt) > MEAL_SECS) { meal.done = true; save.mealKey = key; save.meals = (save.meals || 0) + 1; p.stamina = p.maxSt; persist(); sfx.good(); toast(mealName() + ' eaten \u00B7 stamina restored'); spirit(6, 'A hot meal', 'meal' + DAY.idx); regard(mates.filter(m => m.k < 6).map(m => m.name), 2, 'You ate at his table', 'meal' + DAY.idx); morale(2, 'You ate with the men', 'meal' + DAY.idx); mealHud(); }
    if (!p.seat.cards && (meal.chat -= dt) < 0) { meal.chat = 7 + Math.random() * 5; const near = mates.filter(m => m.mode === 'sit' && Math.hypot(m.x - p.x, m.z - p.z) < 5.5); if (near.length) say(pick(near).name, pick(TABLE_TALK), 4.5); }
    if (!p.seat.cards && DAY.block !== 'mess' && !meal.warned) { meal.warned = true; say('Sgt. Whitlock', 'On your feet, sir. The platoon is moving.', 4); }
  } else meal.warned = false;
  if (mealOn() && !p.seat && game.stage === 'roam') { const s = mealSeat(), tx = meal.tray ? s.x : MESS.cx - 0.6, tz = meal.tray ? s.z : MESS.z; if (!beacon.visible || Math.abs(beacon.position.x - tx) > 0.1) placeBeacon({ x: tx, z: tz }); }
}
const mealM = new THREE.Matrix4(), mealQ = new THREE.Quaternion(), mealV = new THREE.Vector3(), mealS = new THREE.Vector3(), mealUp = new THREE.Vector3(0, 1, 0);
function mealPlates(dt) {   // a helping on the plate of every man sitting at table, going down as he eats, and coffee in his cup
  const P = meal.plates, K = meal.cups; let n = 0; const h = MESS.hall, y = 0.812 + MESS.fy;
  if (DAY.block === 'mess' || P.count) for (const m of men) { if (!(m.sitK > 0) || m.cards || m.x < h.x0 || m.x > h.x1 || m.z < h.z0 || m.z > h.z1) { m.ate = 0; continue; } if (m.sitK < 0.9 || n >= 72) continue;
    m.ate = Math.min(1, (m.ate || 0) + dt / (EAT_SECS * (0.8 + (m.seed % 1) * 0.5))); const e = m.ate, sy = Math.sin(m.yaw), cy = Math.cos(m.yaw), px = m.x + sy * 0.52, pz = m.z + cy * 0.52;
    mealQ.setFromAxisAngle(mealUp, m.yaw + (m.seed % 1) * 6.3); mealM.compose(mealV.set(px, y, pz), mealQ, mealS.set(1 - 0.5 * e, Math.max(0.04, 1 - e), 1 - 0.5 * e)); P.setMatrixAt(n, mealM);
    mealQ.identity(); mealM.compose(mealV.set(px - Math.sign(sy) * 0.02, 0.869 + MESS.fy, pz + 0.19), mealQ, mealS.set(1, 1, 1)); K.setMatrixAt(n, mealM); n++; }
  if (n || P.count) { P.count = K.count = n; P.instanceMatrix.needsUpdate = K.instanceMatrix.needsUpdate = true; }
}
function mealBlockEnd() {   // the call after a meal: were you fed?
  if (meal.live && !meal.done && meal.key === (save.day || 1) + ':' + DAY.idx) { save.missedMeals = (save.missedMeals || 0) + 1; morale(-2, 'You weren\u2019t at chow', 'miss' + DAY.idx); spirit(-6, 'A missed meal', 'miss' + DAY.idx); after(7, () => { if (inCamp()) say('Sgt. Whitlock', pick(['Missed you at chow, sir. The cooks kept nothing back.', 'You didn\u2019t eat, sir. It\u2019s a long way to the next one.', 'No chow, sir? The men notice who sits with them.']), 5.5); }); }
  if (beacon.visible && DAY.block === 'mess') beacon.visible = false;
}
