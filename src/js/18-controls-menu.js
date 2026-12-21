// ---------- controls ----------
const padS = { lx: 0, ly: 0, rx: 0, ry: 0, run: false, jump: false, ads: false, on: false, prev: {} };
addEventListener('keydown', e => {
  if (mode === 'play' && e.code === 'Space') e.preventDefault(); if (e.repeat) return; keys[e.code] = true;
  if (mode === 'sheet') { e.preventDefault(); if (e.code === 'Escape') sheetBack(); else if (e.code === 'KeyI' || e.code === 'Tab') closeSheet(); else if (e.code === 'ArrowRight' || e.code === 'KeyD' || e.code === 'KeyE') sheetStep(1); else if (e.code === 'ArrowLeft' || e.code === 'KeyA' || e.code === 'KeyQ') sheetStep(-1); else if (e.code === 'ArrowDown' || e.code === 'KeyS') sheetMove(1); else if (e.code === 'ArrowUp' || e.code === 'KeyW') sheetMove(-1); else if (e.code === 'Enter' || e.code === 'Space') sheetAct(); return; }
  if (mode === 'chest' && (e.code === 'Escape' || e.code === 'KeyI' || e.code === 'Tab')) { e.preventDefault(); return $('chClose').onclick(); } if (mode === 'cards') { if (e.code === 'Escape') cardsLeave(); else if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); if (cg.phase === 'play') cardsHit(); else cardsDeal(); } else if (e.code === 'KeyS') cardsStand(); return; } if (mode !== 'play') return;
  if (e.code === 'Escape') { if (bigOpen) return toggleBig(false); toMenu(); }
  if (e.code === 'KeyC') player.crouch = !player.crouch; if (e.code === 'KeyX') $('sub').style.opacity = 0; if (e.code === 'KeyE' || e.code === 'KeyF') useFocus(); if (e.code === 'KeyM') toggleBig(); if (e.code === 'KeyI' || e.code === 'Tab') { e.preventDefault(); openSheet(); }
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
  tap('bCrouch', () => { player.crouch = !player.crouch; }); tap('bSprint', () => setSprint(!sprintOn)); tap('bUse', () => useFocus()); tap('bFire', fire); tap('bFire2', fire); tap('bAim', () => { game.wantAds = !game.wantAds; }); tap('bReload', reload); tap('bDrink', drink);
  $('sub').addEventListener('touchstart', () => { $('sub').style.opacity = 0; });
}
function pollPad() {
  const gp = (navigator.getGamepads ? [...navigator.getGamepads()] : []).find(g => g && g.connected); padS.lx = padS.ly = padS.rx = padS.ry = 0; padS.run = padS.jump = padS.ads = false; if (!gp) return;
  const dz = v => Math.abs(v) < 0.16 ? 0 : (v - Math.sign(v) * 0.16) / 0.84; padS.lx = dz(gp.axes[0] || 0); padS.ly = dz(gp.axes[1] || 0); padS.rx = dz(gp.axes[2] || 0); padS.ry = dz(gp.axes[3] || 0);
  const down = i => !!(gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.4)), hit = i => { const d = down(i), was = padS.prev[i]; padS.prev[i] = d; return d && !was; };
  padS.run = down(5); if (hit(10)) setSprint(!sprintOn); /* click the left stick to sprint, click again or stop to end it; the right bumper held also sprints */ padS.jump = down(0); padS.ads = down(6);
  const a = hit(0), b = hit(1), st = hit(9), xb = hit(2), yb = hit(3), lb = hit(4), rt = hit(7); if (a || b || xb || yb || Math.abs(padS.lx) + Math.abs(padS.ly) > 0.5) padS.on = true;
  if (mode === 'sheet') { if (b) sheetBack(); else if (hit(8) || (hit(12) && !(sheetTab === 'skills' && SH.col === 1))) closeSheet(); else if (hit(12)) sheetMove(-1); else if (hit(5) || hit(15)) sheetStep(1); else if (hit(4) || hit(14)) sheetStep(-1); else if (hit(13)) sheetMove(1); else if (a) sheetAct(); return; }   /* the player screen: shoulder buttons or the d-pad turn its pages */
  if (mode === 'chest' && (b || xb || hit(12) || hit(8))) return $('chClose').onclick(); if (mode === 'cards') { if (b) cardsLeave(); else if (a) { if (cg.phase === 'play') cardsHit(); else cardsDeal(); } else if (xb) cardsStand(); return; }
  if (mode === 'play') { if (xb) { if (focus) useFocus(); else reload(); } if (yb) toggleBig(); if (hit(12) || hit(8)) openSheet(); /* the d-pad's up, or the back button: what you are carrying */ if (lb) drink(); if (rt) fire(); if (b) player.crouch = !player.crouch; if (st) toMenu(); }
  else if (mode === 'menu' && (a || st) && !$('go').disabled) $('go').onclick(); else if (mode === 'done' && a) $('dRoam').onclick();
}
function start() { audioInit(); mode = 'play'; $('menu').classList.add('hidden'); $('done').classList.add('hidden'); $('back').classList.remove('hidden'); $('hud').classList.remove('hidden'); $('hint').classList.remove('hidden'); if (TOUCH) showTouch(); else { try { $('c').requestPointerLock()?.catch?.(() => {}); } catch (e) {} } setTimeout(() => $('hint').classList.add('hidden'), 12000); }
function toMenu() { if (game.started && mode !== 'menu') persist(); mode = 'menu'; game.wantAds = false; $('menu').classList.remove('hidden'); $('back').classList.add('hidden'); $('hud').classList.add('hidden'); hideTouch(); document.exitPointerLock?.(); refreshMenu(); }
const canContinue = () => !!(save.stage && !save.done && STAGE_NAME[save.stage] && save.stage !== 'run');
const slotInfo = s => used(s) ? `Day ${s.day || 1}, ${hhmm(typeof s.clock === 'number' ? s.clock : 330)} hours \u00B7 stamina ${Math.round(s.maxSt || 100)}%` : 'Empty';
function refreshMenu() {   // the title has Continue, New game and Load game; once you are playing it is a pause screen
  if ($('go').disabled) return; const l = latest(), paused = game.started;
  $('go').textContent = paused ? 'Resume' : l >= 0 ? 'Continue' : 'New game';
  if (LOOK) { $('go').textContent = paused ? 'Resume' : 'Start the look test'; $('again').classList.add('hidden'); $('load').classList.add('hidden'); $('slots').classList.add('hidden'); $('note').textContent = 'Free roam of the camp for judging the look. The clock runs through the day; the buttons move time on or take you to a place. Nothing here is saved.'; return; }
  $('again').textContent = paused ? 'Save and quit' : 'New game'; $('again').classList.toggle('hidden', !paused && l < 0);
  $('load').classList.toggle('hidden', paused || l < 0); $('slots').classList.add('hidden');
  $('mus').textContent = 'Music: ' + (music.isOn() ? 'on' : 'off');
  $('note').textContent = [paused ? `Day ${save.day || 1}, ${hhmm(DAY.t)} hours. Progress saved.` : l >= 0 ? `Last played: day ${slots[l].day || 1}, ${hhmm(typeof slots[l].clock === 'number' ? slots[l].clock : 330)} hours.` : '', cloudOK ? 'Your saves follow you across your devices.' : 'Saved on this device.'].filter(Boolean).join(' ');
}
function loadSlot(i) { useSlot(i, false); storeLocal(); if (save.done) beginRoam(true); else { const c = canContinue(); begin(c ? save.stage : 'run', c); } start(); }
function newGame() { const free = slots.findIndex(s => !used(s)); if (free < 0) return showSlots('new'); useSlot(free, true); begin('run'); start(); }
function showSlots(kind) {
  const el = $('slots'); el.textContent = ''; el.classList.remove('hidden'); const h = document.createElement('div'); h.className = 'lab'; h.textContent = kind === 'new' ? 'All three saves are in use. Choose one to replace.' : 'Choose a save'; el.append(h);
  slots.forEach((sv, i) => { const b = document.createElement('button'); b.className = 'ghost sm'; b.textContent = `${i + 1} \u00B7 ${slotInfo(sv)}`; if (kind === 'load' && !used(sv)) b.disabled = true;
    b.onclick = () => { if (kind === 'load') return loadSlot(i); if (used(sv) && b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = `Replace save ${i + 1}? Tap again`; return; } useSlot(i, true); begin('run'); start(); }; el.append(b); });
}
function quitToTitle() {   // back to the title with everything saved; the camp goes on standing about behind the menu
  persist(); game.started = false; game.stage = 'roam'; game.running = false; game.seq++; equip(false); $('timer').classList.add('hidden'); beacon.visible = false; dayReset(DAY.t); placeRoam(); capt.path = []; refreshMenu();
}
$('go').onclick = () => { if (game.started) return start(); if (LOOK) return lookStart(); const l = latest(); if (l < 0) return newGame(); loadSlot(l); };
$('again').onclick = () => { if (game.started) return quitToTitle(); newGame(); };
$('load').onclick = () => showSlots('load');
$('roam').onclick = () => { beginRoam(); start(); };   // kept for the test scripts; the button itself is never shown
document.addEventListener('visibilitychange', () => { if (document.hidden && game.started && mode !== 'menu') persist(); });
$('mus').onclick = () => { audioInit(); $('mus').textContent = 'Music: ' + (music.toggle() ? 'on' : 'off'); };
// full screen, where the window the game sits in allows it
const fsNow = () => document.fullscreenElement || document.webkitFullscreenElement, fsRoot = document.documentElement, fsAsk = fsRoot.requestFullscreen || fsRoot.webkitRequestFullscreen;
const fsLabel = () => { $('fs').textContent = fsNow() ? 'Leave full screen' : 'Full screen'; }, fsNo = () => { $('fs').textContent = 'Full screen is not allowed here'; };
$('fs').classList.toggle('hidden', !fsAsk);
$('fs').onclick = () => { try { if (fsNow()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const p = fsAsk.call(fsRoot); if (p && p.catch) p.catch(fsNo); } } catch (e) { fsNo(); } };
document.addEventListener('fullscreenchange', fsLabel); document.addEventListener('webkitfullscreenchange', fsLabel);
$('dRoam').onclick = () => { beginRoam(); start(); };
$('back').onclick = toMenu;
$('hint').textContent = TOUCH ? 'Left thumb to move \u00B7 Sprint button to run flat out \u00B7 right thumb to look \u00B7 tap the map to open it' : 'WASD move \u00B7 Shift sprint \u00B7 Space jump \u00B7 C crouch \u00B7 E use or talk \u00B7 Q drink \u00B7 M map \u00B7 I player \u00B7 click fire \u00B7 right click aim \u00B7 R reload \u00B7 Esc menu';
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

