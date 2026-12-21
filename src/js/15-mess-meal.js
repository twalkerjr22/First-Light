// ---------- eating at the mess ----------
// At a meal call you take a tray at the serving line, carry it to your place among the platoon, sit and eat. The men talk while you do.
// A meal you were in camp for and did not eat is noticed; nothing more than that for now.
const meal = { key: '', tray: false, done: false, live: false, t: 0, chat: 4, plate: null }, MEAL_SECS = 16;
const mealSeat = () => { const table = MESS.tables[1]; return { x: table - 0.72, z: MESS.seat0 + 0.95, ax: table - 1.5, yaw: -Math.PI / 2 }; };   // your place: the middle table, between the first two men on its west bench
const mealName = () => CALLS[DAY.idx].name, mealOn = () => inCamp() && DAY.block === 'mess' && !meal.done;
const TABLE_TALK = [
  'Pass the salt down, would you.', 'They call this coffee. I have washed my feet in better.', 'Eat it while it is hot, sir. It does not improve.', 'My mother would weep to see these eggs.',
  'Anybody get mail? No. Me neither.', 'You see Hollis on the wall yesterday? Like a cat up a curtain.', 'I hear the next class jumps from the towers before the month is out.', 'Three miles up, three miles down. I dream about that mountain now.',
  'Seconds, if they have any. A man gets hollow here.', 'Sergeant says the range again after this. Keep your elbows in.', 'Where are you from, sir? I never asked.', 'Quiet today. That usually means something is coming.',
];
function mealBuild() {   // your tin plate and cup, set down in front of you while you eat
  meal.plate = piece(() => { const s = mealSeat(), TIN = 0xb9bcc0; put(cyl(0.11, 0.09, 0.02, 9), TIN, s.x + 0.52, 0.8 + MESS.fy, s.z, 0, { lo: 0.85, hi: 1.15 }); put(cyl(0.085, 0.07, 0.012, 9), 0xc9a560, s.x + 0.52, 0.812 + MESS.fy, s.z, 0, { lo: 0.9, hi: 1.1 }); put(cyl(0.036, 0.032, 0.075, 7), TIN, s.x + 0.54, 0.83 + MESS.fy, s.z + 0.19, 0, { lo: 0.8, hi: 1.2 }); });
  meal.plate.visible = false; scene.add(meal.plate);
  usables.push({ hl: { c: [MESS.cx, 0.82 + MESS.fy, MESS.z - 0.55], s: [0.8, 1.7, 3.6] }, x: MESS.cx - 0.2, z: MESS.z, reach: 2.4, when: () => mealOn() && !meal.tray, label: () => 'Take your ' + mealName().toLowerCase(), act: () => { meal.tray = true; sfx.good(); say('Cook', pick(['There you are, Lieutenant. It is hot, at least.', 'Lieutenant. Mind the coffee, it bites.', 'Plenty of it, sir. I do not promise more than that.']), 4); mealHud(); } });
  const s = mealSeat();
  usables.push({ x: s.x, z: s.z, reach: 1.7, when: () => mealOn() && meal.tray && !player.seat, label: () => 'Sit down and eat', act: mealSit });
  usables.push({ x: s.x, z: s.z, reach: 1.2, when: () => !!player.seat && !player.seat.cards, label: () => meal.done ? 'Get up from the table' : 'Leave your meal and get up', act: mealRise });
}
function mealSit() { const p = player, s = mealSeat(); p.seat = s; Object.assign(p, { x: s.x, z: s.z, yaw: s.yaw, pitch: -0.18, vx: 0, vz: 0, crouch: false }); p.y = Math.max(heightAt(s.x, s.z), floorAt(s.x, s.z)); p.vy = 0; meal.plate.visible = true; meal.chat = 3; beacon.visible = false; mealHud(); }
function mealRise() { const p = player, s = p.seat; if (!s) return; if (s.cards) return cardsLeave(); p.seat = null; p.x = s.ax; p.z = s.z; p.vx = p.vz = 0; meal.plate.visible = false; mealHud(); }
function mealHud() {   // what the objective says while a meal is on
  if (!inCamp() || DAY.block !== 'mess') return; const n = mealName().toLowerCase();
  const t = meal.done ? (player.seat ? 'Fed. Get up when you are ready.' : `You have eaten. The platoon finishes its ${n}.`) : player.seat ? 'Eat. The men talk; you can listen.' : meal.tray ? 'Carry your tray to your place at the middle table, with the platoon.' : `Mess call. Take your ${n} at the serving line in the mess hall.`;
  if ($('objV').textContent !== t) $('objV').textContent = t;
}
function mealTick(dt) {   // every frame in camp
  const key = (save.day || 1) + ':' + DAY.idx;
  if (DAY.block === 'mess' && meal.key !== key) { meal.key = key; meal.tray = false; meal.done = save.mealKey === key; meal.live = DAY.since < 20; meal.t = 0; }
  const p = player;
  if (p.seat) { p.x = p.seat.x; p.z = p.seat.z; p.vx = p.vz = 0; p.crouch = false;
    if (!meal.done && DAY.block === 'mess' && (meal.t += dt) > MEAL_SECS) { meal.done = true; save.mealKey = key; save.meals = (save.meals || 0) + 1; p.stamina = p.maxSt; persist(); sfx.good(); toast(mealName() + ' eaten \u00B7 stamina restored'); spirit(6, 'A hot meal', 'meal' + DAY.idx); regard(mates.filter(m => m.k < 6).map(m => m.name), 2, 'You ate at his table', 'meal' + DAY.idx); morale(2, 'You ate with the men', 'meal' + DAY.idx); mealHud(); }
    if (!p.seat.cards && (meal.chat -= dt) < 0) { meal.chat = 7 + Math.random() * 5; const near = mates.filter(m => m.mode === 'sit' && Math.hypot(m.x - p.x, m.z - p.z) < 5.5); if (near.length) say(pick(near).name, pick(TABLE_TALK), 4.5); }
    if (!p.seat.cards && DAY.block !== 'mess' && !meal.warned) { meal.warned = true; say('Sgt. Whitlock', 'On your feet, sir. The platoon is moving.', 4); }
  } else meal.warned = false;
  if (mealOn() && !p.seat && game.stage === 'roam') { const s = mealSeat(), tx = meal.tray ? s.x : MESS.cx - 0.6, tz = meal.tray ? s.z : MESS.z; if (!beacon.visible || Math.abs(beacon.position.x - tx) > 0.1) placeBeacon({ x: tx, z: tz }); }
}
function mealBlockEnd() {   // the call after a meal: were you fed?
  if (meal.live && !meal.done && meal.key === (save.day || 1) + ':' + DAY.idx) { save.missedMeals = (save.missedMeals || 0) + 1; morale(-2, 'You were not at chow', 'miss' + DAY.idx); spirit(-6, 'A missed meal', 'miss' + DAY.idx); after(7, () => { if (inCamp()) say('Sgt. Whitlock', pick(['Missed you at chow, sir. The cooks kept nothing back.', 'You did not eat, sir. It is a long way to the next one.', 'No chow, sir? The men notice who sits with them.']), 5.5); }); }
  if (beacon.visible && DAY.block === 'mess') beacon.visible = false;
}
