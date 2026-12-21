// ---------- your things: what is in the footlocker and what you carry ----------
const ITEMS = {
  tags: ['Identity tags', 'Two stamped discs on a chain. Mercer, Daniel. They stay around your neck.'],
  watch: ['Wristwatch', 'Army issue, luminous hands. Sgt. Hale runs the mountain by his; you run it by yours.'],
  canteen: ['Canteen', 'One quart of water in a canvas cover. Fill it before the mountain.'],
  uniform: ['Class A uniform', 'Pressed and folded. For the day they pin wings on you.'],
  letters: ['Letters from home', 'A bundle tied with string. The top one is from your mother and smells of the kitchen.'],
  photo: ['Photograph', 'The family on the porch, the summer before you left.'],
  manual: ['Field manual', 'Basic field manual for the infantry officer. The margins are full of your notes.'],
  shaving: ['Shaving kit', 'Razor, brush, soap. Capt. Rourke checks chins at reveille.'],
  ration: ['Chocolate ration', 'A hard bar of ration chocolate. It tastes like a boiled potato and keeps you moving.'],
  socks: ['Dry socks', 'Two pairs. The mountain teaches every man what dry socks are worth.'],
};
if (!save.day) save.day = 1; if (typeof save.clock === 'number') DAY.t = save.clock; if (!save.chest) save.chest = ['uniform', 'letters', 'photo', 'manual', 'shaving', 'ration', 'socks']; if (!save.carry) save.carry = ['tags', 'watch', 'canteen'];
const CARRY_MAX = 6; let chestSel = null, chestKit = false;   // chestKit: the same screen opened away from the footlocker, to look at what is on you; nothing can be stowed or taken there
function drawChest() {
  $('chCap').textContent = `${save.carry.length} of ${CARRY_MAX}`; $('chMoney').textContent = '';
  for (const [box, list, verb, to] of [[$('chIn'), save.chest, 'Take', save.carry], [$('chOut'), save.carry, 'Stow', save.chest]]) {
    box.textContent = '';
    for (const id of list) { const row = document.createElement('div'), name = document.createElement('span'), b = document.createElement('button'); name.textContent = ITEMS[id][0]; b.textContent = verb; b.className = 'ghost'; if (id === chestSel) row.className = 'sel';
      row.onclick = () => { chestSel = id; $('chDesc').textContent = ITEMS[id][1]; drawChest(); };
      b.onclick = e => { e.stopPropagation(); if (to === save.carry && save.carry.length >= CARRY_MAX) { $('chDesc').textContent = 'Your pockets are full. Stow something first.'; return; } list.splice(list.indexOf(id), 1); to.push(id); chestSel = id; $('chDesc').textContent = ITEMS[id][1]; persist(); drawChest(); };
      row.append(name, b); box.append(row); }
    if (!list.length) { const e = document.createElement('div'); e.textContent = 'Nothing here.'; e.style.color = 'var(--dim)'; e.style.cursor = 'default'; box.append(e); }
    /* Money is a thing like any other: it is in your pocket or in the footlocker, and you move it between them five dollars at a time or all at once. It takes up no room. */
    const mine = to === save.chest, have = mine ? save.cash || 0 : save.stash || 0; if (have > 0) { const row = document.createElement('div'), name = document.createElement('span'); name.textContent = 'Money \u00B7 ' + money(have); row.append(name);
      row.onclick = () => { chestSel = null; $('chDesc').textContent = mine ? 'The money in your pocket. Only this can be spent or staked at cards.' : 'Money put away in your footlocker, where it cannot be spent or lost at cards.'; };
      for (const amt of have > 500 ? [500, have] : [have]) { const b = document.createElement('button'); b.textContent = verb + (amt === have ? ' all' : ' ' + money(amt)); b.className = 'ghost'; b.onclick = e => { e.stopPropagation(); if (mine) { save.cash -= amt; save.stash = (save.stash || 0) + amt; } else { save.stash -= amt; save.cash = (save.cash || 0) + amt; } persist(); drawChest(); }; row.append(b); }
      box.append(row); }
  }
}
function openChest(kit = false) { if (mode !== 'play') return; chestKit = kit; $('chest').classList.toggle('kit', kit); $('chTag').textContent = kit ? 'What you are carrying \u00B7 Lt. D. Mercer' : 'Your footlocker \u00B7 Lt. D. Mercer'; $('chClose').textContent = kit ? 'Close' : 'Close the lid'; mode = 'chest'; chestSel = null; $('chDesc').textContent = kit ? 'Tap a thing to look at it. What you carry is changed at your footlocker.' : 'Tap a thing to look at it.'; drawChest(); $('chest').classList.remove('hidden'); hideTouch(); document.exitPointerLock?.(); }
$('kitB').onclick = () => openChest(true);
$('chClose').onclick = () => { $('chest').classList.add('hidden'); mode = 'play'; if (TOUCH) showTouch(); else { try { $('c').requestPointerLock()?.catch?.(() => {}); } catch (e) {} } };
// sleeping in your bunk: the day turns over, you wake rested, and the game is saved
let sleepT = 0, sleepDone = false, sleepNap = false;
function sleep() {
  if (game.running) { say('Sgt. Whitlock', 'Not while the watch is running, sir.', 3.5); return; }
  sleepNap = napTime(); mode = 'sleep'; sleepT = 0; sleepDone = false; hideTouch(); $('sleepText').style.opacity = 0;
}
function updateSleep(dt) {
  sleepT += dt; $('black').style.opacity = clamp(sleepT < 3.9 ? sleepT / 1.1 : (5.1 - sleepT) / 1.2, 0, 1).toFixed(3);
  if (sleepT > 1.2 && !sleepDone) { sleepDone = true; const p = player, w = home.wake; Object.assign(p, { x: w.x, z: w.z, yaw: w.yaw, pitch: -0.25, vx: 0, vz: 0, red: 0, crouch: false }); p.stamina = p.maxSt; p.y = floorAt(p.x, p.z);
    if (sleepNap) { const c = nextCall(); DAY.t = c.at; if (inCamp()) daySnap(); save.clock = DAY.t; persist(); $('sleepText').textContent = hhmm(DAY.t) + ' hours'; const sm = document.createElement('small'); sm.textContent = c.name; $('sleepText').append(sm); $('sleepText').style.opacity = 1; return; }
    save.day++; p.regenMul = 1.2; save.rested = save.day; spirit(12, 'A night of sleep'); DAY.t = 330; save.clock = 330; if (inCamp()) daySnap(); persist();
    $('sleepText').textContent = `Day ${save.day}`; const sm = document.createElement('small'); sm.textContent = '0530 hours \u00B7 reveille \u00B7 progress saved'; $('sleepText').append(sm); $('sleepText').style.opacity = 1; }
  if (sleepT > 3.5) $('sleepText').style.opacity = 0;
  if (sleepT > 5.1) { mode = 'play'; $('black').style.opacity = 0; if (TOUCH) showTouch(); if (inCamp() && DAY.live) dayAnnounce(); if (!sleepNap) toast('Rested \u00B7 your stamina comes back faster today'); }
}
// what you are looking at and can use
let focus = null;
function findFocus() {
  const p = player, fx = -Math.sin(p.yaw), fz = -Math.cos(p.yaw); let best = null, bs = -1e9;
  for (const u of usables) { if (u.when && !u.when()) continue; const dx = u.x - p.x, dz = u.z - p.z, d = Math.hypot(dx, dz); if (d > u.reach) continue; const dot = d < 0.45 ? 1 : (dx * fx + dz * fz) / d; if (dot < 0.4) continue; const sc = dot - d * 0.1; if (sc > bs) { bs = sc; best = u; } }
  for (const s of men) { if (!s.name || !s.o.visible) continue; const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz); if (d > 3.2 || d < 0.2) continue; const dot = (dx * fx + dz * fz) / d; if (dot < 0.78) continue; const sc = dot - d * 0.1 - 0.06; if (sc > bs) { bs = sc; best = s.talkTo || (s.talkTo = { label: () => 'Talk to ' + s.name, act: () => talk(s) }); } }
  if (best !== focus || (best && best.label() !== $('prompt').dataset.t)) { focus = best; const t = best ? best.label() : ''; $('prompt').dataset.t = t; $('prompt').textContent = ''; if (best) { const k = document.createElement('b'); k.textContent = padS.on ? 'X' : 'E'; $('prompt').append(k, t); $('bUse').textContent = t; } $('prompt').style.opacity = best ? 1 : 0; if (TOUCH) $('bUse').classList.toggle('hidden', !best || mode !== 'play' || padS.on); }
}
const useFocus = () => { if (mode === 'play' && focus && player.down <= 0) focus.act(); };

