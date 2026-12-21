// ---------- Spirit, experience and skill points, and the player screen ----------
// Spirit is the one stat every soldier-life thing feeds: a hot meal, a shower, sleep, a card game raise it; a missed meal or no sleep drain it. It works in bands, and
// only the bands above and below Steady change anything. Experience comes from doing a soldier's work well; a hundred of it makes a skill point, which the player spends.
// The rule for all of it is fairness: every change is announced with its cause as it happens, and the player screen keeps the day's account, so nothing is hidden.
const SPIRIT_BANDS = [   // from, name, what it does to stamina coming back, what it does to experience earned, what the player is told
  [75, 'High spirits', 1.12, 1.25, 'Stamina comes back faster. You earn experience a quarter faster.'],
  [40, 'Steady', 1, 1, 'The ordinary soldier. Nothing is added and nothing taken away.'],
  [15, 'Low spirits', 0.88, 0.75, 'Stamina comes back slower. You earn a quarter less experience.'],
  [0, 'Worn out', 0.75, 0.5, 'Stamina comes back much slower. You earn half the experience.'],
];
const spiritBand = () => { rpgDay(); return SPIRIT_BANDS.find(b => save.spirit >= b[0]); }, spiritRegen = () => spiritBand()[2];
function rpgDay() {   // the day's account: what moved Spirit and experience, and what has already paid today
  if (typeof save.spirit !== 'number' || isNaN(save.spirit)) save.spirit = 60; if (typeof save.xp !== 'number') save.xp = 0; if (typeof save.sp !== 'number') save.sp = 0;   /* a save from before any of this existed starts steady */
  if (!save.today || save.today.day !== (save.day || 1)) { if (save.today) save.spirit += (55 - save.spirit) * 0.15;   /* overnight it drifts a little way back toward the middle, so one bad day is never a spiral */
    save.today = { day: save.day || 1, log: [], paid: {} }; }
  return save.today;
}
Object.assign(sfx, {
  warm() { tone(392, 0.22, 0.08, 'sine'); tone(494, 0.3, 0.08, 'sine', 0.12); },
  sink() { tone(330, 0.3, 0.08, 'sine', 0, 262); },
  xp() { for (let i = 0; i < 5; i++) tone(620 + i * 70, 0.07, 0.05, 'triangle', i * 0.07); },
  point() { tone(523, 0.16, 0.13, 'triangle'); tone(659, 0.16, 0.13, 'triangle', 0.15); tone(784, 0.16, 0.13, 'triangle', 0.3); tone(1047, 0.5, 0.14, 'triangle', 0.45); },
});
let noteT = 0, awardT = 0;
function rpgNote(text, good) { const e = $('rpgNote'); e.textContent = text; e.className = good ? 'good' : 'bad'; e.style.opacity = 1; noteT = 4; }
function spiritHud() { const b = spiritBand(), e = $('spiritV'); e.textContent = b[1] === 'Steady' ? '' : b[1]; e.className = 'lab ' + (b[0] >= 75 ? 'good' : 'bad'); }
function spirit(delta, why, key) {   // a comfort or a hardship. With a key it counts once a day
  const T = rpgDay(); if (key) { if (T.paid['s:' + key]) return; T.paid['s:' + key] = 1; }
  const was = spiritBand()[1]; save.spirit = clamp(save.spirit + delta, 0, 100); T.log.push([why, delta, 0, hhmm(DAY.t)]); persist(); const now = spiritBand()[1];
  rpgNote(why + ' \u00B7 Spirit ' + (delta > 0 ? 'up' : 'down') + (now !== was ? ' \u00B7 ' + now : ''), delta > 0); (delta > 0 ? sfx.warm : sfx.sink)(); spiritHud();
}
function earn(base, title, detail, key) {   // experience for a piece of work. Each kind pays once a day, for the best result that day: a better one pays the difference, a worse one nothing
  const T = rpgDay(), k = 'x:' + key, had = T.paid[k] || 0, b = spiritBand(), amt = Math.round(base * b[3]), gain = Math.max(0, amt - had), from = save.xp; let pts = 0;
  if (gain) { T.paid[k] = amt; save.xp += gain; while (save.xp >= 100) { save.xp -= 100; save.sp++; save.spEver = (save.spEver || 0) + 1; pts++; } T.log.push([title, 0, gain, hhmm(DAY.t)]); persist(); }
  const e = $('award'); $('awTitle').textContent = title; $('awDetail').textContent = detail || '';
  $('awXp').textContent = gain ? '+' + gain + ' experience' + (b[3] !== 1 ? ' \u00B7 ' + b[1].toLowerCase() + (b[3] > 1 ? ' +' : ' \u2212') + Math.abs(amt - base) : '') : had ? 'Already paid today \u00B7 a better result earns the difference' : 'No experience';
  const fill = $('awFill'); fill.style.transition = 'none'; fill.style.width = from + '%'; void fill.offsetWidth; fill.style.transition = 'width 1.3s ease-out'; fill.style.width = (pts ? 100 : save.xp) + '%';
  $('awPoint').textContent = pts ? (pts > 1 ? pts + ' skill points earned' : 'Skill point earned') : ''; $('awBar').textContent = pts ? '' : save.xp + ' / 100 to the next skill point';
  e.classList.add('on'); awardT = pts ? 7.5 : 5.5; if (gain) sfx.xp(); if (pts) { after(1.3, () => { sfx.point(); fill.style.transition = 'none'; fill.style.width = save.xp + '%'; $('awBar').textContent = save.xp + ' / 100 to the next skill point'; }); } rpgMark();
}
function rpgMark() { }   // when skills can be bought, a point waiting to be spent will be marked here (on the button, and by the stamina bar)
function rpgTick(dt) { if (noteT > 0 && (noteT -= dt) <= 0) $('rpgNote').style.opacity = 0; if (awardT > 0 && (awardT -= dt) <= 0) $('award').classList.remove('on'); }

// ---- the player screen: You, Kit, The men, Record ----
// Lt. Mercer stands in the middle, as at an inspection, and can be turned round. To either side is a board painted olive drab and lettered with a stencil, the way the Army
// marks everything it owns. The left board holds what the page is about; the right board holds what you have picked out or what follows from it.
LOOKS.mercer = { seed: 41, cap: true, web: false, rank: 'none', uni: { jacket: 0xa3956a, trousers: 0x8c7d70, skin: SK.light, hair: HR.brown, patch: 0x9a8a6e }, eye: '#4a3a2a', face: { brow: 6.5, mouth: 21 } };
const SHEET_TABS = [['you', 'You'], ['kit', 'Kit'], ['men', 'The men'], ['record', 'Record']], SH = { scene: null, cam: null, man: null, yaw: 0.4, drag: null, last: 0, kit: null, mate: 0 }; let sheetTab = 'you';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function sheetStage() {   // the place he stands: a dark canvas backdrop, a patch of floor, a warm light from the front and a cool one behind
  if (SH.scene) return; const sc = SH.scene = new THREE.Scene(); sc.background = new THREE.Color(0x23261c);
  sc.add(new THREE.HemisphereLight(0xe6e9ea, 0x3a3524, 1.15)); const key = new THREE.DirectionalLight(0xfff0d2, 2.3); key.position.set(2.2, 3.6, 4.2); const rim = new THREE.DirectionalLight(0xa9bdd0, 1.3); rim.position.set(-3, 2.6, -3.4); sc.add(key, rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x4a4636, roughness: 1 })); const shade = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38 })); shade.position.y = 0.004; sc.add(floor, shade);
  SH.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 40); SH.cam.position.set(0, 1.1, 5.0); SH.cam.lookAt(0, 0.93, 0);
  const m = SH.man = makeMan('mercer', 0, 0, 0, 'stand', null); scene.remove(m.o); men.splice(men.indexOf(m), 1); m.o.position.set(0, 0, 0); m.o.scale.setScalar(1); sc.add(m.o);   /* built like any other man, then taken out of the camp and stood here */
}
function sheetRender() { sheetStage(); const now = performance.now(), dt = Math.min(0.05, (now - (SH.last || now)) / 1000); SH.last = now; SH.cam.aspect = innerWidth / innerHeight; SH.cam.updateProjectionMatrix();
  SH.man.o.rotation.set(0, SH.yaw + Math.PI, 0); SH.man.mx.update(dt); renderer.setRenderTarget(null); renderer.render(SH.scene, SH.cam); }
function sheetGauge() {   // Spirit as a ruled scale: the three long marks are where one band ends and the next begins, and the brass pointer is where you stand
  const g = el('div', 'gauge'), fill = el('i'), pt = el('em'); fill.style.width = save.spirit + '%'; pt.style.left = save.spirit + '%'; g.append(fill); for (const m of [15, 40, 75]) { const u = el('u'); u.style.left = m + '%'; g.append(u); } g.append(pt);
  const names = el('div', 'bands'), b = spiritBand(); for (const [w, n] of [[15, 'Worn out'], [25, 'Low'], [35, 'Steady'], [25, 'High']]) { const sp = el('span', b[1].startsWith(n) ? 'on' : '', n === 'Worn out' ? 'Worn' : n); sp.style.width = w + '%'; names.append(sp); } const w = el('div'); w.append(g, names); return w;
}
function sheetTally() { const t = el('div', 'tally'); for (let i = 0; i < 10; i++) { const bx = el('span'), f = el('i'); f.style.width = clamp((save.xp - i * 10) / 10, 0, 1) * 100 + '%'; bx.append(f); t.append(bx); } return t; }   // experience as ten boxes of ten, inked in as it comes
function sheetStates() {   // every state shows three things: what caused it, what it costs, how to clear it
  const out = [], b = spiritBand(), T = rpgDay();
  if ((save.rested || 0) !== (save.day || 1) && (save.day || 1) > 1) out.push(['Tired', 'You did not sleep last night.', 'Stamina comes back at the ordinary rate, without the lift a night in your bunk gives.', 'Sleep in your bunk.']);
  if (T.log.some(l => l[0] === 'A missed meal')) out.push(['Hungry', 'You missed a meal today.', 'Your Spirit dropped.', 'Be at the next mess call.']);
  if (b[1] === 'Low spirits' || b[1] === 'Worn out') out.push([b[1], 'Hardship without comfort: missed meals, no sleep.', b[4], 'A hot meal, a shower, a night of sleep, a game of cards.']);
  return out;
}
function drawSheet() {
  const tabs = $('shTabs'), L = $('shLeft'), R = $('shRight'); tabs.textContent = ''; L.textContent = ''; R.textContent = '';
  for (const [id, name] of SHEET_TABS) { const t = el('button', id === sheetTab ? 'on' : '', name); t.onclick = () => { sheetTab = id; drawSheet(); }; tabs.append(t); }
  const b = spiritBand(), T = rpgDay(), row = (k, v, cls) => { const r = el('div', 'row'); r.append(el('span', '', k), el('b', cls || '', v)); return r; };
  if (sheetTab === 'you') {
    L.append(el('h2', '', 'Spirit'), sheetGauge(), el('p', '', b[1] + '. ' + b[4]), el('h2', '', 'Experience'), sheetTally(), el('p', '', Math.round(save.xp) + ' of 100 toward the next skill point.'), row('Skill points', String(save.sp), 'brass'));
    const st = sheetStates(); R.append(el('h2', '', 'How you are')); if (!st.length) R.append(el('p', '', 'Fit for duty. Nothing is wrong with you.'));
    for (const [name, cause, cost, cure] of st) { const d = el('div', 'state'); d.append(el('b', '', name), el('span', '', cause + ' ' + cost), el('i', '', 'To clear it: ' + cure)); R.append(d); }
    R.append(el('h2', '', 'Today')); if (!T.log.length) R.append(el('p', '', 'Nothing has happened yet today.'));
    for (const [why, ds, dx, at] of T.log) { const r = el('div', 'row'); r.append(el('span', '', (at ? at + '  ' : '') + why), el('b', ds < 0 ? 'bad' : 'brass', ds ? 'Spirit ' + (ds > 0 ? '+' : '\u2212') + Math.abs(ds) : '+' + dx + ' experience')); R.append(r); }
  } else if (sheetTab === 'kit') {
    if (!save.carry.includes(SH.kit)) SH.kit = save.carry[0]; L.append(el('h2', '', 'On you'), el('p', '', save.carry.length + ' of ' + CARRY_MAX + ' things. What you carry is changed at your footlocker.'));
    for (const id of save.carry) { const r = el('button', 'pick' + (id === SH.kit ? ' on' : ''), ITEMS[id][0]); r.onclick = () => { SH.kit = id; drawSheet(); }; L.append(r); }
    if (SH.kit) R.append(el('h2', '', ITEMS[SH.kit][0]), el('p', '', ITEMS[SH.kit][1])); R.append(el('h2', '', 'Money'), row('In your pocket', money(save.cash || 0), 'brass'));
  } else if (sheetTab === 'men') {
    SH.mate = clamp(SH.mate, 0, mates.length - 1); L.append(el('h2', '', 'Your platoon')); mates.forEach((m, i) => { const r = el('button', 'pick' + (i === SH.mate ? ' on' : ''), m.name); r.onclick = () => { SH.mate = i; drawSheet(); }; L.append(r); });
    R.append(el('h2', '', mates[SH.mate].name), el('p', '', 'You do not know him yet. What he thinks of you, and what you learn about him, will be written here.'));
  } else {
    L.append(el('h2', '', 'Service'), row('Name', 'Mercer, Daniel'), row('Rank', 'Second Lieutenant'), row('Unit', 'Dog Company, 2nd Battalion'), row('Station', 'Camp Toccoa, Georgia'), row('Day', String(save.day || 1)), row('Skill points earned', String(save.spEver || 0)));
    R.append(el('h2', '', 'Training'), row('Best time on the mountain', save.best != null ? fmt(save.best) : 'Not yet run'), row('Mountain runs', String(save.runs || 0)), el('h2', '', 'With the men'), row('Meals taken with them', String(save.meals || 0)), row('Meals missed', String(save.missedMeals || 0)));
  }
}
function openSheet(tab) { if (mode !== 'play') return; if (tab) sheetTab = tab; awardT = 0; $('award').classList.remove('on'); mode = 'sheet'; SH.last = 0; drawSheet(); $('sheet').classList.remove('hidden'); document.body.classList.add('sheeting'); hideTouch(); document.exitPointerLock?.(); }
function closeSheet() { if (mode !== 'sheet') return; $('sheet').classList.add('hidden'); document.body.classList.remove('sheeting'); mode = 'play'; if (TOUCH) showTouch(); else { try { $('c').requestPointerLock()?.catch?.(() => {}); } catch (e) {} } }
function sheetStep(d) { const i = SHEET_TABS.findIndex(t => t[0] === sheetTab); sheetTab = SHEET_TABS[(i + d + SHEET_TABS.length) % SHEET_TABS.length][0]; drawSheet(); }
{ const mid = $('shMid'); mid.onpointerdown = e => { SH.drag = e.clientX; mid.setPointerCapture(e.pointerId); }; mid.onpointermove = e => { if (SH.drag != null) { SH.yaw += (e.clientX - SH.drag) * 0.012; SH.drag = e.clientX; } }; mid.onpointerup = mid.onpointercancel = () => { SH.drag = null; }; }   /* drag across him to turn him round */
$('shClose').onclick = closeSheet; $('kitB').onclick = () => openSheet(); rpgDay(); spiritHud(); rpgMark();
