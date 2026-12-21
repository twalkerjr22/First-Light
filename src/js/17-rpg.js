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
  const was = spiritBand()[1]; save.spirit = clamp(save.spirit + delta, 0, 100); T.log.push([why, delta, 0]); persist(); const now = spiritBand()[1];
  rpgNote(why + ' \u00B7 Spirit ' + (delta > 0 ? 'up' : 'down') + (now !== was ? ' \u00B7 ' + now : ''), delta > 0); (delta > 0 ? sfx.warm : sfx.sink)(); spiritHud();
}
function earn(base, title, detail, key) {   // experience for a piece of work. Each kind pays once a day, for the best result that day: a better one pays the difference, a worse one nothing
  const T = rpgDay(), k = 'x:' + key, had = T.paid[k] || 0, b = spiritBand(), amt = Math.round(base * b[3]), gain = Math.max(0, amt - had), from = save.xp; let pts = 0;
  if (gain) { T.paid[k] = amt; save.xp += gain; while (save.xp >= 100) { save.xp -= 100; save.sp++; save.spEver = (save.spEver || 0) + 1; pts++; } T.log.push([title, 0, gain]); persist(); }
  const e = $('award'); $('awTitle').textContent = title; $('awDetail').textContent = detail || '';
  $('awXp').textContent = gain ? '+' + gain + ' experience' + (b[3] !== 1 ? ' \u00B7 ' + b[1].toLowerCase() + (b[3] > 1 ? ' +' : ' \u2212') + Math.abs(amt - base) : '') : had ? 'Already paid today \u00B7 a better result earns the difference' : 'No experience';
  const fill = $('awFill'); fill.style.transition = 'none'; fill.style.width = from + '%'; void fill.offsetWidth; fill.style.transition = 'width 1.3s ease-out'; fill.style.width = (pts ? 100 : save.xp) + '%';
  $('awPoint').textContent = pts ? (pts > 1 ? pts + ' skill points earned' : 'Skill point earned') : ''; $('awBar').textContent = pts ? '' : save.xp + ' / 100 to the next skill point';
  e.classList.add('on'); awardT = pts ? 7.5 : 5.5; if (gain) sfx.xp(); if (pts) { after(1.3, () => { sfx.point(); fill.style.transition = 'none'; fill.style.width = save.xp + '%'; $('awBar').textContent = save.xp + ' / 100 to the next skill point'; }); } rpgMark();
}
function rpgMark() { }   // when skills can be bought, a point waiting to be spent will be marked here (on the button, and by the stamina bar)
function rpgTick(dt) { if (noteT > 0 && (noteT -= dt) <= 0) $('rpgNote').style.opacity = 0; if (awardT > 0 && (awardT -= dt) <= 0) $('award').classList.remove('on'); }

// ---- the player screen: You, Kit, The men, Record ----
const SHEET_TABS = [['you', 'You'], ['kit', 'Kit'], ['men', 'The men'], ['record', 'Record']]; let sheetTab = 'you';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function sheetBar(name, value, max, word, marks) { const w = el('div', 'sbar'), top = el('div', 'stop'); top.append(el('span', '', name), el('b', '', word)); const bar = el('div', 'bar'), fill = el('i'); fill.style.width = clamp(value / max * 100, 0, 100) + '%'; bar.append(fill); for (const m of marks || []) { const t = el('u'); t.style.left = m + '%'; bar.append(t); } w.append(top, bar); return w; }
function sheetStates() {   // every state shows three things: what caused it, what it costs, how to clear it
  const out = [], b = spiritBand(), T = rpgDay();
  if ((save.rested || 0) !== (save.day || 1) && (save.day || 1) > 1) out.push(['Tired', 'You did not sleep last night.', 'Stamina comes back at the ordinary rate, without the lift a night in your bunk gives.', 'Sleep in your bunk.']);
  if (T.log.some(l => l[0] === 'A missed meal')) out.push(['Hungry', 'You missed a meal today.', 'Your Spirit dropped.', 'Be at the next mess call.']);
  if (b[1] === 'Low spirits' || b[1] === 'Worn out') out.push([b[1], 'Hardship without comfort: missed meals, no sleep.', b[4], 'A hot meal, a shower, a night of sleep, a game of cards.']);
  return out;
}
function drawSheet() {
  const tabs = $('shTabs'), body = $('shBody'); tabs.textContent = ''; body.textContent = '';
  for (const [id, name] of SHEET_TABS) { const t = el('button', id === sheetTab ? '' : 'ghost', name); t.onclick = () => { sheetTab = id; drawSheet(); }; tabs.append(t); }
  const p = player, b = spiritBand(), T = rpgDay();
  if (sheetTab === 'you') {
    body.append(sheetBar('Stamina', p.stamina, p.maxSt, Math.round(p.stamina) + ' of ' + Math.round(p.maxSt)), sheetBar('Spirit', save.spirit, 100, b[1], [15, 40, 75]), el('p', 'dim', b[4]),
      sheetBar('Experience', save.xp, 100, Math.round(save.xp) + ' of 100'), el('p', save.sp ? 'amber' : 'dim', 'Skill points: ' + save.sp + '. A full bar of experience makes one.'));
    const st = sheetStates(); body.append(el('h3', '', 'How you are')); if (!st.length) body.append(el('p', 'dim', 'Nothing is wrong with you.'));
    for (const [name, cause, cost, cure] of st) { const d = el('div', 'state'); d.append(el('b', '', name), el('span', '', cause + ' ' + cost), el('i', '', 'To clear it: ' + cure)); body.append(d); }
    body.append(el('h3', '', 'Today')); if (!T.log.length) body.append(el('p', 'dim', 'Nothing yet today.'));
    for (const [why, ds, dx] of T.log) { const r = el('div', 'row'); r.append(el('span', '', why), el('b', ds < 0 ? 'bad' : 'good', ds ? 'Spirit ' + (ds > 0 ? '+' : '\u2212') + Math.abs(ds) : '+' + dx + ' experience')); body.append(r); }
  } else if (sheetTab === 'kit') {
    body.append(el('h3', '', 'On you \u00B7 ' + save.carry.length + ' of ' + CARRY_MAX)); for (const id of save.carry) { const d = el('div', 'state'); d.append(el('b', '', ITEMS[id][0]), el('span', '', ITEMS[id][1])); body.append(d); }
    body.append(el('p', 'amber', 'Money in your pocket: ' + money(save.cash || 0)), el('p', 'dim', 'What you carry is changed at your footlocker.'));
  } else if (sheetTab === 'men') {
    body.append(el('h3', '', 'Your platoon')); for (const m of mates) { const r = el('div', 'row'); r.append(el('span', '', m.name), el('b', 'dim', 'Not yet known')); body.append(r); }
    body.append(el('p', 'dim', 'What each man thinks of you, and what you learn about him, will be written here.'));
  } else {
    const rows = [['Rank', 'Second Lieutenant'], ['Company', 'Dog Company, 2nd Battalion'], ['Day', String(save.day || 1)], ['Best time on the mountain', save.best != null ? fmt(save.best) : 'Not yet run'], ['Mountain runs', String(save.runs || 0)], ['Meals with the men', String(save.meals || 0)], ['Meals missed', String(save.missedMeals || 0)], ['Skill points earned', String(save.spEver || 0)]];
    for (const [k, v] of rows) { const r = el('div', 'row'); r.append(el('span', '', k), el('b', '', v)); body.append(r); }
  }
}
function openSheet(tab) { if (mode !== 'play') return; if (tab) sheetTab = tab; awardT = 0; $('award').classList.remove('on'); mode = 'sheet'; drawSheet(); $('sheet').classList.remove('hidden'); hideTouch(); document.exitPointerLock?.(); }
function closeSheet() { if (mode !== 'sheet') return; $('sheet').classList.add('hidden'); mode = 'play'; if (TOUCH) showTouch(); else { try { $('c').requestPointerLock()?.catch?.(() => {}); } catch (e) {} } }
function sheetStep(d) { const i = SHEET_TABS.findIndex(t => t[0] === sheetTab); sheetTab = SHEET_TABS[(i + d + SHEET_TABS.length) % SHEET_TABS.length][0]; drawSheet(); }
$('shClose').onclick = closeSheet; $('kitB').onclick = () => openSheet(); rpgDay(); spiritHud(); rpgMark();
