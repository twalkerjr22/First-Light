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
  smokes: ['Cigarettes', 'A pack with a few left in it. One for yourself lifts your spirits. Handed to a man, he remembers it.'],
  candy: ['Chocolate bar', 'Real chocolate, not the ration kind. Eat it yourself or give it to one of the men.'],
  gum: ['Chewing gum', 'Five sticks in a paper sleeve. A small thing to hand a man.'],
  peaches: ['Tin of peaches', 'Peaches in syrup, from somebody\u2019s kitchen store. Nobody asks whose.'],
  socks: ['Dry socks', 'Two pairs. The mountain teaches every man what dry socks are worth.'],
};
if (!save.day) save.day = 1; if (typeof save.clock === 'number') DAY.t = save.clock; if (!save.chest) save.chest = ['uniform', 'letters', 'photo', 'manual', 'shaving', 'ration', 'socks']; if (!save.carry) save.carry = ['tags', 'watch', 'canteen'];
// What can be bought, used and given. Novak, the platoon's fixer, is the only shop there is, in this camp and every one after it.
// price in cents; use: [what the button says, Spirit it gives, what the day's log calls it]; uses: how many times before it is gone; gift: how much a man's trust rises when it is handed to him.
// Every number is Troy's to set. Nothing here touches how a weapon shoots.
const GOODS = {
  smokes: { price: 25, use: ['Smoke one', 3, 'A cigarette'], uses: 5, gift: 4, stock: 2 },
  candy: { price: 10, use: ['Eat it', 2, 'A bar of chocolate'], uses: 1, gift: 3, stock: 3 },
  gum: { price: 10, uses: 1, gift: 2, stock: 3 },
  peaches: { price: 40, use: ['Open the tin', 4, 'A tin of peaches'], uses: 1, gift: 5, stock: 1 },
};
const NOVAK = 'Pfc. Novak', novakOpen = () => inCamp() && DAY.block === 'free';   // he keeps shop on his own time: when the platoon is off duty
function novakStock(id) {   // what he has today: it changes from day to day, and what you buy is gone until tomorrow
  const day = save.day || 1, T = rpgDay(), n = Math.max(0, GOODS[id].stock - (hash(day * 13 + id.length * 7, 5) < 0.3 ? 1 : 0)); return Math.max(0, (id === 'peaches' && hash(day, 91) < 0.4 ? 0 : n) - ((T.bought || {})[id] || 0)); }
function useItem(id) {   // on yourself: a cigarette, a bar of chocolate. Each kind lifts your Spirit once a day
  const G = GOODS[id]; if (!G || !G.use || !save.carry.includes(id)) return 'Nothing to do with that.'; const T = rpgDay(); if (T.paid['s:use' + id]) return 'You have had one today. It will do you no more good until tomorrow.';
  spirit(G.use[1], G.use[2], 'use' + id); spendItem(id); return null; }
function spendItem(id, all) { const G = GOODS[id]; save.uses = save.uses || {}; const left = all ? 0 : (save.uses[id] ?? G.uses) - 1; if (left > 0) save.uses[id] = left; else { delete save.uses[id]; save.carry.splice(save.carry.indexOf(id), 1); } persist(); }
function giveItem(id, s) {   // to one of the men you know: it is his, and he thinks the better of you
  const G = GOODS[id]; if (!G || !save.carry.includes(id) || !known(s.name)) return; spendItem(id, true);
  if (!regard(s.name, G.gift, 'You gave him ' + ITEMS[id][0].toLowerCase(), 'gift' + id)) youCard({ main: s.name + ' thanks you', why: 'He\u2019s had the same from you today, so it changes nothing more.' }); morale(1, 'You looked after one of the men', 'gift'); }
// ---- every button of a menu can be reached without a mouse: the arrow keys or the d-pad move a mark from button to button, and Enter or A presses it ----
// (A controller could open the trade, give and footlocker screens and then press nothing in them. The title screen and the captain's report use the same mark.)
const NAV = { on: false, i: 0 };
const navRoot = () => mode === 'menu' ? $('menu') : mode === 'chest' ? $('chest') : mode === 'done' ? $('done') : null;
function navList() { const r = navRoot(); return r ? [...r.querySelectorAll('button')].filter(b => !b.disabled && b.offsetParent !== null) : []; }
function navMark() {   // draw the mark where it stands; called again after anything is redrawn
  document.querySelectorAll('.navat').forEach(e => e.classList.remove('navat')); document.querySelectorAll('.items div.at').forEach(e => e.classList.remove('at')); if (!NAV.on) return;
  const L = navList(); if (!L.length) return; NAV.i = clamp(NAV.i, 0, L.length - 1); const b = L[NAV.i]; b.classList.add('navat');
  const row = b.closest('.items > div'); if (row) { row.classList.add('at'); if (row.dataset.desc && NAV.read) $('chDesc').textContent = row.dataset.desc; } NAV.read = false; b.scrollIntoView?.({ block: 'nearest' });
}
function navOpen() { NAV.i = 0; NAV.on = NAV.on || padS.on; NAV.read = true; navMark(); }   // a screen has just opened: the mark starts on its first button, if a controller or the keys are in use
function navMove(dx, dy) {   // to the nearest button that way
  const L = navList(); if (!L.length) return; if (!NAV.on) { NAV.on = true; NAV.read = true; return navMark(); }
  const a = L[clamp(NAV.i, 0, L.length - 1)].getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2; let best = -1, bs = 1e9;
  L.forEach((b, i) => { if (i === NAV.i) return; const r = b.getBoundingClientRect(), x = r.left + r.width / 2 - ax, y = r.top + r.height / 2 - ay, along = x * dx + y * dy, across = Math.abs(x * dy) + Math.abs(y * dx); if (along < 4) return; const sc = along + across * 2.5; if (sc < bs) { bs = sc; best = i; } });
  if (best >= 0) { NAV.i = best; NAV.read = true; sfx.uiMove(); navMark(); }
}
function navAct(direct) {   // press the marked button. `direct`: where the first button is the obvious one (the title screen), Enter presses it even before the mark has been shown
  const L = navList(); if (!L.length) return; if (!NAV.on) { NAV.on = true; if (!direct) { NAV.read = true; return navMark(); } } L[clamp(NAV.i, 0, L.length - 1)].click(); navMark(); }
const chKeys = () => keyText($('chKeys'), how('[Arrows] move \u00B7 [Enter] choose \u00B7 [Esc] close', '[D-pad] move \u00B7 [A] choose \u00B7 [B] close', '')), lookAt = () => how('Click a thing to read about it.', 'Move to a thing to read about it.', 'Tap a thing to read about it.');
let manAt = null;
function drawMan() {
  const s = manAt, shop = s.name === NOVAK && novakOpen(); $('chCap').textContent = `${save.carry.length} of ${CARRY_MAX}`; $('chMoney').textContent = 'In your pocket: ' + money(cashFix());
  const row = (box, text, btn, fn, off, desc) => { const r = document.createElement('div'), n = document.createElement('span'); n.textContent = text; r.append(n); if (desc) { r.dataset.desc = desc; r.onclick = () => { $('chDesc').textContent = desc; }; } else r.className = 'none'; if (btn) { const b = document.createElement('button'); b.textContent = btn; b.disabled = !!off; b.onclick = e => { e.stopPropagation(); fn(); drawMan(); }; r.append(b); } box.append(r); return r; };
  const In = $('chIn'), Out = $('chOut'); In.textContent = ''; Out.textContent = '';
  if (shop) { let any = 0; for (const id in GOODS) { const n = novakStock(id), G = GOODS[id]; if (!n) continue; any++; row(In, ITEMS[id][0] + ' \u00B7 ' + coins(G.price) + (n > 1 ? ' \u00B7 ' + n + ' left' : ' \u00B7 the last one'), 'Buy', () => {
        const no = t => { sfx.uiNo(); $('chDesc').textContent = t; };
        if (cashFix() < G.price) return no('You haven\u2019t got ' + coins(G.price) + ' in your pocket.'); if (save.carry.includes(id)) return no('You are carrying some already. Use it or give it away first.'); if (save.carry.length >= CARRY_MAX) return no('Your pockets are full.');
        save.cash -= G.price; save.carry.push(id); const T = rpgDay(); (T.bought || (T.bought = {}))[id] = ((T.bought || {})[id] || 0) + 1; sfx.uiPick(); persist(); regard(NOVAK, 1, 'You did business with him', 'trade'); $('chDesc').textContent = 'Bought for ' + coins(G.price) + '. ' + ITEMS[id][1]; }, false, ITEMS[id][1]); }
    if (!any) row(In, 'Nothing left today. He will have more tomorrow.'); }
  for (const id of save.carry) { const G = GOODS[id]; row(Out, ITEMS[id][0] + (G && G.uses > 1 ? ' \u00B7 ' + ((save.uses || {})[id] ?? G.uses) + ' left' : ''), G && known(s.name) ? 'Give' : '', () => { giveItem(id, s); sfx.uiPick(); $('chDesc').textContent = s.name + ' takes it. It is his now.'; }, false, ITEMS[id][1]); }
  if (!save.carry.length) row(Out, 'Nothing on you.');
  navMark();
}
function openMan(s) {   // a man you know, when there is something to hand him; and Novak, when he is selling
  if (mode !== 'play') return; manAt = s; const shop = s.name === NOVAK && novakOpen(), C = $('chest'); C.classList.remove('kit'); C.classList.add('man'); C.classList.toggle('noshop', !shop);
  $('chTag').textContent = s.name + ' \u00B7 ' + MAN_TYPE[s.name]; $('chInCol').querySelector('h3').textContent = 'What he has today'; $('chClose').textContent = 'Done'; mode = 'chest'; chestKit = true;
  $('chDesc').textContent = shop ? lookAt() + ' He sells from his own pocket, so it costs more than it would in town.' : lookAt() + ' Anything you bought from Novak can be given to him.'; C.classList.remove('hidden'); chKeys(); sfx.uiOpen(); hideTouch(); document.exitPointerLock?.(); drawMan(); navOpen(); }
function manUse(s) {   // E on a man: he speaks, as ever; and if there is business to do with him, the screen for it opens
  talk(s, () => { if (!inCamp() || !s.mate || !known(s.name)) return; const shop = s.name === NOVAK && novakOpen();   // what follows comes when he has had his say
    if (shop || save.carry.some(id => GOODS[id])) openMan(s); else if (s.name === NOVAK && !novakOpen()) youCard({ main: 'Pfc. Novak', why: 'He sells smokes and chocolate when the platoon is off duty: after supper, until lights out.' }); }); }
const CARRY_MAX = 6; let chestSel = null, chestKit = false;   // chestKit: the same screen opened away from the footlocker, to look at what is on you; nothing can be stowed or taken there
function drawChest() {
  $('chCap').textContent = `${save.carry.length} of ${CARRY_MAX}`; $('chMoney').textContent = '';
  for (const [box, list, verb, to] of [[$('chIn'), save.chest, 'Take', save.carry], [$('chOut'), save.carry, 'Stow', save.chest]]) {
    box.textContent = '';
    for (const id of list) { const row = document.createElement('div'), name = document.createElement('span'), b = document.createElement('button'); name.textContent = ITEMS[id][0]; b.textContent = verb; if (id === chestSel) row.className = 'sel'; row.dataset.desc = ITEMS[id][1];
      row.onclick = () => { chestSel = id; $('chDesc').textContent = ITEMS[id][1]; drawChest(); };
      b.onclick = e => { e.stopPropagation(); if (to === save.carry && save.carry.length >= CARRY_MAX) { sfx.uiNo(); $('chDesc').textContent = 'Your pockets are full. Stow something first.'; return; } sfx.uiPick(); list.splice(list.indexOf(id), 1); to.push(id); chestSel = id; $('chDesc').textContent = ITEMS[id][1]; persist(); drawChest(); };
      row.append(name, b); box.append(row); }
    if (!list.length) { const e = document.createElement('div'); e.textContent = 'Nothing here.'; e.className = 'none'; box.append(e); }
    /* Money is a thing like any other: it is in your pocket or in the footlocker, and you move it between them five dollars at a time or all at once. It takes up no room. */
    const mine = to === save.chest, have = mine ? cashFix() : save.stash || 0; if (have > 0) { const row = document.createElement('div'), name = document.createElement('span'), what = mine ? 'The money in your pocket. Only this can be spent or staked at cards.' : 'Money put away in your footlocker, where it can\u2019t be spent or lost at cards.'; name.textContent = 'Money \u00B7 ' + money(have); row.append(name); row.dataset.desc = what;
      row.onclick = () => { chestSel = null; $('chDesc').textContent = what; };
      for (const amt of have > 500 ? [500, have] : [have]) { const b = document.createElement('button'); b.textContent = verb + (amt === have ? ' all' : ' ' + money(amt)); b.onclick = e => { e.stopPropagation(); sfx.uiPick(); if (mine) { save.cash -= amt; save.stash = (save.stash || 0) + amt; } else { save.stash -= amt; save.cash = cashFix() + amt; } persist(); drawChest(); }; row.append(b); }
      box.append(row); }
  }
  navMark();
}
function openChest(kit = false) { if (mode !== 'play') return; chestKit = kit; $('chest').classList.remove('man', 'noshop'); $('chInCol').querySelector('h3').textContent = 'In the footlocker'; $('chest').classList.toggle('kit', kit); $('chTag').textContent = kit ? 'What you\u2019re carrying \u00B7 Lt. D. Mercer' : 'Your footlocker \u00B7 Lt. D. Mercer'; $('chClose').textContent = kit ? 'Close' : 'Close the lid'; mode = 'chest'; chestSel = null; $('chDesc').textContent = kit ? lookAt() + ' What you carry is changed at your footlocker.' : lookAt() + ' Take what you want to carry; stow what you don\u2019t.'; $('chest').classList.remove('hidden'); chKeys(); sfx.uiOpen(); hideTouch(); document.exitPointerLock?.(); drawChest(); navOpen(); }
$('kitB').onclick = () => openChest(true);
$('chClose').onclick = () => { sfx.uiClose(); $('chest').classList.add('hidden'); mode = 'play'; if (TOUCH) showTouch(); else { try { $('c').requestPointerLock()?.catch?.(() => {}); } catch (e) {} } };
// sleeping in your bunk: the day turns over, you wake rested, and the game is saved
let sleepT = 0, sleepDone = false, sleepNap = false;
function sleep() {
  if (game.running) { say('Sgt. Whitlock', 'Not now, sir. You\u2019re bein\u2019 timed.', 3.5); return; }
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
  for (const s of men) { if (!s.name || !s.o.visible) continue; const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz); if (d > 3.2 || d < 0.2) continue; const dot = (dx * fx + dz * fz) / d; if (dot < 0.78) continue; const sc = dot - d * 0.1 - 0.06; if (sc > bs) { bs = sc; best = s.talkTo || (s.talkTo = { label: () => inspLabel(s) || (s.name === NOVAK && novakOpen() ? 'Trade with ' : 'Talk to ') + s.name, act: () => { if (!inspUse(s)) manUse(s); } }); } }
  if (best !== focus || (best && best.label() !== $('prompt').dataset.t)) { focus = best; const t = best ? best.label() : ''; $('prompt').dataset.t = t; $('prompt').textContent = ''; if (best) { const k = document.createElement('b'); k.textContent = padS.on ? 'X' : 'E'; $('prompt').append(k, t); $('bUse').textContent = t; } $('prompt').style.opacity = best ? 1 : 0; if (TOUCH) $('bUse').classList.toggle('hidden', !best || mode !== 'play' || padS.on); }
}
const useFocus = () => { if (mode === 'play' && focus && player.down <= 0) focus.act(); };

