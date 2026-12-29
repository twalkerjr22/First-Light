// ---------- controls ----------
const padS = { lx: 0, ly: 0, rx: 0, ry: 0, run: false, jump: false, ads: false, on: false, prev: {} };
addEventListener('keydown', e => {
  if (mode === 'play' && e.code === 'Space') e.preventDefault(); if (e.repeat) return; keys[e.code] = true;
  if (mode === 'scene') { e.preventDefault(); keys[e.code] = false; if (e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Escape' || e.code === 'Space') sceneSkip(); return; }
  if (mode === 'talk') { e.preventDefault(); keys[e.code] = false; if (e.code === 'ArrowUp' || e.code === 'KeyW') convoMove(-1); else if (e.code === 'ArrowDown' || e.code === 'KeyS') convoMove(1); else if (/^Digit[1-4]$/.test(e.code)) convoPick(+e.code.slice(5) - 1); else if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') convoPress(); else if (e.code === 'Escape') toMenu(); return; }   /* a man is speaking to you: a press goes on, and no key reaches the game under the box */
  if (mode === 'order') { e.preventDefault(); keys[e.code] = false; const ch = ORD.cur && ORD.cur.choice; if (ch && (e.code === 'ArrowUp' || e.code === 'KeyW')) choiceMove(-1); else if (ch && (e.code === 'ArrowDown' || e.code === 'KeyS')) choiceMove(1); else if (ch && /^Digit[1-3]$/.test(e.code)) choicePick(+e.code.slice(5) - 1); else if (e.code === 'KeyE' || e.code === 'Enter' || e.code === 'NumpadEnter' || e.code === 'Space') orderAck(); else if (e.code === 'Escape') toMenu(); return; }   /* an orders slip is up: one press says you have read it, and no key reaches the game under it */
  if (mode === 'sheet') { e.preventDefault(); if (e.code === 'Escape') sheetBack(); else if (e.code === 'KeyI' || e.code === 'Tab') closeSheet(); else if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'KeyE') sheetStep(1); else if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyQ') sheetStep(-1); else if (e.code === 'ArrowDown' || e.code === 'KeyS') sheetMove(1); else if (e.code === 'ArrowUp' || e.code === 'KeyW') sheetMove(-1); else if (e.code === 'Enter' || e.code === 'Space') sheetAct(); return; }
  const arrow = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }[e.code], press = e.code === 'Enter' || e.code === 'Space' || e.code === 'NumpadEnter';
  if (mode === 'menu' || mode === 'done' || mode === 'chest') {   // the title and pause screen, the captain's report, and the footlocker, trade and give screens: all worked from the keys
    if (arrow || press || e.code === 'KeyE') { e.preventDefault(); document.activeElement?.blur?.(); keys[e.code] = false; }   /* a key that works a menu is not also held down in the game when the menu closes (Space would jump, W would walk) */
    if (mode === 'chest' && (e.code === 'Escape' || e.code === 'KeyI' || e.code === 'Tab')) { e.preventDefault(); return $('chClose').onclick(); }
    if (arrow) navMove(arrow[0], arrow[1]); else if (press || (mode === 'chest' && e.code === 'KeyE')) { if (mode === 'done') $('dRoam').onclick(); else if (mode !== 'menu' || !$('go').disabled || NAV.on) navAct(mode === 'menu'); }
    else if (e.code === 'Escape' && mode === 'menu' && game.started) start();
    return; }
  if (mode === 'cards') { if (e.code === 'Escape') cardsLeave(); else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); document.activeElement?.blur?.(); keys[e.code] = false; if (cg.phase === 'play') cardsHit(); else cardsDeal(); } else if (e.code === 'KeyS') cardsStand(); else if (e.code === 'ArrowLeft' || e.code === 'KeyA') cardsBet(-1); else if (e.code === 'ArrowRight' || e.code === 'KeyD') cardsBet(1); return; } if (mode !== 'play') return;
  if (e.code === 'Escape') { if (bigOpen) return toggleBig(false); toMenu(); }
  if (e.code === 'KeyZ') lowProne();   /* (C is read held, in lowStep: a tap is a step down or up, held it takes him to the ground) */ if (e.code === 'KeyX') $('sub').style.opacity = 0; if (e.code === 'KeyE' || e.code === 'KeyF') useFocus(); if (e.code === 'KeyM') toggleBig(); if (e.code === 'KeyI' || e.code === 'Tab') { e.preventDefault(); openSheet(); }
  if (e.code === 'KeyR') reload(); if (e.code === 'KeyQ') drink();
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; game.wantAds = false; });
addEventListener('mousemove', e => { if (mode === 'play' && player.down <= 0 && (document.pointerLockElement || dragLook)) { const s = 0.0022 * lerp(1, 0.45, game.ads); player.yaw -= e.movementX * s; player.pitch = clamp(player.pitch - e.movementY * s, -1.3, 1.3); } });
let dragLook = false, noLock = false;   // noLock: the browser would not capture the mouse, so you look by holding a button and dragging
$('c').addEventListener('mousedown', e => {
  if (mode !== 'play') return; audioInit();
  if (!document.pointerLockElement) { dragLook = true; if (!noLock) { try { $('c').requestPointerLock()?.catch?.(() => {}); } catch (err) {} setTimeout(() => { if (!document.pointerLockElement && mode === 'play') noLock = true; }, 500); if (e.button === 2) game.wantAds = true; return; } }
  if (e.button === 0) fire(); if (e.button === 2) game.wantAds = true;
});
addEventListener('mouseup', e => { dragLook = false; if (e.button === 2) game.wantAds = false; });
addEventListener('contextmenu', e => e.preventDefault());
function setStick(el, s) { el.firstElementChild.style.transform = `translate(${s.x * 32}px,${s.y * 32}px)`; }
const TB = ['sL', 'sR', 'bJump', 'bCrouch', 'bSprint'], TBALL = ['sL', 'sR', 'bJump', 'bCrouch', 'bSprint', 'bUse', 'bFire', 'bFire2', 'bAim', 'bReload', 'bDrink'];
let sprintOn = false, sprintIdle = 0;   // sprint as a switch: the Sprint button on a touch screen, a click of the left stick on a controller (Shift is held, as before)
function setSprint(on) { if (on && (player.stamina < 12 || player.crouch)) on = false; if (on === sprintOn) return; sprintOn = on; sprintIdle = 0; $('bSprint').classList.toggle('on', on); }
const showTouch = () => { if (TOUCH && !padS.on) { for (const id of TB) $(id).classList.remove('hidden'); touchKit(true); } }, hideTouch = () => { for (const id of TBALL) $(id).classList.add('hidden'); };
let kitState = '';
function touchKit(force) {   // the rifle's buttons show only while you hold it, the canteen's only while you carry it
  if (!TOUCH) return; if (padS.on) { if (kitState !== 'pad') { kitState = 'pad'; hideTouch(); } return; } const k = (game.rifle ? 'r' : '') + (hasCanteen() ? 'c' : '') + (game.wantAds ? 'a' : ''); if (k === kitState && !force) return; kitState = k;
  for (const id of ['bFire', 'bFire2', 'bAim', 'bReload']) $(id).classList.toggle('hidden', !game.rifle); $('bDrink').classList.toggle('hidden', !hasCanteen()); $('bAim').classList.toggle('on', game.wantAds);
}
if (TOUCH) document.body.classList.add('touch');
if (TOUCH) {
  const c = $('c');
  c.addEventListener('touchstart', e => { e.preventDefault(); for (const t of e.changedTouches) { const s = t.clientX < innerWidth / 2 ? joy : look; if (s.id === null) { s.id = t.identifier; s.ox = t.clientX; s.oy = t.clientY; s.x = s.y = 0; } } }, { passive: false });
  c.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) for (const s of [joy, look]) if (s.id === t.identifier) { let dx = (t.clientX - s.ox) / 46, dy = (t.clientY - s.oy) / 46; const L = Math.hypot(dx, dy); if (L > 1) { dx /= L; dy /= L; } s.x = dx; s.y = dy; setStick(s === joy ? $('sL') : $('sR'), s); } }, { passive: false });
  const end = e => { for (const t of e.changedTouches) for (const s of [joy, look]) if (s.id === t.identifier) { s.id = null; s.x = s.y = 0; setStick(s === joy ? $('sL') : $('sR'), s); } };
  c.addEventListener('touchend', end); c.addEventListener('touchcancel', end);
  const tap = (id, fn) => $(id).addEventListener('touchstart', e => { e.preventDefault(); audioInit(); fn(); }, { passive: false });
  $('bJump').addEventListener('touchstart', e => { e.preventDefault(); keys.Space = true; }, { passive: false }); $('bJump').addEventListener('touchend', () => { keys.Space = false; });
  $('bCrouch').addEventListener('touchstart', e => { e.preventDefault(); audioInit(); LOWC.touch = true; }, { passive: false }); for (const n of ['touchend', 'touchcancel']) $('bCrouch').addEventListener(n, () => { LOWC.touch = false; }); tap('bSprint', () => setSprint(!sprintOn)); tap('bUse', () => useFocus()); tap('bFire', fire); tap('bFire2', fire); tap('bAim', () => { game.wantAds = !game.wantAds; }); tap('bReload', reload); tap('bDrink', drink);
  $('sub').addEventListener('touchstart', () => { $('sub').style.opacity = 0; });
}
// The controller shakes (29 Dec; Troy, of COD: "I think they use haptics? Can you research it?"). What that game shakes for is the gun and what happens to you, not a bullet landing: a
// kick when the rifle fires, a jolt when you are hit. So the same here. A browser gives a controller two motors (heavy and light), and on some controllers one in each trigger as well; when
// the trigger motors are there, the rifle's kick is put in the trigger finger too. Nothing happens with a mouse and keyboard, or in a browser that has no such thing.
const RUMBLE = { on: true, fire: [0.7, 0.45, 110, 0.9], hurt: [1, 0.8, 280, 0] };   // each: heavy motor, light motor (0 to 1), milliseconds, right trigger
function rumble(kind) { if (!RUMBLE.on) return; const R = RUMBLE[kind], gp = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find(g => g && g.connected), v = gp && gp.vibrationActuator; if (!R || !v || !v.playEffect) return;
  try { const trig = R[3] > 0 && v.effects && v.effects.includes('trigger-rumble'), q = v.playEffect(trig ? 'trigger-rumble' : 'dual-rumble', Object.assign({ startDelay: 0, duration: R[2], strongMagnitude: R[0], weakMagnitude: R[1] }, trig ? { rightTrigger: R[3] } : {})); if (q && q.catch) q.catch(() => {}); } catch (e) {} }
function pollPad() {
  const gp = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find(g => g && g.connected); padS.lx = padS.ly = padS.rx = padS.ry = 0; padS.run = padS.jump = padS.ads = false; if (!gp) return;
  const dz = v => Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84; padS.lx = dz(gp.axes[0] || 0); padS.ly = dz(gp.axes[1] || 0); padS.rx = dz(gp.axes[2] || 0); padS.ry = dz(gp.axes[3] || 0);
  const down = i => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.4)), hit = i => { const d = down(i), was = padS.prev[i]; padS.prev[i] = d; return d && !was; };
  padS.run = down(5); padS.low = down(1); padS.jump = down(0); padS.ads = down(6); const mode0 = mode; if (padS.eatA) { if (down(0)) padS.jump = false; else padS.eatA = false; }   /* A pressed in a menu is not a jump when the menu closes: it must be let go first */
  const a = hit(0), b = hit(1), st = hit(9), xb = hit(2), yb = hit(3), lb = hit(4), rb = hit(5), rt = hit(7), bk = hit(8), ls = hit(10), dU = hit(12), dD = hit(13), dL = hit(14), dR = hit(15); if (a || b || xb || yb || Math.abs(padS.lx) + Math.abs(padS.ly) > 0.5) padS.on = true;
  // in a menu the d-pad moves the mark, and so does a push of the left stick (one push, one step)
  const flick = (k, v) => { const was = padS.prev[k]; padS.prev[k] = v; return v && !was; }, up = flick('su', padS.ly < -0.6) || dU, dn = flick('sd', padS.ly > 0.6) || dD, lf = flick('sl', padS.lx < -0.6) || dL, rg = flick('sr', padS.lx > 0.6) || dR;
  if (a && mode0 !== 'play') { padS.eatA = true; padS.jump = false; }
  if (mode === 'scene') { if (a || b || st) sceneSkip(); return; }
  if (mode === 'talk') { if (up) convoMove(-1); else if (dn) convoMove(1); else if (a || xb) convoPress(); else if (st) toMenu(); return; }
  if (mode === 'order') { const ch = ORD.cur && ORD.cur.choice; if (ch && up) choiceMove(-1); else if (ch && dn) choiceMove(1); else if (a || (xb && !ch)) orderAck(); else if (st) toMenu(); return; }
  if (mode === 'sheet') { if (b) sheetBack(); else if (bk) closeSheet(); else if (up) { if (sheetList().length) sheetMove(-1); else if (dU) closeSheet(); } else if (dn) sheetMove(1); else if (rb || dR) sheetStep(1); else if (lb || dL) sheetStep(-1); else if (a) sheetAct(); return; }   /* the player screen: shoulder buttons or the d-pad's sides turn its pages; up and down move through a list (up used to close the screen, so a list could only be gone down); on a page with no list, up still closes it, as it opened it */
  if (mode === 'chest') { if (b || bk) return $('chClose').onclick(); if (up) navMove(0, -1); else if (dn) navMove(0, 1); else if (lf) navMove(-1, 0); else if (rg) navMove(1, 0); else if (a) navAct(); return; }   /* footlocker, trade, give: the d-pad moves the mark, A presses the marked button, B closes */
  if (mode === 'cards') { if (b) cardsLeave(); else if (a) { if (cg.phase === 'play') cardsHit(); else cardsDeal(); } else if (xb) cardsStand(); else if (lf) cardsBet(-1); else if (rg) cardsBet(1); return; }
  if (mode === 'play') { if (ls) setSprint(!sprintOn); /* click the left stick to sprint, click again or stop to end it; the right bumper held also sprints */ if (xb) { if (focus) useFocus(); else reload(); } if (yb) toggleBig(); if (dU || bk) openSheet(); /* the d-pad's up, or the back button: your own page */ if (lb) drink(); if (rt) fire(); if (st) toMenu(); }
  else if (mode === 'menu') { if (st && !$('go').disabled) $('go').onclick(); else if (up) navMove(0, -1); else if (dn) navMove(0, 1); else if (lf) navMove(-1, 0); else if (rg) navMove(1, 0); else if (a && (!$('go').disabled || NAV.on)) navAct(true); else if (b && game.started) start(); }
  else if (mode === 'done' && a) $('dRoam').onclick();
}
function start() { audioInit(); mode = 'play'; $('menu').classList.add('hidden'); $('done').classList.add('hidden'); $('back').classList.remove('hidden'); $('hud').classList.remove('hidden'); if (TOUCH) showTouch(); else { try { $('c').requestPointerLock()?.catch?.(() => {}); } catch (e) {} } }   /* the keys are no longer listed in one line every time play starts: each is taught when it is first needed (see tip), and the whole list is on the pause screen */
function toMenu() { orderAside(); convoAside(); if (game.started && mode !== 'menu') persist(); mode = 'menu'; game.wantAds = false; tipOff(); tipBlock = ''; $('intro').classList.add('hidden'); $('menu').classList.remove('hidden'); $('back').classList.add('hidden'); $('hud').classList.add('hidden'); hideTouch(); document.exitPointerLock?.(); refreshMenu(); }
const canContinue = () => !!(save.stage && !save.done && STAGE_NAME[save.stage] && save.stage !== 'run');
const slotInfo = s => used(s) ? `Day ${s.day || 1}, ${hhmm(typeof s.clock === 'number' ? s.clock : 330)} hours \u00B7 stamina ${Math.round(s.maxSt || 100)}%` : 'Empty';
// The list of controls on the pause screen, for whatever the player is holding.
const KEY_LIST = { keys: [['W A S D', 'Move'], ['Mouse', 'Look'], ['Shift, held', 'Sprint'], ['Space', 'Jump'], ['C', 'Crouch. Held: lie down'], ['Z', 'Lie down, get up'], ['E', 'Use a thing, talk to a man'], ['Q', 'Drink from your canteen'], ['M', 'Map'], ['I or Tab', 'Your own page'], ['Left click', 'Fire'], ['Right click', 'Aim'], ['R', 'Reload'], ['Esc', 'This screen']],
  pad: [['Left stick', 'Move'], ['Right stick', 'Look'], ['Click left stick', 'Sprint'], ['A', 'Jump'], ['B', 'Crouch. Held: lie down'], ['X', 'Use a thing, talk; reload'], ['LB', 'Drink from your canteen'], ['Y', 'Map'], ['D-pad up', 'Your own page'], ['RT', 'Fire'], ['LT', 'Aim'], ['Start', 'This screen']],
  touch: [['Left thumb', 'Move'], ['Right thumb', 'Look'], ['Sprint', 'Run flat out'], ['Amber button', 'Use a thing, talk to a man'], ['Round map', 'Tap to open it'], ['Player', 'Your own page'], ['Menu', 'This screen']] };
function refreshMenu() {   // the title has Continue, New game and Load game; once you are playing it is a pause screen
  if ($('go').disabled) return; const l = latest(), paused = game.started;
  $('menu').classList.toggle('paused', paused); $('mTag').textContent = paused && !LOOK ? `Paused \u00B7 Day ${save.day || 1} \u00B7 ${hhmm(DAY.t)} hours` : 'Camp Toccoa, Georgia \u00B7 Summer 1942'; $('mKeys').classList.toggle('hidden', !paused);
  if (paused) { const K = $('mKeyList'); K.textContent = ''; for (const [k, v] of KEY_LIST[padS.on ? 'pad' : TOUCH ? 'touch' : 'keys']) { const b = document.createElement('b'), sp = document.createElement('span'); b.textContent = k; sp.textContent = v; K.append(b, sp); } }
  NAV.i = 0; setTimeout(navMark, 0);
  $('go').textContent = paused ? 'Resume' : l >= 0 ? 'Continue' : 'New game';
  if (LOOK) { $('go').textContent = paused ? 'Resume' : 'Start the look test'; $('again').classList.add('hidden'); $('load').classList.add('hidden'); $('slots').classList.add('hidden'); $('note').textContent = 'Free roam of the camp for judging the look. The clock runs through the day; the buttons move time on or take you to a place. Nothing here is saved.'; return; }
  $('again').textContent = paused ? 'Save and quit' : 'New game'; $('again').classList.toggle('hidden', !paused && l < 0);
  $('load').classList.toggle('hidden', paused || l < 0); $('slots').classList.add('hidden');
  $('mus').textContent = 'Music: ' + (music.isOn() ? 'on' : 'off');
  $('note').textContent = [paused ? 'Your progress is saved.' : l >= 0 ? `Last played: day ${slots[l].day || 1}, ${hhmm(typeof slots[l].clock === 'number' ? slots[l].clock : 330)} hours.` : '', cloudOK ? 'Your saves follow you across your devices.' : 'Saved on this device.'].filter(Boolean).join(' ');
}
function loadSlot(i) { useSlot(i, false); storeLocal(); if (save.done) beginRoam(true); else { const c = canContinue(); begin(c ? save.stage : 'run', c); } start(); }
// A new game opens on a card: where you are, when, and who. It lifts off the first view by itself in about five seconds; the game is already running under it.
function opening() { const e = $('intro'); $('inWhen').textContent = 'Day 1 \u00B7 ' + hhmm(DAY.t) + ' hours'; e.classList.add('hidden'); void e.offsetWidth; e.classList.remove('hidden'); clearTimeout(opening.t); opening.t = setTimeout(() => e.classList.add('hidden'), 5800); }
function startNew(i) { useSlot(i, true); const show = !TEST || window.__opening; game.intro = false; if (show) { beginFirst(); start(); sceneOpening(); } else { begin('run'); start(); } }   /* a new game opens on the night before the first morning (see "the opening of a new game" in the scenes); the old card that said where, when and who is no longer shown */   /* the automatic checks start dozens of new games and photograph them at once, so they skip the card unless they ask for it */
function newGame() { const free = slots.findIndex(s => !used(s)); if (free < 0) return showSlots('new'); startNew(free); }
function showSlots(kind) {
  const el = $('slots'); el.textContent = ''; el.classList.remove('hidden'); const h = document.createElement('div'); h.className = 'lab'; h.textContent = kind === 'new' ? 'All three saves are in use. Choose one to replace.' : 'Choose a save'; el.append(h);
  slots.forEach((sv, i) => { const b = document.createElement('button'); b.className = 'ghost sm'; b.textContent = `${i + 1} \u00B7 ${slotInfo(sv)}`; if (kind === 'load' && !used(sv)) b.disabled = true;
    b.onclick = () => { sfx.uiPick(); if (kind === 'load') return loadSlot(i); if (used(sv) && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = `Replace save ${i + 1}? ${TOUCH && !padS.on ? 'Tap' : 'Press'} again`; return; } startNew(i); }; el.append(b); });
  navMark();
}
function quitToTitle() {   // back to the title with everything saved; the camp goes on standing about behind the menu
  persist(); game.started = false; game.stage = 'roam'; game.running = false; game.seq++; equip(false); $('timer').classList.add('hidden'); beacon.visible = false; dayReset(DAY.t); placeRoam(); capt.path = []; refreshMenu();
}
$('go').onclick = () => { audioInit(); sfx.uiPick(); if (game.started) return start(); if (LOOK) return lookStart(); const l = latest(); if (l < 0) return newGame(); loadSlot(l); };
$('again').onclick = () => { audioInit(); sfx.uiPick(); if (game.started) return quitToTitle(); newGame(); };
$('load').onclick = () => { audioInit(); sfx.uiPick(); showSlots('load'); };
$('roam').onclick = () => { beginRoam(); start(); };   // kept for the test scripts; the button itself is never shown
document.addEventListener('visibilitychange', () => { if (document.hidden && game.started && mode !== 'menu') persist(); });
$('mus').onclick = () => { audioInit(); sfx.uiPick(); $('mus').textContent = 'Music: ' + (music.toggle() ? 'on' : 'off'); };
// full screen, where the window the game sits in allows it
const fsNow = () => document.fullscreenElement || document.webkitFullscreenElement, fsRoot = document.documentElement, fsAsk = fsRoot.requestFullscreen || fsRoot.webkitRequestFullscreen;
const fsLabel = () => { $('fs').textContent = fsNow() ? 'Leave full screen' : 'Full screen'; }, fsNo = () => { $('fs').textContent = 'Full screen isn\u2019t allowed here'; };
$('fs').classList.toggle('hidden', !fsAsk);
$('fs').onclick = () => { try { if (fsNow()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const p = fsAsk.call(fsRoot); if (p && p.catch) p.catch(fsNo); } } catch (e) { fsNo(); } };
document.addEventListener('fullscreenchange', fsLabel); document.addEventListener('webkitfullscreenchange', fsLabel);
$('dRoam').onclick = () => { sfx.uiPick(); beginRoam(); start(); };
$('back').onclick = toMenu;
(async () => {   // the save in your account, where the page is allowed one
  try {
    if (LOOK || !window.claude || !window.claude.use) return;
    const db = await window.claude.use('db'), user = await window.claude.use('user'); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const ref = db.doc('data/users/' + id + '/firstlight2'), snap = await ref.get(), fresh = !(snap.metadata && snap.metadata.fromCache);
    cloudRef = ref; cloudOK = true;
    if (snap.exists) {   // save by save, the newer copy wins; a game in progress is never swapped out from under you
      const d = snap.data(), list = d && d.v === 2 && Array.isArray(d.list) ? d.list : d && d.v === 1 ? [d] : []; let pull = false, push = false;
      for (let i = 0; i < 3; i++) { const c = list[i], l = slots[i]; if (used(c) && c.v === 1 && (!used(l) || c.at > l.at)) { if (!game.started) { slots[i] = JSON.parse(JSON.stringify(c)); pull = true; } } else if (used(l) && (!used(c) || l.at > c.at)) push = true; }
      if (pull) { if (!used(slots[slot])) slot = Math.max(0, latest()); if (slots[slot]) { save = fixSave(slots[slot]); if (typeof save.clock === 'number') DAY.t = save.clock; } storeLocal(); }
      if (push && fresh) cloudPush();
    } else if (fresh && latest() >= 0) cloudPush();
    if (mode === 'menu') refreshMenu();
  } catch (e) {}
})();

