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
const spiritBand = () => { rpgDay(); return SPIRIT_BANDS.find(b => save.spirit >= b[0]); };
// Wording rule (Troy): say what the player gets, in plain words and with the number. No soldier's or shooter's jargon: most players have never been in the Army.
// The skills: three branches of four, five levels each, bought with skill points and never given automatically. Every level gives a small fixed gain and one perk,
// which the player chooses from the skill's own list; a perk opens at level 1, 3 or 5, and with five picks from eight nobody has them all. A skill is an edge, never a
// gate, and nothing here changes how much damage is taken or dealt. A skill whose part of the game is not built yet is shown, with what it waits for, and cannot be bought.
// Each skill: id, name, what it is, what n levels give (a phrase that follows "Every level:"), what it waits for, and its perks as [id, level that opens it, name, what you get].
const SKILL_MAX = 5;
const SKILLS = [
  ['Rifleman', [
    ['marksman', 'Marksman', 'Your shots are more accurate.', n => 'your shots are ' + 5 * n + '% more accurate', null, [
      ['hip', 1, 'From the hip', 'Shots fired without aiming are 30% more accurate.'],
      ['move', 1, 'On the move', 'Shots fired while moving are 50% more accurate.'],
      ['kneel', 1, 'Kneeling shot', 'Shots fired while crouched are 25% more accurate.'],
      ['first', 3, 'First shot', 'The first shot after a reload is 30% more accurate.'],
      ['grip', 3, 'Firm grip', 'The rifle jumps 40% less when you fire, so your next shot is on target sooner.'],
      ['patient', 3, 'Take your time', 'Aim for 2 seconds before firing and that shot is 35% more accurate.'],
      ['eye', 5, 'Sharp eye', 'Aiming zooms in 30% closer.'],
      ['hold', 5, 'Hold your breath', 'While aiming, hold the run button and your shots are 50% more accurate. It uses stamina.'],
    ]],
    ['quick', 'Quick hands', 'You reload faster.', n => 'you reload ' + 6 * n + '% faster', null, [
      ['snap', 1, 'Snap aim', 'You aim 50% faster.'],
      ['swig', 1, 'Quick swig', 'A drink from your canteen takes half the time.'],
      ['ready', 1, 'Clip ready', 'When the rifle runs empty you start reloading right away, with no pause.'],
      ['empty', 3, 'Empty reload', 'Reloading an empty rifle is 30% faster.'],
      ['topup', 3, 'Top up', 'Reloading before the rifle is empty is 30% faster.'],
      ['trigger', 3, 'Quick trigger', 'You can fire 20% faster.'],
      ['eyes', 5, 'Eyes on target', 'You keep aiming while you reload.'],
      ['aimwalk', 5, 'Aim and walk', 'You move 50% faster while aiming.'],
    ]],
    ['grenadier', 'Grenadier', 'Your throws go farther and land closer to where you aim.', null, 'grenades', []],
    ['cool', 'Cool head', 'Enemy fire rattles you for less time.', null, 'the first firefight', []],
  ]],
  ['Paratrooper', [
    ['endurance', 'Endurance', 'You can run for longer.', n => 'you have ' + 6 * n + ' more stamina', null, [
      ['legs', 1, 'Long legs', 'Running uses 15% less stamina.'],
      ['wind', 1, 'Second wind', 'After you stop running, your stamina starts refilling twice as soon.'],
      ['deep', 1, 'Deep drink', 'Each drink from your canteen gives 30% more stamina.'],
      ['hills', 3, 'Hill legs', 'Hills slow you down half as much.'],
      ['still', 3, 'Catch your breath', 'Stamina refills 40% faster while you stand still.'],
      ['hard', 3, 'Hard to wear down', 'A missed meal or a night without sleep lowers your Spirit half as much.'],
      ['push', 5, 'Push through', 'With no stamina left, you can keep running twice as long before you collapse.'],
      ['up', 5, 'Back on your feet', 'If you collapse, you get up twice as fast and with more stamina.'],
    ]],
    ['fieldcraft', 'Fieldcraft', 'You\u2019re quieter and harder to spot, and you dig in faster.', null, 'fighting in the field', []],
    ['firstaid', 'First aid', 'You bandage faster, and can keep a man alive until the medic reaches him.', null, 'wounds and bandages', []],
    ['jump', 'Jump training', 'You land closer to where you meant to, on your feet, with your kit.', null, 'jump school', []],
  ]],
  ['Leader', [
    ['voice', 'Command voice', 'Your men hear your orders from farther away and act on them sooner.', null, 'giving orders', []],
    ['presence', 'Steady presence', 'Men near you stay and fight under fire.', null, 'giving orders', []],
    ['tactician', 'Tactician', 'You can give better orders.', null, 'giving orders', []],
    ['know', 'Know your men', 'Your men come to trust you faster.', null, 'the trust of the men', []],
  ]],
], SKILL_LIST = SKILLS.flatMap(b => b[1].map(k => ({ id: k[0], name: k[1], what: k[2], gain: k[3], waits: k[4], perks: k[5], branch: b[0] })));
const skill = id => (save.skills && save.skills[id]) || 0, perksOf = id => (save.perks && save.perks[id]) || [];
const perk = id => { const P = save.perks; if (P) for (const k in P) if (P[k].includes(id)) return true; return false; };
const picksLeft = id => Math.max(0, skill(id) - perksOf(id).length);   /* one perk for every level trained */
const picksOpen = id => { const k = SKILL_LIST.find(q => q.id === id); return !k || k.waits ? 0 : Math.min(picksLeft(id), k.perks.filter(q => q[1] <= skill(id) && !perk(q[0])).length); };
const picksWaiting = () => SKILL_LIST.reduce((n, k) => n + picksOpen(k.id), 0);
// What the skills and perks do. Each is one factor in a sum that already existed, so nothing is hidden and nothing stacks in a way the page does not say.
const spiritRegen = () => spiritBand()[2], aimMul = () => (1 - 0.05 * skill('marksman')) * (2 - spiritBand()[2]);   /* aim also follows Spirit: steadier in high spirits, shakier in low */
const reloadMul = () => (1 - 0.06 * skill('quick')) * (perk(game.clip === 0 ? 'empty' : 'topup') ? 0.7 : 1);
function shotMul() { const p = player;   // called for a shot before the round leaves the clip
  return (game.ads < 0.5 && perk('hip') ? 0.7 : 1) * (Math.hypot(p.vx, p.vz) > 1 && perk('move') ? 0.5 : 1) * (p.crouch && perk('kneel') ? 0.75 : 1) * (game.clip === 8 && perk('first') ? 0.7 : 1) * (game.aimT >= 2 && perk('patient') ? 0.65 : 1) * (game.breath ? 0.5 : 1); }
function skillBuy(id) {   // one point, one level. It cannot be undone, so the screen asks twice
  const k = SKILL_LIST.find(q => q.id === id); if (!k || k.waits || save.sp < 1 || skill(id) >= SKILL_MAX) return false;
  if (!save.skills) save.skills = {}; save.skills[id] = skill(id) + 1; save.sp--; if (id === 'endurance') { player.maxSt += 6; save.maxSt = player.maxSt; } persist(); sfx.point(); return true;
}
function perkPick(id, pid) {   // one perk for each level trained, from those the level has opened. It cannot be undone either
  const k = SKILL_LIST.find(q => q.id === id), q = k && k.perks.find(r => r[0] === pid); if (!q || k.waits || perk(pid) || q[1] > skill(id) || !picksLeft(id)) return false;
  if (!save.perks) save.perks = {}; (save.perks[id] = perksOf(id).slice()).push(pid); persist(); sfx.stamp(); return true;
}
function rpgDay() {   // the day's account: what moved Spirit and experience, and what has already paid today
  if (typeof save.spirit !== 'number' || isNaN(save.spirit)) save.spirit = 60; if (typeof save.xp !== 'number') save.xp = 0; if (typeof save.sp !== 'number') save.sp = 0;   /* a save from before any of this existed starts steady */
  if (!save.today || save.today.day !== (save.day || 1)) { if (save.today) save.spirit += (55 - save.spirit) * 0.15;   /* overnight it drifts a little way back toward the middle, so one bad day is never a spiral */
    const first = !save.today; save.today = { day: save.day || 1, log: [], paid: {} }; if (!first) setTimeout(menMorning, 0); }   /* a new day: the platoon's mood reaches you (after this returns, since it logs to the new day) */
  if (save.rpgV !== 2) { const e = skill('endurance'); if (e && save.maxSt) { save.maxSt -= 2 * e; if (player.maxSt > save.maxSt) player.maxSt = save.maxSt; } save.rpgV = 2; }   /* a level of Endurance used to give 8 stamina and now gives 6 */
  return save.today;
}
Object.assign(sfx, {
  warm() { tone(392, 0.22, 0.08, 'sine'); tone(494, 0.3, 0.08, 'sine', 0.12); },
  sink() { tone(330, 0.3, 0.08, 'sine', 0, 262); },
  xp() { for (let i = 0; i < 5; i++) tone(620 + i * 70, 0.07, 0.05, 'triangle', i * 0.07); },
  point() { tone(523, 0.16, 0.13, 'triangle'); tone(659, 0.16, 0.13, 'triangle', 0.15); tone(784, 0.16, 0.13, 'triangle', 0.3); tone(1047, 0.5, 0.14, 'triangle', 0.45); },
  plus() { tone(784, 0.09, 0.07, 'sine'); tone(1175, 0.34, 0.09, 'sine', 0.08); tone(1568, 0.3, 0.035, 'sine', 0.08); },   /* a small bright two-note chime: something went the right way with the men */
  minus() { tone(392, 0.12, 0.08, 'sine'); tone(294, 0.4, 0.09, 'sine', 0.1); },
  moraleUp() { tone(294, 0.2, 0.09, 'sine'); tone(370, 0.2, 0.09, 'sine', 0.13); tone(440, 0.36, 0.1, 'sine', 0.26); },   /* three low notes climbing: the platoon lifting */
  moraleDown() { tone(330, 0.24, 0.09, 'sine'); tone(262, 0.24, 0.09, 'sine', 0.16); tone(208, 0.42, 0.09, 'sine', 0.32); },
  bond() { burst(170, 1, 0.09, 0.4, 'lowpass'); tone(92, 0.1, 0.2, 'sine'); tone(392, 0.5, 0.1, 'triangle', 0.14); tone(494, 0.5, 0.1, 'triangle', 0.14); tone(587, 0.7, 0.11, 'triangle', 0.3); tone(784, 0.8, 0.09, 'triangle', 0.46); },   /* the stamp, then a full chord: a man has made up his mind about you, or the platoon is at its best */
  stamp() { burst(170, 1, 0.09, 0.4, 'lowpass'); tone(92, 0.1, 0.2, 'sine'); tone(659, 0.14, 0.08, 'triangle', 0.1); tone(880, 0.3, 0.08, 'triangle', 0.2); },   /* a rubber stamp coming down, then a small lift */
  inhale() { burst(1100, 0.7, 0.4, 0.07, 'bandpass'); },
  // the menus: every press answers. Paper and canvas sounds, kept quiet, because they are heard hundreds of times
  uiOpen() { burst(520, 0.6, 0.18, 0.1, 'lowpass'); burst(2200, 1, 0.05, 0.035, 'bandpass', 0.04); },   /* a canvas flap thrown back */
  uiClose() { burst(380, 0.6, 0.14, 0.09, 'lowpass'); },
  uiTab() { burst(950, 0.8, 0.07, 0.1, 'bandpass'); burst(2800, 1.5, 0.035, 0.045, 'bandpass', 0.035); },   /* a card turned over */
  uiMove() { burst(2300, 2.5, 0.028, 0.06, 'bandpass'); },   /* a tick */
  uiPick() { burst(1500, 2, 0.03, 0.08, 'bandpass'); tone(620, 0.05, 0.04, 'triangle'); },   /* a firm tap */
  uiAsk() { tone(494, 0.07, 0.05, 'triangle'); tone(587, 0.1, 0.05, 'triangle', 0.07); },   /* "sure?" */
  uiNo() { tone(155, 0.1, 0.09, 'sine', 0, 120); burst(300, 1, 0.05, 0.05, 'lowpass'); },   /* a dull knock: not now */
});
let menT = 0, menGap = 0; const menQ = [];
// The men's card. One thing at a time: several changes from one moment (a meal moves a man and the platoon) are shown one after another, each with its own sound.
function menCard(ev) { menQ.push(ev); if (menT <= 0 && menGap <= 0) menNext(); }
const MC_ICON = {   // our own marks: stripes for the platoon's morale, a helmet for a man
  morale: '<svg viewBox="0 0 28 28"><path d="M4 12 14 5l10 7"/><path d="M4 19l10-7 10 7"/><path d="M4 26l10-7 10 7"/></svg>',
  man: '<svg viewBox="0 0 28 28"><path class="f" d="M5 15a9 9 0 0 1 18 0v2H5z"/><path d="M2.5 18.5h23"/><path d="M9 22.5c1.6 2.2 8.4 2.2 10 0"/></svg>' };
function menNext() {
  const ev = menQ.shift(), e = $('menCard'); if (!ev) { e.classList.remove('on'); menT = 0; return; }
  e.className = ''; void e.offsetWidth; $('mcIcon').innerHTML = MC_ICON[ev.kind === 'morale' ? 'morale' : 'man'] + '<b class="' + (ev.good ? 'plus' : 'minus') + '"></b>'; $('mcMain').textContent = ev.main; $('mcWhy').textContent = ev.why;
  const P = $('mcPips'); P.innerHTML = ''; if (ev.big) for (let k = 0; k < 4; k++) { const pip = document.createElement('i'); if (k <= ev.level) pip.className = 'lit' + (k === ev.level && ev.good ? ' new' : ''); P.append(pip); }   // four stripes, as many lit as the level reached
  e.className = 'on ' + (ev.good ? 'good' : 'bad') + (ev.big ? ' big' : '');
  (ev.big ? (ev.good ? sfx.bond : sfx.moraleDown) : ev.good ? sfx.plus : sfx.minus)();
  menT = ev.big ? 5.2 : menQ.length ? 2.0 : 2.8;   // a level reached stays longer; when more are waiting each takes less
}
// Your own badge. The men's notices come in at the right; what happens to you comes in at the left, in the same form: a round mark, what happened, its cause.
// It takes the place of three older things that each had a style of their own: the experience box in the middle of the screen, the Spirit line at the lower left,
// and the notices written across the middle in capitals. One thing at a time, like the men's, each with its own sound as it appears.
const YC_ICON = {   // our own marks: the parachute for a plain notice, the sun coming up for Spirit, a star for experience
  you: '<svg class="ic" viewBox="-62 -58 124 152"><path class="f" d="M-50 0C-50-64 50-64 50 0Q40-13 30 0Q20-13 10 0Q0-13-10 0Q-20-13-30 0Q-40-13-50 0Z"/><path style="stroke-width:7" d="M-48 2 0 60M-16 2 0 60M16 2 0 60M48 2 0 60"/><circle class="f" cx="0" cy="66" r="8"/><rect class="f" x="-5.5" y="70" width="11" height="18"/></svg>',
  spirit: '<svg class="ic" viewBox="0 0 28 28"><path d="M3 21.5h22"/><path class="f" d="M7.5 21.5a6.5 6.5 0 0 1 13 0z"/><path d="M14 6.5v4M5.2 11.2l2.8 2.8M22.8 11.2 20 14"/></svg>',
  xp: '<svg class="ic" viewBox="0 0 28 28"><path class="f" d="M14 3.2l3.2 6.7 7.3.9-5.4 5 1.4 7.2-6.5-3.6-6.5 3.6 1.4-7.2-5.4-5 7.3-.9z"/></svg>' };
let youT = 0, youGap = 0; const youQ = [];
function youCard(ev) { youQ.push(ev); if (youT <= 0 && youGap <= 0) youNext(); }   // ev: { icon, main, why, more, good (true, false, or left out for a plain notice), big, pips: [lit, of], ring: [from, to], sound, secs }
function youNext() {
  const ev = youQ.shift(), e = $('youCard'); if (!ev) { e.classList.remove('on'); youT = 0; return; }
  e.className = ''; void e.offsetWidth; const R = ev.ring;
  $('ycIcon').innerHTML = (R ? '<svg class="rg" viewBox="0 0 46 46"><circle cx="23" cy="23" r="21.9" pathLength="100" stroke-dasharray="100" stroke-dashoffset="' + (100 - R[0]) + '"/></svg>' : '') + (YC_ICON[ev.icon] || YC_ICON.you) + (ev.good == null ? '' : '<b class="' + (ev.good ? 'plus' : 'minus') + '"></b>');
  $('ycMain').textContent = ev.main; $('ycWhy').textContent = ev.why || ''; $('ycMore').textContent = ev.more || '';
  const P = $('ycPips'); P.textContent = ''; if (ev.pips) for (let k = 0; k < ev.pips[1]; k++) { const pip = document.createElement('i'); if (k <= ev.pips[0]) pip.className = 'lit' + (k === ev.pips[0] && ev.good ? ' new' : ''); P.append(pip); }
  e.className = 'on ' + (ev.good === false ? 'bad' : 'good') + (ev.big ? ' big' : '') + (R ? ' ring' : '');
  if (R) { const c = $('ycIcon').querySelector('.rg circle'); void c.getBoundingClientRect(); c.style.strokeDashoffset = 100 - R[1]; if (R[2] != null) after(1.4, () => { if (c.isConnected) { c.style.transition = 'none'; c.style.strokeDashoffset = 100 - R[2]; } }); }   /* the rim fills to where you now stand; when it fills right round, a skill point is made and it starts again */
  if (ev.sound) ev.sound();
  youT = ev.secs || (ev.big ? 5.2 : R ? 4.6 : youQ.length ? 2.3 : 3.4);
}
const toldOnce = key => { if (!save.told) save.told = {}; if (save.told[key]) return false; save.told[key] = 1; return true; };   // some things are explained the first time they happen, and never again
function rpgNote(text, good) { const m = /^(.*?)(?: \u00B7 |\. )(.+)$/.exec(text); youCard({ main: m ? m[1] : text, why: m ? m[2] : '' }); }
function spiritHud() { const b = spiritBand(), e = $('spiritV'); e.textContent = b[1] === 'Steady' ? '' : b[1]; e.className = 'lab ' + (b[0] >= 75 ? 'good' : 'bad'); }
// ---------- the men: what each makes of you, and how the platoon is holding up ----------
// Trust is each known man's own; morale is the whole platoon's. Both are shown as a word, never a number (Troy), and every change says what caused it.
// First version: they are earned by being among the men (talking, eating, cards) and by how you do in front of them (the run, the course, the range).
// What they do so far: at reveille a platoon in good heart lifts your Spirit and a low one drags it. In the field they will decide how the platoon holds, obeys and shoots.
const TRUST_BANDS = [[80, 'Would follow you anywhere', 'He\u2019d follow you anywhere.'], [50, 'Trusts you', 'He trusts you.'], [25, 'Warming to you', 'He\u2019s warming to you.'], [0, 'Wary', 'He doesn\u2019t know what to make of you yet.']];
const MORALE_BANDS = [[80, 'High', 'The platoon is in high spirits.'], [60, 'Good', 'The platoon is in good spirits.'], [35, 'Steady', 'The platoon is steady.'], [0, 'Low', 'The platoon is low.']];
const MAN_TYPE = { 'Sgt. Whitlock': 'The anchor', 'Cpl. Dunne': 'The stickler', 'Pfc. Marchetti': 'The steady hand', 'Pvt. Hollis': 'The quiet one', 'Pvt. Brennan': 'The talker', 'Pvt. Oyler': 'The griper', 'Pvt. Lindqvist': 'The competitor', 'Pvt. Castellano': 'The reader', 'Pvt. Rudd': 'The hard case', 'Pfc. Novak': 'The fixer', 'Pvt. Avery': 'The kid', 'T/5 Pruitt': 'The caretaker, your medic' };
const known = name => name in MAN_TYPE, bandOf = (B, v) => B.find(b => v >= b[0]);
function menState() { rpgDay(); if (!save.trust) save.trust = {}; if (typeof save.morale !== 'number') save.morale = 50; return save; }
const trustOf = name => menState().trust[name] ?? 20, trustBand = name => bandOf(TRUST_BANDS, trustOf(name)), moraleBand = () => bandOf(MORALE_BANDS, menState().morale);
function menLog(text, good) { const T = rpgDay(); (T.men || (T.men = [])).push([text, good ? 1 : -1, hhmm(DAY.t)]); }
function regard(names, delta, why, key) {   // one man or several think better or worse of you. With a key it counts once a day for each man
  const T = rpgDay(); menState(); let moved = 0, stepped = null;
  for (const name of [].concat(names)) { if (!known(name)) continue; if (key) { const kk = 't:' + key + ':' + name; if (T.paid[kk]) continue; T.paid[kk] = 1; }
    const was = trustBand(name)[1]; save.trust[name] = clamp(trustOf(name) + delta, 0, 100); moved++; (T.man || (T.man = {}))[name] = [...(T.man[name] || []), [why, delta > 0 ? 1 : -1, hhmm(DAY.t)]]; if (trustBand(name)[1] !== was) stepped = name; }
  if (!moved) return 0; persist(); const who = [].concat(names).filter(known);
  menCard({ kind: 'man', main: who.length === 1 ? who[0] : who.length + ' of your men', why, good: delta > 0 });   /* every gain or loss is shown, small; a new level is shown large after it */
  if (stepped) menCard({ kind: 'man', main: stepped + ' \u00B7 ' + trustBand(stepped)[1], why: trustBand(stepped)[2], good: delta > 0, big: true, level: 3 - TRUST_BANDS.indexOf(trustBand(stepped)) });   /* a man is only announced when his word changes, so a table of six is not six lines */
  return moved;
}
// Capt. Rourke's opinion of you: one standing, shown as a word like a man's trust. It is the other side of every choice between your men and your commander (Troy, 22 Dec:
// "whose trust do I want more? My soldiers or my commander?"). It is worth something only while he commands the company, which is the gamble. For now it changes how hard
// he is at an inspection; what else it buys is still to be decided.
const RK_WORDS = [[2, 'Trusted', 'He takes your word.'], [1, 'In good standing', 'He thinks well of you.'], [0, 'No opinion yet', 'He hasn\u2019t made up his mind about you.'], [-1, 'Watching you', 'He\u2019s watching you closely.'], [-9, 'On notice', 'He doesn\u2019t trust you.']];
const rkBand = () => RK_WORDS.find(b => (save.rk || 0) >= b[0]);
function standing(delta, why) { const was = rkBand()[1]; save.rk = clamp((save.rk || 0) + delta, -3, 3); persist(); menCard({ kind: 'man', main: 'Capt. Rourke', why, good: delta > 0 }); if (rkBand()[1] !== was) menCard({ kind: 'man', main: 'Capt. Rourke \u00B7 ' + rkBand()[1], why: rkBand()[2], good: delta > 0, big: true, level: clamp((save.rk || 0) + 2, 1, 4) }); }
function morale(delta, why, key) {   // the platoon's own mood
  const T = rpgDay(); menState(); if (key) { if (T.paid['m:' + key]) return; T.paid['m:' + key] = 1; }
  const was = moraleBand()[1], from = save.morale; save.morale = clamp(save.morale + delta, 0, 100); menLog(why, delta > 0); persist(); const now = moraleBand()[1];
  menCard({ kind: 'morale', main: 'Morale', why, good: delta > 0 }); tipLater('men', how('Morale is how your platoon is holding up. Trust is what each man makes of you. Both are on your own page ([I]), under The company.', 'Morale is how your platoon is holding up. Trust is what each man makes of you. Both are on your own page (d-pad up), under The company.', 'Morale is how your platoon is holding up. Trust is what each man makes of you. Both are on your own page (Player), under The company.')); if (now !== was) menCard({ kind: 'morale', main: 'Platoon morale \u00B7 ' + now, why: moraleBand()[2], good: delta > 0, big: true, level: 3 - MORALE_BANDS.indexOf(moraleBand()) });
}
function menMorning() {   // at reveille: how the platoon is feeling reaches you, and yesterday fades a little
  menState(); const b = moraleBand()[1]; save.morale += (50 - save.morale) * 0.1;
  if (b === 'High' || b === 'Good') spirit(b === 'High' ? 4 : 2, 'The platoon is in good spirits', 'menAM'); else if (b === 'Low') spirit(-3, 'The platoon is low', 'menAM');
}
function spirit(delta, why, key) {   // a comfort or a hardship. With a key it counts once a day
  const T = rpgDay(); if (key) { if (T.paid['s:' + key]) return; T.paid['s:' + key] = 1; }
  if (delta < 0 && perk('hard') && /meal|sleep/i.test(why)) delta = Math.round(delta / 2);
  const was = spiritBand()[1]; save.spirit = clamp(save.spirit + delta, 0, 100); T.log.push([why, delta, 0, hhmm(DAY.t)]); persist(); const now = spiritBand()[1];
  youCard({ icon: 'spirit', main: 'Spirit ' + (delta > 0 ? 'up' : 'down'), why, good: delta > 0, sound: delta > 0 ? sfx.warm : sfx.sink, more: toldOnce('spirit') ? 'Spirit is how you\u2019re bearing up. It\u2019s on your own page.' : '' });
  if (now !== was) { const b = spiritBand(); youCard({ icon: 'spirit', main: b[1], why: b[4], good: delta > 0, big: true, pips: [3 - SPIRIT_BANDS.indexOf(b), 4] }); }   /* a new band is announced large, with what it does, the way a man's new word is */
  spiritHud();
}
function earn(base, title, detail, key) {   // experience for a piece of work. Each kind pays once a day, for the best result that day: a better one pays the difference, a worse one nothing
  const T = rpgDay(), k = 'x:' + key, had = T.paid[k] || 0, b = spiritBand(), amt = Math.round(base * b[3]), gain = Math.max(0, amt - had), from = save.xp; let pts = 0;
  if (gain) { T.paid[k] = amt; save.xp += gain; while (save.xp >= 100) { save.xp -= 100; save.sp++; save.spEver = (save.spEver || 0) + 1; pts++; } T.log.push([title, 0, gain, hhmm(DAY.t)]); persist(); }
  const to = save.xp + ' of 100 to the next skill point', bonus = gain && b[3] !== 1 ? b[1] + (b[3] > 1 ? ' +' : ' \u2212') + Math.abs(amt - base) + ' \u00B7 ' : '';
  youCard({ icon: 'xp', main: gain ? '+' + gain + ' experience' : had ? 'Already paid today' : 'No experience', why: title + (detail ? ' \u00B7 ' + detail : ''), more: gain ? bonus + to : had ? 'A better result earns the difference.' : '', good: gain ? true : null, ring: [from, pts ? 100 : save.xp, pts ? save.xp : null], sound: gain ? sfx.xp : null });
  if (pts) youCard({ icon: 'xp', main: pts > 1 ? pts + ' skill points earned' : 'Skill point earned', why: how('Press I to spend it on a skill.', 'Press up on the d-pad to spend it on a skill.', 'Tap Player to spend it on a skill.'), good: true, big: true, sound: sfx.point, secs: 6.5 });
  rpgMark();
}
function rpgMark() { }   // when skills can be bought, a point waiting to be spent will be marked here (on the button, and by the stamina bar)
function rpgTick(dt) { if (menT > 0) { if ((menT -= dt) <= 0) { menT = 0; $('menCard').classList.remove('on'); menGap = 0.45; } } else if (menGap > 0) menGap -= dt; else if (menQ.length) menNext();   /* one at a time, with a breath between */ if (youT > 0) { if ((youT -= dt) <= 0) { youT = 0; $('youCard').classList.remove('on'); youGap = 0.4; } } else if (youGap > 0) youGap -= dt; else if (youQ.length) youNext();
  tipTick(dt); }

// ---- the player screen: You, Kit, The men, Record ----
// Lt. Mercer stands in the middle, as at an inspection, and can be turned round. To either side is a board painted olive drab and lettered with a stencil, the way the Army
// marks everything it owns. The left board holds what the page is about; the right board holds what you have picked out or what follows from it.
LOOKS.mercer = { seed: 41, own: true, cap: true, web: false, rank: 'none', uni: { jacket: 0xa3956a, trousers: 0x8c7d70, skin: SK.light, hair: HR.brown, patch: 0x9a8a6e }, eye: '#4a3a2a', face: { brow: 6.5, mouth: 21 }, shape: { jaw: 0.5, chin: 0.2, cheek: -0.2, brow: 0.2, cheekbone: 0.4, noseLong: 0.2 } };
const SHEET_TABS = [['you', 'You'], ['skills', 'Skills'], ['kit', 'Kit'], ['men', 'The company'], ['record', 'Record']], SH = { scene: null, cam: null, man: null, yaw: 0.4, drag: null, last: 0, kit: null, mate: 0, skill: 'marksman', sure: 0, col: 0, ri: 0, drawn: '' }; let sheetTab = 'you';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
function sheetStage() {   // the place he stands: a dark canvas backdrop, a patch of floor, a warm light from the front and a cool one behind
  if (SH.scene) return; const sc = SH.scene = new THREE.Scene(); sc.background = new THREE.Color(0x23261c);
  sc.add(new THREE.HemisphereLight(0xe6e9ea, 0x3a3524, 1.15)); const key = new THREE.DirectionalLight(0xfff0d2, 2.3); key.position.set(2.2, 3.6, 4.2); const rim = new THREE.DirectionalLight(0xa9bdd0, 1.3); rim.position.set(-3, 2.6, -3.4); sc.add(key, rim);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x4a4636, roughness: 1 })); const shade = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.38 })); shade.position.y = 0.004; sc.add(floor, shade);
  SH.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 40); SH.cam.position.set(0, 1.1, 5.0); SH.cam.lookAt(0, 0.93, 0);
  const m = SH.man = makeMan('mercer', 0, 0, 0, 'stand', null); scene.remove(m.o); men.splice(men.indexOf(m), 1); m.o.position.set(0, 0, 0); m.o.scale.setScalar(1); sc.add(m.o); m.mx.clipAction(trooper.clips.Stand || trooper.clips.Idle).play();   /* he stands for inspection: straight, arms at his sides, once the figure has that clip; until then, as he idles */   /* built like any other man, then taken out of the camp and stood here */
}
function sheetRender() { sheetStage(); { const w = kitWant(SH.man); if ((SH.man.wear || 'suit') !== w) kitWear(SH.man, w); }   /* (29 Dec: he stands here in what he has on at this hour, as his platoon does) */ const now = performance.now(), dt = Math.min(0.05, (now - (SH.last || now)) / 1000); SH.last = now; SH.cam.aspect = innerWidth / innerHeight; SH.cam.updateProjectionMatrix();
  SH.man.o.rotation.set(0, SH.yaw + Math.PI, 0); SH.man.mx.update(dt); renderer.setRenderTarget(null); renderer.render(SH.scene, SH.cam); }
function sheetGauge() {   // Spirit as a ruled scale: the three long marks are where one band ends and the next begins, and the brass pointer is where you stand
  const g = el('div', 'gauge'), fill = el('i'), pt = el('em'); fill.style.width = save.spirit + '%'; pt.style.left = save.spirit + '%'; g.append(fill); for (const m of [15, 40, 75]) { const u = el('u'); u.style.left = m + '%'; g.append(u); } g.append(pt);
  const names = el('div', 'bands'), b = spiritBand(); for (const [w, n] of [[15, 'Worn out'], [25, 'Low'], [35, 'Steady'], [25, 'High']]) { const sp = el('span', b[1].startsWith(n) ? 'on' : '', n === 'Worn out' ? 'Worn' : n); sp.style.width = w + '%'; names.append(sp); } const w = el('div'); w.append(g, names); return w;
}
function sheetTally() { const t = el('div', 'tally'); for (let i = 0; i < 10; i++) { const bx = el('span'), f = el('i'); f.style.width = clamp((save.xp - i * 10) / 10, 0, 1) * 100 + '%'; bx.append(f); t.append(bx); } return t; }   // experience as ten boxes of ten, inked in as it comes
function sheetStates() {   // every state shows three things: what caused it, what it costs, how to clear it
  const out = [], b = spiritBand(), T = rpgDay();
  if ((save.rested || 0) !== (save.day || 1) && (save.day || 1) > 1) out.push(['Tired', 'You didn\u2019t sleep last night.', 'Stamina comes back at the ordinary rate, without the lift a night in your bunk gives.', 'Sleep in your bunk.']);
  if (T.log.some(l => l[0] === 'A missed meal')) out.push(['Hungry', 'You missed a meal today.', 'Your Spirit dropped.', 'Be at the next mess call.']);
  if (b[1] === 'Low spirits' || b[1] === 'Worn out') out.push([b[1], 'Hardship without comfort: missed meals, no sleep.', b[4], 'A hot meal, a shower, a night of sleep, a game of cards.']);
  return out;
}
const chevrons = (n, cls) => { const w = el('span', 'chev ' + (cls || '')); for (let i = 0; i < SKILL_MAX; i++) w.append(el('i', i < n ? 'on' : '')); return w; };   // a level is a stripe, as on a sleeve
function sheetList() { return sheetTab === 'skills' ? SKILL_LIST.map(k => k.id) : sheetTab === 'kit' ? [...save.carry, 'money'] : sheetTab === 'men' ? rosterOrder() : []; }
const RANK_ORDER = ['Sgt.', 'S/Sgt.', 'Cpl.', 'T/5', 'Pfc.', 'Pvt.'], rosterOrder = () => mates.map((m, i) => i).sort((a, b) => mates[a].squad - mates[b].squad || RANK_ORDER.indexOf(mates[a].name.split(' ')[0]) - RANK_ORDER.indexOf(mates[b].name.split(' ')[0]) || a - b);   // the platoon as a roster reads: by squad, and by rank within it
function sheetMove(d) {   // up and down: through the list on the left, or, once a skill has been opened, through its Train button and its perks on the right
  if (sheetTab === 'skills' && SH.col === 1) { const k = SKILL_LIST.find(q => q.id === SH.skill), n = 1 + k.perks.length; SH.ri = (SH.ri + d + n) % n; SH.sure = 0; sfx.uiMove(); drawSheet(); $('shRight').querySelector('.at')?.scrollIntoView({ block: 'nearest' }); return; }
  const list = sheetList(); if (!list.length) return; const key = sheetTab === 'skills' ? 'skill' : sheetTab === 'kit' ? 'kit' : 'mate', i = Math.max(0, list.indexOf(SH[key])); SH[key] = list[(i + d + list.length) % list.length]; SH.sure = 0; sfx.uiMove(); drawSheet(); $('shLeft').querySelector('.pick.on')?.scrollIntoView({ block: 'nearest' }); }
function sheetAct() {   // on a skill: open it. On its Train button or one of its perks: the first press asks, the second does it, because neither can be undone
  if (sheetTab === 'kit') { const G = GOODS[SH.kit]; if (!G || !G.use) return; const no = useItem(SH.kit); if (no) { sfx.uiNo(); SH.kitNote = no; } else SH.kitNote = ''; return drawSheet(); }   // Enter or A on a thing you can use: use it
  if (sheetTab !== 'skills') return; const k = SKILL_LIST.find(q => q.id === SH.skill); if (!k || k.waits) return sfx.uiNo(); const lv = skill(k.id);
  if (SH.col !== 1) { sfx.uiPick(); const first = k.perks.findIndex(q => !perk(q[0]) && q[1] <= lv); SH.col = 1; SH.ri = picksLeft(k.id) && first >= 0 ? first + 1 : 0; SH.sure = 0; drawSheet(); $('shRight').querySelector('.at')?.scrollIntoView({ block: 'nearest' }); return; }
  if (SH.ri === 0) { if (save.sp < 1 || lv >= SKILL_MAX) return sfx.uiNo(); if (SH.sure !== 'train') { SH.sure = 'train'; sfx.uiAsk(); return drawSheet(); } SH.sure = 0; skillBuy(k.id); return drawSheet(); }
  const q = k.perks[SH.ri - 1]; if (!q || perk(q[0]) || q[1] > lv || !picksLeft(k.id)) { SH.sure = 0; sfx.uiNo(); return drawSheet(); } if (SH.sure !== q[0]) { SH.sure = q[0]; sfx.uiAsk(); return drawSheet(); } SH.sure = 0; perkPick(k.id, q[0]); drawSheet(); }
function sheetBack() { if (sheetTab === 'skills' && SH.col === 1) { SH.col = 0; SH.sure = 0; sfx.uiMove(); drawSheet(); } else closeSheet(); }   // back out of a skill first, then out of the screen
function drawSheet() {
  const tabs = $('shTabs'), L = $('shLeft'), R = $('shRight'), sl = L.scrollTop, sr = R.scrollTop, what = sheetTab + (sheetTab === 'skills' ? SH.skill : ''), todo = save.sp + picksWaiting(); tabs.textContent = ''; L.textContent = ''; R.textContent = '';   /* redrawing must not throw a scrolled board back to its top */
  for (const [id, name] of SHEET_TABS) { const t = el('button', id === sheetTab ? 'on' : '', name); if (id === 'skills' && todo > 0) t.append(el('em', '', String(todo))); t.onclick = () => { if (id !== sheetTab) sfx.uiTab(); sheetTab = id; SH.sure = 0; SH.col = 0; drawSheet(); }; tabs.append(t); }
  const b = spiritBand(), T = rpgDay(), row = (k, v, cls) => { const r = el('div', 'row'); r.append(el('span', '', k), el('b', cls || '', v)); return r; }, paper = (...kids) => { const c = el('div', 'paper'); c.append(...kids); return c; };
  if (sheetTab === 'you') {
    L.append(el('h2', '', 'Spirit'), sheetGauge(), el('p', '', b[1] + '. ' + b[4]), el('h2', '', 'Experience'), sheetTally(), el('p', '', Math.round(save.xp) + ' of 100 toward the next skill point.'), row('Skill points to spend', String(save.sp), 'brass'));
    const st = sheetStates(); R.append(el('h2', '', 'Your status')); if (!st.length) R.append(paper(el('p', '', 'Fit for duty. Nothing is wrong with you.')));
    for (const [name, cause, cost, cure] of st) R.append(paper(el('b', 'stamp', name), el('p', '', cause + ' ' + cost), el('p', 'cure', 'To clear it: ' + cure)));
    { const od = T.orders || [], op = paper(); R.append(el('h2', '', 'Orders')); if (!od.length) op.append(el('p', '', 'No orders yet today.'));   /* every orders slip you have acknowledged today: the newest is the one in force */
      for (let i = od.length - 1; i >= 0; i--) { const [at, who, title, todo] = od[i], r = el('div', 'line ord' + (i < od.length - 1 ? ' lv' : '')); r.append(el('span', 'at', at), el('span', '', title), el('b', '', i === od.length - 1 ? 'Current' : ''), el('i', '', todo + ' From ' + who + '.')); op.append(r); } R.append(op); }
    R.append(el('h2', '', 'Today')); const log = paper(); if (!T.log.length) log.append(el('p', '', 'Nothing has happened yet today.'));
    for (const [why, ds, dx, at] of T.log) { const r = el('div', 'line'); r.append(el('span', 'at', at || ''), el('span', '', why), el('b', ds < 0 ? 'bad' : '', ds ? 'Spirit ' + (ds > 0 ? '+' : '\u2212') + Math.abs(ds) : '+' + dx + ' exp.')); log.append(r); } R.append(log);
  } else if (sheetTab === 'skills') {
    L.append(row('Skill points to spend', String(save.sp), 'brass'), el('p', 'key', 'Each skill has five levels, shown as five stripes. Every level makes you better at it and lets you choose one perk.'));
    for (const [branch, list] of SKILLS) { L.append(el('h2', '', branch)); for (const k of list) { const id = k[0], r = el('button', 'pick skill' + (id === SH.skill ? ' on' : '') + (k[4] ? ' wait' : '')), end = el('span', 'end'), due = picksOpen(id); if (due) end.append(el('em', 'due', String(due))); end.append(chevrons(skill(id))); r.append(el('span', '', k[1]), end); r.onclick = () => { SH.skill = id; SH.col = 0; SH.sure = 0; sfx.uiPick(); drawSheet(); }; L.append(r); } }
    const k = SKILL_LIST.find(q => q.id === SH.skill), lv = skill(k.id), card = paper(el('h3', '', k.name), el('p', 'sub', k.branch), el('p', '', k.what)), again = TOUCH ? 'Tap again' : 'Press again'; R.append(el('h2', '', 'The skill'), card);
    if (k.waits) { SH.col = 0; card.append(el('p', 'cure', 'Not open yet. It opens with ' + k.waits + '.')); }
    else { const lvRow = el('div', 'line'); lvRow.append(el('span', '', lv ? 'Level ' + lv + ' of ' + SKILL_MAX : 'Not trained yet'), chevrons(lv, 'ink')); card.append(lvRow, el('p', '', 'Every level: ' + k.gain(1) + ', and you choose one perk.')); if (lv) card.append(el('p', 'cure', 'So far: ' + k.gain(lv) + '.'));
      const can = lv < SKILL_MAX && save.sp > 0, btn = el('button', 'train' + (SH.col === 1 && SH.ri === 0 ? ' at' : ''), lv >= SKILL_MAX ? 'Fully trained' : !save.sp ? 'No skill points to spend' : SH.sure === 'train' ? again + ' to spend 1 skill point' : 'Train to level ' + (lv + 1)); btn.disabled = !can; btn.onclick = () => { SH.col = 1; SH.ri = 0; sheetAct(); }; R.append(btn);
      if (lv < SKILL_MAX && !save.sp) R.append(el('p', '', 'A full bar of experience makes a skill point.')); else if (can) R.append(el('p', '', 'Costs 1 skill point. It can\u2019t be undone.'));
      const left = picksLeft(k.id), open = picksOpen(k.id), list = paper(); list.classList.add('perks'); R.append(el('h2', '', 'Perks'), row('Perks to choose', String(open), open ? 'brass' : ''));
      k.perks.forEach(([pid, need, name, what], i) => { const have = perk(pid), locked = lv < need, pickable = !have && !locked && left > 0, b2 = el('button', 'perk' + (have ? ' have' : locked ? ' locked' : pickable ? ' can' : '') + (SH.col === 1 && SH.ri === i + 1 ? ' at' : ''));
        b2.append(el('i', 'box'), el('b', '', name), el('em', '', have ? 'Chosen' : locked ? 'Level ' + need : pickable ? (SH.sure === pid ? again : 'Choose') : ''), el('span', '', what)); b2.onclick = () => { SH.col = 1; SH.ri = i + 1; sheetAct(); }; list.append(b2); });
      R.append(list, el('p', '', !lv ? 'Train the skill to choose your first perk.' : open ? 'A perk can\u2019t be changed once it\u2019s chosen.' : lv < SKILL_MAX ? 'Train another level to choose another perk.' : 'You\u2019ve chosen all five of your perks.')); }
  } else if (sheetTab === 'kit') {
    const things = [...save.carry, 'money'], cash = save.cash || 0, stash = save.stash || 0; if (!things.includes(SH.kit)) SH.kit = things[0]; L.append(el('h2', '', 'Inventory'));
    for (const id of things) { const r = el('button', 'pick' + (id === SH.kit ? ' on' : '')); r.append(el('span', '', id === 'money' ? 'Money' : ITEMS[id][0])); if (id === 'money') r.append(el('span', 'lv', money(cash))); r.onclick = () => { SH.kit = id; SH.kitNote = ''; sfx.uiPick(); drawSheet(); }; L.append(r); }
    if (SH.kit === 'money') R.append(el('h2', '', 'In your hand'), paper(el('h3', '', 'Money'), el('p', '', money(cash) + ' in your pocket. Only this can be spent or staked at cards.'), el('p', '', stash ? money(stash) + ' more is put away in your footlocker.' : 'Money can be put away in your footlocker, where it can\u2019t be spent or lost.')));
    else { const G = GOODS[SH.kit], card = paper(el('h3', '', ITEMS[SH.kit][0]), el('p', '', ITEMS[SH.kit][1])); R.append(el('h2', '', 'In your hand'), card);
      if (G && G.uses > 1) card.append(el('p', '', ((save.uses || {})[SH.kit] ?? G.uses) + ' left.'));
      if (G && G.use) { const b = el('button', 'train', G.use[0]); b.onclick = () => { const id = SH.kit, no = useItem(id); if (no) { sfx.uiNo(); SH.kitNote = no; } else SH.kitNote = ''; drawSheet(); }; card.append(b); if (SH.kitNote) card.append(el('p', '', SH.kitNote)); }
      if (G) card.append(el('p', '', 'To give it to one of your men, talk to him.')); }
  } else if (sheetTab === 'men') {
    SH.mate = clamp(SH.mate, 0, mates.length - 1); L.append(el('h2', '', 'Dog Company'), el('p', 'key', 'The men of your platoon: what each one makes of you, and how they\u2019re holding up together.'), el('p', 'key', 'Your platoon: ' + mates.length + ' men. Morale: ' + moraleBand()[1] + '.'), el('p', 'key', 'A man starts out wary. As he comes to know you he warms to you, then trusts you, and at last would follow you anywhere.')); let sq = -1; rosterOrder().forEach(i => { const m = mates[i]; if (m.squad !== sq) { sq = m.squad; L.append(el('h2', '', SQUADS[sq])); } const r = el('button', 'pick' + (i === SH.mate ? ' on' : ''), m.name); if (known(m.name)) r.append(el('span', 'lv', trustBand(m.name)[1])); r.onclick = () => { SH.mate = i; sfx.uiPick(); drawSheet(); }; L.append(r); });
    { const m = mates[SH.mate], T = rpgDay(), line = (k, v) => { const r = el('div', 'line'); r.append(el('span', '', k), el('b', '', v)); return r; };
      R.append(el('h2', '', 'The platoon'), paper(el('h3', '', 'Morale: ' + moraleBand()[1]), el('p', '', moraleBand()[2] + ' It rises when you\u2019re among the men and do well in front of them, and falls when you\u2019re missing or fall short. A platoon in good spirits lifts your Spirit each morning.'), ...((T.men || []).slice(-4).map(e => line(e[2] + '  ' + e[0], e[1] > 0 ? 'Up' : 'Down')))));
      if (known(m.name)) R.append(el('h2', '', 'The man'), paper(el('h3', '', m.name), el('p', '', MAN_TYPE[m.name] + ' \u00B7 ' + SQUADS[m.squad]), el('p', '', trustBand(m.name)[2] + ' Talk to him, eat at his table and sit in on his card game, and he\u2019ll make up his mind about you.'), ...(((T.man || {})[m.name] || []).slice(-4).map(e => line(e[2] + '  ' + e[0], e[1] > 0 ? 'Up' : 'Down')))));
      else R.append(el('h2', '', 'The man'), paper(el('h3', '', m.name), el('p', '', SQUADS[m.squad]), el('p', '', 'One of the platoon. You don\u2019t know him yet.'))); }
  } else {
    const line = (k, v) => { const r = el('div', 'line'); r.append(el('span', '', k), el('b', '', v)); return r; };
    L.append(el('h2', '', 'Service'), paper(line('Name', 'Mercer, Daniel'), line('Rank', 'Second Lieutenant'), line('Unit', 'Dog Company, 2nd Battalion'), line('Station', 'Camp Toccoa, Georgia'), line('Capt. Rourke', rkBand()[1]), line('Day', String(save.day || 1)), line('Skill points earned', String(save.spEver || 0))));
    R.append(el('h2', '', 'Training'), paper(line('Best time on the mountain', save.best != null ? fmt(save.best) : 'Not yet run'), line('Mountain runs', String(save.runs || 0))), el('h2', '', 'With the men'), paper(line('Meals taken with them', String(save.meals || 0)), line('Meals missed', String(save.missedMeals || 0))));
  }
  L.scrollTop = sl; R.scrollTop = what === SH.drawn ? sr : 0; SH.drawn = what;
}
function openSheet(tab) { if (mode !== 'play') return; if (tab) sheetTab = tab; SH.col = 0; mode = 'sheet'; SH.last = 0; SH.sure = 0; sfx.uiOpen(); drawSheet(); $('sheet').classList.remove('hidden'); document.body.classList.add('sheeting'); hideTouch(); document.exitPointerLock?.(); }
function closeSheet() { if (mode !== 'sheet') return; sfx.uiClose(); $('sheet').classList.add('hidden'); document.body.classList.remove('sheeting'); mode = 'play'; if (TOUCH) showTouch(); else { try { $('c').requestPointerLock()?.catch?.(() => {}); } catch (e) {} } }
function sheetStep(d) { const i = SHEET_TABS.findIndex(t => t[0] === sheetTab); sheetTab = SHEET_TABS[(i + d + SHEET_TABS.length) % SHEET_TABS.length][0]; SH.sure = 0; SH.col = 0; sfx.uiTab(); drawSheet(); }
{ const mid = $('shMid'); mid.onpointerdown = e => { SH.drag = e.clientX; mid.setPointerCapture(e.pointerId); }; mid.onpointermove = e => { if (SH.drag != null) { SH.yaw += (e.clientX - SH.drag) * 0.012; SH.drag = e.clientX; } }; mid.onpointerup = mid.onpointercancel = () => { SH.drag = null; }; }   /* drag across him to turn him round */
$('shClose').onclick = closeSheet; $('kitB').onclick = () => openSheet(); rpgDay(); spiritHud(); rpgMark();
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (b && !b.disabled && b.closest('#menu,#chest,#cards,#done')) sfx.uiPick(); }, true);   /* every other menu button (the main menu, the footlocker, the card table) answers with the same tap */
